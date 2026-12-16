import {$,$$,range,choices,wire,html,icon,btn,binder,clamp,selectBox,read,save} from './ui.js'
import {resizer,projectCard,appFrame,mountSummit} from './summit.js'
function box(inner){
 return `<div class="resizeBox"><div class="resizable">${inner}<div class="grip" aria-hidden="true"></div></div></div>`
}
const cardBreakpoints=[230,350,420,640]
function layoutIndex(w){return cardBreakpoints.filter(point=>w>=point).length}

// Let container queries resolve once. Move the real text from its previous
// screen position, without re-typesetting it or switching layout at the end.
function cardTransition(root){
 const frame=$('.resizable',root),host=$('.cardHost',root)
 const surface=document.createElement('div')
 surface.className='cardSurface'
 surface.setAttribute('aria-hidden','true')
 surface.innerHTML='<div class="cardPhoto"></div>'
 surface.append($('.grip',frame))
 frame.prepend(surface)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const parts='strong:not([data-measure]),.flowTitle,.faces,.projectStats>span,.progress'
 function geometry(){
  // The window can scroll between measurements (e.g. browser scroll anchoring).
  const bounds=frame.getBoundingClientRect()
  return new Map($$(parts,host).map(node=>{
   const {left,top,width,height}=node.getBoundingClientRect()
   return [node,{left:left-bounds.left-bounds.width/2,top:top-bounds.top-bounds.height/2,width,height}]
  }))
 }
 const photo=surface.firstElementChild
 const cropKeys=['banner','panorama','rail','portrait','side']
 let offset=null
 function surfaceBox(){
  const {width,height}=surface.getBoundingClientRect()
  const css=getComputedStyle(photo)
  const box={width,height,background:parseFloat(css.backgroundSize)||0}
  for(const name of cropKeys)box[name]=parseFloat(css.getPropertyValue('--'+name))
  return box
 }
 // One CSS clock fades out the original difference. While dragging, each
 // successive width changes the target directly without restarting the clock.
 function paint(box){
  const value=name=>{
   const unit=name==='side'?'':'px'
   const target=box[name]+unit
   return offset?.[name]?`calc(${target} + ${offset[name]}${unit} * var(--card-carry))`:target
  }
  surface.style.width=value('width')
  surface.style.height=value('height')
  for(const name of cropKeys)photo.style.setProperty('--'+name,value(name))
  photo.style.backgroundSize=value('background')+' auto'
 }
 let target
 function sync(zoom){
  const {width,height}=frame.getBoundingClientRect()
  const image=$('.landscape',host)?.getBoundingClientRect()
  const side=image&&image.width<width-1
  target={width,height,banner:image&&!side?image.height:0,panorama:image&&!side?image.width:0,
   rail:side?image.width:0,portrait:side?image.height:0,side:side?1:0,
   background:image?Math.max(image.width,image.height*3):0}
  surface.style.setProperty('--zoom',zoom)
  surface.dir=$('.project',host).dir
  paint(target)
 }
 function reset(node){
  node.style.removeProperty('transform')
  if(node.matches('.flowTitle')){
   node.style.removeProperty('width')
   node.style.removeProperty('height')
  }
 }
 function stop(){
  offset=null
  frame.classList.remove('switching','tracking')
  for(const node of $$(parts,host))reset(node)
 }
 function resize(from,to,change,jump){
  if(jump)return move(change)
  if(layoutIndex(from)!==layoutIndex(to))return move(change,true)
  if(frame.classList.contains('switching')&&!frame.classList.contains('tracking'))stop()
  change()
 }
 function move(change,tracking=false){
  if(reduced.matches){stop();change();return}
  const before=geometry(),start=surfaceBox()
  stop()
  const nodes=[...before.keys()]
  for(const node of nodes)node.style.transition='none'
  change()
  const after=geometry()
  offset={}
  for(const name in target)offset[name]=start[name]-target[name]
  if(tracking){
   offset.width=0
   if(!start.side&&!target.side)offset.panorama=0
   // A quick scrub may skip multiple widths between input events. Fit the
   // starting boxes inside the new edges before easing into their new rows.
   const half=target.width/2
   for(const box of before.values()){
    box.width=Math.min(box.width,target.width)
    box.left=clamp(box.left,-half,half-box.width)
   }
  }
  paint(target)
  const zoom=parseFloat(host.style.zoom)||1
  const faces=$('.faces',host)
  for(const [node,a] of before){
   const b=after.get(node)
   const x=(a.left-b.left)/zoom,y=(a.top-b.top)/zoom
   const bar=node.matches('.progress'),title=node.matches('.flowTitle')
   const scale=title?before.get(faces).height/after.get(faces).height:a.height/b.height
   if(title){
    node.style.width=a.width/(zoom*scale)+'px'
    node.style.height=a.height/(zoom*scale)+'px'
   }
   const sx=bar?a.width/b.width:scale
   node.style.transform='translate('+x+'px,'+y+'px) scale('+sx+','+scale+')'
  }
  frame.getBoundingClientRect()
  frame.classList.toggle('tracking',tracking)
  frame.classList.add('switching')
  for(const node of nodes){
   node.style.removeProperty('transition')
   reset(node)
  }
 }
 return {move,stop,sync,resize}
}

export function card(el){
 const sizes={Sidebar:202,Grid:310,Phone:360,List:504,Dashboard:720}
 el.innerHTML=`<div class="labbar">${choices('Container',Object.keys(sizes),'Grid')}<label class="tick"><input type="checkbox" id="guides">Show tracks</label></div>
 <div class="stage dotfield cardStage">${box('<div class="cardHost"></div>')}<span class="meta readout"></span></div>
 <div class="controlrow cardControls">${range('Container width',180,900,310,1,' px')}<label class="field"><span>Content</span>${selectBox('<select aria-label="Content"><option>Default title</option><option>Long translation</option><option>Unbroken string</option><option>Arabic · RTL</option></select>')}</label><label class="tick"><input id="art" type="checkbox" checked>Cover image</label></div>`
 const get=s=>$(s,el),input=get('[type=range]')
 let size,zoom
 function render(){
 const i=get('select').selectedIndex
 const title=['Alpine launch','Veröffentlichungsplanung für das nächste Quartal','productdesignsystemcomponentlibraryversion2026','إطلاق مشروع جبال الألب'][i]
 get('.cardHost').classList.toggle('extended',i!==0)
 get('.cardHost').innerHTML=projectCard(0,{title,rtl:i===3,noImage:!get('#art').checked,staticData:true})
 if(i!==0){
  // Measure line wrapping at the target width without moving the metadata.
  const heading=get('.cardHost strong'),text=document.createElement('span')
  heading.dataset.measure=title
  text.className='flowTitle'
  text.textContent=title
  heading.replaceChildren(text)
 }
 if(size!==undefined)describe(size,zoom)
 }
 function describe(w,scale){
 motion.sync(scale)
 zoom=scale;
 const layouts=['Compact stack','Stacked','Title row',get('#art').checked?'Two columns':'Single column','Inline details']
 size=w;get('.readout').textContent=w+' px · '+layouts[layoutIndex(w)]+(scale<1?' · '+Math.round(scale*100)+'% zoom':'')
 $$('.choices button',el).forEach(b=>{b.setAttribute('aria-pressed',w===sizes[b.dataset.val]);b.disabled=sizes[b.dataset.val]>+input.max})
 }
 render()
 const motion=cardTransition(el)
 const resize=resizer(el,input,310,describe,motion)
 wire(get('.choices'),v=>{
  if(size!==sizes[v])motion.move(()=>resize.set(sizes[v]))
 })
 get('select').onchange=get('#art').onchange=()=>{motion.stop();render()}
 get('#guides').onchange=e=>get('.cardHost').classList.toggle('outline',e.target.checked)
 return ()=>{motion.stop();resize.destroy()}
}
export function shell(el){
 el.innerHTML=`<div class="labbar">${choices('Shell width',['Phone','Tablet','Desktop'],'Desktop')}${range('Workspace width',240,1050,1040,1,' px')}</div>
 <div class="stage shellStage">${box(appFrame({small:true}))}</div><p class="minor">Sample tasks · Edits stay in this example. <a href="#workspace">Open your workspace</a></p>`
 const destroy=mountSummit($('.summit',el),{local:true})
 const widths=[344,694,1040],input=$('input[type=range]',el)
 const resize=resizer(el,input,1040,w=>$$('.choices button',el).forEach((b,i)=>{
 b.disabled=i>0&&+input.max<(i===1?550:765)
 b.setAttribute('aria-pressed',i===(w<550?0:w<765?1:2))
 }))
 wire($('.choices',el),v=>resize.set(widths[['Phone','Tablet','Desktop'].indexOf(v)]))
 return ()=>{resize.destroy();destroy()}
}
export function filter(el){
 el.innerHTML=appFrame({small:true})+'<p class="minor">Sample data · Status bars count all matching tasks before the status filter is applied. Select a bar to focus on that status.</p>'
 const root=$('.summit',el)
 root.dataset.nav='closed'
 return mountSummit(root,{local:true})
}
export function workspace(el){
 el.innerHTML=`<section class="pageIntro"><div class="eyebrow">Product demo</div><h1>Summit workspace</h1><p class="lead">A project tracker built from the studies. Open a project, filter tasks, or edit an assignment.</p></section>
 <div class="line loadSetting"><label class="tick"><input type="checkbox" role="switch" id="slowLoad" ${read('slowLoad',false)?'checked':''}>Simulate slow loading</label><span class="loadAnnouncement" role="status"></span><a class="minor textlink" href="#loading">Compare loading states</a></div>
 ${appFrame({overview:true})}
 <div class="line endnote"><p class="minor">Fictional projects · Your changes are saved in this browser.</p><button class="sub" id="restore">${icon('reset',15)} Restore sample data</button></div>
 <div class="resetBox" hidden><p>Replace your local edits and added tasks with the original sample data?</p><div class="row"><button class="sub" id="cancel">Keep changes</button><button class="primary" id="confirm">Restore data</button></div></div>`
 const slow=$('#slowLoad',el)
 slow.onchange=()=>save('slowLoad',slow.checked)
 return mountSummit($('.summit',el),{view:'overview',slow})
}

export function sticky(el){
 el.innerHTML=`<div class="labbar stickyBar">
 ${choices('Toolbar position',['Scroll away','Sticky'],'Sticky')}
 <div class="row"><output class="meta scrollReadout" aria-live="off"></output>
 <button class="sub halfway">Jump halfway</button><button class="sub goTop">Back to top</button></div></div>
 ${appFrame({small:true})}
 <p class="minor">This example uses sample tasks. Changes stay in this study.</p>`
 const root=$('.summit',el),page=$('.sPage',root)
 root.dataset.nav='closed'
 root.classList.add('stickyStudy')
 const destroy=mountSummit(root,{local:true})
 const halfway=$('.halfway',el),top=$('.goTop',el),readout=$('.scrollReadout',el)
 function update(){
  const limit=page.scrollHeight-page.clientHeight
  readout.textContent=limit>0?Math.round(100*page.scrollTop/limit)+'% scrolled':'All visible'
  halfway.disabled=limit<=0
  top.disabled=page.scrollTop<1
 }
 wire($('.choices',el),value=>root.classList.toggle('unpinned',value==='Scroll away'))
 function jump(amount){
  page.scrollTo({top:amount,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 }
 halfway.onclick=()=>jump((page.scrollHeight-page.clientHeight)/2)
 top.onclick=()=>jump(0)
 page.addEventListener('scroll',update,{passive:true})
 const size=new ResizeObserver(update)
 size.observe(page)
 const changed=new MutationObserver(update)
 changed.observe(page,{childList:true,subtree:true})
 update()
 return ()=>{destroy();size.disconnect();changed.disconnect();page.removeEventListener('scroll',update)}
}
