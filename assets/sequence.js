/* One native reading axis. The wheel, pinch and browser history remain the browser's. */
(() => {
  'use strict';
  const find = (root, sel) => root.querySelector(sel);
  const many = (root, sel) => Array.from(root.querySelectorAll(sel));
  const limit=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
  const ease=(a,b,v)=>{const f=limit((v-a)/(b-a));return f*f*(3-2*f)};
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width:800px)');
  const budget=!!navigator.connection?.saveData;
  const px=n=>Math.round(n)+'px';
  function set(node,property,value){
    const text=typeof value==='number'?String(+value.toFixed(4)):value;
    if(node.style.getPropertyValue(property)!==text) node.style.setProperty(property,text);
  }
  const press=(buttons,idx)=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)));
  let renderer;
  function loadRuntime(){
    if(!renderer)renderer=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='./assets/studio.js';
      script.onload=()=>window.studioMount?resolve(window.studioMount):reject();
      script.onerror=reject;document.head.append(script);
    });
    return renderer;
  }
  let frame=0,measureNeeded=true,prev=0;
  function schedule(){if(!frame&&!document.hidden)frame=requestAnimationFrame(render)}
  function layout(){measureNeeded=true;schedule()}
  const models=[];
  const tasks=[];
  function closeTo(el,callback){
    if(!window.IntersectionObserver){callback(true);return}
    const io=new IntersectionObserver(rows=>callback(rows[rows.length-1].isIntersecting),{rootMargin:'390px 0px'});
    io.observe(el);
  }
  // Use the gallery's actual bottle viewer. Match the mascot to the pin projected by the label.
  function bottle(host){
    const controls=find(host,'.fragrance');
    const switches=many(controls,'button');
    let viewer,ready=false,visible=false,pin,variant='yuzu',lastAngle,active=false;
    const post=(kind,value)=>viewer?.contentWindow?.postMessage({component:'mu-control',kind,value},location.origin);
    function load(){
      if(viewer||location.protocol==='file:')return;
      viewer=document.createElement('iframe');
      viewer.title='沐间泵瓶三维校样，可左右拖动';
      viewer.src='./assets/mu-models.html?embed=1';
      host.prepend(viewer);
    }
    window.addEventListener('message',e=>{
      if(!viewer||e.source!==viewer.contentWindow||e.origin!==location.origin||e.data?.component!=='mu-preview')return;
      const m=e.data;
      if(m.kind==='show'&&switches.some(b=>b.dataset.flavor===m.value)){
        ready=true;variant=m.value;controls.hidden=false;
        press(switches,switches.findIndex(b=>b.dataset.flavor===variant));
        host.classList.add('ready');post('visible',visible);post('pose','0');schedule();
      }
      if(m.kind==='label'&&m.variant===variant&&m.face&&Array.isArray(m.pin)&&m.pin.length===3&&m.pin.every(k=>Number.isFinite(k)&&k>=0&&k<=1)){
        pin=m.pin;schedule();
      }
      if(m.kind==='fallback'){host.classList.remove('ready');controls.hidden=true;ready=false}
    });
    switches.forEach(b=>b.onclick=()=>post('variant',b.dataset.flavor));
    return {
      load,
      update(near,p,phase){
        const next=near&&p>.12&&p<.87;
        if(next!==visible){visible=next;if(ready)post('visible',next)}
        if(active!==(phase===1)){
          active=phase===1;
          if(active){load();if(ready)post('pose','0')}
        }
        if(ready&&visible){
          const angle=p<.39?Math.round(24*(1-ease(.16,.39,p))):Math.round(-44*ease(.62,.84,p));
          if(angle!==lastAngle){post('stream',angle);lastAngle=angle}
        }
        return ready&&variant==='yuzu'&&pin?pin:[.52,.56,.12];
      }
    }
  }
  function createScene(shot){
    const key=shot.dataset.key, section=shot.closest('.kinetic'),leaf=find(section,'.leaf');
    const track=shot.parentElement,study=find(shot,'.study'),piece=find(study,'.sculpt');
    const buttons=many(shot,'.scrub button'),cue=find(shot,'.cue'),reset=find(shot,'.home-pose');
    const lines=JSON.parse(cue.dataset.lines);
    const headline=find(shot,'.shot-titles strong'),steps=JSON.parse(headline.dataset.steps);
    const mid=find(shot,'.middle'),pump=key==='mu'?bottle(mid):null;
    let view,starting=false,lost=false,near=false,drawn='',stage=-1,p=0,manual=null;
    let length=0,top=0,wrapper=section,width=0,short=false,drag=false;
    let ax=0,ay=0,start=0,rotation=0,goal=0;
    function fallback(){lost=true;study.classList.remove('live');view=null;schedule()}
    async function prepare(force=false){
      if(force||(!reduce.matches&&!budget))pump?.load();
      if(lost||starting||view||!near||(!force&&(budget||reduce.matches)))return;
      starting=true;
      try{
        if(!('DecompressionStream' in window)||!('WebGL2RenderingContext' in window))return fallback();
        const mount=key==='mu'?(await import('./matter61.js')).head61:await loadRuntime();
        if(!near||document.hidden)return;
        view=await mount(piece,key,fallback);drawn='';schedule();
      }catch{fallback()}finally{starting=false}
    }
    shot.classList.add('enhanced');
    const resetPose=()=>{goal=0;study.setAttribute('aria-valuenow','0');schedule()};
    const turn=n=>{
      goal=limit(n,-1,1);
      study.setAttribute('aria-valuenow',Math.round(goal*100));
      prepare(true);schedule();
    };
    reset.onclick=resetPose;
    window.folioPointer?.(study,(x,y)=>{ax=x;ay=y;schedule()},()=>!drag&&!study.inert);
    window.folioTouch?.(study,{mouse:true,light:false,allow:()=>!study.inert,
      start:()=>{drag=true;start=goal;study.classList.add('turning');prepare(true)},
      move:({dx,width})=>turn(start+dx/(Math.max(220,width)*.39)),
      end:({cancelled})=>{drag=false;study.classList.remove('turning');if(cancelled)turn(start);schedule()}
    });
    study.addEventListener('keydown',e=>{
      const k={ArrowLeft:goal-.125,ArrowRight:goal+.125,ArrowUp:goal+.125,ArrowDown:goal-.125,Home:-1,End:1,Enter:0,Escape:0,' ':0};
      if(!Object.hasOwn(k,e.key)||e.metaKey||e.ctrlKey||e.altKey)return;
      e.preventDefault();turn(k[e.key]);
    });
    function measure(){
      const mobile=narrow.matches,box=mobile?shot:leaf;
      const safe=find(document,'nav').offsetHeight;
      const h=box.offsetHeight,available=innerHeight-safe;
      wrapper=mobile?track:section;
      width=piece.clientWidth;
      short=available<shot.offsetHeight+4;
      length=short||reduce.matches||!CSS.supports('overflow:clip')?0:Math.round(limit(available*.96,420,900));
      top=Math.round(safe+(available-h)/2);
      set(section,'--room',px(length));set(section,'--stick',px(top));
      section.classList.toggle('pinned',length>0);
      if(length)manual=null;
      drawn='';
    }
    function select(i){
      prepare(true);
      if(length){
        manual=null;
        const target=scrollY+wrapper.getBoundingClientRect().top-top+length*[.05,.5,.96][i];
        window.scrollTo({top:target,behavior:'smooth'});
      }else{manual=i/2;schedule()}
    }
    buttons.forEach((btn,i)=>btn.onclick=()=>select(i));
    function present(next){
      if(next===stage)return;
      stage=next;press(buttons,stage);
      if((study.contains(document.activeElement)||document.activeElement===reset)&&stage!==0)buttons[stage].focus({preventScroll:true});
      if(mid?.contains(document.activeElement)&&stage!==1)buttons[stage].focus({preventScroll:true});
      study.inert=stage!==0;reset.hidden=stage!==0;
      if(mid)mid.inert=stage!==1;
      cue.textContent=lines[stage];
      headline.textContent=steps[stage];find(shot,'.shot-titles b').textContent='0'+(stage+1);
      if(!reduce.matches)cue.animate?.([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
    }
    function update(dt){
      if(!near)return;
      const t=length?limit((top-wrapper.getBoundingClientRect().top)/length):(manual??0);
      const step=reduce.matches?1:1-Math.exp(-dt/45);
      p+=step*(t-p);
      if(Math.abs(t-p)<.0009)p=t;else schedule();
      rotation+=(goal-rotation)*(drag||reduce.matches?1:1-Math.exp(-dt/67));
      if(Math.abs(rotation-goal)<.0009)rotation=goal;else schedule();
      const first=ease(.13,.425,p),second=ease(.575,.895,p);
      present(p<.305?0:p<.74?1:2);
      const dest=pump?.update(near,p,stage);
      const reveal=mid?second:first;
      set(shot,'--played',(100*(1+4*ease(.06,.94,p))/6).toFixed(2)+'%');
      set(shot,'--route',.24+.76*ease(0,.29,p));
      set(shot,'--arc',first);set(shot,'--middle',first*(1-second));
      set(shot,'--retire',1-ease(.25,.418,p));set(shot,'--arrive',reveal);
      set(shot,'--lift',1-reveal);set(shot,'--open',1-second);set(shot,'--fold',1-second);
      const travel=key==='mu'?.17:key==='audio'?.5:key==='paper'?.13:.24;
      set(shot,'--modelSize',1-first*(1-travel));
      set(shot,'--dx',((dest?(dest[0]-.5)*122:key==='paper'?-24:key==='cafe'?12:0)*first).toFixed(2)+'%');
      set(shot,'--dy',((dest?(dest[1]-.5)*100:key==='audio'?-7:key==='paper'?-17:6)*first).toFixed(2)+'%');
      if(first===1||!width)return;
      const pose=limit((key==='paper'?-0.62+1.4*ease(0,.217,p):-.26+.36*ease(0,.21,p))*(reduce.matches?0:1)+rotation,-1,1);
      set(piece,'--stillspin',((pose+.15*ax)*36).toFixed(2)+'deg');
      set(piece,'--stillroll',((ay*.04+first*.15)*35).toFixed(2)+'deg');
      if(!view)return;
      const args=[pose,reduce.matches?0:.25-first*.46,ax,ay,width,first*.91];
      const token=args.map(n=>n.toFixed(3)).join('/');
      if(token===drawn)return;
      try{view.draw(...args);drawn=token;study.classList.add('live')}
      catch{view.dispose();fallback()}
    }
    present(0);
    models.push({measure,update,prepare});
    closeTo(section,yes=>{near=yes;if(yes){prepare();schedule()}else{ax=ay=0;pump?.update(false,0,-1)}});
    if(window.ResizeObserver){
      const observer=new ResizeObserver(layout);observer.observe(leaf);observer.observe(shot);
    }
  }
  many(document,'.shot').forEach(createScene);

  // Progressive controls for the existing gallery. Preserve the user's selection.
  const fan=find(document,'.fan');
  const looks=many(fan,'[name=look]');
  many(document,'#sound .options button').forEach((btn,i)=>btn.addEventListener('click',()=>{
    looks[i].checked=true;fan.dispatchEvent(new Event('change'));
  }));
  const inspect=many(document,'.proof-angles button');
  const face=find(document,'.faces');
  function showFace(i){press(inspect,i);face.dataset.face=i}
  inspect.forEach((el,i)=>el.onclick=()=>showFace(i));
  face.style.touchAction='pan-y pinch-zoom';
  window.folioTouch?.(face,{mouse:true,light:false,end:({dx,cancelled})=>{if(!cancelled&&Math.abs(dx)>30)showFace(dx<0?2:1)}});
  const items=many(document,'.objects article');
  const screen=find(items[2],'img');
  const wings=document.createElement('div');wings.className='screen-wings';
  wings.setAttribute('role','img');wings.setAttribute('aria-label',screen.alt);
  for(let i=0;i<3;i++)wings.append(document.createElement('i'));
  screen.replaceWith(wings);
  items.forEach((item,i)=>{
    const key=find(item,'.fold-control'),name=key.textContent;
    const image=item.firstElementChild;
    let fixed=null,v=0,last=-1;
    key.onclick=()=>{fixed=v>.55?0:1;schedule()};
    tasks.push(dt=>{
      const r=image.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;
      const f=(innerHeight-r.top-r.height/2)/innerHeight;
      const target=fixed??(reduce.matches?0:ease(.08,.52,f)*(1-ease(.66,.98,f)));
      v+=(target-v)*(reduce.matches?1:1-Math.exp(-dt/70));
      if(Math.abs(target-v)<.002)v=target;else schedule();
      if(last===v)return;
      set(image,'--action',v);
      if((last>.55)!==(v>.55)||last<0){
        key.textContent=v>.55?['收回抽屉','合成图案','折起屏风'][i]:name;
        key.setAttribute('aria-pressed',String(v>.55));
      }
      last=v;
    });
  });
  // Reuse the calibration input without overriding manual edits.
  const dial=find(document,'.adjust input');
  let held=false;
  dial.addEventListener('input',e=>{if(e.isTrusted)held=true});
  dial.addEventListener('pointerdown',()=>held=true);
  tasks.push(()=>{
    if(held||document.activeElement===dial||reduce.matches)return;
    const rect=find(document,'.adjust svg').getBoundingClientRect();
    if(rect.top>innerHeight||rect.bottom<0)return;
    const x=Math.round(ease(.1,.52,1-(rect.top+rect.height/2)/innerHeight)*100);
    if(x!==dial.valueAsNumber){dial.value=x;dial.dispatchEvent(new Event('input'))}
  });
  const video=find(document,'video'),modal=find(document,'dialog');
  many(document,'.spot').forEach(b=>b.onclick=()=>{
    modal.dataset.spot=b.dataset.film;
    modal.setAttribute('aria-label',b.getAttribute('aria-label'));
    const variant=matchMedia('(orientation:portrait)').matches?'tall':'wide';
    video.src='./assets/spot-'+b.dataset.film+'-'+variant+'.mp4';
    modal.showModal();video.play().catch(()=>{});
  });
  function render(now){
    frame=0;
    const dt=prev?limit(now-prev,8,90):90;prev=now;
    if(measureNeeded){measureNeeded=false;models.forEach(m=>m.measure())}
    models.forEach(m=>m.update(dt));tasks.forEach(fn=>fn(dt));
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',layout,{passive:true});
  window.addEventListener('pageshow',layout);
  document.fonts?.ready.then(layout);
  reduce.addEventListener?.('change',()=>{models.forEach(m=>m.prepare());layout()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){models.forEach(m=>m.prepare());layout()}});
  layout();
})();
