import {historyPanel} from './history.js'
import {timeline} from './timeline.js'
import {dateAt,lastFriday,snapshots} from './project-data.js'
import {choices,$,$$,html,read,save,icon,btn,tabs,selectBox,notify,drag,clamp} from './ui.js'
export const projects=['Alpine launch','Studio refresh','Mobile release']
export const statuses=['Backlog','In progress','In review','Done']
const people=['Maya Lee','Jake Ritz','Alex Chen','Noor Khan']
export const priorities=['High','Medium','Low']
const projectTitles=[
 ['Navigation prototype','New landing page','Update launch copy','Release checklist','Improve image loading','Design partner logos','Set up redirects','Keyboard navigation','Finalize mobile layout','Test contact form','Polish pricing cards','Share launch notes'],
 ['Audit type styles','Write the project brief','Organize the asset library','Import testimonials','Update case studies','Reshoot team portraits','Build the archive','Review footer links'],
 ['Revise onboarding','New account settings','Empty state illustrations','App store screenshots','Implement offline mode','Fix notification badge','Test password reset','Review release notes','Check contrast','Add localization']]
export function seed(){
 let id=100
 return projectTitles.flatMap((group,p)=>group.map((title,i)=>({
  id:++id,title,p,owner:people[(i+p)%4],priority:priorities[(i+2*p)%3],
  status:statuses[i<[8,3,5][p]?3:(i+p)%3]
 })))
}
export let tasks=read('summit',seed())
let journal=read('summitJournal',{base:lastFriday(),edits:[]})
save('summitJournal',journal)
export function forgetTasks(){
 tasks=seed();save('summit',tasks)
 journal={base:lastFriday(),edits:[]};save('summitJournal',journal)
}
export const avatar=(owner)=>`<span class="avatar face${people.indexOf(owner)}" title="${owner}">${owner.split(' ').map(s=>s[0]).join('')}</span>`
export const statusIcon=s=>`<i aria-hidden="true" class="status s${statuses.indexOf(s)}"></i>`
export function projectCard(p=0,{title=projects[p],rtl=false,noImage=false,full=false,staticData=false,source=null,links=false}={}){
 const rows=(source??(staticData?seed():tasks)).filter(t=>t.p===p),n=rows.filter(t=>t.status==='Done').length
 const peopleList=[...new Set(rows.map(t=>t.owner))]
 return `<div class="cardHolder"><div class="project ${full?'wide':''} ${noImage?'plain':''}" dir="${rtl?'rtl':'ltr'}">
 ${noImage?'':`<div class="landscape scenery${p}"></div>`}
 <div class="projectInfo">${links?`<button class="projectOpen" data-view="${p}" aria-label="Open ${html(title)}">${html(title)}</button>`:`<strong dir="auto">${html(title)}</strong>`}${links?`<button class="progressLink" data-history="${p}" aria-label="View ${html(title)} history">`:''}<div class="projectStats">
 <div class="faces" aria-label="Team members">${peopleList.slice(0,3).map(avatar).join('')}</div>
 <span>${rtl? n+' من '+rows.length+' مهام':n+' of '+rows.length+' tasks'}${links?' · History ↗':''}</span>
 </div><div class="progress"><i style="width:${100*n/Math.max(1,rows.length)}%"></i></div>${links?'</button>':''}</div></div></div>`
}
export const productName=`<span class="productName">${icon('summit',21)}Summit</span>`
export const taskRow=(t)=>`<button class="task" aria-label="${html(t.title)}, ${t.status}, ${t.priority} priority, ${html(t.owner)}" data-task="${t.id}"><span class="meta">SM-${t.id}</span>${statusIcon(t.status)}<strong>${html(t.title)}</strong><span class="taskStatus">${t.status}</span><span class="priority">${t.priority}</span>${avatar(t.owner)}</button>`
export const miniTasks=()=>seed().slice(7,10).map(t=>taskRow(t).replace('<button','<div').replace('</button>','</div>')).join('')
export function appFrame({overview=false,small=false}={}){
 return `<div class="summit ${small?'sample':''}" data-nav="auto">
 <div class="shell">
 <aside><div class="line">${productName}${btn('dismiss','close','Close navigation')}</div>
 <button data-view="overview">${icon('grid',16)} Overview</button>
 <button data-view="all">${icon('list',16)} All tasks</button>
 <span class="eyebrow">Projects</span>
 ${projects.map((p,i)=>`<button data-view="${i}"><i class="tagColor c${i}"></i>${p}</button>`).join('')}
 </aside>
 <div class="sContent"><div class="sHead">${btn('nav','panel','Toggle navigation')}<strong class="sTitle">${overview?'Overview':'All tasks'}</strong><button data-do="new" class="primary">${icon('plus',15)} New task</button></div>
 <div class="sPage"></div></div>
 <button class="scrim" tabindex="-1" data-do="dismiss" aria-label="Dismiss" hidden></button>
 <dialog class="editor" aria-label="Task details"></dialog>
 </div></div>`
}
function workload(data){
 const byOwner=people.map(person=>{
 const items=data.filter(t=>t.owner===person)
 return statuses.map(s=>items.filter(t=>t.status===s).length)
 })
 const totals=byOwner.map(counts=>counts.reduce((a,n)=>a+n,0))
 const max=Math.max(1,...totals)
 const allCounts=statuses.map(s=>data.filter(t=>t.status===s).length)
 return `<section class="workload"><div class="line"><h3>Work by assignee</h3><span class="meta" data-total>${data.length} tasks</span></div>
 <div class="legend">${statuses.map((s,i)=>`<span><i class="fill${i}"></i>${s} <b>${allCounts[i]}</b></span>`).join('')}</div>
 ${people.map((person,i)=>{
 const summary=byOwner[i].map((n,k)=>n+' '+statuses[k].toLowerCase()).join(', ')
 return `<button data-owner="${i}" aria-label="Show ${person}’s tasks, ${summary}">${avatar(person)}<span>${person}</span>
 <span class="stackBar" aria-hidden="true">${byOwner[i].map((n,k)=>n?`<i class="fill${k}" style="width:${100*n/max}%"></i>`:'').join('')}</span>
 <span class="count">${totals[i]}</span>${icon('arrow',14)}</button>`
 }).join('')}</section>`
}
const names={status:'Status',priority:'Priority',owner:'Assignee'}
export function taskTools(filters={},query=''){
 return `<div class="sTools"><label>${icon('search',16)}<input type="search" aria-label="Search tasks" placeholder="Search" value="${html(query)}"></label>
 ${Object.keys(names).map(k=>selectBox(`<select aria-label="${names[k]}" data-filter="${k}"><option value="">${names[k]}</option>${tabs(({status:statuses,priority:priorities,owner:people})[k],filters[k])}</select>`)).join('')}</div>`
}
export function setPeopleReady(root,ready){
 const source=$('[data-filter=owner]',root)
 if(!source)return
 const box=source.parentElement,button=$('button',box)||source
 if(!ready)box.close?.()
 button.disabled=!ready
 if(button!==source){
  const text=$('.pickText',button)
  text.textContent=source.selectedOptions[0].text
 }
 button.setAttribute('aria-label',ready?'Assignee':'Loading assignees')
 box.toggleAttribute('data-pending',!ready)
}
export function mountSummit(root,{view='all',local=false,slow=null,scenario=false}={}){
 let data=local?seed():tasks,filters={status:'',priority:'',owner:''},query='',editing=null
 const title=$('.sTitle',root),page=$('.sPage',root),edit=$('.editor',root),scrim=$('.scrim',root)
 const nav=$('[data-do=nav]',root),aside=$('aside',root)
 const compactScreen=matchMedia('(max-width: 700px)')
 const isSmall=()=>root.getBoundingClientRect().width<765
 let desktopOpen=root.dataset.nav!=='closed',mobileOpen=false
 const drafts=new Map()
 const schedules=projects.map(()=>({}))
 let mode=scenario?'Timeline':'List',destroyView=null
 function clearView(){destroyView?.();destroyView=null}
 const tabsHost=document.createElement('div')
 tabsHost.className='projectTabs'
 page.before(tabsHost)
 if(scenario){nav.hidden=true;$('[data-do=new]',root).hidden=true}

 const marker=document.createElement('span')
 marker.className='taskMarker'
 marker.setAttribute('aria-hidden','true')
 function markSelection(){
  if(mode!=='List'){
   for(const link of $$('.taskLink',page)){
    if(+link.dataset.task===editing)link.setAttribute('aria-current','true')
    else link.removeAttribute('aria-current')
   }
   return
  }
  const selected=$('[data-task][aria-current]',page)
  const next=typeof editing==='number'? $('[data-task="'+editing+'"]',page):null
  if(selected===next&&next)return
  // Read the painted position, including any unfinished glide. Keeping the
  // marker in the active row lets scrolling and wrapping track it naturally.
  const from=selected&&next?marker.getBoundingClientRect().top:null
  selected?.removeAttribute('aria-current')
  marker.remove()
  marker.classList.remove('gliding')
  if(!next)return
  next.setAttribute('aria-current','true')
  next.append(marker)
  if(from===null)return
  // If the previous row scrolled out of view, enter from the visible edge.
  const viewport=page.getBoundingClientRect()
  const toolbar=$('.taskToolbar',page).getBoundingClientRect()
  const target=marker.getBoundingClientRect()
  const top=Math.max(viewport.top,toolbar.bottom)
  const delta=clamp(from,top-target.height,viewport.bottom)-target.top
  if(Math.abs(delta)<1)return
  marker.style.setProperty('--travel',delta+'px')
  marker.classList.add('gliding')
 }
 let loadTimer,peopleTimer,peopleReady=false,loading=false
 const announcement=slow&&$('.loadAnnouncement',slow.closest('.loadSetting'))
 const measureTools=new ResizeObserver(([entry])=>{
  if(entry.target.isConnected)page.style.setProperty('--toolbar-height',entry.target.offsetHeight+'px')
 })
 page.onscroll=()=>page.classList.toggle('scrolled',page.scrollTop>0)
 function finishLoad(render=true){
  clearTimeout(loadTimer)
  clearTimeout(peopleTimer)
  if(!loading)return
  loading=false
  const target=$('.results',page)||page
  target.removeAttribute('aria-busy')
  const pending=target===page?$('.workload',page):target
  pending.inert=false
  for(const el of $$('.bone',target))el.classList.remove('bone')
  if(!render)return
  if(target!==page){
   setPeopleReady(page,true)
   results()
  }
  announcement.textContent=title.textContent+' loaded'
 }
 function simulateLoad(){
  finishLoad()
  if(!slow?.checked||mode!=='List')return
  page.scrollTop=0
  const list=$('.results',page)
  const target=list||page
  loading=true
  target.setAttribute('aria-busy','true')
  const pending=list||$('.workload',page)
  pending.inert=true
  announcement.textContent='Loading '+title.textContent
  if(list){
   // The query can change while the request is pending. Keep a stable
   // skeleton and apply the most recent filters only when rows arrive.
   if(!peopleReady&&!filters.owner){
    setPeopleReady(page,false)
    peopleTimer=setTimeout(()=>{
     peopleReady=true
     setPeopleReady(page,true)
     announcement.textContent='Assignees available. Loading tasks.'
    },800)
   }
   const rows=Array.from({length:12},()=>`<div class="task">
    <span class="meta bone">SM-000</span><i class="status bone"></i><strong class="bone">&nbsp;</strong>
    <span class="taskStatus bone">&nbsp;</span><span class="priority bone">&nbsp;</span><span class="avatar bone"></span></div>`).join('')
   list.innerHTML=`<div class="bars">${statuses.map(s=>`<div class="pendingBar"><span>${s}<b class="bone">00</b></span><i class="bone"></i></div>`).join('')}</div>
    <div class="dataTitle bone">Loading</div>${rows}`
  }else{
   for(const el of $$('.landscape,.projectStats,.progress,[data-total],.legend b,.workload .stackBar,.workload .count',page))el.classList.add('bone')
  }
  loadTimer=setTimeout(()=>{if(list)peopleReady=true;finishLoad()},2100)
 }
 slow?.addEventListener('change',simulateLoad)
 function positionSheet(){
  const viewport=window.visualViewport
  if(!edit.matches(':modal')||!viewport)return
  edit.style.setProperty('--available',viewport.height+'px')
  edit.style.setProperty('--keyboard',Math.max(0,innerHeight-viewport.height-viewport.offsetTop)+'px')
 }
 function presentEditor(){
  if(editing===null)return
  const modal=compactScreen.matches
  if(edit.open&&modal===edit.matches(':modal'))return
  const focus=edit.contains(document.activeElement)?document.activeElement:null
  if(edit.open)edit.close()
  if(modal)edit.showModal()
  else edit.open=true
  positionSheet()
  focus?.focus({preventScroll:true})
 }
 function updateScrim(){
  const narrow=isSmall()
  if(!narrow||editing!==null)mobileOpen=false
  const visible=narrow?mobileOpen:desktopOpen
  root.dataset.nav=visible?'open':'closed'
  nav.setAttribute('aria-expanded',String(visible))
  nav.title=visible?'Hide sidebar':'Show sidebar'
  const overlay=editing!==null&&!edit.matches(':modal')&&root.getBoundingClientRect().width<970
  scrim.hidden=edit.matches(':modal')||!(mobileOpen||overlay)
  aside.inert=overlay
  $('.sContent',root).inert=overlay||mobileOpen
  if(!visible&&aside.contains(document.activeElement))nav.focus({preventScroll:true})
 }
 function remember(){
  if(editing===null)return
  const form=$('form',edit)
  const values=Object.fromEntries(new FormData(form))
  if(JSON.stringify(values)!==form.dataset.initial)drafts.set(editing,values)
  else drafts.delete(editing)
 }
 function close(){
  const previous=editing,returnToButton=mobileOpen
  editing=null;mobileOpen=false
  markSelection()
  if(edit.open)edit.close()
  root.classList.remove('editing')
  updateScrim()
  if(returnToButton)nav.focus({preventScroll:true})
  if(previous!==null){
   const target=previous==='new'?'[data-do=new]':'[data-task="'+previous+'"]'
   const trigger=$(target,root)||$('[data-do=new]',root)
   trigger.focus({preventScroll:true})
  }
 }
 function resized(){presentEditor();updateScrim()}
 const obs=new ResizeObserver(resized);obs.observe(root)
 compactScreen.addEventListener('change',resized)
 window.visualViewport?.addEventListener('resize',positionSheet)
 window.visualViewport?.addEventListener('scroll',positionSheet)
 edit.oncancel=e=>{e.preventDefault();remember();close()}
 edit.onclick=e=>{
  if(e.target!==edit||!edit.matches(':modal'))return
  const box=edit.getBoundingClientRect()
  if(e.clientY<box.top||e.clientX<box.left||e.clientX>box.right){remember();close()}
 }
 function attachLegend(){
 const update=person=>{
 const items=person?data.filter(t=>t.owner===person):data
 $('[data-total]',page).textContent=(person?person+' · ':'')+items.length+(items.length===1?' task':' tasks')
 $$('.legend b',page).forEach((b,i)=>b.textContent=items.filter(t=>t.status===statuses[i]).length)
 }
 $$('[data-owner]',page).forEach(b=>{
 b.onpointerenter=b.onfocus=()=>update(people[+b.dataset.owner])
 b.onpointerleave=b.onblur=()=>update()
 })
 }
 function draw(load=false){
 finishLoad(false)
 clearView()
 measureTools.disconnect()
 const project=view!=='overview'&&view!=='all'
 if(!project)mode='List'
 tabsHost.hidden=!project||local
 tabsHost.innerHTML=tabsHost.hidden?'':choices('Project view',['List','Timeline','History'],mode)
 page.classList.toggle('withData',mode!=='List')
 page.classList.toggle('hasTools',view!=='overview'&&mode!=='History'&&!scenario)
 page.classList.toggle('scrolled',page.scrollTop>0)
 title.textContent=view==='all'?'All tasks':view==='overview'?'Overview':projects[+view]
 $$('[data-view]',root).forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view))
 if(view==='overview'){
 page.innerHTML='<div class="projectList">'+projects.map((p,i)=>local?`<button data-view="${i}" aria-label="Open ${p}">${projectCard(i,{source:data})}</button>`:projectCard(i,{source:data,links:true})).join('')+'</div>'+workload(data)
 attachLegend()
 if(load)simulateLoad()
 return
 }
 if(mode==='History'){
  page.innerHTML='<div class="historyMount"></div>'
  destroyView=historyPanel($('.historyMount',page),projects[+view],snapshots(seed(),data,+view,journal.base,journal.edits,statuses))
  return
 }
 if(scenario){page.innerHTML='<div class="pills"></div><div class="results taskList"></div>';results();return}
 page.innerHTML=`<div class="taskToolbar">${taskTools(filters,query)}</div>
 <div class="pills"></div>
 <div class="results taskList"></div>`
 const toolbar=$('.taskToolbar',page)
 page.style.setProperty('--toolbar-height',toolbar.offsetHeight+'px')
 measureTools.observe(toolbar)
 if(load)simulateLoad()
 results()
 }
 function results(){
 clearView()
 const chips=Object.entries(filters).filter(([,v])=>v).map(([k,v])=>`<button data-remove="${k}" aria-label="Remove ${v}">${v} ${icon('close',13)}</button>`).join('')
 $('.pills',page).innerHTML=chips+((chips||query)?'<button data-do="clear">Clear all</button>':'')
 if(loading)return
 const matches=data.filter(t=>(view==='all'||t.p===+view)&&(!filters.owner||filters.owner===t.owner)&&(!filters.priority||filters.priority===t.priority)&&('sm-'+t.id+' '+t.title+' '+t.owner).toLowerCase().includes(query.toLowerCase().trim()))
 let rows=matches.filter(t=>!filters.status||t.status===filters.status)
 if(mode==='Timeline'){
  const project=data.filter(t=>t.p===+view)
  destroyView=timeline($('.results',page),project,rows,schedules[+view],dateAt(scenario?lastFriday():journal.base,scenario?3:-11),scenario,plan=>{
   for(const item of plan)project.find(t=>t.id===item.id).plan={...item}
   if(!local)save('summit',data)
  })
  markSelection()
  return
 }
 $('.results',page).innerHTML=`<div class="bars"  aria-label="Filter by status">${statuses.map((s,i)=>{
 const n=matches.filter(t=>t.status===s).length
 return `<button data-status="${s}" aria-pressed="${s===filters.status}"><span>${s} <b>${n}</b></span><i><i class="fill${i}" style="width:${100*n/Math.max(matches.length,1)}%"></i></i></button>`
 }).join('')}</div>
 <div class="dataTitle" aria-live="polite">${rows.length} ${rows.length===1?'task':'tasks'}${filters.status?' · '+filters.status:''}</div>
 ${rows.map(taskRow).join('')||'<div class="empty">No matches. <button data-do="clear">Clear filters</button></div>'}`
 markSelection()
 }
 function open(id){
 if(editing===id){
  if(id==='new')$('input',edit).focus({preventScroll:true})
  return
 }
 finishLoad()
 remember()
 editing=id;mobileOpen=false
 markSelection()
 let t=id==='new'?{title:'',status:filters.status||'Backlog',priority:filters.priority||'Medium',owner:filters.owner||people[1],p:+view||0}:data.find(d=>d.id===id)
 root.classList.add('editing')
 edit.setAttribute('aria-label',id==='new'?'New task':'Edit task SM-'+id)
 edit.innerHTML=`<div class="line"><strong>${id==='new'?'New task':'SM-'+id}</strong>${btn('dismiss','close','Close task')}</div>
 <form><div class="taskFields"><label class="field">Title<input name="title" type="text" maxlength="140" pattern=".*\\S.*" required value="${html(t.title)}"></label>
 <label class="field" ${scenario?'hidden':''}>Project${selectBox(`<select name="p">${tabs(projects,projects[t.p])}</select>`)}</label>
 ${Object.entries({status:statuses,owner:people,priority:priorities}).map(([k,v])=>`<label class="field">${names[k]}${selectBox(`<select name="${k}">${tabs(v,t[k])}</select>`)}</label>`).join('')}
 </div><div class="taskActions"><button type="button" class="sub" data-do="cancel">Cancel</button><button class="primary">${id==='new'?'Create task':'Save changes'}</button></div></form>`
 const form=$('form',edit)
 const taskTitle=form.elements.namedItem('title')
 taskTitle.oninput=()=>taskTitle.setCustomValidity(taskTitle.value&&!taskTitle.value.trim()?'Enter a task title with at least one non-space character.':'')
 form.dataset.initial=JSON.stringify(Object.fromEntries(new FormData(form)))
 if(drafts.has(id)){
  for(const [k,v] of Object.entries(drafts.get(id)))form.elements.namedItem(k).value=v
 }
 for(const field of $$('.selectBox',form))field.sync?.()
 taskTitle.oninput()
 presentEditor();updateScrim()
 if(!edit.matches(':modal')){
  if(root.getBoundingClientRect().width<550)root.scrollIntoView({block:'nearest'})
  $('input',edit).focus({preventScroll:true})
 }
 form.onsubmit=e=>{
 e.preventDefault()
 const obj=Object.fromEntries(new FormData(e.target));obj.p=projects.indexOf(obj.p);obj.title=obj.title.trim()
 if(!obj.title)return
 const before=id==='new'?null:{...t}
 drafts.delete(id)
 if(id==='new'){obj.id=Math.max(...data.map(t=>t.id))+1;data.unshift(obj)}
 else Object.assign(t,obj)
 if(before&&before.p!==obj.p){
  t.plan={start:0,span:t.plan?.span||2,after:[]}
  for(const item of data)if(item.plan)item.plan.after=item.plan.after.filter(k=>k!==id)
  for(const state of schedules)if(state.draft)state.draft=state.draft.filter(item=>item.id!==id).map(item=>({...item,after:item.after.filter(k=>k!==id)}))
 }
 if(!local){
  save('summit',data)
  if(!before||Object.keys(obj).some(k=>obj[k]!==before[k])){
   journal.edits.push({before,after:{...(before?t:obj)},time:Date.now()})
   save('summitJournal',journal)
  }
 }
 if(view==='overview'||(view!=='all'&&obj.p!==+view)){view=String(obj.p)}
 if(id==='new'){query='';filters={status:'',owner:'',priority:''}}
 const prevScroll=page.scrollTop
 draw();close()
 page.scrollTop=id==='new'?0:prevScroll
 if(id!=='new'&&document.activeElement?.matches('[data-task]'))document.activeElement.scrollIntoView({block:'nearest'})
 notify(local?'Saved in this example':(id==='new'?'Task added':'Changes saved')+' on this device')
 }
 }
 root.oninput=e=>{if(e.target.type==='search'){query=e.target.value;page.scrollTop=0;results()}}
 root.onchange=e=>{const k=e.target.dataset.filter;if(k){filters[k]=e.target.value;page.scrollTop=0;results()}}
 root.onkeydown=e=>{
  if(e.key==='Escape'&&(editing!==null||mobileOpen)&&!edit.matches(':modal')){
   e.preventDefault();remember();close()
  }
 }
 root.onclick=e=>{
 let b=e.target.closest('button');if(!b)return
 let d=b.dataset
 if(b.closest('.projectTabs')){
  if(d.val===mode)return
  remember();close();mode=d.val;page.scrollTop=0;draw()
  $('[data-val="'+mode+'"]',tabsHost).focus({preventScroll:true})
  return
 }
 if(d.history!==undefined||d.view!==undefined){
  mode=d.history!==undefined?'History':'List'
  if(d.history!==undefined)d={view:d.history}
 }
 if(d.owner!==undefined){
 remember()
 view='all';query='';filters={status:'',priority:'',owner:people[+d.owner]};close();page.scrollTop=0;draw(true)
 $('.sTools input',page).focus({preventScroll:true})
 }
 if(d.view){
  remember();view=d.view;query='';filters={status:'',owner:'',priority:''};close();page.scrollTop=0;draw(true)
  if(!b.isConnected)$('.sTools input',page)?.focus({preventScroll:true})
 }
 if(d.do==='nav'){
  if(isSmall())mobileOpen=!mobileOpen
  else desktopOpen=!desktopOpen
  updateScrim()
  if(mobileOpen)$('[data-do=dismiss]',aside).focus({preventScroll:true})
 }
 if(d.task||d.do==='new')open(d.task?+d.task:'new')
 if(d.do==='dismiss'){remember();close()}
 if(d.do==='cancel'){drafts.delete(editing);close()}
 if(d.status||d.remove||d.do==='clear'){
 if(d.status)filters.status=filters.status===d.status?'':d.status
 else if(d.remove)filters[d.remove]=''
 else{filters={status:'',owner:'',priority:''};query=''}
 page.scrollTop=0
 if(d.do==='clear')$('.sTools input',page).value=''
 for(const select of $$('select[data-filter]',page)){
  select.value=filters[select.dataset.filter]
  select.parentElement.sync?.()
 }
 results()
 const nextFocus=$(d.status?'[data-status="'+d.status+'"]':d.remove?'[data-filter="'+d.remove+'"]':'input[type=search]',page)
 const control=nextFocus?.hidden?nextFocus.parentElement.querySelector('[role=combobox]'):nextFocus
 control?.focus({preventScroll:true})
 }
 }
 root.onmousedown=e=>{
  if(e.target.closest('[data-task][aria-current]'))e.preventDefault()
 }
 draw(true);updateScrim()
 return ()=>{
  finishLoad(false)
  clearView()
  measureTools.disconnect()
  slow?.removeEventListener('change',simulateLoad)
  obs.disconnect()
  if(edit.open)edit.close()
  compactScreen.removeEventListener('change',resized)
  window.visualViewport?.removeEventListener('resize',positionSheet)
  window.visualViewport?.removeEventListener('scroll',positionSheet)
 }
}
export function resizer(el,input,initial,onWidth,motion){
 const holder=$('.resizeBox',el),child=$('.resizable',el),grip=$('.grip',el)
 const cardBox=$('.cardHost',el)
 let width=initial
 function measure(){
 const limit=holder.clientWidth-24
 const actual=cardBox?width:Math.min(width,limit)
 const scale=Math.min(1,limit/actual)
 child.style.width=Math.max(0,Math.min(actual,limit))+'px'
 if(cardBox){
  cardBox.style.width=actual+'px'
  cardBox.style.zoom=scale
 }
 if(!cardBox)input.min=Math.min(240,limit)
 input.max=cardBox?900:limit
 input.value=actual;$('output',input.parentElement).textContent=actual+' px'
 onWidth?.(actual,scale)
 }
 let lastWidth=holder.clientWidth
 const observer=new ResizeObserver(()=>{
  if(holder.clientWidth===lastWidth)return
  lastWidth=holder.clientWidth
  motion?.stop()
  measure()
 })
 observer.observe(holder)
 function update(next,jump=false){
  if(next===width)return
  const change=()=>{width=next;measure()}
  if(motion)motion.resize(width,next,change,jump)
  else change()
 }
 // A native track press changes the value on pointerdown. Thumb movement
 // starts on pointermove. Leave capture, touch and keyboard behavior native.
 let jump=false
 if(motion){
  input.onpointerdown=e=>{jump=e.button===0}
  input.onkeydown=e=>{jump=['Home','End','PageUp','PageDown'].includes(e.key)}
  input.onpointermove=input.onpointerup=input.onpointercancel=input.onkeyup=()=>{jump=false}
 }
 input.oninput=()=>{update(+input.value,jump);jump=false}
 drag(grip,({x})=>{
 const start=cardBox?width:child.offsetWidth
 const gain=cardBox?Math.max(1,start/child.offsetWidth):1
 return current=>update(Math.round(clamp(start+2*(current-x)*gain,+input.min,+input.max)))
 })
 measure()
 return {set(w){width=w;measure()},destroy:()=>observer.disconnect()}
}
