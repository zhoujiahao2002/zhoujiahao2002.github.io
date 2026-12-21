// Tiny drawings. Their only clock is the progress of the associated work.
(() => {
  'use strict';
  const ns = 'http://www.w3.org/2000/svg';
  const color = 'var(--folio-accent,currentColor)';
  const round = x => Math.round(x * 100) / 100;
  const point = (x,y) => round(x)+' '+round(y);
  const smooth = x => (x = Math.max(0,Math.min(1,x)), x*x*(3-2*x));
  function element(tag,attrs,parent){
    const el = document.createElementNS(ns, tag);
    for (const name in attrs) el.setAttribute(name,attrs[name]);
    if(parent) parent.append(el);
    return el;
  }
  window.folioMark = key => {
    const mark = element('svg',{
      viewBox:'0 0 78 50',width:78,height:50,'aria-hidden':'true',focusable:'false',
      fill:'none',stroke:'currentColor','stroke-linejoin':'round','stroke-linecap':'round','stroke-width':1.55
    });
    const group = (attrs={},root=mark)=>element('g',attrs,root);
    const path = (d,attrs={},root=mark)=>element('path',{d,...attrs},root);
    const circle = (cx,cy,r,attrs={},root=mark)=>element('circle',{cx,cy,r,...attrs},root);
    const move = (el,x,y,a=0)=>el.setAttribute('transform','translate('+point(x,y)+') rotate('+round(a)+')');
    const draw = (el,t)=>el.setAttribute('stroke-dashoffset',round(1-t));
    const ink = {stroke:color,fill:color,'fill-opacity':.12};
    const dot = {fill:color,stroke:'none'};
    const pale = {opacity:.37,'stroke-width':1.25};
    const fine = {stroke:color,'stroke-width':1.2};
    const trace = {stroke:color,pathLength:1,'stroke-dasharray':1};
    let paint;
    if (key==='revision'||key==='shoe'||key==='film'){
      // Split proof: trim marks remain anchored while the second plate is exposed.
      const film=key==='film';
      path(film?'M9 5H69V45H9ZM10 12H68M10 38H68':'M8 15V6H17M61 6H70V15M70 35V44H61M17 44H8V35');
      if(film)path('M14 8.5H65M14 41.5H65',{'stroke-dasharray':'2 6',...pale});
      else path('M14 12H64V38H14Z',pale);
      if(key==='revision'){
        path('M20 18H34M20 22H28M20 31H28M41 17H54L56 33H39ZM44 20C44 14 51 14 51 20',pale);
        circle(47.5,26.5,2.7,ink);
      }else{
        circle(48,19,3.2,ink);
        path('M15 34L28 21L39 31L55 25L64 34',pale);
      }
      const reveal=path(key==='revision'?'M20 18H30M20 23H34M20 31H28':'M15 34L28 21L39 31L55 25L64 34',{...trace,'stroke-width':2.1});
      const scan=group({stroke:color});
      path('M0 9V41',{},scan);
      circle(0,9,2.2,dot,scan);circle(0,41,2.2,dot,scan);
      paint=t=>{move(scan,14+50*t,0);draw(reveal,key==='revision'?Math.min(1,t*2):t)};
    } else if (key==='exports'||key==='cards'){
      // Leaves turn around the same stack. Each is cut to a different aspect ratio.
      const count=key==='cards'?3:4;
      const leaves=Array.from({length:count},(_,i)=>{
        const leaf=group();
        const [x,y]=count===3?[14,10]:[[8,8],[7,14],[10,6],[8,10]][i];
        path('M'+point(-x,-y)+'h'+2*x+'v'+2*y+'h-'+2*x+'Z',i===1?ink:{},leaf);
        path('M'+point(3-x,1-y)+'v3h4',i===1?fine:pale,leaf);
        circle(x-4,y-4,1.6,dot,leaf);
        return leaf;
      });
      paint=t=>leaves.forEach((el,i)=>{
        const side=i-(count-1)*.5;
        const angle=side*(5+9*t);
        move(el,39+side*(7+(count===4?11:12)*t),25+side*side*2-i*(1-t),angle);
      });
    } else if (key==='audio'||key==='screen'){
      // Project the two covers about their vertical hinges.
      const sound=key==='audio';
      path('M27 10H51V40H27Z',ink);
      if(sound)path('M31 26V23A8 8 0 0 1 47 23V26M31 25h4v7h-4zM43 25h4v7h-4z');
      else path('M31 35V24A8 8 0 0 1 47 24V35ZM39 16V35M32 25H46');
      const wings=[-1,1].map(dir=>{
        const wing=group();
        path('M0 10H18V40H0Z',{},wing);
        path(sound?'M5 23V27M9 17V33M13 21V29':'M4 15H14V35H4ZM9 20V30M6 25H12',fine,wing);
        return t=>{
          const a=(1-t)*1.23, w=dir*Math.cos(a),h=.26*Math.sin(a);
          wing.setAttribute('transform','matrix('+point(w,h)+' 0 1 '+(39+dir*12)+' 0)');
        };
      });
      paint=t=>wings.forEach(run=>run(t));
    } else if (key==='type'||key==='preflight'||key==='handoff'){
      // Pen tip travels on the actual cubic. The two opposing handles are left visible.
      path('M12 37L23 3M66 13L52 47',pale);
      for(const [x,y] of [[23,3],[52,47]])circle(x,y,2,dot);
      const curve='M12 37C23 3 52 47 66 13';
      path(curve,{...pale,'stroke-dasharray':'2 3'});
      const line=path(curve,{...trace,'stroke-width':2.3});
      path('M9 34H15V40H9ZM63 10H69V16H63Z',ink);
      const nib=group();
      if(key==='preflight'){
        circle(0,0,8,{...ink,'stroke-width':2},nib);
        path('M5 6L10 11',{'stroke-width':3},nib);
      }else{
        path('M0 0L2 -12L10 -16L15 -11L11 -3ZM0 0L6 -6M6 -14L13 -7',{},nib);
        circle(6,-6,1.8,dot,nib);
      }
      paint=t=>{
        const v=.085+.83*t,u=1-v;
        move(nib,12*u*u*u+69*u*u*v+156*u*v*v+66*v*v*v,37*u*u*u+9*u*u*v+141*u*v*v+13*v*v*v);
        draw(line,v);
      };
    } else if (key==='proposal'){
      // Separate two foil studies, then trace the production outlines.
      const proofs=[-1,1].map(side=>{
        const plate=group();
        path('M-15 -17H15V17H-15Z',{fill:'white'},plate);
        const bloom=group({stroke:color},plate);
        const petals=Array.from({length:8},(_,i)=>path(
          side<0?'M0 -2Q-5 -8 0 -12Q5 -8 0 -2Z':'M0 -2L-1.5 -7L0 -12L1.5 -7Z',
          {...trace,'stroke-width':1.15,transform:'rotate('+45*i+')'},bloom));
        circle(0,0,2.3,dot,bloom);
        return t=>{
          const spread=smooth(t*1.65);
          move(plate,39+side*(7+11*spread),25,side*(1-spread)*8);
          petals.forEach((petal,i)=>draw(petal,.42+.58*smooth(2*t-i*.09-.23)));
        };
      });
      paint=t=>proofs.forEach(run=>run(t));
    } else if (key==='basket'){
      // Assemble matching leaf panels around the centre letter.
      path('M8 15Q39 8 70 15L65 40Q39 46 13 40ZM8 15Q39 22 70 15');
      path('M21 15Q39 -8 57 15',fine);
      const leaves=[-1,1].map(side=>{
        const sprig=group();
        path('M0 7Q-1 -1 -8 -2Q-8 5 0 7ZM0 7Q0 -2 6 -3Q7 4 0 7ZM0 0Q-5 -6 0 -9Q5 -6 0 0Z',ink,sprig);
        return t=>move(sprig,39+side*(26-11*smooth(t*1.5)),31,side*15*smooth(t));
      });
      const seal=group();
      circle(0,0,8.5,fine,seal);
      const letter=path('M3 -4H-2V4M-2 0H2',trace,seal);
      paint=t=>{
        leaves.forEach(run=>run(t));
        const place=smooth((t-.25)/.75);
        move(seal,39,23+8*place);
        seal.setAttribute('opacity',round(.3+.7*place));
        draw(letter,place);
      };
    } else if (key==='drawer'){
      // Oblique, nested paper tray.
      path('M9 16L24 6H62L47 16ZM9 16V32L47 33V16M47 33L62 23V6',pale);
      const tray=group();
      path('M11 18L24 9H56L43 18ZM43 18V29L56 20V9M11 18V29H43',ink,tray);
      path('M22 18Q27 25 32 18',{},tray);
      const die=group({stroke:color});
      path('M0 -7Q1 -1 7 0Q1 1 0 7Q-1 1 -7 0Q-1 -1 0 -7Z',ink,die);
      paint=t=>{
        move(tray,-6*t,12*t);
        move(die,64-6*t,34-5*t,90*t);
      };
    } else if (key==='atlas'){
      // Three streets in perspective, with one clock tower at their vanishing point.
      path('M8 41H70M28 45L37 36H41L50 45M9 28L30 34M69 28L48 34',pale);
      const town=path('M8 39V24L14 19L20 24V39M20 28L25 23L30 28V38M48 38V27L54 22L60 27V39M60 39V20L65 15L70 20V39',trace);
      const tower=group();
      path('M32 36V17H46V36M30 17L39 7L48 17ZM39 7V4M33 29H45M37 36V34A2 2 0 0 1 41 34V36',{},tower);
      circle(39,23,3,ink,tower);
      paint=t=>{move(tower,0,5*(1-t));draw(town,.13+.87*t)};
    } else if (key==='bottle'||key==='labels'){
      const bottles=[-1,1,0].map(side=>{
        const bottle=group(side?{opacity:.68}:{});
        path('M-7 16V-6Q-7 -11 -3 -11V-14H3V-11Q7 -11 7 -6V16Q7 18 5 18H-5Q-7 18 -7 16ZM0 -14V-18H-5M0 -18H6L8 -16',{},bottle);
        path('M-7 -3H7V10H-7Z',side?pale:ink,bottle);
        circle(0,3.5,2.7,side?fine:dot,bottle);
        return t=>move(bottle,39+side*(11+t*10),24+(side?2:0),side*(1-t)*8);
      });
      paint=t=>bottles.forEach(run=>run(t));
    } else {
      // Package: an isometric top is hinged to its front panel, not cross-faded.
      path('M19 16L34 9L59 14L44 21ZM19 16V37L44 42L59 35V14M44 21V42');
      path('M23 21L40 24V37L23 34Z',ink);
      path('M51 21V31',fine);
      const lid=path('',ink);
      paint=t=>{
        const a=1.94*smooth(t);
        const x=15*Math.cos(a),y=-7*Math.cos(a)-13*Math.sin(a);
        lid.setAttribute('d','M19 16L'+point(19+x,16+y)+'l25 5L44 21Z');
      };
    }
    let last=-1;
    mark.update=t=>{
      const u=Math.max(0,Math.min(1,Number(t)||0));
      if(u!==last){last=u;paint(u)}
    };
    mark.update(0);
    return mark;
  };
})();