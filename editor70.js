(()=>{
const $=q=>document.querySelector(q),many=q=>[...document.querySelectorAll(q)]
const menu=$('#extended'),op=$('.more')
function showMenu(on){menu.hidden=!on;op.setAttribute('aria-expanded',on);op.textContent=on?'关闭':'菜单'}
op.addEventListener('click',()=>showMenu(menu.hidden))
document.addEventListener('click',e=>{if(!op.contains(e.target))showMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){showMenu(false);op.focus()}})
matchMedia('(min-width:921px)').addEventListener('change',()=>showMenu(false))
many('[data-key]').forEach((b,i,set)=>b.onclick=()=>{
 for(let j of set)j.setAttribute('aria-pressed',j===b)
 $('.feature').dataset.color=b.dataset.key
 $('.code').textContent=i?'K68':'K81'
 $('#reason').textContent=i?'雾白　/　五排紧凑，保留方向键':'夜蓝　/　独立功能排，右上旋钮'
 many('.key').forEach((n,j)=>n.setAttribute('aria-hidden',i!==j))
})
many('[data-card]').forEach((b,i,set)=>b.onclick=()=>{
 for(let j of set)j.setAttribute('aria-pressed',j===b)
 many('.pair').forEach((p,j)=>p.hidden=i!==j)
})
const checks=many('.checks input')
checks.forEach(x=>x.onchange=()=>$('.checks output').textContent=checks.filter(c=>c.checked).length+' / '+checks.length)
const dlg=$('#film'),v=dlg.querySelector('video')
let current='',wide=false
function film(keep=false){
 const t=keep?v.currentTime:0
 dlg.dataset.port=!wide
 const name=current+'-'+(wide?'wide':'tall')+'.mp4'
 v.muted=true;v.src='assets/'+name
 v.onloadedmetadata=()=>{if(t)v.currentTime=t}
 $('#filmfile').href='assets/'+name
 $('.flip').textContent=wide?'看竖版':'看横版'
 v.play().catch(()=>{})
}
many('[data-movie]').forEach(b=>b.onclick=()=>{
 current=b.dataset.movie;wide=innerWidth>690||innerWidth>innerHeight
 dlg.querySelector('strong').textContent=b.textContent.replace('▶','')
 dlg.showModal();film()
})
$('.flip').onclick=()=>{wide=!wide;film(true)}
$('.close').onclick=()=>dlg.close()
dlg.onclose=()=>{v.pause();v.removeAttribute('src');v.load()}
dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)v.pause()})
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('arrive');io.unobserve(e.target)}},{rootMargin:'0px 0px 30px 0px'})
 many('.project,.twocol article,.reading .headline,.labrow').forEach(n=>{if(n.getBoundingClientRect().top>innerHeight)io.observe(n)})
}
})()