import {createHmac,randomBytes} from 'node:crypto';
import {open,readdir,lstat,realpath,readlink} from 'node:fs/promises';
import path from 'node:path';
import {migratedPath} from './storage.mjs';

const drives=(process.env.BRIDGE_DRIVES||process.env.SystemDrive||'C:').toUpperCase().split(',').filter(x=>/^[A-Z]:$/.test(x));
const key=randomBytes(32),tickets=new Map();
const drivePath=s=>/^[a-z]:[\\/]/i.test(s);
const ordinary=s=>drivePath(s)&&!/[<>:"|?*\x00-\x1f]/.test(s.slice(2))&&
  !s.slice(3).split(/[\\/]/).some(part=>/^(?:aux|nul|prn|con|conin\$|conout\$|(?:com|lpt)[0-9¹²³]) *(?:\.|$)/i.test(part)||/[ .]$/.test(part));
const onDisk=s=>ordinary(s)&&drives.includes(s.slice(0,2).toUpperCase());

// Parsing never touches disk. Only an explicit owner action can open a host path.
export function parseLocation(input,cwd='',link=false){
  if(typeof input!=='string'||!input||input.length>32767)return;
  let s=input.trim().replace(/^"(.+)"$/,'$1');
  if(link)s=s.replace(/^<(.+)>$/,'$1').replace(/\\([()])/g,'$1');
  const uri=/^(file:|sandbox:)/i.test(s);
  if(uri)s=s.replace(/^(?:file:(?:\/\/localhost(?=\/))?|sandbox:)/i,'');
  let line;
  const anchor=s.match(/(?:#L(\d+)(?:C\d+)?(?:-L?\d+(?:C\d+)?)?|:(\d+)(?::\d+)?)$/i);
  if(anchor){line=Number(anchor[1]||anchor[2]);s=s.slice(0,anchor.index)}
  if(link||uri)try{s=decodeURIComponent(s)}catch{}
  s=s.replace(/^\/+(?=[a-z]:[\\/])/i,'').replace(/^([a-z]:)$/i,'$1\\');
  if(link&&/^\/mnt\/data\//i.test(s))s=s.replace(/^\/mnt\/data\//i,'outputs/');
  if(!drivePath(s)){
    if(!cwd||!drivePath(cwd)||/^[\\/]|:/.test(s)||!s)return;
    if(link&&!/[\\/]|[.][^ .]+$/.test(s))return;
    s=path.join(cwd,s);
  }
  if(!ordinary(path.normalize(s)))return;
  return {path:path.normalize(link?migratedPath(s):s),line};
}

export function localLinks(text,cwd){
  const links=[];
  const re=/(?<![!\\])\[([^\]\r\n]{1,300})\]\\?[(（]/g;
  // Skip examples in code. Track nested parentheses in file and folder names.
  const skip=/^\s{0,3}(\x60{3,}|~{3,})[^\n]*\n[\s\S]*?^(?: {0,3})\1[ \t]*\r?$|(\x60+)[^\r\n]*?\2/gm;
  const masked=text.replace(skip,m=>' '.repeat(m.length));
  let match;
  while(links.length<200&&(match=re.exec(masked))){
    const start=re.lastIndex;
    let depth=0,end=start;
    for(;end<text.length&&end-start<4096;end++){
      const c=text[end];
      if(c==='\n'||c==='\r')break;
      if(c==='('||c==='（')depth++;
      if((c===')'||c==='）')&&depth--===0)break;
    }
    if(depth!==-1)continue;
    re.lastIndex=end+1;
    const raw=text.slice(start,end).trim().replace(/\s+"[^"]*"$/,'');
    const location=parseLocation(raw,cwd,true);
    if(location)links.push({start:match.index,end:end+1,label:text.slice(match.index+1,match.index+1+match[1].length),...location});
  }
  return links;
}

async function resolveDisk(file,ErrorType,depth=0){
  if(depth>10||!onDisk(file))throw new ErrorType('仅支持 Windows 本机磁盘上的文件和文件夹。',400);
  const parts=file.slice(3).split('\\').filter(Boolean);
  let current=file.slice(0,3),info;
  try{
    for(let i=0;i<parts.length;i++){
      current=path.join(current,parts[i]);info=await lstat(current);
      if(info.isSymbolicLink()){
        const target=await readlink(current);
        const next=path.resolve(path.dirname(current),target,...parts.slice(i+1));
        return resolveDisk(next,ErrorType,depth+1);
      }
    }
    const canonical=await realpath(current);
    if(!onDisk(canonical))throw Error();
    return {file:canonical,info:info||await lstat(current)};
  }catch(e){
    if(e instanceof ErrorType)throw e;
    throw new ErrorType(['EACCES','EPERM'].includes(e.code)?'Windows 不允许读取此路径。':'文件或文件夹不存在，可能已移动。',404);
  }
}

const compare=new Intl.Collator('zh-CN',{numeric:true,sensitivity:'base'}).compare;
export async function browseHost(data,peer,ErrorType){
  if(!peer?.own)throw new ErrorType('仅限本机和同一 Tailscale 账号。',403);
  if(data.path==='')return {path:'',entries:drives.map(x=>({name:x+'\\',path:x+'\\',folder:true})),parent:null};
  const loc=parseLocation(data.path,data.cwd);
  if(!loc)throw new ErrorType('请输入有效的本机路径，例如 D:\\Projects。');
  const {file,info}=await resolveDisk(loc.path,ErrorType);
  if(info.isDirectory()){
    const offset=Number.isSafeInteger(data.offset)&&data.offset>0?data.offset:0;
    const list=await readdir(file,{withFileTypes:true}).catch(()=>{throw new ErrorType('Windows 不允许列出此文件夹。',403)});
    const entries=list.filter(x=>x.isDirectory()||x.isFile()||x.isSymbolicLink())
      .sort((a,b)=>Number(b.isDirectory())-Number(a.isDirectory())||compare(a.name,b.name));
    const page=entries.slice(offset,offset+300).map(x=>({name:x.name,folder:x.isDirectory(),path:path.join(file,x.name)}));
    return {path:file,entries:page,parent:path.dirname(file)===file?'':path.dirname(file),more:offset+page.length<entries.length};
  }
  if(!info.isFile())throw new ErrorType('此路径不是普通文件。');
  const token=createHmac('sha256',key).update(JSON.stringify([peer.id,file])).digest('hex');
  tickets.delete(token);tickets.set(token,{owner:peer.id,file,until:Date.now()+12*3600000});
  if(tickets.size>2048)tickets.delete(tickets.keys().next().value);
  return {name:path.basename(file),path:file,url:'/api/host-file/'+token,size:info.size,line:loc.line};
}

export async function hostDownload(token,peer,ErrorType){
  const ref=tickets.get(token);
  if(!peer?.own||!ref||ref.owner!==peer.id||ref.until<Date.now())throw new ErrorType('文件链接无效或已过期，请重新打开。',403);
  const {file,info}=await resolveDisk(ref.file,ErrorType);
  if(file!==ref.file||!info.isFile())throw new ErrorType('文件路径已更改，请重新打开。',409);
  const handle=await open(file,'r').catch(()=>{throw new ErrorType('无法读取此文件，请检查 Windows 权限或文件占用情况。',403)});
  const stat=await handle.stat().catch(()=>null);
  if(stat?.isFile()&&stat.dev===info.dev&&stat.ino===info.ino)return {handle,name:path.basename(file),size:stat.size};
  await handle.close();
  throw new ErrorType('文件已更改，请重新打开。',409);
}
