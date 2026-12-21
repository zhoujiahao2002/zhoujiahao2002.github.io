// Shared by the page and the bottle frame. Browsers retain vertical pan and pinch.
(() => {
  'use strict';
  const passive={capture:true,passive:true};
  const supports=typeof PointerEvent!=='undefined';
  const live=new Set();
  let action,block;
  function finish(e,cancelled){
    const g=action;
    if(!g)return;
    action=null;
    if(g.engaged){
      block={el:g.el,until:performance.now()+540};
      if(g.light)g.send(null);
      g.opt.end?.({...g.coords,cancelled});
    }else if(!cancelled)g.opt.tap?.(e);
    if(g.el.hasPointerCapture?.(g.id))g.el.releasePointerCapture(g.id);
  }
  function move(e){
    const g=action;
    if(!g||g.id!==e.pointerId)return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(!g.engaged){
      const ax=Math.abs(dx),ay=Math.abs(dy);
      if(Math.max(ax,ay)<(g.mouse?4:9))return;
      // Ambiguous diagonals always belong to the reading axis.
      if(!g.mouse&&ax<ay*1.32){action=null;return}
      if(g.opt.start?.(g)===false){action=null;return}
      g.engaged=true;
      try{g.el.setPointerCapture(g.id)}catch{}
    }
    g.coords={dx,dy,x:e.clientX,y:e.clientY,width:g.width,height:g.height,mouse:g.mouse};
    g.opt.move?.(g.coords);
    if(g.light)g.send({x:dx*2.6/g.width,y:(e.clientY-g.top)*1.35/g.height-.675});
  }
  function reset(){
    finish(null,true);live.clear();block=null;
  }
  window.folioTouch=(el,opt={})=>{
    if(!el||!supports)return;
    el.classList.add('touch-plane');
    el.addEventListener('pointerdown',e=>{
      const mouse=e.pointerType==='mouse';
      if((mouse&&!opt.mouse)||!e.isPrimary||e.button!==0||live.size>1||action||e.target.closest('button:not(.kit-flip),input,textarea,select,[contenteditable]')||opt.allow?.(e)===false)return;
      const bounds=el.getBoundingClientRect();
      if(!bounds.width||!bounds.height)return;
      action={el,opt,id:e.pointerId,x:e.clientX,y:e.clientY,mouse,top:bounds.top,left:bounds.left,
        width:bounds.width,height:bounds.height,engaged:false,light:opt.light!==false,
        send:detail=>el.dispatchEvent(new CustomEvent('folio-look',{detail}))};
    },{passive:true});
  };
  if(!supports)return;
  window.addEventListener('pointerdown',e=>{
    block=null;
    if(e.pointerType!=='mouse')live.add(e.pointerId);
    if(action)finish(null,true);
  },passive);
  window.addEventListener('pointermove',move,passive);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,e=>{
    if(name!=='lostpointercapture')live.delete(e.pointerId);
    if(action?.id===e.pointerId&&(name!=='lostpointercapture'||action.el===e.target))finish(e,name!=='pointerup');
  },passive);
  window.addEventListener('click',e=>{
    if(e.detail&&block&&performance.now()<=block.until&&block.el.contains(e.target)){
      e.stopImmediatePropagation();e.preventDefault();block=null;
    }
  },true);
  for(const name of ['blur','pagehide'])window.addEventListener(name,reset);
  document.addEventListener('visibilitychange',reset);
})();
