(()=>{
 'use strict';
 const board=document.querySelector('.artboard');
 const views=[...board.querySelectorAll('.slide')];
 const controls=[...document.querySelectorAll('.pills button')];
 const label=document.querySelector('.caption span');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function choose(i,focus=false){
   const idx=(i+controls.length)%controls.length;
   controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(idx===j)));
   views.forEach((v,j)=>{v.classList.toggle('visible',j===idx);v.setAttribute('aria-hidden',String(j!==idx))});
   board.dataset.state=String(idx);
   label.textContent=controls[idx].dataset.caption;
   if(focus)controls[idx].focus({preventScroll:true});
 }
 for(const [index,b] of controls.entries()){
   b.addEventListener('click',()=>choose(index));
   b.addEventListener('keydown',e=>{
     if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
     const next={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:controls.length-1}[e.key];
     if(Number.isInteger(next)){e.preventDefault();choose(next,true)}
   });
 }
 let start;
 board.addEventListener('pointerdown',e=>{
   start=null;
   if(e.pointerType==='mouse'||!e.isPrimary)return;
   start={id:e.pointerId,x:e.clientX,y:e.clientY};
   board.setPointerCapture?.(e.pointerId);
 });
 board.addEventListener('pointerup',e=>{
   if(start?.id!==e.pointerId)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;
   start=null;
   if(Math.abs(dx)>Math.max(30,Math.abs(dy)*1.5))choose(Number(board.dataset.state)+(dx<0?1:-1));
 });
 board.addEventListener('pointercancel',()=>{start=null});
 if(window.IntersectionObserver && !reduce.matches){
   const io=new IntersectionObserver(entries=>{
     for(const {target,isIntersecting} of entries)if(isIntersecting){
       io.unobserve(target);
       if(!reduce.matches && !target.matches(':focus-within') && target.animate){
         target.animate([{opacity:.54,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:560,easing:'cubic-bezier(.19,.76,.27,1)'});
       }
     }
   },{threshold:.05});
   for(const el of document.querySelectorAll('#projects article'))io.observe(el);
   reduce.addEventListener?.('change',()=>{if(reduce.matches)io.disconnect()});
 }
})();
