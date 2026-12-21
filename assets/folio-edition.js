/* Spring motion belongs to the illustrations, never to the controls or the reader's scroll. */
(() => {
  'use strict';
  // Let the browser resolve link colors once before interpolating panel changes.
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add('edition-ready')));
  const motion=window.folioPreference || matchMedia('(prefers-reduced-motion:reduce)');
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function shelf(root,query,primary=false){
    if(!root)return;
    const items=[...root.querySelectorAll(query)];
    if(!items.length)return;
    const reel=primary?root.closest('#showreel'):null;
    let pointer=null, frame=0, last=0;
    const radio=items[0].control?.type==='radio' ? items[0].control.form || items[0].closest('fieldset') || root.parentElement : null;
    const active=()=>reel ? Number(reel.dataset.panel) : -1;
    const nodes=items.map((el,i)=>({el,i,pos:i===active() ? .38 : 0,v:0,goal:0}));
    function draw(n){
      n.el.style.setProperty('--spring',n.pos.toFixed(4));
      n.el.style.setProperty('--drift',clamp(n.v*.17,-1,1).toFixed(4));
    }
    function tick(now){
      const dt=Math.min(.05,last?(now-last)/1000:1/60)/4;
      last=now;
      let moving=false;
      for(const n of nodes){
        if(n.goal===n.pos && !n.v)continue;
        for(let i=0;i<4;i++){
          n.v+=((n.goal-n.pos)*145-18.8*n.v)*dt;
          n.pos+=n.v*dt;
        }
        if(Math.abs(n.goal-n.pos)+Math.abs(n.v)<.004){n.v=0;n.pos=n.goal}
        else moving=true;
        draw(n);
      }
      frame=moving?requestAnimationFrame(tick):0;
      if(!frame)last=0;
    }
    function sync(){
      const focus=items.find(el=>el.matches(':focus-visible')||el.control?.matches(':focus-visible'));
      const current=pointer||focus;
      const index=active();
      const r=current?.getBoundingClientRect();
      for(const n of nodes){
        n.goal=0;
        if(!motion.matches && !n.el.inert){
          if(current===n.el)n.goal=1;
          else if(r){
            const b=n.el.getBoundingClientRect();
            const x=(b.x-r.x+(b.width-r.width)/2)/Math.max(1,(b.width+r.width)/2);
            const y=(b.y-r.y+(b.height-r.height)/2)/Math.max(1,(b.height+r.height)/2);
            n.goal=.84*Math.exp(-1.18*(x*x+y*y));
          }else if(n.i===index)n.goal=.4;
        }
      }
      if(motion.matches || document.hidden){
        cancelAnimationFrame(frame);frame=last=0;
        nodes.forEach(n=>{n.pos=n.goal;n.v=0;draw(n)});
      }else if(!frame)frame=requestAnimationFrame(tick);
    }
    for(const el of items){
      el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){pointer=el;sync()}});
      el.addEventListener('pointerleave',()=>{if(pointer===el){pointer=null;sync()}});
      el.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){pointer=el;sync()}},{passive:true});
    }
    function release(){pointer=null;sync()}
    const focusGroup=radio||root;
    focusGroup.addEventListener('focusin',sync);
    focusGroup.addEventListener('focusout',()=>queueMicrotask(sync));
    root.addEventListener('pointercancel',release);
    root.addEventListener('lostpointercapture',release);
    root.addEventListener('pointerup',e=>{if(e.pointerType==='touch')release()});
    window.addEventListener('blur',release);
    document.addEventListener('visibilitychange',release);
    motion.addEventListener('change',release);
    if(reel)new MutationObserver(release).observe(reel,{attributes:true,attributeFilter:['hidden']});
    if(reel)new MutationObserver(()=>{if(!pointer?.matches(':hover'))pointer=null;sync()})
      .observe(reel,{attributes:true,attributeFilter:['data-panel']});
    root.classList.add('has-binding');
    sync();
  }
  shelf(document.querySelector('.reel-strip'),'a',true);
  shelf(document.querySelector('#revision .press-table'),'label');
  shelf(document.querySelector('#packaging .case-file-list'),'a');
  shelf(document.querySelector('#origin-art .exhibit'),'.pc-street-card');
  shelf(document.querySelector('.scent-picker'),'label');
  shelf(document.querySelector('.cover-choices'),'label');

  // Paint the marker inside the scrollable paper. No extra boxes in the snap list.
  function rail(nav){
    if(!nav || !window.ResizeObserver)return;
    let pending=0;
    const measure=()=>{
      pending=0;
      const target=nav.querySelector('a[aria-current]');
      if(!target || motion.matches || !target.offsetWidth){
        nav.classList.remove('tracking','gliding');
        return;
      }
      const r=target.getBoundingClientRect(), host=nav.getBoundingClientRect();
      const inset=nav.parentElement.hasAttribute('data-pages') ? r.width*.12 : 0;
      nav.style.setProperty('--mark-start',(r.left-host.left+nav.scrollLeft+inset)+'px');
      nav.style.setProperty('--mark-size',(r.width-2*inset)+'px');
      nav.classList.add('tracking');
    };
    const schedule=()=>{if(!pending)pending=requestAnimationFrame(measure)};
    const place=()=>{nav.classList.remove('gliding');schedule()};
    new ResizeObserver(place).observe(nav);
    new MutationObserver(()=>{
      if(nav.classList.contains('tracking'))nav.classList.add('gliding');
      schedule();
    }).observe(nav,{attributes:true,subtree:true,attributeFilter:['aria-current']});
    motion.addEventListener('change',place);
    document.fonts?.ready.then(place);
    window.addEventListener('pageshow',place);
    schedule();
  }
  rail(document.querySelector('.scene-contents .chapter-toc'));
})();
