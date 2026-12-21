import {$,$$,asset,clamp,RM,ease,scrub,keyDelta,model,tween,scents} from './matter61.js?v=06365a55d2eb';
const root=document,qs=sel=>$(root,sel),all=sel=>$$(root,sel),stateURL=new URL(location.href);
const hours={tea:['白茶','WHITE TEA','半轮日出，下面七道横线是水面上的倒影。'],yuzu:['青柚','YUZU','十六道切面，从正午的太阳里切出一颗柚子。'],wood:['乌木','EBONY','一弯月牙，六道竖线是夜里透过压纹玻璃的光。']};
const paper={square:['方形首图','1600 × 1600'],banner:['横幅','1920 × 1080'],story:['竖屏','1440 × 2560']};
function replaceUrl(values,anchor){
 try{let u=new URL(location.href);for(let [k,v]of Object.entries(values))u.searchParams.set(k,v);
 if(anchor&&qs('.day61'))u.hash=anchor;history.replaceState(history.state,'',u)}catch{}
}
function mark(node,attr,k){for(const b of $$(node,'[data-'+attr+']'))b.setAttribute('aria-pressed',String(b.getAttribute('data-'+attr)===k))}
function swap(el,src,label,animate=true){
 let old=el.src;
 if(el.alt!==label)el.alt=label;
 if(old===src)return;
 el.src=src;
 if(animate&&!RM.matches&&el.animate){
 const run=()=>{if(src===el.src)el.animate([{opacity:.6,transform:'translate3d(-7px,0,0) scale(.99)'},{opacity:1,transform:'none'}],{duration:370,easing:'cubic-bezier(.21,.7,.19,1)'})};
 if(el.decode)el.decode().then(run).catch(()=>{});else run()
 }
}
function linkControls(node,attr,cb){
 for(let el of $$(node,'[data-'+attr+']'))el.addEventListener('click',()=>cb(el.getAttribute('data-'+attr),el));
}
function onScreen(el,start,margin='210px'){
 if(!('IntersectionObserver'in window))return start();
 const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){obs.disconnect();start()}},{rootMargin:margin});
 obs.observe(el)
}
function artworkLens(dialog){
 if(!dialog)return ()=>{};
 const view=$(dialog,'.magnify61'),minus=$(dialog,'[data-minus61]'),fit=$(dialog,'[data-fit61]'),plus=$(dialog,'[data-plus61]'),img=$(view,'img');
 let zoom=1,moved=false,hold=null,w=0,h=0;
 const apply=(factor,point)=>{
  if(!w||!h)return;
  const box=view.getBoundingClientRect(),x=point?point.clientX-box.left:box.width*.5,y=point?point.clientY-box.top:box.height*.5;
  let a=(view.scrollLeft+x)/(w*zoom),b=(view.scrollTop+y)/(h*zoom);
  zoom=clamp(factor,1,4);view.classList.toggle('closeup61',zoom>1);
  img.style.width=w*zoom+'px';img.style.height=h*zoom+'px';
  fit.textContent=Math.round(100*zoom)+'%';minus.disabled=zoom<=1;plus.disabled=zoom>=4;
  view.scrollLeft=zoom===1?0:w*zoom*a-x;view.scrollTop=zoom===1?0:h*zoom*b-y;
  $(dialog,'.lenses61 span').textContent=zoom===1?'点图放大':'拖动查看 · 点图还原';
 };
 function layout(){
  if(!dialog.open||!img.complete||!img.naturalWidth)return;
  // Use the actual layout box. On Windows the stable scrollbar gutter changes the width of 1vw.
  const style=getComputedStyle(dialog),maxW=parseFloat(style.maxWidth)-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
  const extra=$(dialog,'.bar61').offsetHeight+$(dialog,'.lenses61').offsetHeight+parseFloat(style.paddingBottom);
  const mh=Math.min(parseFloat(getComputedStyle(view).maxHeight), parseFloat(style.maxHeight)-extra-2);
  const q=Math.min(1,Math.max(64,maxW-1)/img.naturalWidth,Math.max(64,mh-1)/img.naturalHeight);
  const size=r=>{w=Math.max(1,Math.floor(img.naturalWidth*r));h=Math.max(1,Math.floor(img.naturalHeight*r));view.style.width=w+'px';view.style.height=h+'px'};
  view.classList.remove('closeup61');
  size(q);
  if(view.clientWidth<w||view.clientHeight<h)size(Math.min(q,view.clientWidth/img.naturalWidth,view.clientHeight/img.naturalHeight));
  hold=null;moved=false;apply(1)
 }
 minus.onclick=()=>apply(zoom/2);fit.onclick=()=>apply(1);plus.onclick=()=>apply(zoom*2);
 view.addEventListener('pointerdown',e=>{
   moved=false;if(zoom===1||e.button!==0)return;
   if(e.pointerType==='touch'){hold={id:e.pointerId,x:e.clientX,y:e.clientY,touch:true};return}
   hold={id:e.pointerId,x:e.clientX,y:e.clientY,l:view.scrollLeft,t:view.scrollTop};view.setPointerCapture(e.pointerId)
 });
 view.addEventListener('pointermove',e=>{
   if(hold?.id!==e.pointerId)return;
   const x=e.clientX-hold.x,y=e.clientY-hold.y;
   if(Math.hypot(x,y)>4)moved=true;
   if(moved&&!hold.touch){view.scrollLeft=hold.l-x;view.scrollTop=hold.t-y}
 });
 for(let t of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(t,()=>{hold=null});
 view.onclick=e=>{if(!moved)apply(zoom===1?2:1,e)};
 img.draggable=false;img.onload=layout;
 addEventListener('resize',layout,{passive:true});
 dialog.addEventListener('close',()=>{hold=null;w=h=0;view.removeAttribute('style');img.removeAttribute('style')});
 return layout
}
function onceLoaded(){
 const back=qs('.zoom61'),openArt=artworkLens(back);
 if(back&&typeof back.showModal==='function')for(const bt of all('[data-zoom61]')){
  bt.addEventListener('click',()=>{
   const img=$(bt.parentElement,'img'),photo=$(back,'img');
   if(!img?.src)return;
   photo.src=img.src;photo.alt=img.alt;
   $(back,'strong').textContent=img.alt;
   $(back,'a.raw61').href=img.src;
   back.showModal();openArt();
  })
 }
 for(const el of all('.dialog61')){
   el.addEventListener('click',e=>{
      if(e.target.closest('[data-close61]'))el.close();
      if(e.target===el){
       const b=el.getBoundingClientRect();
       if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)el.close()
      }
   });
   el.addEventListener('keydown',e=>e.stopPropagation());
 }
 const theater=qs('.theater61');
 if(theater&&typeof theater.showModal==='function'){
   const video=$(theater,'video'),pick=$(theater,'.raw61'),hint=$(theater,'.filmhint61 span');
   let key,label,serial=0,active,desire=0,intent=false;
   function film(k,pos=0,run=true){
    const v=++serial;mark(theater,'screen61',k);theater.dataset.orientation=k;active=k;desire=pos;
    const src=asset(key+'-'+k+'.mp4?v=61');
    intent=run;
    video.pause();window.directorMedia?.dispose(video);
    video.removeAttribute('src');video.load();video.poster=asset(key+'-'+k+'.webp?v=61');
    video.setAttribute('aria-label',label+' · '+(k==='tall'?'竖屏':'横屏')+'，无对白');
    hint.textContent='原创配乐 · 无对白';
    video.onloadedmetadata=()=>{if(v!==serial)return;if(desire>0&&isFinite(video.duration))video.currentTime=clamp(desire,0,video.duration-.05)};
    video.onerror=()=>{if(v===serial)hint.textContent='无法载入，请下载原片播放。'};
    pick.href=src;
    const attach=url=>{
      if(!theater.open||v!==serial)return;
      video.src=url;
      if(run)video.play().catch(()=>{if(v===serial&&video.paused&&!video.error)hint.textContent='请点播放器内的播放键继续。'})
    };
    const status=s=>{if(theater.open&&v===serial&&!video.error)hint.textContent=s||'原创配乐 · 无对白'};
    if(window.directorMedia)window.directorMedia.prepare(video,src,pos,status,attach);else attach(src)
   }

   for(const a of all('[data-watch61]'))a.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    e.preventDefault();key=a.dataset.watch61;label=a.dataset.label61;$(theater,'strong').textContent=label;
    theater.showModal();
    film(window.innerHeight>window.innerWidth*1.16?'tall':'wide')
   });
   linkControls(theater,'screen61',k=>{if(k!==active)film(k,video.readyState>0?video.currentTime:desire,video.readyState>0?!video.paused:intent)});
   theater.addEventListener('close',()=>{serial++;video.pause();window.directorMedia?.dispose(video);video.removeAttribute('src');video.removeAttribute('poster');video.load()})
 }
}
onceLoaded();
function rack(node){
 const id=node.dataset.model61,b=id==='cabinet',wrap=node.closest('[data-clock61]'),
 host=$(node,b?'.s61-box':'.s61-bottle'),range=$(node,'input'),read=$(node,'[data-angle61]'),how=$(node,'[data-mode61]');
 const prm=stateURL.searchParams.get('sku'),observe=qs('#shape')&&location.hash==='#campaign';
 let option=b?'cabinet':scents.includes(prm)?prm:'tea',state={spin:0,pull:1,press:0,lean:0},stop=()=>{},fine=()=>{},inited=false,wait=0;
 const view=model(host,option,state,mode=>{how.textContent=mode==='webgl'?'实时 3D':mode==='frames'?'多角度渲染':'静帧预览'});
 const toDeg=1.232*180/Math.PI,readDeg=()=>b?state.spin*56:state.spin*toDeg;
 const mod=x=>((x+180)%360+360)%360-180;
 function display(){
  let a=Math.round(readDeg());if(a===-180)a=180;
  host.setAttribute('aria-valuenow',String(a));read.textContent=a+'°';
  host.setAttribute('aria-valuetext',(b?'相对角度 ':'旋转 ')+a+' 度');
  if(b){
   const h=Math.round(state.pull*100);range.value=h;$(node,'.slide61 output').textContent=h+'%';
   mark(node,'draw61',h===0?'closed':h===100?'open':'');
   node.style.setProperty('--pulled61',state.pull);
  }else{
   mark(node,'view61',({0:'front',35:'angle',90:'profile',180:'back'})[a]||'');
   node.style.setProperty('--p61',state.press);
  }
  if(inited)view.paint();
 }
 function drag(value){
   state.spin=b?clamp(value/56,-1,1):mod(value)/toDeg;display()
 }
 function turn(degs){
  const start=readDeg(),dx=b?degs-start:mod(degs-start);
  fine();fine=tween(480,t=>drag(start+dx*ease(t)))
 }
 function position(p,duration=676){
   stop();
   const v=state.pull,start=state.spin;
   stop=tween(duration,t=>{
    const z=ease(t);
    state.pull=v+(p-v)*z;if(!view.live)state.spin=start*(1-z);display()
   })
 }
 function pick(k,fromUser=true){
   if(!scents.includes(k)||b)return;
   const changed=k!==option;
   if(changed){stop();state.press=0}
   option=k;node.dataset.sku=k;
   const [name,en,words]=hours[k];host.setAttribute('aria-label','旋转沐间'+name+'泵瓶，可拖动或使用方向键');
   const still=$(host,'[data-still61]');still.alt=name+'泵瓶';
   if(wrap){
    wrap.dataset.sku=k;
    swap($(wrap,'[data-name61]'),asset('name-61-'+k+'.svg'),name);
    swap($(wrap,'.solar61'),asset('token-61-'+k+'.svg'),'');
    $(wrap,'.specimen61 small').textContent=en;
    $(wrap,'[data-text61]').textContent=words;
    mark(wrap,'day61',k);
    if(fromUser){
     replaceUrl({sku:k},'shape');
     document.dispatchEvent(new CustomEvent('perfume61',{detail:k}))
    }
   }
   if(changed&&inited)view.change(k);else if(!inited)still.src=asset('scent61-'+k+'.webp');
   display()
 }
 function start(){if(inited)return;inited=true;view.change(option);display()}
 function reset(){fine();stop();state.lean=0;state.press=0;turn(0);if(b)position(1)}
 scrub(host,()=>readDeg(),(old,x,y)=>{
   start();fine();stop();state.press=0;
   drag(old+x/Math.max(210,Math.min(580,host.clientWidth))*(b?125:247))
 });
 host.addEventListener('keydown',e=>{
  const k=keyDelta(e);if(k===undefined)return;
  start();if(k===0)return turn(0);
  turn(clamp(Math.abs(k)===100?k:Math.round(readDeg()/(b?7:15))+k,b?-8:-12,b?8:12)*(b?7:15))
 });
 if(b){
  range.addEventListener('input',()=>{fine();stop();if(!view.live)state.spin=0;state.pull=+range.value/100;display()});
  linkControls(node,'draw61',k=>position(k==='open'?1:0));
  $(node,'[data-run61]').onclick=()=>{
   if(RM.matches)return position(state.pull<.5?1:0);
   stop();fine();
   let old=state.pull,ang=state.spin;
   stop=tween(2130,t=>{state.spin=ang*(1-ease(Math.min(t*3,1)));state.pull=t<.42?old*(1-ease(t/.42)):ease(clamp((t-.53)/.47,0,1));display()})
  }
 }else{
  if(wrap){
   linkControls(wrap,'day61',k=>pick(k));document.addEventListener('campaign61',e=>pick(e.detail,false))
  }
  linkControls(node,'view61',k=>turn(({front:0,angle:35,profile:90,back:180})[k]));
  const press=$(node,'[data-press61]'),tip=$(node,'.tip61 span');
  press.onclick=()=>{
    start();stop();fine();clearTimeout(wait);
    const sp=state.spin,anchored=!view.live&&Math.abs(sp)>.025,pre=anchored?.26:0;
    const release=()=>{state.press=0;tip.textContent='左右拖动';display()};
    tip.textContent='演示行程 6.8 mm';
    if(RM.matches){
     if(anchored)state.spin=0;state.press=1;display();wait=setTimeout(release,900);return
    }
    stop=tween(1040+(pre?290:0),t=>{
      let k=clamp((t-pre)/(1-pre),0,1);if(pre)state.spin=sp*(1-ease(Math.min(1,t/pre)));
      state.press=ease(clamp(k/.32,0,1))-ease(clamp((k-.54)/.42,0,1));
      display()
    },release);
    wait=setTimeout(()=>{tip.textContent='左右拖动'},1550)
  };
  pick(option,false)
 }
 $(node,'[data-home61]').onclick=reset;
 display();onScreen(node,start)
}
for(const box of all('[data-model61]'))rack(box);
for(const el of all('[data-poster61]')){
 const img=$(el,'[data-art61]'),description=$(el,'.under61 p'),dim=$(el,'[data-dim61]'),b=el.classList.contains('flat61');
 let color=stateURL.searchParams.get('sku'),format=stateURL.searchParams.get('format');
 if(!scents.includes(color))color='tea';if(!Object.hasOwn(paper,format))format='square';
 const update=(sync=true)=>{
   el.dataset.sku=color;el.dataset.format=format;
   mark(el,'scent61',color);mark(el,'format61',format);
   const label=hours[color][0]+' · '+paper[format][0];description.textContent=label;dim.textContent=paper[format][1]+' px';
   swap(img,asset('mj61-'+color+'-'+format+'.webp'),'沐间'+label);
   for(const a of all('[data-mujump61]'))a.href='./mujian?sku='+color+'&format='+format+'#campaign';
   if(sync){
    replaceUrl({sku:color,format},'campaign');
    document.dispatchEvent(new CustomEvent('campaign61',{detail:color}))
   }
 };
 linkControls(el,'scent61',value=>{color=value;update()});
 linkControls(el,'format61',value=>{format=value;update()});
 document.addEventListener('perfume61',e=>{color=e.detail;update(false)});
 update(false)
}
for(const el of all('[data-audit61]')){
 const cfg=JSON.parse($(el,'.measure61').textContent);
 const stage=$(el,'.s61-proof'),pre=$(el,'.bef61'),post=$(el,'.aft61'),heat=$(el,'.delta61'),toggler=$(el,'[data-delta61]');
 let pair=cfg.pairs[0],mode=false,ratio=50;
 const set=n=>{ratio=clamp(n,0,100);stage.setAttribute('aria-valuenow',Math.round(ratio));stage.style.setProperty('--ratio61',ratio+'%')};
 const change=(id,write=true)=>{
   pair=cfg.pairs.find(q=>q.id===id)||cfg.pairs[0];id=pair.id;
   mark(el,'pair61',id);
   for(const p of [pre,$(el,'.shade61')])p.src=asset('proof-'+id+'-1.webp');
   post.src=asset('proof-'+id+'-'+(id==='scene'?1:2)+'.webp');heat.src=asset('revision61-'+id+'.png');
   stage.style.setProperty('--aspect61',pair.w/pair.h);
   $(el,'.amount61').textContent=pair.count?pair.count.toLocaleString('en-US')+' 像素变化':'场景图未改动 · 0 像素';
   pre.alt=pair.name+'改前';post.alt=pair.name+'改后';$(el,'.shade61').alt='';
   set(50);if(write)replaceUrl({proof:id})
 };
 const go=e=>set(100*(e.clientX-stage.getBoundingClientRect().left)/stage.clientWidth);
 stage.addEventListener('click',e=>{if(!mode)go(e)});
 scrub(stage,()=>ratio,(old,x)=>{if(!mode)set(old+100*x/stage.clientWidth)});
 stage.addEventListener('keydown',e=>{const k=keyDelta(e);if(k!==undefined)set(k===0?50:ratio+k*4)});
 const show=b=>{mode=b;el.classList.toggle('masked61',mode);toggler.setAttribute('aria-pressed',String(mode));toggler.lastChild.nodeValue=mode?'返回对比':'标出差异';stage.tabIndex=b?-1:0;stage.setAttribute('aria-disabled',String(b))};
 toggler.onclick=()=>show(!mode);
 linkControls(el,'pair61',id=>change(id));change(stateURL.searchParams.get('proof'),false);
 const btn=$(el,'[data-bench61]'),log=$(el,'[data-check61]');
 btn.onclick=()=>{
  let thread,finished=false,tid;
  const end=text=>{if(finished)return;finished=true;clearTimeout(tid);log.textContent=text;btn.disabled=false;btn.textContent='再次复核';thread?.terminate()};
  const fail=()=>end('当前环境无法完成对比，可下载 ZIP 手动核查四组文件。');
  btn.disabled=true;btn.textContent='复核中…';log.textContent='正在读取本地校验清单';
  try{
   thread=new Worker(asset('inspect61.js'));thread.onerror=fail;tid=setTimeout(fail,60000);
   thread.onmessage=({data:t})=>{
    if(t.step==='load')log.textContent='正在下载并校验原始文件';
    if(t.step==='read')log.textContent='正在比较第 '+t.n+' 组图像，共 4 组';
    if(t.step==='failed')return fail();
    if(t.step==='done'){
     const ok=t.out?.length===4&&t.out.every((r,j)=>cfg.pairs[j].id===r.id&&cfg.pairs[j].count===r.n&&r.bbox.join()===cfg.pairs[j].bbox.join());
     end(ok?'4 组比对与记录一致。竖版、方图、横幅各有改动，场景图无变化。':'复核结果与记录不一致，建议下载原稿复查。');
    }
   };thread.postMessage(cfg)
  }catch{fail()}
 };
}


const showcase=qs('.launch61');
if(showcase){
 const activePanel=$(showcase,'.reveal61'),pages=$$(showcase,'.slide61-home'),old=$(showcase,'.old61');
 let cur=0,swipeAt=0;
 function set(i,e) {
   if(i===cur||!pages[i])return;
   const direction=i>cur?1:-1;cur=i;
   mark(showcase,'select61',String(i));
   pages.forEach((p,k)=>{p.hidden=k!==i});
   if(!RM.matches&&pages[i].animate)pages[i].animate([{opacity:0,transform:'translate3d('+direction*16+'px,0,0)'},{opacity:1,transform:'none'}],{duration:410,easing:'cubic-bezier(.14,.74,.27,1)'})
 }
 linkControls(showcase,'select61',s=>set(+s));
 let start;
 activePanel.addEventListener('pointerdown',e=>{
   if(e.isPrimary&&e.button===0)start=[e.clientX,e.clientY,e.pointerId]
 });
 activePanel.addEventListener('pointerup',e=>{
   if(!start||e.pointerId!==start[2])return;
   const x=e.clientX-start[0],y=e.clientY-start[1];start=null;
   if(Math.abs(x)<34||Math.abs(y)>Math.abs(x)*.7)return;
   swipeAt=performance.now();set((cur+(x>0?-1:1)+pages.length)%pages.length)
 });
 activePanel.addEventListener('pointercancel',()=>{start=null});
 activePanel.addEventListener('click',e=>{if(swipeAt&&performance.now()-swipeAt<420){e.preventDefault();e.stopPropagation()}},true)
 $(showcase,'[data-showold61]').onclick=()=>old.showModal();
 old.addEventListener('click',e=>{if(e.target.closest('a[href]'))old.close()});
 if(!RM.matches&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  activePanel.addEventListener('pointermove',e=>{
   const b=activePanel.getBoundingClientRect();
   activePanel.style.setProperty('--cx61',((e.clientX-b.left)/b.width-.5)*-15+'px');
   activePanel.style.setProperty('--cy61',((e.clientY-b.top)/b.height-.5)*-12+'px')
  });
  activePanel.addEventListener('pointerleave',()=>{activePanel.style.setProperty('--cx61','0px');activePanel.style.setProperty('--cy61','0px')})
 }
}
const nav=qs('.nav61 nav');
if(nav){
 const entries=$$(nav,'a').map(a=>[a,document.getElementById(a.hash.slice(1))]);
 let timer=0;
 const tick=()=>{if(!timer)timer=requestAnimationFrame(()=>{
   timer=0;let link=null;
   for(const [a,sec]of entries)if(sec&&sec.getBoundingClientRect().top<innerHeight*.43)link=a;
   for(const [a]of entries)if(a===link)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
 })};
 addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);tick()
}
for(const g of all('.v61 .g61')){
 g.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const k=({ArrowLeft:-1,ArrowRight:1,Home:0,End:2})[e.key],bt=$$(g,'button');
  if(k===undefined||!bt.includes(e.target))return;
  e.preventDefault();e.stopPropagation();
  const i=k===2?bt.length-1:k===0?0:(bt.indexOf(e.target)+k+bt.length)%bt.length;
  bt[i].focus({preventScroll:true});bt[i].click()
 })
}


// A cut-through comparison. Both layers use the identical lens and transform.
for(const box of all('[data-carton61]')){
 const surface=$(box,'.ctvisual61'),flat=$(box,'[data-packview61]'),caption=$(box,'[data-packnote61]'),demonstrate=$(box,'[data-auto61]');
 const sides={
  row:['三款开窗纸盒','三款纸盒交换瓶标的底色和主色，圆窗直接露出香型图案。'],
  window:['青柚 · 开窗细节','从斜侧看青柚，窗沿的一道阴影来自外盒与瓶标之间的距离。'],
  turn:['乌木 · 侧面与背面','把月牙移到转角，纸盒转过去，两个面的图案才能连起来。'],
  flat:['纸盒展开图','粉色为裁切，蓝色为折线。展开图用于检查画面衔接，未按生产刀版打样。']
 };
 let k=stateURL.searchParams.get('sku'),detail=stateURL.searchParams.get('view'),ratio=44,stop=()=>{},ready=false,attempt=0;
 if(!scents.includes(k))k='tea';
 if(!Object.hasOwn(sides,detail))detail='row';
 const set=n=>{
   ratio=clamp(n,0,100);
   surface.style.setProperty('--cut61',ratio+'%');
   surface.setAttribute('aria-valuenow',Math.round(ratio));
   surface.setAttribute('aria-valuetext','内托可见 '+Math.round(ratio)+'%');
 };
 function sheet(user) {
   const isflat=detail==='flat',desc=(isflat?hours[k][0]+' · ':'')+sides[detail][0];
   mark(box,'paper61',detail);
   box.dataset.paper=detail;
   swap(flat,asset('h61-'+(isflat?k+'-flat':'box-'+detail)+'.webp'),desc,user);
   caption.textContent=(isflat?hours[k][0]+' · ':'')+sides[detail][1];
   if(user)replaceUrl({view:detail,sku:k},'package')
 }
 const paint=(c,user=false)=>{
   if(!scents.includes(c))return;
   const imgs=[$(box,'[data-packed61]'),$(box,'[data-bare61]')],label=hours[c][0];
   k=c;box.dataset.sku=c;mark(box,'cart61',k);
   if(detail==='flat')sheet(false);
   const id=++attempt;
   const paths=['both','bare'].map(p=>asset('h61-'+c+'-'+p+'.webp'));
   const commit=()=>{
    if(id!==attempt)return;
    imgs.forEach((i,j)=>swap(i,paths[j],label+(j?' · 内托和瓶身':' · 已装入纸盒'),false));
    surface.removeAttribute('aria-busy');
    $(box,'.ctnote61').textContent='左右拖动对照内托与纸盒。';
    if(ready&&!RM.matches&&surface.animate)surface.animate([{opacity:.68},{opacity:1}],{duration:275});
   };
   if(!ready||paths[0]===imgs[0].src)commit();
   else{
    surface.setAttribute('aria-busy','true');
    Promise.all(paths.map(src=>new Promise((ok,no)=>{
     const p=new Image();p.onload=()=>ok();p.onerror=no;p.src=src;
    }))).then(commit,()=>{
     if(id!==attempt)return;
     surface.removeAttribute('aria-busy');$(box,'.ctnote61').textContent='图像加载失败，请重新点选香型。';
     const old=imgs[0].src.match(/h61-(tea|wood|yuzu)-both/);
     if(old){mark(box,'cart61',old[1]);box.dataset.sku=old[1]}
    })
   }
   if(user){
     replaceUrl({sku:c,view:detail},'package');
     document.dispatchEvent(new CustomEvent('perfume61',{detail:c}));
     document.dispatchEvent(new CustomEvent('campaign61',{detail:c}))
   }
 };
 const cancel=()=>{stop();demonstrate.setAttribute('aria-label','演示纸盒与内托对照');$(demonstrate,'span').textContent='演示';demonstrate.dataset.play='0'};
 demonstrate.onclick=()=>{
   if(demonstrate.dataset.play==='1'){cancel();return}
   cancel();
   if(RM.matches){set(ratio>50?0:100);return}
   let old=ratio;
   demonstrate.dataset.play='1';demonstrate.setAttribute('aria-label','暂停演示');$(demonstrate,'span').textContent='暂停';
   stop=tween(3650,t=>set(t<.29?old+(100-old)*ease(t/.29):t<.4?100:t<.87?100*(1-ease((t-.4)/.47)):0),cancel)
 };
 scrub(surface,()=>{cancel();return ratio},(v,x)=>set(v+x/surface.getBoundingClientRect().width*100));
 surface.addEventListener('keydown',e=>{const v=keyDelta(e);if(v===undefined)return;cancel();set(v===0?50:ratio+v*5)});
 linkControls(box,'cart61',c=>paint(c,true));
 linkControls(box,'paper61',v=>{detail=v;sheet(true)});
 for(const event of ['perfume61','campaign61'])document.addEventListener(event,e=>{if(e.detail!==k)paint(e.detail)});
 sheet(false);paint(k);set(44);onScreen(box,()=>{ready=true})
}
