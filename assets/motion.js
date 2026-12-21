/* Distances are measured in the document. No wheel or touch events are cancelled. */
(() => {
  'use strict';
  // Keep a single preference snapshot for all observers in this document.
  // A resize calculation may read .matches before the native change event.
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=window.folioPreference=new EventTarget();
  reduced.matches=media.matches;
  const refresh=()=>{
    if(reduced.matches===media.matches)return;
    reduced.matches=media.matches;
    reduced.dispatchEvent(new Event('change'));
  };
  if(media.addEventListener)media.addEventListener('change',refresh);
  else media.addListener?.(refresh);
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',refresh);
  const mast=document.querySelector('.mast');
  const unit=t=>Math.max(0,Math.min(1,t));
  const ease=t=>t*t*(3-2*t);
  const active=new Set(),registry=new Map();
  const observer=window.IntersectionObserver ? new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting)active.add(e.target);
      else if(active.delete(e.target))release(e.target);
    }
    schedule();
  },{rootMargin:'180px 0px'}) : null;
  let raf=0, stage=null, hidden=false;
  function schedule(){
    if(!raf&&!hidden&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(tick);
  }
  function listen(node,apply,leave){
    if(!node)return;
    if(!registry.has(node))registry.set(node,[]);
    registry.get(node).push({apply,leave});
    if(observer)observer.observe(node);
    else active.add(node);
    schedule();
  }
  function release(node){
    for(const effect of registry.get(node)||[])effect.leave?.();
  }
  function tick(now){
    raf=0;
    if(reduced.matches||hidden||document.hidden)return;
    const height=innerHeight, top=Math.max(0,mast?.getBoundingClientRect().bottom||0);
    const remaining=Math.max(0,document.documentElement.scrollHeight-height-scrollY);
    const regions=[];
    for(const node of active){
      const box=node.getBoundingClientRect();
      if(box.height && box.bottom>=-185 && box.top<=height+185)
        regions.push([node,box,registry.get(node)]);
    }
    const next=stage?.measure(now,height,top);
    // Model transfers read real target coordinates in the same pre-paint pass.
    const transfers=window.studioRelay?.measure(now,height,top);
    window.folioDirector?.advance(now,height,remaining);
    if(next)stage.paint(next);
    transfers?.();
    for(const [node,box,entry] of regions){
      const visibleHeight=Math.max(100,height-top);
      const progress=unit((height-box.top)/(visibleHeight+box.height));
      for(const effect of entry)effect.apply(progress,box,height,top,remaining);
    }
  }
  function bind(shell,render){
    const track=shell.parentElement;
    const cue=shell.querySelector('.scroll-cue');
    const original=cue.querySelector('.cue-title').textContent;
    const end=cue.querySelector('.cue-end');
    let target=0,current=null,last=0,lastProgress=0,paused=false,disabled=false,manual=false;
    let prevScroll=scrollY;
    function prepare(){
      disabled=reduced.matches||shell.querySelector('.scene-art').classList.contains('unavailable');
      track.classList.toggle('scroll-stage',!disabled);
      cue.hidden=disabled;
      current=null;manual=false;last=0;shell.removeAttribute('data-manual');
      schedule();
    }
    const size=()=>{
      const height=shell.offsetHeight;
      if(height>0)track.style.setProperty('--panel-height',height+'px');
      schedule();
    };
    stage={
      measure(now,height,top){
        if(disabled||paused)return;
        const box=track.getBoundingClientRect();
        const panel=shell.offsetHeight;
        const distance=box.height-panel;
        if(distance<=1)return;
        // Measure using the resolved CSS sticky offset (svh stays stable while mobile toolbars move).
        const stickyY=parseFloat(getComputedStyle(shell).top)||0;
        const start=box.top-stickyY;
        // Sticky offsets can round by a fraction of a CSS pixel on scaled displays.
        const exact=start>=-1 ? 0 : (-start>=distance-1 ? 1 : unit(-start/distance));
        const exited=box.bottom<top||box.top>=height;
        const change=Math.abs(scrollY-prevScroll);
        prevScroll=scrollY;
        if(manual && (change<.25 || Math.abs(exact-target)<.0001))return;
        if(manual)shell.removeAttribute('data-manual');
        const takeover=manual;
        manual=false;
        target=exact;
        if(current===target&&!takeover)return;
        // Fast trackpad flicks should land immediately. Feather the ticks of a stepped mouse.
        if(current===null||exited||Math.abs(current-target)>.78)current=target;
        const dt=last?Math.min(96,now-last):16;
        last=now;
        current+=(target-current)*(1-Math.exp(-dt/57));
        if(Math.abs(target-current)<.00055)current=target;
        else schedule();
        const old=lastProgress;
        lastProgress=current;
        return {raw:current,p:ease(unit(current/.94)),jump:exited,takeover,from:ease(unit(old/.94))};
      },
      paint(data){
        const t=data.raw;
        shell.style.setProperty('--travel',String(+t.toFixed(4)));
        shell.style.setProperty('--light-x',(13+69*t).toFixed(2)+'%');
        const isEnd=t>=.88;
        const title=isEnd?'向上滚动复原':original;
        if(cue.querySelector('.cue-title').textContent!==title)cue.querySelector('.cue-title').textContent=title;
        const caption=t<.025?'收拢':isEnd?'展开':Math.round(t*100)+'%';
        if(end.textContent!==caption)end.textContent=caption;
        render(data);
      }
    };
    if(window.ResizeObserver)new ResizeObserver(size).observe(shell);
    else window.addEventListener('resize',size);
    reduced.addEventListener?.('change',prepare);
    prepare();size();
    return {
      manual(){shell.setAttribute('data-manual','');manual=true;prevScroll=scrollY;target=lastProgress;current=lastProgress;},
      suspend(flag){paused=flag;if(!flag)schedule()},
      get enabled(){return !disabled},
      dispose(){disabled=true;cue.hidden=true;track.classList.remove('scroll-stage');stage=null}
    };
  }
  function modules(){
    const selectors=[
      '.work-index>article','.practice-section .wrap','.chapter-end a',
      '.lab-console','.product-brief>header','.decision-list>div',
      '.real-screen',
      '.connection-pair','.channel-nav','.case-results>header',
      '.archive-title',
      '.case-facts>div',
      '.mu-titleline','.mu-copy',
      '.mu-ident>div'
    ];
    // Measure layout boxes, move their contents only. Small targets settle before the middle of the viewport.
    for(const node of document.querySelectorAll(selectors.join(','))){
      if(node.closest('.scene-track') || node.matches('.scene-contents'))continue;
      const group=node.matches('.decision-list>div,.case-facts>div');
      const order=group?Array.from(node.parentElement.children).indexOf(node):0;
      let last=null;
      const restore=()=>{
        node.style.removeProperty('--arrive');
        node.classList.remove('motion-in');
        last=null;
      };
      listen(node,(_,box,h,top)=>{
        if(node.matches(':focus-within')||node.closest(':target')||node.querySelector(':target')){restore();return}
        const ramp=Math.min(205,Math.max(90,(h-top)*.245));
        const offset=last!==null?18*(1-last):0;
        const baseTop=box.top-offset;
        const a=unit((h-baseTop-12*order)/ramp);
        const b=unit((box.bottom-offset-top-24)/Math.min(ramp*.63,114));
        const value=+(ease(Math.min(a,b))).toFixed(3);
        if(value===last)return;
        if(value===1){restore();last=1;return}
        last=value;
        node.style.setProperty('--arrive',String(value));
        node.classList.add('motion-in');
      },restore);
    }
  }
  // A manual choice wins for this visit to a module. Leaving it releases the gesture.
  function follow(root,apply,release,controls){
    if(!root)return;
    let locked=false,previous=-1;
    const lock=()=>{
      if(!locked){locked=true;release?.()}
    };
    for(const target of (controls||[root])){
      target.addEventListener('pointerdown',e=>{
        if(e.pointerType==='mouse'||e.target.matches('input[type=range]'))lock();
      },{capture:true,passive:true});
      for(const event of ['keydown','click','input'])target.addEventListener(event,lock,true);
    }
    const reset=()=>{if(!locked)release?.(); locked=false;previous=-1};
    window.folioDirector?.onReset(root,reset);
    listen(root,(p,rect,h,top)=>{
      if(locked||rect.bottom<top||rect.top>h)return;
      const frame=window.folioDirector?.frame(root);
      const value=frame??+ease(unit((p-.24)/.54)).toFixed(4);
      if(value!==previous){previous=value;apply(value,frame==null?p:.17+.52*value)}
    },reset);
    return lock;
  }
  // Stories are keyed by the visible work. A click, keyboard input, or real
  // drag cedes control until the reader has moved away from this example.
  function story(root,paint,{start=.12,end=.59,controls=[],reset=()=>{},damping=62,finishAtBottom=false,ambient=false}={}){
    if(!root||end<=start)return;
    let locked=false,live=false,lastTime=0,previous=-1,position=null;
    const clear=(manual=false)=>{
      if(live)reset(manual);
      previous=-1;lastTime=0;position=null;live=false;
    };
    const lock=()=>{if(!locked){locked=true;clear(true)}};
    const leave=()=>{clear();locked=false};
    if(!ambient)window.folioDirector?.onReset(root,leave);
    for(const el of controls){
      if(!el)continue;
      el.addEventListener('pointerdown',e=>{
        if(e.pointerType==='mouse'||e.target.matches('input[type=range]'))lock();
      },{capture:true,passive:true});
      // Browser focus can scroll the range into view before its first key event.
      el.addEventListener('focusin',e=>{if(e.target.matches('input[type=range]'))lock()},true);
      for(const name of ['click','input','change','keydown']) el.addEventListener(name,lock,true);
    }
    listen(root,(raw,box,height,top,remaining)=>{
      if(locked)return;
      if(box.top>=height||box.bottom<=top){position=null;return}
      const frame=ambient?null:window.folioDirector?.frame(root);
      if(frame!=null){
        if(frame!==previous){previous=frame;live=true;paint(frame,raw)}
        return;
      }
      // The last exhibit may never reach the centre on a tall screen.
      // Use its reachable range, with a small settling distance before the footer.
      const limit=finishAtBottom ? Math.min(end,raw+(remaining-22)/(Math.max(100,height-top)+box.height)) : end;
      const guided=!ambient && !!root.closest('.folio-range');
      const goal=guided ? unit((raw-.30)/.40) : limit<=start ? 1 : unit((raw-start)/(limit-start));
      const now=performance.now();
      const dt=lastTime?Math.min(96,now-lastTime):16;
      if(position===null||!damping||Math.abs(goal-position)>.8)position=goal;
      else position+=(goal-position)*(1-Math.exp(-dt/damping));
      if(Math.abs(goal-position)<.0009)position=goal;
      else schedule();
      lastTime=now;
      const t=+ease(position).toFixed(4);
      if(t===previous)return;
      previous=t;live=true;
      paint(t,raw);
    },leave);
    return lock;
  }

  function cleanup(){
    cancelAnimationFrame(raf);raf=0;
    for(const el of active)release(el);
  }
  window.readingMotion={bind,follow,story,schedule};
  for(const name of ['scroll','resize','pageshow','hashchange'])window.addEventListener(name,schedule,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cleanup();else schedule()});
  window.addEventListener('pagehide',()=>{hidden=true;cleanup()});
  window.addEventListener('pageshow',()=>{hidden=false;schedule()});
  reduced.addEventListener?.('change',()=>reduced.matches?cleanup():schedule());
  document.addEventListener('click',schedule);
  if('ResizeObserver' in window)new ResizeObserver(schedule).observe(document.body);
  modules();
})();