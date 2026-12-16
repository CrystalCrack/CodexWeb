import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {readdir,realpath,stat} from 'node:fs/promises';
import path from 'node:path';
import {homedir} from 'node:os';
import {DatabaseSync} from 'node:sqlite';
import {imagesFor,imageData,uploads} from './images.mjs';
import {activity,progressTitle} from './activity.mjs';
import {saveUploads,filesFor,attachment} from './files.mjs';
import {sessions} from './storage.mjs';
import {DesktopError,releaseDesktop,recoverDesktop,checkRelated,editDesktop,desktopTaskButton} from './desktop.mjs';

const base = import.meta.dirname;
const bin = process.env.BRIDGE_CODEX || 'codex.exe';
const cleanEnv = {...process.env};
for (const k of Object.keys(cleanEnv)) if (/^(CODEX_(?!HOME$)|BRIDGE_)/i.test(k)) delete cleanEnv[k];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
export class ClientError extends Error {
  constructor(message, status=400, reason) {super(message);this.status=status;this.reason=reason}
}
const later = (fn,ms) => { const timer = setTimeout(fn,ms); timer.unref(); return timer };
class Rpc {
  constructor(desktopPipe) {
    this.next=0; this.pending=new Map(); this.closed=false;
    const args=['app-server','--stdio'];
    const env={...cleanEnv};
    if(desktopPipe){
      args.push('-c','plugins.codex-app-tools@openai-bundled.mcp_servers.codex_app.enabled=true');
      env.CODEX_APP_TOOLS_PIPE_PATH=desktopPipe;
      env.CODEX_MCP_NODE_PATH=process.execPath;
    }
    this.cp=spawn(bin,args,{cwd:base, env, windowsHide:true,stdio:['pipe','pipe','ignore']});
    this.cp.stdin.on('error',()=>this.fail());
    this.cp.on('error',()=>this.fail());
    this.cp.on('exit',()=>this.fail());
    createInterface({input:this.cp.stdout}).on('line',line=>{
      let m;
      try { m=JSON.parse(line) } catch { return }
      if(m.method){
        if(m.id!=null){
          if(this.request) this.request(m);
          else this.write({id:m.id,error:{code:-32601,message:'Unsupported request'}});
        }else this.notify?.(m.method,m.params);
        return;
      }
      const p=this.pending.get(m.id);
      if(!p) return;
      clearTimeout(p.timer);this.pending.delete(m.id);
      if(m.error) p.reject(new Error(m.error.message));
      else p.resolve(m.result);
    });
    this.ready=this.call('initialize',{clientInfo:{name:'codex_local_web',title:'Codex Local Web',version:'1.0.0'},capabilities:{experimentalApi:true}})
      .then(()=>this.write({method:'initialized'}));
    this.ready.catch(()=>this.close());
  }
  write(data){ if (!this.closed) this.cp.stdin.write(JSON.stringify(data)+'\n') }
  async call(method,params={}){
    if(method!=='initialize') await this.ready;
    if(this.closed) throw new Error('Codex connection closed');
    return new Promise((resolve,reject)=>{
      const id=++this.next;
      this.pending.set(id,{resolve,reject,timer:later(()=>{
        this.pending.delete(id); reject(new Error('timeout '+method));
      },45000)});
      this.write({id,method,params});
    });
  }
  fail(){
    if(this.closed)return;
    this.closed=true;
    for(const p of this.pending.values()){clearTimeout(p.timer);p.reject(new Error('Codex connection closed'))}
    this.pending.clear(); this.onClose?.();
  }
  close(){ if (this.closed)return; this.cp.stdin.end(); this.fail(); later(()=>{if(this.cp.exitCode===null)this.cp.kill()},5000) }
}
let reader;
function read(method,params){
  if(!reader || reader.closed)reader=new Rpc();
  return reader.call(method,params);
}
const workers=new Map(), opening=new Map(), attention=new Map(), pending=new Map(), recent=new Map();
const releasing=new Set(),dispatching=new Map();
const cache=new Map();
const allowedSource=t=>['vscode','cli','appServer'].includes(t.source)&&!t.parentThreadId&&!t.attachedToThreadId&&!t.ephemeral;
const filter={archived:false,currentAccountOnly:true,sourceKinds:['vscode','cli','appServer'],sortKey:'recency_at',useStateDbOnly:true};
function formatThread(t){
  return {id:t.id,title:(t.name||t.preview||'新对话').replace(/\s+/g,' ').trim().slice(0,100),
    projectId:t.projectId||null,pinned:t.section?.name==='Pinned'?(t.sectionEnteredAt||1):0,
    model:t.model,effort:t.reasoningEffort,cwd:t.cwd,project:path.basename(t.cwd||'')||t.cwd,updated:t.recencyAt||t.updatedAt};
}
const drives=(process.env.BRIDGE_DRIVES||process.env.SystemDrive||'C:').split(',').filter(x=>/^[A-Z]:$/i.test(x));
function isLocal(s){
  return typeof s==='string'&&/^[a-z]:[\\/]/i.test(s)&&drives.includes(s.slice(0,2).toUpperCase())&&!/[:*?"<>|\x00-\x1F]/.test(s.slice(2));
}
async function workdir(value){
  const s=typeof value==='string'?value.trim().replace(/^"(.+)"$/,'$1').replace(/^([a-z]:)$/i,'$1\\'):'';
  if(!isLocal(s))throw new ClientError('请输入 Windows 本机磁盘上的完整文件夹路径');
  try{
    const resolved=await realpath(path.normalize(s));
    if(isLocal(resolved)&&(await stat(resolved)).isDirectory())return resolved;
  }catch{}
  throw new ClientError('找不到此文件夹，或当前账号无权访问');
}
export async function folders(value,verify=false){
  if(!value&&!verify)return {path:'',parent:null,folders:drives.map(x=>x+'\\')};
  const dir=await workdir(value);
  if(verify)return {path:dir};
  const parent=path.dirname(dir);
  const entries=await readdir(dir,{withFileTypes:true}).catch(()=>{throw new ClientError('无法列出此文件夹的内容')});
  const folders=entries.filter(x=>x.isDirectory()&&!x.isSymbolicLink()&&!/^[.$]|^System Volume Information$/i.test(x.name))
    .map(x=>x.name).sort(new Intl.Collator('zh-CN',{numeric:true}).compare);
  return {path:dir,parent:dir===parent?'':parent,folders:folders.slice(0,1500),more:folders.length>1500};
}
export async function models(){
  const {data}=await read('model/list',{limit:100,includeHidden:false});
  return data.filter(m=>!m.hidden).map(m=>({
    model:m.model,label:m.displayName.replace(/-([A-Za-z]+)/g,' $1'),isDefault:m.isDefault,
    defaultEffort:m.defaultReasoningEffort,efforts:m.supportedReasoningEfforts.map(x=>x.reasoningEffort),
    fast:m.serviceTiers?.some(x=>x.id==='priority')||false
  }));
}
// Codex's model/list only advertises individual models. Map the picker
// recommendations to supported Codex pairs and keep a last-known fallback.
const fallbackSteps=[
  ['gpt-6-luna','high'],['gpt-6.2-sol','low'],['gpt-6.2-sol','medium'],
  ['gpt-6.3-astra','low'],['gpt-6.3-astra','medium'],['gpt-6.3-astra','xhigh']
];
function recommendedSteps(list){
  const available=([model,effort])=>list.some(m=>m.model===model&&m.efforts.includes(effort));
  let db;
  try{
    db=new DatabaseSync(path.join(process.env.CODEX_HOME||path.join(homedir(),'.codex'),'.codex-global-state.sqlite'),{readOnly:true});
    const rows=db.prepare("SELECT json_extract(value,'$.response.slider_settings') AS steps FROM settings WHERE key LIKE 'chatgpt-work-models-v1/%' LIMIT 2").all();
    if(rows.length===1){
      const names={extended:'high',min:'low',standard:'medium',xhigh:'xhigh'};
      const steps=JSON.parse(rows[0].steps).map(s=>[s.model_slug.replace(/-wm$/,''),names[s.thinking_effort]||s.thinking_effort]);
      if(steps.length===6&&steps.every(available))return steps;
    }
  }catch{}finally{db?.close()}
  return fallbackSteps.filter(available);
}
export async function modelPicker(){
  const list=await models();
  const steps=recommendedSteps(list).map(([model,effort])=>({model,effort}));
  return {models:list,steps};
}
export async function listThreads(archived=false){
  const threads=[];let cursor;
  do{
    const page=await read('thread/list',{...filter,archived,limit:100,cursor});
    threads.push(...page.data.filter(allowedSource).map(t=>({...formatThread(t),unread:!!page.readStates?.[t.id]?.firstUnread})));
    cursor=page.nextCursor;
  }while(cursor&&threads.length<1000);
  return threads;
}
let allowance=null,waitingForAllowance=null;
export async function usage(refresh){
  if(allowance&&Date.now()-allowance.at<(refresh?10000:90000))return allowance;
  if(!waitingForAllowance)waitingForAllowance=(async()=>{
    const [q,profile]=await Promise.all([read('account/rateLimits/read'),read('account/read',{refreshToken:false}).catch(()=>null)]);
    const limits=q.rateLimitsByLimitId?.codex||q.rateLimits;
    const windows=[limits?.primary,limits?.secondary].filter(w=>Number.isFinite(w?.usedPercent)).map(w=>({
      remaining:Math.min(100,Math.max(0,100-w.usedPercent)),minutes:w.windowDurationMins,reset:w.resetsAt
    }));
    if(!windows.length)throw new ClientError('当前账号没有可显示的限额数据',503);
    allowance={windows,at:Date.now(),plan:profile?.account?.planType||limits.planType||''};
    return allowance;
  })().finally(()=>{waitingForAllowance=null});
  return waitingForAllowance;
}
export async function defaults(){
  const {config}=await read('config/read',{});
  return {model:config.model,effort:config.model_reasoning_effort};
}
export async function plugins(){
  const r=await read('plugin/list',{});
  const installed=r.marketplaces.flatMap(m=>m.plugins).filter(p=>p.installed&&p.enabled);
  return {plugins:[...new Set(installed.map(p=>p.interface?.displayName||p.name))].sort()};
}
export async function sidebar(){
  const [threads,projectList]=await Promise.all([listThreads(),read('project/list',{limit:100}).catch(()=>({data:[]}))]);
  const projects=projectList.data.map(p=>({id:p.id,name:p.name,roots:p.roots.map(r=>r.path)}));
  // A different Codex process can own the live writer. Read only the latest turn header.
  const hot=threads.filter(t=>t.updated>Date.now()/1000-86400).slice(0,15);
  await Promise.all(hot.map(async t=>{
    const r=await read('thread/turns/list',{threadId:t.id,itemsView:'notLoaded',limit:1}).catch(()=>null);
    const last=r?.data?.[0];
    t.busy=!!workers.get(t.id)?.active||last?.status==='inProgress'||(last?.status==='interrupted'&&last.completedAt==null&&last.startedAt>Date.now()/1000-86400);
  }));
  return {threads,projects};
}
async function storedThread(id,archived=false){
  if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))throw new ClientError('无效的会话编号');
  const page=await read('thread/list',{...filter,archived,includedThreadIds:[id],limit:1});
  const t=page.data.find(t=>t.id===id&&allowedSource(t));
  if(!t)throw new ClientError('当前账号中没有此会话，可能已归档。',404);
  return t;
}
async function getThread(id){return formatThread(await storedThread(id))}
export function getImage(token,owner){return imageData(token,getThread,read,owner)}
export function getFile(token){return attachment(token,getThread,ClientError)}
function inputText(items,withImages=false){
  let text=(items||[]).map(c=>c.type==='text'?c.text:['image','localImage','imageRef'].includes(c.type)?(withImages?'':'〔图片〕'):c.name?'@'+c.name:'').filter(Boolean).join('\n').trim();
  if(text.startsWith('# Files mentioned by the user:')){
    const match=/^([\s\S]*?)\r?\n## My request:[ \t]*(?:\r?\n|$)([\s\S]*)$/.exec(text);
    if(match&&/^Image attachment: true\s*$/mi.test(match[1])){
      const extra=match[1].split(/^## /m).slice(1).filter(row=>!/^Image attachment: true\s*$/mi.test(row));
      const remaining=extra.map(row=>'## '+row.trim()).join('\n\n');
      text=remaining?'# Files mentioned by the user:\n\n'+remaining+'\n\n## My request:\n'+match[2].trim():match[2].trim();
    }
  }
  return text;
}
function recordedAnswers(body){
  const m=body.match(/^<send_user_message_question_reply>\s*([\s\S]*?)\s*<\/send_user_message_question_reply>$/);
  if(!m)return null;
  try{
    const rows=JSON.parse(m[1]);
    if(!Array.isArray(rows)||!rows.length||!rows.every(q=>typeof q.question==='string'&&typeof q.answer==='string'))return null;
    return rows.map(row=>{
      let key;
      try{const [,id,index]=JSON.parse(row.questionItemId);key=id+':'+index}catch{}
      return {key,title:row.question,answer:row.answer};
    });
  }catch{return null}
}
function imageFilenames(content){
  const names=[];
  for(const c of content||[]){
    if(c.type==='text'&&c.text?.startsWith('# Files mentioned by the user:')){
      for(const m of c.text.split('## My request:')[0].matchAll(/^## (.+?\.(?:png|jpe?g|gif|webp)): [^\n]+/gim))names.push(path.basename(m[1]).slice(0,160));
    }
  }
  return (content||[]).filter(c=>['localImage','image','imageRef'].includes(c.type))
    .map((c,i)=>names[i]||(c.path?path.basename(c.path).slice(0,160):null));
}
function messages(turn,threadId,cwd){
  const items=[];
  let heading='';
  for(const x of turn.items){
    if(x.type==='imageView'){
      items.push({id:x.id,role:'viewedImages',images:imagesFor(threadId,turn.id,x,cwd)});
      continue;
    }
    if(x.type==='reasoning'){
      const title=progressTitle(x.summary?.at(-1));
      if(title)heading=title;
      continue;
    }
    if(x.type==='userMessage')heading='';
    const actions=activity(x);
    if(actions.length){
      for(const [i,action] of actions.entries())items.push({id:x.id+'-'+i,role:action.kind==='note'?'note':'action',action,heading:heading||undefined});
      heading='';
      continue;
    }
    let role,body='';
    const images=imagesFor(threadId,turn.id,x,cwd);
    if(x.type==='userMessage'){role='user';body=inputText(x.content,images.length>0)}
    else if(x.type==='imageGeneration')role='assistant';
    else if(x.type==='agentMessage'){role=['commentary','partial_answer'].includes(x.phase)?'progress':'assistant';body=x.text}
    else if(x.type==='plan'){role='assistant';body=x.text}
    const questions=x.type==='agentMessage'&&Array.isArray(x.questions)?x.questions.filter(q=>q.title).map((q,index)=>({
      key:x.id+':'+index,title:q.title,options:(q.options||[]).filter(v=>typeof v==='string')
    })):null;
    const answers=role==='user'?recordedAnswers(body):null;
    if(answers)body=answers.map(a=>a.title+'\n'+a.answer).join('\n\n');
    const content=filesFor(threadId,cwd,role,body);
    if(role)heading='';
    const imageNames=images.length&&role==='user'?imageFilenames(x.content):undefined;
    if(body||images.length||questions?.length)items.push({id:x.id,clientId:x.clientId,role,...content,images,imageNames,questions,answers,time:x.startedAtMs||turn.startedAt*1000});
  }
  if(turn.status==='failed')items.push({id:turn.id,role:'error',body:turn.error?.message?.slice(0,600)||'任务失败，请在桌面端查看详情。'});
  return {id:turn.id,items,heading:turn.completedAt==null?heading:undefined};
}
async function pageOfMessages(id,cursor,revision,cwd){
  const key=id+':'+(cursor||'');
  if(revision&&cache.get(key)?.revision===revision)return cache.get(key).value;
  const arg={threadId:id,limit:6,itemsView:'full',deferImages:true,sortDirection:'desc',cursor};
  let page;
  try { page=await read('thread/turns/list',arg) }
  catch(e){
    if(!/legacy|paginated|not supported/i.test(e.message))throw e;
    const {thread}=await read('thread/read',{threadId:id,includeTurns:true});
    page={data:thread.turns.reverse(),nextCursor:null};
  }
  const value={turns:page.data.map(t=>messages(t,id,cwd)).reverse(),older:page.nextCursor};
  if(cache.size>=32)cache.delete(cache.keys().next().value);
  cache.set(key,{revision,value});return value;
}
const queueList=async id=>(await read('thread/queue/list',{threadId:id,limit:100})).data;
export async function archive(id){
  if(!id)return {threads:await listThreads(true)};
  const t=await storedThread(id,true);
  const r=await read('thread/turns/list',{threadId:id,limit:30,itemsView:'full',deferImages:true,sortDirection:'desc'});
  return {thread:formatThread(t),items:r.data.reverse().flatMap(turn=>messages(turn,id,t.cwd).items)
    .filter(i=>['user','assistant'].includes(i.role)&&i.body).map(i=>({role:i.role,body:i.body}))};
}
export async function findThreads({id,term}){
  if(typeof term!=='string'||!term.trim()||term.length>180)throw new ClientError('请输入 1 至 180 个字符');
  const searchTerm=term.trim();
  if(id){
    await getThread(id);
    const r=await read('thread/searchOccurrences',{threadId:id,searchTerm,limit:80});
    return {hits:r.data.map(x=>({item:x.itemId,turn:x.turnId,cursor:x.turnCursor,snippet:x.snippet.slice(0,350)}))};
  }
  const result=await read('thread/search',{searchTerm,archived:false,currentAccountOnly:true,sourceKinds:filter.sourceKinds,sortKey:'recency_at',limit:40});
  return {hits:result.data.filter(x=>allowedSource(x.thread)).map(x=>({id:x.thread.id,snippet:x.snippet.slice(0,220)}))};
}
// Only a hint after a real writer conflict. Never remove a lock or use its
// presence to deny access. Codex decides whether the next write can proceed.
const lockDir=path.join(process.env.CODEX_HOME||path.join(homedir(),'.codex'),'thread-writer-locks');
async function writerMarker(id){
  try{await stat(path.join(lockDir,id+'.lock'));return true}
  catch(e){return e.code==='ENOENT'?false:undefined}
}
export async function history(id,cursor,known,watchWriter=false){
  const record=await storedThread(id),thread=formatThread(record);
  if(cursor && (typeof cursor!=='string'||cursor.length>4096))throw new ClientError('分页位置无效');
  if(cursor)return pageOfMessages(id,cursor,null,record.cwd);
  const [head,q]=await Promise.all([read('thread/turns/list',{threadId:id,limit:1,itemsView:'notLoaded'}),queueList(id)]);
  const last=head.data[0],w=workers.get(id);
  const external=last?.status==='interrupted'&&last?.completedAt==null&&last?.startedAt>Date.now()/1000-86400;
  const busy=!!(w?.active||external||last?.status==='inProgress');
  const revision=head.itemsRevision;
  const page=revision&&revision===known?{}:await pageOfMessages(id,null,revision,record.cwd);
  const all=page.turns||cache.get(id+':')?.value.turns||[];
  const seen=new Set(all.flatMap(t=>t.items.map(x=>x.clientId)));
  const queue=q.map(x=>({queueId:x.id,key:x.clientUserMessageId,body:inputText(x.input),status:'已在 Codex 排队'}));
  for(const [key,p] of pending){
    if(p.id!==id)continue;
    if(seen.has(key)||Date.now()-p.at>120000){pending.delete(key);continue}
    const entry=queue.find(a=>a.key===key);
    if(entry){p.queued=true;if(p.error)entry.status=p.error}
    else if(p.queued)pending.delete(key);
    else queue.push({key,body:p.body,status:p.error||'Codex 已接收'});
  }
  const requests=[...attention.values()].filter(a=>a.thread===id).map(a=>a.view);
  const writerPresent=watchWriter?await writerMarker(id):undefined;
  const turnId=w?.active||(busy?last?.id:null);
  const heading=busy?(progressTitle(w?.heading?.text)||all.find(t=>t.id===turnId)?.heading||w?.plan||''):'';
  const startedAt=busy?(w?.startedAt||last?.startedAt):null;
  const resumeId=!busy&&!queue.length&&!requests.length&&last?.status==='interrupted'&&last.completedAt!=null?last.id:null;
  return {...page,thread,revision,busy,turnId,resumeId,heading,startedAt,now:Date.now(),queue,requests,writerPresent,canStop:!!w?.active,stream:w?.stream||null};
}

function createWorker(){
  const w=new Rpc();
  w.onClose=()=>{
    if(workers.get(w.id)===w)workers.delete(w.id);
    for(const [k,a] of attention)if(a.w===w)attention.delete(k);
  };
  w.notify=(method,p)=>{
    if(method==='turn/started'){
      w.active=p.turn.id;w.stream=null;w.heading=null;w.plan='';w.startedAt=p.turn.startedAt||Date.now()/1000;clearTimeout(w.timer)
    }
    if(method==='item/reasoning/summaryTextDelta'&&p.turnId===w.active){
      const key=p.itemId+'-'+p.summaryIndex;
      if(w.heading?.key!==key)w.heading={key,text:''};
      w.heading.text=(w.heading.text+p.delta).slice(0,180);
    }
    if(method==='turn/plan/updated'&&p.turnId===w.active)w.plan=progressTitle(p.plan?.find(x=>x.status==='inProgress')?.step);
    if(method==='item/agentMessage/delta'){
      if(w.stream?.id!==p.itemId)w.stream={id:p.itemId,body:''};
      w.stream.body+=p.delta;
    }
    if(method==='item/completed'&&p.item?.id===w.stream?.id) w.stream=null;
    if(method==='serverRequest/resolved')for(const [k,a] of attention)if(a.w===w&&a.rpcId===p.requestId)attention.delete(k);
    if(method==='turn/completed'){
      w.active=null; w.stream=null;w.heading=null;w.plan='';w.startedAt=null;
      for(const [k,a] of attention)if(a.w===w)attention.delete(k);
      scheduleClose(w,1800);
    }
  };
  w.request=({id,method,params:p})=>{
    const respond=result=>w.write({id,result});
    let view={key:randomUUID()};
    if(['item/commandExecution/requestApproval','item/fileChange/requestApproval'].includes(method)){
      view.kind='approval';view.reason=p.reason||'Codex 请求执行操作';
      view.command=p.command||p.grantRoot||'更改文件';view.cwd=p.cwd;
      view.allow=!p.availableDecisions||p.availableDecisions.includes('accept');
    }else if(method==='item/tool/requestUserInput'&&!p.questions.some(q=>q.isSecret)){
      view.kind='questions';view.questions=p.questions;
    }else if(method==='item/permissions/requestApproval')return respond({permissions:{},scope:'turn'});
    else if(method==='mcpServer/elicitation/request')return respond({action:'decline'});
    else return w.write({id,error:{code:-32601,message:'This request requires Codex Desktop.'}});
    attention.set(view.key,{w,rpcId:id,thread:p.threadId||w.id,view,respond});
  };
  return w;
}
function scheduleClose(w,ms){
  clearTimeout(w.timer);
  w.timer=later(async()=>{
    if(w.closed||w.active)return;
    try{if((await queueList(w.id)).length)return scheduleClose(w,5000)}catch{}
    if(!w.active)w.close();
  },ms);
}
export async function answer({id,key,decision,answers}){
  await getThread(id);
  const a=attention.get(key);
  if(!a||a.thread!==id)throw new ClientError('请求已过期');
  if(a.view.kind==='approval'){
    if(decision!=='decline'&&!(decision==='accept'&&a.view.allow))throw new ClientError('无效选择');
    a.respond({decision});
  }else{
    const reply=Object.create(null);
    for(const question of a.view.questions){
      const value=answers?.[question.id];
      if(typeof value!=='string'||!value.trim())throw new ClientError('请填写答案');
      reply[question.id]={answers:[value]};
    }
    a.respond({answers:reply});
  }
  attention.delete(key); return {ok:true};
}
const stoppingTurns=new Set();
const changingQueue=new Set();
async function steerOnDesktop(thread,turnId,entry,queue){
  const {id,title}=thread;
  const matches=(await listThreads()).filter(t=>t.title===title);
  if(matches.length!==1||matches[0].id!==id||title==='新对话')
    throw new ClientError('无法唯一定位桌面对话，消息仍在排队。',409);
  const stillQueued=async()=>{
    const [head,rows]=await Promise.all([
      read('thread/turns/list',{threadId:id,itemsView:'notLoaded',limit:1}),queueList(id)
    ]);
    const turn=head.data[0];
    return turn?.id===turnId&&turn.completedAt==null&&['inProgress','interrupted'].includes(turn.status)
      &&rows.length===queue.length&&rows.every((x,i)=>x.id===queue[i].id)
      &&rows.some(x=>x.id===entry.id&&x.clientUserMessageId===entry.clientUserMessageId&&inputText(x.input)===inputText(entry.input));
  };
  const label=inputText(entry.input).replace(/\s+/g,' ').trim();
  if(queue.length>1&&(!label||label.length>1024||queue.filter(q=>inputText(q.input).replace(/\s+/g,' ').trim()===label).length!==1))
    throw new ClientError('无法区分桌面队列中的这条消息，未执行引导。',409);
  try{
    await desktopTaskButton(id,title,desktopContext,stillQueued,'steer',queue.length===1?'':label);
  }catch(e){
    if(e instanceof DesktopError)throw new ClientError(e.message,409);
    throw e;
  }
  for(const ms of [150,350,700,1200]){
    await wait(ms);
    if(!(await queueList(id)).some(x=>x.id===entry.id))return;
  }
  throw new ClientError('已按下桌面端的引导按钮，尚未确认队列变化。',409);
}

// Claim the exact queued submission before steering. If the worker already
// picked it up, delete returns false and we must not submit a second copy.
async function steerOnWeb(w,turnId,entry,queue){
  const threadId=w.id;
  const {input,clientUserMessageId,responsesapiClientMetadata}=entry;
  const original={threadId,input,clientUserMessageId,responsesapiClientMetadata};
  if(w.active!==turnId)throw new ClientError('当前任务已切换，未执行引导。',409);
  const result=await w.call('thread/queue/delete',{threadId,queuedSubmissionId:entry.id});
  if(!result.deleted)throw new ClientError('该消息已离开队列，未重复发送。',409);
  try{
    await w.call('turn/steer',{...original,expectedTurnId:turnId});
  }catch(e){
    // A lost response is ambiguous. Never auto-send a second copy in that case.
    if(/timeout |connection closed/i.test(e.message)){
      pending.delete(clientUserMessageId);
      throw new ClientError('引导回执丢失。请先核对对话，避免重复发送。',409);
    }
    let restored;
    try{restored=(await read('thread/queue/add',original)).queuedSubmission}
    catch{
      pending.delete(clientUserMessageId);
      throw new ClientError('未能恢复排队消息，请核对对话后重新发送。',409);
    }
    if(queue.at(-1)!==entry){
      const ids=queue.map(x=>x===entry?restored.id:x.id);
      await read('thread/queue/reorder',{threadId,queuedSubmissionIds:ids}).catch(()=>{});
    }
    throw new ClientError('当前任务未接受引导，已将消息重新排队。',409);
  }
}
export async function changeQueue({id,action,queueId,key,turnId},owner){
  if(!['steer','delete'].includes(action)||typeof queueId!=='string'||!queueId||typeof key!=='string')
    throw new ClientError('无效的排队操作');
  if(changingQueue.has(id)||stoppingTurns.has(id)||releasing.has(id))throw new ClientError('正在处理此对话，请稍候。',409);
  changingQueue.add(id);
  try{
    const thread=await getThread(id);
    const rows=await queueList(id),w=workers.get(id);
    if(!owner&&!w?.active)throw new ClientError('只有本机或同一账号的设备可管理桌面队列。',403);
    const entry=rows.find(x=>x.id===queueId&&x.clientUserMessageId===key);
    if(!entry)throw new ClientError('排队消息已发生变化，请查看最新队列。',409);
    if(action==='delete'){
      const result=await read('thread/queue/delete',{threadId:id,queuedSubmissionId:entry.id});
      if(!result.deleted)throw new ClientError('消息已离开队列，无法删除。',409);
    }else{
      if(typeof turnId!=='string'||!turnId)throw new ClientError('没有可引导的任务。',409);
      if(w?.active)await steerOnWeb(w,turnId,entry,rows);
      else await steerOnDesktop(thread,turnId,entry,rows);
    }
    if(pending.get(key)?.id===id)pending.delete(key);
    return {ok:true};
  }finally{changingQueue.delete(id)}
}
export async function interrupt(id,turnId,owner){
  const thread=await getThread(id);
  if(!turnId||typeof turnId!=='string')throw new ClientError('请刷新对话后再停止当前任务。',409);
  if(stoppingTurns.has(id)||changingQueue.has(id))throw new ClientError('正在处理此对话，请稍候。',409);
  const w=workers.get(id);
  if(w?.active){
    if(w.active!==turnId)throw new ClientError('任务已切换，未停止新任务。',409);
    await w.call('turn/interrupt',{threadId:id,turnId});
    return {ok:true};
  }
  if(!owner)throw new ClientError('只有本机或同一账号的设备可停止桌面任务。',403);
  const stillRunning=async()=>{
    const last=(await read('thread/turns/list',{threadId:id,itemsView:'notLoaded',limit:1})).data[0];
    return last?.id===turnId&&last.completedAt==null&&['inProgress','interrupted'].includes(last.status);
  };
  stoppingTurns.add(id);
  try{
    if(!await stillRunning())throw new ClientError('本轮任务已经结束。',409);
    const matches=(await listThreads()).filter(t=>t.title===thread.title);
    if(matches.length!==1||matches[0].id!==id||thread.title==='新对话')
      throw new ClientError('同名或未命名的对话无法安全定位，请先设置一个唯一标题。',409);
    await desktopTaskButton(id,thread.title,desktopContext,stillRunning,'stop');
    for(const ms of [180,400,800,1600]){
      await wait(ms);
      if(!await stillRunning())return {ok:true};
    }
    throw new ClientError('已按下桌面停止按钮，尚未确认任务结束，请留意当前状态。',409);
  }catch(e){
    if(e instanceof DesktopError)throw new ClientError(e.message,409);
    throw e;
  }finally{stoppingTurns.delete(id)}
}

// An empty continuation has its own trigger. Never replay the last prompt,
// attachments or a fabricated "continue" message.
export async function resumeTask({id,turnId,choice},owner){
  const thread=await getThread(id);
  if(!turnId||typeof turnId!=='string')throw new ClientError('请刷新对话后重试。');
  if(opening.has(id)||dispatching.has(id)||stoppingTurns.has(id))throw new ClientError('此对话正在更新，请稍后再试。',409);
  opening.set(id,true);
  const paused=async()=>{
    const [head,q]=await Promise.all([read('thread/turns/list',{threadId:id,limit:1,itemsView:'notLoaded'}),queueList(id)]);
    const last=head.data[0];
    return last?.id===turnId&&last.status==='interrupted'&&last.completedAt!=null&&!q.length&&!workers.get(id)?.active&&!dispatching.has(id)
      &&![...attention.values()].some(a=>a.thread===id);
  };
  let w=workers.get(id);
  try{
    const options={};
    if(choice){
      const m=await validateModel(choice);
      options.model=m.model;options.effort=choice.effort;
      if(choice.fast===true&&m.fast)options.serviceTier='priority';
      if(choice.fast===false)options.serviceTier=null;
      if(choice.plan)options.collaborationMode={mode:'plan',settings:{model:m.model,reasoning_effort:choice.effort,developer_instructions:null}};
    }
    if(!await paused())throw new ClientError('任务状态已变化，未重复开始。',409);
    if(w)clearTimeout(w.timer);
    if(!w){
      const next=createWorker();
      try{
        const resumed=await next.call('thread/resume',{threadId:id,excludeTurns:true});
        if(resumed.thread.id!==id)throw new ClientError('会话已变化，请刷新后重试。',409);
        w=next;w.id=id;workers.set(id,w);
      }catch(e){
        next.close();
        if(!writerConflict(e))throw e;
        if(!owner)throw new ClientError('请在同账号设备上继续桌面任务。',403);
        if(choice)throw new ClientError('桌面端仍在管理这条对话，请先保存模型设置或撤销未生效的更改。',409);
        const matches=(await listThreads()).filter(t=>t.title===thread.title);
        if(matches.length!==1||matches[0].id!==id||thread.title==='新对话')
          throw new ClientError('同名或未命名的对话无法安全定位，请先设置一个唯一标题。',409);
        await desktopTaskButton(id,thread.title,desktopContext,paused,'resume');
        for(const ms of [180,400,800,1600]){
          await wait(ms);
          if(!await paused())return {ok:true};
        }
        throw new ClientError('已按下继续，正在等待桌面端同步。请先核对任务状态。',409);
      }
    }
    if(!await paused())throw new ClientError('任务已变化，未重复开始。',409);
    const result=await w.call('turn/start',{threadId:id,input:[],turnTrigger:'resume_interrupted_task',...options});
    if(result.turn.status==='inProgress')w.active=result.turn.id;
    cache.delete(id+':');
    return {ok:true};
  }catch(e){
    if(e instanceof DesktopError)throw new ClientError(e.message,409);
    if(e instanceof ClientError)throw e;
    throw new ClientError('暂时无法确认继续结果，请刷新后查看当前任务。',409);
  }finally{
    opening.delete(id);
    if(w&&!w.active&&!w.closed)scheduleClose(w,2500);
  }
}

async function validateModel(choice){
  const m=(await models()).find(m=>m.model===choice?.model);
  if(!m||!m.efforts.includes(choice?.effort))throw new ClientError('所选模型或推理强度不可用，请刷新页面');
  return m;
}
const writerConflict=e=>/active writer|already loaded|thread-store conflict/i.test(e.message);
const desktopContext={read,storedThread,connect:pipe=>new Rpc(pipe)};
export function recoverReleases(){return recoverDesktop(desktopContext)}
export async function manageThread({id,action,title,projectId}){
  if(!['rename','archive','restore','read','unread','project','pin','unpin'].includes(action))throw new ClientError('未知操作');
  const before=await storedThread(id,action==='restore');
  if(opening.has(id))throw new ClientError('正在更新这条对话，请稍后重试。',409);
  opening.set(id,true);
  try{
    if(action==='project'){
      if(projectId!==null&&!(await read('project/list',{limit:100})).data.some(p=>p.id===projectId))
        throw new ClientError('找不到这个项目，请刷新列表。');
      await read('thread/metadata/update',{threadId:id,projectId:projectId??''});
    }else if(action==='pin'||action==='unpin'){
      const pin=(await read('threadSection/list',{})).data.find(s=>s.name==='Pinned');
      if(!pin)throw new ClientError('当前 Codex 没有可用的置顶分组。');
      if(action==='pin'||before.section?.id===pin.id)
        await read('thread/section/move',{threadId:id,sectionId:action==='pin'?pin.id:null});
    }else if(action==='read'||action==='unread'){
      const page=await read('thread/list',{...filter,includedThreadIds:[id],limit:1});
      const receipt=page.readStates?.[id];
      if(!receipt?.revision)throw new ClientError('此对话暂不支持设置已读状态。');
      await read('thread/readState/update',{threadId:id,expectedRevision:receipt.revision,operation:{type:action}});
    }else if(action==='restore'){
      await read('thread/unarchive',{threadId:id});
    }else{
      const renaming=action==='rename';
      if(renaming){
        if(typeof title!=='string'||!title.trim()||title.length>100||/[\x00-\x1f]/.test(title))throw new ClientError('请填写 1 至 100 个字符的标题');
        title=title.trim();
      }else{
        releasing.add(id);
        await checkIdle(id,true);
        await checkRelated(id,read);
      }
      const w=workers.get(id);
      if(!w&&await writerMarker(id)){
        await editDesktop(id,{...desktopContext,checkIdle:()=>checkIdle(id,true)},renaming?title:null);
      }else if(renaming){
        const params={threadId:id,name:title};
        if(w)await w.call('thread/name/set',params);else await read('thread/name/set',params);
      }else{
        await checkIdle(id,true);
        if(w)await w.call('thread/archive',{threadId:id});else await read('thread/archive',{threadId:id});
      }
    }
    for(const delay of [0,100,250,550]){
      if(delay)await wait(delay);
      const t=await storedThread(id,action==='archive').catch(()=>null);
      if(!t||action==='rename'&&t.name!==title)continue;
      if(action==='project'&&(t.projectId||null)!==projectId)continue;
      if(['pin','unpin'].includes(action)&&(t.section?.name==='Pinned')!==(action==='pin'))continue;
      return {id:before.id,action};
    }
    throw new ClientError('暂时无法确认操作结果，请刷新列表。',409);
  }catch(e){
    if(e instanceof ClientError)throw e;
    if(e instanceof DesktopError)throw new ClientError(e.message,409);
    throw new ClientError('未能完成操作，请刷新列表后重试。',409);
  }finally{opening.delete(id);releasing.delete(id)}
}
async function checkIdle(id,strict){
  const [head,q]=await Promise.all([read('thread/turns/list',{threadId:id,limit:1,itemsView:'notLoaded'}),queueList(id)]);
  const last=head.data[0];
  if(q.length||workers.get(id)?.active||last?.status==='inProgress'||strict&&(
    dispatching.has(id)||[...attention.values()].some(a=>a.thread===id)||
    last&&last.status!=='completed'&&last.completedAt==null))
    throw new ClientError('任务运行、排队或等待确认中，完成后可重试',409,'busy');
  if(strict)await getThread(id);
}

// Save subsequent-turn settings without adding a user message or creating a fork.
export function updateModel(data){return changeSettings(data,false)}
export function releaseWriter(data){return changeSettings(data,true)}
async function changeSettings({id,model,effort},release){
  await getThread(id);
  if(opening.has(id))throw new ClientError('正在更新对话，请稍后重试',409);
  opening.set(id,true);
  if(release)releasing.add(id);
  const save=!release||model!==undefined||effort!==undefined;
  let w;
  try{
    if(save)await validateModel({model,effort});
    await checkIdle(id,release);
    if(release&&!workers.has(id)&&await writerMarker(id)){
      await releaseDesktop(id,{...desktopContext,marked:()=>writerMarker(id),checkIdle:()=>checkIdle(id,true)});
      await checkIdle(id,true);
    }
    if(!save)return {id,released:true};
    w=workers.get(id);
    if(!w){
      w=createWorker();
      const resumed=await w.call('thread/resume',{threadId:id,excludeTurns:true});
      if(resumed.thread.id!==id)throw new ClientError('对话已变更，请刷新后重试',409);
      w.id=id;workers.set(id,w);
    }
    clearTimeout(w.timer);
    if(w.active)throw new ClientError('任务运行中，完成后可重试',409);
    await w.call('thread/settings/update',{threadId:id,model,effort});
    // The read process sees the state database after the writer flushes its update.
    for(const delay of [40,120,240,500,1000]){
      await wait(delay);
      const verified=await getThread(id);
      if(verified.model===model&&verified.effort===effort)return {id,model,effort};
    }
    throw new ClientError('尚未确认保存，请重试',409);
  }catch(e){
    if(e instanceof DesktopError)throw new ClientError(e.message,409,'releaseFailed');
    if(writerConflict(e)){
      const marker=await writerMarker(id);
      throw new ClientError('写入权仍被占用。',409,marker?'writer':'conflict');
    }
    throw e;
  }finally{
    opening.delete(id);releasing.delete(id);
    if(w&&!w.id)w.close();
    else if(w&&!w.active&&!w.closed)scheduleClose(w,1800);
  }
}

// An open desktop thread owns its writer. Add to Codex's cross-process queue
// first. Only resume a still-pending thread if no client already owns it.
async function wake(id,key){
  for(const delay of [1400,12500,25000]){
    await wait(delay);
    const p=pending.get(key);
    if(!p||workers.has(id)||opening.has(id))return;
    const q=await queueList(id);
    if(!q.some(x=>x.clientUserMessageId===key))return;
    opening.set(id,true);
    const w=createWorker();
    w.id=id;
    try{
      await w.call('thread/resume',{threadId:id,excludeTurns:true});
      workers.set(id,w);
      scheduleClose(w,22000);
      return;
    }catch(e){
      w.close();
      if(!/active writer|already loaded|thread-store conflict/i.test(e.message)){
        p.error='已排队，请在桌面端打开此对话'; return;
      }
    }finally{opening.delete(id)}
  }
}
async function submit({id,body,key,choice,fork=false,images,directory,files}){
  const input=uploads(images,ClientError);
  if(fork&&(!(choice||directory)||!id))throw new ClientError('请先选择新设置和来源对话');
  const cwdOverride=directory?await workdir(directory):null;
  const upload=await saveUploads(files,images,ClientError);
  if(body||upload)input.unshift({type:'text',text:(upload?.header||'')+body,text_elements:[]});
  try{
  const location=cwdOverride?{cwd:cwdOverride,runtimeWorkspaceRoots:[cwdOverride]}:{};
  if(!id||choice||cwdOverride){
    const before=id?await getThread(id):null;
    let options={};
    if(choice){
      const m=await validateModel(choice);
      options={model:m.model,effort:choice.effort};
      if(choice.fast&&m.fast) options.serviceTier='priority';
      if(choice.fast===false) options.serviceTier=null;
      if(choice.plan) options.collaborationMode={mode:'plan',settings:{model:m.model,reasoning_effort:choice.effort,developer_instructions:null}};
    }
    const sourceId=id;
    if(id&&!fork&&(workers.get(id)?.active||opening.has(id)||(await queueList(id)).length))throw new ClientError('此对话仍在运行或排队，尚未发送。请稍后更改设置，或新建分支。',409);
    if(id&&!fork)opening.set(id,true);
    const w=(id&&!fork&&workers.get(id))||createWorker();
    clearTimeout(w.timer);
    try{
      const config={sandbox:'workspace-write',approvalPolicy:'on-request',model:options.model,...location};
      if(!id){
        const cwd=cwdOverride||path.join(sessions,new Date().toISOString().slice(0,10)+'-'+randomUUID().slice(0,8));
        if(!cwdOverride)mkdirSync(cwd,{recursive:true});
        const created=await w.call('thread/start',{cwd,historyMode:'paginated',...config});
        id=created.thread.id;
      }else if(fork){
        const created=await w.call('thread/fork',{threadId:id,excludeTurns:true,deferGoalContinuation:true,...config});
        id=created.thread.id;
      }else if(!w.id){
        await w.call('thread/resume',{threadId:id,excludeTurns:true,model:options.model,...location});
      }
      w.id=id;
      workers.set(id,w);
      const result=await w.call('turn/start',{threadId:id,clientUserMessageId:key,input,...options,...location});
      if(result.turn.status==='inProgress')w.active=result.turn.id;
      if(!before||fork)await w.call('thread/name/set',{threadId:id,name:fork?('分支 · '+before.title).slice(0,60):body.replace(/\s+/g,' ').slice(0,45)||files?.[0]?.name||'图片对话'}).catch(()=>{});
    }catch(e){
      if(!w.active)w.close();
      if(!fork&&sourceId&&writerConflict(e))
        throw new ClientError('桌面端仍保留这条对话的写入权，消息尚未发送。',409,'writer');
      throw e;
    }finally{if(sourceId&&!fork)opening.delete(sourceId)}
  }else{
    await getThread(id);
    const w=workers.get(id);
    if(w) scheduleClose(w,25000);
    await (w||reader).call('thread/queue/add',{threadId:id,clientUserMessageId:key,input});
    if(!w)wake(id,key).catch(()=>{const p=pending.get(key);if(p)p.error='请在桌面端查看排队状态'});
  }
  }catch(e){
    if(upload&&e instanceof ClientError)await upload.undo();
    throw e;
  }
  pending.set(key,{id,body:body||files?.[0]?.name||'〔图片〕',at:Date.now()});
  later(()=>pending.delete(key),125000);
  return {id,key};
}
export function send(data){
  if(typeof data.body!=='string'||(!data.body.trim()&&!data.images?.length&&!data.files?.length)||data.body.length>30000)throw new ClientError('请输入消息或添加附件，文字上限为 30000 个字符');
  if(typeof data.key!=='string'||!/^[a-f0-9-]{32,40}$/.test(data.key))throw new ClientError('缺少发送编号');
  if(recent.has(data.key))return recent.get(data.key);
  const id=data.id;
  if(id&&releasing.has(id))throw new ClientError('正在解除占用，消息尚未发送。',409,'busy');
  if(id)dispatching.set(id,(dispatching.get(id)||0)+1);
  const job=submit({...data,body:data.body.trim()}).finally(()=>{
    if(!id)return;
    const left=dispatching.get(id)-1;
    if(left)dispatching.set(id,left);else dispatching.delete(id);
  });
  recent.set(data.key,job);
  later(()=>recent.delete(data.key),600000);
  return job;
}
export function shutdown(){
  for(const w of workers.values())w.close();
  reader?.close();
}
