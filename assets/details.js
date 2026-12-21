(() => {
  'use strict';
  const q = (s, root=document)=>root.querySelector(s);
  const all = (s, root=document)=>Array.from(root.querySelectorAll(s));
  const reduce = window.folioPreference || matchMedia('(prefers-reduced-motion: reduce)');
  function pressed(root, selector, attr, value) {
    for(const b of all(selector, root)) b.setAttribute('aria-pressed',String(b.dataset[attr]===value));
  }
  function indexBar(){
    const nav=q('.chapter-toc'), bar=q('.mast');
    if(!nav || !bar)return;
    const targets=all('a',nav).map(link=>({link,section:document.getElementById(link.hash.slice(1))})).filter(x=>x.section);
    // Native fragments use the sticky child's current offset on a return trip.
    // Keep native focus and history, but align the stable start of its scroll range.
    nav.addEventListener('click',event=>{
      if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.defaultPrevented)return;
      const link=event.target.closest('a');
      const section=targets.find(o=>o.link===link)?.section;
      if(!section?.matches('.folio-work > *'))return;
      const range=section.closest('.folio-range.is-pinned');
      if(!range)return;
      requestAnimationFrame(()=>{
        if(location.hash===link.hash&&range.classList.contains('is-pinned'))range.scrollIntoView({block:'start'});
      });
    });
    // Intersection notifications arrive after a jump. Resolve the active stage from its
    // live scroll range, even when a hash/back action crosses several unseen exhibits.
    const scenes=all('.folio-range').map(track=>({
      track,owner:targets.filter(o=>track.contains(o.section)||o.section.contains(track)).pop()
    }));
    function pinned(visible){
      for(const {track,owner} of scenes){
        if(!visible.includes(owner)||!track.classList.contains('is-pinned'))continue;
        const pos=parseFloat(track.style.getPropertyValue('--dock'))-track.getBoundingClientRect().top;
        if(pos>=-1&&pos<=parseFloat(track.style.getPropertyValue('--hold'))+1)return owner;
      }
    }
    // Align whole section labels with the sticky rail at rest, including after zoom.
    let current, raf, cursor=0, slots=0, pitch=0;
    const host=nav.parentElement;
    const move=(x,instant=false)=>nav.scrollTo({left:Math.max(0,x),behavior:instant||reduce.matches?'instant':'smooth'});
    function arrow(direction){
      const button=document.createElement('button');
      button.type='button';button.className='toc-step';button.hidden=true;
      button.setAttribute('aria-label',direction<0?'向前翻阅章节':'向后翻阅章节');
      button.addEventListener('click',()=>move((Math.round(nav.scrollLeft/pitch)+slots*direction)*pitch));
      return button;
    }
    const prev=arrow(-1),nextPage=arrow(1);
    nav.before(prev);nav.after(nextPage);
    function edges(){
      prev.disabled=nav.scrollLeft<=1;
      nextPage.disabled=nav.scrollLeft+nav.clientWidth>=nav.scrollWidth-1;
    }
    function reveal(link,instant){
      if(!slots||!link)return;
      const pos=targets.findIndex(o=>o.link===link);
      if(pos>=0)move((pos-Math.floor((slots-1)/2))*pitch,instant);
    }
    function measure(){
      host.removeAttribute('data-pages');
      const paged=nav.scrollWidth>nav.clientWidth+1;
      prev.hidden=nextPage.hidden=!paged;
      slots=0;
      if(!paged){nav.scrollLeft=0;return}
      const maxWidth=Math.max(...targets.map(o=>o.link.getBoundingClientRect().width));
      host.setAttribute('data-pages','');
      const width=nav.getBoundingClientRect().width;
      slots=Math.max(1,Math.floor(width/(maxWidth+12)));
      pitch=width/slots;
      nav.style.setProperty('--slot',pitch+'px');
      reveal(nav.querySelector('a:focus')||current,true);
      edges();
    }
    nav.addEventListener('scroll',edges,{passive:true});
    nav.addEventListener('focusin',e=>{if(e.target.matches('a:focus-visible'))reveal(e.target,true)});
    measure();
    if('ResizeObserver' in window)new ResizeObserver(measure).observe(host);
    else window.addEventListener('resize',measure);
    document.fonts?.ready.then(measure);
    function locate(){
      raf=0;
      const y=Math.max(0,bar.getBoundingClientRect().bottom)+nav.offsetHeight+Math.min(90,innerHeight*.12);
      const visible=targets.filter(o=>o.section.getClientRects().length);
      const here=visible.filter(o=>{
        const panel=o.section.closest('.folio-range.is-pinned')||o.section;
        return panel.getBoundingClientRect().top<=y;
      });
      const held=!reduce.matches&&pinned(visible);
      const item=held||here[here.length-1]||visible[0];
      if(!item)return;
      if(current!==item.link){
        current?.removeAttribute('aria-current');
        current=item.link;
        current.setAttribute('aria-current','location');
        if(!nav.querySelector('a:focus-visible'))reveal(current);
      }
      const start=q('.scene-track').offsetHeight+bar.offsetHeight;
      const end=document.documentElement.scrollHeight-innerHeight;
      const value=Math.max(0,Math.min(1,(scrollY-start+bar.offsetHeight)/Math.max(1,end-start+bar.offsetHeight)));
      if(cursor!==value){cursor=value;bar.style.setProperty('--read',value)}
    }
    function next(){if(!raf)raf=requestAnimationFrame(locate)}
    for(const e of ['scroll','resize','hashchange','pageshow'])window.addEventListener(e,next,{passive:true});
    document.addEventListener('click',next);
    if('ResizeObserver' in window)new ResizeObserver(next).observe(document.body);
    next();
  }
  function pressBoard(){
    const controls=q('.press-tools'), root=q('.revision');
    if(!controls)return;
    const notes={
      before:'原题「慢焙时刻」，使用专属木刻字稿。',
      after:'换成「周末开杯」，三张广告切回可编辑排字。',
      delta:'亮框圈出改动范围。场景图没有标题，两版完全一致。'
    };
    function view(v){
      root.dataset.view=v;
      pressed(controls,'button','proofView',v);
      q('p',controls).textContent=notes[v];
    }
    all('button',controls).forEach(btn=>btn.addEventListener('click',()=>view(btn.dataset.proofView)));
    controls.hidden=false;view('delta');
    for(const img of all('.print-paper img',root)){
      const fail=()=>{img.closest('.print-paper').classList.add('lost')};
      if(img.complete&&!img.naturalWidth)fail();
      else img.addEventListener('error',fail,{once:true});
    }
  }
  function paperGate(){
    const root=q('.fold-card');
    if(!root)return;
    const range=q('input',root), slider=q('.gate-room',root);
    const tell=q('figcaption span',root);
    let tween=0, pointer=null;
    function pose(n){
      n=Math.max(0,Math.min(100,Math.round(n)));
      range.value=n;
      root.style.setProperty('--open',(180-n*1.8).toFixed(1)+'deg');
      root.style.setProperty('--shade',(.32*Math.sin(n*Math.PI/100)).toFixed(3));
      root.style.setProperty('--lean',(-Math.sin(Math.PI*n/100)*13).toFixed(1)+'deg');
      root.style.setProperty('--lift',(1+.06*Math.sin(n*Math.PI/100)).toFixed(3));
      const note=n<9?'合拢时，封面图案在中缝相接。':n<51?'打开两翼，查看数字格被遮住的范围。':n<96?'检查两侧插画与中央数字格之间的折线。':'完全展开，内页三幅图案连成一体。';
      if(tell.textContent!==note)tell.textContent=note;
      range.setAttribute('aria-valuetext',n+'% 展开');
      slider.setAttribute('aria-label','雪夜市集屏风卡，'+note);
      pressed(root,'[data-open]','open',String(n));
    }
    function go(to){
      cancelAnimationFrame(tween);
      const a=+range.value, start=performance.now();
      const duration=310+Math.abs(to-a)*5;
      if(reduce.matches || a===to){pose(to);return}
      function tick(now){
        const t=Math.min(1,Math.max(0,(now-start)/duration));
        pose(a+(to-a)*(t*t*(3-2*t)));
        if(t<1)tween=requestAnimationFrame(tick);
      }
      tween=requestAnimationFrame(tick);
    }
    all('[data-open]',root).forEach(btn=>btn.addEventListener('click',()=>go(+btn.dataset.open)));
    range.addEventListener('input',()=>{cancelAnimationFrame(tween);pose(+range.value)});
    let initial,side;
    window.folioTouch?.(slider,{
      start:g=>{
        stopScroll?.();cancelAnimationFrame(tween);
        initial=+range.value;side=g.x<g.left+g.width*.5?-1:1;
      },
      move:({dx,width})=>pose(initial+dx*side*220/width),
      tap:()=>{stopScroll?.();go(+range.value>=80?0:100)}
    });
    slider.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='mouse'||!e.isPrimary || e.button!==0)return;
      cancelAnimationFrame(tween);
      const r=slider.getBoundingClientRect();
      pointer={id:e.pointerId,x:e.clientX,start:+range.value,scale:(e.clientX<r.left+r.width*.5?-1:1)*220/r.width,dist:0};
      slider.setPointerCapture(e.pointerId);
    });
    slider.addEventListener('pointermove',e=>{
      if(e.pointerId!==pointer?.id)return;
      const dx=e.clientX-pointer.x;
      pointer.dist=Math.max(pointer.dist,Math.abs(dx));
      if(pointer.dist>4)pose(pointer.start+dx*pointer.scale);
    });
    for(const k of ['lostpointercapture','pointercancel','pointerup'])slider.addEventListener(k,e=>{
      if(pointer?.id!==e.pointerId)return;
      if(k==='pointerup'&&pointer.dist<=4)go(+range.value>=80?0:100);
      pointer=null;
    });
    reduce.addEventListener?.('change',()=>cancelAnimationFrame(tween));
    document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(tween)});
    pose(64);q('.gate-controls',root).hidden=false;
    const stopScroll=window.readingMotion?.follow(root,(value)=>{
      cancelAnimationFrame(tween);
      const next=Math.round(value*100);
      if(next!==+range.value)pose(next);
    },()=>pose(64));
  }
  function inspect(){
    const root=q('.preflight');
    if(!root)return;
    const text={
      origin:'「COLOMBIA」紧挨街景，读者容易把主题名理解成产地。先和商品方核实地名在系列中的用法。',
      badge:'金色圆标写着「精选云南小粒咖啡」，和上方的地名指向不同。先核对原料信息，再统一四款包装的标注。',
      claims:'「独有专利配方」「多重专业认证」出现在概念稿中。印前要逐条核对依据，无法确认的就删掉。'
    };
    function select(value){
      q('.inspect-paper',root).dataset.spot=value;
      pressed(root,'[data-spot]:is(button)','spot',value);
      q('.inspect-summary',root).textContent=text[value];
    }
    for(const b of all('button',root))b.addEventListener('click',()=>select(b.dataset.spot));
    q('.mode-control',root).hidden=false;
    select('origin');
  }
  function fragrances(){
    const kit=q('.kit-stage'),viewer=q('#mu-inspect');
    if(!kit||!viewer)return;
    const scene=q('#scent-scenes'),source=q('.kit-sheet'),flipper=q('.kit-flip',kit),action=q('.turn-over',kit);
    const names={tea:'白茶',yuzu:'青柚',wood:'乌木'};
    const tag={tea:'半轮晨光与浅绿色，呼应白茶。',yuzu:'果肉切面，与正午的圆光呼应。',wood:'月牙与蓝色水面，衬出乌木的白字。'};
    let selected=q('input:checked',scene)?.id.slice(6)||'all';
    if(!Object.hasOwn(names,selected))selected='yuzu';
    let syncing=false;
    function display(){
      const back=kit.dataset.flip==='back';
      const next=back?'翻回正面':'翻看背面';
      flipper.setAttribute('aria-label',names[selected]+'试香卡，'+next);
      action.textContent=next;
      q('[role=status]',kit).textContent=names[selected]+' · '+(back?'背面留出试香区和两次闻香记录。':tag[selected]);
    }
    function change(next, from){
      if(!Object.hasOwn(names,next))return;
      selected=next;
      kit.dataset.variant=next;
      pressed(kit,'[data-aroma]','aroma',next);
      display();
      q('.label-lens').dataset.chosen=next;
      const input=q('#scent-'+next);
      if(from!=='scene'&&from!=='initial'&&!input.checked){
        input.checked=true;
        if(/^#scent-(all|tea|yuzu|wood)$/.test(location.hash)){
          try{history.replaceState(history.state,'','#'+input.id)}catch{}
        }
      }
      if(from!=='viewer'&&!q('.mu-tools',viewer).hidden && viewer.dataset.scent!==next){
        syncing=true;
        q('button[data-scent="'+next+'"]',viewer)?.click();
        syncing=false;
      }
    }
    function flip(){kit.dataset.flip=kit.dataset.flip==='front'?'back':'front';display()}
    flipper.addEventListener('click',flip);action.addEventListener('click',flip);
    for(const b of all('[data-aroma]',kit))b.addEventListener('click',()=>change(b.dataset.aroma,'kit'));
    scene.addEventListener('change',e=>change(e.target.id.slice(6),'scene'));
    viewer.addEventListener('click',e=>{
      const button=e.target.closest('button[data-scent]');
      if(!button||syncing)return;
      change(button.dataset.scent,'viewer');
    },true);
    const tools=q('.mu-tools',viewer);
    function ready(){
      if(tools.hidden)return;
      if(viewer.dataset.scent!==selected)change(selected,'initial');
    }
    new MutationObserver(ready).observe(tools,{attributes:true,attributeFilter:['hidden']});
    function show(){source.hidden=true;kit.hidden=false}
    if(source.complete&&source.naturalWidth)show();
    else source.addEventListener('load',show,{once:true});
    change(selected,'initial');
    ready();
    window.readingMotion?.follow(kit,(value,p)=>{
      // Fan out the papers first. Keep the face upright through the main reading area.
      const spread=Math.min(1,value*2.6);
      const t=Math.max(0,Math.min(1,(p-.51)/.17));
      const flip=t*t*(3-2*t);
      kit.dataset.flow='';
      kit.style.setProperty('--flip',flip.toFixed(4));
      kit.style.setProperty('--spread',spread.toFixed(4));
      const side=flip>.5?'back':'front';
      if(side!==kit.dataset.flip){kit.dataset.flip=side;display()}
    },()=>{delete kit.dataset.flow});
  }
  function printShop(root){
    function apply(button) {
      root.dataset.mode=button.dataset.plate;
      q('figcaption',root).textContent=button.dataset.hint;
      pressed(root,'button','plate',button.dataset.plate);
    }
    all('button',root).forEach(b=>b.addEventListener('click',()=>apply(b)));
    apply(q('button',root));
    q('.mode-control',root).hidden=false;
  }
  indexBar();pressBoard();paperGate();inspect();fragrances();
  all('.craft-figure').forEach(printShop);
})();
