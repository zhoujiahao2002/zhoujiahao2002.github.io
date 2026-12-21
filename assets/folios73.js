(()=>{
'use strict'
const q=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)]
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x))
const rm=matchMedia('(prefers-reduced-motion:reduce)'),paused=()=>rm.matches||document.documentElement.classList.contains('hold62')
const presses=new WeakMap()
const scenes=new Map(),active=new Set()
let raf=0
function frame(){
 raf=0
 for(const el of active){
  const box=el.getBoundingClientRect(),s=scenes.get(el)
  const u=clamp((innerHeight-box.top)/(innerHeight+box.height))
  const stuck=el.classList.contains('hold73')
  s.run(stuck?clamp((60-box.top)/Math.max(1,box.height-innerHeight+60)):smooth((u-.18)/.61),u)
 }
}
const tick=()=>{if(!raf)raf=requestAnimationFrame(frame)}
const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)active.add(e.target);else active.delete(e.target)}tick()},{rootMargin:'120px 0px'})
function watch(el,run){scenes.set(el,{run});io.observe(el)}
addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);rm.addEventListener('change',tick)
new MutationObserver(tick).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
// Damped perspective shelf and tactile choice feedback, sampled only during interaction.
function settle(node,from,to,w=17,z=.78,ms=560){
 if(paused()||!node.animate)return
 const d=w*Math.sqrt(1-z*z)
 const frames=Array.from({length:37},(_,i)=>{let t=ms*.001*i/36,f=i===36?1:1-Math.exp(-w*z*t)*(Math.cos(d*t)+w*z/d*Math.sin(d*t))
 return {transform:to(from,f)}})
 presses.get(node)?.cancel();presses.set(node,node.animate(frames,{duration:Math.min(ms,340),easing:'linear'}))
}
function tabs(arr,i){arr.forEach((n,j)=>n.setAttribute('aria-pressed',String(i===j)))}
function proof(){
 const el=q('#roast'),bar=q('.wipe73 input',el),grid=q('.mosaic',el),actions=all('.options button',el),rev=q('.revision',el)
 const tiles=all('figure',grid)
 function change(v){
  grid.style.setProperty('--cut73',v+'%');grid.classList.toggle('half73',v>0&&v<100)
  bar.value=v;bar.setAttribute('aria-valuetext','新标题占 '+v+'%')
  tabs(actions,v===100?1:v===0?0:-1)
  for(const t of tiles.slice(0,3)){
   q('.before',t).setAttribute('aria-hidden',String(v===100))
   q('.after',t).setAttribute('aria-hidden',String(!v))
  }
  actions.forEach((b,i)=>b.classList.toggle('partial74',v>0&&v<100))
  const label=q('.wipe73 output',el)
  label.value=v+'%'
  rev.textContent=v===0?'原稿　/　三张物料共用「慢焙时刻」。':v===100?'改稿　/　方图换成两行，无字场景保留。':'拖动对照　/　左侧是新标题，右侧是原稿。'
 }
 actions.forEach((b,i)=>b.addEventListener('click',()=>change(i*100)))
 bar.addEventListener('input',()=>change(+bar.value))
 change(0)
 watch(grid,(p,u)=>{
  const x=paused()?0:1-smooth((u-.08)/.27)
  tiles.forEach((n,i)=>n.style.setProperty('--lift73',x*(i%2?1:-1)))
 })
}
function fold(){
 const el=q('#register'),panel=q('.adjust',el),svg=q('svg',panel),range=q('.fold73 input',el),btn=q('.fold73 button',el),label=q('.fold73 span',el)
 const ns='http://www.w3.org/2000/svg'
 const shape=(parent,name,attrs)=>{const n=document.createElementNS(ns,name);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);parent.append(n);return n}
 const model=shape(svg,'g',{class:'net73','stroke-width':1.3,stroke:'#363531','stroke-linejoin':'round'})
 const edges=[50,92,170,234,312,373],hinges=[-1,0,1,2,3]
 const parts=hinges.map((_,i)=>shape(model,'polygon',{fill:['#dfdad0','#fffdf6','#d9d5ce','#f4efe5','#bcb9b2'][i]}))
 const outline=shape(model,'polygon',{fill:'none',stroke:'#815333','stroke-dasharray':'3 2'})
 const win=shape(model,'polygon',{fill:'#264f9b','fill-opacity':.19,stroke:'#204582','stroke-width':2})
 const guides=edges.slice(1,-1).map(()=>shape(model,'line',{'stroke-dasharray':'2 2',stroke:'#746c61'}))
 let lock=false,last=-1,request=0,dest=null
 const fit=q('.adjust label input',el)
 function render(f){
  q('.checks b',el).textContent=f>.5?'折起侧墙':'展开盒面'
  last=f;range.value=Math.round(f*100);btn.setAttribute('aria-pressed',String(f>.5));btn.textContent=f>.5?'看刀版':'折起看'
  label.textContent=f>.995?'已折起':f<.005?'已展开':Math.round(f*90)+'°'
  range.setAttribute('aria-valuetext','侧墙折起 '+Math.round(f*90)+' 度')
  svg.classList.toggle('folded73',f>.001)
  if(f<=.001)return
  let a=f*Math.PI/2,turn=.49*f,co=Math.cos(turn),si=Math.sin(turn)
  let flips=hinges.map(k=>k*a)
  const joints=[[92-42*Math.cos(a),42*Math.sin(a)],[92,0]]
  for(let i=1;i<5;i++){const [x,z]=joints[i],l=edges[i+1]-edges[i];joints.push([x+l*Math.cos(flips[i]),z+l*Math.sin(flips[i])])}
  function xy(i,x,y){
   let dx=joints[i][0]+x*Math.cos(flips[i])-131,dz=joints[i][1]+x*Math.sin(flips[i])
   return [131+f*68+co*dx+si*dz, y+f*(12+.13*dx-.24*dz)]
  }
  const order=[]
  for(let i=0;i<5;i++){
   let w=edges[i+1]-edges[i],g=i===1||i===3,pts=[[0,76],...(g?[[39,36]]:[]),[w,76],[w,151],...(g?[[w-13,151+17*Math.cos(a)],[12,151+17*Math.cos(a)]]:[]),[0,151]]
   parts[i].setAttribute('points',pts.map(v=>xy(i,...v)).join(' '))
   order.push([i,(joints[i][1]+joints[i+1][1])*co-(joints[i][0]+joints[i+1][0])*si])
   if(i){const [x1,y1]=xy(i,0,76),[x2,y2]=xy(i,0,151);for(const [k,v]of Object.entries({x1,y1,x2,y2}))guides[i-1].setAttribute(k,v)}
  }
  order.sort((a,b)=>b[1]-a[1]).forEach(([i])=>{model.append(parts[i]);if(i)model.append(guides[i-1]);if(i===1)model.append(outline,win)})
  const box=(p,x,y,w,h)=>p.setAttribute('points',[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(v=>xy(1,...v)).join(' '))
  let v=Number(fit.value)/100
  box(outline,4,91,67,35);box(win,4+12*v,91+8*v,67-21*v,35+2*v)
 }
 fit.addEventListener('input',()=>render(Math.max(0,last)))
 range.addEventListener('pointerdown',()=>{lock=true;dest=null;cancelAnimationFrame(request)})
 range.oninput=()=>{lock=true;dest=null;cancelAnimationFrame(request);render(range.value/100)}
 btn.onclick=()=>{
  lock=true;cancelAnimationFrame(request);let from=Number(range.value)/100,end=dest===null?(from>.5?0:1):1-dest,start=performance.now();dest=end
  function step(t){let u=paused()?1:clamp((t-start)/(200+300*Math.abs(end-from)));render(from+(end-from)*smooth(u));if(u<1)request=requestAnimationFrame(step);else dest=null}
  step(start)
 }
 el.addEventListener('resume74',()=>{cancelAnimationFrame(request);lock=false;dest=null;tick()})
 watch(el,(p,u)=>{if(!lock)render(paused()?0:1-smooth((p-.1)/.68))})
}
function cities(){
 const el=q('#streets'),stage=q('.streetlist',el),fig=all('figure',stage),tabs73=all('[data-place]',el),toggle=q('.switch73',el)
 const names=['哥伦比亚','巴西','埃塞俄比亚','危地马拉']
 const captions=['黄色外墙夹住街道，尽头的钟楼接住视线。','两侧树冠向中间合拢，给街心雕像留出天空。','让石柱穿过树影，在明亮的路面上标出远近。','两侧屋檐向塔楼收束，暖色墙面衬出远处的蓝天。']
 let user=false,index=-1,table=false,start
 function draw(i,animate=false){
  index=i;tabs(tabs73,table?-1:i)
  q('.caption73 b',el).textContent=table?'四国街景':names[i]
  q('.caption73 p',el).textContent=table?'沿同一条透视线，对比四座地标在画面中的位置。':captions[i]
  const r=stage.getBoundingClientRect(),mobile=r.width<680
  const delta=mobile?.37:.219
  fig.forEach((node,n)=>{
    const d=n-i
    const x=(n-1.5)*delta*.85+d*delta*.15
    const pos=mobile?d*.47:x+.041*Math.sign(d)
    const t='translate3d('+pos*r.width+'px,0,'+(-Math.abs(d)*(mobile?72:97))+'px) rotateY('+(-Math.sign(d)*(mobile?43:37))+'deg)'
    const prev=node.getAnimations().some(a=>a.id==='shelf')?getComputedStyle(node).transform:node.style.transform;node.getAnimations().filter(a=>a.id==='shelf').forEach(a=>a.cancel());presses.get(node)?.cancel()
    node.style.transform=table?'none':t;node.style.zIndex=10-Math.abs(d)
    node.classList.toggle('main73',table||!d)
    if(animate&&!table&&prev&&prev!=='none'&&prev!==t&&!paused()&&node.animate){
     node.getAnimations().filter(x=>x.id==='shelf').forEach(x=>x.cancel())
     node.animate([{transform:prev},{transform:t}],{id:'shelf',duration:440,easing:'cubic-bezier(.17,.78,.24,1.04)'})
    }
  })
 }
 function choose(n,manual){
  if(manual){user=true;el.dispatchEvent(new Event('select74'))}
  let was=table;table=false;toggle.textContent='并排比较';toggle.setAttribute('aria-pressed','false')
  el.classList.remove('table73')
  draw(Math.max(0,Math.min(3,n)),!was)
  if(was)settle(stage,null,(_,v)=>'perspective(1000px) rotateX('+(1-v)*13+'deg)')
 }
 tabs73.forEach((b,i)=>b.onclick=()=>choose(i,true))
 toggle.onclick=()=>{
  if(table)return choose(index,true)
  user=table=true;el.classList.add('table73');toggle.textContent='立体翻看';toggle.setAttribute('aria-pressed','true');draw(index)
  fig.forEach((n,i)=>settle(n,null,(_,v)=>'perspective(850px) rotateY('+((1-v)*(i-1.5)*26)+'deg)'))
 }
 let ignore=0
 stage.addEventListener('pointerdown',e=>{if(!table&&e.isPrimary)start=[e.clientX,e.clientY]})
 stage.addEventListener('pointercancel',()=>start=null)
 stage.addEventListener('pointerdown',e=>{if(start&&e.target.setPointerCapture) e.target.setPointerCapture(e.pointerId)})
 stage.addEventListener('lostpointercapture',()=>start=null)
 stage.addEventListener('keydown',e=>{if(e.key==='Escape')start=null})
 stage.addEventListener('dragstart',e=>e.preventDefault())
 stage.addEventListener('pointerup',e=>{
  if(!start||table)return
  let dx=e.clientX-start[0],dy=e.clientY-start[1];start=null
  if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)*1.4){ignore=performance.now()+400;choose(index-Math.sign(dx),true)}
 })
 stage.addEventListener('click',e=>{
  let i=fig.indexOf(e.target.closest('figure'))
  if(performance.now()<ignore||(!table&&i>=0&&i!==index&&e.detail)){e.preventDefault();e.stopImmediatePropagation();if(performance.now()>=ignore)choose(i,true)}
 },true)
 stage.addEventListener('focusin',e=>{let i=fig.indexOf(e.target.closest('figure'));if(i>=0&&!table&&e.target.matches(':focus-visible'))choose(i,true)})
 choose(0,false)
 new ResizeObserver(()=>draw(index)).observe(stage)
 el.addEventListener('resume74',()=>{user=false;choose(0,false);tick()})
 watch(el,(p,u)=>{if(user||paused())return;let i=Math.min(3,Math.floor(4*clamp((u-.25)/.51)));if(i!==index)choose(i,false)})
}
function hills(){
 const el=q('#illustration'),btn=q('.relief73',el),frame=q('.hill-frame',el),svg=q('svg',frame)
 const layers=all('.ridge',svg)
 if(layers.length!==4){btn.hidden=true;return}
 const plates=document.createElement('div')
 plates.className='plates73';plates.setAttribute('aria-hidden','true')
 for(const [i,g] of layers.entries()){
  g.id='mountain73-'+i
  const pic=document.createElementNS(svg.namespaceURI,'svg')
  pic.setAttribute('viewBox','0 0 700 510')
  const use=document.createElementNS(svg.namespaceURI,'use')
  use.setAttribute('href','#'+g.id);use.setAttribute('transform',g.parentElement.getAttribute('transform')||'');pic.append(use);plates.append(pic)
 }
 frame.append(plates)
 const tools=btn.parentElement,note=q('.craft-note',tools),caption=q('.craft-work figcaption',el)
 const mq=matchMedia('(max-width:920px)')
 function fitTools(){
  if(mq.matches)caption.append(btn)
  else tools.insertBefore(btn,note)
 }
 mq.addEventListener('change',fitTools);fitTools()
 let user=false,opened=false
 function pose(p){
  frame.classList.toggle('open73',p>.005);opened=p>.36
  btn.setAttribute('aria-pressed',String(opened));btn.textContent=opened?'合回山景':'拆看四层山脊'
  const w=frame.clientWidth
  Array.from(plates.children).forEach((n,i)=>{
   n.style.transform='translate3d('+((i-1.5)*w*.052*p)+'px,'+((i-1.5)*w*.028*p)+'px,'+((i-1.5)*w*.061*p)+'px) rotateY('+(-25*p)+'deg) rotateX('+(14*p)+'deg) scale('+(1-.25*p)+')'
  })
 }
 let amount=0,id=0,target=null
 function set(v){amount=v;pose(v)}
 btn.onclick=()=>{
  user=true
  cancelAnimationFrame(id)
  const goal=target===null?(opened?0:1):1-target,initial=amount,start=performance.now();target=goal
  function move(t){let u=paused()?1:clamp((t-start)/560);set(initial+(goal-initial)*smooth(u));if(u<1)id=requestAnimationFrame(move);else target=null}
  move(start)
 }
 new ResizeObserver(()=>pose(amount)).observe(frame)
 el.addEventListener('resume74',()=>{user=false;target=null;cancelAnimationFrame(id);tick()})
 watch(el,(p,u)=>{if(!user)set(paused()?0:smooth((u-.4)/.11)*(1-smooth((u-.52)/.11)))})
}
function tank(){
 const el=q('#tinbai72'),canvas=q('canvas',el),bar=q('input',el),actions=all('button',el),img=q('img',el),readout=q('.mode73',el)
 const states=[
 ['提梁收在盘沿。','蓝色沿着水盘绕一圈，标出握持的位置，让中间的水面保持完整。','front'],
 ['转过四分之一圈。','两端转轴留在原处。提梁从盘沿转到直立，手指可以从上方握住。','hinge'],
 ['提起水箱，电线留下。','水盘与泵芯跟着水箱一起移开，供电底座和线缆留在桌面。','separate'],
 ['沿中轴拆成四层。','从上到下是水盘与提梁、泵芯、透明水箱和底座。这里只演示结构关系。','air']]
 let engine=null,key=-1,locked=false,started=false,amount=0,id
 function fallback(){engine=null;el.classList.remove('live73');readout.textContent='静帧模式 · 四步切换'}
 function show(t){
  amount=t
  let i=t<.16?0:t<.48?1:t<.79?2:3
  if(key!==i){
   key=i;tabs(actions,i)
   q('.explain73 b',el).textContent='0'+(i+1)
   q('.explain73 h3',el).textContent=states[i][0];q('.explain73 p',el).textContent=states[i][1]
   img.src='assets/tinbai/'+states[i][2]+'.webp';img.alt=states[i][0]
   bar.setAttribute('aria-valuetext',states[i][0])
  }
  bar.value=Math.round(1000*t)
  if(engine)try{engine.draw(t,1);el.classList.add('live73');readout.textContent='3D　/　'+(key===3?'分层示意':'动作演示')}catch{fallback()}
 }
 const resize=()=>{if(engine&&canvas.clientWidth&&canvas.clientHeight){engine.fit();show(amount)}}
 new ResizeObserver(resize).observe(canvas)
 canvas.addEventListener('webglcontextlost',fallback)
 function start(){
  if(started)return;started=true
  window.tbStart=async build=>{try{engine=await build(canvas);resize()}catch{fallback()}}
  const js=document.createElement('script');js.src='assets/tinbai/layers.js';js.onerror=fallback;document.body.append(js)
 }
 bar.addEventListener('pointerdown',()=>{locked=true;cancelAnimationFrame(id)})
 bar.oninput=()=>{locked=true;cancelAnimationFrame(id);show(bar.value/1000)}
 actions.forEach((b,i)=>b.onclick=()=>{
  locked=true;cancelAnimationFrame(id)
  const from=amount,goal=[0,.32,.627,1][i],start=performance.now()
  function move(t){let u=paused()?1:clamp((t-start)/(205+Math.abs(from-goal)*510));show(from+(goal-from)*smooth(u));if(u<1)id=requestAnimationFrame(move)}
  move(start)
 })
 el.addEventListener('resume74',()=>{locked=false;cancelAnimationFrame(id);show(0);tick()})
 show(0)
 watch(el,(p,u)=>{
  start()
  if((u<.025||u>.975)&&locked){locked=false;el.classList.remove('manual74');cancelAnimationFrame(id)}
  if(!locked&&!paused()){const next=clamp((p-.055)/.89);if(Math.abs(amount-next)>.0005)show(next)}
 })
}
function pin(){
 for(const id of ['register','streets','tinbai72']){
  const el=q('#'+id),body=q('.leaf,.water73',el)
  function size(){
   const yes=!rm.matches&&body.offsetHeight<=innerHeight-58&&innerHeight>560
   el.classList.toggle('hold73',yes)
   if(yes)el.style.setProperty('--pin73',Math.max(53,(innerHeight-body.offsetHeight+55)*.5)+'px')
   tick()
  }
  new ResizeObserver(size).observe(body);addEventListener('resize',size);rm.addEventListener('change',size);size()
 }
}
for(const task of [proof,fold,cities,hills,tank,pin])try{task()}catch(e){console.error('folio',task.name,e)}
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('.print73 :is(.options,.craft-tabs,.story-steps,.scrub,.rail73,.shelf73,.fold73) button,.relief73')
 if(b)settle(b,null,(_,f)=>'scale('+(1-.045*(1-f))+')',Math.sqrt(320),14/(2*Math.sqrt(320)),480)
})
})()
