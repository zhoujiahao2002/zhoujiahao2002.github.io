/* Artwork stays in the original link. Scroll describes how each deliverable was made. */
(() => {
  'use strict';
  const timeline = window.readingMotion?.story;
  const work = document.querySelector('.lab-page .bench-evidence');
  if (!timeline || !work) return;

  const unit = x => Math.max(0,Math.min(1,x));
  const smooth = x => x*x*(3-2*x);
  const prop = (el,name,n) => el.style.setProperty(name,String(+n.toFixed(4)));
  const compact = window.matchMedia('(max-width:42rem)');

  // The export starts at one common centre. Recalculate layout offsets only on resize.
  const spread = work.querySelector('.export-spread');
  if (spread) {
    const sheets = Array.from(spread.querySelectorAll('.exhibit'));
    const measure = () => {
      const step = compact.matches ? 2 : sheets.length;
      for (const [i,sheet] of sheets.entries()) {
        const start = Math.floor(i/step)*step;
        const first = sheets[start], last = sheets[Math.min(sheets.length-1,start+step-1)];
        const center = (first.offsetLeft+last.offsetLeft+last.offsetWidth)/2;
        sheet.style.setProperty('--fan-x', (center-sheet.offsetLeft-sheet.offsetWidth/2)+'px');
        sheet.style.setProperty('--fan-r', ((i%step)-(step-1)/2)*(step>2?7:11)+'deg');
      }
    };
    measure();
    if (window.ResizeObserver) new ResizeObserver(measure).observe(spread);
    else window.addEventListener('resize',measure);
    compact.addEventListener?.('change',measure);
    // Separate rows get their own moment on narrow screens.
    const fan = t=>sheets.forEach((sheet,i)=>prop(sheet,'--stack',1-unit((t-.038*i)/.885)));
    timeline(spread,t=>{ if(!compact.matches)fan(t) },
      {start:.035,end:.455,reset:()=>{if(!compact.matches)fan(1)}});
    for (const sheet of sheets) {
      const move = v => prop(sheet,'--stack',1-v);
      timeline(sheet,t=>{
        if (compact.matches) move(t);
      },{start:.045,end:.395, reset:()=>{if(compact.matches)move(1)}});
    }
  }

  // A triptych with two hinged wings. Keep the existing pointer tilt on its own plane.
  const trio = work.querySelector('.audio-plates');
  if (trio) {
    const plates = Array.from(trio.querySelectorAll('.exhibit'));
    const open = t=>plates.forEach((plate,i)=>{
      prop(plate,'--hinge',1-unit((t - (i===2 ? .075 : 0))/.918));
    });
    timeline(trio,t=>{ if(!compact.matches)open(t) },
      {start:.065,end:.485,reset:()=>{if(!compact.matches)open(1)}});
    for (const plate of plates) {
      const link = plate.querySelector('.zoomable');
      if (!link) continue;
      const hinge = document.createElement('div');
      hinge.className='audio-wing';
      link.before(hinge);
      hinge.append(link);
      const caption=plate.querySelector('figcaption');
      if (caption && caption.childElementCount===0) {
        const [title,detail]=caption.textContent.split(' · ');
        if(detail){
          const heading=document.createElement('strong');
          heading.textContent=title;
          caption.replaceChildren(heading,' · '+detail);
        }
      }
      const update = v=>prop(plate,'--hinge',1-v);
      timeline(plate,t=>{
        if (compact.matches) update(t);
      },{start:.025,end:.40,reset:()=>{if(compact.matches)update(1)}});
    }
  }

  // Both shoe scenes share the product's position. Reveal one background underneath
  // the other before sliding the two exact, uncropped originals back to their slots.
  const pair = work.querySelector('.shoe-case .pair');
  if (!pair || pair.querySelectorAll('.zoomable').length!==2) return;
  const desk = document.createElement('div');
  desk.className='shoe-desk';
  pair.before(desk);
  desk.append(pair);
  const bar=document.createElement('div');
  bar.className='shoe-tools';
  bar.innerHTML='<label for="bridge-wipe">拖动叠合对比</label><input type="range" id="bridge-wipe" min="0" max="100" value="50"><button type="button">并排查看</button>';
  desk.prepend(bar);
  const range=bar.querySelector('input'), reset=bar.querySelector('button');
  function show(overlay,split) {
    prop(pair,'--overlay',overlay);
    pair.style.setProperty('--split-x',(split*100).toFixed(2)+'%');
    pair.toggleAttribute('data-seam', overlay>.995 && split>.005 && split<.995);
    desk.toggleAttribute('data-compare',overlay>.995);
    const a=Number(range.value);
    range.style.setProperty('--split-x',a+'%');
    range.setAttribute('aria-valuetext',overlay>.995?'跑道 '+a+'%，桥下 '+(100-a)+'%':'并排展示，拖动即可叠合对比');
  }
  function compare(){
    show(1,Number(range.value)/100);
  }
  function separate(){
    range.value='50';
    show(0,0);
  }
  const pause=timeline(pair,t=>{
    const split=1-smooth(unit(t/.683));
    const blend=1-smooth(unit((t-.65)/.35));
    range.value=String(Math.round(blend>.995?split*100:50));
    show(blend,split);
  },{start:.125,end:.52,controls:[bar],reset:manual=>{if(!manual)separate()}});
  range.addEventListener('input',compare);
  range.addEventListener('click',compare);
  reset.addEventListener('click',separate);
  pair.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible')){ pause?.(); separate(); }
  });
  separate();
})();