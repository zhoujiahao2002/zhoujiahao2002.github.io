// A single scroll story for the original sculpt, the ink and the printed mark.
// Positions are in CSS pixels. The page and all its controls retain native input.
(()=>{
  'use strict';
  if(!window.readingMotion||!window.folioDirector)return;
  const pref=window.folioPreference;
  const fittings=[],nav=document.querySelector('.scene-contents');
  const ns='http://www.w3.org/2000/svg';
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const q=v=>+v.toFixed(3);
  const ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
  const bell=(a,b,v)=>Math.sin(Math.PI*ease(a,b,v));
  const rect=n=>n?.getBoundingClientRect();
  const hasSize=r=>!!r&&r.width>1&&r.height>1;
  const style=(n,k,v)=>n.style.setProperty(k,String(v));
  const attr=(el,values)=>{for(const k in values)el.setAttribute(k,values[k]);return el};
  function svg(root,tag,attrs){
    const el=attr(document.createElementNS(ns,tag),attrs);
    root.append(el);return el;
  }
  function point(r,u=.5,v=.5,size=1){
    return {x:r.left+r.width*u,y:r.top+r.height*v,w:r.width*size};
  }
  function contain(el){
    const r=rect(el);
    if(!hasSize(r))return;
    const ratio=el.naturalWidth/el.naturalHeight||+el.width/+el.height;
    if(!ratio||getComputedStyle(el).objectFit!=='contain')return r;
    const width=Math.min(r.width,r.height*ratio),height=width/ratio;
    return {width,height,left:r.left+(r.width-width)/2,top:r.top+(r.height-height)/2};
  }
  let mark=null;
  function bottle(msg){
    mark=msg;
    if(fittings.some(row=>row.key==='mu'&&row.active))window.readingMotion.schedule();
  }

  // Each destination is measured in the artwork's own space, not the page grid.
  // This also covers tapping through to a different print or a different box.
  function poster(track){
    const img=track.querySelector('[data-wing="0"] .audio-wing img')||
      track.querySelector('.exhibit:nth-child(2) .audio-wing img');
    const crop=rect(img);
    if(!hasSize(crop))return;
    const grey=img.src.includes('audio-2'),blue=img.src.includes('audio-1');
    const pos=point(crop,grey?.551:.5,grey?.589:blue?.34:.309);
    pos.w=crop.height*(grey?.467:.475)/(.75*.81);
    pos.img=img;pos.crop=crop;
    return pos;
  }
  function foil(track){
    const jewel=track.querySelector('.cover-jewel'),r=rect(jewel);
    if(hasSize(r)){
      const p=point(r);
      p.w=rect(track.querySelector('.jewel-illustration')).width*.63;
      return p;
    }
    const work=track.querySelector('.craft-art,.gate-sheet');
    const art=rect(work);
    if(!hasSize(art))return;
    const mode=track.querySelector('.craft-figure')?.dataset.mode;
    const first=rect(track.querySelector('.concepts>g>rect'));
    if(mode==='pair'&&hasSize(first))return point(first,.5,.5,.75);
    const coin=rect(track.querySelector('.basket-center circle'));
    if(mode!=='panel'&&hasSize(coin))return point(coin,.5,.5,1.19);
    if(work.classList.contains('gate-sheet'))return point(art,.5,.235,.377);
    return point(art,.5,.5,.43);
  }
  function coffee(track){
    const leaf=track.querySelector('.pc-proof-leaf:last-child');
    const pin=leaf?.querySelector('.ink-cup');
    const r=rect(pin);
    if(hasSize(r)&&getComputedStyle(leaf.parentElement).opacity>.5&&
       Math.abs(parseFloat(track.querySelector('.face-deck').style.getPropertyValue('--pc-turn')||0))<.55)
      return point(r,.5,.5,1.8);
    for(const name of ['front','back','pair']){
      const sheet=track.querySelector('.faces [data-side="'+name+'"] img');
      const image=contain(sheet);
      if(!hasSize(image))continue;
      if(name==='front')return point(image,.842,.38,.28);
      if(name==='back')return point(image,.889,.269,.19);
      return point(image,.268,.18,.057);
    }
  }
  function mascot(track){
    const stage=track.querySelector('.mu-theater');
    const box=rect(stage.querySelector('iframe'));
    const section=stage.closest('#mu-inspect');
    if(hasSize(box)&&stage.querySelector('.mu-preview')?.hidden){
      const valid=mark?.variant===section.dataset.scent;
      const [u,v,h]=valid?mark.pin:[.531,.69,.11];
      // The character recedes behind the bottle when its back faces the camera.
      const p=point(box,u,v);
      p.w=box.height*h/(.75*.849);
      p.face=!valid||mark.face;
      return p;
    }
    const sheet=contain(stage.querySelector('.mu-preview'));
    if(hasSize(sheet))return point(sheet,.206,.618,.061);
    const space=rect(stage);
    if(hasSize(space))return point(space,.525,.673,.124);
  }
  const targets={
    audio:['audio',poster,'滚动入画'],
    paper:['drawer,proposal,basket,screen',foil,'滚动合拢'],
    cafe:['faces',coffee,'滚动看盒面'],
    mu:['bottle',mascot,'滚动贴标']
  };
  function findTrack(row){
    for(const t of row.tracks)if(t.getClientRects().length&&t.offsetHeight)return t;
  }
  const lines={
    audio:['#145adf','#78ceff','#f0fdff'],
    paper:['#af7330','#e6b466','#fff1bc'],
    cafe:['#aa4519','#ff9951','#fff3b4'],
    mu:['#4c823c','#a2c772','#f2ffa4']
  };
  // The route is a short calligraphic trail. A second drawing registers the
  // final contact: wave fronts, gilt rosette, pixel steam or ripples in water.
  function drawInk(row){
    const {key,stage}=row,[low,mid,high]=lines[key];
    const root=svg(stage,'svg',{class:'relay-ink','aria-hidden':'true',focusable:'false'});
    const defs=svg(root,'defs',{}),name='relay-'+key+'-';
    const fade=svg(defs,'radialGradient',{id:name+'glow'});
    for(const [offset,opacity] of [[0,.42],[.48,.17],[1,0]])
      svg(fade,'stop',{offset,'stop-color':high,'stop-opacity':opacity});
    const grad=svg(defs,'linearGradient',{id:name+'thread',gradientUnits:'userSpaceOnUse'});
    for(const [offset,color,opacity] of [[0,low,0],[.26,low,.61],[.64,mid,1],[1,high,.89]])
      svg(grad,'stop',{offset,'stop-color':color,'stop-opacity':opacity});
    const scan=key==='audio'?svg(root,'path',{fill:'none',stroke:'url(#'+name+'shine)','stroke-linecap':'round','stroke-width':1.7}):null;
    if(scan){
      const beam=svg(defs,'linearGradient',{id:name+'shine',gradientUnits:'objectBoundingBox'});
      for(const [offset,color,opacity] of [[0,mid,0],[.3,mid,1],[.5,high,1],[.73,mid,1],[1,mid,0]])
        svg(beam,'stop',{offset,'stop-color':color,'stop-opacity':opacity});
    }
    const wash=svg(root,'ellipse',{fill:'url(#'+name+'glow)'});
    const ribbons=svg(root,'g',{class:'relay-path',stroke:'url(#'+name+'thread)'});
    const count={audio:9,paper:5,cafe:2,mu:3}[key];
    const paths=Array.from({length:count},(_,i)=>svg(ribbons,'path',{
      'stroke-width':i===(count>>1)?1.8:.93,
      opacity:q(1-Math.abs(i-(count-1)*.5)/count),
      'stroke-dasharray':key==='paper'&&(i===0||i===4)?'3 5':'none'
    }));
    // Keep the fine strokes off the actual captions and controls. The physical
    // object follows its own route, so type stays crisp while the ink passes.
    const pageClip=svg(defs,'clipPath',{id:name+'reading',clipPathUnits:'userSpaceOnUse'});
    const margin=svg(pageClip,'path',{'clip-rule':'evenodd'});
    const clip='url(#'+name+'reading)';
    ribbons.setAttribute('clip-path',clip);
    const scatter=svg(root,'g',{'clip-path':clip});
    const bits=Array.from({length:key==='audio'?13:key==='mu'?6:9},(_,i)=>{
      const g=svg(scatter,'g',{fill:i%3===1?high:i%3===0?mid:low});
      if(key==='cafe'){
        svg(g,'path',{d:i%3===1?'M-1.4 -4H1.4V-1.4H4V1.4H1.4V4H-1.4V1.4H-4V-1.4H-1.4Z':'M-3 -3h6v6h-6z'});
      }else if(key==='audio'){
        svg(g,'rect',{x:-1,y:-2,width:2,height:4,rx:1});
      }else if(key==='mu'&&i%3!==1){
        svg(g,'path',{d:'M-12 4Q-7 -10 12 -5Q9 10 -12 4Z'});
        svg(g,'path',{d:'M-10 4Q-1 -1 9 -4',fill:'none',stroke:'#f4f9d6','stroke-width':.9});
      }else if(key==='mu'){
        svg(g,'circle',{r:4,fill:'none',stroke:mid,'stroke-width':1.5});
      }else svg(g,'path',{d:'M-7 0Q0 -1 0 -8Q0 -1 7 0Q0 1 0 8Q0 1 -7 0Z'});
      return g;
    });
    const landing=svg(root,'g',{class:'relay-path',stroke:high,'stroke-width':1.5});
    const rings=[];
    const draw=(d,attrs={})=>svg(landing,'path',{d,pathLength:1,'stroke-dasharray':1,'vector-effect':'non-scaling-stroke',...attrs});
    if(key==='audio'){
      for(const side of [-1,1])for(let i=0;i<3;i++){
        const x=51+i*7,y=18+i*5;
        rings.push(draw('M'+x+' '+(y+7)+' Q'+(x+9+i)+' 7 '+x+' '+(7-y),{transform:'scale('+side+' 1)',stroke:i===0?high:mid}));
      }
    }else if(key==='paper'){
      for(let j=0;j<3;j++)rings.push(draw('M-67 0a67 34 0 1 1 134 0a67 34 0 1 1 -134 0',{transform:'scale(1 .53) rotate('+(j*22-18)+')',stroke:j===1?high:mid}));
      rings.push(draw('M0 -20Q2 -2 20 0Q2 2 0 20Q-2 2 -20 0Q-2 -2 0 -20Z',{fill:high,stroke:mid}));
    }else if(key==='cafe'){
      for(let i=0;i<3;i++)rings.push(draw('M0 -13 C15 -28 -15 -31 1 -50',{transform:'translate('+((i-1)*10)+' '+(i===1?-9:0)+')',stroke:i===1?high:mid}));
      rings.push(draw('M-19 -8H16Q16 11 0 11Q-17 11 -19 -8M16 -5Q31 -7 19 4L13 6M-23 15H23'));
    }else{
      for(let j=0;j<3;j++)rings.push(draw('M-56 0a56 13 0 1 1 112 0a56 13 0 1 1 -112 0',{transform:'translate(0 24) scale('+(1+j*.36)+')',stroke:j===1?mid:high}));
    }
    const origin={audio:.32,paper:-.17,cafe:-.15,mu:.24}[key];
    const sign=key==='mu'?-1:1;
    return (p,at,goal,start,box,narrow)=>{
      const {x,y,w}=at;
      if(scan){
        const y0=q(at.cut);
        attr(scan,{d:'M'+q(x-w*.408)+' '+y0+'l'+q(w*.816)+' .01',opacity:q(bell(.795,.945,p))});
      }
      const frame=(a,b,c,d)=>'M'+q(a)+' '+q(b)+'H'+q(c)+'V'+q(d)+'H'+q(a)+'Z';
      let path=frame(0,0,box.width,box.height);
      for(const bounds of goal.quiet){
        if(!hasSize(bounds)||bounds.top>=box.height||bounds.bottom<0)continue;
        path+=frame(bounds.left-2,Math.max(0,bounds.top-1),bounds.right+2,Math.min(box.height,bounds.bottom+1));
      }
      margin.setAttribute('d',path);
      const life=ease(.045,.26,p)*(1-ease(.62,.829,p));
      const contact=ease(.661,.918,p);
      const echo=contact*(1-ease(.891,1,p));
      const radius=clamp(goal.w*(key==='audio'?.64:key==='paper'?.29:.94),32,narrow?101:148);
      const lens=mix(Math.max(w*.54,32),radius,contact);
      attr(wash,{cx:q(x),cy:q(y),rx:q(lens),ry:q(lens*.88),opacity:q(.58*life+echo)});
      // A short wake, following the moving start and measured paper instead of
      // drawing a fixed diagonal across the reader's text.
      const length=Math.min(narrow?275:540,box.width*.48+120);
      const tail=ease(.487,.837,p);
      const ax=mix(start.x+origin*length,x,tail);
      const ay=mix(Math.max(box.safe-16,start.y-at.distance*.94-22),y,tail);
      const span=Math.max(1,Math.hypot(x-ax,y-ay));
      const dx=(y-ay)/span,dy=(ax-x)/span;
      const pointAlong=(u,bump=0)=>{
        const curve=Math.sin(Math.PI*u)*(Math.sin(Math.PI*2*u)*.082*length*sign+bump);
        return [q(mix(ax,x,u)+dx*curve),q(mix(ay,y,u)+dy*curve)];
      };
      attr(grad,{x1:q(ax),y1:q(ay),x2:q(x),y2:q(y)});
      attr(ribbons,{opacity:q(life*.92)});
      const band=clamp(span*.166,12,narrow?32:58);
      if(life>.002)paths.forEach((path,i)=>{
        const a=(i-(count-1)*.5)/count;
        let d='M'+q(ax)+' '+q(ay);
        if(key==='cafe'){
          const steps=clamp(Math.round(length/28),6,15);
          for(let n=1;n<=steps;n++){
            const [px,py]=pointAlong(n/steps,a*46);
            d+='H'+px+'V'+py;
          }
        }else{
          const [cx,cy]=pointAlong(.35,a*band*2);
          const [bx,by]=pointAlong(.7,-a*band*1.5);
          const bend=key==='audio'?Math.sin(p*6+i*.34)*18:0;
          d+='C'+cx+' '+q(cy+band*(a*1.75-.72)+bend)+' '+bx+' '+q(by+band*(1-a*2.45))+' '+q(x)+' '+q(y);
        }
        path.setAttribute('d',d);
      });
      scatter.setAttribute('opacity',q(life));
      if(life>.002)bits.forEach((bit,i)=>{
        const u=.03+.9*(i+2.5*p)/(bits.length+2.5);
        const [cx,cy]=pointAlong(u,Math.sin(i*4.3+.53)*band*(key==='audio'?.9:1.5));
        const k=key==='audio'?.75:(.72+.44*Math.cos(4*p+i*2.1))*(narrow?.81:1.08);
        const up=key==='audio'?1+4*Math.abs(Math.sin(i*.76+9*p)):k;
        const angle=key==='cafe'?0:key==='audio'?13:key==='mu'?i*87+96*p:i*11+54*p;
        attr(bit,{transform:'translate('+cx+' '+cy+') rotate('+q(angle)+') scale('+q(k)+' '+q(up)+')',opacity:q(.46+.5*Math.sin(u*2.96))});
      });
      const keep=goal.face===false?0:1;
      const scale=radius/68*(.62+.5*ease(.663,.994,p));
      attr(landing,{transform:'translate('+q(goal.x)+' '+q(goal.y)+') scale('+q(scale)+')',opacity:q(echo*keep)});
      if(echo>.003)rings.forEach((ring,i)=>ring.setAttribute('stroke-dashoffset',q(1-ease(.665+.024*(i%3),.894+.024*(i%3),p))));
    };
  }

  function clearPrint(row){
    if(!row.print)return;
    row.print.classList.remove('relay-print');
    row.print.style.removeProperty('--expose');
    row.print.style.removeProperty('--sweep');
    row.print=null;
  }
  function restore(row){
    const {piece,head}=row;
    clearPrint(row);
    if(!row.active)return;
    row.active=false;row.coverage=1;
    head.classList.remove('in-relay');
    head.style.removeProperty('--ink-home');
    head.style.removeProperty('--ink-fade');
    if(row.bottle)row.bottle.dispatchEvent(new CustomEvent('folio-ink',{detail:1}));
    for(const track of row.tracks){
      track.removeAttribute('data-arriving');track.removeAttribute('data-covering');track.style.removeProperty('--caption-ink');track.style.removeProperty('--gold');
    }
    head.removeAttribute('data-transfer');
    for(const prop of ['width','height','transform','opacity','--bank','--tilt','--seam'])piece.style.removeProperty(prop);
    row.pose(0);
  }
  function poseAt(key,p,source,goal,travel,dockGap,box){
    const {safe,height,width}=box;
    const narrow=width<=672;
    const start=point(source);
    start.y+=travel;
    const t=ease(.07,.825,p),hop=bell(.025,.816,p);
    const arc=key==='audio'?-.067:key==='paper'?.112:key==='cafe'?.044:-.122;
    let x=mix(start.x,goal.x,t)+hop*arc*Math.min(width,945);
    // Approach an anticipated contact point until the sticky stop is reached.
    // The last few centimetres always use the live, projected coordinate.
    const aim=goal.y-Math.max(0,dockGap)*(1-ease(.44,.805,p));
    const first=start.y-travel*(1-ease(0,.31,p));
    const drop=key==='audio'?42:key==='cafe'?24:key==='paper'?17:-53;
    const amp=Math.min(1,(height-safe)/715);
    let y=mix(first,aim,t)+amp*hop*drop;
    const mid=key==='paper'?.58:key==='audio'?.937:key==='cafe'?.75:.775;
    const out=ease(.012,.496,p),settle=ease(.315,.838,p);
    let w=mix(source.width*mix(1,mid,out),goal.w,settle);
    if(key==='paper'&&goal.crossing){
      // Hold a slim silhouette in the whitespace beside the tab labels.
      // Use their actual vertical edges when the grid switches between 2 and 4.
      const {left,top,width:wide,height:tall}=goal.crossing;
      const stacked=tall>104;
      const enter=ease(-w*.45,0,y-top),leave=ease(0,w*.39,y-top-tall);
      const pass=enter*(1-leave);
      // Do not cover the production status as the fan crosses the case title.
      if(stacked&&goal.heading){
        const distance=Math.abs(y-(goal.heading.top+goal.heading.height*.5));
        x=mix(x,width*.52,1-ease(12,64,distance));
      }
      const lane=stacked?left+wide*.903:left+wide*.712;
      x=mix(x,lane,pass);
      w=mix(w,Math.min(w,stacked?wide*.295:wide*.131),pass);
    }
    if(key==='cafe'&&!narrow&&goal.actions){
      // The split desktop spread has a toolbar above the proof. Pass left of
      // its first label even on a phone turned sideways.
      const r=goal.actions;
      const space=Math.max(r.top-y,y-r.bottom);
      const weight=(1-ease(.255*w,.6*w,space))*(1-ease(.62,.795,p));
      x=mix(x,Math.min(x,r.left-w*.42-9),weight);
    }
    if(key==='audio'&&narrow&&!goal.img?.src.includes('audio-2')){
      const limit=goal.y+.258*goal.w-w*.321;
      y=mix(y,Math.min(y,limit),ease(.33,.56,p)*(1-ease(.746,.82,p)));
    }
    if(key==='mu'){
      const bounce=bell(.712,.837,p);
      y+=amp*5*bounce;
      w*=1-.073*bounce;
      if(goal.face===false)w*=1-.67*settle;
    }
    const pad=Math.max(8,w*.34);
    x=clamp(x,pad,width-pad);
    y=mix(clamp(y,safe+Math.min(w*.324,(height-safe)*.35),height-Math.min(.33*w,height*.28)),y,
      Math.max(1-ease(0,.25,p),ease(.684,.83,p)));
    const ox={audio:-.004,paper:-.026,cafe:-.011,mu:-.018}[key];
    const oy={audio:.023,paper:.018,cafe:.017,mu:-.007}[key];
    return {x:x+w*ox*settle,y:y+w*.75*oy*settle,w,start,narrow,distance:travel};
  }
  function render(row,p,travel,source,goal,gap,box,track){
    const {key,head,piece}=row;
    const at=poseAt(key,p,source,goal,travel,gap,box);
    if(!row.active){
      row.active=true;
      head.classList.add('in-relay');
      head.classList.remove('relay-past');
    }
    const opacity=goal.face===false?1-ease(.58,.79,p):goal.img?1-ease(.92,.95,p):1-ease(.805,.941,p);
    if(row.print!==goal.img){
      clearPrint(row);
      row.print=goal.img;
      if(row.print)row.print.classList.add('relay-print');
    }
    if(row.print){
      // Complementary masks meet along one screen-space scan. The upper
      // half is the original print, the lower half is still a 3D object.
      const sweep=ease(.795,.945,p),f=mix(-.08,1.08,sweep);
      at.cut=at.y+at.w*.75*(f-.5);
      style(piece,'--seam',q(f*100)+'%');
      style(row.print,'--sweep',q(100*(at.cut-goal.crop.top)/goal.crop.height)+'%');
      style(row.print,'--expose',q(1-ease(.008,.159,p)*(1-ease(.913,.946,p))));
    }
    if(key==='paper'){
      track.toggleAttribute('data-arriving',true);
      style(track,'--gold',q(1-.82*ease(.13,.53,p)*(1-ease(.779,.93,p))));
    }
    if(row.bottle){
      const amount=q(1-ease(.008,.163,p)*(1-ease(.808,.935,p)));
      if(row.coverage!==amount){
        row.bottle.dispatchEvent(new CustomEvent('folio-ink',{detail:amount}));
        row.coverage=amount;
      }
    }
    if(goal.rail){
      const r=goal.rail;
      const clearance=Math.max(r.top-at.y,at.y-r.bottom);
      const threshold=at.w*(key==='paper'?.145:.26);
      const read=ease(threshold-14,threshold+20,clearance);
      track.toggleAttribute('data-arriving',true);
      track.toggleAttribute('data-covering',read<.2);
      style(track,'--caption-ink',q(read));
    }
    style(head,'--ink-home',q(.73*(1-ease(.455,.904,p))));
    style(head,'--ink-fade',q(1-ease(.008,.152,p)));
    attr(head,{'data-transfer':q(p)});
    style(piece,'width',source.width+'px');
    style(piece,'height',source.height+'px');
    style(piece,'transform','translate3d('+q(at.x-source.width/2)+'px,'+q(at.y-source.height/2)+'px,0) scale('+q(at.w/source.width)+')');
    style(piece,'opacity',q(opacity));
    style(piece,'--bank',q(bell(0,.85,p)*(key==='audio'?46:-25))+'deg');
    style(piece,'--tilt',q(key==='paper'?72*ease(.06,.8,p):-9*bell(.04,.815,p))+'deg');
    row.ink(p,at,goal,at.start,box,at.narrow);
    row.pose(p);
  }

  // Return a stable interval in document space. No extra scroll spacer, cloned
  // product, wheel listener or continuously running animation is required.
  function interval(row,box){
    const {height,safe}=box,head=rect(row.head);
    if(!hasSize(head)||head.top>height+2||head.bottom<-height-490)return;
    const track=findTrack(row);
    if(!track)return;
    const source=rect(row.plane);
    if(!hasSize(source))return;
    const travel=Math.min(safe-head.top,safe+.60*(height-safe)-source.top-.5*source.height);
    const r=rect(track),length=parseFloat(track.style.getPropertyValue('--hold'))||0;
    const pinned=length>0&&track.classList.contains('is-pinned');
    const dock=pinned?parseFloat(track.style.getPropertyValue('--dock')):0;
    let gap=r.top-dock;
    const lead=pinned?clamp(535-gap-travel,length*.155,Math.min(215,length*.237)):0;
    let goal;
    if(!pinned){
      goal=row.target(track);
      if(!goal)return;
      gap=goal.y-safe-.50*(height-safe);
    }
    const distance=Math.max(1,travel+gap+lead);
    return {track,source,travel,goal,gap,distance,p:clamp(travel/distance)};
  }
  function measure(now,height,top){
    const safe=Math.max(top,rect(nav)?.bottom||0);
    const box={safe,height,width:document.documentElement.clientWidth};
    const writes=[];
    for(const row of fittings){
      const span=interval(row,box);
      if(row.home!=null&&Math.abs(scrollY-row.home)>28)row.home=null;
      const p=row.home!=null?0:(span?.p??0);
      if(row.managed&&(p<=0||p>=1)){
        row.managed=null;
      }
      const endpoint=p===0||p===1;
      const close=span&&span.travel>=-65&&span.travel<=span.distance+65;
      if(!span||row.home!=null||row.managed||(endpoint&&(!row.active||!close||row.last===p||Math.abs(p-row.last)>.48))){
        row.last=close?p:null;row.time=0;
        const past=!!span&&p>0;
        if(row.active||row.head.classList.contains('relay-past')!==past)writes.push(()=>{
          restore(row);row.head.classList.toggle('relay-past',past);
        });
        continue;
      }
      const goal=span.goal||row.target(span.track);
      if(!goal||![goal.x,goal.y,goal.w].every(Number.isFinite)||goal.w<=0){
        if(row.active)writes.push(()=>restore(row));
        continue;
      }
      goal.quiet=[];
      if(row.tabs){
        goal.crossing=rect(row.tabs);
        goal.heading=rect(span.track.closest('article')?.querySelector('header'));
        // Only the type, not the whitespace at the end of an entry.
        for(const text of row.tabLabels)goal.quiet.push(rect(text));
        goal.quiet.push(goal.heading);
      }
      if(row.tools){goal.quiet.push(rect(row.tools));goal.actions=rect(row.tools.lastElementChild)}
      if(span.track.classList.contains('rail-first')){
        goal.rail=rect(span.track.querySelector('.folio-rail'));
        goal.quiet.push(goal.rail);
      }
      const dt=now-row.time>155?17:clamp(now-row.time,1,84);
      let value=p;
      if(row.last!==null&&Math.abs(p-row.last)<.44){
        value=mix(row.last,p,1-Math.exp(-dt/43));
        if(Math.abs(value-p)<.0007){value=p;if(endpoint)window.readingMotion.schedule()}
        else window.readingMotion.schedule();
      }
      row.time=now;row.last=value;
      writes.push(()=>render(row,value,span.travel,span.source,goal,span.gap,box,span.track));
    }
    if(writes.length)return ()=>writes.forEach(f=>f());
  }
  function connect(head,pose){
    const key=head.dataset.study,config=targets[key];
    if(!config)return;
    const tracks=config[0].split(',').map(name=>document.querySelector('[data-folio="'+name+'"]')).filter(Boolean);
    if(!tracks.length)return;
    const stage=head.querySelector('.studio-stage'),plane=stage.querySelector('.studio-plane');
    const piece=plane.querySelector('.studio-piece');
    if(!piece)return;
    if(key==='cafe'){
      const box=tracks[0].querySelector('.pc-proof-leaf:last-child');
      if(box){
        const pos=document.createElement('span');
        pos.className='ink-cup';
        pos.style.cssText='position:absolute;left:83.1%;width:11.8%;top:23.35%;height:7.6%;pointer-events:none';
        box.append(pos);
      }
    }
    const hint=document.createElement('span');
    hint.className='relay-hint';hint.setAttribute('aria-hidden','true');
    const sym=svg(hint,'svg',{viewBox:'0 0 18 18',fill:'none',focusable:'false'});
    svg(sym,'path',{d:'M9 1.5v13m-5-5 5 5 5-5',stroke:'currentColor','stroke-width':1.35,'stroke-linecap':'round','stroke-linejoin':'round'});
    hint.append(config[2]);
    stage.querySelector('.studio-legend').append(hint);
    const row={key,head,plane,piece,stage,pose,tracks,coverage:1,bottle:tracks[0].querySelector('.mu-theater'),tabs:document.querySelector('.case-file-list'),target:config[1],print:null,last:null,active:false};
    row.tabLabels=row.tabs?[...row.tabs.querySelectorAll('strong,small')]:[];
    row.tools=tracks[0].querySelector('.face-toolbar');
    row.ink=drawInk(row);
    const manual=()=>{
      if(!row.active)return;
      row.managed=true;window.readingMotion.schedule();
    };
    const adjust=()=>{
      if(!row.active)return;
      row.home=scrollY;window.readingMotion.schedule();
    };
    stage.addEventListener('keydown',e=>{if(e.key!=='Tab')adjust()});
    head.querySelector('.studio-reset')?.addEventListener('click',adjust);
    for(const track of tracks){
      for(const type of ['click','keydown','change'])track.addEventListener(type,manual,{capture:true,passive:true});
      track.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')manual()},{capture:true,passive:true});
    }
    const watch=()=>{
      row.home=null;restore(row);row.head.classList.remove('relay-past');
      row.time=0;row.last=null;row.managed=null;
      head.classList.toggle('relay-ready',!pref.matches);
      window.readingMotion.schedule();
    };
    fittings.push(row);
    pref.addEventListener('change',watch);
    window.addEventListener('pagehide',watch);
    watch();
    return adjust;
  }
  window.studioRelay={connect,measure,bottle};
})();