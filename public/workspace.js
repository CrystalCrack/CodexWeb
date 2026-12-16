'use strict';

function toolButton(label,symbol,onclick){
  const b=button('',onclick,'icon');
  b.title=label;b.setAttribute('aria-label',label);b.append(icon(symbol));return b;
}

const shell=$('workspace'),head=document.querySelector('header');
function sidebarLayout(){
  const host=mobile.matches?head:$('topBar');
  if($('open').parentNode!==host)host.prepend($('open'));
  const visible=mobile.matches?shell.classList.contains('menu'):!shell.classList.contains('closed');
  const name=visible?'收起侧栏':'显示侧栏';
  $('open').title=name;$('open').setAttribute('aria-label',name);
  $('open').setAttribute('aria-expanded',String(visible));
  $('shade').hidden=!mobile.matches||!visible;
  $('sidebar').inert=!visible;
}
function closeSidebar(){shell.classList.remove('menu');sidebarLayout()}
function toggleSidebar(){
  closeWorkspaceMenus();
  shell.classList.toggle(mobile.matches?'menu':'closed');
  if(!mobile.matches)try{localStorage.setItem('codex-web-sidebar',shell.classList.contains('closed')?'closed':'open')}catch{}
  sidebarLayout();
}
try{shell.classList.toggle('closed',localStorage.getItem('codex-web-sidebar')==='closed')}catch{}
mobile.addEventListener('change',closeSidebar);
sidebarLayout();

function viewedGroup(group,states){
  const urls=group.flatMap(x=>x.images||[]),label='已查看 '+group.length+' 张图像';
  if(!session.owner||!urls.length){
    const row=el('div','processNote');row.append(icon('pictures'),el('span','',label));return row;
  }
  const fold=el('details','workFold viewedGroup'),summary=el('summary'),inside=el('div','workSteps');
  fold.dataset.id='viewed-'+group[0].id;
  summary.append(icon('pictures'),el('span','',label),icon('right'));
  fold.append(summary,inside);
  const fill=()=>{if(fold.open&&!inside.childElementCount)inside.append(galleryNode(urls))};
  fold.open=!!states.get(fold.dataset.id);fold.ontoggle=fill;fill();
  return fold;
}

// Extract a short label only from the public commentary next to this group.
// Never send the conversation to another service to generate a title.
function excerptForGroup(item,previous=false){
  if(!item||!['progress','assistant'].includes(item.role)||item.questions?.length)return '';
  const clauses=item.body.replace(/\[([^\]]+)\]\([^\n]*?\)/g,'$1').replace(/[\x60*#]/g,'')
    .split(/[。！？\n；]/).map(x=>x.trim()).filter(x=>/[\u4e00-\u9fff]/.test(x)&&x.length>=5&&!/https?:|[a-z]:[\\/]/i.test(x));
  if(!clauses.length)return '';
  const candidates=previous?[...clauses].reverse():clauses;
  const pick=candidates.find(x=>x.length<=38&&/(已|完成|验证|修复|发现|改为|更新|确认|检查|修改|核对|调整|查到|处理)/.test(x))||
    candidates.find(x=>x.length<=38)||candidates[0];
  const trimmed=pick.replace(/^(?:我(?:已经|会先|会|将|先)|接下来我会|接下来|现在)[， ]?/,'').trim();
  if(trimmed.length<4)return '';
  if(trimmed.length<=38)return trimmed;
  const head=trimmed.split(/[，：]/).find(s=>s.length>=6&&s.length<=36);
  return head||trimmed.slice(0,34)+'…';
}
function activityBlock(log,states,live,before,after){
  const box=el('section','workLog'+(live?' liveWork':''));
  const actions=log.map(x=>x.action);
  const a=actions.at(-1);
  if(actions.length===1){box.append(actionRow(log[0],states));return box}
  const fold=el('details','workFold'),summary=el('summary'),steps=el('div','workSteps');
  fold.dataset.id='work-'+log[0].id;
  const parts=[...new Set(actions.map(op=>op.label||({shell:'运行了命令',edit:'编辑了文件',search:'搜索了网页',tool:'调用了工具'})[op.kind]))].filter(Boolean);
  const caption=log.findLast(x=>x.heading&&/[\u4e00-\u9fff]/.test(x.heading))?.heading;
  const edits=actions.filter(x=>x.kind==='edit'),bad=actions.some(x=>x.status==='failed'||x.code>0);
  const fallback=edits.length===1?'编辑了 '+edits[0].text:parts.slice(0,3).join(' · ')||'查看执行记录';
  const title=caption||(!actions.some(x=>x.label)&&(excerptForGroup(after)||excerptForGroup(before,true)))||fallback;
  const label=el('span','',title);
  if(live)label.dataset.liveHeading=title;
  summary.title=actions.length+' 项操作'+(bad?'，含未成功的操作':'');
  summary.append(icon(edits.length?'edit':a.kind==='search'?'search':'shell'),label,icon('right'));
  fold.append(summary,steps);
  const fill=()=>{
    if(!fold.open||steps.childElementCount)return;
    for(const item of log)steps.append(actionRow(item,states));
  };
  fold.open=!!states.get(fold.dataset.id);fold.ontoggle=fill;fill();
  box.append(fold);return box;
}

let taskOrigin=0;
function tickTask(){
  if(!taskOrigin||$('taskTime').hidden)return;
  const total=Math.max(0,Math.floor((Date.now()-taskOrigin)/1000));
  const h=Math.floor(total/3600),m=Math.floor(total/60)%60;
  $('taskElapsed').textContent=(h?h+'小时 ':'')+(h||m?m+'分钟 ':'')+total%60+'秒';
}
setInterval(tickTask,1000);
function showTask(r){
  const clock=$('taskTime'),state=$('state');
  const persistent=!!r?.busy&&r.thread.effort==='persistent';
  clock.hidden=!persistent;
  clock.classList.toggle('persistent',persistent);
  if(!r?.busy){taskOrigin=0;state.textContent='';state.title='';return}
  const start=Number(r.startedAt);
  taskOrigin=!persistent?0:start?Date.now()-(r.now-(start<1e12?start*1000:start)):taskOrigin||Date.now();
  $('taskLabel').textContent=r.requests.length?'等待确认':'处理中';
  tickTask();
  const last=turns.at(-1)?.items.at(-1),op=last?.action;
  const group=$('messages').querySelector('.liveWork [data-live-heading]');
  const heading=r.heading||'';
  const chinese=turns.at(-1)?.items.some(x=>['user','progress'].includes(x.role)&&/[\u4e00-\u9fff]/.test(x.body));
  let label=chinese&&!/[\u4e00-\u9fff]/.test(heading)?'':heading;
  if(group){group.textContent=label||group.dataset.liveHeading;label=''}
  if(!label&&!op&&last?.role!=='progress')label='正在思考…';
  if(r.requests.length||r.stream?.body||['note','viewedImages'].includes(last?.role)||op)label='';
  state.textContent=state.title=label;
}

let railNodes=[],railFrame=0;
function buildRail(){
  railNodes=[...$('messages').querySelectorAll(':scope > .userWrap,:scope > .replyWrap')];
  const rail=$('turnRail');
  rail.replaceChildren(...railNodes.map((m,i)=>{
    const label=(m.querySelector('.user,.answered')?.textContent||m.querySelector('.fileChip')?.textContent||'图片').trim().slice(0,88);
    const mark=button('',()=>{
      feed.scrollTo({top:m.getBoundingClientRect().top-feed.getBoundingClientRect().top+feed.scrollTop-26,behavior:'smooth'});
    },'railMark');
    mark.title=label;mark.setAttribute('aria-label','第 '+(i+1)+' 条 · '+label);return mark;
  }));
  updateRail();
}
function updateRail(){
  if(railFrame)return;
  railFrame=requestAnimationFrame(()=>{
    railFrame=0;
    const rail=$('turnRail');
    rail.hidden=railNodes.length<2||feed.scrollHeight<=feed.clientHeight+12;
    if(rail.hidden)return;
    const mid=feed.getBoundingClientRect().top+feed.clientHeight/2;
    let index=railNodes.findLastIndex(n=>n.getBoundingClientRect().top<mid);
    if(pinned)index=railNodes.length-1;
    for(const [i,b] of [...rail.children].entries())b.classList.toggle('here',i===Math.max(0,index));
  });
}
new ResizeObserver(updateRail).observe(feed);

const threadPop=$('threadMenu');
function closeThreadMenu(){
  threadPop.hidden=true;$('titleButton').setAttribute('aria-expanded','false');
}
function closeWorkspaceMenus(){closeThreadMenu();showSummary(false);hideBar();sideMenus()}
function threadMenu(t,anchor){
  const wasOpen=!threadPop.hidden&&threadPop.anchor===anchor;
  closeWorkspaceMenus();closePopups();
  if(wasOpen||!t?.id)return;
  threadPop.anchor=anchor;
  const option=(label,symbol,fn)=>{
    const b=button('',()=>{closeThreadMenu();fn()},'menuOption');
    b.append(icon(symbol),el('span','',label));b.setAttribute('role','menuitem');threadPop.append(b);
  };
  const saved=t.pinned||bookmarks.has(t.id);
  threadPop.replaceChildren();
  if(t.id!==current)option('打开对话','edit',()=>select(t.id));
  if(session.owner||!t.pinned)option(saved?'取消置顶':'置顶','pin',async()=>{
    if(session.owner&&(!saved||t.pinned)){
      try{await api('manage',{id:t.id,action:saved?'unpin':'pin'});await list()}
      catch(e){notice(e.message);return}
    }
    if(saved)bookmarks.delete(t.id);else if(!session.owner)bookmarks.add(t.id);
    try{localStorage.setItem('codex-web-pins',JSON.stringify([...bookmarks]))}catch{}
    drawList();
  });
  if(session.owner)option('重命名','edit',()=>manageThread(t,'rename'));
  if(session.owner&&projectList.length)option('移至项目','folderOpen',()=>moveProject(t));
  if(t.id===current)option('工作目录','folder',()=>$('folder').click());
  option('在对话中查找','search',()=>findInThread(t));
  option('复制对话链接','link',async()=>{
    const url=(session.https||location.origin+'/').replace(/\/$/,'')+'/#'+t.id;
    try{await navigator.clipboard.writeText(url);notice('已复制对话链接，访问仍需通过本机授权。')}
    catch{const root=panel('对话链接');const field=el('input','textField');field.value=url;field.readOnly=true;root.append(field);field.select()}
  });
  if(session.owner){
    option(t.unread?'标为已读':'标为未读','dot',()=>manageThread(t,t.unread?'read':'unread'));
    option('归档','archive',()=>manageThread(t,'archive'));
  }
  threadPop.hidden=false;
  if(anchor===$('titleButton'))anchor.setAttribute('aria-expanded','true');
  const r=anchor.getBoundingClientRect(),w=threadPop.offsetWidth,h=threadPop.offsetHeight;
  threadPop.style.left=Math.max(8,Math.min(innerWidth-w-8,anchor===$('titleButton')?r.left:r.right-w+18))+'px';
  threadPop.style.top=Math.max(8,Math.min(innerHeight-h-8,r.bottom+5))+'px';
}
$('titleButton').onclick=()=>threadMenu(threads.find(t=>t.id===current)||activeThread,$('titleButton'));
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#threadMenu,#titleButton,.pin'))closeThreadMenu();
  if(!e.target.closest('#showSummary,#summaryCard'))showSummary(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeWorkspaceMenus();return}
  if(document.querySelector('dialog[open]')||!(e.metaKey||e.ctrlKey)||e.isComposing)return;
  const key=e.key.toLowerCase();
  if(key==='k'){e.preventDefault();shell.classList.remove('closed');if(mobile.matches)shell.classList.add('menu');sidebarLayout();if($('searchRow').hidden)$('searchBtn').click();$('search').focus()}
  if(key==='f'&&current){e.preventDefault();findInThread(activeThread)}
  if(key==='b'){e.preventDefault();toggleSidebar()}
  if(key==='o'&&e.shiftKey){e.preventDefault();$('create').click()}
});
$('scrollNav').addEventListener('scroll',closeThreadMenu);
window.addEventListener('resize',closeThreadMenu);

const resourceGroups={output:[],source:[]};
let resourceKey='';
function resetResources(){
  resourceGroups.output=[];resourceGroups.source=[];resourceKey='';
  railNodes=[];$('turnRail').replaceChildren();
  showSummary(false);
  if(!session?.access){clearTabs();toggleTabs(false)}
  else refreshStartTabs();
}
function refreshResources(){
  const result={output:[],source:[]},seen=new Set();
  for(const t of [...turns].reverse())for(const item of [...t.items].reverse()){
    if(!['assistant','user'].includes(item.role))continue;
    const group=item.role==='assistant'?'output':'source';
    const push=r=>{const key=r.path||r.url;if(!seen.has(key)){seen.add(key);result[group].push(r)}};
    if(session.owner)for(const link of item.links||[]){
      push({type:'host',path:link.path,line:link.line,name:link.path.split(/[\\/]/).at(-1)||link.label});
    }
    for(const [i,f] of (item.files||[]).entries()){
      if(!session.owner||!item.links?.some(x=>x.index===i))push({...f,type:'file'});
    }
    for(const [i,url] of (item.images||[]).entries())push({url,type:'image',name:item.imageNames?.[i]||'图片 · '+clock(item.time)+(i?' · '+(i+1):'')});
    for(const match of item.body.matchAll(/(?:\[([^\]\n]{1,120})\]\()?(https:\/\/[^\s<>"'）)\]，。；]+)/gi)){
      let u;try{u=new URL(match[2])}catch{continue}
      if(!u.hostname||u.username||u.password)continue;
      push({type:'web',url:u.href,name:match[1]||u.host+u.pathname.replace(/\/$/,'')});
    }
  }
  const key=JSON.stringify(result);
  if(key===resourceKey)return;
  Object.assign(resourceGroups,result);resourceKey=key;
  if(!$('summaryCard').hidden)drawSummary();
  refreshStartTabs();
}
function resourceRow(r){
  const row=button('',()=>openResource(r),'resourceRow');
  if(r.type==='image'){
    const img=el('img');img.alt='';img.src=r.url;img.loading='lazy';row.append(img);
  }else row.append(icon(r.type==='web'?'globe':'file'));
  row.append(el('span','',r.name));row.title=r.path||(r.type==='web'?r.url:r.name);
  return row;
}
function resourceList(root,compact){
  for(const [group,title] of [['output','输出内容'],['source','来源']]){
    const all=resourceGroups[group];
    const block=el('section','resourceBlock'),line=el('div','row');
    line.append(el('span','',title));
    if(compact)line.append(toolButton(group==='output'?'预览本地文件':'添加文件','plus',()=>{
      showSummary(false);
      if(group==='source')$('pickFile').click();else $('previewFile').click();
    }));
    block.append(line);
    for(const item of all.slice(0,compact?3:all.length))block.append(resourceRow(item));
    if(!all.length)block.append(el('div','noResources',group==='output'?'暂无可预览的输出':'暂无附件或链接'));
    root.append(block);
  }
}
function drawSummary(){
  const root=$('summaryCard');root.replaceChildren();
  resourceList(root,true);
  const more=button('',()=>startTab(true),'resourceRow seeAll');
  more.append(icon('outline'),el('span','','查看全部'));root.append(more);
}
function showSummary(show){
  $('summaryCard').hidden=!show;$('showSummary').setAttribute('aria-expanded',String(show));
  if(show)drawSummary();
}
$('showSummary').onclick=()=>{closeThreadMenu();closePopups();showSummary($('summaryCard').hidden)};


const deskTabs=[];
let selectedTab=null;
function toggleTabs(show){
  $('tabPane').hidden=!show;
  shell.classList.toggle('tabsVisible',show);
  $('showTabs').setAttribute('aria-expanded',String(show));
  $('showTabs').title=show?'隐藏标签页':'显示标签页';
  $('showTabs').setAttribute('aria-label',$('showTabs').title);
  if(show&&!deskTabs.length)startTab();
  if(pinned)requestAnimationFrame(bottom);
}
function clearTabs(){
  for(const t of deskTabs)disposeTab(t);
  deskTabs.length=0;selectedTab=null;
  $('tabStrip').replaceChildren();$('tabBodies').replaceChildren();
}
function disposeTab(t){
  t.destroy?.();
  if(t.local)URL.revokeObjectURL(t.url);
}
function selectTab(t){
  selectedTab=t;
  for(const tab of deskTabs){
    tab.body.hidden=t!==tab;
    tab.el.classList.toggle('active',t===tab);
    tab.pick.setAttribute('aria-selected',String(t===tab));
  }
  toggleTabs(true);
  t.el.scrollIntoView({block:'nearest',inline:'nearest'});
}
function closeTab(t){
  const i=deskTabs.indexOf(t);
  if(i<0)return;
  deskTabs.splice(i,1);disposeTab(t);t.body.remove();t.el.remove();
  if(!deskTabs.length){selectedTab=null;toggleTabs(false)}
  else if(t===selectedTab)selectTab(deskTabs[Math.min(i,deskTabs.length-1)]);
}
function createTab(r){
  if(deskTabs.length>=12){notice('已打开 12 个标签页，请先关闭一个。');return}
  const tab={...r,body:el('div','tabBody'),el:el('div','tab')};
  tab.body.setAttribute('role','tabpanel');
  tab.pick=button('',()=>selectTab(tab),'pickTab');
  tab.pick.setAttribute('role','tab');
  tab.pick.append(icon(r.type==='web'?'globe':r.type==='image'?'photo':r.type==='start'?'outline':'file'),el('span','',r.name));
  tab.pick.title=r.name;
  tab.el.append(tab.pick,toolButton('关闭 '+r.name,'close',()=>closeTab(tab)));
  $('tabStrip').append(tab.el);$('tabBodies').append(tab.body);
  deskTabs.push(tab);selectTab(tab);return tab;
}
function refreshStartTabs(){
  for(const t of deskTabs.filter(x=>x.type==='start')){
    t.list.replaceChildren();resourceList(t.list,false);
    if(older)t.list.append(button('加载更早的消息',()=>$('older').click(),'normal'));
  }
}
function startTab(reuse=false){
  showSummary(false);
  const prev=reuse&&deskTabs.find(x=>x.type==='start');
  if(prev)return selectTab(prev);
  const tab=createTab({type:'start',name:'新标签页'});
  if(!tab)return;
  const open=el('div','startPage'),address=el('form','addressLine'),field=el('input');
  field.placeholder=session.owner?'输入网址或 Windows 文件路径':'输入网址';field.setAttribute('aria-label',field.placeholder);field.autocomplete='off';field.inputMode='url';
  const go=toolButton('打开','right',null);
  address.append(icon('globe'),field,go);
  address.onsubmit=e=>{
    e.preventDefault();
    const value=field.value.trim();
    if(session.owner&&/^"?(?:\/?[a-z]:|file:|sandbox:|\.{1,2}[\\/])/i.test(value)){
      openHost(value);if(selectedTab!==tab)closeTab(tab);return;
    }
    if(openWebsite(value))closeTab(tab)
  };
  tab.list=el('div','startResources');
  const pick=button('预览此设备的文件',()=>$('previewFile').click(),'localPreview');
  pick.prepend(icon('file'));pick.append(el('small','','不上传'));
  open.append(address);
  if(session.owner){
    const browse=button('浏览主机文件',()=>openHost(''),'localPreview');
    browse.prepend(icon('folderOpen'));browse.append(el('small','','Windows · 只读'));
    open.append(browse);
  }
  open.append(pick,tab.list);tab.body.append(open);
  refreshStartTabs();
  if(!mobile.matches&&!reuse)field.focus();
}
function openHost(path,line){
  if(!session?.owner)return;
  showSummary(false);closeThreadMenu();
  const old=deskTabs.find(t=>t.hostPath===path&&t.line===line);
  if(old){selectTab(old);return old}
  const tab=createTab({type:'host',name:path.split(/[\\/]/).at(-1)||'主机文件',hostPath:path,line});
  if(!tab)return;
  const address=el('form','addressLine'),field=el('input'),list=el('div','hostList');
  let parent=null,request=0;
  field.autocomplete='off';field.spellcheck=false;field.placeholder='输入主机文件或文件夹路径';
  field.setAttribute('aria-label',field.placeholder);
  const up=toolButton('上一级','up',e=>{e.preventDefault();if(parent!==null)load(parent)});
  const drives=toolButton('本机磁盘','screen',e=>{e.preventDefault();load('')});
  address.append(drives,up,field,toolButton('打开路径','right',null));
  address.onsubmit=e=>{e.preventDefault();load(field.value.trim())};
  tab.body.append(address,list);
  async function load(value,offset=0,highlight){
    const stamp=++request;
    field.value=value;up.disabled=true;
    if(!offset)list.replaceChildren();
    const loading=el('div','noResources','正在打开…');list.append(loading);
    try{
      const data=await api('host-file',{path:value,cwd:activeThread?.cwd,offset});
      if(!tab.body.isConnected||stamp!==request)return;
      if(data.url){
        const same=deskTabs.find(t=>t.url===data.url&&t.line===(highlight||data.line));
        if(same){closeTab(tab);selectTab(same);return}
        Object.assign(tab,data,{type:'file',hostPath:data.path,line:highlight||data.line});
        tab.pick.title=data.path;tab.pick.lastElementChild.textContent=data.name;
        tab.body.replaceChildren();renderDocument(tab);return;
      }
      tab.hostPath=field.value=data.path;
      tab.pick.lastElementChild.textContent=data.path.split('\\').at(-1)||data.path||'本机磁盘';
      tab.pick.title=data.path||'本机磁盘';
      parent=data.parent;up.disabled=parent===null;
      loading.remove();
      if(!data.entries.length&&!offset)list.append(el('p','empty','此文件夹为空'));
      for(const entry of data.entries){
        const b=button('',()=>entry.folder?load(entry.path):openHost(entry.path),'resourceRow');
        b.title=entry.name;b.append(icon(entry.folder?'folder':'file'),el('span','',entry.name));list.append(b);
      }
      if(data.more){
        const more=button('显示更多',()=>{more.remove();load(data.path,offset+data.entries.length)},'resourceRow seeAll');
        list.append(more);
      }
    }catch(e){
      if(stamp===request){loading.textContent=e.message||'此文件无法打开。';up.disabled=parent===null}
    }
  }
  load(path,0,line);return tab;
}
function normalizeWeb(raw){
  const str=raw.trim();
  if(!str||/[\s\\]/.test(str))return;
  try{
    const u=new URL(str.includes('://')?str:'https://'+str);
    if(u.protocol==='https:'&&u.hostname&&!u.username&&!u.password&&u.origin!==location.origin)return u;
  }catch{}
}
function openWebsite(raw){
  const u=normalizeWeb(raw);
  if(!u){showTabMessage('请输入有效的 HTTPS 网页地址。');return false}
  return !!openResource({type:'web',url:u.href,name:u.hostname});
}
function showTabMessage(text){
  const target=selectedTab?.body;
  if(!target)return notice(text);
  target.querySelector('.tabWarning')?.remove();
  const label=el('div','tabWarning',text);target.append(label);setTimeout(()=>label.remove(),4000);
}
function newWindow(url,label){
  const a=el('a','icon');a.href=url;a.title=label;a.target='_blank';a.rel='noreferrer noopener';
  a.setAttribute('aria-label',label);a.append(icon('pop'));return a;
}
function renderBrowser(tab){
  const form=el('form','addressLine'),field=el('input');
  field.setAttribute('aria-label','网页地址');field.autocomplete='off';field.inputMode='url';
  const frame=el('iframe','webPage');
  frame.setAttribute('sandbox','allow-scripts allow-forms');
  frame.setAttribute('referrerpolicy','no-referrer');
  frame.title='网页预览';
  const external=newWindow(tab.url,'在新窗口打开');
  const reload=toolButton('重新加载网页','refresh',e=>{e.preventDefault();frame.src=tab.url});
  const history=[],move=offset=>e=>{e.preventDefault();visit(history[pos+offset],pos+offset)};
  let pos=-1;
  const back=toolButton('上一个地址','right',move(-1)),next=toolButton('下一个地址','right',move(1));
  back.classList.add('backwards');
  function visit(url,index){
    const u=normalizeWeb(url);
    if(!u){showTabMessage('请输入有效的 HTTPS 网页地址。');return}
    if(index==null){history.splice(++pos,Infinity,u.href)}else pos=index;
    back.disabled=pos<=0;next.disabled=pos>=history.length-1;
    tab.url=field.value=external.href=frame.src=u.href;
    tab.pick.lastElementChild.textContent=tab.pick.title=u.hostname;
  }
  form.onsubmit=e=>{e.preventDefault();visit(field.value)};
  form.append(back,next,reload,field,external);
  const help=el('div','browserHint','网站不允许嵌入或需要登录时，请');
  help.append(button('在新窗口打开',()=>external.click()));
  tab.body.append(form,frame,help);visit(tab.url);
}
function resourceDownload(r){
  const d=el('a','icon');d.href=r.url;d.download=r.name;d.title='下载原件';d.setAttribute('aria-label','下载原件');d.append(icon('save'));return d;
}
async function showPDF(t,bytes,root,bar){
  const pdfjs=await import('/pdf/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc='/pdf/pdf.worker.min.mjs';
  if(!t.body.isConnected)return;
  const job=pdfjs.getDocument({data:bytes,isEvalSupported:false,enableXfa:false,useSystemFonts:true,useWasm:false});
  t.destroy=()=>job.destroy();
  const doc=await job.promise;
  let num=1;
  const count=el('span','pageCount');
  const prev=toolButton('上一页','right',()=>page(num-1)),next=toolButton('下一页','right',()=>page(num+1));
  prev.classList.add('backwards');bar.prepend(prev,count,next);
  async function page(i){
    if(i<1||i>doc.numPages)return;
    num=i;count.textContent=num+' / '+doc.numPages;prev.disabled=i===1;next.disabled=i===doc.numPages;
    const p=await doc.getPage(i),size=p.getViewport({scale:1});
    const view=p.getViewport({scale:Math.min(2.2,1800/size.width,2600/size.height)});
    const canvas=el('canvas','pdfPage');canvas.width=view.width;canvas.height=view.height;
    await p.render({canvasContext:canvas.getContext('2d'),viewport:view}).promise;
    if(i===num){root.replaceChildren(canvas);root.scrollTop=0}
    p.cleanup();
  }
  await page(1);
}
async function renderDocument(t){
  const bar=el('div','previewBar'),root=el('div','previewBody');
  const name=el('span','resourceName',t.name+(t.line?' · 第 '+t.line+' 行':''));name.title=t.path||t.name;
  if(t.path)bar.append(toolButton('打开所在文件夹','folderOpen',()=>openHost(t.path.slice(0,t.path.lastIndexOf('\\')+1))));
  bar.append(name,resourceDownload(t));t.body.append(bar,root);
  if(t.type==='image'){
    const img=el('img','previewPicture');img.alt=t.name;img.src=t.url;
    img.onclick=()=>viewPhoto([t.url],0);root.classList.add('pictureView');root.append(img);return;
  }
  const ext=t.name.split('.').at(-1).toLowerCase();
  const pdf=ext==='pdf',media=/^(mp3|wav|ogg|m4a|mp4|webm)$/.test(ext);
  const image=/^(jpg|jpeg|png|gif|webp|avif|bmp|ico|svg)$/i.test(ext);
  const text=!pdf&&!media&&!image;
  const limit=(text?3:40)*1024*1024;
  if(t.size>limit){root.textContent='文件较大，请下载原件查看。';return}
  root.textContent='正在载入…';
  const ac=new AbortController();t.destroy=()=>ac.abort();
  try{
    const r=t.local?null:await fetch(t.url,{signal:ac.signal});
    if(r&&!r.ok){root.textContent=(await r.json()).error||'文件无法打开。';return}
    const size=t.local?t.local.size:Number(r.headers.get('Content-Length'));
    if(size>limit){ac.abort();root.textContent='文件较大，请下载原件查看。';return}
    if(!size){root.textContent='此文件为空。';return}
    const data=await (t.local||r).arrayBuffer();
    if(!t.body.isConnected)return;
    if(pdf)return await showPDF(t,new Uint8Array(data),root,bar);
    if(text){
      const bytes=new Uint8Array(data);
      const utf16=bytes[0]===255&&bytes[1]===254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':null;
      if(!utf16&&bytes.subarray(0,8192).includes(0)){root.textContent='此格式暂不支持预览，可下载原件查看。';return}
      let source;
      try{source=new TextDecoder(utf16||'utf-8',{fatal:true}).decode(data)}
      catch{source=new TextDecoder('gb18030').decode(data)}
      if(!t.line&&/^(md|markdown)$/.test(ext))root.replaceChildren(markdown(source));
      else{
        const pre=el('pre','sourceText');root.replaceChildren(pre);
        const lines=t.line?source.split('\n'):null;
        if(t.line>0&&t.line<=lines.length){
          const mark=el('mark','lineHighlight',lines[t.line-1]||' ');
          pre.append(lines.slice(0,t.line-1).join('\n')+(t.line>1?'\n':''),mark,'\n'+lines.slice(t.line).join('\n'));
          requestAnimationFrame(()=>{root.scrollTop=mark.offsetTop-root.clientHeight/2});
        }else pre.textContent=source;
      }
    }else{
      const mime=({mp3:'audio/mpeg',m4a:'audio/mp4',jpg:'image/jpeg',svg:'image/svg+xml'})[ext]||(image?'image/':['mp4','webm'].includes(ext)?'video/':'audio/')+ext;
      const url=URL.createObjectURL(new Blob([data],{type:mime}));t.destroy=()=>URL.revokeObjectURL(url);
      const m=el(image?'img':mime.split('/')[0],'previewPicture');m.src=url;m.controls=true;
      root.classList.add('pictureView');root.replaceChildren(m);
    }
  }catch{root.textContent='暂时无法预览，请下载原件查看。'}
}
function openResource(r){
  showSummary(false);closeThreadMenu();
  if(r.type==='host')return openHost(r.path,r.line);
  if(r.type==='web'&&!normalizeWeb(r.url))return notice('该链接无法嵌入，请在新窗口打开。');
  const old=deskTabs.find(t=>t.url===r.url&&t.line===r.line);
  if(old){selectTab(old);return old}
  const tab=createTab(r);if(!tab)return;
  if(tab.type==='web')renderBrowser(tab);else renderDocument(tab);
  return tab;
}
$('showTabs').onclick=()=>{showSummary(false);toggleTabs($('tabPane').hidden)};
$('hideTabs').onclick=()=>toggleTabs(false);
$('addTab').onclick=()=>startTab();
$('previewFile').onchange=e=>{
  for(const file of e.target.files){
    const url=URL.createObjectURL(file);
    const tab=openResource({type:'file',name:file.name,url,local:file});
    if(!tab)URL.revokeObjectURL(url);
  }
  e.target.value='';
};

function moveProject(t){
  const root=panel('移至项目','仅调整项目归属，工作目录和已有文件保持不变。');
  const choose=async projectId=>{
    for(const b of root.querySelectorAll('button'))b.disabled=true;
    const wait=el('p','small','正在更新…');root.append(wait);
    try{
      await api('manage',{id:t.id,action:'project',projectId});
      if(projectId){expanded.set(projectId,true);moreProjects=true}
      await list();
      if(root.contains(wait))$('panel').close();
    }catch(e){wait.textContent=e.message;for(const b of root.querySelectorAll('button'))b.disabled=false}
  };
  for(const p of projectList){
    const b=button(p.name,()=>choose(p.id),'nav');b.prepend(icon('folder'));
    if(t.projectId===p.id){b.append(icon('check'));b.disabled=true}
    root.append(b);
  }
  if(t.projectId)root.append(button('移出项目',()=>choose(null),'nav'));
}


function manageThread(t,action){
  if(!session?.owner||!t?.id)return;
  const name=({rename:'重命名',read:'标为已读',unread:'标为未读',restore:'恢复对话',archive:'归档对话'})[action];
  const root=panel(name),caption=el('p','',t.title),field=el('input','textField'),err=el('p','small');
  const execute=async()=>{
    if(submit.disabled)return;
    submit.disabled=true;err.textContent='正在处理…';
    try{
      await api('manage',{id:t.id,action,title:field.value.trim()});
      if(root.contains(err))$('panel').close();
      if(action==='archive'&&current===t.id)select('');
      if(action==='rename'&&current===t.id)$('title').textContent=field.value.trim();
      await list();
      if(action==='restore')select(t.id);
      pollSoon();
    }catch(e){err.textContent=e.status?e.message:'请刷新列表确认操作结果。';submit.disabled=false}
  };
  const row=el('div','row'),submit=button(action==='rename'?'保存':name,execute,'normal primary');
  if(action==='rename'){
    field.value=t.title;field.maxLength=100;field.setAttribute('aria-label','对话名称');
    field.oninput=()=>{submit.disabled=!field.value.trim()};field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)execute()};
    root.append(field);
  }else root.append(caption);
  if(action==='archive')root.append(el('p','small','对话会从最近列表移到归档，之后可以恢复。'));
  row.append(button('取消',()=>$('panel').close(),'normal'),submit);root.append(err,row);
  if(action==='rename'){field.focus();field.select()}
  if(action==='read'||action==='unread'||action==='restore')execute();
}
let searchToken=0;
const snippet=(text,term)=>{
  const elmt=el('span','matchText');
  const i=text.toLowerCase().indexOf(term.toLowerCase());
  if(i<0)elmt.textContent=text;
  else elmt.append(text.slice(Math.max(0,i-40),i),el('mark','',text.slice(i,i+term.length)),text.slice(i+term.length));
  return elmt;
};
function findInThread(t,term=''){
  if(!t?.id)return;
  const root=panel('在对话中查找'),field=el('input','textField'),result=el('div','results');
  field.type='search';field.value=term;field.maxLength=180;field.placeholder='搜索这条对话里的消息';field.setAttribute('aria-label','查找消息');
  root.append(field,result);field.focus();
  let timer;
  const run=async()=>{
    const q=field.value.trim(),token=++searchToken;
    if(!q){result.textContent='';return}
    result.textContent='正在查找…';
    try{
      const r=await api('search',{id:t.id,term:q});
      if(searchToken!==token||field.value.trim()!==q)return;
      result.textContent=r.hits.length?'':'没有匹配的消息';
      for(const hit of r.hits){
        const row=button('',async()=>{
          const target=current===t.id&&[...$('messages').children].find(n=>n.dataset.item===hit.item);
          if(target){
            $('panel').close();closeSidebar();
            target.scrollIntoView({block:'center'});target.classList.add('matchFocus');setTimeout(()=>target.classList.remove('matchFocus'),2400);
            return;
          }
          const frame=panel('匹配的消息','正在载入…'),loading=frame.firstChild;
          try{
            const page=await api('history',{id:t.id,cursor:hit.cursor});
            if(!frame.contains(loading))return;
            const turn=page.turns.find(x=>x.id===hit.turn);
            frame.replaceChildren(button('‹ 返回结果',()=>findInThread(t,q),'normal'),button('打开对话',()=>{$('panel').close();select(t.id)},'normal'));
            for(const it of turn?.items||[])if(['user','assistant'].includes(it.role))frame.append(message(it));
            if(!turn)frame.append(snippet(hit.snippet,q));
          }catch(e){loading.textContent=e.message}
        },'resultRow');
        row.append(snippet(hit.snippet,q));result.append(row);
      }
    }catch{result.textContent='此对话暂时无法搜索。'}
  };
  field.oninput=()=>{clearTimeout(timer);timer=setTimeout(run,230)};
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){clearTimeout(timer);run()}};
  if(term)run();
}
let fullSearch=[],searchDelay,searchTerm='';
function queueSearch(){
  clearTimeout(searchDelay);fullSearch=[];
  const term=searchTerm=$('search').value.trim().slice(0,180);
  if(!term)return;
  searchDelay=setTimeout(async()=>{
    try{
      const r=await api('search',{term});
      if(searchTerm!==term||!session?.access)return;
      fullSearch=r.hits;drawList();
    }catch{}
  },290);
}
function addSearchResults(frag,q,hits){
  if(!q||q!==searchTerm.toLowerCase())return;
  const rows=fullSearch.map(x=>({t:threads.find(t=>t.id===x.id),snippet:x.snippet})).filter(x=>x.t&&x.snippet&&!hits.includes(x.t));
  if(!rows.length||filterMode!=='all')return;
  frag.append(el('div','caption','消息'));
  for(const r of rows){
    const b=button('',()=>findInThread(r.t,searchTerm),'resultRow');
    b.append(el('span','resultName',r.t.title),snippet(r.snippet,searchTerm));
    frag.append(b);
  }
}

init();
