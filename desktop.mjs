import path from 'node:path';
import {execFile,spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {promisify} from 'node:util';
import {mkdir,writeFile,unlink,readdir,stat} from 'node:fs/promises';
import {setTimeout as wait} from 'node:timers/promises';

const base=import.meta.dirname;
const journal=path.join(base,'data','.restore');
const exec=promisify(execFile);
const allSources=['cli','vscode','exec','appServer','subAgent','subAgentReview','subAgentCompact','subAgentThreadSpawn','subAgentOther','unknown'];
export class DesktopError extends Error {}

// Only the local Windows account's installed desktop app. No pipe address,
// tool name, RPC arguments or command line are accepted from the browser.
async function desktopPipe(){
  const shell=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
  const {stdout}=await exec(shell,['-NoProfile','-NonInteractive','-ExecutionPolicy','RemoteSigned','-File',path.join(base,'desktop.ps1')],
    {windowsHide:true,cwd:base,timeout:8000,maxBuffer:2048});
  const pipe=stdout.trim();
  if(!/^\\\\\.\\pipe\\codex-app-tools-[a-f0-9-]{36}$/i.test(pipe))throw Error('missing desktop');
  return pipe;
}

async function controls(rpc,id){
  // An empty local context registers the MCP client with Desktop. Never run a
  // turn, load the user's target here, or give a chat worker these tools.
  const {thread}=await rpc.call('thread/start',{cwd:base,historyMode:'paginated',sandbox:'read-only',approvalPolicy:'on-request'});
  const threadId=thread.id;
  await rpc.call('thread/name/set',{threadId,name:'Codex Web · 本机连接'});
  const list=await rpc.call('mcpServerStatus/list',{threadId,serverName:'codex_app'});
  const tools=list.data.find(s=>s.name==='codex_app')?.tools;
  if(!tools?.read_thread||!tools?.set_thread_archived)throw Error('desktop tools unavailable');
  async function invoke(tool,params){
    const result=await rpc.call('mcpServer/tool/call',{threadId,server:'codex_app',tool,
      arguments:{threadId:id,...(['set_thread_title','navigate_to_codex_page'].includes(tool)?{}:{hostId:'local'}),...params}});
    if(result.isError)throw Error('desktop refused');
    return JSON.parse(result.content[0].text);
  }
  return {
    async show(){
      if(!tools.navigate_to_codex_page)throw new DesktopError('此版本的桌面端不支持打开指定对话。');
      const out=await rpc.call('mcpServer/tool/call',{threadId,server:'codex_app',tool:'navigate_to_codex_page',arguments:{threadId:id}});
      if(out.isError)throw new DesktopError('桌面端没有打开目标对话。');
    },
    async status(){
      const {thread:t}=await invoke('read_thread',{includeTurns:false});
      if(t?.id!==id||t.hostId!=='local'||t.kind!=='codex')throw Error('wrong desktop thread');
      return t.status?.type;
    },
    async rename(title){
      const saved=await invoke('set_thread_title',{title});
      if(saved?.threadId!==id)throw Error('unconfirmed title');
    },
    async archive(archived){
      const saved=await invoke('set_thread_archived',{archived});
      if(saved?.threadId!==id||saved.archived!==archived)throw Error('unconfirmed archive state');
    }
  };
}

// Never issue a global Escape, click screen coordinates or terminate Codex.
// Only invoke a unique named control after rechecking the turn and queue.
export async function desktopTaskButton(id,title,ctx,stillRunning,mode,label=''){
  if(!['stop','resume','steer'].includes(mode))throw new DesktopError('未知操作。');
  const resume=mode==='resume',operation={stop:'停止',resume:'继续',steer:'引导'}[mode];
  let rpc;
  try{
    rpc=ctx.connect(await desktopPipe());
    const app=await controls(rpc,id);
    const status=await app.status();
    if((resume?status!=='idle':status!=='active')||!await stillRunning())throw new DesktopError('桌面端的任务状态已改变，未执行操作。');
    await app.show();
    const exe=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
    const child=spawn(exe,['-NoProfile','-NonInteractive','-ExecutionPolicy','RemoteSigned','-File',path.join(base,'stop-desktop.ps1')],
      {windowsHide:true,cwd:base,env:{...process.env,CODEX_WEB_ACTION:mode,CODEX_WEB_ROW:Buffer.from(label).toString('base64'),
        CODEX_WEB_TARGET:Buffer.from(title).toString('base64')},stdio:['pipe','pipe','ignore']});
    const timeout=setTimeout(()=>child.kill(),12000);
    child.stdin.on('error',()=>{});
    const finished=new Promise(resolve=>{child.on('error',()=>resolve(false));child.on('close',code=>resolve(code===0))});
    let sent=false;
    try{
      for await(const line of createInterface({input:child.stdout})){
        if(line!=='READY'||sent)continue;
        if(!await stillRunning())throw new DesktopError('任务已切换，未对新任务执行操作。');
        sent=true;child.stdin.end(mode.toUpperCase()+'\n');
      }
      if(!await finished||!sent)throw new DesktopError('未能确认目标对话的'+operation+'按钮。请确认桌面窗口已打开且未最小化。');
    }finally{clearTimeout(timeout);if(child.exitCode===null)child.kill()}
  }catch(e){
    if(e instanceof DesktopError)throw e;
    throw new DesktopError('无法连接本机 Codex 的'+operation+'按钮，请确认桌面端正在运行。');
  }finally{rpc?.close()}
}

export async function checkRelated(id,read){
  // Codex can archive spawned children together with their parent.
  const query={limit:1,archived:false,useStateDbOnly:true,sourceKinds:allSources};
  const [children,attached,goal]=await Promise.all([
    read('thread/list',{...query,ancestorThreadId:id}),
    read('thread/list',{...query,attachedToThreadId:id}),
    read('thread/goal/get',{threadId:id})
  ]);
  if(children.data.length||attached.data.length)throw new DesktopError('此对话关联了子对话，归档可能影响它们，未解除占用。');
  if(goal.goal&&goal.goal.status!=='complete')throw new DesktopError('此对话还有未完成的目标，未解除占用。');
}

export async function editDesktop(id,ctx,title){
  const rpc=ctx.connect(await desktopPipe());
  try{
    const app=await controls(rpc,id);
    if(title)return await app.rename(title);
    if(await app.status()!=='idle')throw new DesktopError('这条对话仍在运行或等待确认，请稍后再归档。');
    await ctx.checkIdle();
    await app.archive(true);
  }finally{rpc.close()}
}

const record=id=>path.join(journal,id+'.pending');
async function restore(id,ctx){
  // Verify the active account on both paths, including after a timeout or
  // service restart. Only restore an ID we recorded just before archiving.
  for(const delay of [0,180,700,1600]){
    if(delay)await wait(delay);
    try{
      try{await ctx.storedThread(id)}
      catch(e){
        if(e.status!==404)throw e;
        await ctx.storedThread(id,true);
        await ctx.read('thread/unarchive',{threadId:id});
        await ctx.storedThread(id);
      }
      await unlink(record(id)).catch(()=>{});
      return;
    }catch{}
  }
  throw new DesktopError('暂时无法确认对话是否已恢复。请查看归档，网页会再次尝试恢复。');
}
export async function recoverDesktop(ctx){
  const files=await readdir(journal).catch(()=>[]);
  for(const name of files){
    if(!/^[a-f0-9-]{36}\.pending$/.test(name))continue;
    const id=name.slice(0,36);
    const info=await stat(record(id)).catch(()=>null);
    if(!info)continue;
    if(Date.now()-info.mtimeMs>86400000){await unlink(record(id)).catch(()=>{});continue}
    await restore(id,ctx).catch(()=>console.warn('Desktop restore pending'));
  }
}

export async function releaseDesktop(id,ctx){
  let rpc;
  try{
    rpc=ctx.connect(await desktopPipe());
    const app=await controls(rpc,id);
    await mkdir(journal,{recursive:true});
    await Promise.all([checkRelated(id,ctx.read),ctx.checkIdle()]);
    const status=await app.status();
    if(status==='notLoaded'&&!(await ctx.marked()))return;
    if(status!=='idle')throw new DesktopError(status==='notLoaded'?'其他进程持有写入权，桌面端无法释放。':'桌面端仍有任务或在等待确认，未解除占用。');
    await ctx.checkIdle();
    await writeFile(record(id),'',{flag:'wx'});
    try{
      await app.archive(true);
      // restore() below verifies the saved state and falls back to the
      // standalone app server if Desktop closes between the two requests.
      await app.archive(false).catch(()=>{});
    }finally{
      try{await restore(id,ctx)}
      catch(e){
        setTimeout(()=>restore(id,ctx).catch(()=>console.warn('Desktop restore pending')),5000).unref();
        throw e;
      }
    }
    for(const delay of [0,100,300,700]){
      if(delay)await wait(delay);
      if(!await ctx.marked())return;
    }
    throw new DesktopError('对话已恢复，但写入权又被占用，请重试。');
  }catch(e){
    if(e instanceof DesktopError||e.status)throw e;
    throw new DesktopError('未能通过本机 Codex 解除占用。请确认桌面端正在运行，然后重试。');
  }finally{rpc?.close()}
}
