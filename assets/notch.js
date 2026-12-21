(() => {
 const panel=document.querySelector('#notch');
 // A late font/illustration load can shift the initial fragment on the long portfolio page.
 const entry=location.hash;
 if(['#notch','#nt-output'].includes(entry)&&performance.getEntriesByType('navigation')[0]?.type==='navigate'){
  let moved=false;
  const interrupt=()=>{moved=true};
  const actions=['pointerdown','wheel','touchstart','keydown'];
  actions.forEach(k=>addEventListener(k,interrupt,{once:true,passive:true}));
  const loaded=document.readyState==='complete'?Promise.resolve():new Promise(done=>addEventListener('load',done,{once:true}));
  Promise.all([loaded,document.fonts?.ready]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   actions.forEach(k=>removeEventListener(k,interrupt));
   if(moved||location.hash!==entry)return;
   const section=document.querySelector(entry);
   const top=document.querySelector('nav')?.getBoundingClientRect().height||0;
   if(section&&Math.abs(section.getBoundingClientRect().top-top)>2)section.scrollIntoView({behavior:'instant',block:'start'});
  })));
 }
 if(!panel) return;
 const $=s=>panel.querySelector(s), all=s=>Array.from(panel.querySelectorAll(s));
 const hero=$('.nt-hero'),visual=$('.nt-visual'),status=$('.nt-end p'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const angles=['hero','top','macro','hero'], formats=['square','story','banner','detail'];
 const plates=all('.nt-proof canvas'), downloads=all('.nt-proof button');
 const file=(n,t,k)=>'assets/notch-'+n+'-'+t+'-'+k+'.webp';
 let n=81,tone='oat',v=0,last='',rev=0,ready=false,working=false;
 const color=()=>tone==='ink'?'夜蓝':'雾白';
 const model=()=> 'K'+n+' · '+color();
 function motion(el){
  if(reduce.matches||!el.animate)return;
  el.animate([{opacity:.38,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:320,easing:'cubic-bezier(.19,.82,.28,1)'});
 }
 // Print one frame at several native aspect ratios. All layers are drawn from scratch.
 const media=[[1440,1440],[1080,1440],[1920,800],[1080,4800]];
 const names=['搜索首图','详情首屏','店铺横幅','详情长图'];
 function compose(canvas,i,product,limit){
  const [W,H]=media[i], scale=Math.min(1,limit/W);
  if(canvas.width!==Math.round(W*scale))canvas.width=Math.round(W*scale);
  if(canvas.height!==Math.round(H*scale))canvas.height=Math.round(H*scale);
  const g=canvas.getContext('2d'),night=tone==='ink',big=n===81;
  const acid=night?'#ccff45':'#ff571b',paper=night?'#121526':'#f0eee5',text=night?'#f1f3ff':'#152522',base='#131721';
  const sku='K'+n,subtitle=big?'独立功能排  /  金属旋钮':'紧凑五排  /  独立方向键';
  const mark=night?'NIGHT BLUE':'MIST WHITE';
  g.save();g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function fill(c){box(0,0,W,H,c)}
  function type(s,x,y,size,c,width,weight=700,face='Arial, jh, "Microsoft YaHei", sans-serif'){
   g.save();g.font=weight+' '+size+'px '+face;g.fillStyle=c;g.textBaseline='alphabetic';
   if(width)g.scale(width/g.measureText(s).width,1);
   g.fillText(s,width?x*g.measureText(s).width/width:x,y);g.restore()
  }
  function ticks(x,y,w,c){
   for(let t=0;t<61;t++)box(x+t*w/60,y,t%10?1.6:3,t%10?12:28,c);
  }
  function flag(x,y,s,c){
   g.save();g.translate(x,y);g.transform(1,0,-.32,1,0,0);
   for(let a=0;a<3;a++)box(s*(.32+.39*a),0,s*.25,s,c);g.restore()
  }
  function brand(x,y,s,c){flag(x,y,s,acid);type('NOTCH',x+s*1.55,y+s,s*1.36,c,s*4.88,1000)}
  function gradient(x,y,r,c){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,c+'00');fill(gr)}
  function part(x,y,w,h,turn=0,zoom=1,crop=product.crop){
   const [sx,sy,sw,sh]=crop,co=Math.abs(Math.cos(turn)),si=Math.abs(Math.sin(turn));
   const r=Math.min(w/(co*sw+si*sh),h/(si*sw+co*sh))*zoom;
   g.save();g.translate(x,y);g.rotate(turn);
   g.shadowColor='#08112755';g.shadowBlur=45*scale;g.shadowOffsetY=34*scale;
   g.imageSmoothingQuality='high';g.drawImage(product.flat,sx,sy,sw,sh,-r*sw/2,-r*sh/2,r*sw,r*sh);g.restore()
  }
  function slashes(x,y,width,c,count){
   g.save();g.translate(x,y);g.transform(1,0,-.45,1,0,0);
   for(let j=0;j<count;j++){box(j*width,0,width*.44,2200,c)}g.restore()
  }
  function corner(x,y,c){box(x-13,y,26,2,c);box(x,y-13,2,26,c)}
  function wave(x,y,c){
   g.save();g.translate(x,y);g.rotate(-.28);g.strokeStyle=c;g.lineWidth=2.8;
   for(let k=0;k<16;k++){g.beginPath();g.ellipse(0,0,815+17*k,245+12*k,0,0,Math.PI*2);g.stroke()}g.restore()
  }
  function tag(x,y){
   type(sku+'   /   '+mark,x,y,27,text,330);
   type(color()+'     '+(v===3?'分层示意':'机械键盘'),x,y+55,34,text)
  }
  if(i===0){
   fill(paper);gradient(1120,530,1050,night?'#384574':'#c0cfc4');
   brand(75,68,52,text);type('MECHANICAL    /    '+mark,913,111,27,text,449);
   box(76,161,1287,2,text);type(sku,53,612,587,acid,1034,1000);
   ticks(1150,201,205,text);type(color(),1172,321,52,text);
   g.save();g.globalAlpha=.22;wave(727,816,text);g.restore();
   part(720,821,1330,793);
   box(75,1260,1288,2,text);type(subtitle,73,1351,47,text);
   type('KEYBOARD',1043,1351,41,text,315);
  }else if(i===1){
   fill(night?'#caff46':'#ff4e13');
   g.save();g.globalAlpha=.12;slashes(1380,-20,24,base,16);g.restore();
   flag(59,53,50,base);type('NOTCH   /   '+sku,163,99,39,base,286);
   type(mark,696,99,36,base,318);
   type(big?'掌控节奏':'留点空间',45,321,192,base,968,900);
   type(subtitle,63,409,42,base);
   box(52,487,976,778,paper);g.save();g.beginPath();g.rect(52,487,976,778);g.clip();
   gradient(555,895,700,night?'#415379':'#a1b7aa');
   g.globalAlpha=.26;type(String(n),4,1135,791,text,1035,1000);g.restore();
   corner(90,523,text);corner(991,1226,text);part(540,868,985,688);
   type('K E Y B O A R D',62,1370,34,base);ticks(460,1342,342,base);
   type(color(),906,1372,43,base);
  }else if(i===2){
   fill(paper);gradient(1300,410,840,night?'#364271':'#c5cec4');
   slashes(1218,-300,163,acid,3);g.save();g.globalAlpha=.5;slashes(2220,-300,15,text,17);g.restore();
   brand(78,74,46,text);type(sku,53,495,422,text,615,1000);
   type(subtitle,79,612,43,text);ticks(77,702,294,text);
   type(mark,415,729,29,text,254);part(1307,404,1095,674);
  }else{
   fill(paper);
   const top=document.createElement('canvas');compose(top,1,product,1080);g.drawImage(top,0,0);
   brand(72,1556,39,text);
   type('01  /  LAYOUT',727,1592,30,text,275);
   type(big?'多一排，少一步。':'少一排，留出纵深。',64,1790,96,text,944);
   type(big?'F1 到 F12 单独成排，旋钮放在右上角。':'常用方向键与翻页键收在右手一侧。',70,1898,42,text);
   g.save();g.beginPath();g.rect(0,1956,1080,853);g.clip();gradient(551,2385,760,night?'#435785':'#a6bbb1');
   part(540,2385,1060,815,0,1.38);g.restore();
   box(0,2809,1080,1154,base);type('02  /  FINISH',72,2932,34,'#eee');type(mark,69,3140,156,acid,941,1000);
   type(color()+'   /   '+(v===3?'键盘结构分层示意':'机械键盘概念设计'),73,3230,44,'#fff');
   g.save();g.globalAlpha=.16;wave(502,3576,acid);g.restore();part(540,3580,955,562);
   tag(70,4085);type('03  /  SPEC',758,4085,30,text,240);
   const rows=[['按键数量',n+' 键'],['独立功能排',big?'F1 – F12':'无'],['右上旋钮',big?'有':'无'],['方向键','保留']];
   rows.forEach(([key,value],j)=>{const y=4215+j*102;box(70,y,940,2,text);type(key,70,y+69,39,text);type(value,722,y+69,39,text)});
   type('NOTCH    /    个人概念设计，规格以展示模型为准。',70,4724,32,text)
  }
  g.restore()
 }
 let activeProof=false, stamp=-Infinity, lastPose=[19,53], settle=false;
 const lightState={angle:-48,power:100,mode:0}, mini=$('.nt-miniposter');
 const controls=all('.nt-dials input');
 const titles=['影棚','落日','霓虹'];
 function lock(busy){
  if(settle===!busy)return;
  settle=!busy;
  for(const b of [...downloads,...all('.nt-long button'),...all('.nt-zoom')])b.disabled=busy
 }
 function syncDial(id,value,skip){
  for(const c of controls)if(c.dataset.id===id&&c!==skip){
   c.value=String(Math.round(value));c.nextElementSibling.textContent=c.value+(id==='power'?'%':'°')
  }
 }
 function illuminate(){
  if(viewer)viewer.light(lightState.angle,lightState.power,lightState.mode);
  all('[data-lamp]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.lamp)===lightState.mode))
 }
 function markDirty(){
  ++rev;lock(true);
  if(loadState!=='fallback')status.textContent='正在更新 '+model()+' 的实时画面…';
 }
 function readyText(){
  return model()+'　/　'+titles[lightState.mode]+'光　/　'+Math.round(lastPose[0])+'°　·　'+Math.round(lastPose[1])+'°'
 }
 function refreshProofs(){
  markDirty();
  if(loadState==='fallback')fallback();
 }
 function fallback(){
  lock(true);mini.hidden=true;
  status.textContent='此设备未能启动三维渲染。请开启硬件加速后重试，仍可查看商品图集和短片。';
  panel.classList.add('nt-static');
  $('.nt-retry').hidden=false;$('.nt-feedback').textContent='实时渲染暂不可用，可查看商品图集或短片。'
 }
 $('.nt-retry').onclick=()=>location.reload();
 function shot(view){
  const yaw=((view.angle+180)%360+360)%360-180;
  lastPose=[yaw,view.pitch];if(!view.pending)userYaw=userPitch=null;
  if(userYaw==null)syncDial('angle',yaw);if(userPitch==null)syncDial('pitch',view.pitch);
  if(!viewer||loadState!=='live')return;
  if(view.pending&&settle)markDirty();
  if(view.pending&&performance.now()-stamp<(innerWidth<810?122:92))return;
  stamp=performance.now();
  try{
   const frame=viewer.cutout(view.pending?(activeProof?400:200):(activeProof?800:448));
   if(!frame)return;
   mini.hidden=false;
   compose(mini,0,frame,200);
   if(activeProof||!view.pending)plates.forEach((el,i)=>{
    compose(el,i,frame,view.pending?390:820);
    el.setAttribute('aria-label',model()+' '+names[i]+'，'+titles[lightState.mode]+'光');
   });
   if(!view.pending){
    lock(false);panel.classList.add('nt-developed');
    status.textContent=readyText()+'　已同步';
   }
  }catch(err){
   lock(true);$('.nt-retry').hidden=false;
   status.textContent='画面生成失败，请刷新或更换支持 WebGL 2 的浏览器。'
  }
 }
 function full(i){
  if(!settle||!viewer)throw Error('pending');
  const source=viewer.cutout(innerWidth<700?1350:1800);
  if(!source)throw Error('frame');
  const c=document.createElement('canvas');compose(c,i,source,media[i][0]);return c
 }
 function stampName(i){
  return ['NOTCH','K'+n,tone,formats[i],Math.round(lastPose[0])+'deg',Math.round(lastPose[1])+'tilt','l'+lightState.angle,lightState.power,'m'+lightState.mode,v].join('-')+'.png'
 }
 const issue='暂时无法导出，请稍后重试。';
 async function save(i){
  if(working||!settle)return;
  stop();working=true;
  const id=rev,name=stampName(i);status.textContent='正在导出 '+names[i]+'…';
  try{
   const c=full(i);
   const blob=await new Promise(r=>c.toBlob(r,'image/png'));
   c.width=c.height=1;
   if(id!==rev)return;
   if(!blob)throw Error('png');
   const link=document.createElement('a'),url=URL.createObjectURL(blob);
   link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000);
   status.textContent=names[i]+' 已生成，可从浏览器下载列表查看。'
  }catch{if(id===rev)status.textContent=issue}
  finally{working=false}
 }
 downloads.forEach((b,i)=>b.addEventListener('click',()=>save(i)));
 $('.nt-long .nt-save').onclick=()=>save(3);
 for(const b of all('[data-lamp]'))b.addEventListener('click',()=>{
  if(!viewer)return;stop();markDirty();lightState.mode=Number(b.dataset.lamp);illuminate()
 });
 for(const input of controls)input.addEventListener('input',()=>{
  if(!viewer)return;
  stop();markDirty();const id=input.dataset.id,val=Number(input.value);
  syncDial(id,val);
  if(id==='pitch'||id==='angle'){
   if(id==='angle')userYaw=val;else userPitch=val;
   viewer.adjust(userYaw??lastPose[0],userPitch??lastPose[1]);
  }else{lightState[id==='sun'?'angle':id]=val;illuminate()}
 });
 let userYaw,userPitch;
 controls.forEach(c=>c.addEventListener('keydown',e=>{if(e.key==='Escape')c.blur()}));
 $('.nt-neutral').onclick=()=>{
  if(!viewer)return;
  stop();v=0;lightState.angle=-48;lightState.power=100;lightState.mode=0;
  syncDial('sun',-48);syncDial('power',100);illuminate();update();describe(true)
 };
 function select(group,index){
  all('.nt-'+group+' button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 }
 function update(){
  panel.dataset.theme=tone;panel.dataset.view=angles[v];
  const big=n===81;
  const label=model()+'，'+['斜视','俯视','细节','拆解'][v];
  const path=file(n,tone,angles[v]);
  hero.alt='NOTCH '+label;
  if(hero.getAttribute('src')!==path||!hero.naturalWidth){
   hero.src=path;
  }
  $('.nt-big').textContent=n;
  all('.nt-code').forEach(el=>el.textContent='K'+n);
  $('.nt-tone').textContent=color();
  $('.nt-sell').textContent=big?'常用功能键，独立一排。':'少一排，方向键还在。';
  const spec=all('.nt-spec dd');spec[0].textContent=big?'F1 – F12':'无';spec[1].textContent=big?'有':'无';
  all('.nt-compare img').forEach((im,i)=>{
   im.src=file(i?81:68,tone,'top');im.alt=(i?81:68)+' 键 '+color()+'俯视';
  });
  select('views',v);select('sizes',+big);select('colors',+(tone==='ink'));select('pick',(+big)*2+(tone==='ink'));
  $('.nt-live').textContent=label;
  describe();refreshProofs();
 }
 hero.addEventListener('load',()=>motion(hero));
 hero.addEventListener('error',()=>hero.alt='图片加载失败，点选视角重试');
 const choose={sizes:i=>n=i?81:68,colors:i=>tone=i?'ink':'oat',views:i=>v=i,pick:i=>{n=i>1?81:68;tone=i%2?'ink':'oat'}};
 Object.keys(choose).forEach(k=>all('.nt-'+k+' button').forEach((b,i)=>b.addEventListener('click',()=>{stop();choose[k](i);update();if(k==="views"){describe(true);const r=visual.getBoundingClientRect();if(!gallery.open&&r.top<0&&r.bottom>0&&r.height<innerHeight-85)visual.scrollIntoView({block:"center",behavior:reduce.matches?"instant":"smooth"})}})));
 const surface=$('.nt-surface'),hint=$('.nt-instruct'),tour=$('.nt-tour'),reset=$('.nt-reset'),detail=$('.nt-insight'),pic=$('.nt-inset');
 let viewer,playTimer,hot=false,going=false,loadState='idle',highlight;
 function stop(){
  clearTimeout(playTimer);going=false;tour.setAttribute('aria-pressed','false');tour.lastElementChild.textContent='自动演示';
 }
 function sequence(){
  if(!going)return;
  if(v===3){v=0;stop();update();return}
  v++;update();playTimer=setTimeout(sequence,2850)
 }
 function describe(reset=false){
  if(highlight&&viewer){clearTimeout(highlight);highlight=null;hint.textContent='拖动旋转 · 点按键帽'}
  const big=n===81;
  const title=[big?'独立功能排':'紧凑五排','键位俯览',big?'右上角旋钮':'倒 T 方向键','键盘分层'][v];
  const text=[
    big?'F1 到 F12 单独成排，常用快捷键一眼可见。':'去掉最上方的功能排，把空间留给手写板。',
    big?'功能排按四颗一组留缝，Insert 键在右侧独立分区。':'方向键嵌进右下角，翻页键沿右侧排成一列。',
    big?'金属细纹环绕旋钮，亮色刻度标出旋转方向。':'上键用亮色标出，左右和下键与底排齐平。',
    '从上往下看键帽、轴体、定位板和外壳的关系。结构为概念示意。'
  ][v];
  $('.nt-insight b').textContent=title;
  $('.nt-insight p').textContent=text;
  $('.nt-lensnote').textContent=text;
  $('.nt-framebar b').textContent='NOTCH  /  '+model();
  all('.nt-lens button').forEach((el,i)=>el.setAttribute('aria-pressed', i===(n===81?2:0)+(tone==='ink'?1:0)));
  pic.src=file(n,tone,v===2?'top':'macro');
  const info=['整机','俯视',big?'旋钮':'方向键','拆解'];
  all('.nt-views button')[2].textContent=info[2];
  surface.setAttribute('aria-label',model()+'，'+info[v]+'。拖动或用方向键转动，点按键帽试按，Home 复位。');
  if(viewer)viewer.set(n,tone,v,reset);
 }
 function recover(){
  if(loadState==='fallback')return;
  fallback();stop();loadState='fallback';
  if(viewer)viewer.dispose();viewer=null;
  panel.classList.remove('nt-active');
  hint.textContent='静态图集';surface.hidden=true;
  if(v===3){v=0;update()}
 }
 function onKey(k){
  clearTimeout(highlight);hint.textContent=k==='旋钮'?'旋钮已转动':'试按  ·  '+k;
  highlight=setTimeout(()=>hint.textContent='拖动旋转 · 点按键帽',1450)
 }
 function init(){
  if(loadState!=='idle')return;
  loadState='loading';
  Promise.all(['nt-runtime','nt-kit'].map(window.loadEditionAsset)).then(async()=>{
   try{
    const bytes=Uint8Array.from(atob(window.NotchModel),x=>x.charCodeAt(0));
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const glb=new Uint8Array(await new Response(stream).arrayBuffer());
    viewer=await window.NotchScene.mount(surface,recover,onKey,glb,()=>{
     if(loadState!=='loading')return;
     loadState='live';panel.classList.add('nt-active');surface.tabIndex=0;hint.textContent='拖动旋转 · 点按键帽';
    },shot);
    illuminate();surface.tabIndex=-1;surface.hidden=false;viewer.set(n,tone,v);viewer.play((hot||activeProof)&&!document.hidden&&!theater.open);
   }catch{recover()}
  }).catch(recover)
 }
 function observe(){
  const active=(hot||activeProof)&&!document.hidden&&!theater.open;
  if(!active)stop();if(viewer)viewer.play(active)
 }
 if('IntersectionObserver'in window){
  let preload=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){preload.disconnect();init()}
  },{rootMargin:'450px'});preload.observe(visual);
  let ads=new IntersectionObserver(entries=>{
    activeProof=entries[0].isIntersecting;
    if(activeProof){init();if(viewer)viewer.play(false)}
    observe()
  },{rootMargin:'120px'});ads.observe($('.nt-foot'));
  let watch=new IntersectionObserver(entries=>{hot=entries[0].isIntersecting;if(!hot)stop();observe()});watch.observe(visual)
 }else{activeProof=hot=true;init()}
 document.addEventListener('visibilitychange',observe);
 addEventListener('pagehide',()=>{stop();viewer?.play(false)});
 addEventListener('pageshow',observe);
 reset.addEventListener('click',()=>{stop();v=0;update();describe(true)});
 tour.addEventListener('click',()=>{
  if(going){stop();return}going=true;tour.setAttribute('aria-pressed','true');tour.lastElementChild.textContent='暂停演示';
  if(v!==0){v=0;update();describe(true)}else sequence();
  clearTimeout(playTimer);playTimer=setTimeout(sequence,2850)
 });
 [surface, $('.nt-views'),$('.nt-options'),$('.nt-pick')].forEach(el=>['pointerdown','keydown'].forEach(evt=>el.addEventListener(evt,stop)));
 for(const btn of all('[data-fit]'))btn.addEventListener('click',()=>{
  stop();n=Number(btn.dataset.fit);v=0;update();describe(true);panel.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
  $('.nt-sizes button[aria-pressed=true]').focus({preventScroll:true});
 });
 const gallery=$('.nt-gallery'),wide=$('.nt-wide'),barClose=$('.nt-framebar button');
 if(gallery?.showModal){
  wide.addEventListener('click',()=>{
   stop();$('.nt-place').append(visual);gallery.showModal();barClose.focus({preventScroll:true});
  });
  barClose.addEventListener('click',()=>gallery.close());
  gallery.addEventListener('close',()=>{
   stop();$('.nt-shop').prepend(visual);wide.focus({preventScroll:true})
  });
  gallery.addEventListener('click',e=>{if(e.target===gallery)gallery.close()});
  all('.nt-lens button').forEach((b,i)=>b.addEventListener('click',()=>{stop();choose.pick(i);update()}));
 }else wide.hidden=true;
 const light=$('.nt-light');
 if(light&&light.showModal){
  const close=()=>light.close();
  const preview=(im,name,kind='proof')=>{
   const photo=light.querySelector('img');photo.alt=name;photo.src=im;light.dataset.kind=kind;
   light.querySelector('b').textContent=name;light.showModal();light.querySelector('div:last-child').scrollTop=0;
   stop()
  };
  light.querySelector('button').addEventListener('click',close);
  light.addEventListener('click',e=>{if(e.target===light)close()});
  plates.forEach((p,i)=>{
   const button=document.createElement('button');button.className='nt-zoom';button.setAttribute('aria-label','放大'+['搜索首图','详情页首屏','店铺横幅'][i]);
   p.replaceWith(button);button.appendChild(p);
   button.disabled=true;
   button.addEventListener('click',()=>openProof(i))
  });
  function openProof(i){
   if(!settle)return;
   try{
    const c=full(i);preview(c.toDataURL('image/png'),model()+' · '+names[i],i===3?'long':'proof');
    c.width=c.height=1
   }catch{status.textContent=issue}
  }
  light.addEventListener('close',()=>light.querySelector('img').removeAttribute('src'));
  $('.nt-open').onclick=()=>openProof(3);
 }
 const theater=$('.nt-cinema'),film=theater.querySelector('video');
 function endFilm(){
  film.pause();film.removeAttribute('src');film.load();
  if(viewer)observe()
 }
 theater.querySelector('.nt-exit').onclick=()=>theater.close();
 theater.addEventListener('click',e=>{if(e.target===theater)theater.close()});
 theater.addEventListener('close',endFilm);
 film.addEventListener('error',()=>{if(film.hasAttribute('src'))theater.querySelector('p').textContent='播放失败，可下载 MP4 后播放。'});
 for(const b of all('[data-cinema]'))b.addEventListener('click',()=>{
  stop();const tall=matchMedia('(orientation:portrait)').matches;
  const link=theater.querySelectorAll('a')[+tall].href;
  if(!theater.showModal){location.href=link;return}
  viewer?.play(false);
  theater.dataset.tall=tall;theater.querySelector('p').textContent='';theater.showModal();
  film.src=link;
  film.play().catch(()=>{if(theater.open)theater.querySelector('p').textContent='请点按播放器开始播放。'})
 });
 if('IntersectionObserver' in window&&!reduce.matches){
  const unfold=new IntersectionObserver(entries=>{
   entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting)return;
    unfold.unobserve(target);target.classList.add('nt-arrive');
   })
  },{threshold:0.04});
  const targets=all('.nt-head,.nt-shop,.nt-proof,.nt-marquee,.nt-capture,.nt-compare');
  targets.forEach(el=>{el.classList.add('nt-pending');unfold.observe(el)});
  panel.addEventListener('focusin',e=>e.target.closest('.nt-pending')?.classList.add('nt-arrive'))
 }

 update();

})();
