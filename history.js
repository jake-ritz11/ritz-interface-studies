import {$,$$,html,icon,clamp} from './ui.js'
import {snapshots,labelDate,lastFriday} from './project-data.js'
import {seed,projects,statuses,statusIcon} from './summit.js'

const stamp=f=>f.imported?'Prior edits':labelDate(f.time,f.live?{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'UTC'}:{weekday:'short',month:'short',day:'numeric'})+(f.live?' UTC':'')
const count=(n,noun)=>n+' '+noun+(n===1?'':'s')
export function historyStudy(el){
 const frames=snapshots(seed(),seed(),0,lastFriday(),[],statuses)
 return historyPanel(el,projects[0],frames.slice(5),true)
}
export function historyPanel(el,title,frames,demo=false){
 const last=frames.length-1,initial=new Set(frames[0].rows.map(t=>t.id))
 const ids=[...new Set(frames.flatMap(f=>f.rows.map(t=>t.id)))]
 const colors=['#97989e','var(--accent)','#8972d9','#28a17c']
 let step=demo?0:last,position=step,animation=null,locked=false,pinned=null,hover=null,points=[],chartWidth=0
 el.innerHTML=`<section class="historyBox">
 <div class="historyHead line"><h3>${title}</h3><label class="tick"><input type="checkbox"> Freeze original scope</label></div>
 <div class="historyGrid"><div class="chartSide">
 <div class="line score"><div class="row"><strong></strong><span class="minor"></span></div><span class="meta"></span></div>
 <div class="row traceKey"><span>Completed</span><span>Total tasks</span></div>
 <div class="historyPlot"><svg aria-hidden="true"></svg></div>
 <div class="transport"><button class="primary replay"></button><input aria-label="Project history" type="range" min="0" max="${last}" step="any" value="${step}"></div>
 <div class="historyNote" role="status"></div>
 </div><div class="activitySide">
 <div class="line"><h3>Tasks by status</h3><span class="eyebrow">Task ID</span></div>
 <div class="dotBoard">${statuses.map((s,i)=>`<div class="dotLane"><span>${statusIcon(s)} ${s} <b></b></span></div>`).join('')}
 ${ids.map(id=>`<button class="taskDot" data-dot="${id}">${id}</button>`).join('')}</div>
 <div class="taskReadout"></div>
 </div></div>
 <details class="historyTable"><summary>View data table</summary><table><thead><tr><th>Snapshot</th><th>Done</th><th>Total</th><th>Progress</th></tr></thead><tbody></tbody></table></details>
 </section>`
 const get=s=>$(s,el),play=get('.replay'),input=get('input[type=range]'),plot=get('.historyPlot'),svg=get('.historyPlot svg'),board=get('.dotBoard')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const duration=demo?2050:Math.max(300,Math.min(1300,10000/last))
 // Reserve enough room for each lane before playback, even when a task wraps.
 const capacities=statuses.map(status=>Math.max(...frames.map(f=>f.rows.filter(t=>t.status===status).length)))
 const lanes=$$('.dotLane',el),dots=$$('.taskDot',el)
 // The study starts with the two groups that explain the percentage.
 // The task explorer and table still use the same live snapshot as Workspace.
 if(demo){
  get('.historyBox').classList.add('weekLesson')
  const head=get('.historyHead'),left=get('.chartSide'),right=get('.activitySide')
  const check=get('.tick'),score=get('.score'),key=get('.traceKey')
  const day=get('.score .meta'),controls=get('.transport'),note=get('.historyNote')
  check.lastChild.textContent=' Count only Monday’s '+initial.size+' tasks'
  head.replaceChildren(controls,day)
  left.insertAdjacentHTML('afterend','<div class="weekPlot"><h3>Tasks finished vs. total tasks</h3></div>')
  const chart=get('.weekPlot')
  chart.append(key,plot)
  const tally=document.createElement('div')
  tally.className='tally'
  tally.innerHTML=['Monday’s list','Added since Monday'].map((name,i)=>`<div class="tallyGroup"><div class="line"><span>${name}</span><b></b></div>
   <div class="weekCells" aria-hidden="true">${ids.filter(id=>initial.has(id)===(i===0)).map(id=>`<i class="weekCell" data-cell="${id}">${icon('check',16)}</i>`).join('')}</div></div>`).join('')
  left.replaceChildren(score,note,tally,check)
  get('.historyTable').insertAdjacentHTML('beforebegin','<details class="historyTable breakdown"><summary>See individual tasks by status</summary></details>')
  get('.breakdown').append(right)
  get('.historyTable:not(.breakdown) summary').textContent='View daily totals'
  get('.breakdown').ontoggle=()=>{if(get('.breakdown').open)layout()}
 }
 function tallyWeek(f){
  const rows=new Map(frames[step].rows.map(t=>[t.id,t]))
  const added=rows.size-initial.size
  const labels=$$('.tallyGroup b',el)
  labels[0].textContent=f.done+' of '+initial.size+' done'
  labels[1].textContent=added?(locked?added+' excluded':added+' open'):'None yet'
  for(const cell of $$('.weekCell',el)){
   const id=+cell.dataset.cell,t=rows.get(id)
   cell.title=t?t.title+' · '+t.status:''
   cell.classList.toggle('done',t?.status==='Done')
   cell.classList.toggle('newTask',!initial.has(id)&&!!t)
   cell.classList.toggle('excluded',locked&&!initial.has(id))
  }
 }
 function compute(){
  points=frames.map(f=>{
   const rows=f.rows.filter(t=>!locked||initial.has(t.id))
   const total=locked?initial.size:rows.length,done=rows.filter(t=>t.status==='Done').length
   return {...f,rows,total,done,percent:total?Math.round(100*done/total)+'%':'—'}
  })
  get('tbody').innerHTML=points.map(f=>`<tr><td>${stamp(f)}</td><td>${f.done}</td><td>${f.total}</td><td>${f.percent}</td></tr>`).join('')
 }
 function graph(){
  const w=chartWidth=plot.clientWidth
  if(!w)return
  const max=Math.max(4,Math.ceil(Math.max(...frames.map(f=>f.rows.length))/4)*4)
  const x=i=>28+i*(w-56)/last,y=n=>172-152*n/max
  svg.setAttribute('viewBox','0 0 '+w+' 207')
  const lines=Array.from({length:5},(_,i)=>{
   const n=max*i/4
   return `<line x1="28" x2="${w-28}" y1="${y(n)}" y2="${y(n)}" stroke="var(--line)"/><text x="18" y="${y(n)+4}" text-anchor="end">${n}</text>`
  }).join('')
  const every=Math.max(1,Math.ceil(last*56/(w-56)))
  const labels=points.map((f,i)=>{
   if(i!==last&&(i%every||last-i<every*.65))return ''
   return `<text x="${x(i)}" y="198" text-anchor="middle">${f.imported?'Edits':labelDate(f.time,demo?{weekday:'short'}:undefined)}</text>`
  }).join('')
  const curves=['total','done'].map((key,k)=>{
   const color=k?'var(--completion,var(--accent))':'var(--ink)'
   const path=points.map((p,i)=>(i?'L':'M')+x(i)+' '+y(p[key])).join(' ')
   return `<path d="${path}" stroke="${color}" stroke-width="${k?3:2}" stroke-linejoin="round" fill="none" ${k?'':'stroke-dasharray="5 5"'}/>
   <circle class="trackPoint" cy="0" cx="0" r="5.5" fill="${color}" stroke="var(--paper)" stroke-width="2"/>`
  }).join('')
  svg.innerHTML=lines+labels+`<g class="histCursor"><path d="M0 8V174" stroke="var(--sub)" stroke-opacity=".6"/></g>`+curves
  const cursor=get('.histCursor'),markers=$$('.trackPoint',el)
  // Follow the same two line segments that are drawn, including their corners.
  graph.move=()=>{
   const at=reduced.matches?Math.round(position):position
   const left=Math.floor(at),right=Math.min(left+1,last),part=at-left
   const px=x(at)
   cursor.style.transform='translateX('+px+'px)'
   markers.forEach((marker,i)=>{
    const key=i?'done':'total',a=points[left][key],b=points[right][key]
    marker.style.transform='translate('+px+'px,'+y(a+(b-a)*part)+'px)'
   })
  }
  graph.move()
 }
 let layoutWidth=0
 function layout(){
  const width=board.clientWidth
  if(!width){layoutWidth=0;return}
  const reposition=layoutWidth!==width
  if(reposition)board.classList.add('positioning')
  layoutWidth=width
  const frame=points[step],wide=board.clientWidth>335,rail=wide?120:108
  const per=Math.max(1,Math.floor((board.clientWidth-rail)/36))
  const places=new Map()
  let top=0
  statuses.forEach((status,i)=>{
   const lane=lanes[i],items=frame.rows.filter(t=>t.status===status)
   const lines=Math.max(1,Math.ceil(capacities[i]/per)),height=lines*34+12
   lane.style.height=height+'px'
   $('b',lane).textContent=items.length
   items.forEach((t,j)=>places.set(t.id,{t,x:rail+36*(j%per),y:top+8+34*Math.floor(j/per),i}))
   top+=height
  })
  for(const dot of dots){
   const pos=places.get(+dot.dataset.dot)
   const entering=pos&&dot.classList.contains('absent')
   dot.classList.toggle('entering',!!entering)
   dot.inert=!pos
   dot.classList.toggle('absent',!pos)
   if(!pos)continue
   dot.style.setProperty('--tint',colors[pos.i])
   dot.style.transform='translate('+pos.x+'px,'+pos.y+'px)'
   dot.setAttribute('aria-label','SM-'+pos.t.id+' '+pos.t.title+', '+pos.t.status)
   dot.setAttribute('aria-pressed',String(pos.t.id===pinned))
  }
  // Settle hit targets immediately after expanding or resizing the board.
  if(reposition){
   void board.offsetHeight
   board.classList.remove('positioning')
  }
 }
 function readout(){
  const id=hover||pinned,box=get('.taskReadout')
  const task=points[step].rows.find(t=>t.id===id)
  if(!task){
   box.innerHTML='Select a task number to trace its history.'
   return
  }
  const changes=[]
  let previous
  points.slice(0,step+1).forEach((f,i)=>{
   const status=f.rows.find(t=>t.id===id)?.status
   if(status!==previous)changes.push((f.imported?'Prior edits':labelDate(f.time))+' · '+(status||'Removed'))
   previous=status
  })
  box.innerHTML='<strong>SM-'+id+' · '+html(task.title)+'</strong>'+changes.join(' → ')
 }
 function control(){
  const mode=animation!==null?'Pause':position===last?'Replay':demo&&position?'Resume':'Play'
  if(play.dataset.mode===mode)return
  play.dataset.mode=mode
  play.innerHTML=(mode==='Pause'?'<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path stroke="currentColor" stroke-width="3" d="M4 2v10M10 2v10"/></svg>':icon(mode==='Replay'?'reset':'play',14))+(demo&&mode==='Play'?'Play week':mode)
 }
 let previousTime=null
 function stop(){
  if(animation!==null)cancelAnimationFrame(animation)
  animation=null;previousTime=null;control()
 }
 function updateText(selector,value){
  const node=get(selector)
  if(node.textContent===value)return
  const initial=!node.textContent
  node.textContent=value
  if(!initial&&!reduced.matches){
   node.getAnimations().forEach(a=>a.cancel())
   node.animate([{opacity:.5},{opacity:1}],{duration:175,easing:'ease-out'})
  }
 }
 function show(i){
  const f=points[step=i],old=points[i-1]
  input.setAttribute('aria-valuetext',stamp(f)+' · '+f.percent+' complete')
  updateText('.score strong',f.percent)
  updateText('.score .minor',f.done+' of '+f.total+' complete')
  updateText(demo?'.historyHead .meta':'.score .meta',stamp(f))
  const added=f.total-(old?.total??f.total),delta=f.done-(old?.done??f.done)
  let note=old?[added>0?count(added,'task')+' added':added<0?count(-added,'task')+' removed':'',delta>0?delta+' more done':delta<0?-delta+' fewer done':''].filter(Boolean).join(' · '):'Starting scope · '+count(f.total,'task')
  if(f.live)note=(f.imported?'Earlier workspace edits':'Workspace edit')+(note?' · '+note:'')
  else if(locked)note='Original scope · '+count(frames[i].rows.length-f.rows.length,'later addition')+' excluded'
  else if(i===last&&demo)note='This week · 2 completed, 4 added. Progress fell by 8 percentage points.'
  if(demo){
   tallyWeek(f)
   note=(locked?[
    'Only the 8 tasks on Monday’s list count toward progress.',
    'One more original task is done. The new task is set aside.',
    'No original tasks changed. The three additions are set aside.',
    'All eight original tasks are done. The three additions are still open.',
    'All eight are done. Count the four new tasks too and progress drops to 67%.'
   ]:[
    'The team starts Monday with six tasks done and two left to finish.',
    'One task finished and one was added. Seven of nine are now done.',
    'Two tasks joined the list. The total grew to eleven, with seven still done.',
    'The last task from Monday’s list is done. Three newer tasks remain.',
    'Two more tasks are done, but four were added. That’s 8 of 12, or 67%.'
   ])[i]
  }
  updateText('.historyNote',(!demo&&!f.live?'Sample history · ':'')+(note||'No change in totals'))
  if(!f.rows.some(t=>t.id===pinned))pinned=null
  layout();readout()
 }
 // Only the playhead is continuous. Counts and task membership stay factual.
 function moveTo(value){
  position=clamp(value,0,last)
  const nearest=Math.round(position)
  input.value=reduced.matches?nearest:position
  if(!reduced.matches||nearest!==step)graph.move?.()
  if(nearest!==step)show(nearest)
 }
 function tick(now){
  const elapsed=previousTime===null?0:Math.min(250,now-previousTime)
  previousTime=now
  moveTo(position+elapsed/duration)
  if(position>=last)stop()
  else animation=requestAnimationFrame(tick)
 }
 function seek(value){
  stop();hover=null;moveTo(value);control()
 }
 play.onclick=()=>{
  if(animation!==null)return stop()
  if(position>=last)moveTo(0)
  animation=requestAnimationFrame(tick)
  control()
 }
 input.oninput=()=>seek(+input.value)
 input.onkeydown=e=>{
  const next={Home:0,End:last,ArrowLeft:step-1,ArrowDown:step-1,ArrowRight:step+1,ArrowUp:step+1,PageUp:step+5,PageDown:step-5}[e.key]
  if(next===undefined)return
  e.preventDefault();seek(next)
 }
 get('input[type=checkbox]').onchange=e=>{locked=e.target.checked;compute();graph();show(step)}
 function scrub(e){seek((e.clientX-plot.getBoundingClientRect().left-28)*last/(chartWidth-56))}
 plot.onpointerdown=e=>{if(e.button===0){plot.setPointerCapture(e.pointerId);scrub(e)}}
 plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))scrub(e)}
 for(const dot of dots){
  const id=+dot.dataset.dot
  dot.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=id;readout()}}
  dot.onpointerleave=()=>{hover=null;readout()}
  dot.onclick=()=>{stop();pinned=pinned===id?null:id;hover=null;layout();readout()}
 }
 compute();graph();show(step);control()
 const obs=new ResizeObserver(()=>{if(plot.clientWidth!==chartWidth)graph();layout()})
 obs.observe(plot);obs.observe(board)
 return ()=>{stop();obs.disconnect()}
}
