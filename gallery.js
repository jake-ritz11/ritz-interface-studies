import {loadingArt} from './loading.js'
import {$,$$,icon,save,read} from './ui.js'
import {projectCard,miniTasks,avatar,statusIcon,productName} from './summit.js'
export const studies=[
 ['card','Rethinking responsive layouts','Layout','Resize one project card through five layouts, from a narrow sidebar to a full dashboard.'],
 ['motion','The shape of easing','Motion','Two elements travel the same distance in the same time. Why does one feel faster?'],
 ['save','Making save feel instant','Interaction','Try the same update with a slow connection, then see what happens when it fails.'],
 ['loading','What to show while you wait','Interaction','Compare loading indicators and try searching before the tasks arrive.'],
 ['filter','Filtering without losing context','Data','Link filters, counts, and results so the next choice stays clear.'],
 ['history','Visualizing progress over time','Data','How did the team finish more work and end up with a lower percentage?'],
 ['timeline','Visualizing dependencies','Data','Find out why a three-day delay can push a launch back just two days.'],
 ['sticky','Keep filters within reach','Layout','Scroll through a task list, then compare what happens when the search bar stays put.'],
 ['shell','When the sidebar runs out of room','Layout','Resize an entire workspace and watch the navigation and task editor adapt.'],
 ['drawer','Designing for interruption','Motion','Reverse a panel before it finishes opening. Can you catch the jump?'],
 ['tips','The second tooltip','Interaction','Find a formatting action in a toolbar. Then find another.'],
 ['pop','Where a menu comes from','Motion','Move a trigger to the edge of a window and compare two ways of opening a menu.']
].map(([slug,title,category,description])=>({slug,title,category,description}))
export function spring(){
 return `<a class="sculpture" href="#motion" aria-label="Explore motion and easing"><svg viewBox="0 0 310 154" fill="none" stroke="currentColor" stroke-width="1.45">${Array.from({length:46},(_,i)=>{
 const t=i/45,x=34+t*242,y=78+Math.sin(t*2*Math.PI-.5)*29
 const angle=-24+Math.sin(t*2*Math.PI-1.7)*34
 return `<ellipse cx="${x}" cy="${y}" rx="${17+Math.cos(t*2*Math.PI)*2}" ry="49" transform="rotate(${angle} ${x} ${y})" style="--i:${i}"/>`
 }).join('')}</svg></a>`
}
// Eight equal arms match the small mark in the masthead.
const arms='M94 -15 V15 H36.213 L77.075 55.861 L55.861 77.075 L15 36.213 V94 H-15 V36.213 L-55.861 77.075 L-77.075 55.861 L-36.213 15 H-94 V-15 H-36.213 L-77.075 -55.861 L-55.861 -77.075 L-15 -36.213 V-94 H15 V-36.213 L55.861 -77.075 L77.075 -55.861 L36.213 -15 Z'
let paused=false
function kineticMark(){
 const layers=Array.from({length:13},(_,i)=>`
    <g class="slice" style="--i:${i-6}">
     <g transform="rotate(-16) scale(.85 .68)">
      <use href="#ritz-asterisk"/>
     </g>
    </g>`).join('')
 return `<div class="kinetic" data-paused="${paused}">
  <a href="#motion" aria-label="Explore motion and easing">
   <svg viewBox="0 0 310 154" aria-hidden="true" focusable="false">
    <defs><path id="ritz-asterisk" d="${arms}"/></defs>
    <g transform="translate(155 77)">${layers}</g>
   </svg>
  </a>
  <button type="button" class="motionToggle" aria-label="${paused?'Resume':'Pause'} header animation">
   <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
    <path class="pauseSymbol" d="M4 3h2.6v10H4zm5.4 0H12v10H9.4z"/>
    <path class="playSymbol" d="M4 2.5 13 8 4 13.5Z"/>
   </svg>
  </button>
 </div>`
}
export const toolset=['bold','italic','underline','align','link']
const actions=()=>`<div class="mockMenu"><span>${icon('copy')}Duplicate</span><span>${icon('link')}Copy link</span><span>${icon('bookmark')}Save for later</span></div>`
function filterPlot(){
 const heights=[24,45,33,59,49,73,38,52,78,59,40,64,71,44,57,29]
 const filtered=[9,31,13,14,42,42,34,17,56,27,26,19,33,39,34,11]
 const bars=heights.map((h,i)=>{
  const x=Math.round(i*310/16),width=Math.round((i+1)*310/16)-x-4
  const rect=`x="${x}" width="${width}" rx="3"`
  return `<rect ${rect} height="${h}"/><rect ${rect} class="fill" style="--i:${i};--rest:${i>=4&&i<10?h:0}px;--filtered:${filtered[i]}px"/>`
 }).join('')
 return `<svg class="miniPlot" viewBox="0 0 306 84"><g transform="translate(0 84) scale(1 -1)">${bars}</g></svg>`
}
function art(k){
 switch(k){
 case 'card':return `<div class="art cardArt">${projectCard(0,{staticData:true})}<i></i><i></i></div>`
 case 'motion':return `<div class="art motionArt"><svg viewBox="0 0 360 196" fill="none" width="100%">
 <path d="M23 166L337 30" stroke="var(--sub)" stroke-opacity=".55" stroke-dasharray="4 5"/>
 <path d="M23 166L95 30H337" stroke="var(--ink)" opacity=".6" stroke-width="1.3"/>
 <path d="M23 166C95 30 125 30 337 30" stroke="var(--hot)" stroke-width="3.4" stroke-linecap="round"/>
 <g stroke="var(--ink)" fill="var(--paper)" stroke-width="1.5"><circle cx="95" cy="30" r="5"/><circle cx="125" cy="30" r="5"/></g>
 <g fill="var(--ink)"><circle cx="23" cy="166" r="5"/><circle cx="337" cy="30" r="5"/></g>
 <g class="orangePoint"><circle r="16" fill="var(--hot)" opacity=".15"/><circle r="8.5" fill="var(--hot)" stroke="var(--paper)" stroke-width="2.5"/></g>
 </svg><span class="curveLabel">cubic-bezier(.23, 1, .32, 1)</span></div>`
 case 'save':return `<div class="art saveArt"><div class="saveWindow"><div class="saveRoll"><span class="saving">${icon('save')} Save changes</span><span class="saved">${icon('check',20)} Saved</span></div></div></div>`
 case 'loading':return loadingArt()
 case 'filter':return `<div class="art filterArt">
 <div class="line"><b>Task status</b><span class="meta"><span>30 tasks</span><span>12 tasks</span></span></div>
 ${filterPlot()}
 <div class="row">${['In progress','In review'].map(x=>`<span class="chip">${statusIcon(x)}${x}${icon('close',12)}</span>`).join('')}</div></div>`
 case 'history':return `<div class="art chartArt">
 <div class="line"><strong>Alpine launch</strong><span class="meta">Progress</span></div>
 <svg viewBox="0 0 300 120" fill="none"><path d="M0 18H300M0 53H300M0 88H300M0 119H300" stroke="var(--line)"/>
 <path d="M0 58H70L145 24H218L298 9" stroke="var(--ink)" stroke-dasharray="4 5" stroke-width="2"/>
 <path d="M0 102L70 85H145L218 58H298" stroke="var(--accent)" stroke-width="3"/>
 <g class="timeNeedle"><path d="M70 0V118" stroke="var(--sub)"/><circle cx="70" cy="85" r="6" fill="var(--accent)" stroke="var(--paper)" stroke-width="2"/></g></svg></div>`
 case 'timeline':return `<div class="art planArt"><div class="line"><strong>Launch plan</strong>${icon('calendar')}</div><div class="miniDays">
 ${['Mobile layout','Testing','Launch notes'].map((x,i)=>`<div><span>${x}</span><i style="--i:${i}"></i></div>`).join('')}</div></div>`
 case 'sticky':return `<div class="art stickyArt"><div class="stickySearch"><span>${icon('search',16)}Search</span><span>Status ${icon('down',15)}</span></div>
 <div class="stickyRows">${miniTasks()}${['Release checklist','Test contact form'].map((name,i)=>`<div class="task">${statusIcon(i?'Done':'In review')}<strong>${name}</strong>${avatar(i?'Noor Khan':'Jake Ritz')}</div>`).join('')}</div></div>`
 case 'shell':return `<div class="art shellArt">
 <div class="previewNav"><div>${productName}<span>${icon('grid',15)} Overview</span><span>${icon('list',15)} All tasks</span><span>${icon('layers',15)} Projects</span></div></div>
 <div class="previewPage"><div class="line">${icon('panel',19)}<b>All tasks</b></div>${miniTasks()}</div></div>`
 case 'drawer':return `<div class="art drawerArt"><div class="mockList">${miniTasks()}</div><div class="mockPanel"><div class="line"><b>Task details</b>${icon('close',15)}</div><span class="row">${avatar('Maya Lee')} Maya Lee</span><span class="row">${statusIcon('In review')} In review</span></div></div>`
 case 'tips':return `<div class="art tipsArt">${toolset.map(k=>`<span>${icon(k,21)}</span>`).join('')}<i><span>Italic</span><span>Underline</span></i></div>`
 case 'pop':return `<div class="art popArt"><b>${icon('more')}</b>${actions()}</div>`
 }
}
let selected='All studies',view=read('view','grid')
export function home(main){
 main.innerHTML=`<section class="intro"><div><h1>Interface studies</h1><p>I'm <a href="#about">Jake Ritz</a>, a software developer exploring how layout, motion, and feedback shape everyday interfaces.</p></div>${kineticMark()}</section>
 <div class="coverbar"><div class="filters" role="group" aria-label="Filter studies">${['All studies','Layout','Motion','Interaction','Data'].map(x=>`<button>${x}</button>`).join('')}</div>
 <div class="views">${['grid','list'].map(k=>`<button class="icon" data-view="${k}" aria-label="${k} view">${icon(k,17)}</button>`).join('')}</div></div>
 <div class="gallery" aria-live="polite"></div>`
 const motionToggle=$('.motionToggle',main)
 motionToggle.onclick=()=>{
  paused=!paused
  motionToggle.parentElement.dataset.paused=String(paused)
  motionToggle.setAttribute('aria-label',(paused?'Resume':'Pause')+' header animation')
 }
 function draw(){
 $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===selected))
 $$('.views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view))
 $('.gallery').classList.toggle('list',view==='list')
 $('.gallery').innerHTML=studies.filter(s=>selected==='All studies'||s.category===selected).map(s=>
 `<a class="entry" href="#${s.slug}"><div aria-hidden="true" class="cover ${s.slug==='motion'||s.slug==='drawer'?'dotfield':''}">${art(s.slug)}</div><div><div class="caption">${s.title}<small>${s.category}</small></div><p>${s.description}</p></div></a>`).join('')
 }
 $$('.filters button').forEach(b=>b.onclick=()=>{selected=b.textContent;draw()})
 $$('.views button').forEach(b=>b.onclick=()=>{view=b.dataset.view;save('view',view);draw()})
 draw()
}
