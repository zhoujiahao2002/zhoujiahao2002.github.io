const q=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),menu=q('header button'),nav=q('nav'),dialog=q('dialog')
function toggle(on){menu.setAttribute('aria-expanded',on);menu.textContent=on?'收起 −':'目录 ＋';nav.classList.toggle('open',on)}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
for(const range of all('input[type=range]')){
 const show=()=>{range.parentElement.style.setProperty('--cut',range.value+'%');range.setAttribute('aria-valuetext','画面占比 '+range.value+'%')}
 range.oninput=show;show()
}
for(const a of all('.annot')){
 const buttons=[...a.querySelectorAll('button')],list=[...a.querySelectorAll('li')]
 buttons.forEach((b,i)=>{b.onclick=b.onfocus=b.onpointerenter=()=>{buttons.forEach((s,k)=>{s.setAttribute('aria-pressed',k===i);list[k].classList.toggle('on',k===i)})}})
}
for(const b of all('[data-view]'))b.onclick=()=>{const img=b.firstElementChild.cloneNode();img.loading='eager';q('dialog div').replaceChildren(img);dialog.showModal()}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const v=q('video'),motion=matchMedia('(prefers-reduced-motion: reduce)')
let paused=false,visible=false
function play(){if(!visible||motion.matches||document.hidden||dialog.open)v.pause();else if(!paused)v.play().catch(()=>{})}
v.onpause=()=>{if(visible&&!motion.matches&&!document.hidden&&!dialog.open)paused=true}
v.onplay=()=>paused=false
new IntersectionObserver(([e])=>{visible=e.isIntersecting;play()},{threshold:.25}).observe(v)
motion.onchange=play;document.addEventListener('visibilitychange',play);dialog.onclose=play
new MutationObserver(play).observe(dialog,{attributes:true,attributeFilter:['open']})