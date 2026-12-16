import {bindTrigger,showMenu,dismissMenu} from './menu.js'
import {$,$$,range,choices,wire,html,icon,btn,binder,notify,tabs,selectBox} from './ui.js'
import {toolset} from './gallery.js'
import {avatar,statusIcon,statuses} from './summit.js'
function example(k){
 if(k==='drawer')return `<button class="sub trigger" aria-expanded="false">${icon('panel',16)}<span>Open panel</span></button>
 <div class="sceneTask">${statusIcon('In progress')} Update launch copy</div>
 <div class="drawerBox" inert><b>Task details</b><span class="row">${avatar('Jake Ritz')}Jake Ritz</span><span class="row">${statusIcon('In progress')}In progress</span></div>`
 if(k==='tips')return `<div class="format">${toolset.map((t,i)=>`<button class="icon" aria-label="${['Bold','Italic','Underline','Align center','Link'][i]}" aria-pressed="false" data-style="${t}">${icon(t)}</button>`).join('')}</div><span class="exampleText">Alpine launch</span>`
 return `<button class="sub trigger" aria-expanded="false">Actions ${icon('down',14)}</button>${selectBox('<select name="status" aria-label="Status">'+tabs(statuses,'In progress')+'</select>',true)}<div class="popBox menuSurface" inert>${['Bookmark','Duplicate','Copy link'].map((x,i)=>`<button>${icon(['bookmark','copy','link'][i],15)}${x}</button>`).join('')}</div><output></output>`
}
const config={
 drawer:['Reverse the motion by pressing the same button again.','A always restarts from a fixed point. B changes direction from its current position.','Which one keeps up when you change your mind?'],
 tips:['Hover or focus the icons in sequence.','A waits on every icon. B waits on the first, then skips the delay for neighboring tools.','Which toolbar would you prefer when looking for an unfamiliar icon?'],
 pop:['Try the trigger on each edge of the panel.','A scales from the center. B grows from the corner nearest the trigger. In both versions the labels stay still.','Which menu feels connected to its trigger?']
}
export function compare(root,k){
 const [hint,why,question]=config[k]
 const pop=k==='pop',tips=k==='tips'
 root.innerHTML=`<div class="labbar">${pop?choices('Control',['Actions','Status'],'Actions','kind'):'<p class="minor">'+hint+'</p>'}${pop?choices('Trigger position',['Top left','Top right','Bottom left','Bottom right'],'Top left','corners'):range(tips?'First delay':'Duration',80,1000,tips?440:350,10,' ms')}</div>
 <div class="compare stage panels ${k}">${['A','B'].map((a,i)=>`<section class="mini ${i?'second':'first'}"><div class="eyebrow">Version ${a}</div><div class="miniCanvas">${example(k)}</div></section>`).join('')}</div>
 <div class="labbar question"><b>${question}</b>${choices('Select version',['A','B'],'','vote')}</div>
 <div class="answer" aria-live="polite" hidden></div>`
 const stage=$('.panels',root)
 const cleanups=[]
 if(pop){
 stage.dataset.kind='Actions'
 wire($('.kind',root),value=>{
  stage.dataset.kind=value
  $$('.mini',stage).forEach(pane=>{
   pane.classList.remove('on')
   $('.trigger',pane).setAttribute('aria-expanded','false')
   const box=$('.popBox',pane)
   if(!box.inert)dismissMenu(box)
   $('.selectBox',pane).close?.()
  })
 })
 wire($('.corners',root),v=>{
 stage.classList.toggle('fromBottom',v.startsWith('Bottom'))
 stage.classList.toggle('fromRight',v.endsWith('right'))
 })
 }else binder($('input',root),' ms',v=>stage.style.setProperty(tips?'--delay':'--speed',v+'ms'))
 $$('.mini',root).forEach((pane,index)=>{
 pane.setAttribute('aria-label','Version '+(index?'B':'A'))
 const get=s=>$(s,pane)
 if(tips){
 const text=get('.exampleText'),group=get('.format')
 let timer,warmTimer,current,warm=false
 function hide(button){
  if(current!==button)return
  clearTimeout(timer)
  current=null
  button.classList.remove('showTip')
  if(warm){
   clearTimeout(warmTimer)
   warmTimer=setTimeout(()=>{warm=false},320)
  }
 }
 function arm(button){
  if(current===button)return
  if(current)hide(current)
  current=button
  clearTimeout(warmTimer)
  const instant=index===1&&warm
  button.classList.toggle('instant',instant)
  const show=()=>{
   if(current!==button)return
   button.classList.add('showTip')
   warm=true
  }
  if(instant)show()
  else timer=setTimeout(show,+$('input',root).value)
 }
 $$('button',pane).forEach(b=>{
  b.onpointerenter=e=>{if(e.pointerType!=='touch')arm(b)}
  b.onpointerleave=e=>{if(e.pointerType!=='touch')hide(b)}
  b.onfocus=()=>arm(b)
  b.onblur=()=>hide(b)
  b.onkeydown=e=>{if(e.key==='Escape')hide(b)}
  b.onclick=()=>{arm(b);b.setAttribute('aria-pressed',text.classList.toggle(b.dataset.style))}
 })
 const outside=e=>{if(current&&!group.contains(e.target))hide(current)}
 document.addEventListener('pointerdown',outside)
 cleanups.push(()=>{clearTimeout(timer);clearTimeout(warmTimer);document.removeEventListener('pointerdown',outside)})
 return
 }
 const trigger=get('.trigger'),body=get(pop?'.popBox':'.drawerBox')
 function toggle(on){
 const before=pane.classList.contains('on')
 if(before===on)return
 pane.classList.toggle('on',on)
 pane.classList.toggle('closing',!on)
 trigger.setAttribute('aria-expanded',on)
 if(pop)on?showMenu(body):dismissMenu(body)
 else body.inert=!on
 if(!pop)get('.trigger span').textContent=on?'Close panel':'Open panel'
 }
 const toggleTrigger=()=>toggle(!pane.classList.contains('on'))
 if(pop)bindTrigger(trigger,toggleTrigger)
 else trigger.onclick=toggleTrigger
 pane.onkeydown=e=>{if(e.key==='Escape'){toggle(false);trigger.focus()}}
 if(pop){
 const actions=$$('button',body)
 const corners=$('.corners',root)
 const outside=e=>{
  if(!pane.classList.contains('on')||body.contains(e.target)||trigger.contains(e.target)||corners.contains(e.target))return
  toggle(false)
 }
 document.addEventListener('pointerdown',outside)
 document.addEventListener('focusin',outside)
 cleanups.push(()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('focusin',outside)})
 pane.onkeydown=e=>{
  if(stage.dataset.kind!=='Actions')return
  if(e.key==='Escape'){toggle(false);trigger.focus();return}
  if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
  e.preventDefault()
  toggle(true)
  const i=actions.indexOf(document.activeElement),count=actions.length
  const next=e.key==='Home'?0:e.key==='End'?count-1:e.key==='ArrowDown'?(i+1)%count:(i<1?count-1:i-1)
  actions[next].focus()
 }
 $$('button',body).forEach((b,i)=>b.onclick=async()=>{
 toggle(false);trigger.focus()
 const out=get('output')
 if(i===0){b.classList.toggle('marked');out.textContent=b.classList.contains('marked')?'Bookmark added':'Bookmark removed';b.innerHTML=icon('bookmark',15)+(b.classList.contains('marked')?'Unbookmark':'Bookmark')}
 if(i===1)out.textContent='Example copies · '+(pane.dataset.n=+(pane.dataset.n||0)+1)
 if(i===2){try{await navigator.clipboard.writeText(location.href);out.textContent='Study link copied'}catch{prompt('Copy study link',location.href)}}
 })
 }
 })
 wire($('.vote',root),v=>{
 const out=$('.answer',root);out.hidden=false
 out.innerHTML='<strong>You chose '+v+'.</strong> '+why
 })
 return ()=>cleanups.forEach(fn=>fn())
}
