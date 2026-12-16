import path from 'node:path';

// Only forward public action metadata. In particular, don't serialize tool
// arguments, environment, stdout, file contents, or private reasoning items.
function clean(s,n=4096){
  return String(s||'').slice(0,n+200)
    .replace(/-----BEGIN [^\n]{1,50}PRIVATE KEY-----[\s\S]*/gi,'[私钥已隐藏]')
    .replace(/\b(Bearer|Basic)\s+\S+/gi,'$1 [已隐藏]')
    .replace(/\b(sk-|gh[pousr]_|github_pat_|tskey-|eyJ)[A-Za-z0-9._-]{12,}/g,'[已隐藏]')
    .replace(/((?:passw(?:or)?d|password|secret|cookie|api[-_]?key|access[-_]?token|authorization|token)["']?\s*(?:[:=]\s*|\s+))("[^"]*"|'[^']*'|\S+)/gi,'$1[已隐藏]')
    .replace(/(https?:\/\/)[^/\s@]+@/gi,'$1[已隐藏]@')
    .replace(/(https?:\/\/[^\s?'"]+)\?[^\s"']+/gi,'$1?…').slice(0,n);
}
function command(s){
  let t=String(s||'').replace(/^(?:"[^"]*\\(?:powershell|pwsh)\.exe"|(?:powershell|pwsh)(?:\.exe)?)\s+(?:-NoProfile\s+)?-Command\s+/i,'');
  if(t.startsWith("'")&&t.endsWith("'"))t=t.slice(1,-1).replaceAll("'\"'","'");
  return clean(t);
}
function counts(c){
  const lines=(c.diff||'').split(/\r?\n/);
  if(lines.at(-1)==='')lines.pop();
  if(c.kind.type==='add')return [lines.length,0];
  if(c.kind.type==='delete')return [0,lines.length];
  return [lines.filter(l=>l.startsWith('+')&&!l.startsWith('+++ ')).length,lines.filter(l=>l.startsWith('-')&&!l.startsWith('--- ')).length];
}
// Use only the short display heading from the public summary channel.
export function progressTitle(summary){
  if(typeof summary!=='string')return '';
  const line=summary.trim().split(/\r?\n/,1)[0].replace(/^(?:#+\s*|\*{1,2})|[*]+$/g,'').trim();
  return line&&line.length<=96?clean(line,96):'';
}
const toolLabels={
  read_thread:['正在读取聊天','已读取聊天'],wait_threads:['正在等待聊天','已等待聊天'],
  list_threads:['正在查找聊天','已查看聊天列表'],send_message_to_thread:['正在发送消息','已发送消息'],
  create_thread:['正在新建聊天','已新建聊天'],read_thread_terminal:['正在读取终端','已读取终端'],
  spawnAgent:['正在启动子任务','已启动子任务'],wait:['正在等待子任务','已等待子任务'],
  sendMessage:['正在发送消息','已发送消息'],sendInput:['正在发送输入','已发送输入'],
  followupTask:['正在分派任务','已分派任务'],closeAgent:['正在关闭子任务','已关闭子任务'],
  listAgents:['正在查看子任务','已查看子任务'],interruptAgent:['正在停止子任务','已停止子任务'],
  resumeAgent:['正在恢复子任务','已恢复子任务']
};
export function activity(x){
  const status=x.status||'completed';
  const common={status,elapsed:x.durationMs??(x.startedAtMs&&x.completedAtMs?Math.max(0,x.completedAtMs-x.startedAtMs):null)};
  switch(x.type){
    case 'contextCompaction':return [{...common,kind:'note',symbol:'compact',text:'上下文已自动压缩'}];
    case 'sleep':return [{...common,kind:'tool',text:'等待',label:'已等待 '+Math.max(1,Math.round(x.durationMs/1000))+' 秒'}];
    case 'subAgentActivity':return [{...common,kind:'tool',text:'子任务',label:({started:'已启动子任务',interacted:'已更新子任务',interrupted:'子任务已停止',completed:'子任务已完成'})[x.kind]}];
    case 'imageView':return [{...common,kind:'tool',text:'查看图片',label:'已查看图片'}];
    case 'commandExecution':
      return [{...common,kind:'shell',text:command(x.command),code:x.exitCode}];
    case 'fileChange':
      return x.changes.map(c=>({...common,kind:'edit',text:path.basename(c.path),file:c.path,operation:c.kind.type,counts:counts(c)}));
    case 'webSearch':
      return [{...common,kind:'search',text:clean(x.query||x.action?.query||x.action?.url||x.action?.pattern||'网页',240)}];
    case 'mcpToolCall':
    case 'collabAgentToolCall':
    case 'dynamicToolCall':{
      const tool=String(x.tool||'').split(/__|\./).at(-1);
      if(tool==='update_up_next'){
        const s=x.arguments?.status;
        return typeof s==='string'&&s.trim()?[{...common,kind:'note',symbol:'nextStep',text:clean(s,128)}]:[];
      }
      const label=Object.hasOwn(toolLabels,tool)&&status!=='failed'?toolLabels[tool][status==='inProgress'?0:1]:undefined;
      return [{...common,kind:'tool',label,text:clean([x.server||x.namespace,x.tool].filter(Boolean).join(' · '),140)}];
    }
    default:return [];
  }
}
