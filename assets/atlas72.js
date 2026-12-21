(()=>{
const dlg=document.querySelector('#atlas72'),trigger=document.querySelector('.index72'),rm=matchMedia('(prefers-reduced-motion:reduce)')
if(!dlg||!trigger)return
const closeBtn=dlg.querySelector('button'),bar=dlg.querySelector('.a-top'),rows=[...dlg.querySelectorAll('.a-row')]
let motion,closing=false,start=null,dy=0
function move(a,b,enter){
 motion?.cancel()
 if(rm.matches||!dlg.animate)return
 const frames=Array.from({length:42},(_,i)=>{
 const u=i/41,t=u*.61,f=enter?1-Math.exp(-9*t)*(Math.cos(9.5*t)+9/9.5*Math.sin(9.5*t)):u*u
 return {transform:'translateY('+(i===41?b:a+(b-a)*f)+'px)'}
 })
 motion=dlg.animate(frames,{duration:enter?610:210,easing:'linear'})
 return motion.finished.catch(()=>{})
}
function open(){
 closing=false;dlg.showModal();trigger.setAttribute('aria-expanded','true');dlg.scrollTop=0;move(dlg.offsetHeight,0,true)
 if(!rm.matches)rows.forEach((r,i)=>r.animate([{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,delay:75+36*i,fill:'backwards',easing:'ease-out'}))
}
async function shut(immediate=false){
 if(!dlg.open)return
 if(closing&&!immediate)return
 closing=true
 if(!immediate)await move(dy,dlg.offsetHeight+20,false)
 motion?.cancel();dlg.style.transform='';dy=0;start=null;trigger.setAttribute('aria-expanded','false');dlg.close();closing=false
}
trigger.onclick=open;closeBtn.onclick=()=>shut()
dlg.addEventListener('cancel',e=>{e.preventDefault();shut()})
dlg.addEventListener('click',e=>{
 if(e.target.closest('a'))shut(true)
 else if(e.target===dlg&&e.clientY<dlg.getBoundingClientRect().top)shut()
})
bar.onpointerdown=e=>{
 if(e.target.closest('button')||e.button!==0||closing)return
 start=e.clientY;dy=0;motion?.cancel();bar.setPointerCapture(e.pointerId)
}
bar.onpointermove=e=>{if(start===null||closing)return;dy=Math.max(0,e.clientY-start);dlg.style.transform='translateY('+dy+'px)'}
function release(e){if(start===null)return;start=null;if(dy>76&&e.type!=='pointercancel')shut();else{dlg.style.transform='';move(dy,0,true);dy=0}}
bar.onpointerup=bar.onpointercancel=release
const chapters=[...document.querySelectorAll('main>.opening62')],links=[...document.querySelectorAll('.navlinks a[href^="#chapter-"]')]
if(chapters.length===5){
 let idx=-2,busy=false
 const apply=()=>{
 busy=false
 const here=chapters.reduce((a,q,i)=>q.getBoundingClientRect().top<=innerHeight*.46?i:a,-1)
 if(here===idx)return
 idx=here;rows.forEach((r,i)=>r.classList.toggle('current',i===idx))
 links.forEach((a,i)=>{if(i===idx)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 trigger.textContent=idx<0?'五章目录':'目录 0'+(idx+1)
 }
 const tick=()=>{if(!busy){busy=true;requestAnimationFrame(apply)}}
 addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick,{passive:true});apply()
}
const obs=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(!e.isIntersecting)return
 obs.unobserve(e.target)
 if(rm.matches||!e.target.animate)return
 const g=e.target.dataset.in72,frames={
  split:[{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0)'}],
  fold:[{transform:'perspective(800px) rotateX(-8deg)',opacity:.28},{transform:'none',opacity:1}],
  proof:[{transform:'translateX(-15px)',opacity:0},{transform:'none',opacity:1}],
  print:[{clipPath:'inset(0 0 95% 0)'},{clipPath:'inset(0 0 0 0)'}],
  water:[{opacity:.14,transform:'translateY(15px)'},{opacity:1,transform:'none'}]
 }
 e.target.animate(frames[g],{duration:570,easing:'cubic-bezier(.22,.68,.2,1)'})
}),{threshold:.08})
document.querySelectorAll('[data-in72]').forEach(x=>obs.observe(x))
})()