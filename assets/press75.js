(()=>{
const panel=document.querySelector('#prepress75')
if(!panel)return
const q=s=>panel.querySelector(s),btns=[...panel.querySelectorAll('[data-scene]')],bar=q('input'),action=q('.pw-action'),art=q('#pw-art')
const data={
hex:['六边盒  /  盒身展开','一圈花纹，分到六个面。','盖面用一朵完整的花。盒身沿折线分成六格，每格都把花心留在中央，让边饰在转角接上。','档案中的交付线索','项目留有四色制版线稿和 300 dpi CMYK TIFF。交接时先核对展开方向，再核对线稿和输出图的版本。','展开盒身','折回成盒','六面围合','盒身展开'],
set:['长方套盒  /  部件对应','同一系列，盖面和盒身分开交。','盒盖承载主图，窄边只留连续纹样。分开两个部件，检查盖面边饰会不会和盒身的纹样挤在一起。','档案中的交付线索','同一系列保留两套不同设计，其中一套分为盖面稿和盒身稿。整理交付文件时，先按方案分组，再对应部件和输出图。','分开盒盖','盖回盒盖','成套预览','盖面与盒身'],
inks:['方形套盒  /  色板核对','色板要查到具体部件。','打开分色示意，观察底纹、墨线和点缀如何叠在一起。查稿时要分别打开整稿与盒身稿，确认色板属于哪一份文件。','档案中的交付线索','盒身稿的兼容预览层中能读到三个命名专色，整稿只读到套版色。仅凭色名无法判断实际用了哪种印刷工艺。','分看色层','叠回图案','合成示意','三层示意']
}
const sum=(a,b,f)=>a+(b-a)*f
const ns='http://www.w3.org/2000/svg'
let scene='',progress=0,frame=0,goal=null,anim=null,nodes
const rm=matchMedia('(prefers-reduced-motion: reduce)')
function make(tag,atts,parent=art){let n=document.createElementNS(ns,tag);for(let k in atts)n.setAttribute(k,atts[k]);parent.append(n);return n}
function group(){return make('g',{})}
const use=(p,name,x,y,s,color)=>make('use',{href:'#p75'+name,transform:'translate('+x+' '+y+') scale('+s+')',color},p)
const rect=(p,x,y,width,height,fill,rest={})=>make('rect',{x,y,width,height,fill,...rest},p)
const stroke=(p,d,color,w=1)=>make('path',{d,stroke:color,'stroke-width':w,fill:'none'},p)
function label(p,x,y,text,color='#34312c'){let t=make('text',{x,y,'font-size':23,fill:color,'font-family':'system-ui,sans-serif','text-anchor':'middle'},p);t.textContent=text}
const attr=(e,k,v)=>e.setAttribute(k,v),op=(e,v)=>attr(e,'opacity',Math.max(0,Math.min(1,v))),tr=(e,s)=>attr(e,'transform',s)
function create(key){
 art.replaceChildren()
 const shadow=make('ellipse',{cx:362,cy:353,rx:249,ry:74,fill:'url(#p75shade)'})
 if(key==='hex'){
  const side=Array.from({length:6},(_,i)=>{
   let n=group();use(n,'face',0,0,1,'#113d50')
   rect(n,0,0,100,146,'#173246',{opacity:[.17,.03,.28,.04,.03,.04][i],class:'tone'})
   rect(n,0,0,100,16,'#1d425d',{class:'lip'});rect(n,0,14,100,1.7,'url(#p75brass)',{class:'lip'})
   return n
  })
  const cap=group();use(cap,'cap',0,0,1)
  const rules=group()
  for(let i=0;i<6;i++){let x=60+100*i;label(rules,x+50,387,'0'+(i+1));if(i)attr(stroke(rules,'M'+x+' 161V352','#8c4c37',1.5),'stroke-dasharray','5 4')}
  stroke(rules,'M60 350v6h600v-6','#605344')
  return f=>{
   op(shadow,1-f)
   const corners=[[185,124],[272.5,192],[447.5,192],[535,124],[535,124],[535,124],[535,124]]
   side.forEach((v,i)=>{
    let a=corners[i],b=corners[i+1]
    tr(v,'matrix('+[sum((b[0]-a[0])/100,1,f),sum((b[1]-a[1])/100,0,f),0,sum(1.31,1,f),sum(a[0],60+i*100,f),sum(a[1],188,f)].join(' ')+')')
    op(v,i<3?1:Math.min(1,f*3));op(v.children[1],(1-f)*[.17,.03,.28,0,0,0][i])
    for(let j=2;j<4;j++)op(v.children[j],1-f)
   })
   tr(cap,'translate(360 '+sum(124,91,f)+') scale('+sum(1.75,.79,f)+' '+sum(.785,.79,f)+')')
   op(rules,(f-.7)/.3)
  }
 }
 if(key==='set'){
  const each=[]
  for(let i=2;i>=0;i--){
   const s=1-i*.17,b=group(),lid=group()
   rect(b,-173,-15,346,54,'#c6b89b');rect(b,-173,0,346,47,'#fff1d7')
   for(let j=0;j<11;j++){use(b,'bloom',-150+j*30,24,.249,j%2?'#8d503c':'#276553')}
   rect(b,-173,0,346,47,'url(#p75paper)')
   rect(lid,-180,-24,360,27,'#104438');rect(lid,-180,-23,360,2,'url(#p75brass)')
   const face=make('g',{transform:'translate(0 -24) scale(1 .32)'},lid)
   rect(face,-180,-169,360,169,'#205846')
   rect(face,-171,-160,342,151,'none',{stroke:'#ecc77c','stroke-width':3})
   for(let j=0;j<4;j++)use(face,'bough',-130+82*j,-27,1.57,'#9fb79b')
   for(let j=0;j<3;j++)use(face,'bloom',-98+98*j,-82,.88,'#fff3d3')
   each.push({i,s,b,lid})
  }
  const labels=group();label(labels,179,406,'盒身稿');label(labels,549,406,'盖面稿')
  return f=>{
   op(labels,3*f-2);op(shadow,1-f)
   each.forEach(({i,s,b,lid})=>{
    const y=327-94*i
    tr(b,'translate('+sum(360,179,f)+' '+sum(y,307-i*92,f)+') scale('+s*(1-.18*f)+')')
    tr(lid,'translate('+sum(360,546,f)+' '+(sum(y,335-i*92,f)-Math.sin(f*Math.PI)*30)+') scale('+s*(1-.18*f)+')')
   })
  }
 }
 op(shadow,0)
 const plates=['#b74233','#27201a','#b18433'].map((c,i)=>{
  const n=group()
  rect(n,-108,-128,216,256,'#fffaf2',{stroke:'#aba092','stroke-width':1.4,class:'plate'})
  if(i===0){rect(n,-103,-123,206,246,'#f4e7d0');rect(n,-103,-123,206,246,'url(#p75paper)')}
  for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
   const xx=x*67,yy=y*78
   if(i===0)use(n,'leaf',xx,yy,.545,c)
   if(i===1){make('circle',{cx:xx,cy:yy,r:33,stroke:c,fill:'none','stroke-width':1},n);make('circle',{cx:xx,cy:yy,r:6,fill:c},n)}
   if(i===2)use(n,'seal',xx,yy,.64,c)
  }
  if(i===2)rect(n,-99,-119,198,238,'none',{stroke:c,'stroke-width':2})
  return n
 })
 const labels=group();['底纹','墨线','点缀'].forEach((t,i)=>label(labels,123+237*i,391,t))
 return f=>{op(labels,3*f-2);plates.forEach((n,i)=>{tr(n,'translate('+(360+237*(i-1)*f)+' '+sum(222,208,f)+') scale('+sum(1.39,.96,f)+')');if(i)op(n.firstChild,f**3)})}
}
function paint(f){
 progress=f;nodes(f)
 const r=Math.round(f*100),d=data[scene]
 bar.value=r;bar.style.setProperty('--pct',r+'%');bar.setAttribute('aria-valuetext',d[8]+' '+r+'%')
 q('output').textContent=r+'%';action.textContent=d[(goal??f)>.5?6:5]
}
function stop(){cancelAnimationFrame(frame);goal=null}
function choose(id){
 if(scene===id)return
 stop();scene=id
 btns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===scene)))
 const path=id==='paths',el=q(path?'.pw-origin':'.pw-layout')
 q('.pw-origin').hidden=!path;q('.pw-layout').hidden=path
 if(!path){
  const d=data[id];['.pw-legend','.pw-copy h3','.pw-lead','.pw-label','.pw-reading'].forEach((s,i)=>q(s).textContent=d[i])
  q('.pw-lens span').textContent=d[7];q('.pw-lens span:last-child').textContent=d[8]
  bar.setAttribute('aria-label',d[5]+'进度')
  nodes=create(id);paint(0)
 }
 anim?.cancel()
 if(!rm.matches)anim=el.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:250,easing:'ease-out'})
}
action.onclick=()=>{
 let target=(goal??progress)>.5?0:1,start=performance.now(),from=progress
 stop();goal=target
 function step(time){
  let u=rm.matches?1:Math.min(1,Math.max(0,(time-start)/(230+440*Math.abs(target-from))))
  paint(sum(from,target,u*u*(3-2*u)))
  if(u<1)frame=requestAnimationFrame(step);else goal=null
 }
 step(start)
}
bar.addEventListener('pointerdown',()=>{stop();paint(progress)})
bar.addEventListener('input',()=>{stop();paint(+bar.value/100)})
for(let [i,b] of btns.entries()){
 b.onclick=()=>choose(b.dataset.scene)
 b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();e.stopPropagation()
 let n=btns[e.key==='Home'?0:e.key==='End'?btns.length-1:(i+btns.length+(e.key==='ArrowLeft'?-1:1))%btns.length]
 n.focus({preventScroll:true});n.click()}
}
rm.addEventListener('change',()=>{if(rm.matches){anim?.cancel();if(goal!==null){let v=goal;stop();paint(v)}}})
choose('hex')
})()