// Project two travelling packets into the spare width beside the headphone proofs.
// No independent loop: returning to an earlier scroll position restores its waveform.
(() => {
  'use strict';
  const ns='http://www.w3.org/2000/svg';
  const make=(tag,attrs,parent)=>{
    const n=document.createElementNS(ns,tag);
    for(const key in attrs)n.setAttribute(key,attrs[key]);
    if(parent)parent.append(n);
    return n;
  };
  const palette=['#3960ed','#4a87ff','#64bbff','#a0edff'];
  window.soundField=work=>{
    const plates=work.querySelector('.audio-plates');
    if(!plates)return ()=>{};
    const count=19, steps=16;
    const left=make('svg',{viewBox:'0 0 200 280',preserveAspectRatio:'none','aria-hidden':'true',focusable:'false',fill:'none'});
    left.style.cssText='position:absolute;inset:3% auto auto 0;height:78%;width:0;pointer-events:none;overflow:hidden;user-select:none;mask-image:linear-gradient(90deg,#000 0%,#000 70%,transparent 100%);background:radial-gradient(ellipse at 22% 51%,#207aff24,transparent 65%)';
    left.classList.add('sound-wing');
    const right=left.cloneNode(false);
    Object.assign(right.style,{left:'auto',right:'0',transform:'scale(-1,-1)'});
    work.prepend(left,right);
    const sides=[left,right].map(root=>Array.from({length:count},(_,i)=>{
      const level=i/(count-1);
      const accent=i===12||i===4;
      const group=make('g',{'class':'sound-layer',style:'--stratum:'+((level-.5)*2).toFixed(2)},root);
      const line=make('path',{stroke:palette[Math.floor(level*3.99)],'stroke-width':accent?1.5:.96,
        'vector-effect':'non-scaling-stroke',opacity:accent?.88:.19+.36*Math.sin(level*Math.PI)},group);
      const spark=accent?make('circle',{r:1.75,fill:'#b5ecff',opacity:.88},group):null;
      return {line,spark,depth:2*level-1};
    }));
    let progress=0,visible=false;
    function paint(){
      if(!visible)return;
      const time=progress*3.84;
      for(const [k,lines] of sides.entries()){
        const feel=time+k*.73;
        const crest=.62-.38*progress;
        for(const {line,spark,depth} of lines){
          const path=[];
          const phase=feel+depth*1.62;
          let x=0,y=0;
          for(let j=0;j<=steps;j++){
            const s=j/steps;
            const amplitude=21+55*Math.exp(-10*(s-crest)**2);
            const v=141+depth*(24+12*Math.cos(s*5+feel))+
              amplitude*Math.sin(s*7.6+phase)*(1-s*.65)+
              12*Math.cos(s*11.6-depth*2+feel);
            const u=200*s;
            if(j===0)path.push('M-7 '+v.toFixed(1));
            else path.push('Q'+x+' '+y.toFixed(1)+' '+((x+u)/2)+' '+((y+v)/2).toFixed(1));
            x=u;y=v;
            if(spark&&j===(depth<0?5:9)){
              spark.setAttribute('cx',u);spark.setAttribute('cy',v.toFixed(1));
            }
          }
          line.setAttribute('d',path.join('')+'L200 '+y.toFixed(1));
        }
      }
    }
    const size=()=>{
      const phone=work.classList.contains('compare-rack');
      const gutter=phone?work.clientWidth*.305:(work.clientWidth-plates.offsetWidth)/2;
      visible=gutter>24&&work.clientHeight>0;
      const width=visible?gutter+Math.min(12,gutter*.08):0;
      for(const [side,lines] of sides.entries()){
        const svg=side?right:left;
        svg.style.width=width+'px';
        for(const [i,entry] of lines.entries()){
          const hidden=width<100&&i%2===1;
          entry.line.style.display=hidden?'none':'';
        }
      }
      paint();
    };
    size();
    if(window.ResizeObserver){
      const ro=new ResizeObserver(size);
      ro.observe(work);ro.observe(plates);
    }else window.addEventListener('resize',size,{passive:true});
    return t=>{
      const next=Math.min(1,Math.max(0,Number(t)||0));
      if(next===progress)return;
      progress=next;
      paint();
    };
  };
})();