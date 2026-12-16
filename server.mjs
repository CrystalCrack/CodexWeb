import http from 'node:http';
import https from 'node:https';
import {transcribe} from './dictation.mjs';
import {browseHost,hostDownload} from './host-files.mjs';
import {defaults,plugins,archive,getFile,updateModel,releaseWriter,recoverReleases,manageThread,findThreads} from './codex.mjs';
import {pipeline} from 'node:stream/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {randomInt,createHash} from 'node:crypto';
import {networkInterfaces} from 'node:os';
import {readFileSync,writeFileSync,existsSync,unlinkSync} from 'node:fs';
import path from 'node:path';
import {history,sidebar,usage,modelPicker,send,answer,interrupt,resumeTask,changeQueue,ClientError,shutdown,getImage,folders} from './codex.mjs';

const PORT=17863;
const started=Date.now();
const HTTPS_PORT=17864;
const approvedDNS=(process.env.BRIDGE_HTTPS_DNS||'').trim().replace(/\.$/,'').toLowerCase();
if(approvedDNS&&!/^[a-z0-9-]+\.[a-z0-9-]+\.ts\.net$/.test(approvedDNS)){
  throw new Error('BRIDGE_HTTPS_DNS must be a Tailscale device hostname.');
}
const base=import.meta.dirname;
const identity=path.join(base,'.device');
const pidFile=path.join(base,'.pid');
const exec=promisify(execFile);
const tsPath=process.env.BRIDGE_TS||'C:\\Program Files\\Tailscale\\tailscale.exe';
const assets=new Map([['/','index.html','text/html'],['/app.js','app.js','text/javascript'],['/style.css','style.css','text/css'],['/markdown-it.js','markdown-it.js','text/javascript'],['/icon.svg','icon.svg','image/svg+xml']].map(([route,file,type])=>[route,{data:readFileSync(path.join(base,'public',file)),type}]));
for(const [file,type] of [['workspace.js','text/javascript'],['workspace.css','text/css'],['pdf/pdf.min.mjs','text/javascript'],['pdf/pdf.worker.min.mjs','text/javascript'],['pdf/LICENSE','text/plain']]){
  assets.set('/'+file,{data:readFileSync(path.join(base,'public',file)),type});
}
let ts=null,remote=null,syncing=false,stopping=false,code=null;
let secure=null,requesting=false,nextCertificate=0;
function stopTLS(){
  if(secure){secure.close();secure.closeAllConnections();secure=null}
  nextCertificate=0;
}
async function refreshTLS(domains){
  if(!approvedDNS||!ts||ts.dns!==approvedDNS||!domains?.some(d=>cleanName(d)===approvedDNS))return stopTLS();
  if(requesting||Date.now()<nextCertificate)return;
  requesting=true;
  const ip=ts.ip;
  try{
    // Use the local Tailscale daemon's certificate cache. Never write keys to the project or logs.
    const {stdout}=await exec(tsPath,['cert','--cert-file','-','--key-file','-',approvedDNS],{encoding:'utf8',timeout:120000,windowsHide:true});
    if(stopping||ts?.ip!==ip||ts?.dns!==approvedDNS)return;
    const cert=stdout.match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g)?.join('\n');
    const key=stdout.match(/-----BEGIN (?:EC |RSA )?PRIVATE KEY-----[\s\S]*?-----END (?:EC |RSA )?PRIVATE KEY-----/)?.[0];
    if(!key||!cert)throw Error('TLS');
    const options={cert,key,minVersion:'TLSv1.2'};
    if(secure)secure.setSecureContext(options);
    else{
      secure=server(false,options);
      secure.once('error',err=>{log('HTTPS listener '+err.code);stopTLS();nextCertificate=Date.now()+600000});
      secure.listen(HTTPS_PORT,ip,()=>log('Tailscale https://'+approvedDNS+':'+HTTPS_PORT));
    }
    nextCertificate=Date.now()+86400000;
  }catch{log('Tailscale certificate not ready');nextCertificate=Date.now()+600000}
  finally{requesting=false}
}
const extra=new Map(),badCodes=new Map();
const cleanName=s=>(s||'').replace(/\.$/,'').toLowerCase();
const log=(event)=>console.log(new Date().toISOString(),event);
function dropRemote(){
  stopTLS();
  ts=null;code=null;extra.clear();
  if(remote){remote.close();remote.closeAllConnections();remote=null}
}
async function refresh(){
  if(syncing||stopping)return;
  syncing=true;
  try{
    const {stdout}=await exec(tsPath,['status','--json'],{encoding:'utf8',timeout:4500,maxBuffer:16e6,windowsHide:true});
    const s=JSON.parse(stdout),me=s.Self,ip=me?.TailscaleIPs?.find(x=>/^100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(x));
    if(stopping||s.BackendState!=='Running'||!ip||!me.UserID||!me.ID||!networkInterfaces().Tailscale?.some(n=>n.address===ip))return dropRemote();
    const hash=createHash('sha256').update(me.ID+'/'+me.UserID).digest('hex');
    if(!existsSync(identity))writeFileSync(identity,hash,{flag:'wx'});
    if(readFileSync(identity,'utf8').trim()!==hash)return dropRemote();
    if(ts?.ip!==ip)dropRemote();
    const peers=new Map();
    for(const node of [...Object.values(s.Peer||{}),me]){
      if(!node.ID||node.ShareeNode)continue;
      for(const addr of node.TailscaleIPs||[])peers.set(addr,{id:node.ID,own:node.UserID===me.UserID&&!node.Tags?.length});
    }
    ts={ip,peers,host:cleanName(me.HostName),dns:cleanName(me.DNSName),updated:Date.now()};
    void refreshTLS(s.CertDomains);
    if(!remote){
      remote=server(false);
      remote.once('error',err=>{log('Tailscale listener '+err.code);dropRemote()});
      remote.listen(PORT,ip,()=>log('Tailscale http://'+ip+':'+PORT));
    }
  }catch{if(ts&&Date.now()-ts.updated>20000)dropRemote()}
  finally{syncing=false}
}
function deny(message='拒绝访问'){throw new ClientError(message,403)}
function identify(req,local){
  let allowed;
  if(local)allowed=['127.0.0.1','localhost'];
  else {
    if(!ts||Date.now()-ts.updated>20000||req.socket.localAddress!==ts.ip)deny();
    allowed=[ts.ip,ts.dns,ts.host,ts.dns.split('.')[0]].filter(Boolean);
  }
  const tls=!!req.socket.encrypted;
  if(tls?req.headers.host?.toLowerCase()!==approvedDNS+':'+HTTPS_PORT:!allowed.some(h=>req.headers.host?.toLowerCase()===h+':'+PORT))deny();
  if(req.headers.origin&&req.headers.origin!==(tls?'https://':'http://')+req.headers.host)deny();
  if(req.headers.forwarded||req.headers['x-forwarded-for'])deny();
  if(local)return {id:'local',own:true};
  return ts.peers.get(req.socket.remoteAddress)||deny('请使用已连接 Tailscale 的设备');
}
async function payload(req,access){
  if(req.method!=='POST'||req.headers['x-codex-web']!=='1'||req.headers['content-type']!=='application/json')deny();
  const parts=[];let length=0;
  const limit=access&&req.url==='/api/send'?28*1024*1024:160000;
  for await (const b of req){length+=b.length;if(length>limit)throw new ClientError('消息或图片过大',413);parts.push(b)}
  try{const data=JSON.parse(Buffer.concat(parts).toString('utf8'));if(data&&typeof data==='object'&&!Array.isArray(data))return data}catch{}
  throw new ClientError('请求格式错误');
}
function pair(peer,input){
  let b=badCodes.get(peer.id);
  if(!b||b.until<Date.now()){b={tries:0,until:Date.now()+300000};badCodes.set(peer.id,b)}
  if(++b.tries>6)throw new ClientError('尝试次数过多，请稍后重试',429);
  if(!code||code.until<Date.now()||code.value!==input)throw new ClientError('配对码错误或已过期');
  extra.set(peer.id,Date.now()+12*3600000);
  code=null;badCodes.delete(peer.id);return {ok:true};
}
const sends=new Map();
let releasing=false;
async function api(url,data,peer,local){
  const access=peer.own||extra.get(peer.id)>Date.now();
  if(url==='/api/session')return {access,local,owner:peer.own,started,ip:ts?.ip||null,port:PORT,https:secure?.listening?'https://'+approvedDNS+':'+HTTPS_PORT:null};
  if(url==='/api/pair'&&!access)return pair(peer,data.code);
  if(!access)throw new ClientError('请先在本机配对',401);
  if(url==='/api/host-file')return browseHost(data,peer,ClientError);
  if(local&&url==='/api/code'){
    code={value:String(randomInt(10000000,100000000)),until:Date.now()+300000};return code;
  }
  if(local&&url==='/api/revoke'){extra.clear();code=null;return {ok:true}}
  if(url==='/api/list')return sidebar();
  if(url==='/api/archive'&&peer.own)return archive(data.id);
  if(url==='/api/manage'&&peer.own)return manageThread(data);
  if(url==='/api/search')return findThreads(data);
  if(url==='/api/plugins')return plugins();
  if(url==='/api/defaults')return defaults();
  if(url==='/api/usage')return usage(data.refresh===true);
  if(url==='/api/folders')return folders(data.path,data.verify);
  if(url==='/api/models')return modelPicker();
  if(url==='/api/model')return updateModel(data);
  if(url==='/api/release'){
    if(!peer.own)deny('仅限本机或同一 Tailscale 账号的设备解除占用');
    if(releasing)throw new ClientError('正在处理另一个解除占用请求，请稍后重试。',409);
    releasing=true;
    try{return await releaseWriter(data)}finally{releasing=false}
  }
  if(url==='/api/history')return history(data.id,data.cursor,data.revision,data.watchWriter===true);
  if(url==='/api/queue')return changeQueue(data,peer.own);
  if(url==='/api/send'||url==='/api/resume'){
    const times=(sends.get(peer.id)||[]).filter(t=>t>Date.now()-60000);
    if(times.length>=15)throw new ClientError('发送过于频繁，请稍后再试',429);
    sends.set(peer.id,[...times,Date.now()]);
    return url==='/api/resume'?resumeTask(data,peer.own):send(data);
  }
  if(url==='/api/answer')return answer(data);
  if(url==='/api/stop')return interrupt(data.id,data.turnId,peer.own);
  throw new ClientError('此操作不可用',404);
}
function server(local,tls=null){
  const srv=(tls?https:http).createServer({...tls,requestTimeout:55000,headersTimeout:12000},async(req,res)=>{
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob:; media-src blob:; frame-src https:; worker-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'; object-src 'none'");
    res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    res.setHeader('Content-Type','application/json; charset=utf-8');
    try{
      const peer=identify(req,local);
      const asset=assets.get(req.url);
      if(asset&&['GET','HEAD'].includes(req.method)){
        res.setHeader('Content-Type',asset.type+'; charset=utf-8');
        return res.end(asset.data);
      }
      if(!req.url.startsWith('/api/'))throw new ClientError('页面不存在',404);
      const access=peer.own||extra.get(peer.id)>Date.now();
      if(req.url==='/api/dictation'){
        if(!access||req.method!=='POST'||req.headers['x-codex-web']!=='1'||req.headers['content-type']!=='application/octet-stream')deny();
        return res.end(JSON.stringify(await transcribe(req)));
      }
      const image=req.url.match(/^\/api\/image\/([a-f0-9]{64})$/);
      const file=req.url.match(/^\/api\/file\/([a-f0-9]{64})$/);
      const hostFile=req.url.match(/^\/api\/host-file\/([a-f0-9]{64})$/);
      if((file||hostFile)&&req.method==='GET'){
        if(!access||req.headers['sec-fetch-site']==='cross-site')deny();
        const {handle,name,size}=hostFile?await hostDownload(hostFile[1],peer,ClientError):await getFile(file[1]);
        res.setHeader('Content-Type','application/octet-stream');
        res.setHeader('Content-Disposition',"attachment; filename*=UTF-8''"+encodeURIComponent(name).replace(/'/g,'%27'));
        res.setHeader('Content-Length',size);
        await pipeline(handle.createReadStream(),res).catch(()=>res.destroy());
        return;
      }
      if(image&&req.method==='GET'){
        if(!access||req.headers['sec-fetch-site']==='cross-site')deny();
        const {bytes,type}=await getImage(image[1],peer.own);
        res.setHeader('Content-Type',type);
        res.setHeader('Content-Length',bytes.length);
        return res.end(bytes);
      }
      const data=await payload(req,access);
      const result=await api(req.url,data,peer,local);
      res.end(JSON.stringify(result));
    }catch(err){
      if(!(err instanceof ClientError)&&!err.status)log('Codex request failed '+(err.code||err.name));
      res.statusCode=err.status||502;
      res.end(JSON.stringify(err instanceof ClientError?{error:err.message,reason:err.reason}:{error:'Codex 暂时无法响应，请检查本机登录与对话状态。'}));
    }
  });
  srv.maxConnections=60;return srv;
}
const loopback=server(true);
loopback.on('error',e=>{console.error(e.code);process.exit(1)});
loopback.listen(PORT,'127.0.0.1',()=>{
  writeFileSync(pidFile,String(process.pid));
  log('Local http://127.0.0.1:'+PORT);
  void recoverReleases().catch(()=>log('Desktop restore pending'));
  refresh();setInterval(refresh,10000).unref();
});
function end(){
  stopping=true;dropRemote();loopback.close();loopback.closeAllConnections();shutdown();
  if(existsSync(pidFile)&&readFileSync(pidFile,'utf8')===String(process.pid))unlinkSync(pidFile);
  setTimeout(()=>process.exit(0),2500).unref();
}
process.on('SIGINT',end);process.on('SIGTERM',end);
