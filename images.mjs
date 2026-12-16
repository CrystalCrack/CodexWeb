import {createHash,randomBytes} from 'node:crypto';
import {open,realpath} from 'node:fs/promises';
import path from 'node:path';
import {homedir} from 'node:os';
import {migratedPath} from './storage.mjs';

const limit=20*1024*1024;
const formats=/\.(png|jpe?g|webp|gif)$/i;
const secret=randomBytes(32);
const refs=new Map();
const unavailable=()=>Object.assign(new Error('图片不可用'),{status:404});
function typeOf(bytes){
  if(!bytes||bytes.length<12)return null;
  if(bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a')return 'image/png';
  if(bytes.subarray(0,3).toString('hex')==='ffd8ff')return 'image/jpeg';
  if(['GIF87a','GIF89a'].includes(bytes.subarray(0,6).toString('ascii')))return 'image/gif';
  if(bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP')return 'image/webp';
  return null;
}
function decode(url,raw=false){
  if(typeof url!=='string'||url.length>limit*1.4)return null;
  const match=/^data:image\/(png|jpeg|jpg|gif|webp);base64,/i.exec(url);
  if(!match&&!raw)return null;
  const encoded=match?url.slice(match[0].length):url;
  if(!encoded||encoded.length%4||/[^A-Za-z0-9+/=]/.test(encoded))return null;
  const bytes=Buffer.from(encoded,'base64');
  const type=typeOf(bytes);
  if(!type||bytes.length>limit||match&&type!=='image/'+match[1].toLowerCase().replace(/^jpg$/,'jpeg'))return null;
  return {bytes,type};
}
export function uploads(images,ClientError){
  if(images===undefined)return [];
  if(!Array.isArray(images)||images.length>8)throw new ClientError('一次最多发送 8 张图片');
  let total=0;
  return images.map(s=>{
    const img=decode(s);
    if(!img)throw new ClientError('请使用有效的 PNG、JPEG、GIF 或 WebP 图片');
    if((total+=img.bytes.length)>limit)throw new ClientError('本次图片总大小不能超过 20 MB',413);
    return {type:'image',url:'data:'+img.type+';base64,'+img.bytes.toString('base64')};
  });
}
// Only server-discovered references enter this table. The browser cannot name a file.
function register(ref){
  const token=createHash('sha256').update(secret).update(JSON.stringify(ref)).digest('hex');
  refs.delete(token);refs.set(token,ref);
  if(refs.size>8192)refs.delete(refs.keys().next().value);
  return '/api/image/'+token;
}
function localPath(file){
  if(typeof file!=='string'||!/^[a-z]:[\\/]/i.test(file)||!formats.test(file)||/[:\x00-\x1f]/.test(file.slice(2)))return null;
  return path.normalize(migratedPath(file));
}
export function imagesFor(threadId,turnId,item,cwd){
  const base={threadId,turnId,itemId:item.id};
  const out=[];
  if(item.type==='userMessage'){
    for(const [index,c] of item.content.entries()){
      if(c.type==='localImage')out.push(register({...base,index,file:localPath(c.path)}));
      if(c.type==='image'||c.type==='imageRef'){
        const ref=c.imageRef||c;
        out.push(register({...base,index:ref.index??index,sourceKey:ref.sourceKey||undefined}));
      }
    }
  }else if(item.type==='imageView'){
    const file=localPath(item.path);
    if(file)out.push(register({...base,file,viewed:true}));
  }else if(item.type==='imageGeneration'&&!item.failure){
    out.push(register({...base,index:0,file:localPath(item.savedPath),generated:true}));
  }else if(item.type==='agentMessage'&&item.phase!=='commentary'){
    // Render local deliverables only from the conversation's output folders.
    const roots=[path.join(homedir(),'.codex','generated_images',threadId)];
    if(cwd&&/^[a-z]:[\\/]/i.test(cwd))roots.push(path.join(migratedPath(cwd),'outputs'));
    const dest=/!\[[^\]\r\n]*\]\(<?(?:sandbox:|file:\/\/)?\/*([a-z]:[\\/][^\r\n]*?\.(?:png|jpe?g|webp|gif))>?\)/gi;
    for(const m of (item.text||'').matchAll(dest)){
      if(out.length>=30)break;
      let file;
      try{file=localPath(decodeURIComponent(m[1]))}catch{continue}
      if(file&&roots.some(root=>within(root,file)))out.push(register({...base,file,roots}));
    }
  }
  return out;
}
function within(root,file){
  const rel=path.relative(root,file);
  return !!rel&&!rel.startsWith('..')&&!path.isAbsolute(rel);
}
async function fileImage(file,roots){
  if(!file)return null;
  const resolved=localPath(await realpath(file));
  if(!resolved)return null;
  if(roots&&!roots.some(root=>within(root,resolved)))return null;
  const handle=await open(resolved,'r');
  try{
    const st=await handle.stat();
    if(!st.isFile()||st.size>limit||st.size<12)return null;
    const bytes=await handle.readFile();
    const type=typeOf(bytes);
    return type?{type,bytes}:null;
  }finally{await handle.close()}
}
export async function imageData(token,authorize,read,owner=false){
  const ref=refs.get(token);
  if(!ref||ref.viewed&&!owner)throw unavailable();
  const {threadId,turnId,itemId,index,sourceKey,file,roots,generated}=ref;
  await authorize(threadId);
  if(file){
    const local=await fileImage(file,roots).catch(()=>null);
    if(local)return local;
  }
  if(index!==undefined){
    const r=await read('thread/images/read',{threadId,turnId,itemId,index,sourceKey}).catch(()=>null);
    const bytes=decode(r?.url||r?.result,!!generated);
    if(bytes)return bytes;
  }
  throw unavailable();
}
