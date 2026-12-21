(()=>{
'use strict'
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)]
const rm=matchMedia('(prefers-reduced-motion: reduce)')
const selector='.picks,.options,.scrub,.launchbar61,.acts,.nt-views,.nt-sizes,.nt-colors,.nt-pick,.nt-modes,.nd-set,.campaign-model,.craft-tabs,.story-steps,#ink-tabs,.rail73 [role=group],.shelf73 [role=group],.control .tabs,.pin .tabs,.selector'
for(const group of all(selector)){
 const buttons=all(':scope > button',group)
 if(buttons.length<2||(!buttons.some(b=>b.hasAttribute('aria-pressed'))&&!group.matches('.story-steps,.tabs,.selector')))continue
 group.classList.add('choices74')
 group.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||!buttons.includes(e.target))return
  const opts=buttons.filter(b=>!b.disabled&&b.getClientRects().length)
  const i=opts.indexOf(e.target)
  const n={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:opts.length-1}[e.key]
  if(n==null||i<0)return
  e.preventDefault();e.stopPropagation()
  const next=opts[(n+opts.length)%opts.length]
  if(next!==e.target){next.focus({preventScroll:true});next.click()}
 },true)
}
let gesture=null
function paint(t){
 const lo=Number(t.min||0),hi=Number(t.max||100),v=Math.min(100,Math.max(0,100*(t.valueAsNumber-lo)/(hi-lo||1)))
 t.style.setProperty('--val74',v.toFixed(2)+'%')
}
function resetGesture(cancel){
 if(!gesture)return
 const {el,prior}=gesture
 gesture=null;el.classList.remove('drag74')
 if(cancel){el.value=prior;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
 paint(el)
}
for(const item of all('input[type="range"]')){
 if(item.matches('#divider,.divider,.nd-transport input')||item.closest('.nd-transport'))continue
 item.classList.add('range74')
 paint(item)
 item.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  resetGesture(false);gesture={el:item,prior:item.value};item.classList.add('drag74')
 },true)
 item.addEventListener('input',()=>paint(item))
 item.addEventListener('change',()=>paint(item))
 item.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key))e.stopPropagation()})
}
addEventListener('pointerup',()=>resetGesture(false),true)
addEventListener('pointercancel',()=>resetGesture(true),true)
addEventListener('blur',()=>resetGesture(false))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&gesture){e.stopImmediatePropagation();e.preventDefault();const g=gesture;resetGesture(true);g.el.blur();g.el.focus({preventScroll:true})}},true)
const observed=new Set()
const nearby=new IntersectionObserver(rows=>{for(const e of rows){if(e.isIntersecting){observed.add(e.target);paint(e.target)}else observed.delete(e.target)}})
for(const item of all('.range74'))nearby.observe(item)
let task=0
function sync(){task=0;for(const t of observed)paint(t)}
function request(){if(!task)task=requestAnimationFrame(sync)}
addEventListener('scroll',request,{passive:true});addEventListener('resize',request)
document.addEventListener('click',()=>{request();for(const time of [200,540,840])setTimeout(request,time)},true)
const observe=new MutationObserver(records=>{if(records.some(r=>r.target.matches('input.range74,output,.checks b,.fold73 span,.rail73 button,.story-steps button,.tabs button')))request()})
for(const t of all('.fold73,.wipe73,.adjust label,.rail73,.nt-dials,.craft-adjust,.control'))
 observe.observe(t,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-valuetext','aria-pressed','value']})
for(const [id,slot,trigger] of [
 ['register','.rowhead','.fold73, .adjust label input'],
 ['streets','.caption73','.streetlist, .shelf73'],
 ['tinbai72','.water73 .reg73','.rail73']
]){
 const el=$('.print73 #'+id);if(!el)continue
 const host=$(slot,el),r=document.createElement('button')
 r.type='button';r.className='resume74';r.textContent='恢复滚动';r.setAttribute('aria-label','恢复此作品的滚动联动')
 host.append(r)
 function activate(e){if(e.target.closest('.streetlist')||e.type==='pointerdown'&&(!e.isPrimary||e.button))return;if(e.type==='keydown'&&!['Enter',' ','Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;if(e.target.closest(trigger)&&!rm.matches&&e.isTrusted)el.classList.add('manual74')}
 if(id==='streets')el.addEventListener('select74',()=>{if(!rm.matches)el.classList.add('manual74')})
 for(const ev of ['pointerdown','click','input','keydown'])el.addEventListener(ev,activate,true)
 r.onclick=()=>{
  const dest=$(id==='streets'?'.switch73':id==='register'?'.fold73 button':'.rail73 input',el)
  el.dispatchEvent(new Event('resume74'));el.classList.remove('manual74')
  dest.focus({preventScroll:true});request()
 }
}

for(const node of all('.opening62 .story63,.opening62 .focus62,.opening62 .arrival63')){
 const stage=node.closest('.screen63')
 const update=()=>{const off=Number(getComputedStyle(node).opacity)<.015&&!node.matches(':focus-within');node.classList.toggle('dim74',off)}
 let id=0
 const schedule=()=>{if(!id)id=requestAnimationFrame(()=>{id=0;update()})}
 const changes=new MutationObserver(schedule)
 changes.observe(stage,{attributes:true,attributeFilter:['style','class']})
 changes.observe(node,{attributes:true,attributeFilter:['style','inert']})
 node.addEventListener('focusout',schedule);update()
}
function refresh(){for(const r of all('.manual74')){r.classList.remove('manual74');r.dispatchEvent(new Event('resume74'))}
 if(rm.matches)for(const a of document.getAnimations())if(a.effect?.target?.closest('.shelf73,.streetlist,.rail73,.choices74,.fold73,.plates73')&&a.effect?.getTiming().iterations!==Infinity&&a.playbackRate)a.finish?.()
 request()
}
rm.addEventListener('change',refresh)
})()