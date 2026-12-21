/* Keep the authored Blender still in the layout. WebGL is an enhancement. */
(() => {
  'use strict';
  const reduced=window.folioPreference || matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.min(1,Math.max(-1,x));
  const compact=matchMedia('(max-width:42rem)');
  const fmt=n=>String(+n.toFixed(4));
  let engine;
  function runtime(){
    if(!engine)engine=new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.src='./assets/studio.js';
      el.onload=()=>window.studioMount?resolve(window.studioMount):reject();
      el.onerror=reject;document.head.append(el);
    });
    return engine;
  }
  function study(head){
    const key=head.dataset.study,plane=head.querySelector('.studio-plane');
    const stage=head.querySelector('.studio-stage'),reset=head.querySelector('.studio-reset');
    const piece=plane.querySelector('.studio-piece');
    const fan=key==='paper';
    const name={audio:'耳机视角',mu:'泵头视角',paper:'纸样展开程度',cafe:'咖啡杯视角'}[key];
    let near=false,inRange=false,transfer=0,loading=false,view=null,disabled=false;
    let width=0,goal=0,turn=0,look=0,nod=0,track=0,dragging=false,anchor=0,last=0,frame=0;
    const paint=()=>{
      if(!frame&&near&&!document.hidden)frame=requestAnimationFrame(draw);
    };
    function describe(){
      const percent=Math.round((goal+1)*50);
      stage.setAttribute('aria-valuenow',String(percent));
      stage.setAttribute('aria-valuetext',fan?(goal===0?'初始展开':(goal>0?'展开':'合拢')+Math.round(Math.abs(goal)*100)+'%'):
        (goal===0?'初始视角':(goal>0?'向右':'向左')+Math.round(Math.abs(goal)*100)+'%'));
    }
    function set(n){
      goal=clamp(n);
      describe();paint();
    }
    function draw(time){
      frame=0;
      if(!near||document.hidden)return;
      const dt=last?Math.min(96,time-last):16;
      last=time;
      turn+=(goal-turn)*(reduced.matches?1:1-Math.exp(-dt/(dragging?31:76)));
      if(Math.abs(goal-turn)<.001){turn=goal;last=0}
      else paint();
      // Reading enters and leaves the shot around its quiet central area.
      const t=reduced.matches?0:track;
      const x=reduced.matches?0:look;
      const y=reduced.matches?0:nod;
      const prop=(k,v)=>stage.style.setProperty(k,fmt(v));
      prop('--idle',t);prop('--twist',turn);
      prop('--drift',x+turn*.66);prop('--pitch',y);
      prop('--sketch',1-Math.min(1,Math.abs(t)*.85));
      if(!view)return;
      try{
        view.draw(turn,t,x,y,width,transfer);
        if(width&&!stage.classList.contains('is-rendered'))stage.classList.add('is-rendered');
      }catch{view.dispose()}
    }
    function lose(){
      view=null;disabled=true;
      stage.classList.remove('is-rendered');stage.classList.add('is-still');
    }
    async function load(explicit=false){
      if(disabled||loading||view||!near||document.hidden||((reduced.matches||navigator.connection?.saveData)&&!explicit))return;
      loading=true;
      try{
        if(!('DecompressionStream' in window)||!('WebGL2RenderingContext' in window))return lose();
        const mount=key==='mu'?(await import('./matter61.js')).head61:await runtime();
        if(near&&!document.hidden)view=await mount(piece,key,lose);
        paint();
      }catch{lose()}finally{loading=false}
    }
    function resize(){width=plane.clientWidth;paint()}
    function show(value){
      near=value;
      if(value){resize();load()}
      else{cancelAnimationFrame(frame);frame=0;last=0}
    }
    function enter(value){
      inRange=value;
      show(inRange||transfer>0);
    }
    const adjust=window.studioRelay?.connect(head,value=>{
      if(value===transfer)return;
      transfer=value;
      if(near!==(inRange||value>0))show(!near);
      // Draw the traveller with its transform, without a one-frame pose lag.
      if(view&&near){cancelAnimationFrame(frame);draw(performance.now())}
      else paint();
    });
    if(window.IntersectionObserver)new IntersectionObserver(entries=>enter(entries.at(-1).isIntersecting),
      {rootMargin:'430px 0px'}).observe(head);
    else enter(true);
    if(window.ResizeObserver)new ResizeObserver(resize).observe(plane);
    else window.addEventListener('resize',resize,{passive:true});
    window.readingMotion?.story(head,t=>{
      const n=t*2-1;
      track=Math.sign(n)*Math.max(0,Math.abs(n)-.11)/.89;paint();
    },{ambient:true,start:.055,end:.94,damping:52,reset:()=>{track=0;paint()}});
    window.folioPointer?.(stage,(x,y)=>{look=x;nod=y;paint()},e=>!dragging&&!e.target.closest('button'));
    window.folioTouch?.(stage,{
      mouse:true,
      start:()=>{
        adjust?.();load(true);anchor=goal;dragging=true;stage.classList.add('turning');
      },
      move:({dx,width})=>set(anchor+dx/(Math.max(240,width)*.397)),
      end:({cancelled})=>{
        dragging=false;stage.classList.remove('turning');
        if(cancelled)set(anchor);
      }
    });
    stage.addEventListener('keydown',e=>{
      if(e.target!==stage||e.altKey||e.ctrlKey||e.metaKey)return;
      const n={ArrowRight:goal+.125,ArrowLeft:goal-.125,ArrowUp:goal+.125,ArrowDown:goal-.125,
        Home:-1,End:1,Escape:0,Enter:0,' ':0}[e.key];
      if(n===undefined)return;
      e.preventDefault();load(true);set(n);
    });
    reset.addEventListener('click',()=>set(0));
    reduced.addEventListener?.('change',()=>{look=nod=track=0;paint();load()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){load();paint()}});
    window.addEventListener('pageshow',()=>{resize();load()});
    stage.tabIndex=0;
    for(const [k,v] of Object.entries({role:'slider','aria-valuemin':0,'aria-valuemax':100,
      'aria-label':name+'，左右方向键调整，回车复位','aria-describedby':'gesture-'+key}))stage.setAttribute(k,v);
    // Keep the reset button outside the slider's accessibility subtree.
    head.append(reset);
    head.classList.add('is-interactive');reset.hidden=false;
    describe();
  }
  // In the narrow edition the three links stay intact. The front print opens
  // the loupe. A tap on either exposed wing selects it first.
  function prints(){
    const deck=document.querySelector('.audio-plates');
    if(!deck)return;
    const work=deck.parentElement;
    const items=[...deck.querySelectorAll('.exhibit')];
    if(items.length!==3||!work.classList.contains('folio-work'))return;
    const tools=document.createElement('div');
    tools.className='print-tabs';
    tools.setAttribute('role','group');
    tools.setAttribute('aria-label','左右滑动或选择耳机海报');
    let index=0,delta=0;
    const tabs=items.map((item,i)=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=item.querySelector('figcaption').textContent.split(' · ')[0].trim();
      button.addEventListener('click',()=>choose(i));
      button.addEventListener('keydown',e=>{
        if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
        e.preventDefault();choose(index+(e.key==='ArrowRight'?1:-1));
        tabs[index].focus({preventScroll:true});
      });
      tools.append(button);
      item.querySelector('.zoomable').addEventListener('click',e=>{
        if(!compact.matches||index===i||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
        e.preventDefault();e.stopImmediatePropagation();choose(i);
      },true);
      return button;
    });
    work.append(tools);
    function choose(next){
      index=(next+3)%3;
      const active=compact.matches;
      tools.hidden=!active;
      work.classList.toggle('compare-rack',active);
      items.forEach((item,i)=>{
        const side=(i-index+4)%3-1,link=item.querySelector('a');
        tabs[i].setAttribute('aria-pressed',String(!side));
        if(active){
          item.style.setProperty('--side',String(side));
          item.dataset.wing=String(side);
          item.setAttribute('aria-hidden',String(!!side));
          link.tabIndex=side?-1:0;
        }else{
          item.style.removeProperty('--side');delete item.dataset.wing;
          item.removeAttribute('aria-hidden');link.removeAttribute('tabindex');
        }
      });
    }
    function adapt(){
      work.classList.remove('sliding');work.style.removeProperty('--pan');
      choose(index);window.readingMotion?.schedule();
    }
    compact.addEventListener?.('change',adapt);adapt();
    window.folioTouch?.(work,{
      start:()=>{delta=0;if(compact.matches)work.classList.add('sliding')},
      move:({dx,width})=>{
        if(!compact.matches)return;
        delta=dx;
        work.style.setProperty('--pan',fmt(clamp(dx/(width*.55))));
      },
      end:({cancelled,width})=>{
        work.classList.remove('sliding');work.style.removeProperty('--pan');
        if(!cancelled&&compact.matches&&Math.abs(delta)>Math.max(28,width*.105))choose(index+(delta>0?-1:1));
      }
    });
  }
  // The diagram is a second view of the live proof, not a guessed measurement.
  const slot=document.querySelector('#window-adjusted');
  const fragment=document.querySelector('.adjusted-slot');
  if(slot&&fragment){
    const copy=()=>fragment.setAttribute('d',slot.getAttribute('d'));
    copy();
    new MutationObserver(copy).observe(slot,{attributes:true,attributeFilter:['d']});
  }
  for(const diagram of document.querySelectorAll('.layer-anatomy,.channel-path,.stress-stage,.scent-signs,.register-detail,.case-facts')){
    window.readingMotion?.story(diagram,t=>diagram.style.setProperty('--unpack',fmt(t)),{
      ambient:true,start:.04,end:.49,damping:58,reset:()=>diagram.style.removeProperty('--unpack')
    });
    if(diagram.matches('.layer-anatomy,.scent-signs,.register-detail')){
      window.folioPointer?.(diagram,(x,y,w)=>{
        diagram.style.setProperty('--point',fmt(x));
        diagram.style.setProperty('--react',fmt(w));
      });
      window.folioTouch?.(diagram);
    }
  }
  // Let the sticky stops settle before the first deep link. A reader's own
  // touch, keystroke or wheel always cancels the correction, including on slow loads.
  function alignStudy(initial=false){
    const hash=location.hash;
    if(!['#art-direction','#mujian','#coffee-faces','#job-cases','#lab','#flat-originals','#bench-results','#revision','#legibility','#open-models','#pack-handoff'].includes(hash))return;
    if(initial&&performance.getEntriesByType?.('navigation')[0]?.type==='back_forward')return;
    const target=document.getElementById(hash.slice(1));
    if(!target)return;
    const events=['wheel','pointerdown','keydown','touchstart','pagehide','hashchange'];
    let cancelled=false;
    function stop(){
      cancelled=true;
      events.forEach(n=>window.removeEventListener(n,stop,true));
    }
    events.forEach(n=>window.addEventListener(n,stop,{capture:true,passive:true}));
    const ready=document.readyState==='complete'?Promise.resolve():
      new Promise(resolve=>window.addEventListener('load',resolve,{once:true}));
    Promise.all([ready,document.fonts?.ready]).then(()=>{
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(cancelled||location.hash!==hash)return stop();
        const top=target.getBoundingClientRect().top;
        const dock=[...document.querySelectorAll('.mast,.scene-contents')].reduce((y,el)=>
          y+(getComputedStyle(el).position==='sticky'?el.offsetHeight:0),0);
        if(top<dock-.5 ||top>dock+64)target.scrollIntoView({block:'start',behavior:'instant'});
        stop();
      }));
    });
  }
  // A fragment visited while the system motion preference changes can be
  // resolved against the previous scroll height. Only repair that narrow race,
  // leaving ordinary smooth links, manual scrolling and history restoration alone.
  let motionChanged=-Infinity,fragmentChanged=-Infinity;
  const repair=()=>{
    if(Math.abs(motionChanged-fragmentChanged)<480)alignStudy();
  };
  window.addEventListener('hashchange',()=>{fragmentChanged=performance.now();repair()});
  for(const name of ['wheel','pointerdown','keydown','touchstart','pagehide'])
    window.addEventListener(name,()=>{fragmentChanged=-Infinity},{passive:true,capture:true});
  reduced.addEventListener('change',()=>{motionChanged=performance.now();repair()});
  alignStudy(true);
  prints();
  document.querySelectorAll('.studio-intro').forEach(study);
})();
