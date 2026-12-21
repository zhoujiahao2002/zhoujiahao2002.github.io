/* Local directional light and physical camera. Native pre-rendered sprites back up
   WebGL, including the pump travel, the drawer and all four viewing presets. */
export const $=(el,sel)=>el.querySelector(sel), $$=(el,sel)=>Array.from(el.querySelectorAll(sel)), asset=path=>new URL(path,import.meta.url).href;
export const clamp=(v,lo,hi)=>Math.min(hi,Math.max(v,lo)), RM=matchMedia('(prefers-reduced-motion: reduce)');
export const ease=x=>x*x*(3-2*x), scents=['tea','yuzu','wood'];
export function tween(ms,draw,end){
 let f=0,t0=0,stop=false;
 const step=t=>{
   if(stop)return;
   if(!t0)t0=t;
   let p=RM.matches?1:Math.min(1,(t-t0)/ms);
   draw(p);
   if(p<1)f=requestAnimationFrame(step);else end?.();
 };
 step(performance.now());
 return ()=>{stop=true;cancelAnimationFrame(f)}
}
export function scrub(surface,start,update,onEnd) {
 let id=null,x=0,y=0,v=0,moved=false;
 const release=e=>{
   if(id===null||id!==e.pointerId)return;
   if(surface.hasPointerCapture?.(id))surface.releasePointerCapture(id);
   id=null;surface.classList.remove('held61');
   if(moved)onEnd?.();
 };
 surface.addEventListener('pointerdown',e=>{
   if(id!==null||e.button!==0||!e.isPrimary||e.target.closest('button,a,input,select,video'))return;
   id=e.pointerId;x=e.clientX;y=e.clientY;v=start();moved=false;
   surface.setPointerCapture?.(id)
 });
 surface.addEventListener('pointermove',e=>{
   if(e.pointerId!==id)return;
   let dx=e.clientX-x,dy=e.clientY-y;
   if(!moved){
    if(Math.abs(dx)+Math.abs(dy)<5)return;
    if(e.pointerType==='touch'&&Math.abs(dx)<=Math.abs(dy))return release(e);
    moved=true;surface.classList.add('held61')
   }
   update(v,dx,dy)
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(ev,release);
 surface.addEventListener('dragstart',e=>e.preventDefault())
}
export function keyDelta(e){
 let r=({ArrowLeft:-1,ArrowUp:1,ArrowRight:1,ArrowDown:-1,Home:-100,End:100,Enter:0,' ':0})[e.key];
 if(typeof r==='number'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();return r}
}
let engine,loading,fail=false,owner,rev=0;
const plots=new Map();
function fallback(){
 fail=true;engine?.stop();engine=null;
 if(owner){owner.loaded=false;owner.paint();owner.onMode?.('frames')}
}
async function init() {
 if(fail)throw Error('still');
 if(!loading)loading=(async()=>{
  const el=document.createElement('canvas');
  const ctx=el.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
  if(!ctx)throw Error('frames');
  const {showroom}=await import('./objects61.js?v=6c74c84336a9');
  return engine=showroom(ctx,e=>{e.preventDefault();fallback()})
 })().catch(e=>{fail=true;throw e});
 return loading
}
export function model(host,initial,state,onMode) {
 const view=document.createElement('div'),tile=document.createElement('div');
 view.className='s61-media';tile.className='s61-tile';view.append(tile);host.append(view);
 const still=$(host,'[data-still61]'),box=initial==='cabinet',tip=state.tip;
 let id=initial,dead=false,loaded=false,last='',requested='',frame=0,visible=true;
 let item={onMode,paint,get prod(){return id},set loaded(v){loaded=v}};
 const imgUrl=()=>tip?'study-mu':box?(state.pull<.5?'case61-shut':'case61-hero'):'scent61-'+id;
 function standby() {
   if(still&&still.src!==asset(imgUrl()+'.webp'))still.src=asset(imgUrl()+'.webp');
   view.classList.remove('plotted61');last='';requested='';
 }
 function sprite(src,n,cols,rows){
  const apply=()=>{
    if(requested!==src||dead||loaded)return;
    if(last!==src){
      last=src;tile.style.backgroundImage='url("'+asset(src+'.webp')+'")';
      tile.style.backgroundSize=cols*100+'% '+rows*100+'%';
    }
    const i=frame;
    tile.style.backgroundPosition=(i%cols)*100/(cols-1)+'% '+Math.floor(i/cols)*100/(rows-1)+'%';
    view.classList.add('plotted61');
  };
  frame=n;
  if(requested===src){if(last===src)apply();return}
  requested=src;
  if(!plots.has(src)){
   let im=new Image();im.decoding='async';im.src=asset(src+'.webp');
   const wait=im.decode?im.decode():new Promise((r,j)=>{im.onload=r;im.onerror=j});
   plots.set(src,wait.then(()=>im));
  }
  plots.get(src).then(apply).catch(()=>{plots.delete(src);standby();onMode?.('still')})
 }
 function paint(){
  if(!visible||dead)return;
  if(loaded && engine && owner===item){try{engine.paint(state);return}catch{fallback();return}}
  const sp=clamp(state.spin||0,-1,1);
  if(tip)return sprite('cap61',Math.round((sp+1)*10),5,5);
  if(box){
    if(state.pull>0&&state.pull<1)return sprite('angle61-pull',Math.round(20*state.pull),5,5);
    return sprite(state.pull===1?'angle61-open':'angle61-shut',Math.round((sp+1)*10),5,5)
  }
  if(state.press>0)return sprite('touch61-'+id,Math.round(state.press*8),3,3);
  if(state.spin>1||state.spin< -1)return sprite('turn61-'+id,(Math.round(state.spin*1.232*12/Math.PI)%24+24)%24,6,4);
  if(Math.abs(sp)<.026){if(view.classList.contains('plotted61')||requested)standby();return}
  sprite('angle61-'+id,Math.round((sp+1)*10),5,5);
 }
 async function change(prod){
  if(dead||(!scents.includes(prod)&&prod!=='cabinet'))return;
  if(owner&&owner!==item)owner.loaded=false;
  owner=item;id=prod;loaded=false;const t=++rev;
  engine?.stop();standby();paint();
  if(fail){onMode?.('frames');return}
  try{
   const r=await init();
   if(dead||t!==rev||!visible)return;
   if(await r.set(view,id,()=>state)&&t===rev&&!dead){
     loaded=true;onMode?.('webgl');paint()
   }
  }catch{if(t===rev&&!dead){onMode?.('frames');paint()}}
 }
 return {change,paint,standby,get live(){return loaded&&engine&&owner===item},
   view(v){visible=v;if(v){if(!loaded)change(id);else paint()}},
   dispose(){dead=true;if(owner===item){rev++;owner=null;engine?.stop()}view.remove()}
 }
}
export async function head61(host,key,cb) {
 let state={spin:0,lean:0,press:0,tip:true},handle=model(host,'tea',state);
 host.classList.add('s61-oldhead');await handle.change('tea');
 return {draw(p,tilt,x,y,w,t){state.spin=clamp(p+x*.17,-1,1);state.lean=clamp(tilt+y*.34,-1,1);handle.paint()},dispose(){handle.dispose()}}
}
