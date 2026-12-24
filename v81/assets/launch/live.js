import * as T from '../form/three.module.min.js'
import {GLTFLoader} from '../form/GLTFLoader.js'
import {RoomEnvironment} from '../form/RoomEnvironment.js'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], n=document.body.className==='n', key=n?'n':'t',reduce=matchMedia('(prefers-reduced-motion:reduce)')
const slider=$('#scrub'),play=$('#play'),dlg=$('dialog'),beats=all('[data-i]')
let id=n?'81':'tinbai',playing=false,audio,timer,step=0,raf,pos=0
const models=new Map()
function viewport(el){
 const img=el.querySelector('img'),msg=el.querySelector('span')
 let renderer,world,eye,root,drag,initial,focus,serial=0,anim,angle=0,home=0,shadow,now=''
 const draw=()=>{if(!root||!el.clientWidth||!el.clientHeight)return
  let aspect=el.clientWidth/el.clientHeight,h=Math.max(focus[1],focus[0]/aspect)
  eye.left=-h*aspect/2;eye.right=-eye.left;eye.top=h/2;eye.bottom=-eye.top;eye.updateProjectionMatrix()
  if(renderer.domElement.width!==Math.round(el.clientWidth*renderer.getPixelRatio())||renderer.domElement.height!==Math.round(el.clientHeight*renderer.getPixelRatio()))renderer.setSize(el.clientWidth,el.clientHeight,false)
  root.rotation.y=home+angle;renderer.render(world,eye)}
 new ResizeObserver(draw).observe(el)
 function init(){
  renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.85;renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  const can=renderer.domElement;el.insertBefore(can,msg);can.tabIndex=0;can.setAttribute('aria-label','拖动或按左右键旋转模型，按 Home 回正')
  world=new T.Scene();eye=new T.OrthographicCamera(-1,1,1,-1,.001,500)
  const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment();world.environment=pm.fromScene(room,.025).texture;room.dispose();pm.dispose()
  world.add(new T.HemisphereLight(0xffffff,0xaac3ef,.82));let l=new T.DirectionalLight(0xfff8ec,1.45);l.position.set(-4,9,4);world.add(l)
  can.onpointerdown=e=>{drag=e.clientX;initial=angle;can.setPointerCapture(e.pointerId)}
  can.onpointermove=e=>{if(drag===null||drag===undefined)return;angle=initial+(e.clientX-drag)*.012;draw()}
  can.onpointerup=can.onpointercancel=()=>drag=null
  can.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();angle=e.key==='Home'?0:angle+(e.key==='ArrowLeft'?-.2:.2);draw()}
  can.oncontextmenu=e=>e.preventDefault()
  can.addEventListener('webglcontextlost',()=>{can.hidden=true;img.hidden=false;msg.textContent='三维暂停，显示模型渲染图'})
 }
 function pose(percent){if(!root||now!=='tinbai')return
  const u=root.userData;u.pivot.rotation.x=-Math.min(1,percent/40)*Math.PI/2;u.unit.position.y=Math.max(0,(percent-40)/60)*.103
  root.position.y=-.064-.081*(percent/100);draw()}
 async function load(code){
 const ticket=++serial;msg.textContent='正在载入模型';img.hidden=false;now=code
 try{if(!renderer)init();renderer.domElement.hidden=true
 if(!models.has(code))models.set(code,new GLTFLoader().loadAsync('assets/launch/'+code+'.glb'))
 const gltf=await models.get(code);if(ticket!==serial)return
 if(root)world.remove(root)
 root=new T.Group();world.add(root);angle=0
 let main=gltf.scene.clone(true),isK=code==='81'||code==='68',isT=code==='tinbai',kit=code.endsWith('kit')
 main.traverse(o=>{if(!o.isMesh)return;let m=o.material
 if(/crystal|water|glass|pool/i.test(m.name)){m.transparent=true;m.opacity=/water|pool/i.test(m.name)?.58:.31;m.depthWrite=false;m.transmission=0;m.roughness=.17;m.color.set(0x398fb8)}
 if(/cobalt/i.test(m.name))m.color.set(0x083cd3)
 if(/spun steel/i.test(m.name))m.roughness=.33
 })
 if(isT){
 let unit=new T.Group(),pivot=new T.Group(),grip=new T.Group()
 root.add(unit);unit.add(pivot);pivot.add(grip);pivot.position.y=.1124;grip.position.y=-.1124
 for(let o of [...main.children])(o.name.startsWith('dock')?root:o.name.startsWith('swing')?grip:unit).add(o)
 root.userData={unit,pivot};focus=[.38,.416];home=.34
 }else{
 if(kit){const floor=main.getObjectByName('Studio');if(floor)main.remove(floor);const wire=main.getObjectByName("dockCable");if(wire)wire.removeFromParent()}
 const bounds=new T.Box3().setFromObject(main),ext=bounds.getSize(new T.Vector3())
 main.position.sub(bounds.getCenter(new T.Vector3()));root.add(main);home=isK?-.23:kit?.3:code==="tshop"?.28:-.31;focus=isK?[19.7,10.8]:[ext.x*1.22,Math.max(ext.y*1.52,ext.z*1.24)]
 }
 eye.position.set(0,isK?34:kit?46:isT?11:code==="tshop"?8:13,isK?24:kit?24:38);eye.lookAt(0,0,0)
 if(isT)pose(pos)
 img.hidden=true;renderer.domElement.hidden=false;draw();el.dataset.loaded=code;msg.textContent='左右拖动查看模型'
 }catch(e){if(ticket!==serial)return;models.delete(code);msg.textContent='当前显示渲染图，三维暂不可用';img.hidden=false;console.warn(e.message)}
 }
 function tap(){
 if(!root||reduce.matches)return;cancelAnimationFrame(anim);let start=performance.now(),parts=[]
 root.traverse(o=>{if(/(Cap|Print)Enter/i.test(o.name)){o.userData.rest??=o.position.y;parts.push(o)}})
 function tick(t){let x=Math.min(1,(t-start)/156);for(let o of parts)o.position.y=o.userData.rest-Math.sin(x*Math.PI)*.17;draw();if(x<1)anim=requestAnimationFrame(tick)}anim=requestAnimationFrame(tick)
 }
 return {load,pose,tap,reset:()=>{angle=0;draw()}}
}
const hero=viewport($('#main3d')),object=viewport($('#object'))
function select(i){id=i;all('[data-device]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.device===i));$('#main3d img').src='assets/notch-'+i+'-'+(i==='81'?'ink':'oat')+'-hero.webp';hero.load(i)}
function move(p){pos=p;slider.value=p;$('output').textContent=Math.round(p)+' %';hero.pose(p);all('[data-pose]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pose===Math.round(p)))
 if(!$('#main3d img').hidden)$('#main3d img').src='assets/launch/t'+(p<20?3:p<70?1:2)+'.webp'}
function stop(){playing=false;cancelAnimationFrame(raf);clearTimeout(timer);play.textContent=n?'播放节拍':'演示换水';beats.forEach(b=>b.classList.remove('beat'))}
function jump(end){stop();if(reduce.matches){move(end);return}let from=pos,t=performance.now();function tick(now){let x=Math.min(1,(now-t)/730);move(from+(end-from)*x*x*(3-2*x));if(x<1)raf=requestAnimationFrame(tick)}raf=requestAnimationFrame(tick)}
function beat(){if(!playing)return;beats.forEach((b,j)=>b.classList.toggle('beat',j===step))
 if(beats[step].getAttribute('aria-pressed')==='true'){
 hero.tap()
 if(audio){let osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;osc.frequency.value=id==='81'?225:430;osc.frequency.exponentialRampToValueAtTime(60,t+.09);osc.type=id==='81'?'sine':'triangle';gain.gain.setValueAtTime(.18,t);gain.gain.exponentialRampToValueAtTime(.001,t+.12);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(t+.125)}
 }step=(step+1)%8;timer=setTimeout(beat,30000/+slider.value)}
play.onclick=()=>{if(playing){stop();return}stop();playing=true;play.textContent='暂停'
 if(n){try{audio??=new AudioContext();audio.resume().catch(()=>{})}catch{}beat()}
 else{if(pos>99)move(0);let begin=performance.now()-pos*32;function tick(t){let x=Math.min(1,(t-begin)/6400);move(100*(1-Math.abs(x*2-1)));if(x<1)raf=requestAnimationFrame(tick);else stop()}raf=requestAnimationFrame(tick)}}
slider.oninput=()=>{if(n)$('output').textContent=slider.value+' BPM';else{stop();move(+slider.value)}}
$('#reset').onclick=()=>{stop();hero.reset();if(n){step=0;slider.value=108;slider.oninput();beats.forEach((b,i)=>b.setAttribute('aria-pressed',[0,2,3,6].includes(i)));select('81')}else move(0)}
for(let b of beats)b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
for(let b of all('[data-pose]'))b.onclick=()=>jump(+b.dataset.pose)
for(let b of all('[data-device]'))b.onclick=()=>select(b.dataset.device)
document.onvisibilitychange=()=>{if(document.hidden)stop()}
for(let b of all('[data-look],[data-view]'))b.onclick=()=>{stop();let v=b.dataset.view,k=b.dataset.look;$('#object').hidden=!!v;$('#art').hidden=!v;dlg.showModal()
 if(v){$('#art img').src='assets/launch/'+key+v+'.webp';$('#art a').href='assets/launch/'+key+v+'.png'}
 else{$('#object img').src='assets/launch/'+k+'.webp';object.load(k)}}
dlg.onclick=e=>{if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left)dlg.close()}
hero.load(id)

