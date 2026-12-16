'use strict';
const $=id=>document.getElementById(id);
const paths={
  pictures:'M5 8V5q0-2 2-2h12q2 0 2 2v10q0 2-2 2h-2M3 10l10-2q2-.4 2.4 1.6l1.4 8q.4 2-1.6 2.4l-10 2q-2 .4-2.4-1.6l-1.4-8Q1 10.4 3 10ZM3 18l3.5-4 3.5 2 2-2.5 4.5 3.5',
  compact:'M9 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4m4-18h4a2 2 0 0 1 2 2v11m-12-9h8M8 11h6m-6 4h4m5 3 3 3 3-3m-3 3v-6',
  nextStep:'M13 4l5 5-5 5m5-5H9a6 6 0 1 0 0 12h4',
  outline:'M10 6h11M10 17h7M3 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M3 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  globe:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2a18 18 0 0 0 0 20M12 2a18 18 0 0 1 0 20',
  pop:'M14 4h6v6m0-6L9 15M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
  archive:'M3 4h18v4H3zM5 8v12h14V8m-10 5h6',
  link:'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',
  file:'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h6',
  clip:'M20 10L10 20a5 5 0 0 1-7-7L14 2a3.5 3.5 0 0 1 5 5L8 18a2 2 0 0 1-3-3l10-10',
  filter:'M3 6h18M6 12h12M9 18h6',diamond:'M12 3l9 9-9 9-9-9z',
  dot:'M6 5q3-6 8-2 7-1 7 6 4 6-3 10-3 5-9 2-7 0-6-7-4-6 3-9M7 10q1.5-2 3 0m3 0q1.5-2 3 0',
  library:'M9 4V3h8q3 0 3 3v10h-2M5 6h9q2 0 2 2v11q0 2-2 2H5q-2 0-2-2V8q0-2 2-2M9 6v3q0 2 2 2h5',
  branch:'M5 8v8m1-8a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 1 1 0 5.4M6 22a2.7 2.7 0 1 1 0-5.4A2.7 2.7 0 1 1 6 22M18 21.5a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 1 1 0 5.4M18 16V9q0-4-4-4h-2m2-2-2 2 2 2',
  plugin:'M19 19a9 9 0 1 1 2-7 3 3 0 0 1-6 1V9m0 3a4 4 0 1 1-4-4',
  grid:'M6.5 3a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7M17.5 3a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7M6.5 14a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7M17.5 14a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7',
  laptop:'M3 16V6q0-2 2-2h14q2 0 2 2v10M3 16h18l1.5 3q0 1-1.5 1H3q-1.5 0-1.5-1z',
  mic:'M8.5 5.5a3.5 3.5 0 0 1 7 0v6a3.5 3.5 0 0 1-7 0zm-4 6a7.5 7.5 0 0 0 15 0M12 19v3m-3 0h6',
  wave:'M4 9v6M9 4v16m5-13v10m5-7v4',
  shell:'M5 3h14q3 0 3 3v12q0 3-3 3H5q-3 0-3-3V6q0-3 3-3M7 9l3 3-3 3m6 0h4',
  pin:'M14 3l7 7-3 1-4 4v4l-9-9h4l4-4zM9.5 14.5 3 21',
  folderOpen:'M3 17V6q0-2 2-2h5l3 3h5q2 0 2 2v1M3 20l3-9h16l-3 9z',
  photo:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M3 16l5-5 6 6 3-3 4 4M17 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  save:'M12 3v13m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
  plus:'M4 12h16M12 4v16',flash:'M14 2 3 14h8l-1 8 11-13h-8z',
  queued:'M4 4v12a2 2 0 0 0 2 2h14m-3-3 3 3-3 3M8 6h7M8 10h4',
  steer:'M4 6v4a3 3 0 0 0 3 3h13m-4-4 4 4-4 4',
  trash:'M3 6h18M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M5 6l1 13q0 2 2 2h8q2 0 2-2l1-13M10 10v7m4-7v7',
  reset:'M3 3v6h6M3.6 8a9 9 0 1 1-.2 7',right:'m9 5 7 7-7 7',
  infinity:'M12 12C9.6 9 8 7.5 5.8 7.5a4.5 4.5 0 1 0 0 9c4.1 0 8.2-9 12.4-9a4.5 4.5 0 1 1 0 9c-2.2 0-3.8-1.5-6.2-4.5',
  bulb:'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zm1 3h4',
  panel:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M9 4v16',
  edit:'M12 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-6M16.8 3.3a2.7 2.7 0 0 1 3.9 3.9l-9.1 9.1-5 1.2 1.2-5z',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  refresh:'M20 11a8 8 0 1 0-1.2 5.4M20 5v6h-6',
  screen:'M5 4h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M12 17v4m-4 0h8',
  more:'M5 12h.6m6.1 0h.6m6.1 0h.6',
  down:'M12 4v16m-7-7 7 7 7-7',up:'M12 20V4m-7 7 7-7 7 7',stop:'M5 5h14v14H5z',
  close:'M6 6l12 12m0-12L6 18',copy:'M10 9h9q2 0 2 2v8q0 2-2 2h-9q-2 0-2-2v-8q0-2 2-2M4 15q-1 0-1-2V5q0-2 2-2h8q2 0 2 2',
  check:'M4 12l5 5L20 6',cube:'M12 2 3 7v10l9 5 9-5V7L12 2M3 7l9 5 9-5M12 12v10',
  folder:'M3 7q0-2 2-2h5l3 3h6q2 0 2 2v8q0 2-2 2H5q-2 0-2-2z'
};
function icon(k){
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');
  const p=document.createElementNS(s.namespaceURI,'path');
  for(const [name,val] of Object.entries({d:paths[k],fill:k==='stop'?'currentColor':'none',stroke:'currentColor','stroke-width':k==='more'?3.6:k==='up'?2.3:1.65,'stroke-linejoin':'round','stroke-linecap':'round'}))p.setAttribute(name,val);
  s.append(p);return s;
}
for(const target of document.querySelectorAll('[data-icon]'))target.prepend(icon(target.dataset.icon));
function el(tag,cls='',value=''){const e=document.createElement(tag);e.className=cls;e.textContent=value;return e}
function button(text,click,cls=''){const b=el('button',cls,text);b.onclick=click;return b}
const md=window.markdownit({html:false,linkify:false,typographer:false,breaks:false});
md.validateLink=url=>/^https?:\/\//i.test(url)||/^codexfile:\d+$/.test(url);
md.renderer.rules.image=(tokens,i)=>md.utils.escapeHtml(tokens[i].content||'〔图片〕');
function markdown(text,item){
  const m=el('div','markdown');
  const links=item?.links||[];
  let parsed='',start=0;
  for(const [i,link] of links.entries()){
    if(!session?.owner&&!item.files?.[link.index])continue;
    parsed+=text.slice(start,link.start)+'[文件](codexfile:'+i+')';start=link.end;
  }
  m.innerHTML=md.render(parsed+text.slice(start));
  m.querySelectorAll('a').forEach(a=>{
    if(a.protocol==='codexfile:'){
      const link=links[Number(a.getAttribute('href').slice(10))];
      const f=item?.files?.[link?.index];
      if(!link||(!session?.owner&&!f)){a.replaceWith(a.textContent);return}
      const b=button(link.label.replace(/^\x60(.+)\x60$/,'$1'),()=>{
        if($('panel').open)$('panel').close();
        if(session.owner)openHost(link.path,link.line);
        else if(f)openResource({...f,line:link.line,type:'file'});
      },'hostLink');
      b.title=link.path+(link.line?' · 第 '+link.line+' 行':'');
      a.replaceWith(b);return;
    }
    a.target='_blank';a.rel='noopener noreferrer';
    if(a.protocol==='https:')a.onclick=e=>{
      if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();openResource({type:'web',url:a.href,name:a.textContent||a.host});
    };
  });
  m.querySelectorAll('pre>code').forEach(code=>{
    const source=code.textContent;
    const bar=el('div','codeBar'),btn=button('',()=>copy(source,btn),'icon');
    btn.setAttribute('aria-label','复制代码');btn.title='复制代码';btn.append(icon('copy'));
    bar.append(el('span','',code.className.replace(/^language-/,'')),btn);
    code.parentElement.prepend(bar);
  });
  return m;
}
const feed=$('feed'),input=$('input'),mobile=matchMedia('(max-width:760px)');
let session,threads=[],current='',loaded=false,revision=null,older=null,turns=[],sending=false,epoch=0,fetching=false,loadingMore=false;
let pinned=true,questionKey='',visibleKey='',lastList=0,pollTask,polls=0;
const drafts=new Map(),choices=new Map(),starting=new Map();
const modelWrites=new Map(),modelNotes=new Map();
let settingsVersion=0,resumeId=null;
const resuming=new Set();
const photoDrafts=new Map();
const attached=()=>photoDrafts.get(current)||[];
let activeThread=null,modelList=[],projectList=[],filterMode='all',moreProjects=false;
let newDefaults={},recording=null;
const visit=[],bookmarks=new Set();
let cursor=-1;
try{for(const id of JSON.parse(localStorage.getItem('codex-web-pins')||'[]'))bookmarks.add(id)}catch{}
const expanded=new Map(),directories=new Map();
const effortNames={minimal:'最小',none:'无',low:'轻度',medium:'中',high:'高',xhigh:'极高',max:'Max',ultra:'Ultra',persistent:'持续模式'};
const idKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
function notice(msg){$('notice').textContent=msg||'';$('notice').hidden=!msg}
function update(){
  input.disabled=!loaded||!session?.access;
  const blank=!input.value.trim()&&!attached().length;
  $('mic').disabled=$('pickAudio').disabled=$('pickProject').disabled=input.disabled||sending;
  const canStop=!!(current&&loaded&&session?.access&&$('stop').dataset.turn);
  const canResume=!!(current&&loaded&&resumeId&&blank&&!canStop&&session?.access);
  $('stop').hidden=!canStop||!blank;
  $('resumeTask').hidden=!canResume;
  $('resumeTask').disabled=!canResume||sending||resuming.has(resumeId)||modelWrites.has(current);
  $('send').hidden=canResume||!$('stop').hidden;
  $('send').title=canStop?'发送并排队':'发送';
  $('send').setAttribute('aria-label',$('send').title);
  $('access').hidden=!!current||!$('planTag').hidden;
  input.readOnly=!!recording;
  $('recording').hidden=!recording;
  document.querySelector('.tools').hidden=!!recording;
  $('send').disabled=input.disabled||sending||modelWrites.has(current)||blank;
  $('model').disabled=input.disabled||sending||!!modelWrites.get(current)?.release;
  $('retryModel').disabled=input.disabled||sending||modelWrites.has(current);
  $('pickImage').disabled=input.disabled||sending;
  $('pickFile').disabled=input.disabled||sending;
  $('folder').disabled=input.disabled||sending;
}
function resize(){input.style.height='0px';input.style.height=input.scrollHeight+'px';update();if(pinned)bottom()}
function bottom(){feed.scrollTop=feed.scrollHeight;pinned=true;$('bottom').hidden=true}
feed.onscroll=()=>{pinned=feed.scrollHeight-feed.scrollTop-feed.clientHeight<70;$('bottom').hidden=pinned;updateRail()};
$('bottom').onclick=bottom;
async function api(route,data={}){
  const r=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json','X-Codex-Web':'1'},body:JSON.stringify(data),signal:AbortSignal.timeout(55000)});
  const json=await r.json();
  if(r.status===401){locked();throw Error('请重新配对')}
  if(!r.ok){const e=Error(json.error||'连接失败');e.status=r.status;e.reason=json.reason;throw e}
  return json;
}
function locked(){
  replyFade.reset();
  $('queue').renderKey=null;
  cancelVoice();
  for(const dlg of document.querySelectorAll('dialog[open]'))dlg.close();
  for(const key of ['projects','pins','panelContent','windows','sampleQuestion','directories'])$(key).replaceChildren();
  threads=[];projectList=[];input.value='';turns=[];drafts.clear();
  for(const job of modelWrites.values())clearTimeout(job.timer);
  modelWrites.clear();modelNotes.clear();choices.clear();resumeId=null;
  if($('viewer').open)$('viewer').close();
  for(const files of photoDrafts.values())for(const f of files)URL.revokeObjectURL(f.url);
  photoDrafts.clear();$('attachments').replaceChildren();$('attachments').hidden=true;
  session={access:false};$('locked').showModal();$('messages').replaceChildren();$('threads').replaceChildren();$('queue').replaceChildren();$('requests').replaceChildren();$('stream').replaceChildren();$('title').textContent='Codex';update();
  resetResources();showTask(null);closeWorkspaceMenus();threadPop.replaceChildren();$('summaryCard').replaceChildren();fullSearch=[];clearTimeout(searchDelay);
}
$('locked').oncancel=e=>e.preventDefault();
$('pair').onclick=async()=>{try{await api('pair',{code:$('pin').value.trim()});location.reload()}catch(e){$('pairError').textContent=e.message}};
$('pin').onkeydown=e=>{if(e.key==='Enter')$('pair').click()};
function clock(time){return time?new Date(time).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}):''}
function age(s){
  const m=Math.max(0,(Date.now()/1000-s)/60);
  return m<1?'刚刚':m<60?Math.floor(m)+' 分':m<1440?Math.floor(m/60)+' 时':m<10080?Math.floor(m/1440)+' 天':new Date(s*1000).toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'});
}
const normalized=s=>(s||'').replace(/\//g,'\\').replace(/\\+$/,'').toLowerCase();
const projectThreads=p=>threads.filter(t=>t.projectId?t.projectId===p.id:p.roots.some(root=>normalized(root)===normalized(t.cwd)));
function threadRow(t){
  const b=button('',()=>select(t.id),'thread');
  b.title=t.title+' · '+age(t.updated);b.append(el('span','',t.title));
  if(t.busy){const spinner=el('span','spinner');spinner.title='运行中';b.append(spinner)}
  b.setAttribute('aria-current',String(t.id===current));
  if(t.unread&&!t.busy&&t.id!==current)b.append(el('span','unreadDot'));
  const row=el('div','threadRow');
  const more=button('',()=>threadMenu(t,more),'icon pin');
  more.title='对话选项';more.setAttribute('aria-label','对话选项 · '+t.title);more.setAttribute('aria-haspopup','menu');
  more.append(icon('more'));row.append(b,more);
  row.oncontextmenu=e=>{e.preventDefault();threadMenu(t,more)};
  return row;
}
function drawList(){
  const q=$('search').value.trim().toLowerCase();
  const frag=document.createDocumentFragment(),projects=$('projects');
  projects.replaceChildren();
  const hits=threads.filter(t=>(!q||(t.title+' '+t.project).toLowerCase().includes(q))&&
    (filterMode==='all'||(filterMode==='active'?t.busy:!projectList.some(p=>p.roots.some(dir=>normalized(dir)===normalized(t.cwd))))));
  if($('oldest').checked)hits.reverse();
  $('projectGroup').hidden=!!q||filterMode!=='all'||!projectList.length;
  $('navItems').hidden=!!q;
  $('archive').hidden=!!q||filterMode!=='all'||!session?.owner;
  $('open').classList.toggle('attention',threads.some(t=>t.unread&&t.id!==current));
  const saved=[...threads.filter(t=>t.pinned).sort((a,b)=>b.pinned-a.pinned),...threads.filter(t=>!t.pinned&&bookmarks.has(t.id))];
  $('pinGroup').hidden=!!q||filterMode!=='all'||!saved.length;
  $('pins').replaceChildren(...saved.map(threadRow));
  $('create').setAttribute('aria-current',String(!current));
  const groups=projectList.map(p=>({...p,threads:projectThreads(p)})).sort((a,b)=>(b.threads[0]?.updated||0)-(a.threads[0]?.updated||0));
  for(const [i,p] of groups.entries()){
    if(!moreProjects&&i>=2&&!p.threads.some(t=>t.id===current))continue;
    const opened=expanded.get(p.id)??(i===0||p.threads.some(t=>t.id===current));
    const line=el('div','projectRow');
    const toggle=button('',()=>{expanded.set(p.id,!opened);drawList()},'projectToggle');
    toggle.append(icon(opened?'folderOpen':'folder'),el('span','',p.name));
    toggle.title=p.roots.join('\n');toggle.setAttribute('aria-expanded',String(opened));
    const add=button('',()=>{select('');if(p.roots[0])directories.set('',p.roots[0]);directoryLabel()},'icon');
    add.title='在 '+p.name+' 中新建聊天';add.setAttribute('aria-label',add.title);add.append(icon('edit'));
    line.append(toggle,add);projects.append(line);
    if(opened){
      const children=el('div','children');
      for(const t of p.threads)children.append(threadRow(t));
      if(!p.threads.length)children.append(el('div','empty','暂无对话'));
      projects.append(children);
    }
  }
  $('projectMore').hidden=groups.length<=2;$('projectMore').title=moreProjects?'收起项目':'显示全部项目';
  $('projectMore').setAttribute('aria-label',$('projectMore').title);
  for(const t of hits)if($('pinGroup').hidden||!bookmarks.has(t.id)&&!t.pinned)frag.append(threadRow(t));
  addSearchResults(frag,q,hits);
  if(!frag.childElementCount&&!hits.length)frag.append(el('div','empty',q?'没有匹配的对话':'暂无对话'));
  $('recent').textContent=q?'搜索结果':({all:'最近',active:'运行中',other:'非项目对话'})[filterMode];
  $('threads').replaceChildren(frag);
  for(const btn of document.querySelectorAll('[data-filter]'))btn.setAttribute('aria-pressed',String(btn.dataset.filter===filterMode));
}
async function list(){const r=await api('list');threads=r.threads;projectList=r.projects||[];drawList();lastList=Date.now()}
$('projectMore').onclick=()=>{moreProjects=!moreProjects;drawList()};
$('searchBtn').onclick=()=>{
  const show=$('searchRow').hidden;$('searchRow').hidden=!show;
  if(show)$('search').focus();else{$('search').value='';drawList()}
};
$('search').onkeydown=e=>{if(e.key==='Escape')$('searchBtn').click()};
function sideMenus(keep=''){
  $('filters').hidden=keep!=='filters';
  $('filterBtn').setAttribute('aria-expanded',String(keep==='filters'));
}
$('filterBtn').onclick=()=>sideMenus($('filters').hidden?'filters':'');
for(const btn of document.querySelectorAll('[data-filter]'))btn.onclick=()=>{filterMode=btn.dataset.filter;drawList();sideMenus()};
$('oldest').onchange=drawList;
document.addEventListener('click',e=>{if(!e.target.closest('.brand,#filters'))sideMenus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')sideMenus()});
$('search').oninput=()=>{queueSearch();drawList()};
$('refresh').onclick=()=>list().catch(e=>notice(e.message));
function title(t){
  activeThread=t||(!current?newDefaults:null);
  $('title').textContent=t?.title||'新对话';document.title=$('title').textContent+' · Codex';
  modelLabel();
  directoryLabel();
}
const fastModes=new Map();
const canRelease=note=>!!(session?.owner&&note?.writer&&!note.ready&&!note.busy);
const releaseHint='写入权被占用。解除时会短暂归档并恢复，侧栏位置可能变化。';
function modelLabel(){
  const override=choices.get(current),m=override?.model||activeThread?.model;
  const name=modelList.find(x=>x.model===m)?.label||(m||'默认模型').replace(/^gpt-/i,'GPT-').replace(/-([a-z])/g,(_,x)=>' '+x.toUpperCase());
  const effort=override?.effort||activeThread?.effort;
  $('modelText').textContent=name;
  $('effortText').textContent=effort==='persistent'?'持续':effortNames[effort]||effort||'';
  $('effortText').classList.toggle('persistent',effort==='persistent');
  $('effortText').title=effortNames[effort]||'';
  $('model').classList.toggle('fastOn',!!(override?.fast??fastModes.get(current)));
  $('planTag').hidden=!override?.plan;
  $('plan').setAttribute('aria-pressed',String(!!override?.plan));
  $('access').hidden=!!current||!!override?.plan;
  const note=modelNotes.get(current);
  $('modelFeedback').hidden=!note;
  $('shortcut').hidden=!!note;
  $('modelFeedback').dataset.state=note?.ready?'ready':note?.state||'';
  $('modelMessage').textContent=note?.text||'';
  $('retryModel').hidden=$('undoModel').hidden=note?.state!=='error';
  $('retryModel').textContent=canRelease(note)?'解除占用并切换':'重试';
  $('retryModel').classList.toggle('release',canRelease(note));
  $('model').classList.toggle('pending',note?.state==='error');
  $('model').title=note?.text||'选择模型和推理强度';
}
function closePopups(){
  sliderDrag=null;
  $('track').classList.remove('dragging');
  $('picker').hidden=$('extras').hidden=true;
  $('model').setAttribute('aria-expanded','false');$('add').setAttribute('aria-expanded','false');
}
let lastRegular='xhigh',fetchedModels=0,recommendedSteps=[],sliderDrag=null;
const pickerModes=new Map();
function rememberMode(id,mode){
  pickerModes.set(id,mode);
  try{localStorage.setItem('codex-picker-mode/'+(id||'new'),mode)}catch{}
}
function pickerMode(choice){
  if(!recommendedSteps.some(x=>x.model===choice.model&&x.effort===choice.effort))return 'model';
  let mode=pickerModes.get(current);
  try{mode??=localStorage.getItem('codex-picker-mode/'+(current||'new'))}catch{}
  return mode==='model'?'model':'default';
}
function selected(){
  const override=choices.get(current);
  const m=modelList.find(x=>x.model===(override?.model||activeThread?.model))||modelList.find(x=>x.isDefault)||modelList[0];
  const effort=override?.effort||activeThread?.effort;
  return {m,model:m.model,effort:m.efforts.includes(effort)?effort:m.defaultEffort,plan:!!override?.plan,fast:override?.fast??fastModes.get(current)};
}
async function loadModels(){
  if(!modelList.length||Date.now()-fetchedModels>120000){
    const catalog=await api('models');
    modelList=catalog.models;
    recommendedSteps=catalog.steps||[];
    if(!modelList.length)throw Error('没有可用模型');
    fetchedModels=Date.now();
  }
}
function saveModel(id,choice,delay=0,release=false){
  if(!id||!choice||!session?.access)return;
  const job=modelWrites.get(id)||{};
  if(job.release||release&&job.running)return;
  job.release=release;
  job.next={model:choice.model,effort:choice.effort};
  modelWrites.set(id,job);
  modelNotes.set(id,{state:'saving',writer:release,text:release?'正在解除占用并保存模型…':'正在保存模型…'});
  if(id===current){modelLabel();update()}
  clearTimeout(job.timer);
  if(!job.running)job.timer=setTimeout(()=>persistModel(id,job),delay);
}
function modelSaved(id,text){
  const choice=choices.get(id);
  if(choice&&!choice.plan&&choice.fast===fastModes.get(id))choices.delete(id);
  const note={state:'saved',text};
  modelNotes.set(id,note);
  setTimeout(()=>{
    if(modelNotes.get(id)!==note)return;
    modelNotes.delete(id);if(current===id)modelLabel();
  },2600);
}
function syncPendingModel(note,r){
  if(note?.state!=='error'||modelNotes.get(current)!==note)return;
  const choice=choices.get(current);
  if(!choice)return;
  if(choice.model===r.thread.model&&choice.effort===r.thread.effort){
    modelSaved(current,'已同步模型和推理强度');
    return;
  }
  if(!note.writer)return;
  if(note.missingSince){delete note.missingSince;lastList=0}
  const busy=note.busy=r.busy||r.queue.length>0||r.requests.length>0;
  note.ready=!busy&&r.writerPresent===false;
  note.text=busy?'待切换 · 任务运行或排队中，完成后可重试'
    :note.ready?'占用已解除，点「重试」保存所选模型'
    :note.failure||(!session.owner?'待切换 · 请用同一 Tailscale 账号的设备解除占用。':releaseHint);
}
async function persistModel(id,job){
  if(modelWrites.get(id)!==job)return;
  job.running=true;
  const wanted=job.next;
  job.next=null;
  try{
    const saved=await api(job.release?'release':'model',{id,...wanted});
    if(modelWrites.get(id)!==job)return;
    const cached=threads.find(t=>t.id===id);
    if(cached)Object.assign(cached,saved);
    if(id===current&&activeThread){Object.assign(activeThread,saved);settingsVersion++}
    if(!job.next)modelSaved(id,job.release?'占用已解除，模型和推理强度已保存':'模型和推理强度已保存');
  }catch(e){
    if(modelWrites.get(id)!==job)return;
    const writer=e.reason==='writer'||e.reason==='releaseFailed';
    const failure=e.reason==='releaseFailed'?e.message:null;
    if(!job.next)modelNotes.set(id,{state:'error',writer,failure,text:failure||(writer&&session.owner?releaseHint:'待切换 · '+(e.status?e.message:'无法确认保存，请重试'))});
  }finally{
    if(modelWrites.get(id)===job){
      job.running=false;
      if(job.next)job.timer=setTimeout(()=>persistModel(id,job),100);
      else modelWrites.delete(id);
      if(id===current){modelLabel();update();pollSoon()}
    }
  }
}
function changeChoice(patch,delay=0){
  const {m,...old}=selected(),c={...old,...patch};
  const same=c.model===activeThread?.model&&c.effort===activeThread?.effort;
  const switching='model' in patch||'effort' in patch;
  if(same&&!c.plan&&c.fast===fastModes.get(current)&&!modelWrites.has(current))choices.delete(current);
  else choices.set(current,c);
  if(current&&switching){
    if(!same||modelWrites.has(current))saveModel(current,c,delay);
    else modelNotes.delete(current);
  }
  modelLabel();
  if(!$('picker').hidden)drawPicker();
}
function stepsFor(s){
  return pickerMode(s)==='default'?recommendedSteps:
    s.m.efforts.filter(effort=>effort!=='persistent').map(effort=>({model:s.model,effort}));
}
function drawPicker(preview,position){
  const s=selected(),group=pickerMode(s)==='default',steps=stepsFor(s);
  const display=preview||s,m=modelList.find(m=>m.model===display.model)||s.m,effort=display.effort;
  const persistent=effort==='persistent',ultra=effort==='ultra',fast=!!s.fast&&m.fast;
  const pos=persistent?steps.length:Math.max(0,steps.findIndex(x=>x.model===m.model&&x.effort===effort));
  if(!preview&&!persistent)lastRegular=effort;
  const panel=$('adjust');
  panel.classList.toggle('compactSet',group);
  panel.classList.toggle('persistent',persistent);
  panel.classList.toggle('ultra',ultra);
  panel.classList.toggle('fastTrack',fast);
  $('effortName').textContent=persistent?'持续':effortNames[effort]||effort;
  $('pickName').textContent=persistent||ultra?'使用额度消耗更快':m.label;
  $('chooseModel').title=m.label+' · '+(effortNames[effort]||effort)+' · 选择模型';
  $('chooseModel').setAttribute('aria-label','选择模型，'+m.label+' '+(effortNames[effort]||effort));
  $('fast').disabled=!m.fast;$('fast').setAttribute('aria-pressed',String(fast));
  $('reset').hidden=group||!recommendedSteps.length;
  $('persistent').hidden=group||!m.efforts.includes('persistent');
  $('persistent').setAttribute('aria-pressed',String(persistent));
  const slider=$('slider');
  slider.max=persistent?steps.length:Math.max(1,steps.length-1);slider.value=pos;slider.disabled=steps.length<2;
  slider.setAttribute('aria-label',group?'默认模型集':'推理强度');
  slider.setAttribute('aria-valuetext',(group?m.label+' ':'')+(effortNames[effort]||effort));
  const key=steps.map(x=>x.model+'-'+x.effort).join('/');
  if($('dots').dataset.key!==key){
    $('dots').dataset.key=key;
    $('dots').replaceChildren(...steps.map(x=>{
      const dot=el('span');
      dot.title=(group?(modelList.find(m=>m.model===x.model)?.label||x.model)+' ':'')+(effortNames[x.effort]||x.effort);
      return dot;
    }));
  }
  const progress=position??pos/Math.max(1,Number(slider.max));
  for(const [i,dot] of [...$('dots').children].entries())dot.classList.toggle('lit',i<=progress*Number(slider.max));
  $('track').style.setProperty('--position',String(progress));
  animateEffort(fast||ultra||persistent);
}
function moveSlider(e){
  const drag=sliderDrag;
  if(!drag||drag.pointer!==e.pointerId)return;
  const p=Math.min(1,Math.max(0,(e.clientX-drag.left)/drag.width));
  const index=Math.round(p*drag.max);
  drag.choice=drag.steps[index];
  drawPicker(drag.choice,p);
}
$('slider').onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||sliderDrag)return;
  const track=$('track'),r=track.getBoundingClientRect(),s=selected();
  e.preventDefault();
  e.currentTarget.focus({preventScroll:true});
  e.currentTarget.setPointerCapture(e.pointerId);
  sliderDrag={pointer:e.pointerId,left:r.left+17,width:Math.max(1,r.width-34),steps:stepsFor(s),max:Number(e.currentTarget.max)};
  track.classList.add('dragging');moveSlider(e);
};
$('slider').onpointermove=moveSlider;
$('slider').onpointerup=e=>{
  if(sliderDrag?.pointer!==e.pointerId)return;
  moveSlider(e);
  const next=sliderDrag.choice;
  sliderDrag=null;$('track').classList.remove('dragging');
  if(next)changeChoice(next,150);else drawPicker();
};
$('slider').onpointercancel=$('slider').onlostpointercapture=()=>{
  if(!sliderDrag)return;
  sliderDrag=null;$('track').classList.remove('dragging');drawPicker();
};
const reducePickerMotion=matchMedia('(prefers-reduced-motion: reduce)');
let effortFrame=0;
function animateEffort(active){
  const canvas=$('effortMotion');
  canvas.hidden=!active;
  if(!active||effortFrame)return;
  function paint(now){
    effortFrame=0;
    if(canvas.hidden||$('picker').hidden||$('adjust').hidden||document.hidden)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const scale=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    }
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
    const persistent=$('adjust').classList.contains('persistent'),ultra=$('adjust').classList.contains('ultra');
    const end=persistent?w:$('bar').getBoundingClientRect().width;
    const t=reducePickerMotion.matches?0:now*.001;
    ctx.save();ctx.beginPath();ctx.rect(0,0,end,h);ctx.clip();
    for(let i=0;i<(persistent?35:ultra?31:19);i++){
      const speed=(ultra?20:persistent?12:73)*(1+(i*17%13)/12);
      const x=((i*93.73+t*speed)%w),y=4+(i*13.31%(h-8))+1.75*Math.sin(t*2+i*7.1);
      const pulse=.5+.5*Math.cos(t*(2+i%4)+i*2.41);
      const radius=(persistent||ultra ? 0.85 : 0.66)+pulse*(i%5===0?1.45:.72);
      ctx.fillStyle='rgba(255,255,255,'+(.17+pulse*.66)+')';
      ctx.shadowBlur=ultra?5:persistent?2:3;ctx.shadowColor='#fff';
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
    if(!reducePickerMotion.matches)effortFrame=requestAnimationFrame(paint);
  }
  effortFrame=requestAnimationFrame(paint);
}
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&!$('picker').hidden&&!$('adjust').hidden)drawPicker();
});
function adjust(){
  $('adjust').hidden=false;$('modelMenu').hidden=true;drawPicker();
}
$('modelSubtitle').append(icon('right'));
$('model').onclick=async()=>{
  if(!$('picker').hidden)return closePopups();
  closePopups();
  try{
    const stamp=epoch;
    await loadModels();
    if(stamp!==epoch)return;
    $('model').setAttribute('aria-expanded','true');$('picker').hidden=false;adjust();
  }catch(e){notice(e.message)}
};
$('slider').oninput=()=>{
  if(sliderDrag)return;
  const s=selected(),steps=stepsFor(s);
  const item=steps[Number($('slider').value)];
  if(item)changeChoice(item,300);
};
$('persistent').onclick=()=>{
  const {m,effort}=selected();
  changeChoice({effort:effort==='persistent'?(m.efforts.includes(lastRegular)?lastRegular:m.defaultEffort):'persistent'});
};
$('fast').onclick=()=>changeChoice({fast:!selected().fast});
$('retryModel').onclick=()=>{
  closePopups();
  saveModel(current,choices.get(current),0,canRelease(modelNotes.get(current)));
};
$('undoModel').onclick=()=>{choices.delete(current);modelNotes.delete(current);modelLabel();update()};
function resetToSet(){
  const target=recommendedSteps[0];
  if(!target)return;
  rememberMode(current,'default');
  changeChoice({...target});adjust();
}
$('reset').onclick=resetToSet;
$('recommended').append(icon('check'));
$('chooseModel').onclick=()=>{
  const s=selected();
  const recommended=pickerMode(s)==='default';
  $('recommended').setAttribute('aria-pressed',String(recommended));
  $('recommended').hidden=!recommendedSteps.length;
  $('adjust').hidden=true;$('modelMenu').hidden=false;
  const rows=modelList.map(m=>{
    const active=!recommended&&s.model===m.model;
    const row=button(m.label,()=>{
      const effort=m.efforts.includes(s.effort)?s.effort:m.defaultEffort;
      rememberMode(current,'model');
      changeChoice({model:m.model,effort,fast:m.fast?s.fast:undefined});
      adjust();$('chooseModel').focus({preventScroll:true});
    },'modelRow');
    row.setAttribute('aria-pressed',String(active));
    if(active)row.append(icon('check'));
    return row;
  });
  $('modelOptions').replaceChildren(...rows);
  $('modelMenu').scrollTop=0;
};
$('recommended').onclick=()=>pickerMode(selected())==='default'?adjust():resetToSet();
$('add').onclick=()=>{
  const opening=$('extras').hidden;
  closePopups();if(!opening)return;
  $('add').setAttribute('aria-expanded','true');$('extras').hidden=false;
};
$('planTag').onclick=$('plan').onclick=async()=>{
  try{await loadModels();changeChoice({plan:!selected().plan});closePopups()}catch(e){notice(e.message)}
};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.anchor'))closePopups()});
document.addEventListener('focusin',e=>{if(!e.target.closest('.anchor'))closePopups()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('picker').hidden&&!$('modelMenu').hidden){adjust();$('chooseModel').focus();return}
  if(e.key==='Escape')closePopups();
});
$('closeConflict').onclick=()=>$('conflict').close();
$('releaseOnly').onclick=async()=>{
  const id=current,stamp=epoch;
  if(!id||!session.owner||sending||id!==$('conflict').dataset.thread)return;
  $('conflict').close();
  const choice=choices.get(id);
  if(choice&&modelNotes.get(id)?.state==='error')return saveModel(id,choice,0,true);
  sending=true;update();
  const status={state:'saving',writer:true,text:'正在解除占用…'};
  modelNotes.set(id,status);modelLabel();
  try{
    await api('release',{id});
    if(stamp===epoch)notice('写入权已释放，草稿已保留。确认后即可发送。');
  }catch(e){if(stamp===epoch)notice(e.status?e.message:'暂时无法确认解除结果，草稿已保留。')}
  finally{
    if(modelNotes.get(id)===status)modelNotes.delete(id);
    sending=false;modelLabel();update();pollSoon();
  }
};
$('original').onclick=()=>{$('conflict').close();choices.delete(current);modelNotes.delete(current);directories.delete(current);directoryLabel();modelLabel();sendMessage(false)};
$('fork').onclick=()=>{$('conflict').close();sendMessage(true)};
async function copy(text,target){
  try{
    if(navigator.clipboard&&isSecureContext)await navigator.clipboard.writeText(text);
    else{
      const a=el('textarea');a.value=text;(target.closest('dialog')||document.body).append(a);a.select();
      const ok=document.execCommand('copy');a.remove();if(!ok)throw Error();
    }
    target.replaceChildren(icon('check'));setTimeout(()=>target.replaceChildren(icon('copy')),1400);
  }catch{target.title='请长按文字复制';notice('请选中文字后复制')}
}
let gallery=[],photoIndex=0;
function viewPhoto(urls,index){
  gallery=urls;photoIndex=(index+urls.length)%urls.length;
  $('largeImage').src=urls[photoIndex];$('largeImage').classList.remove('zoom');
  $('download').href=urls[photoIndex];
  $('imageNumber').textContent=(photoIndex+1)+' / '+urls.length;
  $('previousImage').hidden=$('nextImage').hidden=urls.length<2;
  if(!$('viewer').open)$('viewer').showModal();
}
$('closeViewer').onclick=()=>$('viewer').close();
$('viewer').onclose=()=>{$('largeImage').removeAttribute('src');$('download').removeAttribute('href');gallery=[]};
$('previousImage').onclick=()=>viewPhoto(gallery,photoIndex-1);
$('nextImage').onclick=()=>viewPhoto(gallery,photoIndex+1);
$('viewer').onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();viewPhoto(gallery,photoIndex+(e.key==='ArrowRight'?1:-1))}
};
$('largeImage').onclick=()=>$('largeImage').classList.toggle('zoom');
$('viewer').onclick=e=>{if(e.target===$('viewer')||e.target===$('imageArea'))$('viewer').close()};
function galleryNode(urls){
  const root=el('div','photos');
  for(const [i,url] of urls.entries()){
    const btn=button('',()=>viewPhoto(urls,i),'thumbnail');
    const img=el('img');img.alt='图片 '+(i+1);img.loading='lazy';img.decoding='async';
    btn.setAttribute('aria-label','查看图片 '+(i+1));
    img.onerror=()=>{btn.disabled=true;btn.textContent='原图不可用';btn.title='原始图片已移走、过期或无法读取'};
    img.src=url;btn.append(img);root.append(btn);
  }
  return root;
}
function renderDraft(){
  const files=attached(),root=$('attachments');
  root.replaceChildren();root.hidden=!files.length;
  files.forEach((f,i)=>{
    const tile=el('div','draftTile');
    let pic;
    if(f.image){
      const urls=files.filter(x=>x.image).map(x=>x.url);
      pic=button('',()=>viewPhoto(urls,urls.indexOf(f.url)),'thumbPreview');
      const img=el('img');img.src=f.url;img.alt=f.file.name||'图片';pic.append(img);
    }else{
      pic=el('div','fileChip');pic.title=f.file.name;
      pic.append(icon('clip'),el('span','',f.file.name));
    }
    const remove=button('',()=>{
      if(sending)return;
      URL.revokeObjectURL(f.url);
      photoDrafts.set(current,files.filter(x=>x!==f));renderDraft();
    },'removeImage');
    remove.append(icon('close'));remove.setAttribute('aria-label',(f.image?'移除图片 ':'移除文件 ')+(i+1));
    tile.append(pic,remove);root.append(tile);
  });
  update();if(pinned)bottom();
}
function addFiles(files){
  if(!loaded||sending||!session?.access)return;
  const selected=Array.from(files);
  if(!selected.length)return;
  if(selected.some(f=>!f.size))return notice('请选择非空文件，文件夹请先压缩。');
  if(attached().length+selected.length>8)return notice('一次最多添加 8 个附件。');
  const bytes=attached().reduce((n,x)=>n+x.file.size,0)+selected.reduce((n,f)=>n+f.size,0);
  if(bytes>20*1024*1024)return notice('一次发送的附件总大小不能超过 20 MB。');
  photoDrafts.set(current,[...attached(),...selected.map(file=>({file,url:URL.createObjectURL(file),image:/^image\/(png|jpeg|gif|webp)$/i.test(file.type)}))]);
  notice('');renderDraft();
}
function dataURL(f){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('图片读取失败'));
    reader.readAsDataURL(f.file);
  });
}
$('pickImage').onclick=()=>{closePopups();$('fileInput').click()};
$('pickFile').onclick=()=>{closePopups();$('anyFile').click()};
$('anyFile').onchange=$('fileInput').onchange=e=>{addFiles(e.target.files);e.target.value=''};
document.addEventListener('paste',e=>{
  if(document.querySelector('dialog[open]')||e.target!==input&&e.target.matches('input,textarea'))return;
  const files=Array.from(e.clipboardData?.files||[]);
  if(files.length){e.preventDefault();addFiles(files);input.focus()}
});
const composer=document.querySelector('.composer');
window.addEventListener('dragover',e=>{
  if(e.dataTransfer.types.includes('Files')){e.preventDefault();composer.classList.add('dropping')}
});
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)composer.classList.remove('dropping')});
window.addEventListener('drop',e=>{
  composer.classList.remove('dropping');
  if(e.dataTransfer.files.length){e.preventDefault();if(!document.querySelector('dialog[open]'))addFiles(e.dataTransfer.files)}
});
function fileLink(f){
  const a=el('a','fileChip');a.href=f.url;a.download=f.name;a.title='下载 '+f.name;
  const card=el('span','fileActions');
  const preview=button('',()=>{if($('panel').open)$('panel').close();openResource({...f,type:'file'})},'filePreview');
  preview.title='预览 '+f.name;preview.append(icon('file'),el('span','',f.name));
  a.setAttribute('aria-label',a.title);a.append(icon('save'));card.append(preview,a);return card;
}
function message(item){
  if(item.role==='user'){
    const wrap=el('div','userWrap');
    if(item.images?.length)wrap.append(galleryNode(item.images));
    if(item.files?.length){
      const files=el('div','fileList');files.append(...item.files.map(fileLink));wrap.append(files);
    }
    if(item.body)wrap.append(el('div','msg user',item.body));
    const meta=el('div','meta');
    meta.append(el('time','',clock(item.time)));
    if(item.body){
      const c=button('',()=>copy(item.body,c),'icon');
      c.title='复制消息';c.setAttribute('aria-label',c.title);c.append(icon('copy'));meta.append(c);
    }
    wrap.append(meta);return wrap;
  }
  const m=el('div','msg '+item.role);
  if(item.role==='assistant'){
    const meta=el('div','meta');
    const c=button('',()=>copy(item.body,c),'icon');c.title='复制回复';c.setAttribute('aria-label',c.title);c.append(icon('copy'));
    if(item.body){meta.append(c);m.append(markdown(item.body,item))}
    if(item.images?.length)m.append(galleryNode(item.images));
    meta.append(el('time','',clock(item.time)));m.append(meta);
  }else {m.textContent=item.body;m.title=clock(item.time)}
  const extraFiles=item.files?.filter((f,i)=>!item.links?.some(x=>x.index===i));
  if(extraFiles?.length){
    const files=el('div','fileList');files.append(...extraFiles.map(fileLink));
    if(item.role==='assistant')m.querySelector('.meta').before(files);else m.prepend(files);
  }
  return m;
}
const replySent=new Set();
function askCard(q,send,queued=false){
  const box=el('section','askCard');
  const label=el('div','askTitle',q.title),opts=el('div','options'),field=el('textarea','freeAnswer');
  field.rows=1;field.placeholder='也可以自己填写回答';field.setAttribute('aria-label','自定义回答');
  const clear=()=>{for(const b of opts.children)b.setAttribute('aria-pressed','false')};
  field.oninput=clear;
  for(const [i,o] of (q.options||[]).entries()){
    const name=typeof o==='string'?o:o.label;
    const b=button('',()=>{clear();b.setAttribute('aria-pressed','true');field.value=name},'option');
    const text=el('span','',name);if(o.description)text.append(el('small','',o.description));
    b.append(el('span','index',String(i+1)),text,icon('check'));opts.append(b);
  }
  box.append(label,opts,field);
  if(send){
    const row=el('div','askRow'),submit=button(queued?'发送回答':'提交回答',async()=>{
      if(!field.value.trim())return field.focus();
      submit.disabled=true;
      try{await send(field.value.trim());submit.textContent=queued?'已发送':'已提交'}
      catch(e){submit.disabled=false;notice(e.message)}
    },'normal primary');
    row.append(el('small','',queued?'作为消息发到对话，运行中会排队。':''),submit);box.append(row);
  }
  return {box,field};
}
function answered(a,q,time){
  const wrap=el('div','replyWrap'),bubble=el('div','answered');
  function review(){
    const {box,field}=askCard(q,null);
    field.readOnly=true;field.value=a.answer;
    box.querySelectorAll('.option').forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(q.options[i]===a.answer));
      b.disabled=true;
    });
    $('sampleQuestion').replaceChildren(box);$('pastQuestion').showModal();
  }
  const title=q?button(a.title,review,'answeredTitle'):el('div','answeredTitle',a.title);
  if(q)title.title='查看当时的选项';
  bubble.append(title,el('div','answerText',a.answer));
  const meta=el('div','meta'),copyBtn=button('',()=>copy(a.title+'\n'+a.answer,copyBtn),'icon');
  copyBtn.setAttribute('aria-label','复制问答');copyBtn.append(icon('copy'));
  if(q){const peek=button('',review,'icon');peek.append(icon('filter'));peek.title='回看提问';peek.setAttribute('aria-label','回看提问');meta.append(peek)}
  meta.append(el('time','',clock(time)),copyBtn);wrap.append(bubble,meta);return wrap;
}
// Keep a single timeline when a streaming item moves into saved history.
// Only the fading edge has temporary spans. Completed text stays plain text.
const replyFade=(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  const fadeMs=320;
  let frame=0,last=null,savedId=null;
  function finish(){
    cancelAnimationFrame(frame);frame=0;
    if(!last?.parts)return;
    for(const part of last.parts){
      if(part.chars){
        part.node.data=part.text;
        for(const s of part.edge)s.remove();
      }else part.node.hidden=false;
    }
    last.parts=null;
    last.times.fill(-Infinity);
  }
  function reset(){finish();last=null;savedId=null}
  function skip(){
    if(frame){finish();if(pinned)bottom()}
  }
  motion.addEventListener('change',skip);
  document.addEventListener('visibilitychange',skip);
  function paint(now){
    const {parts,times}=last;
    let grew=false;
    while(last.first<times.length&&times[last.first]+fadeMs<=now)last.first++;
    while(last.end<times.length&&times[last.end]<=now)last.end++;
    if(last.first===times.length){
      finish();
      if(pinned)bottom();
      return;
    }
    for(let i=last.part;i<parts.length;i++){
      const p=parts[i];
      if(p.start>=last.end)break;
      if(!p.chars){
        if(p.node.hidden){p.node.hidden=false;grew=true}
        if(i===last.part)last.part++;
        continue;
      }
      const solid=Math.min(p.chars.length,Math.max(0,last.first-p.start));
      const visible=Math.min(p.chars.length,last.end-p.start);
      if(solid>p.solid){
        p.node.appendData(p.chars.slice(p.solid,solid).join(''));
        for(const s of p.edge.splice(0,solid-p.solid))s.remove();
        p.solid=solid;
      }
      if(solid===p.chars.length){last.part++;grew=true;continue}
      for(let j=solid;j<visible;j++){
        let span=p.edge[j-solid];
        if(!span){
          span=el('span','',p.chars[j]);
          (p.edge.at(-1)||p.node).after(span);
          p.edge.push(span);grew=true;
        }
        const t=Math.max(0,(now-times[p.start+j])/fadeMs);
        span.style.opacity=String(t*t*(3-2*t));
      }
    }
    if(grew&&pinned)bottom();
    frame=requestAnimationFrame(paint);
  }
  function bind(root,item,animate,live){
    if(last?.root===root&&last.body===item.body)return;
    const same=last&&(last.id===item.id||(last.live&&!live&&item.body.startsWith(last.body)));
    const times=same?last.times:[];
    if(last?.root?.isConnected&&last.root!==root)finish();
    cancelAnimationFrame(frame);frame=0;
    last={id:item.id,body:item.body,root,live,times,first:0,end:0,part:0,updated:performance.now()};
    if(item.body.length>60000)return;
    const parts=[];
    let size=0;
    function collect(parent){
      for(const node of parent.childNodes){
        if(node.nodeType===1){
          if(node.classList.contains('codeBar'))continue;
          parts.push({node,start:size});collect(node);
        }else if(node.nodeType===3&&node.data){
          const text=node.data;
          const chars=segmenter&&/[\p{M}\u200d\p{Emoji_Modifier}\p{Regional_Indicator}]/u.test(text)
            ?Array.from(segmenter.segment(text),v=>v.segment):Array.from(text);
          parts.push({node,text,chars,start:size,solid:0,edge:[]});size+=chars.length;
        }
      }
    }
    collect(root);
    times.length=Math.min(size,times.length);
    if(!animate||document.hidden||motion.matches||size>30000){
      times.length=size;times.fill(-Infinity);return;
    }
    const now=performance.now();
    if(size===times.length&&!(times.at(-1)+fadeMs>now))return;
    // Smooth out bursts from polling, but keep the delay bounded for long replies.
    let start=times.length;
    while(start>0&&times[start-1]>now)start--;
    const count=size-start;
    const duration=Math.min(live?520:2600,Math.min(count,40)*14+Math.max(0,count-40)*7);
    for(let i=start;i<size;i++)times[i]=now+(i-start)*duration/count;
    last.parts=parts;
    for(const p of parts){
      if(!p.chars){p.node.hidden=times[p.start]>now;continue}
      if(times[p.start+p.chars.length-1]+fadeMs<=now)p.solid=p.chars.length;
      else p.node.data='';
    }
    paint(now);
  }
  function sync(r,animate){
    const items=turns.at(-1)?.items||[];
    const stream=$('stream');
    const saved=items.findLast(x=>x.body&&!x.questions?.length&&['progress','assistant'].includes(x.role));
    const previousId=savedId;
    savedId=saved?.id;
    const live=r.stream?.body&&!items.some(x=>x.id===r.stream.id);
    if(live){
      if(last?.live&&last.id===r.stream.id&&last.body===r.stream.body&&stream.firstChild)return;
      const root=markdown(r.stream.body);
      stream.replaceChildren(root);
      bind(root,r.stream,animate,true);return;
    }
    // item/completed can precede the history revision that contains its text.
    if(last?.live&&stream.firstChild&&!r.stream&&savedId===previousId&&savedId!==last.id&&
       r.busy&&performance.now()-last.updated<1600)return;
    stream.replaceChildren();
    if(!saved){reset();return}
    const node=$('messages').querySelector(':scope > [data-item="'+CSS.escape(saved.id)+'"]');
    let root=node?.matches('.markdown')?node:node?.querySelector('.markdown');
    if(!root){reset();return}
    const ahead=r.stream?.id===saved.id&&r.stream.body.length>saved.body.length&&r.stream.body.startsWith(saved.body);
    const item=ahead?r.stream:saved;
    if(ahead&&last?.root===root&&last.body===item.body)return;
    if(ahead||(last?.root===root&&last.body!==item.body)){
      const next=markdown(item.body,saved);
      next.className=root.className;
      if(root===node)next.dataset.item=saved.id;
      root.replaceWith(next);root=next;
    }
    bind(root,item,animate&&(previousId!==savedId||last?.id===savedId),!!ahead);
  }
  return {sync,reset,skip};
})();
function drawMessages(busy){
  const items=turns.flatMap(t=>t.items);
  const key=JSON.stringify([items,busy]);
  if(visibleKey===key)return;
  visibleKey=key;
  const root=$('messages'),frag=document.createDocumentFragment();
  const states=new Map([...root.querySelectorAll('details')].map(d=>[d.dataset.id,d.open]));
  const prompts=new Map(),answeredKeys=new Set(),answersByItem=new Map();
  const previous=new Map([...root.querySelectorAll('.askCard')].map(card=>[card.dataset.id,card]));
  for(const item of items){
    for(const q of item.questions||[])prompts.set(q.key,q);
    const records=item.answers||[];
    if(records.length){
      for(const a of records)answeredKeys.add(a.key);
      answersByItem.set(item.id,records);
    }else if(item.role==='user'&&item.body.startsWith('问题：')){
      for(const q of [...prompts.values()].reverse()){
        const prefix='问题：'+q.title+'\n回答：';
        if(!item.body.startsWith(prefix))continue;
        answeredKeys.add(q.key);answersByItem.set(item.id,[{...q,answer:item.body.slice(prefix.length)}]);break;
      }
    }
  }
  const liveItems=busy?turns.at(-1)?.items:[];
  for(let i=0;i<items.length;){
    const item=items[i];
    if(answersByItem.has(item.id)){
      for(const a of answersByItem.get(item.id))frag.append(answered(a,prompts.get(a.key),item.time));
      i++;continue;
    }
    if(item.questions?.length){
      for(const q of item.questions){
        if(answeredKeys.has(q.key))continue;
        if(previous.has(q.key)){frag.append(previous.get(q.key));continue}
        const id=current;
        const {box}=askCard(q,async answer=>{
          if(replySent.has(q.key))return;
          await api('send',{id,body:'问题：'+q.title+'\n回答：'+answer,key:idKey()});
          replySent.add(q.key);pollSoon();
        },true);
        box.dataset.id=q.key;frag.append(box);
      }
      i++;continue;
    }
    if(item.role==='progress'){
      const paragraph=markdown(item.body,item);paragraph.classList.add('progressText');paragraph.dataset.item=item.id;
      frag.append(paragraph);i++;continue;
    }
    if(item.role==='note'){
      const note=el('div','processNote');note.dataset.item=item.id;
      note.append(icon(item.action.symbol),el('span','',item.action.text));frag.append(note);i++;continue;
    }
    if(item.role==='viewedImages'){
      const group=[];
      while(items[i]?.role==='viewedImages')group.push(items[i++]);
      frag.append(viewedGroup(group,states));continue;
    }
    if(item.role==='action'){
      const before=items[i-1];
      const log=[];
      while(items[i]?.role==='action'&&!items[i]?.questions?.length)log.push(items[i++]);
      const after=items[i];
      frag.append(activityBlock(log,states,!!liveItems?.includes(item)&&i===items.length,before,after));
      continue;
    }
    const node=message(item);
    node.dataset.item=item.id;frag.append(node);i++;
  }
  root.replaceChildren(frag);
  refreshResources();buildRail();
}
const queueActions=new Set();
function drawQueue(r){
  const tray=$('queue'),id=current,stamp=epoch;
  const canManage=r.canStop||session.owner;
  const key=JSON.stringify([stamp,r.queue,r.turnId,canManage,queueActions.has(id)]);
  if(tray.renderKey===key&&!!tray.firstChild===!!r.queue.length)return;
  tray.renderKey=key;
  const scroll=tray.firstChild?.scrollTop||0;
  tray.replaceChildren();
  if(!r.queue.length)return;
  const rows=el('div','queueRows');
  for(const q of r.queue){
    const row=el('div','queued'),text=el('span','',q.body||'〔附件〕');
    text.title=text.textContent;
    row.append(icon('queued'),text);
    rows.append(row);
    if(!q.queueId||!canManage){
      row.append(el('small','',q.status));continue;
    }
    async function act(action){
      if(stamp!==epoch||queueActions.has(id))return;
      queueActions.add(id);notice('');
      for(const b of rows.querySelectorAll('button'))b.disabled=true;
      row.setAttribute('aria-busy','true');
      try{
        await api('queue',{id,action,queueId:q.queueId,key:q.key,turnId:r.turnId});
        if(stamp===epoch){
          row.remove();
          if(!rows.childElementCount)tray.replaceChildren();
          if(pinned)bottom();
        }
      }catch(e){if(stamp===epoch)notice(e.message)}
      finally{
        queueActions.delete(id);
        if(stamp===epoch){tray.renderKey=null;pollSoon(0)}
      }
    }
    if(r.busy&&r.turnId){
      const steer=button('引导',()=>act('steer'),'steer');
      steer.prepend(icon('steer'));steer.title='将此消息交给当前任务';
      steer.disabled=queueActions.has(id);
      row.append(steer);
    }
    const discard=button('',()=>act('delete'),'discard');
    discard.append(icon('trash'));discard.title='删除排队消息';
    discard.setAttribute('aria-label',discard.title);discard.disabled=queueActions.has(id);
    row.append(discard);
  }
  tray.append(rows);rows.scrollTop=scroll;
}
function questions(list){
  const next=JSON.stringify(list.map(x=>x.key));
  if(next===questionKey)return;
  questionKey=next;
  const root=$('requests');root.replaceChildren();
  for(const req of list){
    const id=current,box=el('div','req');
    const reply=async data=>{try{await api('answer',{id,key:req.key,...data});box.remove();pollSoon()}catch(e){notice(e.message)}};
    if(req.kind==='approval'){
      box.append(el('strong','',req.reason),el('pre','',req.command),el('p','',req.cwd||''));
      if(req.allow)box.append(button('仅允许一次',()=>reply({decision:'accept'})));
      box.append(button('拒绝',()=>reply({decision:'decline'})));
    }else{
      const fields=new Map();
      for(const q of req.questions){
        const card=askCard({title:q.question,options:q.options});
        fields.set(q.id,card.field);box.append(card.box);
      }
      box.append(button('提交回答',()=>reply({answers:Object.fromEntries([...fields].map(([k,v])=>[k,v.value]))})));
    }
    root.append(box);
  }
}

function merge(a,b){const order=new Map(a.map(t=>[t.id,t]));for(const t of b)order.set(t.id,t);return [...order.values()]}
function pollSoon(delay=100){clearTimeout(pollTask);pollTask=setTimeout(poll,delay)}
async function poll(){
  if(!session?.access)return;
  if(fetching||loadingMore)return pollSoon(500);
  fetching=true;
  const stamp=epoch;
  let delay=3000;
  try{
    if(!current||Date.now()-lastList>14000){
      if(Date.now()-lastList>14000){
        const fresh=await api('session');
        if(!fresh.access)return locked();
        if(fresh.started!==session.started){
          // New process, so re-fetch the expiring image and document references.
          revision=older=null;turns=[];visibleKey=questionKey='';fetchedModels=0;
        }
        session=fresh;connectionInfo();await list();
      }
      if(!current){if(polls){notice('');$('status').textContent='';polls=0}return}
    }
    if(stamp!==epoch)return;
    const version=settingsVersion;
    const note=modelNotes.get(current);
    const r=await api('history',{id:current,revision,watchWriter:note?.writer});
    if(stamp!==epoch)return;
    if(version!==settingsVersion){delay=50;return}
    const scroll=pinned;
    if(r.turns){
      if(!turns.length)older=r.older;
      else if(turns.length<=6 && older)older=r.older;
      turns=merge(turns,r.turns);
      revision=r.revision;
    }
    const animate=!!visibleKey||starting.has(current);
    if(starting.has(current)){starting.delete(current);lastList=0}
    syncPendingModel(note,r);
    loaded=true;title(r.thread);update();
    const active=threads.find(t=>t.id===current);
    if(active&&!!active.busy!==r.busy){active.busy=r.busy;drawList()}
    $('older').hidden=!older;
    drawMessages(r.busy);
    replyFade.sync(r,animate);
    drawQueue(r);
    questions(r.requests);
    $('state').classList.toggle('busy',r.busy);
    showTask(r);
    const stop=$('stop');
    resumeId=r.resumeId||null;
    stop.dataset.turn=r.busy&&(r.canStop||session.owner)&&r.turnId||'';
    stop.disabled=stopRequests.has(r.turnId);
    stop.title=r.canStop?'停止当前任务':'在本机 Codex 打开此对话并停止当前任务';
    stop.setAttribute('aria-label',stop.title);
    update();
    $('status').textContent='';
    input.placeholder=r.busy?'发消息排队，当前任务结束后处理':'和 Codex 一起工作';
    if(polls>0)notice('');
    polls=0;
    if(scroll)bottom();
    if(r.busy||r.queue.length)delay=r.canStop?(r.stream?.body?280:750):1400;
  }catch(e){
    if(stamp!==epoch)return;
    if(e.status===404&&current&&Date.now()-(starting.get(current)||0)<30000){
      $('state').textContent='Codex 已接收，正在创建对话…';delay=650;return;
    }
    const note=modelNotes.get(current);
    if(e.status===404&&current&&note?.writer){
      note.missingSince??=Date.now();
      if(Date.now()-note.missingSince<30000){
        loaded=false;update();
        $('state').textContent='正在等待桌面端恢复这条对话…';delay=1200;return;
      }
    }
    if(e.status===404&&current){select('');notice(e.message);return}
    polls++;lastList=0;$('status').textContent='重连中';
    notice((e.status?e.message:'与本机的连接中断。')+' 正在重试…');
    delay=Math.min(10000,1500*polls);
  }finally{fetching=false;pollSoon(stamp!==epoch?50:document.hidden?12000:delay)}
}
function select(id,remember=true,fromHistory=false){
  if(!session?.access)return;
  replyFade.reset();
  $('queue').renderKey=null;
  cancelVoice();
  if(!fromHistory&&visit[cursor]!==id){visit.splice(++cursor,Infinity,id)}
  $('back').disabled=cursor<=0;$('forward').disabled=cursor>=visit.length-1;
  $('workspace').classList.toggle('home',!id);
  closePopups();
  if(remember)drafts.set(current,input.value);
  current=id;epoch++;revision=older=resumeId=null;turns=[];visibleKey=questionKey='';pinned=true;loaded=!id;
  closeSidebar();closeWorkspaceMenus();resetResources();
  showTask(null);
  for(const key of ['messages','stream','requests','queue'])$(key).replaceChildren();
  $('older').hidden=$('bottom').hidden=$('stop').hidden=true;
  $('stop').dataset.turn='';
  $('intro').hidden=!!id;$('state').className='';$('state').textContent=id?'正在同步…':'';
  $('status').textContent='';input.value=drafts.get(current)||'';input.placeholder=id?'和 Codex 一起工作':'随心输入';
  title(threads.find(t=>t.id===id));drawList();renderDraft();resize();pollSoon(0);
  window.history.replaceState({},'','#'+(id||'new'));
  if(!mobile.matches&&!id)input.focus();
}
$('older').onclick=async()=>{
  const stamp=epoch;
  if(loadingMore||!older)return;
  loadingMore=$('older').disabled=true;
  try{
    const r=await api('history',{id:current,cursor:older});
    if(stamp!==epoch)return;
    replyFade.skip();
    const before=feed.scrollHeight;
    turns=merge(r.turns,turns);older=r.older;$('older').hidden=!older;
    drawMessages($('state').classList.contains('busy'));
    feed.scrollTop+=feed.scrollHeight-before;
  }catch(e){notice(e.message)}finally{loadingMore=$('older').disabled=false}
};
$('create').onclick=$('new').onclick=()=>{notice('');select('')};
$('open').onclick=()=>toggleSidebar();
$('shade').onclick=()=>closeSidebar();
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('shade').click()});
input.oninput=resize;
input.onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229&&(!matchMedia('(pointer:coarse)').matches||e.ctrlKey||e.metaKey)){
    e.preventDefault();$('send').click();
  }
};
$('send').onclick=()=>sendMessage(false);
async function sendMessage(fork){
  closePopups();
  const body=input.value,id=current,stamp=epoch,files=attached();
  if((!body.trim()&&!files.length)||!loaded||sending||recording||modelWrites.has(id))return;
  sending=true;update();notice('');$('status').textContent='发送中';
  try{
    const choice=choices.get(id);
    const mode=modelList.length?pickerMode(selected()):null;
    const images=await Promise.all(files.filter(f=>f.image).map(dataURL));
    const documents=await Promise.all(files.filter(f=>!f.image).map(async f=>({name:f.file.name,base64:(await dataURL(f)).split(',')[1]})));
    const directory=directories.get(id);
    const result=await api('send',{id,body,key:idKey(),choice,fork,images,files:documents,directory});
    if(directory===directories.get(id))directories.delete(id);
    for(const f of files)URL.revokeObjectURL(f.url);
    photoDrafts.delete(id);renderDraft();
    if(choice&&choice.fast!==undefined)fastModes.set(result.id,choice.fast);
    if(choice===choices.get(id)){choices.delete(id);modelNotes.delete(id)}
    lastList=0;
    if(stamp===epoch){
      if(input.value===body)input.value='';
      drafts.delete(id);resize();
      if(result.id!==id){
        if(mode)rememberMode(result.id,mode);
        starting.set(result.id,Date.now());select(result.id)
      }
      else {bottom();pollSoon(0)}
    }else if(drafts.get(id)===body)drafts.delete(id);
  }catch(e){
    if(e.status===409&&stamp===epoch&&!fork&&input.value===body){
      $('conflict').dataset.thread=id;
      $('releaseOption').hidden=!session.owner||e.reason!=='writer';
      $('releaseOnly').textContent=choices.has(id)&&modelNotes.get(id)?.state==='error'?'解除占用并切换':'解除占用';
      $('fork').classList.toggle('primary',$('releaseOption').hidden);
      $('conflictText').textContent=e.message;$('conflict').showModal();
    }else notice(e.status===400?e.message:(e.status?e.message:'没有收到发送回执。')+' 请先核对会话，再决定是否重发。');
    $('status').textContent='';
  }
  finally{sending=false;update()}
}
const stopRequests=new Set();
$('resumeTask').onclick=async()=>{
  const id=current,turnId=resumeId,stamp=epoch,choice=choices.get(id);
  if(!id||!turnId||resuming.has(turnId)||sending||recording||input.value.trim()||attached().length||modelWrites.has(id))return;
  if(directories.has(id)||modelNotes.get(id)?.state==='error')return notice('请先保存或撤销待生效的设置，再继续这轮任务。');
  resuming.add(turnId);sending=true;closePopups();update();notice('');
  try{
    await api('resume',{id,turnId,choice});
    if(choice?.fast!==undefined)fastModes.set(id,choice.fast);
    if(choices.get(id)===choice)choices.delete(id);
    if(stamp===epoch){resumeId=null;settingsVersion++;bottom()}
    lastList=0;
  }catch(e){if(stamp===epoch)notice(e.message)}
  finally{resuming.delete(turnId);sending=false;update();pollSoon(0)}
};
$('stop').onclick=async()=>{
  const id=current,btn=$('stop'),turnId=btn.dataset.turn;
  if(!turnId||btn.hidden||stopRequests.has(turnId))return;
  stopRequests.add(turnId);btn.disabled=true;btn.setAttribute('aria-busy','true');
  try{
    await api('stop',{id,turnId});
    if(current===id)notice('');
  }catch(e){if(current===id)notice(e.message)}
  finally{
    stopRequests.delete(turnId);btn.removeAttribute('aria-busy');
    if(current===id){btn.disabled=false;pollSoon()}
  }
};
function connectionInfo(){
  $('network').classList.toggle('online',!!session.ip);
  $('network').lastChild.textContent=session.ip?'Tailscale':'仅本机';
  $('manage').hidden=!session.local||!session.ip;
  $('summary').textContent=session.ip?'已连接至本机 Codex。其他设备在 Tailscale 内打开下方地址。':'本机 Codex 已启动，正在等待 Tailscale 上线。';
  $('address').textContent=session.https||'http://'+(session.ip||'127.0.0.1')+':'+session.port;
}
$('connect').onclick=async()=>{try{session=await api('session');connectionInfo();$('connection').showModal()}catch(e){notice(e.message)}};
$('copyAddress').onclick=()=>copy($('address').textContent,$('copyAddress'));
$('close').onclick=()=>$('connection').close();
$('connection').onclose=()=>{$('code').textContent=''};
for(const [buttonId,route] of [['pairCode','code'],['revoke','revoke']])$(buttonId).onclick=async()=>{
  try{const r=await api(route);$('code').textContent=r.value||'临时授权已撤销'}catch(e){$('code').textContent=e.message}
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pollSoon(0)});
async function init(){
  try{
    session=await api('session');
    if(!session.access)return locked();
    connectionInfo();loadUsage();
    api('defaults').then(r=>{newDefaults=r;if(!current){activeThread=r;modelLabel()}}).catch(()=>{});
    await list();
    const hash=location.hash.slice(1);
    const id=threads.find(t=>t.id===hash)?.id||'';
    notice('');select(id);
  }catch(e){notice((e.status?e.message:'正在等待本机服务。')+' 3 秒后重试。');setTimeout(init,3000)}
}
for(const closer of document.querySelectorAll('[data-close]'))closer.onclick=()=>$(closer.dataset.close).close();
let refreshUsage=false;
function duration(minutes){
  if(!minutes)return '用量';
  if(minutes===10080)return '每周';
  if(minutes%1440===0)return minutes/1440+' 天';
  if(minutes%60===0)return minutes/60+' 小时';
  return minutes+' 分钟';
}
async function loadUsage(force=false){
  if(refreshUsage||!session?.access)return;
  refreshUsage=$('quotaRefresh').disabled=true;
  if(!$('windows').childElementCount)$('windows').textContent='正在读取…';
  try{
    const r=await api('usage',{refresh:force});
    const smallest=Math.min(...r.windows.map(w=>w.remaining));
    $('percent').textContent=smallest+'%';
    $('limitBtn').title=r.windows.map(w=>duration(w.minutes)+'剩余 '+w.remaining+'%').join('\n');
    $('ring').style.setProperty('--remaining',smallest+'%');
    $('quotaPlan').textContent='Codex '+(r.plan||'').replace(/^./,x=>x.toUpperCase());
    $('accountName').textContent=$('quotaPlan').textContent;
    $('windows').replaceChildren(...r.windows.map(w=>{
      const card=el('div','usageCard'),heading=el('div','row');
      heading.append(el('span','',duration(w.minutes)+'限额'),el('strong','',w.remaining+'% 剩余'));
      const progress=el('progress');progress.max=100;progress.value=w.remaining;
      card.append(heading,progress);
      if(w.reset)card.append(el('div','small','重置时间 '+new Date(w.reset*1000).toLocaleString('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})));
      return card;
    }));
    $('asOf').textContent='更新于 '+clock(r.at);
  }catch{
    $('windows').textContent='暂时无法读取剩余限额，请稍后重试。';$('percent').textContent='—';
    $('ring').style.setProperty('--remaining','0%');$('asOf').textContent='';$('limitBtn').title='剩余限额暂不可用';
  }finally{refreshUsage=$('quotaRefresh').disabled=false}
}
$('limitBtn').onclick=()=>{$('quota').showModal();loadUsage(true)};
$('quotaRefresh').onclick=()=>loadUsage(true);
setInterval(()=>{if(!document.hidden&&session?.access)loadUsage()},120000);

function directoryLabel(){
  const dir=directories.get(current);
  $('project').textContent=dir?dir.split(/[\\/]/).filter(Boolean).pop()||dir:activeThread?.project||'独立工作区';
  $('folder').title=(dir?'下次发送时切换至 ':'')+(dir||activeThread?.cwd||'选择工作目录');
  $('folder').classList.toggle('changed',!!dir);
  $('pickProject').querySelector('span').textContent=dir?projectList.find(p=>p.roots.some(r=>normalized(r)===normalized(dir)))?.name||$('project').textContent:'选择项目';
  $('pickProject').title=dir||'选择项目或工作目录';
  $('pickProject').classList.toggle('selected',!!dir);
}
let directoryEpoch=0,dirParent='';
function dirItem(label,path){
  const row=button('',()=>showDirectory(path),'dirItem');
  row.title=path;row.append(icon('folder'),el('span','',label),icon('right'));return row;
}
async function showDirectory(path){
  const mark=++directoryEpoch;
  const root=$('directories');root.textContent='正在读取…';$('dirInput').value=path;
  $('parentDir').disabled=true;
  try{
    const r=await api('folders',{path});
    if(mark!==directoryEpoch)return;
    dirParent=r.parent;
    $('dirInput').value=r.path;$('parentDir').disabled=r.parent===null;
    root.replaceChildren(...r.folders.map(name=>dirItem(name,r.path?r.path.replace(/[\\/]$/,'')+'\\'+name:name)));
    if(!r.folders.length)root.append(el('div','empty','没有子文件夹，可以使用当前目录'));
    if(r.more)root.append(el('div','empty','仅列出前 1500 项，可直接输入完整路径。'));
    root.scrollTop=0;
  }catch(e){if(mark===directoryEpoch)root.textContent=e.message}
}
$('localDrives').onclick=()=>showDirectory('');
$('parentDir').onclick=()=>showDirectory(dirParent);
$('goDir').onclick=()=>showDirectory($('dirInput').value);
$('dirInput').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('goDir').click()}};
$('dirInput').oninput=()=>directoryEpoch++;
$('recentDir').onclick=()=>{
  ++directoryEpoch;$('parentDir').disabled=true;
  const paths=[...new Set([...projectList.flatMap(p=>p.roots),...threads.map(t=>t.cwd)].filter(Boolean))];
  $('directories').replaceChildren(...paths.map(x=>dirItem(x,x)));$('directories').scrollTop=0;
};
$('folder').onclick=()=>{
  const dir=directories.get(current)||activeThread?.cwd||'';
  $('directory').showModal();
  $('dirCurrent').textContent='当前目录 · '+(activeThread?.cwd||'发送时自动新建独立工作区');
  $('dirNotice').textContent='从下一条消息起生效，只更改此对话，不移动已有文件。';
  $('dirInput').value=dir;$('recentDir').click();
};
$('useDirectory').onclick=async()=>{
  const id=current;$('useDirectory').disabled=true;
  try{
    const r=await api('folders',{path:$('dirInput').value,verify:true});
    if(id!==current||!$('directory').open)return;
    if(normalized(r.path)===normalized(activeThread?.cwd))directories.delete(id);
    else directories.set(id,r.path);
    directoryLabel();$('directory').close();
  }catch(e){$('dirNotice').textContent=e.message}finally{$('useDirectory').disabled=false}
};
$('dirDefault').onclick=()=>{directories.delete(current);directoryLabel();$('directory').close()};

function actionRow({action:a,id},states){
  const failed=['failed','declined','cancelled'].includes(a.status)||a.code>0;
  const running=a.status==='inProgress';
  const row=el('details','action'+(failed?' failed':'')+(running?' running':''));
  row.dataset.id='action-'+id;
  row.open=states.get(row.dataset.id)??false;
  const line=el('summary'),secs=Math.max(1,Math.round(a.elapsed/1000));
  let verb=running?'正在运行':failed?'运行失败':a.elapsed>=1000?'已在 '+secs+'s 内运行':'已运行';
  if(a.kind==='edit')verb=failed?'修改失败':running?'正在修改':({add:'已创建',delete:'已删除',update:'已编辑'})[a.operation]||'已修改';
  if(a.kind==='search')verb='已搜索网页';
  if(a.kind==='tool')verb=running?'正在使用':failed?'调用失败':'已使用';
  line.append(icon(a.kind==='tool'?'plugin':a.kind),el('span','actionLabel',a.label||verb+' '+a.text));
  if(a.counts)line.append(el('span','added','+'+a.counts[0]),el('span','removed','-'+a.counts[1]));
  line.append(icon('right'));row.append(line);
  const detail=el('div','actionDetail');
  let label=({shell:'Shell',edit:'文件',search:'搜索',tool:'工具'})[a.kind];
  if(a.elapsed!=null)label+=' · '+(a.elapsed<100?a.elapsed+' 毫秒':(a.elapsed/1000).toFixed(1)+' 秒');
  if(a.code!=null)label+=' · 退出码 '+a.code;
  detail.append(el('div','',label),el('pre','',(a.kind==='shell'?'$ ':'')+(a.file||a.text)));
  row.append(detail);return row;
}

function panel(title,description){
  const root=$('panelContent');
  $('panelTitle').textContent=title;root.replaceChildren();
  if(description)root.append(el('p','',description));
  if(!$('panel').open)$('panel').showModal();
  root.scrollTop=0;return root;
}
function option(label,action,symbol){
  const b=button(label,()=>{$('panel').close();action()},'nav');
  if(symbol)b.prepend(icon(symbol));return b;
}
$('pickProject').onclick=()=>{
  const root=panel('选择项目');
  const choose=path=>{if(path)directories.set('',path);else directories.delete('');directoryLabel()};
  const selected=directories.get('');
  for(const p of projectList){
    for(const path of p.roots){
      const b=option(p.name,()=>choose(path),'folder');
      b.title=path;b.append(el('small','',path));
      if(normalized(path)===normalized(selected))b.append(icon('check'));
      root.append(b);
    }
  }
  root.append(option('选择其他目录',()=>$('folder').click(),'folderOpen'),option('不选择项目，使用独立工作区',()=>choose(''),'laptop'));
};
$('access').onclick=()=>panel('工作区写入','网页新建的聊天可以读写选定工作区。需要额外权限时，Codex 会请求确认。');
$('moreTools').onclick=()=>{$('moreNav').hidden=!$('moreNav').hidden;$('moreTools').setAttribute('aria-expanded',String(!$('moreNav').hidden))};
$('moreQuota').onclick=()=>$('limitBtn').click();
$('computer').onclick=$('moreConnection').onclick=()=>$('connect').click();
$('review').onclick=()=>{
  const dir=directories.get(current)||activeThread?.cwd;
  select('');if(dir)directories.set('',dir);directoryLabel();
  const text='请审查当前项目中未提交的改动，按严重程度列出问题、文件位置和复现条件，并指出缺少的测试。只审查，不修改文件。';
  if(!input.value.includes(text))input.value+=(input.value?'\n':'')+text;
  resize();input.focus();if(!directories.get(''))$('pickProject').click();
};
$('plugins').onclick=async()=>{
  const root=panel('插件','正在读取本机已启用的插件…'),status=root.firstChild;
  try{
    const r=await api('plugins');
    if(!root.contains(status))return;
    status.textContent='本机已启用 · '+r.plugins.length+' 个。安装和管理请使用桌面端。';
    for(const name of r.plugins){const row=el('div','nav',name);row.prepend(icon('plugin'));root.append(row)}
  }catch{status.textContent='暂时无法读取插件列表。'}
};
$('archive').onclick=async()=>{
  const root=panel('归档','正在读取…'),status=root.firstChild;
  try{
    const r=await api('archive');if(!root.contains(status))return;
    status.textContent=r.threads.length?'选择对话以预览或恢复。':'没有已归档的对话。';
    for(const t of r.threads){
      root.append(button(t.title,async()=>{
        panel(t.title,'正在读取…');const wait=root.firstChild;
        try{
          const result=await api('archive',{id:t.id});if(!root.contains(wait))return;
          root.replaceChildren(button('‹ 返回归档',()=>$('archive').click(),'normal'),button('恢复对话',()=>manageThread(t,'restore'),'normal primary'));
          for(const item of result.items)root.append(el('div','msg '+item.role,item.body));
        }catch(e){wait.textContent=e.message}
      },'nav'));
    }
  }catch(e){status.textContent=e.message}
};
$('library').onclick=()=>{
  const root=panel('资料空间','当前网页已载入的对话附件。选择左侧对话或加载更早的消息，可以查看更多。');
  const items=turns.flatMap(t=>t.items),urls=items.flatMap(i=>i.images||[]),files=items.flatMap(i=>i.files||[]);
  if(urls.length)root.append(galleryNode(urls));
  if(files.length)root.append(...files.map(fileLink));
  if(!urls.length&&!files.length)root.append(el('p','','当前没有已载入的附件。'));
};
$('back').onclick=()=>{if(cursor>0)select(visit[--cursor],true,true)};
$('forward').onclick=()=>{if(cursor<visit.length-1)select(visit[++cursor],true,true)};
function hideBar(){
  $('barMenu').hidden=true;
  for(const b of document.querySelectorAll('[data-menu]'))b.setAttribute('aria-expanded','false');
}
const menuActions={
  file:[['新聊天','create'],['选择工作目录','folder'],['添加文件','pickFile'],['添加图片','pickImage']],
  edit:[['全选输入内容',()=>{input.focus();input.select()}],['搜索对话',()=>{
    $('workspace').classList.remove('closed');sidebarLayout();if($('searchRow').hidden)$('searchBtn').click();$('search').focus();
  }]],
  view:[['切换侧栏','open'],['刷新列表','refresh'],['回到最新消息',bottom],['剩余限额','limitBtn']],
  help:[['本机连接','connect'],['使用说明',()=>panel('使用说明','按 Enter 发送，Shift + Enter 换行。用 Ctrl + U 选择文件，或直接拖入文件、粘贴截图。点击麦克风听写，确认后才会把文字填入草稿。')]]
};
for(const b of document.querySelectorAll('[data-menu]'))b.onclick=()=>{
  const menu=$('barMenu'),show=b.getAttribute('aria-expanded')!=='true';
  hideBar();if(!show)return;
  b.setAttribute('aria-expanded','true');
  menu.style.left=b.offsetLeft+'px';
  menu.replaceChildren(...menuActions[b.dataset.menu].map(([label,fn])=>button(label,()=>{hideBar();typeof fn==='string'?$(fn).click():fn()})));
  menu.hidden=false;
};
document.addEventListener('click',e=>{if(!e.target.closest('#topBar'))hideBar()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){hideBar();cancelVoice()}
  if(!document.querySelector('dialog[open]')&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='u'){e.preventDefault();$('pickFile').click()}
});

function cancelVoice(){
  const job=recording;
  if(!job)return;
  recording=null;
  clearInterval(job.timer);
  if(job.rec?.state==='recording')job.rec.stop();
  job.stream?.getTracks().forEach(t=>t.stop());
  job.controller.abort();update();
}
function startVoice(){
  notice('');
  recording={controller:new AbortController(),text:input.value,from:input.selectionStart,to:input.selectionEnd};
  $('levels').replaceChildren();$('voiceStatus').textContent='准备听写…';
  $('finishMic').disabled=true;update();return recording;
}
function voiceError(job,msg){
  if(job!==recording)return;
  cancelVoice();notice(msg);
}
async function recognizeAudio(job,blob){
  if(recording!==job)return;
  clearInterval(job.timer);
  $('finishMic').disabled=true;$('voiceStatus').textContent='本机正在转写…';
  $('levels').replaceChildren();
  try{
    if(blob.size>24*1024*1024)throw Error('录音文件请控制在 24 MB 以内。');
    if(!blob.size)throw Error('录音为空，请重新录制。');
    const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    const decoder=new Offline(1,1,16000);
    const audio=await decoder.decodeAudioData(await blob.arrayBuffer());
    if(audio.duration>121)throw Error('录音最长 2 分钟。');
    const pcm=new Int16Array(Math.min(audio.length,120*16000));
    const channels=Array.from({length:audio.numberOfChannels},(_,i)=>audio.getChannelData(i));
    for(let i=0;i<pcm.length;i++){
      let sample=0;for(const ch of channels)sample+=ch[i];
      pcm[i]=Math.round(Math.max(-1,Math.min(1,sample/channels.length))*32767);
    }
    if(job!==recording)return;
    job.timer=setTimeout(()=>job.controller.abort(),90000);
    const res=await fetch('/api/dictation',{method:'POST',headers:{'Content-Type':'application/octet-stream','X-Codex-Web':'1'},body:pcm,signal:job.controller.signal});
    const r=await res.json();
    if(job!==recording)return;
    if(!res.ok)throw Error(r.error||'听写失败，请重试。');
    if(input.value!==job.text)throw Error('草稿已有变动。听写内容为 '+r.text);
    cancelVoice();
    input.setRangeText(r.text,job.from,job.to,'end');resize();input.focus();
  }catch(e){voiceError(job,e.name==='EncodingError'?'此浏览器无法解码录音，请尝试 WAV 或 MP3。':e.message||'听写失败，请重试。')}
}
function stopVoice(job){
  if(job!==recording||job.rec?.state!=='recording')return;
  clearInterval(job.timer);job.rec.stop();job.stream.getTracks().forEach(t=>t.stop());
}
$('mic').onclick=async()=>{
  if(recording||sending||!loaded)return;
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
    const root=panel('听写',!window.isSecureContext?'浏览器需要 HTTPS 才能使用麦克风。可在新标签页打开本对话，当前草稿会留在此页。':'此浏览器无法使用麦克风。可以选择录音，或使用系统键盘听写。');
    if(!window.isSecureContext&&session.https){
      const a=el('a','nav','用 HTTPS 打开');a.href=session.https+'/'+location.hash;
      a.target='_blank';a.rel='noopener noreferrer';a.prepend(icon('mic'));root.append(a);
    }
    root.append(option('选择录音转写',()=>$('pickAudio').click(),'wave'));return;
  }
  const job=startVoice();
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true},video:false});
    if(job!==recording){stream.getTracks().forEach(t=>t.stop());return}
    job.stream=stream;
    const rec=job.rec=new MediaRecorder(stream);
    const chunks=[];
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    rec.onerror=()=>voiceError(job,'无法录音，请检查麦克风。');
    rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(job===recording)recognizeAudio(job,new Blob(chunks,{type:rec.mimeType}))};
    rec.start();job.start=Date.now();
    $('finishMic').disabled=false;
    $('levels').replaceChildren(...Array.from({length:26},(_,i)=>{const bar=el('span');bar.style.animationDelay=(-i*0.137)+'s';return bar}));
    function clockTick(){
      const seconds=Math.floor((Date.now()-job.start)/1000);
      $('voiceStatus').textContent='正在听写 '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
      if(seconds>=120)stopVoice(job);
    }
    job.timer=setInterval(clockTick,250);clockTick();
  }catch(e){voiceError(job,e.name==='NotAllowedError'?'请在浏览器地址栏的网站权限中允许麦克风，也可从「＋」转写录音。':'没有可用的麦克风，可从「＋」转写录音。')}
};
$('finishMic').onclick=()=>stopVoice(recording);
$('cancelMic').onclick=cancelVoice;
window.addEventListener('pagehide',cancelVoice);
$('pickAudio').onclick=()=>{closePopups();$('voiceFile').click()};
$('voiceFile').onchange=e=>{
  const audio=e.target.files[0];e.target.value='';
  if(audio&&!recording)recognizeAudio(startVoice(),audio);
};
