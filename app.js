import {$,$$,range,binder,read,save,icon,notify,codeBox} from './ui.js'
import './select.js'
import {home,studies,kineticMark,wireKinetic} from './gallery.js'
import {projectCard,miniTasks,forgetTasks} from './summit.js'
import {workspace} from './layout.js'
import {articles,getCSS} from './articles.js'
const main=$('main')
const defaults={accent:'#f25424',radius:14,space:16,dur:190}
let tokens=read('system',defaults),cleanup=null,previous='',homeScroll=0
function theme(dark){
 document.documentElement.classList.toggle('dark',dark)
 $('#theme').innerHTML=icon(dark?'sun':'moon',19)
 $('#theme').setAttribute('aria-label',dark?'Light mode':'Dark mode')
 save('dark',dark)
}
theme(read('dark',false))
$('#theme').onclick=()=>theme(!document.documentElement.classList.contains('dark'))
function applyTokens(){
 for(const key of Object.keys(defaults))document.documentElement.style.setProperty('--'+key,tokens[key]+(key==='accent'?'':key==='dur'?'ms':'px'))
 save('system',tokens)
}
applyTokens()
function system(){
 main.innerHTML=`<section class="pageIntro"><div class="eyebrow">Design system</div><h1>Shared foundations</h1><p class="lead">Change a token and watch it update across Summit. Your choices carry into the <a href="#workspace">workspace</a> and studies on this device.</p></section>
 <div class="systemGrid">
 <div class="tokenTools"><div class="line"><h3>Tokens</h3><button class="sub" id="clearTokens">${icon('reset',14)} Reset</button></div>
 <div class="field">Accent<div class="row colors">${['#f25424','#5265e8','#148368','#9464d4','#cb3664'].map((c,i)=>`<button style="--sw:${c}" data-color="${c}" aria-pressed="${tokens.accent===c}" aria-label="${['Orange','Indigo','Green','Purple','Rose'][i]}"></button>`).join('')}</div></div>
 ${range('Corner radius',0,26,tokens.radius,1,'px','radius')}
 ${range('Spacing',10,24,tokens.space,1,'px','space')}
 ${range('Transition',80,600,tokens.dur,10,'ms','dur')}
 <button id="copyTokens" class="primary">${icon('copy',15)}Copy variables</button></div>
 <div class="stage tokenPreview dotfield">
 <div class="eyebrow">Project overview</div>${projectCard(0)}
 <div class="eyebrow">Task list</div><div class="mockList taskList">${miniTasks()}<details><summary><span class="showInspector">Show task inspector</span><span class="hideInspector">Hide task inspector</span></summary><p>Update the copy and confirm the launch date with the team.</p></details></div>
 </div></div>
 <article class="story"><h2>One system, three templates</h2>
 <p>The overview arranges project cards by available width. The task directory combines the same status marks and avatars with synchronized filters. Each study wraps a working component in an article with controls and an implementation note.</p>
 <div class="links"><a href="#card">Project card</a><a href="#filter">Task directory</a><a href="#shell">Application shell</a></div>
 ${codeBox('')}</article>`
 function update(){
 applyTokens()
 $$('.colors button').forEach(b=>b.setAttribute('aria-pressed',tokens.accent===b.dataset.color))
 $('pre code').textContent=':root {\n'+Object.keys(defaults).map(k=>'  --'+k+': '+document.documentElement.style.getPropertyValue('--'+k)+';').join('\n')+'\n}'
 }
 $$('.colors button').forEach(b=>b.onclick=()=>{tokens.accent=b.dataset.color;update()})
 for(const k of ['space','radius','dur'])binder($('.'+k+' input'),k==='dur'?'ms':'px',v=>{tokens[k]=v;update()})
 $('#clearTokens').onclick=()=>{tokens={...defaults};applyTokens();system();notify('Default tokens restored')}
 $('#copyTokens').onclick=()=>copy($('pre code').textContent)
 update()
}
function about(){
 main.innerHTML=`<section class="intro aboutIntro"><div><h1>Hey, I’m Jake.</h1><p>I’m a software developer who builds interfaces and makes games.</p></div>${kineticMark()}</section>
 <article class="about"><h2>Why I built this</h2>
 <p>At work, I build tools people use to build other tools. A lot of the interesting problems show up in the spaces between components. What happens to the list when the editor opens? Where does your draft go when the layout changes?</p>
 <p>I wanted a place to pull those questions out of a big application and make them easy to try. That’s why the same project tracker appears throughout these studies.</p>
 <h2>How it works</h2><p>Summit is a fictional product with sample data. CSS handles the layout, transitions, and keyframes. JavaScript manages the examples, calculates chart values, and saves workspace edits in the browser.</p>
 <p>I took inspiration from <a href="https://emilkowal.ski/ui/train-your-judgement">Emil Kowalski’s interaction comparisons</a> and <a href="https://ishadeed.com/article/css-container-query-guide/">Ahmad Shadeed’s interactive guides</a>.</p>
 <div class="links"><a href="#studies">Browse studies</a><a href="#workspace">Try Summit</a><a href="#system">Explore the system</a></div></article>`
 wireKinetic(main)
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);notify('CSS copied')}catch{prompt('Copy the CSS',text)}
}
main.addEventListener('click',e=>{if(e.target.closest('.copy'))copy($('pre code').textContent)})
function study(s){
 const article=articles[s.slug],next=studies[(studies.indexOf(s)+1)%studies.length]
 main.innerHTML=`<section class="pageIntro"><div class="eyebrow"><a href="#studies">All studies</a> / ${s.category}</div><h1>${s.title}</h1><p class="lead">${article.prompt}</p></section>
 <div class="lab"></div><article class="story">
 <h2>${article.heading}</h2><p>${article.text}</p><p>${article.detail}</p>${article.extra||''}
 <h3>${({motion:'Reading the graph',save:'What the numbers mean',tips:'Keyboard and touch',drawer:'Choosing a duration'})[s.slug]||'Try it yourself'}</h3><p>${article.test}</p>${codeBox(getCSS(article))}
 <a class="textlink" href="#${article.href}">${article.link}</a></article>
 <a class="next" href="#${next.slug}"><span class="eyebrow">Next study</span>${next.title}</a>`
 cleanup=article.mount($('.lab'))
 if(s.slug==='motion'){
 const label=$('.readCurve'),code=$('pre code')
 const update=()=>{code.textContent=`/* Use this transition on a panel */
.panel {
  transition: transform ${$('.duration input').value}ms ${label.textContent};
}

/* Or scrub an animation using a negative delay */
@keyframes travel {
  from { transform: translateX(0); }
  to { transform: translateX(100%); }
}
.track b {
  --length: ${$('.duration input').value}ms;
  --offset: -${$('.scrub input').value}ms;
  animation: travel var(--length) linear var(--offset) both paused;
}
.tuned b {
  animation-timing-function: ${label.textContent};
}`}
 const obs=new MutationObserver(update);obs.observe(label,{childList:true});obs.observe($('.scrub output'),{childList:true})
 $('.duration input').addEventListener('input',update)
 const prev=cleanup;cleanup=()=>{prev();obs.disconnect()};update()
 }
}
function route(){
 const slug=location.hash.slice(1)||'studies',s=studies.find(x=>x.slug===slug)
 if(previous==='studies')homeScroll=scrollY
 cleanup?.();cleanup=null
 const page=s||!['system','workspace','about'].includes(slug)?'studies':slug
 $$('nav a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 document.title=(s?.title||{studies:'Interface studies',workspace:'Summit workspace',system:'Design system',about:'About Jake'}[page])+' · @ritz'
 if(s)study(s)
 else if(page==='system')system()
 else if(page==='about')about()
 else if(page==='workspace'){
 cleanup=workspace(main)
 const box=$('.resetBox')
 $('#restore').onclick=()=>{box.hidden=false;$('#cancel').focus()}
 $('#cancel').onclick=()=>{box.hidden=true;$('#restore').focus()}
 $('#confirm').onclick=()=>{forgetTasks();route();notify('Sample tasks restored')}
 }else home(main)
 if(previous)main.focus({preventScroll:true})
 window.scrollTo(0,page==='studies'&&!s?homeScroll:0)
 previous=s?.slug||page
}
history.scrollRestoration='manual'
window.addEventListener('hashchange',route)
route()
