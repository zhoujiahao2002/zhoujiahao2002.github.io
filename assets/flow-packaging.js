/* Packaging studies. The original SVGs and their controls stay usable without motion. */
(() => {
  'use strict';
  // A selection just above the fold can otherwise change entirely offscreen.
  // Keep the four switches in reach and leave an already visible drawing in place.
  const files=document.querySelector('#packaging .case-files');
  files?.addEventListener('click',event=>{
    const link=event.target.closest('.case-file-list a[aria-current]');
    if(!link||!event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const figure=files.querySelector('article:not([hidden]) .process-evidence figure');
    if(!figure)return;
    const r=figure.getBoundingClientRect();
    if(r.top+Math.min(r.height*.55,innerHeight*.35)>innerHeight){
      const motion=window.folioPreference||matchMedia('(prefers-reduced-motion:reduce)');
      files.querySelector('.case-file-list').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
    }
  });
  const story = window.readingMotion?.story;
  if (!story || !document.getElementById('packaging')) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = (name, attrs, parent) => {
    const e = document.createElementNS(ns, name);
    for (const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);
    parent.append(e);
    return e;
  };
  function segment(t,a,b) {
    const p = Math.min(1, Math.max(0,(t-a)/(b-a)));
    return p*p*(3-2*p);
  }
  function matrix(node,...n) {
    node.setAttribute('transform','matrix('+n.map(v=>+v.toFixed(4)).join(' ')+')');
  }
  function dieline() {
    const paper = document.querySelector('#house-phase-2 .fit-evidence');
    if (!paper) return;
    const desk = paper.closest('.process-view');
    const wire = paper.querySelector('.fit-whole .wire');
    const shape = paper.querySelector('#window-adjusted');
    const dial = desk.querySelector('#fit-slider');
    const out = desk.querySelector('.fit-dial output');
    const both = desk.querySelector('#register-both');
    if (!wire || !shape || !dial || !out || !both) return;
    const base = svg('g',{class:'die-planes',display:'none','aria-hidden':'true'},wire.parentNode);
    wire.before(base);
    // All four joins share the x coordinates of the original knife lines.
    const faces = [
      'M50 76H92V151H50Z',
      'M92 76L131 36L170 76V151L157 168H104L92 151Z',
      'M170 76H234V151H170Z',
      'M234 76L273 36L312 76V151L301 168H248L234 151Z',
      'M312 76H373V151H312Z'
    ];
    const panels = [];
    for (const i of [4,3,2,0,1]) {
      const group = panels[i] = svg('g',{},base);
      svg('path',{d:faces[i],class:'die-face'},group);
      svg('path',{d:faces[i],class:'die-shade'},group);
      if(i===1 || i===3) {
        const x = i===1 ? 92 : 234;
        svg('path',{class:'die-fold',d:'M'+x+' 76h78m-78 75h78'},group);
      }
      if(i) svg('path',{class:'die-fold',d:'M'+[0,92,170,234,312][i]+' 76v75'},group);
    }
    const seams = [50,92,170,234,312,373];
    function fold(k) {
      const angles = [-.96,0,.96,1.91,2.63].map(v=>v*k);
      const x=[92-42*Math.cos(angles[0]),92,170];
      const z=[-42*Math.sin(angles[0]),0,0];
      for(let i=2;i<5;i++){
        const w=seams[i+1]-seams[i];
        x.push(x[i]+w*Math.cos(angles[i]));
        z.push(z[i]+w*Math.sin(angles[i]));
      }
      const size=1+.09*k, up=size*Math.sin(.16*k), down=size*Math.cos(.16*k);
      const dx=211.5-size*(Math.min(...x)+Math.max(...x))/2;
      const dy=101*(1-down)+10*k;
      for(let i=0;i<5;i++){
        const a=size*Math.cos(angles[i]),b=-up*Math.sin(angles[i]);
        const tx=dx+size*x[i]-a*seams[i], ty=dy-up*z[i]-b*seams[i];
        matrix(panels[i],a,b,0,down,tx,ty);
        if(i===1) matrix(wire,a,b,0,down,tx,ty);
        panels[i].children[1].setAttribute('opacity',(.42*(1-Math.cos(angles[i]))).toFixed(3));
      }
    }
    // Keep path, inset and range in sync without dispatching synthetic input events.
    let last=-1,restore=null;
    function fit(value){
      if(value===last)return;
      last=value;
      const t=value/100, x=96+12*t;
      shape.setAttribute('d','M'+x+' '+(91+8*t)+'h'+(67-21*t)+'v'+(35+2*t)+'H'+x+'z');
      dial.value=String(value);
      out.textContent=value===0?'原排布':value===100?'校准后':'过渡 '+value+'%';
      dial.setAttribute('aria-valuetext',out.textContent);
    }
    function reset(manual=false){
      if(!restore)return;
      paper.removeAttribute('data-projecting');
      wire.removeAttribute('transform');
      if(!manual && both.checked && +dial.value===last && dial!==document.activeElement) fit(restore.value);
      if(restore.live===null)out.removeAttribute('aria-live');
      else out.setAttribute('aria-live',restore.live);
      last=-1;restore=null;
    }
    story(paper, t=>{
      if(!both.checked || desk.dataset.step!=='2' || desk.matches(':focus-within')){reset();return}
      if(!restore){
        restore={value:+dial.value,live:out.getAttribute('aria-live')};
        // The position is already announced when the user moves the range.
        out.setAttribute('aria-live','off');
        paper.setAttribute('data-projecting','');
      }
      fold(1-segment(t,0,.65));
      fit(Math.round(segment(t,.29,.95)*100));
    },{start:.06,end:.58,controls:[...desk.querySelectorAll('input,button,label')],reset});
  }

  function craft(selector,mode,build){
    const figure=document.querySelector(selector);
    const art=figure?.querySelector('.craft-art');
    if(!art)return;
    const list=figure.parentElement.querySelector('ol');
    const rig=build(art);
    let at=-1;
    function reset(){
      if(!figure.hasAttribute('data-printing'))return;
      figure.removeAttribute('data-printing');
      list?.removeAttribute('data-focus-step');
      at=-1;rig.reset();
    }
    story(art,t=>{
      if(figure.dataset.mode!==mode || figure.matches(':focus-within')){reset();return}
      if(!figure.hasAttribute('data-printing'))figure.setAttribute('data-printing','');
      rig.render(t);
      const beat=t<.23?0:t<.82?1:2;
      if(list && at!==beat){list.dataset.focusStep=String(beat);at=beat}
    },{start:.06,end:.62,controls:[...figure.querySelectorAll('button')],reset});
  }
  function concepts(art) {
    const cards=[...art.querySelectorAll('.concepts>g')].map((panel,i)=>{
      const ink=panel.querySelector('use');
      const line=svg('use',{href:ink.getAttribute('href'),class:'ink-key',display:'none'},panel);
      ink.before(line);
      const back=svg('rect',{class:'ink-back',display:'none',x:2,y:7,width:278,height:292,rx:6,fill:'#0b1e43'},panel);
      panel.prepend(back);
      return {panel,ink,line,back,scale:i ? .9 : .86,origin:panel.getAttribute('transform'),stamp:ink.getAttribute('transform')};
    });
    return {
      render(t){
        const lift=1-segment(t,0,.85);
        for(const [i,{panel,ink,line,back,scale}] of cards.entries()){
          const side=i?1:-1;
          const angle=side*(1-segment(t,.08*i,.73+.08*i))*1.15;
          const a=Math.cos(angle),b=-Math.sin(angle)*.092;
          const cx=310+side*(139*a+15-4*lift);
          matrix(panel,a,b,0,1,cx-139*a,20-139*b);
          const separation=1-segment(t,.31+i*.09,.94+i*.05);
          const y=146-20*separation;
          const x=139+side*20*separation;
          ink.setAttribute('transform','translate('+x+' '+y+') scale('+scale+')');
          line.setAttribute('transform','translate(139 146) scale('+scale+')');
          line.setAttribute('opacity',(.64*separation).toFixed(3));
          back.setAttribute('opacity',(.09+.22*lift).toFixed(3));
        }
      },
      reset(){
        for(const c of cards){c.panel.setAttribute('transform',c.origin); c.ink.setAttribute('transform',c.stamp)}
      }
    };
  }
  function basket(art) {
    const wings=[...art.querySelectorAll('.basket-pattern use')].map((node,i)=>{
      const origin=node.getAttribute('transform');
      return {node,origin,side:i?1:-1};
    });
    const plate=art.querySelector('.basket-center>g');
    const original=plate.getAttribute('transform');
    return {
      render(t){
        const loose=1-segment(t,.05,.7);
        for(const {node,side} of wings){
          // Pivot both side panels about their inner edges.
          const co=Math.cos(1.08*loose), si=Math.sin(1.08*loose);
          const a=-side*.96*co, b=.12*co+.19*si;
          const c=-side*.12*(1-loose),d=.94;
          matrix(node,a,b,c,d,310+side*(78.92+51*loose)-148*a,103.76-148*b-12*loose);
        }
        const rise=1-segment(t,.32,.96);
        const width=Math.cos(1.24*rise);
        matrix(plate,width,.115*Math.sin(1.24*rise),0,1,310,186-53*rise);
      },
      reset(){for(const w of wings)w.node.setAttribute('transform',w.origin);plate.setAttribute('transform',original)}
    };
  }
  dieline();
  craft('.proposal-stage','pair',concepts);
  craft('.basket-stage','whole',basket);
})();
