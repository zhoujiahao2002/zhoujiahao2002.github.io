import {model,scrub,tween,clamp,ease,RM} from '../matter61.js'
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s))
const ids=['tea','yuzu','wood'],names=['白茶','青柚','乌木'],times=['07:30','13:00','21:30']
const motifs=['半轮日出，水面下排着七道细纹。','一枚青柚，切开是十六瓣果肉。','月弧旁边，六道竖线从细到粗。']
const base=new URL('.',import.meta.url)
const urlFor=k=>new URL(k+'.webp',base).href
const asset=k=>new URL('../'+k+'.webp',base).href
const pickFromURL=()=>Math.max(0,ids.indexOf(new URL(location.href).searchParams.get('scent')))
const seqs=new Map()
const gift=$('.openSet'),giftText=gift.firstChild
// Each numbered frame is a fresh camera render. Keep only a small moving window decoded.
class Sequence{
 constructor(figure){
  this.el=figure;this.name=figure.dataset.name;this.isGift=this.name==='lid';this.slot=$('.stage',figure);this.img=$('img',this.slot)
  this.slider=$('input',figure);this.play=$('.play',figure);this.current=0;this.shown=0;this.images=new Map();this.running=false;this.raf=0
  this.canvas=document.createElement('canvas');this.canvas.setAttribute('aria-hidden','true');this.canvas.hidden=true
  this.slot.append(this.canvas);this.ctx=this.canvas.getContext('2d')
  this.slider.oninput=()=>{const n=+this.slider.value;this.pause();this.go(n)}
  if(this.isGift)gift.onclick=()=>this.toggle()
  else{
   this.play.onclick=()=>this.toggle()
   $('.undo',figure).onclick=()=>{this.pause();this.go(0)}
  }
  scrub(this.slot,()=>this.current,(n,x)=>{this.pause();this.go(n+32*x/(this.slot.clientWidth*.7))})
  this.sync()
 }
 sync(){
  let n=this.current
  this.el.style.setProperty('--step',(n*3.125)+'%')
  this.slider.value=n;this.slider.style.setProperty('--v',n*100/32+'%')
  this.slider.setAttribute('aria-valuetext',Math.round(n/32*100)+'%')
  if(this.isGift){
   giftText.textContent=this.running?'暂停':n>=32?'合上礼盒':'打开礼盒'
   gift.setAttribute('aria-pressed',String(n>=32))
   $('.stage img',this.el).alt=n>=32?'打开的礼盒，白茶、青柚、乌木依序并排':'一日三香三瓶礼盒'
  }else{
   const text=this.running?'暂停':n===32?'倒放场景':this.el.dataset.action
   $('span',this.play).textContent=text;this.play.setAttribute('aria-label',text);this.play.classList.toggle('playing',this.running)
  }
 }
 pause(){this.running=false;cancelAnimationFrame(this.raf);this.sync()}
 toggle(){
  if(this.running){this.pause();return}
  const dir=this.current===32?-1:1
  if(RM.matches){this.go(dir>0?32:0);return}
  this.running=true;this.sync()
  let last=0
  const step=t=>{
   if(!this.running)return
   if(t-last>48&&this.current===this.shown){
    if(this.current+dir<0||this.current+dir>32){this.pause();return}
    last=t;this.go(this.current+dir)
   }
   this.raf=requestAnimationFrame(step)
  }
  this.raf=requestAnimationFrame(step)
 }
 frame(n){
  if(n<1||n>32)return
  if(this.images.has(n))return this.images.get(n)
  const im=new Image()
  im.onload=()=>{if(n===this.current)this.draw(im,n)}
  im.onerror=()=>{
   this.images.delete(n)
   if(n!==this.current)return
   this.pause();this.current=this.shown;this.sync()
   let msg=$('.failed',this.el)
   if(!msg){msg=document.createElement('p');msg.className='failed';msg.setAttribute('role','status');this.el.append(msg)}
   msg.textContent='这一帧未载入，请重试。'
  }
  this.images.set(n,im);im.src=urlFor(this.isGift&&n===32?'opened':this.name+String(n).padStart(2,'0'))
  return im
 }
 draw(im,n){
  if(this.canvas.width!==im.naturalWidth){
   this.canvas.width=im.naturalWidth;this.canvas.height=im.naturalHeight
  }
  this.ctx.drawImage(im,0,0);this.canvas.hidden=false;this.shown=n
  $('.failed',this.el)?.remove()
 }
 go(value){
  const n=clamp(Math.round(value),0,32),dir=n<this.current?-1:1
  this.current=n;this.sync()
  if(!n){this.canvas.hidden=true;this.shown=0;$('.failed',this.el)?.remove()}
  else{
   const im=this.frame(n)
   if(im.complete&&im.naturalWidth)this.draw(im,n)
  }
  for(let i=1;i<=4;i++)this.frame(n+dir*i)
  for(let i of this.images.keys())if(Math.abs(i-n)>5)this.images.delete(i)
 }
}
for(const f of all('.sequence'))seqs.set(f,new Sequence(f))
const bodies=all('.story'),bodyModel=$('.s61-bottle'),still=$('[data-still61]')
let index=pickFromURL(),visible=false,angle=0,cancel=()=>{},mode='still'
const state={spin:0,pull:1,press:0,lean:0}
const bottle=model(bodyModel,ids[index],state,v=>{mode=v;describe()})
function describe(){
 $('.mode').textContent=names[index]+' · '+({webgl:'实时 3D',frames:'多角度渲染',still:'泵瓶'}[mode])
}
function paint(a){
 angle=((a+180)%360+360)%360-180
 bodyModel.setAttribute('aria-valuenow',Math.round(angle))
 $('.turnscale').style.setProperty('--bearing',((angle+180)/3.6)+'%')
 state.spin=angle*Math.PI/(180*1.232)
 $('.turn span').textContent=Math.abs(angle)>4?'回到正面':'转至侧面'
 bottle.paint()
}
function stop(){cancel();state.press=0}
function turn(to){stop();let from=angle;cancel=tween(620,t=>paint(from+(to-from)*ease(t)))}
$('.turn').onclick=()=>turn(Math.abs(angle)>4?0:90)
bodyModel.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
 e.preventDefault();turn(({Home:0,End:179,ArrowLeft:angle-15,ArrowRight:angle+15})[e.key])
}
scrub(bodyModel,()=>angle,(a,x)=>{stop();paint(a+260*x/bodyModel.clientWidth)})
$('.press').onclick=()=>{
 stop()
 const start=angle
 if(RM.matches){paint(0);state.press=1;bottle.paint();let timer=setTimeout(()=>{state.press=0;bottle.paint()},550);cancel=()=>clearTimeout(timer);return}
 cancel=tween(1100,t=>{
  const pre=Math.abs(start)>4?.28:0,k=clamp((t-pre)/(1-pre),0,1)
  state.press=ease(Math.min(1,k/.34))-ease(clamp((k-.55)/.45,0,1))
  paint(pre?start*(1-ease(Math.min(1,t/pre))):0)
 })
}
const cut=$('.carton input')
cut.oninput=()=>{
 $('.carton').style.setProperty('--cut',cut.value+'%')
 cut.setAttribute('aria-valuetext','瓶身可见 '+cut.value+'%')
}
cut.oninput()
function choose(next,push=true){
 const last=index
 index=(next+3)%3
 const outgoing=bodies[last]
 const rect=outgoing.getBoundingClientRect()
 const ritual=$('#ritual')
 ritual.querySelector('.afterlight')?.remove()
 if(push&&last!==index&&!RM.matches&&rect.y<innerHeight&&rect.bottom>0){
  const layer=document.createElement('div')
  layer.className='afterlight '+ids[last]
  layer.setAttribute('aria-hidden','true')
  const poster=document.createElement('img')
  const stage=$('.stage',outgoing)
  const from=stage.getBoundingClientRect()
  const ref=$('img',stage)
  poster.src=ref.src;poster.alt=''
  Object.assign(poster.style,{position:'absolute',top:(from.top-ritual.getBoundingClientRect().top)+'px',left:(from.x-rect.x)+'px',width:from.width+'px',height:from.height+'px'})
  layer.append(poster)
  ritual.append(layer)
  layer.animate([{opacity:.82},{opacity:0}],{duration:420,easing:'ease-out',fill:'both'}).finished.then(()=>layer.remove())
 }
 const key=ids[index],name=names[index]
 document.body.dataset.scent=key
 for(const [i,el] of bodies.entries()){
  if(i!==index)seqs.get($('.sequence',el)).pause()
  el.hidden=i!==index
 }
 all('.choose').forEach((b,i)=>i===index?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))
 all('[data-set]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
 $('.switcher span').textContent=['早间','午间','夜间'][index]+'　0'+(index+1)+' / 03'
 $('.switcher').style.setProperty('--current',index)
 $('.pumpName').textContent=name;$('.pump img').src=urlFor('pump-'+key);$('.pump img').alt=name+'弧形宽按面和竖纹泵座';$('.motif').textContent=motifs[index];$('.name').textContent=name
 for(const [sel,part,alt] of [['.packed','both','开窗纸盒'],['.unpacked','bare','瓶身']]){
  $(sel).src=asset('h61-'+key+'-'+part);$(sel).alt=name+alt
 }
 stop();still.src=asset('scent61-'+key);still.alt=name+'泵瓶';mode='still';describe()
 angle=0;state.spin=0
 if(visible||bottle.live)bottle.change(key)
 paint(0)
 if(push){const u=new URL(location.href);u.searchParams.set('scent',key);history.replaceState(null,'',u)}
}
choose(index,false)
all('[data-pick]').forEach((a,i)=>a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault();choose(i);location.hash='ritual';$('#ritual').scrollIntoView()
})
all('[data-set]').forEach((b,i)=>b.onclick=()=>choose(i))
$('.switcher .prev').onclick=()=>choose(index-1)
$('.switcher .next').onclick=()=>choose(index+1)
window.addEventListener('popstate',()=>{if(pickFromURL()!==index)choose(pickFromURL(),false)})
const observe=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(e.target===bodyModel){
   visible=e.isIntersecting
   if(visible&&(!bottle.live||bottle.prod!==ids[index]))bottle.change(ids[index])
  }else if(!e.isIntersecting)seqs.get(e.target).pause()
 }
},{rootMargin:'120px 0px'})
observe.observe(bodyModel);for(const el of seqs.keys())observe.observe(el)
document.addEventListener('visibilitychange',()=>{if(document.hidden)seqs.forEach(s=>s.pause())})
RM.addEventListener('change',()=>seqs.forEach(s=>s.pause()))
const modal=$('dialog')
let poster=0
function show(n){
 poster=(n+3)%3
 const text=times[poster]+'　'+names[poster]
 $('#posterTitle').textContent=text
 $('.poster').src='assets/hours/'+ids[poster]+'-kv.webp'
 $('.poster').alt=text+' · 香氛沐浴露海报'
 $('a',modal).href='assets/hours/'+ids[poster]+'-kv.png'
}
all('[data-poster]').forEach((a,i)=>a.onclick=e=>{
 if(!modal.showModal||e.ctrlKey||e.metaKey)return
 e.preventDefault();seqs.forEach(s=>s.pause());show(i);modal.showModal()
})
$('.prev',modal).onclick=()=>show(poster-1)
$('.next',modal).onclick=()=>show(poster+1)
$('.close',modal).onclick=()=>modal.close()
modal.onkeydown=e=>{if(e.key==='ArrowLeft')show(poster-1);if(e.key==='ArrowRight')show(poster+1)}
modal.onclick=e=>{const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
let touchStart
modal.ontouchstart=e=>{touchStart=e.touches[0].clientX}
modal.ontouchend=e=>{let dx=e.changedTouches[0].clientX-touchStart;if(Math.abs(dx)>55)show(poster-Math.sign(dx))}
const nav=all('nav a')
function highlight(){
 $('header').classList.toggle('past',scrollY>32)
 let active=nav.filter(a=>$(a.hash).getBoundingClientRect().top<=window.innerHeight*.32).at(-1)
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)active=nav.at(-1)
 nav.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',highlight,{passive:true});highlight()