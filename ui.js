export const $=(selector,root=document)=>root.querySelector(selector)
export const $$=(selector,root=document)=>[...root.querySelectorAll(selector)]
export const html=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const clamp=(x,min,max)=>Math.min(max,Math.max(min,x))
export function read(key,defaultValue){
 try{return JSON.parse(localStorage.getItem('ritz.'+key))??defaultValue}catch{return defaultValue}
}
export function save(key,value){
 try{localStorage.setItem('ritz.'+key,JSON.stringify(value))}catch{}
}
let timeout
export function notify(message){
 const el=$('.notice')
 el.textContent=message
 clearTimeout(timeout);timeout=setTimeout(()=>el.textContent='',2100)
}
const icons={
 arrow:'M4 12h16m-6-6 6 6-6 6',
 moon:'M20.7 14.1A9 9 0 0 1 9.9 3.3a9 9 0 1 0 10.8 10.8Z',
 sun:'M7 12a5 5 0 1 0 10 0 5 5 0 0 0-10 0M12 1v2m0 18v2M0 12h3m18 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
 close:'M5 5l14 14M19 5 5 19',plus:'M12 5v14M5 12h14',
 check:'M4 13l5 5L20 6',down:'M6 9l6 6 6-6',
 panel:'M3 4h18v16H3zM9 4v16',
 copy:'M8 8h12v13H8zM4 16V3h12',
 clock:'M12 3a9 9 0 1 0 .01 0M12 7v5l4 2',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 save:'M4 4h13l3 3v13H4zM8 4v6h8V4M8 20v-6h8v6',
 more:'M5 12h.1M12 12h.1M19 12h.1',
 bookmark:'M6 3h12v18l-6-4-6 4z',
 calendar:'M3 6h18v15H3zM3 10h18M7 3v5m10-5v5',
 bold:'M6 12h8a4 4 0 0 0 0-8H6v16h9a4 4 0 1 0 0-8',
 italic:'M10 4h10M4 20h10M15 4 9 20',
 underline:'M6 4v6a6 6 0 0 0 12 0V4M5 20h14',
 link:'M9 15l6-6m-4-2 2-2a4.25 4.25 0 1 1 6 6l-2 2m-4 4-2 2a4.25 4.25 0 1 1-6-6l2-2',
 align:'M3 5h18M6 10h12M3 15h18M6 20h12',
 filter:'M2 7h4m4 0h12M2 17h12m4 0h4M6 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 flag:'M5 21V4q4-3 8 0t7 0v10q-4 3-8 0t-7 0',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 menu:'M3 6h18M3 12h18M3 18h18',play:'M6 4v16l13-8Z',
 file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4',
 summit:'M1 19 9 5l3 5 3-5 8 14H1Zm5 0 6-9 5 9'
}
export function icon(k,size=18){
 return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${k==='more'?3:1.7}"><path d="${icons[k]}"/>${k==='panel'?'<path class="paneFill" d="M3 4h6v16H3z" stroke="none"/>':''}</svg>`
}
export const btn=(action,iconName,label)=>`<button type="button" class="icon" aria-label="${label}" data-do="${action}" title="${label}">${icon(iconName)}</button>`
export function choices(label,items,active,cls=''){
 return `<div class="choices ${cls}" role="group" aria-label="${label}">${items.map(x=>`<button type="button" aria-pressed="${active===x}" data-val="${x}">${x}</button>`).join('')}</div>`
}
export function wire(group,handler){
 group.onclick=e=>{
 const b=e.target.closest('[data-val]');if(!b)return
 $$('button',group).forEach(x=>x.setAttribute('aria-pressed',x===b))
 handler(b.dataset.val)
 }
}
export function range(name,min,max,value,step,unit='',cls=''){
 return `<label class="range ${cls}"><span>${name}<output>${value}${unit}</output></span><input type="range" min="${min}" max="${max}" value="${value}" step="${step}" aria-label="${name}"></label>`
}
export function binder(el,unit,cb){
 el.oninput=()=>{$('output',el.parentElement).textContent=el.value+unit;cb(+el.value)}
}
export const selectBox=(markup,inline=false)=>`<ritz-select class="selectBox"${inline?' data-inline':''}>${markup}${icon('down',16)}</ritz-select>`
export function tabs(options,selected){
 return options.map(x=>`<option ${x===selected?'selected':''}>${html(x)}</option>`).join('')
}
export function drag(element,update){
 element.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 element.setPointerCapture(e.pointerId)
 const start={x:e.clientX,y:e.clientY}
 const handler=update(start)
 element.onpointermove=e=>handler(e.clientX,e.clientY)
 element.onlostpointercapture=()=>element.onpointermove=null
 })
}
export function setActive(el,on){el.setAttribute('aria-pressed',on)}
export function codeBox(css){
 return `<details class="code"><summary>Inspect the CSS</summary><div><button class="sub copy">${icon('copy',15)} Copy CSS</button><pre><code>${html(css)}</code></pre></div></details>`
}
