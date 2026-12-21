/* Selected works · 2026 */
(()=>{
'use strict';
const all=(sel,ctx=document)=>Array.from(ctx.querySelectorAll(sel)),one=(sel,ctx=document)=>ctx.querySelector(sel);
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const cover=one('#cover[data-still]');
if(cover){
 const shots=[
  ['keys','NOTCH　夜蓝键盘','#notch','K81 夜蓝键盘与三维铝字'],
  ['audio','声场　海报分层','#sound','声场头戴耳机三维练习'],
  ['paper','纸上生形　工艺演示','#house','盒面分层示意'],
  ['mu','沐间　洗护品牌','#mu','沐间青柚泵瓶'],
  ['cafe','PIXEL　街景包装','#pixel-series','像素咖啡杯与咖啡豆']
 ];
 const stage=one('.d56exhibit'),art=one('.d56shot'),image=one('.d56object'),name=one('.d56caption a'),mark=one('.d56caption small');
 let i=0,version=0,start=null;
 async function slide(dir){
  const id=++version;i=(i+dir+shots.length)%shots.length;
  const [file,title,link,alt]=shots[i],idx=i;
  const img=new Image();img.src='./assets/d56-'+file+'.webp';
  try{await img.decode()}catch{if(id===version)i=shots.findIndex(q=>q[0]===cover.dataset.still);return}
  if(id!==version)return;
  if(!reduced.matches&&art.animate){
   const out=art.animate([{opacity:1},{opacity:0,transform:'translate3d('+(-dir*7)+'%,0,0) scale(.94)'}],{duration:145,easing:'ease-in',fill:'forwards'});
   await out.finished.catch(()=>{});out.cancel()
  }
  if(id!==version)return;
  cover.dataset.still=file;image.src=img.src;image.alt=alt;name.textContent=title;art.href=name.href=link;art.setAttribute('aria-label','打开'+title);mark.textContent='0'+(idx+1)+' / 05';
  if(!reduced.matches&&art.animate)art.animate([{transform:'translate3d('+(dir*9)+'%,0,0) scale(.92) rotate('+(dir*3)+'deg)',opacity:0},{transform:'none',opacity:1}],{duration:620,easing:'cubic-bezier(.16,.85,.22,1)'});
 }
 all('[data-dir]',stage).forEach(b=>b.onclick=()=>slide(+b.dataset.dir));
 stage.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();slide(e.key==='ArrowRight'?1:-1)}});
 stage.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
 stage.addEventListener('touchend',e=>{if(!start)return;const q=e.changedTouches[0],dx=q.clientX-start.clientX,dy=q.clientY-start.clientY;start=null;if(Math.abs(dx)>48&&Math.abs(dx)>1.7*Math.abs(dy))slide(dx<0?1:-1)},{passive:true});
 stage.addEventListener('touchcancel',()=>start=null);
}
})();
(()=>{
'use strict';
const pages=document.body.dataset.cut,isMain=pages==='index',isIntern=pages==='intern';
const buttons=[...document.querySelectorAll('[data-reel56],button[data-film="reel"]')];
const markers=[
 [0,'开场','夜蓝 K81，独立功能排和右上旋钮。个人概念设计。','notch','NOTCH'],
 [6,'声场','同一副耳机，拆成可以单独调整的底画、商品和标题。','sound','audio'],
 [16,'纸上生形','抽屉盒的盖面、前片与纯色侧壁。工艺演示，未使用公司原图。','folds','production'],
 [26,'像素咖啡','四个产地共用同一套版式，正面选款，背面读冲泡。个人概念练习。','pixel-series','pixel'],
 [36,'沐间','一款透光瓶，用时刻、符号和色彩区分三种香型。个人概念。','mu','mujian'],
 [46,'双款键盘','K81 与 K68 相差 13 颗键和一枚旋钮。概念设计，未量产、未投放。','notch','NOTCH']
];
if(buttons.length){
 const screen=document.createElement('dialog');screen.id='screen56';screen.setAttribute('aria-label','一分钟作品集，影片和章节');
 const bar='<div class="s56bar"><b><span>ZHOU ’26</span>一分钟作品集</b><button class="s56swap"></button><a class="s56file" download>下载 MP4</a><button class="s56quit" aria-label="关闭作品集短片" autofocus>×</button></div>';
 const cues=markers.map(([t,n])=>'<button data-sec="'+t+'"><small>00:'+('0'+t).slice(-2)+'</small>'+n+'</button>').join('');
 screen.innerHTML=bar+'<div class="s56video"><video data-cutvideo controls playsinline preload="none" aria-label="周嘉豪作品集，电子音乐和合成拟音，无对白"></video><div class="s56status" role="status"></div></div><div class="s56cue" role="group" aria-label="跳到指定片段">'+cues+'</div><div class="s56foot"><span></span><a>查看项目</a></div>';
 document.body.append(screen);
 const q=s=>screen.querySelector(s),vid=q('video'),swap=q('.s56swap'),file=q('a.s56file'),cue=Array.from(screen.querySelectorAll('.s56cue button')),status=q('.s56status'),jump=q('.s56foot a');
 let index=-1,pos=null,token=0,playing=true,opener=null,timeout=0,loading=false;
 function refresh(t){
  let k=0;while(k+1<markers.length&&t>=markers[k+1][0]-.04)k++;
  if(k===index)return;
  index=k;
  cue.forEach((b,i)=>{if(i===index)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
  const [,name,copy,part,other]=markers[k];q('.s56foot span').textContent=copy;
  jump.href=isMain?'#'+part:isIntern?'#'+(k===0||k===5?'notch':other):'./#'+part;
  jump.setAttribute('aria-label','查看项目 · '+name);
 }
 const say=t=>status.textContent=t;
 function start(){
  const id=token;
  if(loading||!screen.open||!vid.hasAttribute('src'))return;
  if(pos!=null&&vid.readyState){
   try{vid.currentTime=Math.max(0,Math.min(pos,59.8));pos=null}catch{}
  }
  if(playing)vid.play().catch(e=>{if(token===id&&screen.open&&e.name==='NotAllowedError')say('请点击视频播放。')});
 }
 function load(view,sec,on){
  token++;pos=sec;playing=on;clearTimeout(timeout);say('');
  const url='./assets/reel-'+view+'.mp4?v=56';
  file.href=url;file.download='周嘉豪_作品集_'+(view==='wide'?'横版':'竖版')+'.mp4';
  screen.dataset.v=view;swap.textContent=view==='wide'?'切换竖版':'切换横版';
  vid.poster='./assets/show56-'+view+'.webp';loading=true;vid.pause();vid.removeAttribute('src');vid.load();
  refresh(sec);const mine=token;
  const prepared=src=>{if(mine!==token||!screen.open)return;vid.src=src;loading=false;start()};
  if(window.directorMedia)window.directorMedia.prepare(vid,url,sec,say,prepared);else prepared(url);
  timeout=setTimeout(()=>{if(screen.open&&vid.readyState<2)say('加载时间较长，可以下载 MP4 后播放。')},12000)
 }
 vid.addEventListener('loadedmetadata',start);
 vid.addEventListener('canplay',()=>{clearTimeout(timeout);say('')});
 vid.addEventListener('playing',()=>say(''));
 vid.addEventListener('error',()=>{if(vid.hasAttribute('src')){clearTimeout(timeout);say('暂时无法播放。可切换画幅重试，或下载 MP4。')}});
 vid.addEventListener('timeupdate',()=>{if(pos==null)refresh(vid.currentTime)});
 cue.forEach(btn=>btn.addEventListener('click',()=>{pos=+btn.dataset.sec;playing=true;refresh(pos);if(vid.error)load(screen.dataset.v,pos,true);else start()}));
 swap.onclick=()=>load(screen.dataset.v==='wide'?'tall':'wide',pos??vid.currentTime,loading?playing:!vid.paused||!!vid.error);
 function shut(){window.directorMedia?.dispose(vid);loading=false;token++;clearTimeout(timeout);vid.pause();vid.removeAttribute('src');vid.load();if(opener?.isConnected)opener.focus({preventScroll:true})}
 screen.addEventListener('close',()=>{if(!screen.open)shut()});
 q('.s56quit').onclick=()=>screen.close();
 screen.addEventListener('click',e=>{if(e.target===screen)screen.close()});
 jump.onclick=()=>{opener=null;screen.close()};
 for(const btn of buttons)btn.onclick=ev=>{
  ev.preventDefault();
  const view=matchMedia('(orientation:portrait)').matches?'tall':'wide',sec=+btn.dataset.reel56||0;
  if(!screen.showModal){location.href='./assets/reel-'+view+'.mp4#t='+sec;return}
  opener=btn;screen.showModal();load(view,sec,true);
 };
}
})();
/* Show the physical bevel as the eye moves across the keyboard. */
(()=>{
 const root=document.getElementById('cover'),media=matchMedia('(prefers-reduced-motion:reduce)');
 if(root&&root.dataset.still){
  const set=root.querySelector('.d56exhibit'),a=root.querySelector('.d56shot'),key=a.querySelector('.d56type');
  const sheet=new Image(),canvas=document.createElement('canvas');
  canvas.width=812;canvas.height=469;canvas.className='d56orbitType';canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  let has=false,raf=0,current=7,target=7;
  function show(){
   raf=0;
   if(!has||media.matches||root.dataset.still!=='keys'){a.classList.remove('type-active');return}
   const d=target-current;current+=d*.165;if(Math.abs(d)<.07)current=target;
   const frame=Math.round(current);
   ctx.clearRect(0,0,812,469);
   ctx.drawImage(sheet,(frame%5)*812,Math.floor(frame/5)*469,812,469,0,0,812,469);
   a.classList.add('type-active');
   if(target!==current)raf=requestAnimationFrame(show);
  }
  function next(n){
   if(media.matches||!ctx)return;
   target=n;
   if(!sheet.getAttribute('src')){
    sheet.onload=()=>{has=true;key.after(canvas);show()};
    sheet.src='./assets/d56-orbit.webp'
   }else if(has&&!raf)raf=requestAnimationFrame(show)
  }
  set.addEventListener('pointermove',e=>{
   if(root.dataset.still!=='keys'||e.pointerType!=='mouse')return;
   const r=set.getBoundingClientRect();next(1+Math.min(1,Math.max(0,(e.clientX-r.x)/r.width))*11)
  },{passive:true});
  set.addEventListener('pointerleave',()=>{if(has)next(7)});
  media.addEventListener?.('change',()=>{a.classList.remove('type-active')});
  new MutationObserver(()=>{a.classList.remove('type-active');current=7;target=7}).observe(root,{attributes:true,attributeFilter:['data-still']});
 }
 if('IntersectionObserver' in window&&!media.matches){
  const io=new IntersectionObserver(records=>{
   for(const r of records)if(r.isIntersecting){r.target.classList.add('d56seen');io.unobserve(r.target)}
  },{threshold:.1});
  document.querySelectorAll('.d56proof,.d56editor,.d56board,.d56mark,#register .sketch,#streets .streetlist,#scents .scentlist,.hero .prose,.lead .headline,#projects article').forEach(item=>io.observe(item))
 }
})();
