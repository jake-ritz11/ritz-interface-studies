import {$,$$,range,choices,wire,html,icon,binder,clamp,drag} from './ui.js'
const easeOut=[.23,1,.32,1],presets={'Ease out':easeOut,'Linear':[0,0,1,1],'Ease in-out':[.65,0,.35,1],'Overshoot':[.32,1.48,.52,1]}
const coord=(a,b,t)=>3*a*t*(1-t)**2+3*b*t*t*(1-t)+t**3
function curve(p,x){
 if(x===0||x===1)return x
 let a=0,b=1
 for(let i=0;i<22;i++){
 const t=(a+b)/2
 if(coord(p[0],p[2],t)<x)a=t;else b=t
 }
 return coord(p[1],p[3],(a+b)/2)
}
export function motion(el){
 let p=[...easeOut],duration=480,mode='Position',progress=.25,frame,started=0,paused=false
 el.innerHTML=`<div class="labbar">${choices('Curve',Object.keys(presets),'Ease out','presets')}<button class="primary run">${icon('play',14)}Play</button></div>
 <div class="motionGrid stage">
 <div class="graphPanel"><div class="line">${choices('Graph',['Position','Velocity'],'Position','units')}<span class="meta">Time →</span></div>
 <svg class="plot" viewBox="-12 0 442 260" aria-label="Motion curve with two draggable handles">
 <g class="axis"></g><path class="refLine"/><path class="trace"/><path class="marker"/><circle class="point" r="6"/>
 <g class="handles"><path/><circle class="hit" r="15" data-handle="0"/><circle class="hit" r="15" data-handle="2"/><circle r="8" data-handle="0"/><circle r="8" data-handle="2"/></g></svg>
 <div class="readCurve"></div></div>
 <div class="tracks"><div class="trackLabels">Linear <output></output></div><div class="track"><b></b></div>
 <div class="trackLabels">Your curve <output></output></div><div class="track tuned"><b></b></div>
 ${range('Scrub time',0,480,120,1,' ms','scrub')}${range('Duration',120,1600,480,10,' ms','duration')}</div></div>
 <details class="handlesBox"><summary>Adjust control points</summary><div class="controlrow">${['X₁','Y₁','X₂','Y₂'].map((k,i)=>range(k,i%2?-.5:0,i%2?1.5:1,p[i],.01,'','cp')).join('')}</div></details>`
 const get=s=>$(s,el),inputs=$$('.cp input',el)
 const stage=get('.tracks'),tracks=$$('.track b',el),labels=$$('.trackLabels output',el)
 const run=get('.run'),scrub=get('.scrub input')
 const px=t=>48+t*343,py=v=>mode==='Position'?170-v*104:176-v*22
 function value(t){
 const a=Math.max(t-.002,0),b=Math.min(t+.002,1)
 return mode==='Position'?curve(p,t):clamp((curve(p,b)-curve(p,a))/(b-a),-2,7)
 }
 function draw(){
 const pos=mode==='Position'
 let paths=Array.from({length:141},(_,i)=>[px(i/140),py(value(i/140))].join(','))
 get('.trace').setAttribute('d','M'+paths.join('L'))
 get('.refLine').setAttribute('d','M48 '+py(pos?0:1)+' L391 '+py(1))
 get('.axis').innerHTML=(pos?[0,.5,1]:[0,2,4,6]).map(v=>`<path d="M48 ${py(v)}H391"/><text x="40" y="${py(v)+5}" text-anchor="end">${pos?v*100+'%':v+'×'}</text>`).join('')+[0,.25,.5,.75,1].map(t=>`<path d="M${px(t)} 14V225"/><text x="${px(t)}" y="248" text-anchor="middle">${t*100}%</text>`).join('')
 get('.plot').setAttribute('aria-label',pos?'Motion curve with two draggable handles':'Velocity relative to average speed')
 get('.handles').style.display=pos?'':'none'
 get('.handles path').setAttribute('d','M48 '+py(0)+'L'+px(p[0])+' '+py(p[1])+' M391 '+py(1)+'L'+px(p[2])+' '+py(p[3]))
 $$('.handles circle',el).forEach(c=>{
  const i=Number(c.dataset.handle)
  c.setAttribute('cx',px(p[i]));c.setAttribute('cy',py(p[i+1]))
 })
 const easing='cubic-bezier('+p.join(', ')+')'
 stage.style.setProperty('--curve',easing)
 get('.readCurve').textContent=easing
 inputs.forEach((input,i)=>{input.value=p[i];$('output',input.parentElement).textContent=p[i]})
 $$('.presets button',el).forEach(b=>b.setAttribute('aria-pressed',presets[b.dataset.val].join()===p.join()))
 update()
 }
 function update(){
 const val=curve(p,progress)
 get('.marker').setAttribute('d','M'+px(progress)+' 12V226')
 get('.point').setAttribute('cx',px(progress));get('.point').setAttribute('cy',py(value(progress)))
 stage.style.setProperty('--length',duration+'ms')
 stage.style.setProperty('--offset',-progress*duration+'ms')
 ;[progress,val].forEach((v,i)=>{tracks[i].style.setProperty('--position',v*100+'%');labels[i].textContent=Math.round(v*100)+'%'})
 scrub.value=progress*duration;get('.scrub output').textContent=Math.round(progress*duration)+' ms'
 }
 function stop(resume=false){cancelAnimationFrame(frame);frame=null;paused=resume;run.innerHTML=icon('play',14)+(paused?'Resume':'Play')}
 function tick(now){
 progress=clamp((now-started)/duration,0,1);update()
 if(progress<1)frame=requestAnimationFrame(tick);else stop()
 }
 run.onclick=()=>{if(frame){stop(true);return}started=performance.now()-(paused?duration*progress:0);run.textContent='Pause';frame=requestAnimationFrame(tick)}
 binder(scrub,' ms',v=>{stop(v>0&&v<duration);progress=v/duration;update()})
 binder(get('.duration input'),' ms',v=>{const resume=(paused||!!frame)&&progress>0&&progress<1;stop(resume);duration=v;scrub.max=v;update()})
 inputs.forEach((input,i)=>binder(input,'',v=>{p[i]=v;draw()}))
 wire(get('.presets'),k=>{p=[...presets[k]];draw()})
 wire(get('.units'),k=>{mode=k;draw()})
 $$('.handles circle',el).forEach(c=>drag(c,start=>{
 const inverse=get('.plot').getScreenCTM().inverse()
 const offset=new DOMPoint(start.x,start.y).matrixTransform(inverse)
 const dx=c.cx.baseVal.value-offset.x,dy=c.cy.baseVal.value-offset.y
 return (x,y)=>{
 const point=new DOMPoint(x,y).matrixTransform(inverse)
 point.x+=dx;point.y+=dy
 let i=+c.dataset.handle
 p[i]=+clamp((point.x-48)/343,0,1).toFixed(2)
 p[i+1]=+clamp((170-point.y)/104,-.5,1.5).toFixed(2)
 draw()
 }
 }))
 draw()
 return ()=>stop()
}
export function latency(el){
 let latency=1200,failed=false,running=false,frame
 el.innerHTML=`<div class="labbar">${range('Network delay',200,3000,1200,100,' ms')}<label class="tick"><input type="checkbox"> Fail request</label>
 <button class="primary submit">${icon('play',14)}Try both</button></div>
 <div class="stage compare dotfield">${['A','B'].map(x=>`<div><div class="eyebrow">${x}</div><div class="savePanel"><div class="line"><span class="meta">SM-109</span></div><h3>Finalize mobile layout</h3><button class="primary" disabled>Mark complete</button><p>Ready to update</p></div></div>`).join('')}</div>
 <div class="timeline"><div class="line"><b>Time to show completion</b><output>0 ms</output></div>
 ${['A','B'].map((x,i)=>`<div class="lane"><span>${x}</span><div><i></i><em hidden></em></div><b></b></div>`).join('')}
 <p class="minor" aria-live="polite">Run the simulation to compare when each task first looks complete.</p></div>`
 const go=$('.submit',el),delay=$('input[type=range]',el),fail=$('[type=checkbox]',el)
 const panels=$$('.savePanel',el),lanes=$$('.lane',el)
 function fill(i,title,note,kind=''){
 const pane=panels[i]
 $('button',pane).setAttribute('aria-disabled',String(running||kind==='complete'))
 pane.className='savePanel '+kind
 $('button',pane).innerHTML=(kind==='complete'?icon('check',16):'')+title
 $('p',pane).textContent=note
 }
 function paint(t){
 const end=t>=latency
 $('.timeline output',el).textContent=Math.round(t)+' / '+latency+' ms'
 lanes.forEach((lane,i)=>{
 const marker=$('em',lane)
 marker.hidden=!i&&(!end||failed)
 marker.classList.toggle('revert',failed&&end)
 $('i',lane).style.width=i?'0%':t/latency*100+'%'
 $('b',lane).textContent=i?(end&&failed?'Reverted':'0 ms'):(end?(failed?'Failed':latency+' ms'):'Waiting')
 })
 if(!end)return
 running=false
 if(failed){
 fill(0,'Mark complete','Save failed. Try again.','error')
 fill(1,'Mark complete','Change reverted. Try again.','error')
 }else{
 fill(0,'Completed','Saved','complete');fill(1,'Completed','Saved','complete')
 }
 $('.timeline p',el).textContent=failed?'A kept the original state. B showed completion immediately, then rolled back at '+latency+' ms.':'B showed completion '+latency+' ms earlier. The dots show when the task first appeared complete.'
 go.textContent='Run again';delay.disabled=fail.disabled=false
 }
 function reset(){
 go.textContent='Try both'
 panels.forEach((pane,i)=>fill(i,'Mark complete','Ready to update'))
 lanes.forEach(l=>{$('em',l).hidden=true;$('i',l).style.width='0%';$('b',l).textContent='—'})
 $('.timeline output',el).textContent='0 / '+latency+' ms'
 $('.timeline p',el).textContent='Simulated timing · Run both to compare when each task first looks complete.'
 }
 function start(){
 if(running)return
 running=true;delay.disabled=fail.disabled=true
 go.textContent='Reset'
 paint(0)
 fill(0,'Saving…','Waiting for confirmation')
 fill(1,'Completed','Saving in background','complete')
 $('.timeline p',el).textContent='The dot marks when the task looks complete. A is still waiting for the server.'
 const startTime=performance.now()
 function tick(now){
 const t=clamp(now-startTime,0,latency);paint(t)
 if(running)frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
 }
 go.onclick=()=>{if(running){cancelAnimationFrame(frame);running=false;delay.disabled=fail.disabled=false;reset()}else start()}
 panels.forEach(a=>{const b=$('button',a);b.disabled=false;b.onclick=()=>{if(b.getAttribute('aria-disabled')!=='true')start()}})
 binder(delay,' ms',v=>{latency=v;reset()})
 fail.onchange=()=>{failed=fail.checked;reset()}
 reset();return ()=>cancelAnimationFrame(frame)
}
