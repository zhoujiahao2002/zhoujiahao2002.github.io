(()=>{
const $=s=>document.querySelector(s),list=s=>[...document.querySelectorAll(s)]
const pref=matchMedia('(prefers-reduced-motion:reduce)'),path='assets/tinbai/',cl=x=>Math.max(0,Math.min(1,x))
const steps=[
['贴着盘沿，收成一圈。','提梁沿着水盘外缘放平，留出完整的饮水面。蓝色标出可握持的位置。','front'],
['停水后，提梁竖起。','看两侧的转轴。提梁从贴合盘沿转到直立，水箱仍坐在底座上。','hinge'],
['拿走水箱，底座留在原位。','水盘和泵芯跟随水箱上移，电源线连着底座，留在桌面上。','separate'],
['沿中轴，分成四层。','从上到下依次为水盘与提梁、泵芯、透明水箱和供电底座。此处为结构示意，不代表实际拆洗顺序。','air']]
const frame=$('.frame'),range=$('input'),tabs=list('.tabs button'),region=$('.reveal')
let section=-1,pos=0,goal=0,engine=null,active=false,failed=false,stamp=0,task,prev,spin=0,hold=0
function paint(){
 let i=pos<.16?0:pos<.48?1:pos<.779?2:3
 if(i!==section){
  section=i
  $('.step b').textContent=steps[i][0];$('.step p').textContent=steps[i][1]
  $('#still').src=path+steps[i][2]+'.webp';$('#still').alt=steps[i][0]
  $('#mode').textContent=(failed?'静帧 · ':'')+(i===3?'分层示意':'动作演示')
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 }
 range.value=Math.round(pos*1000);range.setAttribute('aria-valuetext',steps[i][0])
 if(engine){
  engine.draw(pos,spin)
  frame.classList.add('live')
 }
}
function tick(now){
 task=0
 let dt=Math.min(54,now-(prev||now-20));prev=now
 const diff=goal-pos
 pos=pref.matches||Math.abs(diff)<.0006?goal:pos+diff*(1-Math.exp(-dt/108))
 if(!pref.matches)spin+=dt/1000
 paint()
 if(pos!==goal||(engine&&active&&!pref.matches&&pos<.124&&!document.hidden))run()
}
function run(){if(!task)task=requestAnimationFrame(tick)}
function jump(x){hold=scrollY;stamp=1;goal=x;run()}
tabs.forEach((b,i)=>b.onclick=()=>jump([0,.31,.63,1][i]))
range.oninput=()=>{jump(+range.value/1000);pos=goal;paint()}
function follow(){
 if(pref.matches||getComputedStyle($('.pin')).position!=='sticky'||(stamp&&Math.abs(scrollY-hold)<20))return
 stamp=0
 const r=region.getBoundingClientRect(),v=-r.top/(r.height-$('.pin').offsetHeight)
 goal=cl((v-.07)/.85);if(active||pos!==goal)run()
}
function fallback(){
 failed=true;frame.classList.remove('live');engine=null;section=-1;paint()
}
function fit(){if(engine){engine.fit();paint()}follow()}
window.addEventListener('scroll',follow,{passive:true})
window.addEventListener('resize',fit)
pref.addEventListener('change',()=>{if(pref.matches)goal=pos;run()})
const watch=new IntersectionObserver(rows=>{active=rows[0].isIntersecting;if(active)run()})
watch.observe(frame)
window.tbStart=async fn=>{try{engine=await fn($('#model'));fit();run()}catch{fallback()}}
$('#model').addEventListener('webglcontextlost',fallback)
const loader=new IntersectionObserver(entries=>{
 if(!entries[0].isIntersecting)return
 loader.disconnect()
 if(!document.createElement('canvas').getContext('webgl2'))return fallback()
 const s=document.createElement('script');s.src=path+'layers.js';s.onerror=fallback;document.body.append(s)
},{rootMargin:'500px'})
loader.observe(frame);paint();follow()
const features=list('.selector button'),pic=$('figure img')
features.forEach((b,i)=>b.onclick=()=>{
 features.forEach(x=>x.setAttribute('aria-pressed',x===b))
 pic.src=path+b.dataset.img+'.webp';pic.alt=b.querySelector('strong').textContent
 $('figure i').textContent='0'+(i+1)+' / 03'
 if(!pref.matches)pic.animate([{opacity:.55,transform:'translateX(-7px)'},{}],{duration:460,easing:'ease-out'})
})
features[0].setAttribute('aria-pressed','true')
const modal=$('dialog'),film=$('video'),dl=$('#download'),flip=$('#flip'),img=$('dialog img')
let tall=false
const local=location.protocol==='file:';if(local){dl.removeAttribute('download');dl.target='_blank';dl.rel='noopener'}
function play(keep){
 const seek=keep?film.currentTime:0
 film.hidden=flip.hidden=false;img.hidden=true
 const src='assets/tinbai-'+(tall?'tall':'wide')+'.mp4'
 dl.href=src;dl.textContent=local?'打开原片 ↗':'保存原片 ↓'
 flip.textContent=tall?'切到横版':'切到竖版'
 $('dialog strong').textContent='汀白　/　'+(tall?'9∶16':'16∶9')
 film.src=src;film.onloadedmetadata=()=>{if(seek)film.currentTime=seek}
 film.play().catch(()=>{})
}
list('.watch').forEach(b=>b.onclick=()=>{tall=innerHeight>innerWidth;modal.showModal();play(false)})
flip.onclick=()=>{tall=!tall;play(true)}
$('#close').onclick=()=>modal.close()
modal.onclose=()=>{film.pause();film.removeAttribute('src');film.load();img.removeAttribute('src')}
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
list('.post button').forEach((b,i)=>b.onclick=()=>{
 film.hidden=flip.hidden=true;img.hidden=false;img.src=dl.href=path+'poster'+(i+1)+'.jpg'
 dl.textContent=local?'打开原图 ↗':'保存海报 ↓';$('dialog strong').textContent='汀白　/　0'+(i+1);modal.showModal()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause();else run()})
})()