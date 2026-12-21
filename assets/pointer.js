// Fine pointer input is an additive offset. It never updates a scroll or drag value.
// The same integrator drives the document and the embedded 3D viewer.
(() => {
  'use strict';
  const fine=matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  const reduce=window.folioPreference || matchMedia('(prefers-reduced-motion: reduce)');
  const active=new Set(), dirty=new Set();
  let frame=0, hot=null;
  const limit=n=>Math.max(-1,Math.min(1,n));
  const request=()=>{if(!frame&&active.size)frame=requestAnimationFrame(draw)};
  function stop(item,instant){
    if(!item)return;
    if(hot===item)hot=null;
    dirty.delete(item);
    item.tx=item.ty=item.power=0;
    if(instant){
      active.delete(item);
      item.x=item.y=item.w=item.last=0;
      item.paint(0,0,0);
    }else if(item.w){active.add(item);request()}
    else active.delete(item);
  }
  function reset(){
    cancelAnimationFrame(frame);frame=0;
    if(hot)stop(hot,true);
    for(const item of active)stop(item,true);
  }
  function draw(now){
    frame=0;
    for(const item of dirty){
      const box=item.el.getBoundingClientRect();
      if(!box.width||!box.height){stop(item,true);continue}
      item.tx=limit(2*(item.px-box.left)/box.width-1);
      item.ty=limit(2*(item.py-box.top)/box.height-1);
      item.power=1;
    }
    dirty.clear();
    for(const item of active){
      const ms=item.last?Math.max(1,Math.min(112,now-item.last)):16;
      const t=1-Math.exp(-ms/(item.power?70:95));
      item.last=now;
      item.x+=(item.tx-item.x)*t;
      item.y+=(item.ty-item.y)*t;
      item.w+=(item.power-item.w)*t;
      if(Math.max(Math.abs(item.tx-item.x),Math.abs(item.ty-item.y),Math.abs(item.power-item.w))<.0018){
        item.x=item.tx;item.y=item.ty;item.w=item.power;item.last=0;
        active.delete(item);
      }
      item.paint(item.x,item.y,item.w);
    }
    request();
  }
  function bind(el,paint,allow){
    if(!el)return;
    const item={el,paint,x:0,y:0,w:0,tx:0,ty:0,power:0,last:0};
    const leave=()=>{if(hot===item)stop(item,false)};
    el.addEventListener('folio-look',e=>{
      if(!e.detail||reduce.matches)return leave();
      if(hot&&hot!==item)stop(hot,false);
      hot=item;dirty.delete(item);
      item.tx=limit(e.detail.x);item.ty=limit(e.detail.y);item.power=1;
      active.add(item);request();
    });
    el.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse')return;
      if(!fine.matches||e.pointerType!=='mouse'||e.buttons||document.hidden||!e.isPrimary||allow&&!allow(e))return leave();
      if(hot&&hot!==item)stop(hot,false);
      hot=item;
      item.px=e.clientX;item.py=e.clientY;
      if(!item.last)item.last=performance.now()-12;
      dirty.add(item);active.add(item);request();
    },{passive:true});
    el.addEventListener('pointerleave',leave,{passive:true});
    el.addEventListener('pointercancel',leave,{passive:true});
    return ()=>stop(item,true);
  }
  const release=()=>stop(hot,false);
  for(const name of ['keydown','pointerdown','dragstart'])document.addEventListener(name,release,{capture:true,passive:true});
  for(const name of ['pagehide','blur','resize'])window.addEventListener(name,reset,{passive:true});
  document.addEventListener('visibilitychange',reset);
  fine.addEventListener?.('change',reset);
  reduce.addEventListener?.('change',reset);
  window.folioPointer=bind;
})();