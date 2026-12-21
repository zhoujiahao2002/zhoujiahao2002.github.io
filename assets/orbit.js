// A swept, twisting cross-section with an analytic studio reflection. No texture downloads.
(() => {
'use strict';
const canvas=document.getElementById('orbit');
if (!canvas) return;
const section=canvas.closest('.profile'), fan=canvas.closest('.fan'), lock=document.getElementById('motion-lock');
if(fan.closest('.feature-media'))fan.addEventListener('proofvisibility',initGallery,{once:true});
else initGallery();
function initGallery(){
const reduce=window.folioPreference || matchMedia('(prefers-reduced-motion: reduce)');
let gl, raf=0, visible=true, pause=false, t=0, last=0, x=0, y=0, tx=0, ty=0, tint=0, nextTint=0;
function fallback() {
  cancelAnimationFrame(raf);raf=0;
  fan.classList.remove('has-orbit');canvas.hidden=true;lock.hidden=true;
  fan.style.removeProperty('--pitch');fan.style.removeProperty('--yaw');
}
try { gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false}); } catch {}
if (!gl) return fallback();
const tau=2*Math.PI, {cos,sin}=Math;
function p(u,v){
 const phi=u*1.5+.65*sin(2*u+.6),rx=.25+.058*cos(3*u+.25),ry=.124+.03*sin(4*u);
 const a=rx*cos(v),b=ry*sin(v), n=a*cos(phi)-b*sin(phi),h=b*cos(phi)+a*sin(phi);
 const path=1+.065*sin(3*u+.5)+.055*sin(2*u);
 return [(path+n)*cos(u)*1.18,(path+n)*sin(u)*.72,.37*cos(2*u-.5)+h];
}
const diff=(a,b)=>a.map((n,i)=>n-b[i]);
function normal(u,v){
 const [a,b,c]=diff(p(u+.001,v),p(u-.001,v)),[x,y,z]=diff(p(u,v+.001),p(u,v-.001));
 const N=[b*z-c*y,c*x-a*z,a*y-b*x],size=Math.hypot(...N);
 return N.map(n=>n/size);
}
const vertices=[],indices=[],U=228,V=44;
for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){
 const u=i/U*tau,v=j/V*tau;
 vertices.push(...p(u,v),...normal(u,v));
 if(i<U&&j<V){const a=i*(V+1)+j,b=a+V+1;indices.push(a,b,b+1,a,b+1,a+1)}
}
const vert=`
attribute vec3 point,norm;
uniform vec4 motion;
uniform float aspect;
varying vec3 N,P;
mat2 r(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 rotate(vec3 a) {
 a.yz=r(motion.y)*a.yz;
 a.xz=r(motion.x)*a.xz;
 a.xy=r(motion.z)*a.xy;
 return a;
}
void main(){
 P=rotate(point);
 N=rotate(norm);
 float d=1.0-P.z*.115;
 gl_Position=vec4(P.xy*vec2(1./aspect,1.)*.92,-P.z*.25,d);
}`;
const frag=`
precision highp float;
varying vec3 N,P;
uniform vec4 motion;
uniform float tint;
float stripe(float coord,float center,float width,float softness){
 return 1.-smoothstep(width,width+softness,abs(coord-center));
}
void main(){
 vec3 n=normalize(N),eye=normalize(vec3(0.,0.,6.8)-P);
 n=faceforward(n,-eye,n);
 vec3 q=reflect(-eye,n);
 float v=dot(q,normalize(vec3(.5*sin(motion.w+.2),1.,.3)))+.09*sin(q.x*4.0+motion.w);
 float edge=pow(1.-max(0.,dot(n,eye)),2.6);
 float h=dot(q,normalize(vec3(.8,.16,.32)));
 vec3 blue=vec3(.09,.27,1.0);
 vec3 ice=vec3(.49,.63,.84);
 vec3 amber=vec3(1.,.32,.06);
 vec3 paint=mix(mix(blue,ice,clamp(tint,0.,1.)),amber,max(0.,tint-1.));
 vec3 bright=mix(vec3(.62,.86,1.),vec3(1.,.79,.45),max(0.,tint-1.));
 vec3 color=vec3(.011,.017,.042)+paint*(.105+.68*smoothstep(-.25,.88,v));
 color+=bright*(.68*stripe(v,.6,.042,.23)+.74*stripe(v,-.52,.034,.13));
 color*=.24+.76*smoothstep(.02,.22,abs(v-.18));
 color+=paint*(.44*stripe(h,.01,.05,.23)+.25*stripe(v,-.89,.01,.14));
 color+=vec3(1.,.99,.97)*(.83*stripe(v,.76,.018,.04)+.71*stripe(v,-.42,.01,.025)+.5*stripe(h,.72,.02,.041));
 color+=vec3(.56,.81,1.)*(.48*stripe(h,-.62,.032,.18)+.35*stripe(v,-.03,.008,.019));
 color+=paint*.24*edge+bright*.66*edge*edge;
 color*=.88+.16*P.z;
 gl_FragColor=vec4(color,1.);
}`;
function shader(type,source){
 const unit=gl.createShader(type);gl.shaderSource(unit,source);gl.compileShader(unit);
 if(!gl.getShaderParameter(unit,gl.COMPILE_STATUS))throw Error('shader');
 return unit;
}
let pos,ratio,color;
function setup(){
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('WebGL');
 gl.useProgram(program);
 const buffer=(type,values)=>{gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,values,gl.STATIC_DRAW)};
 buffer(gl.ARRAY_BUFFER,new Float32Array(vertices));buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
 for (const [name,offset] of [['point',0],['norm',12]]){const id=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,3,gl.FLOAT,false,24,offset)}
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 pos=gl.getUniformLocation(program,'motion');ratio=gl.getUniformLocation(program,'aspect');color=gl.getUniformLocation(program,'tint');
 canvas.hidden=false;fan.classList.add('has-orbit');
}
function fit(){
 if(!canvas.clientWidth||!canvas.clientHeight)return;
 const scale=Math.min(devicePixelRatio||1,1.65,1360/Math.max(1,canvas.clientWidth));
 canvas.width=Math.max(1,Math.round(canvas.clientWidth*scale));canvas.height=Math.max(1,Math.round(canvas.clientHeight*scale));
 gl.viewport(0,0,canvas.width,canvas.height);
}
function stopped(){return fan.hidden||pause||reduce.matches}
function draw(){
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform4f(pos,x*.33+.145*sin(t*.56),y*.31+.20*cos(t*.44),.32+.14*sin(t*.38),t*.34+.4*x);
 gl.uniform1f(ratio,canvas.width/canvas.height);gl.uniform1f(color,tint);
 gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
 fan.style.setProperty('--pitch',(-y*7).toFixed(2)+'deg');
 fan.style.setProperty('--yaw',(x*11).toFixed(2)+'deg');
}
function frame(now){
 raf=0;
 if(document.hidden||!visible||gl.isContextLost()||stopped())return;
 if(now-last>=32){
   const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
   const w=1-Math.exp(-dt*7);
   x+=(tx-x)*w;y+=(ty-y)*w;tint+=(nextTint-tint)*w;draw();
 }
 raf=requestAnimationFrame(frame);
}
function resume(){
 cancelAnimationFrame(raf);raf=0;
 if(gl.isContextLost())return;
 lock.hidden=reduce.matches;
 lock.textContent=pause?'继续动效':'暂停动效';lock.setAttribute('aria-pressed',String(pause));
 section.classList.toggle('still',stopped());
 if(stopped()){x=0;y=0;tint=nextTint}
 if(visible&&!document.hidden&&!fan.hidden){draw();if(!stopped())raf=requestAnimationFrame(frame)}
}
function mode(){nextTint=[...fan.querySelectorAll('[name=look]')].findIndex(r=>r.checked);fan.dataset.finish=String(nextTint);resume()}
try{setup();fit();mode()}catch{return fallback()}
lock.addEventListener('click',()=>{pause=!pause;resume()});
fan.addEventListener('change',mode);
const sheets=fan.querySelector('.sheets');
if(sheets){
 sheets.style.touchAction='pan-y pinch-zoom';
 window.folioTouch?.(sheets,{
   light:false,allow:()=>!stopped()&&!canvas.hidden,
   move:({dx,dy,width,height})=>{
     tx=Math.max(-1,Math.min(1,2.8*dx/width));ty=Math.max(-1,Math.min(1,2*dy/height));
   },
   end:()=>{tx=ty=0}
 });
}
section.addEventListener('pointermove',e=>{
 if(stopped()||e.pointerType==='touch')return;
 const box=fan.getBoundingClientRect();
 if(!box.width||!box.height)return;
 tx=Math.min(1,Math.max(-1,(e.clientX-box.left)/box.width*2-1));
 ty=Math.min(1,Math.max(-1,(e.clientY-box.top)/box.height*2-1));
},{passive:true});
section.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')tx=ty=0});
document.addEventListener('visibilitychange',resume);
window.addEventListener('pageshow',mode);
reduce.addEventListener?.('change',resume);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(fan);
function resized(){if(!canvas.hidden&&!gl.isContextLost()){if(!fan.hidden)fit();resume()}}
fan.addEventListener('proofvisibility',resized);
if('ResizeObserver' in window)new ResizeObserver(resized).observe(canvas);else window.addEventListener('resize',resized);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
canvas.addEventListener('webglcontextrestored',()=>{try{setup();resized()}catch{fallback()}});
}
})();
