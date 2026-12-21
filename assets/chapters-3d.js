window.createCoffeeModel = function createCoffeeModel(el) {
  const near = el.querySelector('.pc-near .pc-carton');
  const sleeve = el.querySelector('.pc-far');
  const far = sleeve.querySelector('.pc-carton');
  const shadow = el.querySelector('.pc-contact');
  const clamp = n => Math.max(0,Math.min(1,n));
  function place(node,dx,dy,roll,pitch,yaw,size) {
    node.style.transform = 'translate('+dx.toFixed(3)+'%,'+dy.toFixed(3)+'%) perspective(var(--pc-focal,1250px)) rotateZ('+roll.toFixed(2)+'deg) rotateX('+pitch.toFixed(2)+'deg) rotateY('+yaw.toFixed(2)+'deg) scale3d('+size.toFixed(4)+','+size.toFixed(4)+','+size.toFixed(4)+')';
  }
  // Coordinates are in multiples of the front width. Each panel rotates about its seam.
  const part=cls=>near.querySelector('.pc-'+cls);
  const faces=Object.fromEntries(['front','back','right','left','lid','foot'].map(k=>[k,part(k)]));
  const liner=document.createElement('div');
  liner.className='pc-wall pc-inner';
  near.append(liner);
  let expanded=false;
  function hinges(f){
    if(!f){
      if(expanded){
        for(const wall of Object.values(faces))wall.style.removeProperty('transform');
        near.classList.remove('unfolding');expanded=false;
      }
      return 0;
    }
    near.classList.add('unfolding');expanded=true;
    const width=near.clientWidth;
    const a=(1-f)*Math.PI/2,c=Math.cos(a),s=Math.sin(a),d=.42;
    const lid=Math.max(0,1-f*1.45)*Math.PI/2;
    const z=d/2*(1-f);
    const panel=(node,x,y,b,angle,axis='Y')=>{
      node.style.transform='translate3d('+(x*width).toFixed(2)+'px,'+(y*width).toFixed(2)+'px,'+(b*width).toFixed(2)+'px) rotate'+axis+'('+angle.toFixed(6)+'rad)';
    };
    panel(faces.front,0,0,z,0);
    for(const n of [-1,1]){
      panel(n===1?faces.right:faces.left,n*(.5+d/2*c),0,z-d/2*s,n*a);
      panel(n===1?faces.lid:faces.foot,0,-n*(650/974+d/2*Math.cos(lid)),z-d/2*Math.sin(lid),n*lid,'X');
    }
    const x=.5+d*c+Math.cos(2*a)/2,b=z-d*s-Math.sin(2*a)/2;
    panel(faces.back,x,0,b,2*a);
    panel(liner,x,0,b-.0001,2*a+Math.PI);
    return Math.max(0,Math.cos(2*a))*.5;
  }
  return function pose(t=0,x=0,y=0,f=0) {
    const group=clamp(1-2*t),rear=clamp(2*t-1),turn=Math.sin(Math.PI*rear);
    const lean=Math.max(Math.abs(x),Math.abs(y));
    const center=hinges(f);
    const rise=Math.sin(Math.PI*f);
    const size=.835-.125*group-.048*lean-.045*turn-.288*f-.072*rise;
    place(near,-50-23*group-center*100*size,-50+2*group,-6*group-1.8*rise,
      -16*group+y*10-6*turn-11*rise,
      -30*group+(34-12*f)*x-180*rear-25*rise,size);
    near.style.setProperty('--hotspot',(68-30*x-30*turn-27*f).toFixed(1)+'%');
    const companion=clamp((group-.22)/.78);
    sleeve.style.opacity=companion.toFixed(3);
    if(companion>0)place(far,-15+16*(1-companion),-55,8+6*(1-companion),-14+7*y,
      149+28*x,.62-.036*lean-.09*(1-companion));
    shadow.style.transform='scaleX('+(0.7+.3*group+.38*f).toFixed(3)+')';
  };
};
window.createHouseModel = function createHouseModel(el) {
  const {PI,sin,cos}=Math;
  const pieces=el.querySelector('[data-gift-parts]');
  const parts=Object.fromEntries([...pieces.children].map(p=>[p.dataset.piece,p]));
  const foil=el.querySelector('[data-gift-foil]');
  const shadow=el.querySelector('[data-gift-shadow]');
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k);
  const vertical=[0,1,0];
  const origin=[0,0,0];
  const front=[1,0,0];
  const wall=[[0,0],[336,0],[336,164],[0,164]];
  const gable=[[0,0],[72,-54],[144,0],[144,164],[0,164]];
  const roof=[[0,0],[0,-90],[336,-90],[336,0]];
  const base=[[0,0],[336,0],[324,144],[12,144]];
  return (t,x=0,y=0)=>{
    foil.setAttribute('gradientTransform','translate('+(x*.14+y*.05).toFixed(4)+' 0)');
    const fold=ease(t/.65)*PI*.5;
    const swing=ease((t-.09)/.56)*PI*.5;
    const tilt=ease((t-.62)/.38)*Math.atan2(72,54);
    const lid=ease((t-.4)/.35)*PI*.5;
    const yaw=(.53+x*.55)*ease(t/.78)+(.05+x*.23)*(1-t);
    const pitch=(.33-y*.16)*ease(t/.74)+(.1-y*.18)*(1-t);
    const project=([a,b,c])=>{
      const z=c*cos(yaw)-a*sin(yaw);
      return [a*cos(yaw)+c*sin(yaw),b*cos(pitch)-z*sin(pitch),b*sin(pitch)+z*cos(pitch)];
    };
    const layers=[];
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    function face(key,p,u,v,outline,priority=0) {
      const o=project(p),i=project(u),j=project(v);
      const matrix=[i[0],i[1],j[0],j[1],o[0],o[1]];
      let z=0;
      for (const [a,b] of outline) {
        const r=add(add(o,i,a),j,b);
        left=Math.min(left,r[0]);right=Math.max(right,r[0]);
        top=Math.min(top,r[1]);bottom=Math.max(bottom,r[1]);
        z+=r[2];
      }
      const node=parts[key];
      const reverse=matrix[0]*matrix[3]-matrix[1]*matrix[2]<0;
      node.setAttribute('transform','matrix('+matrix.map(n=>n.toFixed(5)).join(' ')+')');
      if(node.children[1]) node.children[1].setAttribute('opacity',reverse?'1':'0');
      layers.push({node,z:z/outline.length+priority});
    }
    const side=[cos(fold),0,sin(fold)];
    const back=[cos(fold+swing),0,sin(fold+swing)];
    const corner=add([336,0,0],side,144);
    face('west',add(origin,[-cos(fold),0,sin(fold)],144),[cos(fold),0,-sin(fold)],vertical,gable);
    face('east',[336,0,0],side,vertical,gable);
    face('rear',corner,back,vertical,wall);
    face('ridge',corner,back,[sin(fold+swing)*sin(tilt),cos(tilt),-cos(fold+swing)*sin(tilt)],roof);
    face('floor',[0,164,0],front,[0,cos(lid),sin(lid)],base,10);
    face('roof',origin,front,[0,cos(tilt),-sin(tilt)],roof);
    face('front',origin,front,vertical,wall);
    const a=.92*ease((t-.59)/.4);
    for(let n=0;n<2;n++){
      const edge=[13+210*n,45,0];
      const fall=[0,cos(a),-sin(a)];
      const toe=add(edge,fall,29);
      face('cover'+n,edge,front,fall,[[0,0],[100,29]],-350);
      face('fringe'+n,toe,front,vertical,[[0,0],[100,9]],-359);
    }
    layers.sort((a,b)=>b.z-a.z);
    for(let k=0;k<layers.length;k++){
      if(pieces.children[k]!==layers[k].node) pieces.insertBefore(layers[k].node,pieces.children[k]);
    }
    const scale=Math.min(608/(right-left),377/(bottom-top));
    const ox=335-(left+right)*scale/2,oy=205-(top+bottom)*scale/2;
    pieces.setAttribute('transform','translate('+ox+' '+oy+')scale('+scale+')');
    shadow.setAttribute('transform','translate(335 '+(oy+bottom*scale-24)+')scale('+(scale*(right-left)*.64)+' 43)');
  };
};
;(() => {
  const section = document.querySelector('#mu-inspect');
  if (!section) return;
  const stage = section.querySelector('.mu-theater');
  const hint = section.querySelector('.mu-hint');
  const controls = section.querySelector('.mu-tools');
  const preview = stage.querySelector('.mu-preview');
  // Reserve final dimensions before loading the viewer, even on a long reverse jump.
  section.classList.add('mu-loading');
  const note = section.querySelector('.mu-note');
  const origin = location.protocol === 'file:' || location.origin === 'null' ? '*' : location.origin;
  const copy = {
    yuzu: note.textContent,
    tea:'白茶保留清晨的半轮太阳。淡青瓶身配深色油墨，品牌名和香型上下分开。',
    wood:'乌木以深蓝衬浅字。月牙与夜间水面呼应。'
  };
  let frame, visible = true, timer;
  function post(kind, value) {
    frame?.contentWindow?.postMessage({component:'mu-control',kind,value},origin);
  }
  function mark(attribute, key) {
    for (const button of controls.querySelectorAll('button['+attribute+']'))
      button.setAttribute('aria-pressed',String(button.getAttribute(attribute)===key));
  }
  let printCoverage=1;
  stage.addEventListener('folio-ink',({detail})=>{
    if(!Number.isFinite(detail)||detail<0||detail>1||detail===printCoverage)return;
    printCoverage=detail;post('ink',detail);
  });
  let scrollAngle=null;
  const lockTurn=window.readingMotion?.follow(stage,p=>{
    // Turn through the front under the light, then reveal the bottle's side.
    scrollAngle=Math.round((32-115*p)*10)/10;
    if(!controls.hidden){post('stream',scrollAngle);mark('data-yaw','');}
  },()=>{scrollAngle=null},[controls]);
  function fallback() {
    clearTimeout(timer);
    frame?.remove();
    frame = null;
    window.studioRelay?.bottle(null);
    section.classList.remove('mu-loading');
    window.folioLight?.(stage,0,0,0);
    preview.hidden = false; controls.hidden = true;
    section.dataset.scent = 'yuzu'; note.textContent = copy.yuzu;
    hint.textContent = '当前展示青柚泵瓶的三个静态角度。';
  }
  window.addEventListener('message', e => {
    if (!frame||e.source!==frame.contentWindow || (origin!=='*'&&e.origin!==origin) || e.data?.component!=='mu-preview') return;
    const m = e.data;
    if (m.kind==='fallback') return fallback();
    if (m.kind==='label'){
      const pin=m.pin;
      if(m.variant===section.dataset.scent && typeof m.face==='boolean' &&
        Array.isArray(pin)&&pin.length===3&&pin.every(n=>Number.isFinite(n)&&n>=0&&n<=1)&&pin[2]>0&&pin[2]<.6)
        window.studioRelay?.bottle({pin,face:m.face,variant:m.variant});
      return;
    }
    if (m.kind==='light') {
      if([m.x,m.y,m.w].every(v=>Number.isFinite(v)&&Math.abs(v)<=1)&&m.w>=0)
        window.folioLight?.(stage,m.x,m.y,m.w);
      return;
    }
    if (m.kind==='turn'){
      if(m.deg===null)lockTurn?.();
      mark('data-yaw',String(m.deg));
    }
    if (m.kind!=='show' || !Object.hasOwn(copy,m.value)) return;
    clearTimeout(timer);
    post('ink',printCoverage);
    preview.hidden = true; controls.hidden = false;
    section.classList.remove('mu-loading');
    section.dataset.scent = m.value;
    note.textContent = copy[m.value];
    hint.textContent = '左右拖动瓶身，检查贴标位置和泵嘴朝向。';
    mark('data-scent',m.value); mark('data-yaw','22');
    if(scrollAngle!==null){
      post('stream',scrollAngle);
      mark('data-yaw','');
    }
    post('visible',visible);
  });
  controls.addEventListener('click', e=>{
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.scent) post('variant',button.dataset.scent);
    else post('pose',Number(button.dataset.yaw));
  });
  function launch(){
    frame = document.createElement('iframe');
    frame.title = '可转动的沐间三维泵瓶';
    frame.src = './assets/mu-models.html?embed=1';
    frame.tabIndex=-1;
    timer=setTimeout(fallback,20000);
    stage.append(frame);
  }
  if ('IntersectionObserver' in window) {
    let launched = false;
    const followAnchor = () => {
      if (!launched && location.hash==='#mu-inspect') {
        launched=true;
        launch();
      }
    };
    followAnchor();
    window.addEventListener('hashchange',followAnchor);
    // Have the real bottle ready before the otter leaves the introduction.
    if(!navigator.connection?.saveData&&!window.folioPreference?.matches){
      const preload=new IntersectionObserver(entries=>{
        if(!entries.at(-1).isIntersecting)return;
        preload.disconnect();
        if(!launched){launched=true;launch()}
      },{rootMargin:'460px 0px'});
      preload.observe(section);
    }
    new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;
      if (!launched&&visible) {launched=true;launch();}
      post('visible',visible);
    }).observe(section);
  } else launch();
})();
/* Three studies share one clock. No background loop after a transition settles. */
;(()=>{
  'use strict';
  const section=document.querySelector('[data-scene]');
  if(!section)return;
  const art=section.querySelector('.scene-art');
  const key=section.dataset.scene;
  const entries=[...section.querySelectorAll('[data-phase-index]')];
  const notes=[...section.querySelectorAll('[data-scene-note]')];
  const play=section.querySelector('.scene-play');
  const prefers=window.folioPreference || matchMedia('(prefers-reduced-motion: reduce)');
  const home=Number(art.dataset.start);
  const scope=section.querySelector('.scene-demo');
  const ring=art.querySelector('.scene-orbit i');
  const clamp=v=>Math.min(1,Math.max(-1,v));
  function layers(el){
    const rack=el.querySelector('.plates-depth'),wave=el.querySelector('.layer-wave'),type=el.querySelector('.layer-type'),final=el.querySelector('.layer-final');
    const product=el.querySelector('.layer-product');
    return (t,x,y)=>{
      const a=Math.min(1,t*2),b=Math.max(0,t*2-1),spread=a-b;
      const tiltX= -9*spread-11*y,tiltY=24*spread+26*x;
      rack.style.transform='translate(-50%,-50%) rotateX('+tiltX+'deg) rotateY('+tiltY+'deg) rotateZ('+(-6*spread)+'deg)';
      // Layer spacing is relative to the stage. Reducing the depth at grazing angles prevents edge clipping.
      const z=14.7*spread*(1-.35*Math.abs(x));
      const offset=spread*49;
      for(const [node,dir] of [[wave,-1],[type,1]]){
        node.style.transform='translate3d('+(dir*offset)+'%,'+(dir*5*spread)+'%,'+(dir*z)+'cqw)';
      }
      type.style.opacity=product.style.opacity=String(Math.min(1,a*1.35));
      const alpha=final.hidden?0:clamp((b-.65)/.35);
      final.style.opacity=String(Math.max(0,alpha));
      final.style.transform=rack.style.transform;
      rack.style.opacity=alpha>=1?'0':'1';
    };
  }
  const constructors={layers,coffee:window.createCoffeeModel,house:window.createHouseModel};
  const paint=constructors[key]?.(art.querySelector('.'+key+'-model'));
  if(typeof paint!=='function')return;
  let raf=0,visible=true,entered=false,gesture=null,sequence=0,failed=false;
  const pose={t:home/2,x:0,y:0,f:0};
  let tween=null;
  // One model, two views: preserve the user's drag/keyboard pose under the small look offset.
  let lookX=0,lookY=0;
  function present(){
    if(!failed)paint(pose.t,clamp(pose.x+lookX),clamp(pose.y+lookY),pose.f);
  }
  window.folioPointer?.(art,(x,y,w)=>{
    lookX=.148*x;lookY=.19*y;
    window.folioLight?.(art,x,y,w);
    if(visible&&!document.hidden)present();
  },()=>visible&&!failed&&!gesture&&!sequence);
  function render(){
    present();
    art.setAttribute('aria-valuenow',String(Math.round(pose.x*100)));
    art.setAttribute('aria-valuetext','水平视角 '+Math.round(100*pose.x)+'%');
    ring.style.transform='rotate('+(pose.t*90+pose.x*24+pose.f*66)+'deg)';
  }
  function paintFrame(now){
    raf=0;
    if(!tween||!visible||failed||document.hidden)return;
    const p=Math.min(1,Math.max(0,(now-tween.start)/tween.ms)),e=p*p*(3-2*p);
    for(const k of ['t','x','y','f'])pose[k]=tween.before[k]+(tween.end[k]-tween.before[k])*e;
    render();
    if(p<1)raf=requestAnimationFrame(paintFrame);else tween=null;
  }
  function go(t,x,y,ms,f=pose.f){
    cancelAnimationFrame(raf);raf=0;
    if(prefers.matches||ms===0||!visible||document.hidden){tween=null;Object.assign(pose,{t,x,y,f});render();return}
    tween={before:{...pose},end:{t,x,y,f},ms,start:performance.now()};
    raf=requestAnimationFrame(paintFrame);
  }
  const rail=section.querySelector('.scene-select');
  function placeMarker(btn){
    rail.style.setProperty('--mx',btn.offsetLeft+'px');
    rail.style.setProperty('--my',btn.offsetTop+'px');
    rail.style.setProperty('--mw',btn.offsetWidth+'px');
    rail.style.setProperty('--mh',btn.offsetHeight+'px');
  }
  function indicate(i){
    if(rail.offsetWidth)placeMarker(entries[i]);
    entries.forEach((e,n)=>e.setAttribute('aria-pressed',String(n===i)));
    notes.forEach((e,n)=>e.hidden=n!==i);
    scope.dataset.step=i;
  }
  let correction=null;
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  function phase(p){
    const tilt=Math.sin(Math.PI*p);
    if(key==='layers')return {t:1-.5*p,f:0,x:-.16+.36*p,y:.14*tilt};
    if(key==='house')return {t:1-p,f:0,x:-.35*tilt,y:-.36*tilt};
    return {t:.5*smooth(p/.38),f:smooth((p-.31)/.69),x:-.12*tilt,y:-.32*tilt};
  }
  function scrub({p,takeover,from,jump}){
    if(failed || gesture || prefers.matches)return;
    entered=true;
    if(sequence)stop();
    if(raf)cancelAnimationFrame(raf);
    tween=null;raf=0;
    if(takeover){
      const base=phase(from);
      correction={from,delta:Object.fromEntries(Object.keys(base).map(k=>[k,pose[k]-base[k]]))};
    }
    const next=phase(p);
    if(correction){
      const d=p-correction.from;
      const span=Math.max(.001,Math.min(.32,d<0?correction.from:1-correction.from));
      const amount=jump?0:1-smooth(Math.abs(d)/span);
      for(const k of Object.keys(next))next[k]+=amount*correction.delta[k];
      if(amount<=0||jump)correction=null;
    }
    Object.assign(pose,next);
    const stage=key==='coffee'&&pose.f>.26 ? 3 : Math.round(2*pose.t);
    if(String(stage)!==scope.dataset.step)indicate(stage);
    render();
  }
  const scroll=window.readingMotion?.bind(section,scrub);
  function interrupt(){
    scroll?.manual();correction=null;
    if(raf)cancelAnimationFrame(raf);
    raf=0;tween=null;
  }
  function choose(i){
    interrupt();
    entered=true;
    indicate(i);
    go(i===3?.5:i/2,0,0,i===3||pose.f>.2?980:Math.abs(pose.t-i/2)>.68?930:690,i===3?1:0);
  }
  function stop(){
    clearTimeout(sequence);sequence=0;section.removeAttribute('data-playing');
    play.setAttribute('aria-label','播放分步演示');play.title='播放分步演示';
    play.querySelector('path').setAttribute('d','M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z');
  }
  function settle(){
    if(!tween)return;
    cancelAnimationFrame(raf);raf=0;
    Object.assign(pose,tween.end);tween=null;render();
  }
  play.addEventListener('click',()=>{
    if(sequence){stop();settle();return}
    const steps=key==='coffee'?[0,1,2,3,0]:[0,1,2];
    if(Number(scope.dataset.step)===steps[0])steps.shift();
    section.setAttribute('data-playing','');play.title='停止演示';play.setAttribute('aria-label',play.title);
    play.querySelector('path').setAttribute('d','M6 6h12v12H6z');
    function advance(){
      if(steps.length){choose(steps.shift());sequence=setTimeout(advance,prefers.matches?1600:1950)}
      else stop();
    }
    advance();
  });
  entries.forEach((button,i)=>{
    button.addEventListener('click',()=>{stop();choose(i)});
    button.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();
      const n=event.key==='Home'?0:event.key==='End'?entries.length-1:(i+(event.key==='ArrowRight'?1:entries.length-1))%entries.length;
      entries[n].focus({preventScroll:true});entries[n].click();
    });
  });
  art.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','Escape'].includes(e.key))return;
    e.preventDefault();entered=true;stop();interrupt();
    const x={ArrowLeft:pose.x-.2,ArrowRight:pose.x+.2,Home:-1,End:1,Escape:0}[e.key]??pose.x;
    const y={ArrowUp:pose.y-.25,ArrowDown:pose.y+.25,Escape:0}[e.key]??pose.y;
    go(pose.t,clamp(x),clamp(y),165);
  });
  let finger;
  window.folioTouch?.(art,{
    allow:()=>!failed,
    start:()=>{
      entered=true;stop();interrupt();scroll?.suspend(true);
      finger={...pose};
    },
    move:({dx,dy,width,height})=>{
      pose.x=clamp(finger.x+dx/(width*.44));
      pose.y=clamp(finger.y+dy/(height*.85));
      if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(visible)render()});
    },
    end:()=>{finger=null;scroll?.suspend(false)}
  });
  art.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||!e.isPrimary||e.button!==0||failed)return;
    entered=true;stop();interrupt();
    const box=art.getBoundingClientRect();
    scroll?.suspend(true);
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,start:{...pose},dx:box.width*.36,dy:box.height*.48};
    art.setPointerCapture(e.pointerId);
  });
  art.addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    pose.x=clamp(gesture.start.x+(e.clientX-gesture.x)/gesture.dx);
    pose.y=clamp(gesture.start.y+(e.clientY-gesture.y)/gesture.dy);
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(visible)render()});
  });
  for(const name of ['lostpointercapture','pointerup','pointercancel'])art.addEventListener(name,e=>{
    if(gesture?.id===e.pointerId){gesture=null;scroll?.suspend(false)}
  });
  art.addEventListener('dblclick',()=>{stop();interrupt();go(pose.t,0,0,340)});
  function enter(){
    if(scroll?.enabled||entered||failed||!visible||document.hidden)return;
    entered=true;
    if(prefers.matches)return;
    Object.assign(pose,{t:key==='house'?.48:key==='layers'?.92:0,x:-.34,y:.12});
    go(home/2,0,0,1050);
  }
  function active(){
    if(!visible||document.hidden){stop();settle();gesture=null;scroll?.suspend(false)}
    else {present();enter()}
  }
  function fallback(){
    if(failed)return;
    stop();settle();failed=true;scroll?.dispose();
    art.classList.add('unavailable');
    if(key==='layers') {
      const final=art.querySelector('.layer-final');
      if(final.hidden){
        final.alt='同一款耳机的中性编辑校样';final.src='./assets/audio-2.webp';final.hidden=false;
      }
      final.style.removeProperty('opacity');final.style.removeProperty('transform');
    }
    art.setAttribute('role','img');
    for(const a of ['tabindex','aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext','aria-description'])art.removeAttribute(a);
    section.querySelector('.scene-bar').hidden=true;
    section.querySelector('.drag-note').hidden=true;
    section.querySelector('.scene-foot p').textContent='立体素材暂时无法加载，可继续查看下方项目。';
    if(key==='coffee') {
      const fallback=new Image();fallback.src='./assets/coffee-pair-640.webp';fallback.alt='成盒校样';
      fallback.style.cssText='width:100%;height:100%;object-fit:contain';art.querySelector('.scene-object').replaceChildren(fallback);
    }
  }
  art.setAttribute('role','slider');art.tabIndex=0;
  art.setAttribute('aria-valuemin','-100');art.setAttribute('aria-valuemax','100');
  art.setAttribute('aria-description','水平拖动或按左右键旋转，上下键调整俯仰，Esc 复位。');
  if(scroll?.enabled&&key==='layers')pose.t=1;
  indicate(Math.round(pose.t*2));render();
  section.querySelector('.scene-bar').hidden=false;section.querySelector('.drag-note').hidden=false;
  if('ResizeObserver' in window){
    placeMarker(entries[home]);rail.classList.add('marked');
    const observer=new ResizeObserver(()=>placeMarker(entries[Number(scope.dataset.step)]));
    [rail,...entries].forEach(element=>observer.observe(element));
  }
  prefers.addEventListener?.('change',()=>{stop();settle()});
  document.addEventListener('visibilitychange',active);
  window.addEventListener('pagehide',()=>{stop();settle()});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;active()}).observe(art);
  else enter();
  for(const img of art.querySelectorAll('img')){
    if(key==='layers' && img.matches('.layer-final')){
      // Keep the layered composition available when only the final image fails.
      const recover=()=>{
        if(failed){
          img.alt='同一款耳机的中性编辑校样';img.src='./assets/audio-2.webp';
        }else{
          img.hidden=true;
          notes[2].textContent='成稿未载入，展示三层叠合示意';
          render();
        }
      };
      if(img.complete&&!img.naturalWidth)recover();
      else img.addEventListener('error',recover,{once:true});
      continue;
    }
    if(img.complete&&!img.naturalWidth)fallback();
    else img.addEventListener('error',fallback,{once:true});
  }
})();
