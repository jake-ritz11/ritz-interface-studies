import {$,$$,icon,range,binder,choices,wire} from './ui.js'
import {avatar,statusIcon,taskTools,setPeopleReady} from './summit.js'

const examples=[
 ['Navigation prototype','Maya Lee','Done','High'],
 ['Update launch copy','Jake Ritz','In progress','Medium'],
 ['Release checklist','Noor Khan','In review','Low'],
 ['Polish pricing cards','Alex Chen','Backlog','High']
]
function taskPreview(rows=examples){
 return rows.map(([title,who,status])=>`<div class="loadTask">
 <span class="bone">${statusIcon(status)}</span><span class="bone">${title}</span><span class="bone">${avatar(who)}</span></div>`).join('')
}
export function loadingArt(){
 return `<div class="art loadArt"><div class="line"><strong>Alpine launch</strong><span class="meta">4 tasks</span></div>${taskPreview()}</div>`
}
export function loading(root){
 root.innerHTML=`<div class="labbar loadControls">
 ${range('Response time',100,6000,2600,100,' ms')}
 <label class="tick"><input type="checkbox"> Fail next request</label>
 <button class="primary runLoad">${icon('play',15)}Load tasks</button></div>
 <div class="stage loadCases" data-phase="preview">
 ${['Spinner','Pulse','Shimmer'].map(name=>`<section>
  <h3>${name}</h3>
  <div class="loadPanel ${name.toLowerCase()}"><div class="line"><strong>Alpine launch</strong><span class="meta"></span></div>
   <div class="loadRows" aria-hidden="true">${taskPreview()}</div>
   <div class="loadOverlay" aria-hidden="true"><span class="wheel"></span><span>Loading tasks…</span></div>
   <div class="loadError" hidden>${icon('reset',21)}Couldn’t load tasks</div>
  </div>
 </section>`).join('')}
 </div>
 <p class="minor loadMessage" role="status">All three examples use the same simulated request.</p>`
 const delay=$('[type=range]',root),fail=$('[type=checkbox]',root),run=$('.runLoad',root)
 const stage=$('.loadCases',root),message=$('.loadMessage',root)
 let timer
 binder(delay,' ms',()=>{})
 function phase(state){
  stage.toggleAttribute('data-reveal',state==='ready'&&stage.dataset.phase!=='pending')
  stage.dataset.phase=state
  stage.setAttribute('aria-busy',String(state==='pending'||state==='waiting'))
  for(const rows of $$('.loadRows',root))rows.setAttribute('aria-hidden',String(state!=='ready'&&state!=='pending'))
  for(const count of $$('.loadPanel .meta',root))count.textContent=state==='ready'||state==='pending'?'4 tasks':''
  for(const error of $$('.loadError',root))error.hidden=state!=='error'
 }
 run.onclick=()=>{
  clearTimeout(timer)
  const ms=+delay.value,failed=fail.checked
  fail.checked=false
  run.innerHTML=icon('reset',15)+'Restart'
  message.textContent='Requesting tasks…'
  const complete=()=>{
   phase(failed?'error':'ready')
   message.textContent=failed?'Request failed after '+ms+' ms. Retry to load the tasks.':'All three lists loaded in '+ms+' ms.'
   run.innerHTML=icon('reset',15)+(failed?'Retry':'Replay')
  }
  if(stage.dataset.phase==='ready'||stage.dataset.phase==='pending'){
   phase('pending')
   if(ms>150){
    timer=setTimeout(()=>{phase('waiting');timer=setTimeout(complete,ms-150)},150)
    return
   }
  }else phase('waiting')
  timer=setTimeout(complete,ms)
 }
 const stopSequence=arrivalSequence($('.arrival'))
 return ()=>{clearTimeout(timer);stopSequence()}
}

// Freeze the same simulated request at any milestone in either strategy.
function arrivalSequence(el){
 el.innerHTML=`<div class="line">
  ${choices('Loading strategy',['Progressive','All at once'],'Progressive','strategy')}
  <button class="sub runStages">${icon('play',14)}Play</button>
 </div>
 <div class="milestones" role="group" aria-label="Request stage">
  ${['Search & filters','Team directory','Task results'].map((part,i)=>`<button type="button" aria-pressed="${i===0}"><span>${['0 s','0.8 s','2.1 s'][i]}</span>${part}</button>`).join('')}
 </div>
 <div class="sContent arrivalFrame">
  <div class="arrivalContent">${taskTools()}<div class="arrivalRows"></div></div>
  <div class="awaitAll" hidden><span class="wheel"></span>Waiting for all data…</div>
 </div>
 <div class="stageInfo minor" role="status"></div>`
 const content=$('.arrivalContent',el),rows=$('.arrivalRows',el),info=$('.stageInfo',el)
 const search=$('input',content),steps=$$('.milestones button',el),play=$('.runStages',el)
 const filters=$$('select',el)
 let all=false,step=0,timer
 function list(){
  if(step<2)return
  const [status,priority,owner]=filters.map(field=>field.value)
  const q=search.value.toLowerCase().trim()
  const matches=examples.filter(([name,person,state,level])=>
   (!status||status===state)&&(!priority||priority===level)&&(!owner||owner===person)&&
   (name+' '+person).toLowerCase().includes(q))
  rows.innerHTML=matches.length?taskPreview(matches):'<div class="noRows">No matching tasks</div>'
  info.textContent=matches.length+' of 4 tasks shown. The count and rows are ready together.'
 }
 function show(i){
  step=i
  const wait=all&&i<2
  steps.forEach((btn,k)=>btn.setAttribute('aria-pressed',String(i===k)))
  content.inert=wait
  content.style.visibility=wait?'hidden':''
  $('.awaitAll',el).hidden=!wait
  setPeopleReady(content,i>0)
  rows.setAttribute('aria-busy',String(i<2))
  rows.setAttribute('aria-hidden',String(i<2))
  if(i===2)return list()
  rows.innerHTML=wait?'':taskPreview()
  info.textContent=wait?'The list and all its controls wait until 2.1 seconds.':
   i===0?'Try typing “launch” now. Assignee is waiting for names.':'Assignee is ready. Choose someone before the rows arrive.'
 }
 function stop(){
  clearTimeout(timer)
  play.innerHTML=icon('play',14)+(step===2?'Replay':'Play')
 }
 wire($('.strategy',el),v=>{all=v==='All at once';show(step)})
 steps.forEach((btn,i)=>btn.onclick=()=>{show(i);stop()})
 play.onclick=()=>{
  show(0);clearTimeout(timer)
  play.innerHTML=icon('reset',14)+'Restart'
  timer=setTimeout(()=>{show(1);timer=setTimeout(()=>{show(2);stop()},1300)},800)
 }
 search.oninput=list
 filters.forEach(field=>field.addEventListener('change',list))
 show(0)
 return ()=>clearTimeout(timer)
}
