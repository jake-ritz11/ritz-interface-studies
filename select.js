import {bindTrigger,showMenu,dismissMenu} from './menu.js'
import {html,icon,clamp} from './ui.js'
import {avatar,statusIcon,projects,priorities} from './summit.js'

let sequence=0
function mark(kind,value){
 if(!value)return ''
 if(kind==='owner')return avatar(value).replace(/ title="[^"]+"/,'')
 if(kind==='status')return statusIcon(value)
 if(kind==='p')return '<i class="tagColor c'+projects.indexOf(value)+'"></i>'
 if(kind==='priority')return '<i class="levels level'+priorities.indexOf(value)+'"><i></i><i></i><i></i></i>'
 return ''
}

// The original form control owns the value. The popup only owns a cursor.
class RitzSelect extends HTMLElement{
 connectedCallback(){
  if(this.trigger)return
  const select=this.querySelector('select')
  this.select=select
  this.kind=select.dataset.filter||select.name
  const label=this.closest('label')
  const name=select.getAttribute('aria-label')||label?.firstChild.textContent.trim()
  const id='picker-'+(++sequence)
  this.inline=this.hasAttribute('data-inline')
  this.insertAdjacentHTML('beforeend',
   '<button type="button" class="pickTrigger" role="combobox" aria-label="'+html(name)+'" id="'+id+'" aria-controls="'+id+'-list" aria-expanded="false" aria-haspopup="listbox"></button>'+
   '<span role="listbox" class="pickMenu menuSurface" id="'+id+'-list" aria-label="'+html(name)+'"></span>')
  const trigger=this.trigger=this.querySelector('button'),menu=this.menu=this.querySelector('.pickMenu')
  menu.inert=true
  if(this.inline)this.auxiliary=this.closest('.lab').querySelector('.corners')
  else menu.popover='manual'
  const scroll=this.scrollArea=document.createElement('span')
  scroll.className='pickScroll'
  menu.append(scroll)
  if(label)label.htmlFor=id
  select.hidden=true
  this.querySelector(':scope > svg').remove()
  this.options=Array.from(select.options)
  this.options.forEach((opt,i)=>{
   const all={status:'All statuses',priority:'All priorities',owner:'All assignees'}
   const text=opt.value?opt.text:all[this.kind]
   scroll.insertAdjacentHTML('beforeend','<span class="pickOption" role="option" id="'+id+'-'+i+'">'+this.item(opt,text)+icon('check',16)+'</span>')
  })
  this.rows=Array.from(scroll.children)
  this.sync()
  select.addEventListener('change',()=>this.sync())
  bindTrigger(trigger,()=>this.opened?this.close():this.open())
  trigger.onkeydown=e=>{
   if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey&&!['ArrowDown','ArrowUp'].includes(e.key))return
   if(e.key==='Tab'){
    if(this.opened)this.keyboard?this.commit(this.index):this.close()
    return
   }
   if(this.handle(e.key)){
    e.preventDefault()
    e.stopPropagation()
   }
  }
  menu.onmousedown=e=>e.preventDefault()
  menu.onpointermove=e=>{
   if(e.pointerType==='touch')return
   const i=this.rows.indexOf(e.target.closest('[role=option]'))
   if(i>=0&&i!==this.index)this.highlight(i,false)
  }
  menu.onclick=e=>{
   e.preventDefault()
   const i=this.rows.indexOf(e.target.closest('[role=option]'))
   if(i>=0)this.commit(i)
  }
 }
 disconnectedCallback(){this.close()}
 item(opt,text=opt.text){
  const symbol=mark(this.kind,opt.value)
  return (symbol?'<span aria-hidden="true" class="pickMark">'+symbol+'</span>':'')+'<span class="pickText">'+html(text)+'</span>'
 }
 sync(){
  const i=this.select.selectedIndex
  const arrow=this.trigger.querySelector('svg')
  if(!arrow)this.trigger.innerHTML=icon('down',16)
  else while(this.trigger.firstChild!==arrow)this.trigger.firstChild.remove()
  this.trigger.insertAdjacentHTML('afterbegin',this.item(this.options[i]))
  this.rows.forEach((row,k)=>row.setAttribute('aria-selected',String(i===k)))
 }
 open(){
  if(this.opened)return
  this.opened=true
  this.query=''
  this.trigger.setAttribute('aria-expanded','true')
  if(this.inline)this.fitExample()
  else{
   if(!this.menu.matches(':popover-open')){
    this.menu.style.left='0px'
    this.menu.showPopover()
   }
   this.position()
  }
  this.highlight(this.select.selectedIndex,false)
  showMenu(this.menu)
  const events=this.events=new AbortController()
  const outside=e=>{
   if(!this.contains(e.target)&&!this.auxiliary?.contains(e.target))this.close()
  }
  const opts={capture:true,signal:events.signal}
  document.addEventListener('pointerdown',outside,opts)
  document.addEventListener('focusin',outside,opts)
  if(this.inline){
   const fit=()=>this.fitExample()
   window.addEventListener('resize',fit,opts)
   window.addEventListener('scroll',fit,{signal:events.signal})
   this.auxiliary.addEventListener('click',fit,{signal:events.signal})
   return
  }
  this.visibility=new IntersectionObserver(([entry])=>{
   if(!events.signal.aborted&&!entry.isIntersecting)this.close()
  })
  this.visibility.observe(this.trigger)
  const update=e=>{
   if(e.target===this.scrollArea||events.signal.aborted)return
   if(!this.frame)this.frame=requestAnimationFrame(()=>{
    this.frame=0
    if(!this.trigger.getClientRects().length)this.close()
    else this.position()
   })
  }
  window.addEventListener('scroll',update,opts)
  window.addEventListener('resize',update,opts)
  window.visualViewport?.addEventListener('resize',update,opts)
  window.visualViewport?.addEventListener('scroll',update,opts)
  this.observer=new ResizeObserver(update)
  this.observer.observe(this.trigger)
 }
 fitExample(){
  // The study pins the direction. Keep all choices reachable even
  // when the chosen corner is close to the viewport edge.
  const r=this.trigger.getBoundingClientRect()
  const space=this.closest('.fromBottom')?r.top:innerHeight-r.bottom
  this.scrollArea.style.maxHeight=Math.max(54,Math.floor(space-16))+'px'
  if(this.opened&&this.keyboard)this.reveal()
 }
 position(){
  const rect=this.getBoundingClientRect(),menu=this.menu,v=window.visualViewport
  // The document reserves a gutter on both edges. Measure the actual
  // fixed-position origin so overlay scrollbars and classic gutters agree.
  const origin=menu.getBoundingClientRect().left-(parseFloat(menu.style.left)||0)
  const top=v?.offsetTop||0,left=(v?.offsetLeft||0)+origin
  const width=Math.min(v?.width||innerWidth,document.documentElement.getBoundingClientRect().width),height=v?.height||innerHeight
  const above=rect.top-top-16,below=top+height-rect.bottom-16
  const w=Math.min(width-20,Math.max(186,rect.width))
  menu.style.width=w+'px'
  const full=this.scrollArea.scrollHeight+2
  const up=below<full&&above>below
  const h=Math.max(0,Math.min(full,up?above:below))
  const right=rect.left+w>left+width-10
  menu.style.setProperty('--originY',up?'100%':'0%')
  menu.style.setProperty('--originX',right?'100%':'0%')
  menu.style.maxHeight=h+'px'
  menu.style.left=(clamp(right?rect.right-w:rect.left,left+10,left+width-w-10)-origin)+'px'
  menu.style.top=Math.round(up?rect.top-h-6:rect.bottom+6)+'px'
  if(this.keyboard)this.reveal()
 }
 reveal(){
  const row=this.rows[this.index],menu=this.scrollArea
  if(row.offsetTop<menu.scrollTop+5)menu.scrollTop=row.offsetTop-5
  else if(row.offsetTop+row.offsetHeight>menu.scrollTop+menu.clientHeight-5)
   menu.scrollTop=row.offsetTop+row.offsetHeight-menu.clientHeight+5
 }
 highlight(i,keyboard){
  this.keyboard=keyboard
  this.index=i
  this.rows.forEach((row,k)=>row.toggleAttribute('data-active',i===k))
  this.trigger.setAttribute('aria-activedescendant',this.rows[i].id)
  this.reveal()
 }
 close(){
  if(!this.opened)return
  this.opened=false
  this.events.abort()
  this.observer?.disconnect()
  this.visibility?.disconnect()
  cancelAnimationFrame(this.frame)
  this.frame=0
  this.trigger.setAttribute('aria-expanded','false')
  this.trigger.removeAttribute('aria-activedescendant')
  dismissMenu(this.menu)
 }
 commit(i){
  const changed=i!==this.select.selectedIndex
  this.select.selectedIndex=i
  this.close()
  this.trigger.focus({preventScroll:true})
  if(changed){
   this.select.dispatchEvent(new Event('input',{bubbles:true}))
   this.select.dispatchEvent(new Event('change',{bubbles:true}))
  }
 }
 handle(key){
  const last=this.rows.length-1
  if(key==='Escape'){
   if(!this.opened)return false
   this.close()
  }else if(key==='Enter'||key===' '){
   if(this.opened)this.commit(this.index)
   else this.open()
  }else if(key==='ArrowDown'||key==='ArrowUp'){
   if(!this.opened)this.open()
   else this.highlight(clamp(this.index+(key==='ArrowDown'?1:-1),0,last),true)
  }else if(['Home','End','PageDown','PageUp'].includes(key)){
   this.open()
   this.highlight(key==='Home'||key==='PageUp'?0:last,true)
  }else if(key.length===1){
   this.open()
   const now=performance.now(),letter=key.toLowerCase()
   if(now-this.time>650||this.query===letter)this.query=''
   this.time=now
   this.query+=letter
   const start=this.index+(this.query.length===1?1:0)
   for(let k=0;k<=last;k++){
    const i=(start+k)%this.rows.length
    if(this.rows[i].querySelector('.pickText').textContent.toLowerCase().startsWith(this.query)){
     this.highlight(i,true)
     break
    }
   }
  }else return false
  return true
 }
}
// Older engines retain a usable form field.
if('showPopover' in HTMLElement.prototype)customElements.define('ritz-select',RitzSelect)
