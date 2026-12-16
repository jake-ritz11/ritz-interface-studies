// Start on mouse press. Touch must still be able to turn into a scroll,
// and keyboard and assistive-technology clicks have no pointerdown.
export function bindTrigger(button,toggle){
 let pressed=false
 button.onpointerdown=e=>{
  pressed=e.isPrimary&&e.pointerType==='mouse'&&e.button===0&&!e.ctrlKey
  if(!pressed)return
  e.preventDefault()
  button.focus({preventScroll:true})
  toggle()
 }
 button.onpointercancel=()=>{pressed=false}
 button.onclick=e=>{
  const handled=pressed&&e.detail>0
  pressed=false
  if(handled)return
  button.focus({preventScroll:true})
  toggle()
 }
}

let lastExit=0,previous=null
function retire(menu){
 if(!menu.inert)return
 if(menu.matches('[popover]')&&menu.matches(':popover-open'))menu.hidePopover()
 if(previous===menu)previous=null
}
export function showMenu(menu){
 // On a direct switch, replace the outgoing layer in the same frame.
 const switching=previous&&previous!==menu&&performance.now()-lastExit<150
 if(switching){
  previous.dataset.replaced=''
  retire(previous)
 }
 if(previous===menu)previous=null
 delete menu.dataset.replaced
 menu.toggleAttribute('data-switch',!!switching)
 menu.inert=false
}
export function dismissMenu(menu){
 menu.inert=true
 previous=menu
 lastExit=performance.now()
 if(!menu.isConnected){retire(menu);return}
 // Keep the same top-layer node through an interrupted fade. Reopening
 // reverses its actual opacity, without restarting the entrance.
 const fade=menu.getAnimations().find(a=>a.transitionProperty==='opacity')
 if(!fade){retire(menu);return}
 fade.finished.then(()=>retire(menu),()=>retire(menu))
}
