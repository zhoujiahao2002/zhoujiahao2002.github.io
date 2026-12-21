(()=>{
 const one=s=>document.querySelector(s), many=s=>Array.from(document.querySelectorAll(s));
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 // A single reading light follows the chapter. Existing navigation still owns the anchors.
 const zones={
 cover:'#accfff',sound:'#91c6ff',layers:'#97c7ff',prototype:'#adceff',roast:'#ffba8b',
 house:'#e4c48f',register:'#bdd6ff',folds:'#bdd6ff',paths:'#edc397',
 mu:'#d3e59b',mujian:'#d3e59b',amu:'#dde78b',scents:'#d3e59b',cards:'#d3e59b',
 'pixel-series':'#ffce42',pixel:'#ffce42',streets:'#ffce42',press:'#ffce42',production:'#ffd299',
 audio:'#acccfd',coffee:'#ffc594',motion:'#fff',retouch:'#94d7fa',illustration:'#edb976',
 turntable:'#ffc589',vibe:'#d2fe8b',notch:'#ff9b72',about:'#a9c9ff'};
 const nav=one('nav'),all=Object.keys(zones).map(k=>document.getElementById(k)).filter(Boolean);
 let active;
 function track(el){
  active=el;nav.style.setProperty('--signal',el.id==='notch'&&el.dataset.theme==='ink'?'#d6f880':zones[el.id])
 }
 if('IntersectionObserver'in window){
  const io=new IntersectionObserver(entries=>{
   for(let e of entries)if(e.isIntersecting)e.target.classList.add('seen44');
   const hit=all.find(el=>{const b=el.getBoundingClientRect();return b.top<=innerHeight*.35&&b.bottom>innerHeight*.35});if(hit)track(hit)
  },{rootMargin:'-34% 0px -64% 0px'});
  all.forEach(e=>io.observe(e));
  new MutationObserver(()=>{if(active===one('#notch'))track(active)}).observe(one('#notch'),{attributes:true,attributeFilter:['data-theme']});
 }
 const audio=one('#sound');
 if(audio){
  function focus(){
   let i=many('#sound .options button').findIndex(b=>b.getAttribute('aria-pressed')==='true');
   audio.dataset.mix=i;
  }
  focus();
  const observer=new MutationObserver(focus);
  many('#sound .options button').forEach(b=>observer.observe(b,{attributes:true,attributeFilter:['aria-pressed']}));
 }
 // A scent selection changes the size of the photograph, keeping all three labels in view.
 const scents=many('#scents .scentlist figure');
 function selectScent(index){
  scents.forEach((f,i)=>{
   f.classList.toggle('picked',i===index);
   f.querySelector('.scent-select').setAttribute('aria-pressed',i===index);
  });
  one('#scents').dataset.scent=index;
 }
 scents.forEach((f,i)=>{
  const b=document.createElement('button');b.className='scent-select';
  b.setAttribute('aria-label','展开'+f.querySelector('h3').textContent+'场景');
  b.addEventListener('click',()=>selectScent(i));f.append(b)
 });
 if(scents.length) selectScent(1);

 // The image reader never copies assets out of one case into another.
 if(!window.HTMLDialogElement)return;
 const viewer=document.createElement('dialog');viewer.className='proof44';viewer.setAttribute('aria-label','作品细看');
 viewer.innerHTML='<div class="caption44"><strong></strong><button type="button" aria-label="关闭作品细看">关闭　×</button></div><img alt=""><div class="turn44"><button>上一张</button><span aria-live="polite"></span><button>下一张</button></div>';
 document.body.append(viewer);
 let slides=[],index=0;
 const [close,prev,next]=viewer.querySelectorAll('button');
 const show=(i)=>{
  index=(i+slides.length)%slides.length;
  const a=slides[index],img=viewer.querySelector('img');
  img.alt=a.alt;img.src=a.currentSrc||a.src;
  viewer.querySelector('strong').textContent=a.alt;
  viewer.querySelector('span').textContent=(index+1)+' / '+slides.length;
  viewer.querySelector('.turn44').hidden=slides.length<=1;
  if(!reduce.matches)img.animate?.([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240})
 };
 let down;
 const art=viewer.querySelector('img');
 art.draggable=false;
 art.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&slides.length>1){down=[e.clientX,e.clientY,e.pointerId];art.setPointerCapture(e.pointerId)}
 });
 art.addEventListener('pointerup',e=>{
  if(!down||down[2]!==e.pointerId)return;
  const x=e.clientX-down[0],y=e.clientY-down[1];down=null;
  if(Math.abs(x)>44&&Math.abs(x)>1.45*Math.abs(y))show(index+(x>0?-1:1));
 });
 art.addEventListener('pointercancel',()=>down=null);
 close.onclick=()=>viewer.close();prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
 viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
 viewer.addEventListener('keydown',e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()});
 for(let selector of ['#scents .scentlist img','#streets .streetlist img','#cards .anchors img','#prototype .ui img','#pixel .panels img','#mujian .spread-photo img','#coffee .roast-grid img','#pixel .pixel-hero>img']){
  const pictures=many(selector);
  pictures.forEach((pic,i)=>{
   if(pic.closest('button,a'))return;
   const b=document.createElement('button');b.className='inspect44';b.setAttribute('aria-label','细看'+pic.alt);b.setAttribute('aria-haspopup','dialog');
   pic.replaceWith(b);b.append(pic);b.onclick=()=>{slides=pictures;show(i);viewer.showModal()}
  })
 }
})();