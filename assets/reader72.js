/* A single script for all four books. Artwork and annotations come only from the checked public PDFs. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const extra=$('detail');
const pages=JSON.parse($('pages').textContent),stage=$('stage'),image=$('paper'),sheet=$('spread'),hot=$('hot'),rail=$('rail'),zoom=$('zoomDialog'),directory=$('directory'),area=$('zoomarea');
const path='./assets/sheets58/',items=Array.from(document.querySelectorAll('[data-jump]'));
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const two=x=>String(x).padStart(2,'0');
const number=()=>{const n=/^#p(\d{1,2})$/.exec(location.hash);return n&&Number(n[1])>0&&Number(n[1])<=pages.length?Number(n[1]):1};
const cleanTitle=document.title;
let active=0,epoch=0,gesture=null,blockTap=false,initX=0,initY=0,held=false,scale=1;
let prefetch;
function drawLinks(p){
 const frag=document.createDocumentFragment();
 for(const [[x,y,w,h],url,label]of p.links){
  const a=document.createElement('a');
  a.setAttribute('href',url);a.setAttribute('aria-label',label);a.title=label;a.draggable=false;
  if(url.startsWith('#p'))a.dataset.p=Number(url.slice(2));
  if(url.endsWith('.zip'))a.download='';
  a.style.left=x+'%';a.style.top=y+'%';a.style.width=w+'%';a.style.height=h+'%';frag.append(a);
 }
 hot.replaceChildren(frag);
}
function animate(node,frames,duration=420){
 if(!motion()||!node.animate)return;
 node.getAnimations().forEach(z=>z.cancel());
 node.animate(frames,{duration,easing:'cubic-bezier(.18,.8,.22,1)',fill:'none'});
}
function thumbnail(n,smooth){
 let current;
 for(const b of items){
  if(+b.dataset.jump===n){
   b.setAttribute('aria-current','page');if(b.parentElement===rail)current=b;
  }else b.removeAttribute('aria-current');
 }
 if(!current)return;
 const r=current.getBoundingClientRect(),area=rail.getBoundingClientRect();
 const x=rail.scrollLeft+r.left-area.left-area.width/2+r.width/2;
 rail.scrollTo({left:Math.max(0,x),behavior:smooth&&motion()?'smooth':'instant'});
}

// Reading windows are regions of the same approved public page. Never fetch separate crops.
const lens=$('lens'),study=$('study'),windows=$('switches'),frameBox=$('window59'),
      portrait=matchMedia('(max-width: 740px) and (orientation:portrait)'),
      reduce=matchMedia('(prefers-reduced-motion:reduce)'),
      group=$('sectionName').textContent,desk=document.querySelector('.desk');
const kind=document.body.classList[0].replace('edition-','');
let frame=0,preference=null,panelGhost=null,untilReady,staged;
const controls59=document.querySelector('.buttons'),side59=document.querySelector('.aside'),meta59=document.querySelector('.meta');
const foot59=document.createElement('div');foot59.id='palm';
document.querySelector('main').appendChild(foot59);
function alignNav(){
 if(portrait.matches){
  foot59.append(meta59,controls59);
  desk.prepend(windows);
 }else{
  side59.prepend(meta59,windows);side59.append(controls59);
 }
}
alignNav();
function previousPlate(){
 releasePlate();
 if(!motion()||!active||stage.getAttribute('aria-busy')==='true'||image.hidden)return;
 const node=(frame?lens:image).cloneNode(true);
 node.removeAttribute('id');node.setAttribute('aria-hidden','true');
 node.querySelectorAll('[id]').forEach(el=>{el.className=el.id;el.removeAttribute('id')});
 node.classList.add('veil',frame?'copyLens':'copySheet');node.style.opacity=1;
 sheet.appendChild(node);panelGhost=node;
 // While decoding a new high-resolution sheet retain the last sharp page briefly.
 untilReady=setTimeout(()=>depart(staged),320);
}
function releasePlate(){
 clearTimeout(untilReady);panelGhost?.remove();panelGhost=null;
}
function depart(sign){
 clearTimeout(untilReady);
 const node=panelGhost;if(!node)return;
 panelGhost=null;
 if(!motion()||!node.animate){node.remove();return}
 const mask=sign>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)';
 const type=kind==='product'?'scan':kind==='packaging-design'?'fold':'dissolve';
 const frames=type==='scan'?[{clipPath:'inset(0 0 0 0)'},{clipPath:mask}]:
  type==='fold'?[{transform:'perspective(1500px) rotateY(0)',opacity:1},
   {transform:'perspective(1500px) rotateY('+(sign*6)+'deg) translateX('+(-sign*4)+'%)',opacity:.85,offset:.33},
   {transform:'perspective(1500px) rotateY('+(sign*26)+'deg) translateX('+(-sign*16)+'%)',opacity:0}]:
   [{opacity:1,transform:'scale(1)'},{opacity:0,transform:'translateX('+(-sign*2.6)+'%) scale(1.034)'}];
 node.style.transformOrigin=sign>0?'left center':'right center';
 const anim=node.animate(frames,{duration:type==='scan'?355:465,easing:'cubic-bezier(.25,.68,.21,1)',fill:'both'});
 anim.finished.then(()=>node.remove(),()=>node.remove());
}
function chooseView(n,keepFocus=false){
 const p=pages[active-1],f=p.frames?.[n-1];
 frame=f?n:0;
 const on=!!frame;
 sheet.classList.toggle('framed',on);lens.hidden=!on;hot.hidden=on;
 image.style.visibility=on?'hidden':'visible';
 for(const b of windows.children)b.setAttribute('aria-pressed',Number(b.dataset.view)===frame);
 $('note').textContent=f?f[5]:p.caption;
 if(on){
  const [label,x,y,w,h]=f,source=path+p.large;
  study.alt=p.heading+' · '+label;
  const ar=w/h;
  frameBox.style.setProperty('--ratio',ar);
  study.style.cssText='width:'+120000/w+'%;height:'+75000/h+'%;left:'+(-100*x/w)+'%;top:'+(-100*y/h)+'%;';
  const u=study.getAttribute('src');
  lens.style.setProperty('--plate','url("'+new URL(path+p.small,document.baseURI).href+'")');
  if(source!==u)study.src=source;
  frameBox.style.backgroundImage='url("'+path+p.small+'")';
  frameBox.style.backgroundSize=120000/w+'% '+75000/h+'%';
  frameBox.style.backgroundPosition=(1200===w?0:x/(1200-w)*100)+'% '+(750===h?0:y/(750-h)*100)+'%';
 }
 if(keepFocus)windows.children[frame]?.focus({preventScroll:true});
}
function chapter(p){
 document.body.dataset.tone=p.tone||'paper';
 $('sectionName').textContent=p.project||group;
 const opts=(p.frames||[]).map(z=>z[0]);
 const minRatio=Math.min(...(p.frames||[]).map(z=>z[3]/z[4]));
 sheet.style.setProperty('--mobileRatio',Math.min(2.15,Math.max(1.08,minRatio)).toFixed(3));
 windows.hidden=!opts.length;
 windows.replaceChildren();
 if(opts.length){
  for(const [j,name] of ['整页',...opts].entries()){
   const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.view=j;b.setAttribute('aria-controls','spread note');
   windows.appendChild(b);
  }
 }
 chooseView((preference??portrait.matches)&&opts.length?1:0);
}
function resetTurn(){
 releasePlate();sheet.querySelectorAll('.veil').forEach(n=>n.remove());
 sheet.getAnimations().forEach(a=>a.cancel());
}
windows.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||frame===+b.dataset.view)return;
 const f=+b.dataset.view,sign=f>frame?1:-1;
 preference=f>0;resetTurn();previousPlate();chooseView(f);depart(sign);
 animate($('note'),[{opacity:.24,transform:'translateY(6px)'},{opacity:1,transform:'none'}],330);
});
portrait.addEventListener('change',()=>{resetTurn();alignNav();preference=null;chapter(pages[active-1])});
reduce.addEventListener('change',()=>{if(reduce.matches)resetTurn()});
function enter(sign,first){
 const art=frame?frameBox:image;
 if(!first&&kind==='product')animate(art,[{transform:'translateX('+sign*1.8+'%)'},{transform:'none'}],430);
 else animate(art,[{opacity:first ? .72 : .86,transform:'scale('+(kind==='packaging-design' ? .984 : 1.016)+')'},{opacity:1,transform:'none'}],490);
 const title=$('label'),paragraph=$('note');
 animate(title,[{opacity:.28,transform:'translateY('+sign*9+'px)'},{opacity:1,transform:'none'}],345);
 animate(paragraph,[{opacity:.15,transform:'translateY('+sign*8+'px)'},{opacity:.23,offset:.15},{opacity:1,transform:'none'}],420);
 animate($('now'),[{opacity:.3,transform:'translateY('+sign*7+'px)'},{opacity:1,transform:'none'}],285);
}

function render(n,opts={}){
 if(!Number.isInteger(n)||n<1||n>pages.length||(!opts.refresh&&active===n))return;
 if(zoom.open)zoom.close();
 if(extra.open)extra.close();
 const old=active;
 resetTurn();
 if(old!==n)previousPlate();
 active=n;const p=pages[n-1],s=n<old?-1:1;
 staged=s;
 const version=++epoch;
 chapter(p);
 if(location.hash!=='#p'+n&&(n!==1||old||location.hash)){
  try{history.replaceState(null,'','#p'+n)}catch{location.hash='p'+n}
 }
 document.title=p.heading+' · '+two(n)+' / '+pages.length+' | '+cleanTitle;
 $('now').textContent=two(n);
 document.querySelectorAll('[data-open]').forEach(el=>{el.hidden=el.dataset.open!==p.feature});
 $('label').textContent=p.heading;$('call').textContent=p.button;
 $('call').parentElement.setAttribute('href',p.action);
 $('prev').disabled=n===1;$('next').disabled=n===pages.length;
 $('transcript').textContent=p.text;
 stage.setAttribute('aria-busy','true');
 $('missing').hidden=true;
 image.alt=p.title;image.hidden=false;
 sheet.style.backgroundImage='url("'+path+p.small+'")';sheet.style.backgroundSize='cover';image.style.opacity=0;
 hot.replaceChildren();$('zoom').disabled=true;
 let loaded=false;
 const ready=()=>{
  if(version!==epoch||loaded)return;
  if(image.naturalWidth<1)return fail();
  loaded=true;
  stage.setAttribute('aria-busy','false');image.style.opacity=1;drawLinks(p);$('zoom').disabled=false;
  sheet.style.backgroundImage='none';
  depart(s);
  if(old!==n)enter(s,!old);
  
  if(pages[n]&&!(navigator.connection&&navigator.connection.saveData)){
   prefetch=new Image();prefetch.fetchPriority='low';prefetch.src=path+pages[n].large;
  }
 };
 const fail=()=>{
  if(version!==epoch)return;
  resetTurn();lens.hidden=true;windows.hidden=true;stage.setAttribute('aria-busy','false');image.hidden=true;$('missing').hidden=false;
 };
 image.onload=ready;image.onerror=fail;image.src=path+p.large;
 if(image.complete)queueMicrotask(()=>{if(image.complete&&version===epoch){image.naturalWidth?ready():fail()}});
 if(old!==n){
  thumbnail(n,old>0);

 }
 if(opts.focus){$('label').setAttribute('tabindex','-1');$('label').focus({preventScroll:true})}
 if(old&&window.scrollY>0&&stage.getBoundingClientRect().top<0)window.scrollTo({top:0,behavior:'instant'});
}
lens.addEventListener('click',e=>{if(!blockTap&&!$('zoom').disabled)$('zoom').click()});
window.addEventListener('hashchange',()=>render(number()));
$('retry').addEventListener('click',()=>render(active,{refresh:true}));
$('prev').addEventListener('click',()=>render(active-1));
$('next').addEventListener('click',()=>render(active+1));
$('catalog').addEventListener('click',()=>{
 directory.showModal();
 const now=directory.querySelector('[aria-current="page"]');
 if(now){now.focus({preventScroll:true});now.scrollIntoView({block:'center',behavior:'instant'})}
 animate(directory,[{opacity:.5,transform:'translateY(15px) scale(.985)'},{opacity:1,transform:'none'}],320);
});
$('dismiss').addEventListener('click',()=>directory.close());
directory.addEventListener('click',e=>{
 if(e.target!==directory)return;
 const r=directory.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)directory.close();
});
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
 const t=e.target.closest('a');if(!t)return;
 if(blockTap&&hot.contains(t))return;
 const n=Number(t.dataset.p||t.dataset.jump||(t.getAttribute('href')||'').match(/^#p(\d+)$/)?.[1]);
 if(!n||n>pages.length)return;
 e.preventDefault();if(directory.open)directory.close();
 render(n,{focus:e.detail===0&&!rail.contains(t)});
});
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||directory.open||zoom.open||extra.open||e.defaultPrevented)return;
 const move={ArrowLeft:active-1,ArrowRight:active+1,Home:1,End:pages.length,PageDown:active+1,PageUp:active-1};
 if(!(e.key in move))return;
 e.preventDefault();render(move[e.key]);
 if(rail.contains(document.activeElement))rail.querySelector('[aria-current=page]')?.focus({preventScroll:true});
});
// Scroll and pinch stay native. Only a clearly horizontal gesture changes pages.
stage.addEventListener('pointerdown',e=>{
 blockTap=false;
 if(!e.isPrimary||e.button!==0||e.target.closest('button')){clearDrag();return}
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY};
});
stage.addEventListener('pointermove',e=>{
 if(!gesture||e.pointerId!==gesture.id||!motion())return;
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
 if(Math.abs(dy)>16&&Math.abs(dy)>Math.abs(dx)){clearDrag();return}
 if(Math.abs(dx)<8)return;
 if(Math.abs(dx)>Math.abs(dy)*2 && (window.visualViewport?.scale||1)<=1.03){
   const edge=(active===1&&dx>0)||(active===pages.length&&dx<0);
   sheet.style.transition='none';sheet.style.translate=(Math.tanh(dx/180)*(edge?6:21))+'px 0';
 }
});
function clearDrag(){gesture=null;sheet.style.removeProperty('transition');sheet.style.removeProperty('translate')}
stage.addEventListener('pointercancel',clearDrag);window.addEventListener('blur',clearDrag);
window.addEventListener('pointerup',e=>{
 if(!gesture||e.pointerId!==gesture.id)return;
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;clearDrag();
 if(Math.abs(dx)>Math.max(40,2*Math.abs(dy))&&(window.visualViewport?.scale||1)<=1.03){
  blockTap=true;render(active+(dx>0?-1:1));
 }
});
stage.addEventListener('click',e=>{if(blockTap&&e.detail){blockTap=false;e.preventDefault();e.stopPropagation()}},true);
function setZoom(next,reset=false){
 const src=$('zoomPaper');
 const w=area.clientWidth,h=area.clientHeight,fit=Math.min(w,h*1.6);
 const old=src.getBoundingClientRect(),r=area.getBoundingClientRect();
 const px=old.width?(r.x+w*.5-old.x)/old.width:.5,py=old.height?(r.y+h*.5-old.y)/old.height:.5;
 const z0=Math.min(1920,Math.max(1020,fit*1.52));
 const size=Math.round(next===0?fit:next===1?Math.max(z0,fit+40):Math.max(1920,1.55*z0,fit*1.7));
 scale=next;src.style.width=size+'px';
 if(reset){area.scrollLeft=0;area.scrollTop=0}
 else{area.scrollLeft=Math.max(0,px*size-w/2);area.scrollTop=Math.max(0,py*size/1.6-h/2)}
 $('zoomSwitch').textContent=next===2?'缩小一级':'放大一级';
 $('fit').disabled=next===0;
}
$('zoom').addEventListener('click',()=>{
 $('zoomPaper').src=image.src;$('zoomPaper').alt=image.alt;$('zoomTitle').textContent='图版 '+two(active);
 zoom.showModal();setZoom(1,true);
 if(frame){
  const [,x,y,w,h]=pages[active-1].frames[frame-1];
  const target=Math.min(1920,Math.min(area.clientWidth/w,area.clientHeight/h)*1170);
  const zoomImg=$('zoomPaper');
  if(target>zoomImg.getBoundingClientRect().width)zoomImg.style.width=target+'px';
  const ratio=zoomImg.getBoundingClientRect().width/1200;
  area.scrollLeft=Math.max(0,(x+w/2)*ratio-area.clientWidth/2);
  area.scrollTop=Math.max(0,(y+h/2)*ratio-area.clientHeight/2);
 }
 area.focus({preventScroll:true});
});
$('fit').addEventListener('click',()=>setZoom(0));$('zoomSwitch').addEventListener('click',()=>setZoom(scale===2?1:scale+1));
$('closeZoom').addEventListener('click',()=>zoom.close());
zoom.addEventListener('close',()=>{$('zoomPaper').removeAttribute('src')});
area.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='mouse'||e.button!==0)return;
 held=true;initX=area.scrollLeft+e.clientX;initY=area.scrollTop+e.clientY;area.setPointerCapture(e.pointerId);area.classList.add('dragging');
});
area.addEventListener('pointermove',e=>{
 if(held&&e.buttons===1){area.scrollLeft=initX-e.clientX;area.scrollTop=initY-e.clientY}
});
area.addEventListener('lostpointercapture',()=>{held=false;area.classList.remove('dragging')});
function trackStrip(){
 const max=rail.scrollWidth||1,fit=rail.clientWidth/max;
 const wrapper=rail.parentElement;
 wrapper.style.setProperty('--part',Math.min(100,100*fit)+'%');
 wrapper.style.setProperty('--from',Math.max(0,Math.min((1-fit)*100,100*rail.scrollLeft/max))+'%');
 wrapper.style.setProperty('--overflow',fit<.999?'1':'0');
}
rail.addEventListener('scroll',trackStrip,{passive:true});
rail.addEventListener('wheel',e=>{
 if(e.altKey||e.shiftKey||e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||e.deltaMode===2)return;
 const up=e.deltaY<0;
 if(up?rail.scrollLeft<=.5:rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1)return;
 e.preventDefault();rail.scrollLeft+=e.deltaY*(e.deltaMode===1?20:1);
},{passive:false});
window.addEventListener('resize',()=>{if(zoom.open)setZoom(scale);thumbnail(active,false);trackStrip()},{passive:true});
window.addEventListener('pageshow',()=>{render(number());trackStrip()});
render(number());trackStrip();
})();


/* Deliberately local. Three different ways of examining the work itself. */
(()=>{
'use strict';
const $=i=>document.getElementById(i),all=sel=>Array.from(document.querySelectorAll(sel));
const box=$('detail'),head=$('extraTitle'),player=$('movie58');
const press=(button,v)=>button.setAttribute('aria-pressed',v?'true':'false');
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
let request=0,frame=0,activeFilm='',shape='wide',pending=null;
const markers=player?JSON.parse($('timings').textContent):{};
const initialShape=()=>matchMedia('(max-width:600px) and (orientation:portrait)').matches?'tall':'wide';
function show(type,time=0,orientation=initialShape()){
 const film=!!markers[type];
 const id=film?'filmCase':({proof:'proofCase',fold:'foldCase'}[type]);
 if(!id||!$(id))return;
 for(const panel of box.querySelectorAll(':scope>section'))panel.hidden=panel.id!==id;
 box.dataset.kind=film?'film':type;
 head.textContent=film?markers[type][0]+'　'+markers[type][1]:type==='proof'?'改一次标题，检查四张图':'以两条折线校准窗格';
 if(!box.open)box.showModal();
 box.scrollTop=0;
 if(film)playCase(type,orientation,time,true);
 if(type==='proof'){
  const label=document.querySelector('#switches [aria-pressed="true"]')?.textContent.trim();
  const slot=({'竖版':'poster','横幅':'banner','场景图':'scene','方图':'square'})[label]||'square';
  setSlot(all('[data-slot]').find(b=>b.dataset.slot===slot)||all('[data-slot]')[0],false);
 }
 if(type==='fold')setFold(0);
 if(motion()&&box.animate)box.animate([{opacity:.55,transform:'translateY(10px) scale(.985)'},{opacity:1,transform:'none'}],{duration:315,easing:'cubic-bezier(.18,.82,.22,1)'});
}
all('[data-open]').forEach(el=>el.addEventListener('click',()=>show(el.dataset.open)));
$('dismissDetail').addEventListener('click',()=>box.close());
box.addEventListener('click',e=>{
 if(e.target!==box)return;
 const b=box.getBoundingClientRect();
 if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)box.close();
});
box.addEventListener('close',()=>{
 if(box.open)return;
 cancelAnimationFrame(frame);++request;
 if(player){
  window.directorMedia?.dispose(player);pending=null;
  player.onloadedmetadata=null;player.onerror=null;player.oncanplay=null;player.ontimeupdate=null;
  player.pause();player.removeAttribute('src');player.load();
 }
});
function setSplit(p){
 $('mix').value=String(p);
 $('mix').setAttribute('aria-valuetext','原稿 '+p+'%，改稿 '+(100-p)+'%');
 $('proofClip').style.setProperty('--divider',p+'%');
 $('proofClip').classList.toggle('plain',p===0||p===100);
 all('[data-split]').forEach(b=>press(b,+b.dataset.split===p||(+b.dataset.split===54&&p>0&&p<100)));
}
function setSlot(b,smooth=true){
 const {before,after,ratio,heading,amount,size,caption}=b.dataset;
 const [w,h]=ratio.split('/').map(Number);
 const target=$('proofClip');target.style.setProperty('--shape',w/h);
 $('proofA').src=before;$('proofB').src=after;
 $('proofA').alt=b.textContent+' · 原稿';$('proofB').alt=b.textContent+' · 改稿';
 all('[data-slot]').forEach(t=>press(t,t===b));
 $('revisionTitle').textContent=heading;$('revisionCopy').textContent=caption;$('changes').textContent=amount;$('sampleSize').textContent=size;
 setSplit(54);
 if(smooth&&motion()&&target.animate)target.animate([{opacity:.42,transform:'scale(.986)'},{opacity:1,transform:'none'}],{duration:290,easing:'ease-out'});
}
if($('proofCase')){
 all('[data-slot]').forEach(b=>b.addEventListener('click',()=>setSlot(b)));
 $('mix').addEventListener('input',e=>setSplit(+e.target.value));
 all('[data-split]').forEach(b=>b.addEventListener('click',()=>setSplit(+b.dataset.split)));
}
const frames=[
 ['边缘离折线太近','效果图上的橱窗偏宽，左边靠近折线。整图缩放还会改变门与檐的位置。'],
 ['单独调整橱窗','我把橱窗和屋瓦分开。以两条折线为界，保留橙色虚线作对照，重新调整窗格的宽度和位置。'],
 ['回到整盒复核','现在橱窗两侧留出了相等的空隙。再对照正面和侧面，检查橱窗、正门与屋檐的相对位置。']
];
function setFold(n){
 const r=Math.max(0,Math.min(1,n/100)),stage=r<.015?0:r>.985?2:1;
 $('position58').value=String(n);
 $('position58').style.setProperty('--value',n+'%');
 $('position58').setAttribute('aria-valuetext',frames[stage][0]+'，'+Math.round(n)+'%');
 const shape=$('front58');
 shape.setAttribute('transform','translate('+(57+41*r)+' '+(62+25*r)+') scale('+(2.25-.71*r)+' '+(1.12+.07*r)+')');
 shape.style.opacity=1-.19*Math.sin(Math.PI*r);
 $('measure58').style.opacity=Math.max(0,(r-.83)/.17);
 $('trace58').style.opacity=Math.min(1,(1-r)*6);
 if(head.dataset.step!==String(stage)){
  $('foldTitle').textContent=frames[stage][0];$('foldText').textContent=frames[stage][1];
  all('[data-fold]').forEach((b,k)=>press(b,k===stage));
  head.dataset.step=String(stage);
 }
}
if($('foldCase')){
 all('[data-fold]').forEach(b=>b.addEventListener('click',()=>{
  cancelAnimationFrame(frame);
  const goal=+b.dataset.fold,from=+$('position58').value,start=performance.now();
  if(!motion()||goal===from){setFold(goal);return}
  function slide(t){
   if(!box.open)return;
   const r=Math.max(0,Math.min(1,(t-start)/530));
   setFold(Math.round(from+(goal-from)*(1-(1-r)**3)));
   if(r<1)frame=requestAnimationFrame(slide);
  }
  frame=requestAnimationFrame(slide);
 }));
 $('position58').addEventListener('input',e=>{cancelAnimationFrame(frame);setFold(+e.target.value)});
}
if(!player)return;
const notice=$('filmError');
function tell(s){notice.textContent=s;notice.hidden=!s}
function markShot(){
 const now=player.currentTime+.015;
 let active=0;
 for(const [i,st]of markers[activeFilm][2].entries())if(+st[0]<=now)active=i;
 Array.from($('marks58').children).forEach((b,k)=>press(b,k===active));
}
function seekTo(t){
 if(!Number.isFinite(t)||!player.duration)return false;
 try{player.currentTime=Math.min(Math.max(0,t),Math.max(0,player.duration-.08));return true}catch{return false}
}
function playback(id){
 if(!box.open||id!==request)return;
 const task=player.play();
 if(task&&task.catch)task.catch(e=>{
   if(id===request&&box.open&&e.name==='NotAllowedError')tell('点击画面内的播放键继续。');
 });
}
function playCase(film,view,start,run){
 const id=++request;
 activeFilm=film;shape=view;
 const url='./assets/'+film+'-'+view+'.mp4?v=61';
 $('source58').href=url;player.setAttribute('aria-label',markers[film][0]+(view==='wide'?'横版':'竖版'));
 all('[data-way]').forEach(el=>press(el,el.dataset.way===view));
 tell('');$('marks58').replaceChildren();
 for(const [t,label]of markers[film][2]){
  const b=document.createElement('button'),s=document.createElement('i');b.type='button';
  const secs=Number(t);s.textContent='00:'+String(Math.floor(secs)).padStart(2,'0')+(secs%1?'.'+t.split('.')[1]:'');
  b.append(s,document.createTextNode(label));
  b.addEventListener('click',()=>{
    if(pending&&pending.id===id){pending.start=secs;pending.run=true;start=secs;return}
    if(!seekTo(secs))start=secs;else start=0;
    markShot();playback(id);
  });
  $('marks58').append(b);
 }
 pending={id,start,run};
 player.pause();player.removeAttribute('src');player.load();
 player.onloadedmetadata=()=>{if(id===request&&pending?.id===id){
  start=pending.start;run=pending.run;pending=null;
  if(start>0)seekTo(start);
  if(run)playback(id);
 }};
 player.oncanplay=()=>{
  if(id!==request)return;
  if(start>0&&Math.abs(player.currentTime-start)>.45)seekTo(start);
  start=0;
 };
 player.onerror=()=>{if(id===request&&box.open)tell('浏览器无法播放当前版本，请切换横竖版或打开原片。')};
 player.ontimeupdate=()=>{if(id===request)markShot()};
 player.onplaying=()=>{if(id===request)tell('')};
 const attach=src=>{
  if(!box.open||id!==request)return;
  player.src=src;player.load();
 };
 markShot();tell('正在准备影片…');
 if(window.directorMedia)window.directorMedia.prepare(player,url,start,s=>{if(id===request)tell(s)},attach);
 else {tell('');attach(url)}
}
all('[data-way]').forEach(b=>b.addEventListener('click',()=>{
 if(b.dataset.way===shape)return;
 playCase(activeFilm,b.dataset.way,pending?.start??(player.currentTime||0),pending?.run??(!player.paused&&!player.ended));
}));
$('hot').addEventListener('click',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0||e.defaultPrevented)return;
 const a=e.target.closest('a[href]'),m=a?.getAttribute('href')?.match(/^\.\/assets\/(reel|notch|spot-mu|jewel61)-(wide|tall)\.mp4(?:#t=([\d.]+))?$/);
 if(!m)return;e.preventDefault();show(m[1],Number(m[3])||0,m[2]);
});
})();
