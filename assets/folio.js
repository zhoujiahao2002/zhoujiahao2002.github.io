// One scroll coordinate controls the artwork, its vector study and the copy.
(()=>{
  'use strict';
  // key, whole spread, stable visual target, distance in visible screens, ordered captions
  const scenes=[
    ['revision','.press-table','.press-table',.93,[
      ['原稿','「慢焙时刻」用木刻字，字形呼应包装上的油墨。'],
      ['改标题','换成「周末开杯」，三张广告图重新排字。'],
      ['查差异','亮框标出改动范围。无标题的场景图保持原样。']]],
    ['exports','.export-spread','.export-spread',.95,[
      ['一份资料','我用同一份咖啡豆资料，试做整套商品物料。'],
      ['分画幅','方形首图、竖版海报和横幅各自安排标题。'],
      ['核交付','我逐张核对四幅图的尺寸，场景图单独保留。']]],
    ['audio','.audio-plates','.audio-plates',1.02,[
      ['定主体','三稿共用同一张耳机图，标题也保持一致。'],
      ['换场景','我为新品发布、商品详情和主题活动各做一稿。'],
      ['看轮廓','对照耳罩与头梁，再看标题有没有抢走视线。']]],
    ['shoe','.shoe-case','.shoe-case .pair',.94,[
      ['推荐稿','工作台先给这双鞋配了橙色跑道。'],
      ['改简报','我把场景改成广州清晨的桥下，保留远处暖光。'],
      ['并排看','对照两种光线，检查鞋身配色和轮廓。']]],
    ['type','.type-spread','.type-window',.72,[
      ['可改字','标题独立成层，改字时可以保留底画。'],
      ['看笔锋','木刻字的笔锋呼应咖啡上方的热流。'],
      ['定规则','换了标题就停用旧字稿，切回可编辑排字。']]],
    ['fit','#house-work','.fit-evidence',1.1,[
      ['对盒面','原效果图里的门窗间距和实际盒面有出入。'],
      ['调窗格','我把窗格单独拆出，按折线位置调整宽度。'],
      ['核间距','对照虚线，检查窗格与两侧折线的距离。']]],
    ['drawer','#drawer-work .process-evidence','.jewel-study',.77,[
      ['看正面','我把图案集中在盒盖和三层抽屉前片。'],
      ['拉开看','中层抽屉拉开，侧壁露出一片纯色。'],
      ['查边缘','看纹样是否刚好收在前片的边缘。']]],
    ['proposal','#proposal-work .process-evidence','.proposal-stage .craft-art',.83,[
      ['定方向','我按客户反馈调整了提案的参考图。'],
      ['比两稿','把两套图案放在一起，比较疏密与轮廓。'],
      ['交路径','效果图之外，我另交矢量轮廓供工厂编辑。']]],
    ['basket','#basket-work .process-evidence','.basket-stage .craft-art',.83,[
      ['分两侧','我把左右花纹拆开，各自调整。'],
      ['嵌字形','我用路径偏移修整轮廓，再嵌入艺术字。'],
      ['看衔接','合起来看两侧花纹与中央字形的间距。']]],
    ['screen','#screen-work .process-evidence','.fold-card',1.02,[
      ['看封面','合起两翼，先看封面的图案如何接合。'],
      ['查遮挡','沿着折线，检查两翼会挡住哪些内容。'],
      ['读内页','展开后，中央数字格和两翼插画一起看。']]],
    ['handoff','#pack-handoff','.path-proof',.87,[
      ['看成盒','我先用样机让客户确认图案比例。'],
      ['分轮廓','工厂需要继续制作，我补描了图案路径。'],
      ['留节点','保留可编辑节点，方便工厂调整轮廓。']]],
    ['faces','.face-deck','.faces',1,[
      ['认系列','我用白色品牌栏把四款黑盒连成一组。'],
      ['翻面看','正面用街景分款，背面留给四步冲泡说明。'],
      ['看成盒','两盒并置，检查街景和品牌栏的视觉顺序。']]],
    ['preflight','#preflight','.inspect-paper a',.8,[
      ['看地名','盒面上的「COLOMBIA」容易被读成产地。'],
      ['找豆源','旁边的金章却写着「精选云南小粒咖啡」。'],
      ['印前核实','我会先请商品方确认豆源和地名的关系。']]],
    ['atlas','#origin-atlas','.atlas-art',.99,[
      ['定视线','我用街道把视线引向画面深处。'],
      ['换地标','钟楼、雕像、石柱和塔楼分别对应四款。'],
      ['对照看','点选另一幅街景，比较街道尽头的轮廓。']]],
    ['bottle','#mu-inspect','.mu-theater',1,[
      ['看瓶型','三款香型共用同一款透光泵瓶。'],
      ['看正面','把香型、时刻和日月符号放在一起。'],
      ['转侧面','查看竖纹与字标的位置和泵嘴的朝向。']]],
    ['labels','#label-audit','.label-lens',.73,[
      ['认颜色','三款瓶标并排，先看底色的差异。'],
      ['转灰度','白茶和青柚都是站姿，差别在茶杯和柚子。'],
      ['辨符号','缩小瓶身，复查晨光与柚瓣的轮廓。']]],
    ['cards','#scent-cards','.scent-kit',1,[
      ['认香型','时刻符号和香名出现在卡片正面。'],
      ['看纹样','晨光、柚瓣、月牙随香型改变。'],
      ['翻背面','我给试香和手写记录各留出位置。']]],
    ['film','#mu-motion','.mu-films',.68,[
      ['对瓶标','三款泵瓶共用模型，分别贴上各自的瓶标。'],
      ['转竖屏','让三组标题都避开泵嘴。'],
      ['看切换','播放短片，观察按头下压与回弹。']]]
  ];
  const reduced=window.folioPreference || matchMedia('(prefers-reduced-motion:reduce)');
  // Keep the cue strip in normal flow while the packaging spread has two columns.
  const stackedFit=matchMedia('(max-width:47rem)');
  const mast=document.querySelector('.mast');
  const nav=document.querySelector('.scene-contents');
  const visible=new Set(), items=new Map();
  const unit=n=>Math.max(0,Math.min(1,n));
  const smooth=x=>x*x*(3-2*x);
  const el=(tag,cls,parent,text)=>{
    const node=document.createElement(tag);
    node.className=cls;
    if(text)node.textContent=text;
    if(parent)parent.append(node);
    return node;
  };
  const schedule=()=>window.readingMotion?.schedule();
  const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    for(const e of entries){
      const item=items.get(e.target);
      if(e.isIntersecting)visible.add(item);
      else{
        visible.delete(item);
        if(item.held){item.held=false;item.track.removeAttribute('data-hold')}
        item.pos=null;item.lastTime=0;
      }
    }
    schedule();
  },{rootMargin:'500px 0px'}):null;

  function caption(c){
    const rail=el('div','folio-rail',c.pin);
    const mark=window.folioMark?.(c.key);
    if(mark){rail.append(mark);c.mark=mark}
    const group=el('div','folio-lines',rail);
    const tabs=el('div','folio-tabs',rail);
    tabs.setAttribute('role','group');tabs.setAttribute('aria-label','选择演示阶段');
    c.tabs=[];c.lines=[];c.rail=rail;
    c.copy.forEach(([title,summary],index)=>{
      const line=el('div','folio-line',group);
      el('strong','folio-label',line,title);
      el('span','folio-sentence',line,summary);
      const btn=el('button','folio-cue',tabs);
      btn.type='button';btn.setAttribute('aria-label','查看'+title+'阶段');
      btn.title=title;
      el('i','folio-notch',btn);
      btn.addEventListener('click',()=>{
        if(!c.distance)return;
        const start=c.track.getBoundingClientRect().top+scrollY-c.top;
        const reach=Math.min(c.distance,Math.max(1,document.documentElement.scrollHeight-innerHeight-start));
        const dest=start+[.02,.5,.977][index]*reach;
        c.last=-1;
        for(const resume of c.resume)resume();
        scrollTo({top:Math.max(0,dest),behavior:'smooth'});
        schedule();
      });
      c.tabs.push(btn);c.lines.push(line);
    });
  }
  // These paths are drawn in the project itself, so the guides share the same
  // optical centre and scroll distance as the item underneath them.
  function drawing(root,cls,view){
    const n=document.createElementNS('http://www.w3.org/2000/svg','svg');
    n.setAttribute('viewBox',view);n.setAttribute('preserveAspectRatio','none');
    n.setAttribute('class','folio-vector '+cls);
    n.setAttribute('fill','none');n.setAttribute('aria-hidden','true');n.setAttribute('focusable','false');
    root.prepend(n);
    return (d,name,attrs={})=>{
      const path=document.createElementNS(n.namespaceURI,'path');
      path.setAttribute('d',d);path.setAttribute('class',name);path.setAttribute('vector-effect','non-scaling-stroke');
      for(const [key,v] of Object.entries(attrs))path.setAttribute(key,v);
      n.append(path);
      return path;
    };
  }
  function artwork(c){
    if(c.key==='audio')return window.soundField?.(c.work);
    if(c.key==='exports'){
      const add=drawing(c.work,'layout-register','0 0 1200 376');
      // Registration targets, cutting guides and four page rectangles.
      for(const x of [16,1184])for(const y of [24,352]){
        add('M'+(x-10)+' '+y+'h20M'+x+' '+(y-10)+'v20M'+(x-5)+' '+y+'a5 5 0 1 0 10 0a5 5 0 1 0 -10 0','fiducial');
      }
      const cuts=add('M40 24H1160M40 352H1160','trim-track');
      add('M-15 24H15M0 18V30M-15 352H15M0 346V358M0 26V350','register-needle');
      const frames=[[45,80,234,234],[323,45,202,269],[573,135,318,179],[939,145,222,169]].map(([x,y,w,h])=>{
        const box=add('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'z','page-outline',{pathLength:1});
        const corner=add('M'+(x-10)+' '+y+'h23M'+x+' '+(y-10)+'v23M'+(x+w-13)+' '+y+'h23M'+(x+w)+' '+(y-10)+'v23','trim-corner');
        return [box,corner];
      });
      return t=>{
        cuts.style.strokeDashoffset=String(-t*45);
        for(const [index,[box,corner]] of frames.entries()){
          const p=unit((t+.04-.03*index)*1.65);
          box.setAttribute('stroke-dashoffset',String(1-p));
          corner.style.opacity=String(.15+.85*p);
        }
      };
    }
    if(c.key==='handoff'){
      const target=c.work.querySelector('.path-table');
      const add=drawing(target,'gold-spacing','0 0 1000 560');
      const lines=[165,286,404].map((y,i)=>add('M335 '+y+'C461 '+(y-55+i*54)+' 539 '+(y-55+i*54)+' 665 '+y,'gold-tie',{pathLength:1}));
      // Keep the light points on the same three Béziers as the drawing.
      for(const line of lines){
        const shine=line.cloneNode(false);
        shine.setAttribute('class','gold-catch');
        line.after(shine);
      }
      return t=>lines.forEach((a,i)=>{
        const p=unit((t-.30-i*.08)*2.4);
        a.setAttribute('stroke-dashoffset',String(1-p));
        a.style.opacity=String(unit((t-.35)*3.8));
        a.nextElementSibling.style.setProperty('--exposed',String(unit((p-.72)*3.6)));
      });
    }
    if(c.key==='bottle'){
      const add=drawing(c.focus,'bottle-orbits','0 0 700 500');
      const arcs=[0,1,2].map((_,i)=>add('M '+(60+i*30)+' 350 Q 25 80 411 '+(68+i*18)+' C 709 45 674 330 551 '+(403-12*i),'scent-orbit',{pathLength:1}));
      for(const arc of arcs){
        const shine=arc.cloneNode(false);
        shine.setAttribute('class','scent-catch');
        arc.after(shine);
      }
      const axis=add('M52 458H648M350 42V68M350 426V474','scent-axis');
      return t=>{
        axis.style.strokeDashoffset=String(t*46);
        for(const [i,path] of arcs.entries()){
          path.setAttribute('stroke-dashoffset',String(.96-unit(t*1.4-i*.125)));
          path.style.opacity=String((.63-i*.125)*(1-.4*t));
          path.nextElementSibling.style.setProperty('--exposed',String(unit((t*1.4-i*.125-.66)*3)));
        }
      };
    }
  }

  function mount([key,selector,focus,span,copy]){
    const node=document.querySelector(selector);
    if(!node)return;
    const track=el('div','folio-range');
    track.dataset.folio=key;
    const pin=el('div','folio-pin',track),work=el('div','folio-work',pin);
    const anchor=key==='revision'?document.querySelector('.press-tools'):node;
    anchor.before(track);
    if(key==='revision')work.append(anchor);
    work.append(node);
    const c={key,span,node,track,work,pin,copy,focus:work.querySelector(focus)||node,
      top:0,distance:0,progress:0,step:-1,pos:null,lastTime:0,last:-1,resume:new Set()};
    c.motif=artwork(c);
    caption(c);
    items.set(track,c);
    if(io)io.observe(track);else visible.add(c);
  }
  function stickyH(node){
    return node&&getComputedStyle(node).position==='sticky'?node.offsetHeight:0;
  }
  // Anchor the visual, not the start of the article. The caption takes the closer
  // edge of the spread on stacked layouts so both remain readable.
  let metricsPending=0;
  function layout(){
    metricsPending=0;
    const h=innerHeight,top=stickyH(mast)+stickyH(nav);
    if(reduced.matches){
      for(const c of items.values()){
        c.track.classList.remove('is-pinned');
        c.track.removeAttribute('data-hold');
        c.distance=0;c.pos=null;c.progress=null;c.held=false;c.last=-1;
      }
      return;
    }
    const room=h-top;
    // The bottle sits above its orientation and scent controls in portrait.
    // Reserve their measured space after both sticky bars and the cue strip.
    if(bottle && innerWidth<=768){
      const tools=bottle.work.querySelector('.mu-tools');
      if(tools){
        const controls=tools.getBoundingClientRect().bottom-bottle.focus.getBoundingClientRect().bottom;
        const free=room-bottle.rail.offsetHeight-Math.max(0,controls)-12;
        bottle.track.style.setProperty('--bottle-room',Math.floor(free)+'px');
      }
    }
    const changes=[];
    for(const c of items.values()){
      const bounds=c.work.getBoundingClientRect();
      const art=c.focus.getBoundingClientRect();
      const rail=c.rail.offsetHeight;
      if(!bounds.height)continue;
      const height=art.height||bounds.height;
      const center=art.height?art.top-bounds.top+art.height*.5:bounds.height*.5;
      const fitMobile=c.key==='fit'&&stackedFit.matches;
      const before=fitMobile||center<bounds.height*.5-28;
      const offset=before&&!fitMobile?center+rail:center;
      const extent=bounds.height+rail;
      // When the caption precedes the artwork, spend available top space
      // on the panel's trailing controls before letting them fall below the fold.
      const centered=top+room/2-offset;
      const target=before&&!fitMobile ? Math.max(centered-room*.11,Math.min(centered,h-8-extent)):centered;
      const tabStart=fitMobile?c.node.querySelector('.process-view').getBoundingClientRect().top-bounds.top:0;
      const low=fitMobile ? top+rail+4-tabStart : before?top+3:
        c.key==='revision'?top+4:top+8-(center-height*.5);
      const high=before?h-8-offset-height*.5:h-4-extent;
      const y=Math.round(low<=high?Math.min(high,Math.max(low,target)):before?low:high);
      const use=!reduced.matches && CSS.supports('position','sticky') && room>=310 && rail<room*.38 && height+rail<room*1.18 && low-high<=room*.20;
      const length=use?Math.round(Math.max(340,Math.min(970,room*c.span))):0;
      changes.push({c,y,length,before,use,tabStart,rail});
    }
    for(const {c,y,length,before,use,tabStart,rail} of changes){
      if(tabStart){
        c.pin.style.setProperty('--tab-start',tabStart+'px');
        c.pin.style.setProperty('--cue-h',rail+'px');
      }
      c.top=y;c.distance=length;
      c.track.classList.toggle('is-pinned',use);
      c.track.classList.toggle('rail-first',before);
      c.track.style.setProperty('--hold',length+'px');
      c.track.style.setProperty('--dock',y+'px');
      if(!use){c.pos=null;c.progress=null;c.last=-1;c.held=false;c.track.removeAttribute('data-hold')}
    }
    schedule();
  }
  function resize(){
    if(!metricsPending)metricsPending=requestAnimationFrame(layout);
  }
  function show(c,progress){
    const t=+progress.toFixed(4);
    if(c.last===t)return;
    c.last=t;c.progress=t;c.mark?.update(t);c.motif?.(t);
    const idx=t<.285?0:t<(c.key==='cards'?.81:.74)?1:2;
    if(c.step!==idx){
      c.rail.dataset.direction=c.step>idx?'back':'forward';
      c.step=idx;
      c.track.dataset.phase=String(idx);
      for(let i=0;i<3;i++){
        c.lines[i].setAttribute('aria-hidden',String(i!==idx));
        c.tabs[i].setAttribute('aria-pressed',String(i===idx));
      }
    }
    c.pin.style.setProperty('--playhead',String(t));
    c.track.dataset.progress=String(t);
  }
  function advance(now,height,remaining){
    const queue=[];
    for(const c of visible){
      if(!c.distance)continue;
      const box=c.track.getBoundingClientRect();
      if(!box.height||box.bottom<-500||box.top>height+500)continue;
      const offset=c.top-box.top;
      // On tall displays the last spread can reach the footer before its nominal hold ends.
      const reach=Math.min(c.distance,Math.max(1,remaining+offset));
      const raw=unit(offset/reach);
      const goal=unit((raw-.055)/.835);
      const dt=c.lastTime?Math.min(96,now-c.lastTime):16;
      c.lastTime=now;
      // Leave a short still frame on both sides. Never carry lag past the release point.
      if(c.pos===null||raw<=.003||raw>=.985||Math.abs(goal-c.pos)>.78)c.pos=goal;
      else c.pos+=(goal-c.pos)*(1-Math.exp(-dt/56));
      if(Math.abs(c.pos-goal)<.00065)c.pos=goal;
      else schedule();
      const p=c.pos;
      // Mostly linear through the middle so the second caption stays up long enough.
      const progress=p*.47+smooth(p)*.53;
      const approach=unit(-offset/Math.max(200,height*.4));
      const exit=unit((offset-c.distance)/Math.max(220,height*.46));
      // Preserve real scroll distance. Taper velocity continuously to zero at both sticky seams.
      const gap=offset<0?offset:Math.max(0,offset-c.distance);
      const radius=Math.min(184,height*.22);
      const coast=gap*(1-unit(Math.abs(gap)/radius))**2;
      queue.push([c,progress,offset>=-1&&offset<=c.distance+1,approach,exit,coast]);
    }
    for(const [c,v,held,approach,exit,coast] of queue){
      if(c.coast!==coast){
        c.pin.style.setProperty('--coast',coast.toFixed(2)+'px');
        c.coast=coast;
      }
      const edge=+((smooth(approach)-smooth(exit))).toFixed(3);
      if(edge!==c.edge){
        c.pin.style.setProperty('--edge',String(edge));
        c.pin.style.setProperty('--drift',String(Math.abs(edge)));
        c.edge=edge;
      }
      if(c.held!==held){c.held=held;c.track.toggleAttribute('data-hold',held)}
      show(c,v);
    }
  }
  function get(root){
    return items.get(root.closest('.folio-range'));
  }
  function frame(root){
    const c=get(root);
    return c?.distance?c.progress:null;
  }
  function onReset(root,callback){get(root)?.resume.add(callback)}
  for(const spec of scenes)mount(spec);
  const bottle=[...items.values()].find(c=>c.key==='bottle');
  window.folioDirector={advance,frame,onReset,resize};
  for(const c of items.values())show(c,0);
  layout();
  if(window.ResizeObserver){
    const observer=new ResizeObserver(resize);
    for(const c of items.values())for(const node of [c.work,c.rail,c.focus])observer.observe(node);
    for(const node of [mast,nav])if(node)observer.observe(node);
  }
  window.addEventListener('resize',resize,{passive:true});
  window.addEventListener('pageshow',resize);
  reduced.addEventListener?.('change',resize);
  document.fonts?.ready.then(resize);
  document.addEventListener('change',resize,true);
  document.addEventListener('toggle',resize,true);
})();
