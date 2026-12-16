import {$,$$,html,icon,clamp,notify,choices} from './ui.js'
import {dateAt,labelDate,solve,downstream,initialPlan,scenarioIds,lastFriday} from './project-data.js'
import {avatar,appFrame,mountSummit} from './summit.js'

// One chain from the editable example, calculated with the same six tasks.
export function scheduleStudy(el){
 const original=initialPlan(scenarioIds.map(id=>({id})),true)
 const base=dateAt(lastFriday(),3),day=i=>labelDate(dateAt(base,i))
 const baseline=solve(original),first=baseline.byId.get(109)
 const chain=[[109,'Mobile layout'],[110,'Test contact form'],[104,'Release checklist'],[112,'Share launch notes']]
 const options=['On time','1 day late','3 days late']
 const columns=baseline.finish+3-first.buffer
 el.innerHTML=`<section class="lesson scheduleLesson">
  <div class="lessonTop line"><h3>Mobile layout</h3>${choices('When is the mobile layout ready?',options,options[0])}</div>
  <div class="lessonOutcome" role="status"><div><span class="minor">Launch date</span><strong></strong></div><p></p></div>
  <div class="lessonCalendar" style="--days:${columns}">
   <div class="lessonDates" aria-hidden="true"><b>Task</b><b>Finish date</b>${Array.from({length:columns},(_,i)=>`<span>${new Date(dateAt(base,i)).getUTCDate()}</span>`).join('')}</div>
   ${chain.map(([id,name],i)=>`<div class="lessonRow" style="--order:${i}">
    <span>${name}</span>
    <div class="lessonTrack" aria-hidden="true"><i class="lessonOld"></i><i class="lessonBar"></i>${i===0?'<i class="lessonGap"></i>':''}</div>
    <span class="lessonEnd"></span>
   </div>`).join('')}
  </div>
  <div class="lessonKey row"><span>Original plan</span><span>Moved task</span><span>Free day</span></div>
  <details class="advancedPlan"><summary>Explore the full schedule</summary>
   <p class="minor">Start with the original plan for all six tasks. Drag a bar to move it, or drag an edge to change its length. You can also use the start and length buttons below the schedule.</p>
   ${appFrame({small:true})}
   <p class="minor">With a bar focused, use the arrow keys to move it or hold Shift to resize it. Escape cancels your changes.</p>
  </details>
 </section>`
 const buttons=$$('.lessonTop button',el)
 function place(node,start,span){
  node.style.setProperty('--start',start)
  node.style.setProperty('--length',span)
 }
 place($('.lessonGap',el),first.end,first.buffer)
 function select(index){
  const delay=[0,1,3][index]
  buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)))
  const result=solve(original.map(t=>t.id===109?{...t,start:t.start+delay}:t))
  const change=result.finish-baseline.finish
  $('.lessonOutcome strong',el).textContent=day(result.finish-1)
  $('.lessonOutcome p',el).textContent=[
   'The layout is ready on '+day(first.end-1)+'. Testing starts on '+day(first.end+first.buffer)+', leaving one free day.',
   'Launch stays on schedule. The layout uses the free day, so testing can still start on '+day(first.end+first.buffer)+'.',
   'Launch moves from '+day(baseline.finish-1)+' to '+day(result.finish-1)+'. After the free day, testing and launch both slip by '+change+' days.'
  ][index]
  $('.lessonGap',el).classList.toggle('filled',!!delay)
  $('.lessonKey',el).classList.toggle('moved',!!delay)
  $$('.lessonRow',el).forEach((row,i)=>{
   const id=chain[i][0],t=result.byId.get(id),old=baseline.byId.get(id)
   const shift=t.day-old.day,track=$('.lessonTrack',row)
   place($('.lessonOld',row),old.day,old.span)
   place($('.lessonBar',row),t.day,t.span)
   track.classList.toggle('shifted',!!shift)
   $('.lessonEnd',row).innerHTML='<span class="sr">Finishes </span>'+day(t.end-1)+(shift?'<b>+'+shift+'d</b>':'')
  })
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>select(i))
 select(0)
 const root=$('.summit',el),advanced=$('.advancedPlan',el)
 root.classList.add('scheduleStudy')
 root.dataset.nav='closed'
 let cleanup
 advanced.ontoggle=()=>{
  if(advanced.open&&!cleanup)cleanup=mountSummit(root,{view:'0',local:true,scenario:true})
 }
 return ()=>{advanced.ontoggle=null;cleanup?.()}
}
const days=n=>n+' day'+(n===1?'':'s')
const clone=plan=>plan.map(t=>({...t,after:[...t.after]}))
export function timeline(el,all,visible,state,base,demo,commit){
 const tasks=demo?scenarioIds.map(id=>all.find(t=>t.id===id)):all
 const lookup=new Map(tasks.map(t=>[t.id,t]))
 const rows=demo?tasks:tasks.filter(t=>visible.some(v=>v.id===t.id))
 let original=initialPlan(tasks,demo)
 const draft=state.draft||[]
 let plan=original.map(t=>draft.find(d=>d.id===t.id)||t).map(t=>({...t,after:t.after.filter(id=>lookup.has(id))}))
 let baseline=solve(original),calc=solve(plan),active=rows.some(t=>t.id===state.active)?state.active:rows[0]?.id
 let unit=46,cols=0,drag=null,raf=0,preview=false,hot=null
 const date=i=>labelDate(dateAt(base,i))
 const byId=id=>calc.byId.get(id)
 const assign=(node,key,val)=>{if(node.style.getPropertyValue(key)!==val)node.style.setProperty(key,val)}
 el.innerHTML=`<section class="planner">
 <div class="planHead line"><div class="planTitle"><span class="minor">${demo?'Launch date':'Project finish'}</span><strong></strong></div>
 <div class="row">${demo?'<button class="sub trySlip">Try a 3-day delay</button>':''}
 <label class="tick"><input class="criticalCheck" type="checkbox" ${state.critical?'checked':''}> Critical path</label></div></div>
 <div class="planMessage line"><div role="status"></div><div class="row planButtons"><button class="sub comparePlan" aria-pressed="false">Original</button><button class="sub discardPlan">Discard</button><button class="primary applyPlan">Apply</button></div></div>
 <div class="planScroll" tabindex="0" aria-label="Schedule by calendar day">
 <div class="timeGrid">
 <div class="dayRow"><span class="planRail">Task</span><div class="dates"></div></div>
 <div class="lanes">${rows.map((t,i)=>`<div class="planLane" data-row="${t.id}">
 <div class="planRail"><button class="taskLink" data-task="${t.id}" title="Edit ${html(t.title)}">${avatar(t.owner)}<span>${html(t.title)}</span></button></div>
 <div class="dayTrack"><div class="ghostBar"></div>
 <button class="timeBar" data-id="${t.id}" aria-keyshortcuts="ArrowLeft ArrowRight Shift+ArrowLeft Shift+ArrowRight" style="--color:var(--plan${i%4})">
 <i data-edge="left"></i><span></span><i data-edge="right"></i></button></div>
 <button class="smallTime" data-focus="${t.id}"></button>
 </div>`).join('')}
 <svg class="linksLayer" aria-hidden="true"></svg></div>
 </div></div>
 <div class="planAdjust"></div>
 <div class="planFoot minor"></div>
 </section>`
 const q=s=>$(s,el),panel=q('.planner'),grid=q('.timeGrid'),rail=q('.planRail'),scroll=q('.planScroll'),adjust=q('.planAdjust'),svg=q('.linksLayer')
 const nodes=$$('.planLane',el).map(row=>({row,id:+row.dataset.row,bar:$('.timeBar',row),ghost:$('.ghostBar',row),small:$('.smallTime',row)}))
 const paths=new Map()
 function connect(solution){
  const used=new Set()
  const line=(a,b,k,critical)=>{
   const start=a.end*unit-3,end=b.day*unit+3,y1=rows.findIndex(t=>t.id===a.id)*48+24,y2=k*48+24
   if(y1<0)return
   const key=a.id+'-'+b.id
   used.add(key)
   let path=paths.get(key)
   if(!path){
    path=document.createElementNS('http://www.w3.org/2000/svg','path')
    svg.append(path);paths.set(key,path)
   }
   const x=(start+end)/2,dir=Math.sign(y2-y1),d=Math.min(6,(end-start)/2)
   const seg='M'+start+' '+y1+'H'+(x-d)+' Q'+x+' '+y1+' '+x+' '+(y1+dir*d)+' V'+(y2-dir*d)+' Q'+x+' '+y2+' '+(x+d)+' '+y2+' H'+end
   path.setAttribute('d',seg)
   path.classList.toggle('crucial',critical)
   path.classList.toggle('lit',hot!==null&&related.has(a.id)&&related.has(b.id))
  }
  rows.forEach((t,k)=>{
   const b=solution.byId.get(t.id)
   b.after.forEach(id=>{
    const a=solution.byId.get(id)
    line(a,b,k,a.end===b.day&&!a.buffer&&!b.buffer)
   })
  })
  for(const [key,path] of paths)if(!used.has(key)){path.remove();paths.delete(key)}
 }
 function size(){
  const width=scroll.clientWidth-rail.offsetWidth
  const horizon=Math.max(12,baseline.finish+2)
  unit=Math.max(40,width/horizon)
  cols=0
 }
 function ruler(){
  const n=Math.max(12,baseline.finish+2,calc.finish+2)
  if(n===cols)return
  cols=n
  assign(grid,'--daysWidth',cols*unit+'px')
  assign(grid,'--daySize',unit+'px')
  q('.dates').innerHTML=Array.from({length:cols},(_,i)=>`<span title="${date(i)}">${labelDate(dateAt(base,i),{weekday:'short'})}<b>${new Date(dateAt(base,i)).getUTCDate()}</b></span>`).join('')
 }
 let related=new Set()
 function paint(){
  ruler()
  const current=preview?baseline:calc
  related=hot==null?new Set():downstream(current,hot,new Set([hot]))
  panel.classList.toggle('criticalOn',!!state.critical)
  panel.classList.toggle('comparing',preview)
  nodes.forEach(({row,id,bar,small,ghost})=>{
   const t=current.byId.get(id),old=baseline.byId.get(id)
   row.classList.toggle('crucial',!t.buffer)
   row.classList.toggle('chosen',id===active)
   row.classList.toggle('distant',hot!==null&&!related.has(id))
   row.classList.toggle('moving',drag?.id===id)
   row.classList.toggle('changed',old.day!==t.day||old.span!==t.span)
   for(const [node,v] of [[bar,t],[ghost,old]]){
    node.style.transform='translateX('+(v.day*unit+4)+'px)'
    node.style.width=(v.span*unit-8)+'px'
   }
   const title=lookup.get(id).title,interval=date(t.day)+' – '+date(t.end-1)
   const summary=title+', '+interval+', '+days(t.span)+(t.buffer?', '+days(t.buffer)+' of buffer':', critical path')
   bar.setAttribute('aria-label',summary)
   bar.title=summary
   $('span',bar).textContent=t.span+'d'
   if(small.getAttribute('aria-label')!=='Adjust '+summary)small.innerHTML='<b>'+interval+'</b><span>'+days(t.span)+(t.buffer?' · '+days(t.buffer)+' spare':' · Critical')+'</span>'
   small.setAttribute('aria-label','Adjust '+summary)
  })
  connect(current)
  q('.planTitle strong').textContent=current.finish?date(current.finish-1):'No tasks'
  const diff=calc.finish-baseline.finish
  const changed=plan.filter((t,i)=>JSON.stringify(t)!==JSON.stringify(original[i]))
  const shifted=plan.filter(t=>byId(t.id).day!==baseline.byId.get(t.id).day&&!changed.includes(t))
  state.draft=changed.length?clone(plan):null
  const action=diff>0?days(diff)+' later':diff<0?days(-diff)+' earlier':'Finish unchanged'
  const message=q('.planMessage [role=status]')
  if(preview)message.textContent='Original dates · Select Preview to return'
  else if(changed.length)message.innerHTML='<strong>'+action+'</strong> · '+shifted.length+' dependent task'+(shifted.length===1?'':'s')+' shifted'+(diff?' · Was '+date(baseline.finish-1):'')
  else message.textContent=state.critical?'Highlighted tasks have no buffer. Delaying one delays the finish.':
   demo&&!tasks[0].plan?'Mobile layout has one day of buffer. Try moving it three days later.':scroll.clientWidth<550?'Tap dates to adjust the schedule or a task name to edit its details.':'Drag to preview changes. Select a task name to edit its details.'
  q('.planButtons').classList.toggle('idle',!changed.length)
  q('.planMessage').classList.toggle('pending',!!changed.length)
  q('.comparePlan').textContent=preview?'Preview':'Original'
  q('.comparePlan').setAttribute('aria-pressed',String(preview))
  q('.comparePlan').disabled=q('.discardPlan').disabled=!changed.length
  q('.applyPlan').disabled=preview||!changed.length
  q('.planFoot').textContent=rows.length<tasks.length?'Showing '+rows.length+' of '+tasks.length+' tasks. The schedule still includes hidden tasks.':'Calendar days include weekends. A task starts after all its predecessors finish.'
  if(active){
   const a=current.byId.get(active),a0=baseline.byId.get(active)
   const hint=q('.planHint')
   if(hint)hint.textContent=date(a.day)+' – '+date(a.end-1)+' · '+days(a.span)+' · '+(a.buffer?days(a.buffer)+' of buffer':'Critical path')+(a.buffer<a0.buffer?' · '+days(a0.buffer-a.buffer)+' of buffer used':'')
   for(const btn of $$('[data-adjust]',adjust)){
    const k=btn.dataset.adjust
    btn.disabled=preview||(k==='earlier'&&a.day<=Math.max(0,...a.after.map(i=>current.byId.get(i).end)))||(k==='shorter'&&a.span===1)
   }
   for(const box of $$('input',adjust))box.disabled=preview
  }
 }
 function settings(){
  if(!active){adjust.innerHTML='<div class="empty">No matching tasks</div>';return}
  const t=byId(active),task=lookup.get(active)
  const children=downstream(calc,active)
  const controls=(label,left,right)=>`<div class="adjustGroup"><button data-adjust="${left}" aria-label="${left} ${html(task.title)}">−</button><span>${label}</span><button data-adjust="${right}" aria-label="${right} ${html(task.title)}">+</button></div>`
  adjust.innerHTML=`<div class="line"><div class="planSelection"><strong>${html(task.title)}</strong><div class="planHint minor"></div></div>
  <div class="row">${controls('Start','earlier','later')}${controls('Length','shorter','longer')}</div></div>
  <details class="requires"><summary>Depends on · <span>${t.after.map(id=>html(lookup.get(id).title)).join(', ')||'None'}</span></summary>
   ${tasks.filter(v=>v.id!==active).map(v=>`<label class="tick"><input type="checkbox" value="${v.id}" ${t.after.includes(v.id)?'checked':''} ${children.has(v.id)?'data-cycle':''}>${html(v.title)}${children.has(v.id)?' (would create a loop)':''}</label>`).join('')}
   <div class="minor" role="status"></div></details>`
 }
 function focus(id){
  if(active===id)return
  active=state.active=id;settings();paint()
 }
 function change(id,edge,amount,source=calc,sourcePlan=plan){
  const t=source.byId.get(id),floor=Math.max(0,...t.after.map(i=>source.byId.get(i).end))
  const next=clone(sourcePlan),v=next.find(r=>r.id===id)
  if(edge==='right')v.span=clamp(t.span+amount,1,120)
  else{
   const start=clamp(t.day+amount,edge==='left'?Math.max(floor,t.end-120):floor,edge==='left'?t.end-1:Math.max(365,t.day))
   if(start!==t.day)v.start=start
   if(edge==='left')v.span=t.end-start
  }
  plan=next;calc=solve(plan);paint()
 }
 function reset(){
  preview=false;plan=clone(original);calc=solve(plan);settings();paint()
 }
 q('.criticalCheck').onchange=e=>{state.critical=e.target.checked;paint()}
 q('.comparePlan').onclick=()=>{preview=!preview;paint()}
 q('.discardPlan').onclick=reset
 q('.applyPlan').onclick=()=>{
  commit(plan)
  original=clone(plan);baseline=solve(original);size();reset()
  notify(demo?'Applied to this example':'Schedule saved on this device')
 }
 function startAgain(){
  for(const t of tasks)delete t.plan
  original=initialPlan(tasks,demo);baseline=solve(original);active=state.active=tasks[0].id
  size();reset();scroll.scrollLeft=0
 }
 if(demo){
  q('.trySlip').onclick=()=>{
   startAgain();focus(109);change(109,'move',3)
   scroll.scrollLeft=0
  }
  q('.planHead .row').insertAdjacentHTML('beforeend','<button class="icon restartPlan" title="Reset dates" aria-label="Reset dates">'+icon('reset')+'</button>')
  q('.restartPlan').onclick=startAgain
 }
 adjust.onchange=e=>{
  const box=e.target,id=+box.value,item=plan.find(t=>t.id===active),old=item.after
  item.after=box.checked?[...old,id]:old.filter(k=>k!==id)
  try{calc=solve(plan)}
  catch(err){item.after=old;box.checked=false;q('.requires [role=status]').textContent=err.message;return}
  q('.requires [role=status]').textContent=''
  q('.requires summary span').textContent=item.after.map(id=>lookup.get(id).title).join(', ')||'None'
  paint()
 }
 adjust.onclick=e=>{
  const cmd=e.target.closest('[data-adjust]')?.dataset.adjust
  if(cmd)change(active,['earlier','later'].includes(cmd)?'move':'right',['earlier','shorter'].includes(cmd)?-1:1)
 }
 function reveal(id){
  const item=nodes.find(node=>node.id===id)
  const b=item.bar.getBoundingClientRect(),area=scroll.getBoundingClientRect()
  if(b.right>area.right)scroll.scrollLeft+=b.right-area.right+12
  else if(b.left<area.left+rail.offsetWidth)scroll.scrollLeft+=b.left-area.left-rail.offsetWidth-12
 }
 function cancelDrag(restore){
  if(!drag)return
  const d=drag
  drag=null
  cancelAnimationFrame(raf)
  if(restore){plan=d.plan;calc=d.calc}
  if(d.bar.hasPointerCapture(d.pid))d.bar.releasePointerCapture(d.pid)
  panel.classList.remove('dragging')
  paint()
 }
 function move(){
  if(!drag)return
  const d=drag,box=scroll.getBoundingClientRect()
  const dx=d.x-d.origin+scroll.scrollLeft-d.left
  const jump=Math.round(dx/unit)
  if(jump!==d.jump){
   d.jump=jump;change(d.id,d.edge,jump,d.calc,d.plan)
  }
  const dir=d.x>box.right-24?1:d.x<box.left+rail.offsetWidth+24?-1:0
  if(dir&&d.moved){
   const before=scroll.scrollLeft
   scroll.scrollLeft+=dir*5
   if(before!==scroll.scrollLeft)raf=requestAnimationFrame(move)
  }
 }
 for(const {row,id,bar,small} of nodes){
  $('.taskLink',row).onclick=()=>focus(id)
  row.onpointerenter=e=>{if(!drag&&e.pointerType==='mouse'){hot=id;paint()}}
  row.onpointerleave=()=>{if(!drag){hot=null;paint()}}
  small.onclick=()=>{focus(id);adjust.scrollIntoView({block:'nearest'})}
  bar.onfocus=()=>{focus(id);if(!drag)reveal(id)}
  bar.onclick=()=>focus(id)
  bar.onpointerdown=e=>{
   if(e.button!==0||preview||drag)return
   focus(id)
   drag={bar,pid:e.pointerId,id,edge:e.target.dataset.edge||'move',origin:e.clientX,x:e.clientX,left:scroll.scrollLeft,calc,plan,jump:0}
   hot=id;bar.setPointerCapture(e.pointerId)
  }
  bar.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.pid)return
   drag.x=e.clientX
   if(!drag.moved&&Math.abs(drag.x-drag.origin)>3){
    drag.moved=true;panel.classList.add('dragging')
   }
   if(drag.moved){cancelAnimationFrame(raf);move()}
  }
  bar.onpointerup=e=>{
   if(drag?.pid!==e.pointerId)return
   if(drag.moved){drag.x=e.clientX;cancelAnimationFrame(raf);move()}
   hot=null;cancelDrag(false)
  }
  bar.onlostpointercapture=bar.onpointercancel=e=>{
   if(drag?.pid===e.pointerId){hot=null;cancelDrag(true)}
  }
  bar.onkeydown=e=>{
   if(preview||!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault();focus(id)
   change(id,e.shiftKey?'right':'move',e.key==='ArrowRight'?1:-1)
   reveal(id)
  }
 }
 function escape(e){
  if(e.key!=='Escape'||(!drag&&!state.draft)||el.closest('.summit')?.classList.contains('editing')||document.querySelector('.pickTrigger[aria-expanded=true]'))return
  e.preventDefault()
  if(drag){hot=null;cancelDrag(true)}else reset()
 }
 document.addEventListener('keydown',escape,true)
 size();settings();paint()
 // Measure the grid independently of its scrollport. The stable inline
 // gutter gives the local scrollbar thickness, including zero for overlays.
 let availableWidth=scroll.clientWidth
 const observer=new ResizeObserver(()=>{
  const width=scroll.clientWidth
  if(!drag&&availableWidth!==width){availableWidth=width;size();paint()}
  const gutter=scroll.offsetWidth-width
  const height=grid.getBoundingClientRect().height
  assign(scroll,'--viewportHeight',(height+gutter)+'px')
 })
 observer.observe(grid)
 observer.observe(scroll)
 return ()=>{observer.disconnect();cancelAnimationFrame(raf);document.removeEventListener('keydown',escape,true)}
}
