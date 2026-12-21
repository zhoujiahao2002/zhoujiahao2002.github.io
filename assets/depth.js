// Each gesture is measured on a stationary surface. Only the artwork beneath it moves.
(() => {
  'use strict';
  const follow=window.folioPointer;
  if(!follow)return;
  const tones=new WeakMap();
  const style=(node,prop,n)=>node.style.setProperty(prop,String(+n.toFixed(4)));
  function light(node,x,y,w){
    const surface=tones.get(node)||node;
    style(surface,'--look-x',x);
    style(surface,'--look-y',y);
    style(surface,'--light',w);
  }
  window.folioLight=light;
  const points=[
    ['exports','.folio-work'], ['audio','.folio-work'],
    ['drawer','.jewel-plane'], ['screen','.gate-room'], ['handoff','.path-table'],
    ['faces','.faces'], ['atlas','.atlas-art'], ['cards','.kit-surface'], ['bottle','.mu-theater']
  ];
  for(const [key,query] of points){
    const track=document.querySelector('[data-folio="'+key+'"]');
    const surface=track?.querySelector(query);
    if(!surface)continue;
    const pin=track.querySelector('.folio-pin');
    tones.set(surface,pin);
    // The pump bottle is inside its own WebGL document. It sends its filtered view vector.
    if(key==='bottle')continue;
    if(!['screen','audio'].includes(key))window.folioTouch?.(surface);
    const proofs=key==='audio'||key==='exports'?[...surface.querySelectorAll('.exhibit')]:[];
    follow(surface,(x,y,w)=>{
      light(surface,x,y,w);
      if(proofs.length){
        const lane=x*(key==='audio'?1.72:1);
        proofs.forEach((el,i)=>{
          const slot=(2*i+1)/proofs.length-1;
          const proximity=Math.exp(-((lane-slot*w)**2)*(proofs.length===3?6:10));
          style(el,'--near',w*proximity);
        });
      }
    },e=>!e.target.closest('input,select,textarea,.mode-control,.jewel-action,[data-proof-view]'));
  }
})();