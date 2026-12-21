/* Sculta · Three.js r168. Copyright (c) 2010-2024 three.js authors. MIT, see three-license61.txt */
import{A as je,B as H,C as de,E as te,F as _e,J as Ge,K as He,M as qe,O as ge,P as Ze,a as Be,c as K,d as Ae,g as Ve,h as Te,i as ke,j as ve,k as Fe,n as X,o as Oe,p as Ue,q as pe,s as Ce,u as Pe,v as me,w as J,x as ye,z as st}from"./motor62.js?v=475728b0d3cb";import{b,c as N,e as ne}from"./link162.js?v=83fd112e9e47";var ue={pulse:{Vane:[-.63,.53,0],Apex:[.61,.53,0],Wire:[0,-.68,0],Bead:[-.01,.78,0],Diode:[-.5,.84,0]},crease:{Fold:[0,1.82,0],Ribbon0:[0,1.156,0],Ribbon1:[0,1.156,0],Ribbon2:[0,1.156,0],Star:[.3,.49,0],Crease:[1.319,-.012,0],Seam:[1.07,.54,0]},hours:{Dawn:[-2.25,0,0],Wave0:[-2.25,0,0],Wave1:[-2.25,0,0],Wave2:[-2.25,0,0],Wave3:[-2.25,0,0],Wave4:[-2.25,0,0],Wave5:[-2.25,0,0],Wave6:[-2.25,0,0],Ray0:[0,0,0],Ray1:[0,0,0],Ray2:[0,0,0],Ray3:[0,0,0],Ray4:[0,0,0],Ray5:[0,0,0],Ray6:[0,0,0],Ray7:[0,0,0],Ray8:[0,0,0],Ray9:[0,0,0],Ray10:[0,0,0],Ray11:[0,0,0],Ray12:[0,0,0],Ray13:[0,0,0],Ray14:[0,0,0],Ray15:[0,0,0],Sun:[0,0,0],Moon:[2.25,0,0],Rain0:[2.394,.5840500000000001,0],Rain1:[2.524,.51717,0],Rain2:[2.654,.4603,0],Rain3:[2.784,.40648,0],Rain4:[2.914,.35045000000000004,0],Rain5:[3.044,.28472,0],Dew:[1.18,1.04,0]},optic:{Housing:[-1.18,1.09,0],Sleeve:[1.04,1.09,0],Scale:[-1.18,-1.13,0],Lip:[-1.18,-1.13,.061],Coating:[1.1,-1.12,0],Blade:[2.46,-1.28,0],Knurl:[2.21,.69,0],Index:[2.28,.72,0]},stroke:{Cap:[-1.47,.789,0],Inset:[-1.47,-.6,0],Stem:[0,.813,0],Coil:[0,-.56,0],Tray:[.98,-.56,0],Housing:[.98,.79,0],Piston:[1.94,.85,0],Pin:[1.96,-.61,0],Dash:[2.11,-.51,0]}};var{PI:Ee,sin:be,cos:Le,abs:jt,max:nt,min:_t}=Math,Ne="varying vec3 n; varying vec3 xyz; varying vec3 local63;uniform float step63;",rt=Ne+"void main(){vec4 v=modelViewMatrix*vec4(position,1.);xyz=v.xyz;local63=position;n=normalMatrix*normal;gl_Position=projectionMatrix*v;}",it=Ne+`
void main(){
 vec3 N=normalize(n);
 float l=clamp(dot(N,normalize(vec3(-.52,.88,.66))),0.,1.);
 float u=.5+.5*cos((xyz.x+xyz.y*1.2+N.x+N.y*.36+step63*2.3)*5.44);
 float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.98,78.2)))*43758.);
 vec3 gold=mix(vec3(.47,.222,.056),vec3(1.,.795,.372),clamp(.163+l*.94+u*.58,0.,1.));
 float shine=pow(max(0.,u),8.)*.84+.21*(1.-abs(N.z))+.38*abs(N.x);
 vec3 mat=mix(gold,vec3(1.,1.,.91),clamp(shine,.0,1.));
 float leaf=clamp((local63.y-.12)/1.01,0.,1.);
 float line=abs(local63.x)-.168*sin(leaf*3.14159);
 float vein=1.-smoothstep(.0,.013,abs(line));
 mat*=1.-.28*vein-.18*exp(-abs(local63.x)*140.);
 gl_FragColor=vec4(mat+grain*.053,1.);
}`,lt=Ne+`
uniform sampler2D paper;
uniform float angle;
uniform vec2 edge;
void main(){
 vec3 N=normalize(n);
 vec2 uv=clamp(local63.xy+.5,.001,.999);
 vec2 flatUV=(uv-edge)/(1.-edge*2.);
 vec3 art=texture2D(paper,clamp(flatUV,.001,.999)).rgb;
 float nearEdge=min(min(flatUV.x,flatUV.y),min(1.-flatUV.x,1.-flatUV.y));
 art=mix(vec3(.965,.93,.865),art,smoothstep(-.002,.002,nearEdge));
 vec3 back=vec3(.978,.925,.827);
 vec3 tint=mix(back,art,smoothstep(.0,.009,local63.z));
 float light=.62+.38*max(0.,dot(N,normalize(vec3(-.4,.48,1.))));
 float rim=1.-smoothstep(.0,.008,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
 float shine=exp(-abs((uv.x+uv.y*.17)-(.14+step63*1.1))*9.);
 float shadow=.21*exp(-abs(uv.x-(angle>.5?1.:0.))*6.);
 vec3 paperColor=tint*light+rim*vec3(.22,.22,.203)+shine*vec3(.32,.246,.18)-shadow*tint;
 gl_FragColor=vec4(mix(paperColor,tint,smoothstep(.75,1.,step63)),1.);
}`,Ye=(a,r,n={})=>new me(a,new J({vertexShader:rt,fragmentShader:r,uniforms:{step63:{value:0},...n},side:K,toneMapped:!1})),Xe=(a,r,n,l,i,o,x,c,u)=>{let p=1-i/6.5;a.position.set(n*p,l*p,i),a.scale.setScalar(nt(.001,o*p)),a.rotation.set(x,c,u,"ZYX"),a.material.uniforms.step63.value=r};function ct(a){let r=new te,n=[];for(let l=0;l<13;l++){let i=Ye(a.Foil,it);n.push(i),r.add(i)}return{world:r,extra:{prepared:!0},update(l,i,{cut:o}){let{start:x,end:c,fold:u,trace:p,short:g}=o;for(let v=0;v<12;v++){let w=N(.032*v,.606+.032*v,u),R=1-w,y=-v*Ee/6+R*(.56+.248*Le(v)),z=x.x-be(y)*x.scale*R*.71,S=x.y+Le(y)*x.scale*R*.71,C=x.scale*R*(.33+.49*be(Ee*v/12));Xe(n[v],w,z,S,C,x.scale*(1+.19*R),.763*R,-.72*R,y),n[v].visible=u<.995}let s=n.at(-1),h=be(Ee*p),t=N(0,.97,p);s.visible=p>.003&&p<.997;let d=g?{x:c.x-.59*c.scale,y:c.y,scale:c.scale*.38}:x,m=b(d.x,c.x,t),e=b(d.y,c.y,t)+h*.145*c.scale,f=b(d.scale,c.scale,t);Xe(s,t,m,e,f*.274*h,f,-.48*h,h*1.08,h*-.426)},free(){n.forEach(l=>l.material.dispose())}}}function ft(a,r){let n=new te,l=r.map((i,o)=>{let x=new Fe(i);x.needsUpdate=!0,x.anisotropy=2;let c=Ye(a.Print,lt,{paper:{value:x},angle:{value:o%2?0:1},edge:{value:[.023,.018]}}),u=new H;return u.add(c),n.add(u),{m:c,pivot:u,tex:x}});return{world:n,extra:{prepared:!0},update(i,o,{cut:x}){x.leaves.forEach(({x:c,y:u,w:p,h:g,theta:s,phase:h,px:t,py:d},m)=>{let{pivot:e,m:f}=l[m],v=m%2?-1:1,w=h,R=1-w,y=v*p*.5;e.position.set(c+Le(s)*y,u+be(s)*y,-.11*R),e.rotation.set(.12*R,-v*R*1.398,s+v*R*.054,"ZYX"),f.scale.set(p,g,p),f.position.set(-y,0,-.0105*p),f.material.uniforms.step63.value=w,f.material.uniforms.edge.value=[t,d],f.visible=w<.9995})},free(){l.forEach(({m:i,tex:o})=>{o.dispose(),i.material.dispose()})}}}async function Ke(a,r,n){return a==="relief"?ct(r):(await Promise.all(n.map(async l=>{if(l.loading==="lazy"&&(l.loading="eager"),(!l.complete||!l.naturalWidth)&&await l.decode(),!l.naturalWidth)throw Error("No illustration available")})),ft(r,n))}var we=[{name:"Face",parent:null,pivot:[0,0],offset:[0,0],points:[[0,0],[336,0],[336,164],[0,164]],axis:"x",angle:0,tex:"porch",extra:"",stow:[0,0,0]},{name:"East",parent:"Face",pivot:[336,0],offset:[336,0],points:[[0,0],[72,-54],[144,0],[144,164],[0,164]],axis:"y",angle:90,tex:"gable",extra:"",stow:[4,0,0],hinge:164},{name:"Back",parent:"East",pivot:[144,0],offset:[480,0],points:[[0,0],[336,0],[336,164],[0,164]],axis:"y",angle:90,tex:"porch",extra:"",stow:[8,0,0],hinge:164},{name:"West",parent:"Back",pivot:[336,0],offset:[816,0],points:[[0,0],[72,-54],[144,0],[144,164],[0,164]],axis:"y",angle:90,tex:"gable",extra:"",stow:[0,4.3,0],hinge:164},{name:"Bond",parent:"West",pivot:[144,0],offset:[960,0],points:[[0,0],[29,12],[29,152],[0,164]],axis:"y",angle:90,tex:"",extra:"",stow:[4,4.3,0],hinge:164},{name:"Pitch",parent:"Face",pivot:[0,0],offset:[0,0],points:[[0,0],[0,-90],[336,-90],[336,0]],axis:"x",angle:-53.130102354,tex:"roof",extra:"",stow:[8,4.3,0],hinge:336},{name:"Ridge",parent:"Back",pivot:[0,0],offset:[480,0],points:[[0,0],[0,-90],[336,-90],[336,0]],axis:"x",angle:-53.130102354,tex:"roof",extra:"",stow:[0,8.6,0],hinge:336},{name:"Crown",parent:"Pitch",pivot:[0,-90],offset:[0,-90],points:[[0,0],[15,-20],[321,-20],[336,0]],axis:"x",angle:-73.739795292,tex:"",extra:"",stow:[4,8.6,0],hinge:336},{name:"Floor",parent:"Face",pivot:[0,164],offset:[0,164],points:[[0,0],[336,0],[324,144],[12,144]],axis:"x",angle:90,tex:"bottom",extra:"",stow:[8,8.6,0],hinge:336},{name:"Inlay",parent:"Back",pivot:[0,164],offset:[480,164],points:[[0,0],[336,0],[310,108],[26,108]],axis:"x",angle:90,tex:"",extra:"",stow:[0,12.899999999999999,0],hinge:336},{name:"LipA",parent:"East",pivot:[0,164],offset:[336,164],points:[[0,0],[144,0],[131,66],[13,66]],axis:"x",angle:90,tex:"",extra:"",stow:[4,12.899999999999999,0],hinge:144},{name:"LipB",parent:"West",pivot:[0,164],offset:[816,164],points:[[0,0],[144,0],[131,66],[13,66]],axis:"x",angle:90,tex:"",extra:"",stow:[8,12.899999999999999,0],hinge:144}];var Je=Math.PI/180,pt={Crown:[.364,.461],Pitch:[.368,.512],Ridge:[.323,.476],Floor:[.37,.529],Inlay:[.442,.575],LipA:[.471,.607],LipB:[.493,.625],West:[.442,.675],Bond:[.51,.694],Back:[.526,.764],East:[.576,.836]},mt={Bond:7.3,Crown:-6.8,Floor:-.81,Inlay:.96,LipA:2.81,LipB:2.81},dt="varying vec2 local;varying vec3 nor;varying vec3 pos;void main(){local=position.xy*vec2(100.,-100.);nor=normalMatrix*normal;vec4 v=modelViewMatrix*vec4(position,1.);pos=v.xyz;gl_Position=projectionMatrix*v;}",ut=`
varying vec2 local;varying vec3 nor;varying vec3 pos;
uniform sampler2D atlas;
uniform vec2 offset;
uniform vec2 corners[5];
uniform vec2 hinge;
uniform float passage;
uniform float printed;
uniform float dieline;
uniform float alpha;
uniform float glint;
float edge(vec2 a,vec2 b){
 vec2 d=b-a;
 float f=clamp(dot(local-a,d)/max(0.000001,dot(d,d)),0.,1.);
 return length(local-(a+f*d));
}
void main(){
 vec3 n=normalize(nor);
 vec2 ink=local+offset;
 vec2 pixel=vec2((ink.x+24.)/1040.,1.-(ink.y+126.)/450.);
 vec3 paint=texture2D(atlas,pixel).rgb;
 vec3 ray=normalize(vec3(-.61,.91,.89));
 float key=dot(ray,n);
 float back=1.-smoothstep(-.05,.24,n.z);
 float gold=smoothstep(.17,.43,paint.r-paint.b+.17)*smoothstep(.35,.8,paint.r);
 float leaf=exp(-pow(abs((pos.x*.59+pos.y*.27)-glint*2.9+.12*n.x)*5.2,1.4));
 float metallic=pow(max(0.,dot(reflect(-ray,n),normalize(-pos))),32.);
 vec3 sheen=vec3(1.,.88,.66)*(leaf*.56+.31*metallic);
 vec3 cobalt=paint*mix(.66+key*.41+.068*max(0.,n.y),1.,printed)+.029*vec3(.22,.66,1.)*(1.-key);
 cobalt+=sheen*gold+(.141*leaf+.1*metallic)*vec3(.47,.66,1.);
 float cut=min(min(edge(corners[0],corners[1]),edge(corners[1],corners[2])),min(edge(corners[2],corners[3]),min(edge(corners[3],corners[4]),edge(corners[4],corners[0]))));
 float stroke=clamp(fwidth(cut)*1.05,.83,4.);
 float border=1.-smoothstep(.13,stroke*1.6,cut);
 float paperEdge=1.-smoothstep(.42,.99,abs(n.z));
 vec3 base=vec3(1.,.959,.835)*(.76+.22*max(0.,key)+.12*printed);
 vec3 color=mix(cobalt,base,back);
 float mark=0.;
 float rhythm=1.;
 if(hinge.x>0.){
   mark=1.-smoothstep(.22,max(stroke,1.18)*1.67,abs(local.y));
   rhythm=step(.47,fract((local.x+2.)/12.));
 }else if(hinge.y>0.){
   mark=(1.-smoothstep(.15,max(stroke,1.2)*1.74,abs(local.x)))*step(-.03,local.y)*step(local.y,hinge.y);
   rhythm=step(.47,fract(local.y/11.75));
 }
 color=mix(color,vec3(.99,.913,.747),paperEdge*.31);
 vec3 trim=vec3(.20,.31,.65);
 color=mix(color,vec3(.97,.9,.67),border*.29);
 vec3 cutMap=mix(vec3(1.,.989,.951),vec3(.74,.841,1.),.18+.43*(1.-paint.b));
 cutMap=mix(cutMap,vec3(.11,.248,.519),border);
 color=mix(color,cutMap,dieline);
 vec3 score=mix(vec3(1.,.81,.27),vec3(.756,.282,.028),dieline);
 color=mix(color,score,mark*printed*rhythm);
 float noise=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.989,78.23)))*43758.539);
 color+=(noise-.5)*.021;
 gl_FragColor=vec4(color,alpha);
}`,xt=new X;function ht(a,r){let n=new H,l=new H,i=new H,o={},x=[],c=[],u=[];n.add(l),l.add(i);let p={alpha:{value:1},dieline:{value:0},printed:{value:0},passage:{value:0},glint:{value:0},atlas:{value:r}};for(let e of we){let f=new H,v=a[e.name];o[e.name]=f,f.name=e.name,f.position.set(e.pivot[0]/100,-e.pivot[1]/100,0),(e.parent?o[e.parent]:i).add(f);let w=e.points.map(S=>new ve(...S));for(;w.length<5;)w.push(w[0]);let R={...p,offset:{value:new ve(...e.offset)},corners:{value:w},hinge:{value:new ve(e.axis==="x"&&e.hinge||0,e.axis==="y"&&e.hinge||0)}},y=new J({vertexShader:dt,fragmentShader:ut,uniforms:R,side:K,toneMapped:!1,transparent:!1}),z=new me(v,y);f.add(z),x.push(z),u.push([f,...e.points.map(([S,C])=>new X(S/100,-C/100,0))]),e.parent&&c.push([f,e.axis,Je*e.angle,...pt[e.name]])}let g=new H,s=o.East.children.find(e=>e.isMesh),h=s.clone(),t=new X(.72,-.55,0),d=new X;h.position.copy(t).negate(),g.add(h),n.add(g);function m(e,f,v){if(n.visible=!!e&&e.enter>1e-4,!n.visible)return;g.visible=!1,s.visible=!0;let w=e.t,R=e.hull,y=N(.41,.869,w),z=e.angle;for(let[L,A,V,M,F]of c){let j=1-N(M,F,w);L.rotation[A]=j*(V+Je*(mt[L.name]||0)*j)}let S=1-N(.127,.318,w);i.rotation.set((.266+v.y*.044+.035*Math.cos(f*2))*(1-y)+.63*S,(-.492+v.x*.132+.079*Math.sin(f))*(1-y)-.76*S,-.074*(1-y)+.27*S-z,"ZYX"),l.position.set(0,0,0),l.scale.setScalar(1),l.updateMatrixWorld(!0);let C=1/0,E=-C,I=-C,B=C,O=-C,U=C;for(let[L,...A]of u)for(let V of A){let M=xt.copy(V).applyMatrix4(L.matrixWorld);C=Math.min(C,M.x),E=Math.max(E,M.x),I=Math.max(I,M.y),B=Math.min(B,M.y),O=Math.max(O,M.z),U=Math.min(U,M.z)}let Z=(C+E)/2,G=(I+B)/2,Q=(U+O)/2,P=Math.min(2*R.d/(E-C),1.14/(I-B),e.a*1.6/(E-C),1.26/(O-U+.01));P=b(P,2*R.d/10.4,N(.727,.87,w))*(1-.78*S),l.position.set(R.px-Z*P,R.py-G*P-.35*S,-Q*P),l.scale.setScalar(P),p.printed.value=e.stamp,p.dieline.value=e.line?e.stamp:0,p.glint.value=.81*Math.sin(f*2)*.17+w*2.9-1.89,p.alpha.value=1,p.passage.value=w;let D=e.carry;if(D&&!D.sourceOnly){let L=D.flap,A=Math.sin(Math.PI*L),V=D.gable,M=b(P,Math.min(.226,V.d*2/1.44),L),F=2*D.v;l.position.y+=F,l.updateMatrixWorld(!0),d.copy(t).applyMatrix4(s.matrixWorld),g.position.set(b(d.x,V.px,L)+D.bend*A,b(d.y,V.py,L)-.55*A,.391*A),g.rotation.set(.21*A,-.97*A,-z*(1-L)+.544*A+.397*L,"ZYX"),g.scale.setScalar(M*(1+.078*A)),s.visible=!1,g.visible=!0}}return{root:n,update:m,frames:c,solids:x,nodes:o,anchors:u,swatch:g}}async function Qe(a){let[r,n]=await Promise.all([a("house63"),new Ge().loadAsync(new URL("./facade63.svg",import.meta.url).href)]);return n.anisotropy=4,ht(r,n)}var vt=`
 varying vec3 pos,nrm;varying vec2 tex;
 void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   pos=p.xyz;nrm=normalMatrix*normal;tex=uv;
   gl_Position=projectionMatrix*p;
 }`,yt=`
 uniform vec3 tone;
 uniform float mode,travel;
 varying vec3 pos,nrm;varying vec2 tex;
 float ramp(float s,float w){float u=s/w;return exp(-u*u);}
 float hash(vec2 p){vec3 s=fract(vec3(p.xyx)*.1031);s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);}
 void main(){
  vec3 N=normalize(nrm); if(!gl_FrontFacing) N=-N;
  vec3 V=normalize(-pos),R=reflect(-V,N);
  float cosine=clamp(dot(V,N),0.,1.);
  float fresnel=pow(1.-cosine,2.34);
  float key=dot(N,normalize(vec3(-.48,.82,.61)));
  float t=R.y+R.x*.36-.17*R.z+travel*.12;
  float warm=ramp(t+.14,.25);
  float rail=.47*ramp(t-.45,.13)+.23*ramp(t+.39,.04);
  float slot=ramp(R.x-.18*R.y-.57,.16);
  float edge=.44+.32*R.y;
  float sheen=.4+.46*key;
  float gloss=pow(max(0.,dot(normalize(vec3(.43,.81,.67)),R)),32.);
  float grain=hash(gl_FragCoord.xy)-.5;
  vec3 color;
  if(mode<1.5) {
    float wool=sin(tex.x*876.)*sin(tex.y*691.);
    float side=.28*max(0.,N.y)+.3*max(0.,-N.x)*smoothstep(.12,.62,N.z);
    color=tone*(.382+.605*sheen+.51*side+.11*grain+.026*wool)+vec3(.22,.38,.72)*(.39*side+.087*warm+.30*fresnel+.04*rail);
    color+=.186*vec3(.82,.89,1.)*(gloss*.23+fresnel*sheen*1.77+max(0.,N.y-.59))+.026*grain;
  }else if(mode<3.5) {
    vec3 env=mix(vec3(.13,.209,.37),vec3(1.,.974,.941),smoothstep(-.3,.5,t));
    float stripe=.816+.14*key-.31*ramp(t-.05,.129)-.24*ramp(t+.67,.112);
    color=(.46*tone+.52*env)*(stripe+warm*.12);
    color+=vec3(.96,.982,1.)*(rail*.676+.26*slot+gloss*.52);
    color+=vec3(.35,.54,.99)*fresnel*.82;
    if(mode>2.5)color*=.843;
    color+=grain*.021;
  }else if(mode<4.5){
    color=tone*(.74+.42*key)+.24*rail+.58*fresnel*vec3(.9,.69,.53);
  }else{
    color=tone*(.54+.42*key)+vec3(.57,.713,1.)*(.074*slot+.19*fresnel+.066*rail);
  }
  gl_FragColor=vec4(color,1.);
 }`;async function $e(){let a=new AbortController,r=setTimeout(()=>a.abort(),18e3),n;try{let i=await fetch(new URL("./piece-audio.glb",import.meta.url),{signal:a.signal});if(!i.ok)throw Error("Headphones unavailable");n=await i.arrayBuffer()}finally{clearTimeout(r)}let{scene:l}=await new ge().parseAsync(n,"");return gt(l)}function gt(a){let r=new H;r.add(a);let n=new Map,l={value:0},i=[],o=a.children[0],x=[new X,new X];o.traverse(s=>{if(s.name.includes("Cup_tilt")&&i.push({node:s,home:s.position.clone(),angle:s.rotation.z,sign:s.position.x>0?1:-1}),!s.isMesh)return;let h=s.material;if(!n.has(h)){let t=h.name,d=/Binding|Midnight|Cobalt|Stitch/i.test(t),m=/silver|Diamond/i.test(t),e=/Brushed|Titanium/i.test(t),f=d?1:m?2:e?3:/Safety/i.test(t)?4:5,v=h.color.clone().convertLinearToSRGB();n.set(h,new J({uniforms:{tone:{value:v},travel:l,mode:{value:f}},fragmentShader:yt,vertexShader:vt,side:K,toneMapped:!1}))}s.material=n.get(h)});for(let[s]of n)s.map?.dispose(),s.dispose();let c=new Oe().setFromObject(a,!0),u=c.max.y-c.min.y,p=c.getCenter(new X);a.position.sub(p);function g(s,h,t){if(r.visible=!!s&&s.enter>1e-4,!r.visible)return;let d=s.subject,m=s.t,e=N(.256,.833,m),f=1-N(.32,.74,m),v=1-(s.carry?.facing||0);l.value=Math.sin(h),r.position.set(d.px,d.py+.022*Math.cos(h)*e*v,-.013),r.rotation.set((-.073+.083*t.y+.23*f)*v,(-1.36*f+.394*e+.135*t.x+.108*Math.sin(h)*e)*v+.317*(s.carry?.lean||0),(-.26*f-.112*e+.041*Math.sin(h))*v-.097*(s.carry?.lean||0),"ZYX");let w=d.d*2/u;r.scale.setScalar(w*b(.138,.964,s.enter));for(let R of i){let y=(1-e)*(.528+.28*Math.sin(Math.PI*s.enter));R.node.position.copy(R.home),R.node.position.x+=R.sign*y,R.node.rotation.z=R.angle+R.sign*(1-e)*.221;let z=R.sign<0?0:1,S=R.node.getWorldPosition(x[z]),C=6.5/(6.5-S.z);t.drivers??(t.drivers=[]),t.drivers[z]={px:S.x*C,py:S.y*C,depth:C,size:d.d*(.263*C)}}}return{root:r,update:g,sides:i}}var{PI:_,sin:k,cos:T,max:re,min:xe,sqrt:ao}=Math,Me=2*_,et=(a,r=0,n=1)=>xe(n,re(a,r)),he=(a,r)=>[new X,new pe(a>>16&255,a>>8&255,a&255).multiplyScalar(1/255),new pe(r>>16&255,r>>8&255,r&255).multiplyScalar(1/255)],W=(a,r=0,n=0,l=0,i=0,o=0,x=0)=>(a.position.set(r,n,l),a.rotation.set(i,o,x,"ZYX"),a);function ie(a,r,n,l,i,o,x,c,u,p=0){let g=ne(r),s=b(.017,.033,g),h=b(.795,.993,g)*r+(o-1)*r*b(.36,1,g),t=b(Math.sign(x)*(.996+.032*l)+x*.065,x,g),d=b(et(.44*r+.085,.316,.405),et(.439*r,.472,1.31),g),m=b(.76,.94,g);a.position.set(i*(h+l*b(.14,.093,g)*r)+n.x*s,t+m*s*(n.y-n.s*2)+k(u)*.017,p),a.scale.setScalar(d*c*(1-l*.145))}function ze(a,r,n,l,i,o,x=0,c=0,u=0){if(!o)return;let p=a.position,g=a.scale,s=1-l/6.5;p.x=b(p.x,r*s,o),p.y=b(p.y,n*s,o),p.z=b(p.z,l,o),g.setScalar(Math.max(1e-5,b(g.x,i*s,o))),a.rotation.x=b(a.rotation.x,x,o),a.rotation.y=b(a.rotation.y,c,o),a.rotation.z=b(a.rotation.z,u,o)}function le(a,r,n,l,i){let o=1-(r.board?.incoming??1);if(o>0&&(a.position.x+=n*o*.29*i,a.position.y+=o*l*.18,a.rotation.z+=n*o*.31,a.scale.multiplyScalar(1+.11*o)),r.margin!=null){let x=r.margin,c=r.type||0;a.position.x+=n*(.09-.16*Math.sin(x*_))*i,a.rotation.z+=n*(x-.5)*.46*(1+c*.1),a.position.y+=n*(x-.5)*.49}}function bt(a,r){let n=[];for(let l=0;l<2;l++){let i=a(),o=a(i),x=[],c=[],u=l?80:70;for(let p=0;p<u;p++){let g=a(o),s=p*Me/u,h=[3235828,2383328,2383328,5605114,8890108,3238128][p%6],t=r(g,"Vane",p%10<2?1:0,p%10<2?14217215:h),d=W(r(g,"Diode",6,p%5?10084351:15663103),-.315,0,.034,0,0,0);x.push({r:g,b:t,v:s,tip:d})}for(let p=0;p<3;p++){let g=r(i,"Wire",p===2?6:1,[4492799,10537983,2050508][p]);g.scale.setScalar([.765,.785,1.391][p]),g.position.z=p===2?-.12:.022;let s=W(r(i,"Bead",6,10092543));s.scale.setScalar(p===2?.56:.35),c.push({rail:g,dot:s})}n.push({t:i,spin:o,slats:x,tracks:c})}return{light:he(6082303,10799871),update(l,i,o,x){n.forEach(({t:c,spin:u,slats:p,tracks:g},s)=>{let h=s?1:-1,t=l+h*.71;ie(c,i,o,x,h,s?1.091:1.131,h*.308,s?.85:.975,t),c.rotation.set(-.37+.13*k(t)+o.y*.086,h*(.24+.124*T(t*2)+o.x*.07),h*.42+.11*T(t)+o.s*.14,"ZYX");let d=o.board;if(le(c,o,h,-h,i),u.rotation.z=h*t+(d?h*d.move*3.04:0),d){let m=s?N(1.02,1.11,i):1-N(1.11,1.2,i),e=o.drivers?.[s],f=e||d.items[s],v=N(.146+.044*s,b(.72,.504,m),d.t),w=k(_*v),R=N(b(.648,.354,m),b(.837,.653,m),d.t);ze(c,f.px,f.py,-.63,(e?e.size:f.d)*1.23,v,0,h*-.47,-h*.16),c.scale.multiplyScalar(1-.89*R),R>.999&&(c.position.z=-30),c.position.y+=w*h*.294,c.scale.multiplyScalar(1+.037*w)}for(let{r:m,v:e,tip:f}of p){let v=k(4*e+3*t),w=.5+.5*k(e*3-2*t),R=.5+.5*T(e*2+t),y=1.047+.039*v;W(m,T(e)*y,k(e)*y,.13*v+.036*T(4*t-e*2),1.355+.182*k(2*t-2*e),-.62+.78*R,e),m.scale.set(.72+.335*w+.04*v,.77+.21*R,.7+.25*w),f.position.z=.032}g.forEach(({rail:m,dot:e},f)=>{let v=.1*f+t*(f===2?-2:1),w=m.scale.x;e.position.set(T(v)*w,k(v)*w,m.position.z)})})}}}function wt(a,r){let n=[];for(let l=0;l<2;l++){let i=a(),o=[],x=[16243615,16772560,16772560,16772036,16770482,16772052,10206463,9351167,4092671,2843641,1658863,1197269,669071,1388137,863349,1320537,1388405,1650790,1650279];for(let c=0;c<19;c++){let u=a(i),p=x[l?18-c:c];r(u,"Fold",3,p);for(let s=0;s<3;s++)W(r(u,"Ribbon"+s,4,16760392),0,0,.0082);(c+2*l)%4===1&&(W(r(u,"Star",4,16762470),1.555,0,.009).scale.setScalar(.293),W(r(u,"Seam",4,16768135),1.555,0,.01).scale.setScalar(.497));let g=.105;W(r(u,"Crease",4,15051090),1.33,1.33*Math.tan(g),.004,0,0,g),o.push(u)}n.push({t:i,folds:o})}return{light:he(10399463,16640448),update(l,i,o,x){n.forEach(({t:c,folds:u},p)=>{let g=p?1:-1,s=l+.71*g,h=ne(i);ie(c,i,o,x,g,b(1.39,1.305,h),-g*.397,b(.691,.805,h),s),c.rotation.set(.06+.122*k(s)+o.y*.083,.127*g+.09*T(s)+o.x*.094,(p?_:0)+b(-.58,-.235,h)+.159*k(s)+o.s*.112,"ZYX"),le(c,o,g,g,i);let t=.616+.319*k(s)+.073*k(2*s),d=o.board;if(d){let e=N(.023,.227,d.t),f=N(.126,.431,d.t),v=k(_*f);t=b(t,1.34,e)*(1-.79*f),c.position.z-=.42*e,c.position.x+=g*i*(.126*e-.135*v+.44*f),c.rotation.z+=g*(-.344*e+.81*f),c.scale.multiplyScalar(1-.54*f)}let m=2*Math.atan(Math.tan(.105)*T(t));u.forEach((e,f)=>{e.rotation.set((f%2?-1:1)*t,0,(f-9)*m,"ZYX");let v=d?N(.12+f*.005,.344+f*.005,d.t):0;e.scale.setScalar(re(1e-4,1-v)),e.position.y=(f-9)*.022*v})})}}}function Mt(a,r){let n=a(),l=a(),i=a(n),o=a(l),x=a(n),c=[],u=[],p=[],g=[];r(i,"Dawn",2,40050);for(let s=0;s<7;s++)c.push(r(i,"Wave"+s,2,s<3?33885:27995));r(o,"Sun",6,16750119);for(let s=0;s<16;s++)u.push(r(o,"Ray"+s,2,[16732942,16739095,15677709,16737801][s%4]));r(x,"Moon",2,9201911);for(let s=0;s<6;s++){let[h,t,d]=ue.hours["Rain"+s];p.push(W(r(x,"Rain"+s,2,11175167),h-2.25,t,d))}for(let s=0;s<6;s++)g.push(r(s%2?n:l,"Dew",8,[16772534,11729118,16759138,13285887,10410751,9040089][s]));return{light:he(16318432,16773087),update(s,h,t,d){let m=ne(h);ie(n,h,t,d,-1,1.059,b(1,.43,m),.967,s),ie(l,h,t,d,1,1.042,-b(1,.36,m),1.019,s+_);let e=s+.4;W(i,.1+.04*k(e),.08+.05*T(e),.11,.11+.16*k(e*2)+.09*t.y,.42+.27*k(e)+t.x*.18,-.19+.16*k(s)+t.s*.13),i.scale.setScalar(b(.939,.994,m)),W(x,.27,b(-1.11,-xe(1.41,1.11/n.scale.x)+.048*T(s),m),.15-.09*k(e),-.26+.14*T(e),.24+.32*k(e)-t.x*.11,-.16+.24*T(2*e)),x.scale.setScalar(b(.32,.427,m)),W(o,0,.015+.04*k(s),.12,.38+.2*T(e)+t.y*.1,-.39+.13*T(e*2)+t.x*.14,.28+.39*k(s)+.135*k(s*2)+t.s*.12),n.rotation.z=l.rotation.z=0,le(n,t,-1,1,h),le(l,t,1,-1,h);let f=t.board,v=[i,o,x];if(o.scale.setScalar(1),f)for(let y=0;y<3;y++){let z=v[y],S=y===1?l:n,C=f.items[y],E=C.land,I=S.scale.x,B=C.axis,O=C.fit,U=z.rotation,Z=U.z,G=k(_*B),Q=k(_*E),P=y===2?N(.32,.476,f.t):B,D=b(b(.027,.108,N(.36,.86,h)),-.126,m),L=z.position,A=S.position.x+L.x*I,V=S.position.y+L.y*I,M=b(L.z*I,0,B)+G*(y===2?-.38:.352)+.126*(B-O),F=1-M/6.5,j=b(.016+(y===1?-.042:0),C.py,O),fe=b(.615*h*(y-1),C.px,O),oe=b(A,fe*F,B)+G*h*(y===2?.107:y===1?-.071:.042),ae=b(V,j*F,P)+G*(y===2?D:y===1?b(-.123,.13,m):.12),se=N(.236,.321,f.t)*(1-N(.401,.464,f.t)),$=y===2?b(-.553,.538,f.above):b(.349,-.32,f.above),ee=y===0?ae:b(ae,$*F,se);L.set((oe-S.position.x)/I,(ee-S.position.y)/I,M/I);let Y=Z*(1-E)+(y===1?_*.5*B:y===2?.211*G:-.074*G);U.set(U.x*(1-E)+(y-1)*Q*.36,U.y*(1-E)+(y===1?.408:-.29)*Q,Y,"ZYX");let q=xe(.213*h,.327)*(y===0?1.08:1),at=b(z.scale.x*I,b(q,C.d,O)*F,N(.078,.921,B))*(1-.128*G)*(1-.17*se*N(1.44,2.335,h));z.scale.setScalar(re(1e-4,at/I)),z.scale.z*=1-.988*E,z.userData.fade=C.ink}else for(let y of v)y.userData.fade=0;let w=f?f.items.map(y=>1-y.land):[1,1,1];c.forEach((y,z)=>{y.position.z=(.005+.081*k(3*e-z*.57))*w[0],y.position.x=.049*T(3*e-z*.63)*w[0]}),u.forEach((y,z)=>{let S=(z+.5)*Me/16,C=.5+.5*k(3*s+z*_*.25),E=(.04+.075*C)*w[1];y.position.set(E*T(S),E*k(S),.156*(C-.42)*w[1]),y.scale.z=.91+.64*C}),p.forEach((y,z)=>{y.position.z=.093*k(2*e-z*.48)*w[2]});let R=[[.05,1.37,.73],[1.02,.916,.47],[-.86,.97,.43],[.91,-.78,.56],[.73,1.07,.31],[.384,-1.1,.23]];g.forEach((y,z)=>{let[S,C,E]=R[z];y.position.set(S+.052*k(2*e+z),C+.087*T(2*e+z*2),.271+.091*T(s+z)),y.scale.setScalar(E*(1+.06*k(s*3+z))*(f?re(1e-4,1-N(.196,.603,f.t)):1)),f?.t>=.603&&(y.position.z=-50);let I=f?.carry;if(I?.pump&&z<3){let B=f.items[z],O=I.pump,U=N(.037+z*.064,.835+z*.047,I.time),Z=k(_*U),G=y.parent,Q=b(B.px,O.px,U)+(.096+z*.045)*Z,P=b(B.py,O.py,U)+(.19-z*.162)*Z;y.position.set((Q-G.position.x)/G.scale.x,(P-G.position.y)/G.scale.x,.04),y.scale.setScalar(re(.001,xe(.414,.388*h)*(.58+.51*Z)/G.scale.x))}})}}}function zt(a,r){let n=[];for(let l=0;l<2;l++){let i=a(),o=a(i),x=a(i),c=a(i),u=[],p=a(i);r(o,"Housing",0,1515826),W(r(p,"Sleeve",1,7375276),0,0,-.213),W(r(x,"Scale",1,7240848),0,0,.186),W(r(x,"Lip",6,l?6020606:12751103),0,0,.218).scale.setScalar(1.105);let s=W(r(c,"Coating",5,4668829),0,0,.16),h=W(r(c,"Lip",1,12571903),0,0,.129);W(r(o,"Scale",0,4346480),0,0,-.142);for(let d=0;d<68;d++){let m=Me*d/68;W(r(o,"Knurl",1,9280175),.995*T(m),.995*k(m),.01,0,0,m);let e=W(r(x,"Index",d%17===0?6:1,d%17===0?16742168:14806778),.925*T(m),.925*k(m),.211,0,0,m-_/2);e.scale.y=d%4?.35:.794}let t=a(c);for(let d=0;d<12;d++){let m=a(t),e=d*Me/12;m.rotation.z=e;let f=r(m,"Blade",9,[3490404,4346998,3160411,4411766][d%4]);u.push(f)}n.push({t:i,barrel:o,plane:x,front:c,blades:u,rear:p,iris:t})}return{light:he(6648319,8359109),update(l,i,o,x){n.forEach(({t:c,barrel:u,plane:p,front:g,blades:s,rear:h,iris:t},d)=>{let m=d?1:-1,e=l+m*.88,f=.5+.5*T(2*e);ie(c,i,o,x,m,1.031,-m*.29,(d?.893:1.002)*b(1.18,1,ne(i)),e),c.rotation.set(-m*.19+.092*k(e)+o.y*.08,-m*(.36+.21*k(e))+.08*o.x,.09*T(2*e)+o.s*.08,"ZYX");let v=o.board;le(c,o,m,m,i);let w=v?N(.198+.061*d,.652+.028*d,v.t):0;if(v){let R=k(_*w),y=v.lens;ze(c,y.px,y.py,d?.024:-.416,y.d*(d?1.004:1.08),w,-.044,-.287,0),c.position.y-=m*.23*R,c.rotation.z+=m*R*.231}h.position.z=-.184-.55*f,u.rotation.z=e,g.position.z=.072+.211*f,p.position.z=g.position.z+.209,p.rotation.z=k(e)*.48,t.rotation.z=e+.3*k(e)+w*2.74,v&&(g.position.z*=1-w,p.position.z*=1-w),d===1&&(p.rotation.z-=w*2.36),s.forEach((R,y)=>{let z=.018*k(3*l+m),S=v?k(_*N(.269,.804,v.t)):0;R.position.set(0,0,.345+.003*y),R.rotation.z=z+S*.31,R.scale.set(1,1,.83)})})}}}function Rt(a,r){let n=[];for(let l=0;l<2;l++){let i=a(),o=a(i),x=a(o),c=l?16738343:13827897,u=l?16379867:5662917,p=W(r(o,"Stem",6,c),0,0,.28),g=W(r(o,"Piston",0,l?15681552:10668049),0,0,.157),s=W(r(o,"Coil",1,16763766),0,0,-.14),h=W(r(o,"Tray",0,l?14867925:2370664),0,0,-.62),t=W(r(o,"Housing",1,l?16768954:11851775),0,0,.021);for(let m of[-1,1])W(r(o,"Pin",4,16760949),.25*m,-.035,-.8);r(x,"Cap",7,c),W(r(x,"Inset",0,u),0,0,-.338);for(let m=0;m<3;m++)W(r(x,"Dash",7,l?16771261:1649732),-.166+m*.167,0,.281,0,0,-.38);let d=[];for(let m=0;m<3;m++){let e=a(i);r(e,"Cap",7,u),W(r(e,"Inset",0,l?16430464:1252935),0,0,-.34),d.push(e)}n.push({side:i,t:o,cap:x,cross:p,middle:g,cover:t,spring:s,companions:d})}return{light:he(8364543,11190271),update(l,i,o,x){n.forEach(({side:c,t:u,cap:p,cross:g,middle:s,cover:h,spring:t,companions:d},m)=>{let e=m?1:-1,f=l+.54*e,v=ne(i);ie(c,i,o,x,e,b(.716,.866,v),e*.142,b(.622,.723,v),f),c.position.y=b(e*(.86+.084*x+.018*k(f)),c.position.y,v),c.position.x=b(e*i*(.635+.162*x),c.position.x,v),c.rotation.z=(e>0?2.497:-.195)*(1-v);let w=.5+.5*T(f*2),R=Math.pow(w,3.9);W(u,-.027*e,-.213+.033*k(f),0,-.982+.091*T(f)+o.y*.13,.2*e-.114*k(f)+o.x*.14,.246*e+.1*k(f)+o.s*.08),le(c,o,e,e,i);let y=o.board,z=y?.items[m],S=y?N(.095+.06*m,.474+.057*m,y.t):0,C=z?.dock||0;if(y){let I=k(_*C),B=e*.448*i*N(.982,1.138,i),O=b(m?-.369:.184,-.093,N(1.09,1.245,i));ze(c,B,O,.12,xe(i*.482,.426)*b(.692,1,v),S,0,0,0),ze(c,z.px,z.py,0,z.d*2/1.145,C,0,0,-z.angle),c.position.y+=I*(m?.112:.12),c.position.x+=I*(m?.059:-.026)*i;let U=C,Z=k(_*S);u.position.x*=1-S,u.position.y=b(u.position.y,-.21,S)*(1-C),u.rotation.x=b(b(u.rotation.x,-.97,S),0,C),u.rotation.y=b(b(u.rotation.y,e*.42,S),0,U),u.rotation.z=b(b(u.rotation.z,e*.18,S)+e*.55*Z,0,U)}let E=y?b(R,C,S):R;if(p.position.z=.762+.615*(1-E),p.rotation.z=.041*k(f),g.position.z=.29+.207*(1-E),s.position.z=.146+.207*(1-E),h.position.z=.033+.024*(1-E),t.position.z=-.241+.122*(1-E),t.scale.z=.78+.31*(1-E),y){let I=k(_*C);p.position.z+=.418*S*(1-C),p.rotation.z=p.rotation.z*(1-C)+.357*e*I,c.scale.z*=1-.958*C,c.scale.multiplyScalar(1-.997*z.impact)}d.forEach((I,B)=>{let O=[[.946,1.161,-.42,.72],[.66,-1.394,-.63,.74],[-.46,1.581,-1.05,.36]][B];I.scale.setScalar(re(1e-4,v*O[3]*(1-S))),W(I,O[0]*e,O[1]+.084*k(f+1.2*B),O[2],-.76+.264*T(f+B),.33*e+.32*T(f),.42*k(f+B))})})}}}var Ie={pulse:bt,crease:wt,hours:Mt,optic:zt,stroke:Rt};var St={Foil:[0,0,0],Print:[1.5,0,0]},Re;async function kt(a,r){return Re||(Re=(async()=>{let n=new AbortController,l=setTimeout(()=>n.abort(),14e3);try{let i=await fetch(new URL("./imprint63.glb",import.meta.url),{signal:n.signal});if(!i.ok)throw Error("No geometry");return De(await i.arrayBuffer(),"imprint63")}finally{clearTimeout(l)}})().catch(n=>{throw Re=null,n})),Ke(a,await Re,r)}var Ct=Object.fromEntries(we.map(a=>[a.name,a.stow])),Pt=`
 varying vec3 nrm;
 varying vec3 paint;
 varying vec3 pos;
 varying vec3 part;
 uniform float mode;
 uniform float time;
 void main(){
   mat4 transform=modelViewMatrix * instanceMatrix;
   mat3 m=mat3(transform);
   vec3 fn=normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
   nrm=normalize(m*fn);
   vec3 vpos=position;
   if(mode>8.5){
     float r=length(position.xy);
     float z=.163+.132*sin(time*2.);
     vpos.xy=position.xy*(1.+z*max(0.,.806-r)/max(.00001,r*.571));
   }
   vec4 p=transform*vec4(vpos,1.);
   pos=p.xyz;
   part=position;
   paint=instanceColor;
   gl_Position=projectionMatrix*p;
 }
`,Et=`
 // Studio light cards, elliptical edge strips and a moving specular return.
 // The palette is authored in output-referred sRGB and the shader outputs sRGB.
 varying vec3 nrm;
 varying vec3 paint;
 varying vec3 pos;
 varying vec3 part;
 uniform vec3 uKey;
 uniform vec3 uRim;
 uniform vec3 uSky;
 uniform float mode;
 uniform float time;
 uniform float mouse;
 uniform float print63;
 float sat(float a){return clamp(a,0.0,1.0);}
 float ramp(float a, float w){return 1.0-smoothstep(0.0,w,abs(a));}
 float gloss(vec3 v,vec3 l,float w){return pow(sat(dot(v,normalize(l))),w);}
 float hash(vec2 uv){return fract(52.982*fract(dot(uv,vec2(.06711056,.00583715))));}
 vec3 thin(float u){return .48+.52*cos(u*6.28318+vec3(-.2,1.8,3.9));}
 void main(){
   vec3 N=normalize(nrm);
   if(!gl_FrontFacing)N*=-1.;
   vec3 V=normalize(-pos), R=reflect(-V,N);
   float NoV=sat(dot(N,V)), rim=1.-NoV, edge=pow(rim,2.9);
   vec3 key=normalize(uKey);
   float day=dot(N,key)*.5+.5;
   float beam=(.24+R.z)*.39+R.y+.24*R.x;
   float tilt=R.x*.78+R.y*.34+.31*R.z;
   float line=R.y-.29*R.x;
   float horizon=.5+.5*sin(3.8*R.y+1.42*R.x-2.23*R.z);
   float wash=.5+.5*cos(4.79*R.x+2.8*R.y+.59*R.z+mouse*.27);
   float broad=gloss(R,key,5.);
   float soft=gloss(R,vec3(-.69,.72,.84),12.);
   float strip= .77*ramp(beam-.72,.33)+.88*ramp(tilt+.65,.075)+.43*ramp(tilt+.51,.018);
   float bar = ramp(line+.62,.16)+.87*ramp(line+.775,.021);
   float floorReflect=1.-smoothstep(-.99,-.2,N.y);
   float grain=hash(gl_FragCoord.xy)-.5;
   vec3 bright=vec3(1.,.986,.96);
   vec3 base=paint;
   float slide=sin(time)*.25;
   float bounce=.5+.5*sin(part.x*2.64+part.y*.42+2.54+slide);
   float strip2=0.26*ramp(tilt+.21*part.x-.073*part.y-.15,.05);
   float lightbox=smoothstep(-.05,.37,R.z)*(.28+.34*bounce);
   
   float contrast=clamp(length(base)*.74,0.,1.);
   vec3 fill = mix(uSky*.45,uSky,day);
   vec3 light = bright*strip+uRim*bar;
   float micro = .018;
   vec3 color;
   if(mode<.5){ // Anodised metal
     float level=.28+.35*day+.12*horizon+.19*wash;
     color=base*level+uRim*(.026+.13*floorReflect);
     color*=.51+.49*smoothstep(-.6,.18,line+.12);
     color+=base*soft*.54+bright*.39*pow(broad,3.);
     color=mix(color,light*.9+color*.5,sat(strip+bar)*.85);
     color+=uRim*.45*edge+base*rim*.27+.092*base*ramp(length(part.xy)-.38,.11);color*=.93+.19*part.x;
   }else if(mode<1.5){ // Polished cold silver
     float g=.12+.45*horizon+.25*wash;
     g+=.225*ramp(.19+tilt,.20)+.14*NoV-.18*ramp(beam+.1,.13);
     color=base*g*(.62+.38*day);
     color=mix(color,uRim*.52+.02,clamp(.20+R.y*.18,0.,1.)*(1.-contrast*.4));
     color+=light*.84+bright*.46*soft + uRim*edge*.72;
     color+=uRim*.11*ramp(tilt-.19,.05);
   }else if(mode<2.5){ // Tinted clear coat. Opposing studio strips and thick grazing edges.
     vec3 hue=mix(uSky,base,.78);
     float flute=smoothstep(.38,1.,rim);
     color=base*(.58+.36*day+.18*horizon)+.09*hue;
     color*=.72+.28*smoothstep(-.42,.5,N.y+.3*R.x);
     color=mix(color,base*.4+uRim*.12,flute*.78);
     color*=.84+.135*bounce+.07*abs(part.z*8.);color+=.21*base*ramp(.8*part.x-.51*part.y-.5-slide,.41)+strip2*.3;
     color+=uSky*.18*floorReflect+.17*soft+light*.39+bright*pow(broad,6.)*.92;
     color+=pow(rim,4.)*(.88*bright+.3*uRim)+ramp(rim-.5,.081)*.125*uRim;
     color+=uRim*.12*ramp(beam-.11,.025);
     micro=.011;
   }else if(mode<3.5){ // Pulp and vellum
     float depth=clamp(.54+.52*dot(N,key)+.17*N.y,.28,1.08);
     float foldShade=.46+.54*smoothstep(.47,2.19,part.x);
     float foldVary=(.83+.17*smoothstep(.0,.21,abs(part.y)));
     color=base*(.32+.52*depth+.17*dot(N,normalize(vec3(.17,.67,.85))))*foldShade*foldVary+uSky*.052+vec3(.025,.018,0)*floorReflect;
     color+=.096*base*ramp(part.x+.2*part.y-1.81-slide,.34);
     color+=.047*bright*soft+.13*rim*rim*base;
     micro=.036;
   }else if(mode<4.5){ // Hot-stamped foil
     float leaf=.45+.24*wash+.15*horizon+.18*N.y+.125*bounce;
     color=base*leaf+vec3(1.,.81,.41)*(.49*strip+.37*bar+.2*soft);
     color+=bright*(.16*pow(broad,3.)+.44*edge);
     color+=vec3(1.,.84,.40)*ramp(.42*part.x+.72*part.y-.78-slide,.14)*.51;micro=.028;
   }else if(mode<5.5){ // Anti-reflection coating, layer below the outer rim
     vec2 uv=part.xy;
     float t=length(uv);
     float iso=t+.09*(R.y+R.x)+.04*sin(time);
     vec3 film=thin(iso*.59+.25*R.x+.115*sin(time));
     float aperture=.38+.048*sin(time+.62);
     float ring=smoothstep(aperture,aperture+.19,t);
     color=base*.246+vec3(.008,.012,.024)+film*(.027+.36*ring);
     color+=uRim*(.16+.36*wash)*ring*.62;
     color+=thin(iso+.22)*(.21*ramp(t-.64,.014)+.14*ramp(t-.675,.005));
     color+=.37*thin(iso+.07)*gloss(R,vec3(-.32,.44,.85),36.);
     color+=bright*.64*ramp(tilt-.6,.09)*sat(R.y+.04)+edge*.45*uRim;
     color+=.28*uRim*ramp(beam-.17,.04)+.21*thin(iso+.17)*ramp(t-.18,.021)+.12*thin(iso)*ramp(t-.125,.024);
     micro=.012;
   }else if(mode<6.5){ // luminous enamel
     color=base*(.66+day*.38)+.08*base*wash+.42*edge*bright+.25*soft+.19*light;
   }else if(mode<7.5){ // frosted keycaps
     color=base*(.60+.4*day+.18*N.y)+uSky*.056+.031*soft+.22*edge*uRim;
     color*=.97+.11*part.z+.084*part.y-.036*part.x; color+=.052*pow(broad,4.)+.038*light+.094*pow(lightbox,1.3);
     micro=.029;
   }else if(mode>8.5){ // satin aperture
     float r=length(part.xy);
     color=base*(.48+.47*smoothstep(.196,.74,r))+.063*thin(r+R.y*.12);
     color+=.125*uRim*ramp(r-.247,.028);
     color+=.023*ramp(r-.674,.09);
     micro=.037;
   }else{ // lens bead
     vec3 spectral=thin((R.y+R.x)*.51+.2*sin(time));
     color=base*(.51+.22*day+.18*horizon)+uSky*.165+spectral*.079;
     color+=.84*pow(soft,3.)+bright*.72*pow(broad,12.)+light*.42+.67*bright*edge;
   }
   #ifdef ENAMEL_MARK
     // Limit broad face glare on the mint mark. The relief still takes a
     // narrow white highlight, while the face holds the printed hue.
     float tea=smoothstep(.14,.38,base.g-max(base.r,base.b*.655));
     vec3 ink=base*(.728+.095*wash+.188*day+.056*part.y);
     vec3 enamel=ink+.068*bright*strip+.071*vec3(.59,1.,.91)*lightbox+.055*uSky*rim;
     color=mix(color,enamel,(.242+.532*tea)*(1.-smoothstep(.23,.89,rim)));
   #endif
   color+=grain*micro;
   gl_FragColor=vec4(clamp(color,0.,1.),1.-print63);
 }
`,Lt=a=>new pe((a>>16)/255,(a>>8&255)/255,(a&255)/255),We=new Map,ce={time:{value:0},mouse:{value:0},uKey:{value:null},uRim:{value:null},uSky:{value:null}};function Nt(a,r){let n=a+(r?20:0);return We.has(n)||We.set(n,new J({vertexShader:Pt,fragmentShader:Et,defines:r?{ENAMEL_MARK:1}:{},toneMapped:!1,side:K,transparent:r,forceSinglePass:r,uniforms:{...ce,mode:{value:a},print63:{value:0}}})),We.get(n)}function De(a,r){let n=new DataView(a),l=n.getUint32(12,!0);if(n.getUint32(0,!0)!==1179937895||n.getUint32(4,!0)!==2||n.getUint32(8,!0)!==a.byteLength)throw Error("Model unavailable");let i=JSON.parse(new TextDecoder().decode(new Uint8Array(a,20,l))),o=l+28,x=u=>{let p=i.accessors[u],g=i.bufferViews[p.bufferView],s=p.type==="VEC3"?3:1,h={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[p.componentType];if(!h||g.byteStride||g.buffer!==0)throw Error("Model layout");let t=new h(a,o+(g.byteOffset||0)+(p.byteOffset||0),p.count*s);return new Ce(r==="house63"&&s===3?t.slice():t,s)},c={};for(let u of i.nodes){let p=i.meshes[u.mesh].primitives[0],[g,s,h]=(r==="house63"?Ct:r==="imprint63"?St:ue[r])[u.name],t=new Pe;t.setAttribute("position",x(p.attributes.POSITION)),t.setAttribute("normal",x(p.attributes.NORMAL)),t.setIndex(x(p.indices)),u.translation&&t.translate(...u.translation),t.rotateX(Math.PI/2),t.translate(-g,-s,-h),c[u.name]=t}return c}function It(a,r){let n=new te,l=new H,i=new Map,c=a((t=l)=>{let d=new H;return t.add(d),d},(t,d,m,e)=>{let f=d+"-"+m;i.has(f)||i.set(f,{mode:m,mesh:r[d],items:[]});let v=i.get(f),w=new Ue;return t.add(w),w.tint=Lt(e),v.items.push(w),w});for(let t of i.values()){let d=a===Ie.hours&&t.mode!==8,m=t.draw=new _e(t.mesh,Nt(t.mode,d),t.items.length);d&&(t.plate=t.items[0].parent,m.onBeforeRender=()=>{m.material.uniforms.print63.value=t.plate.userData.fade||0,m.material.uniformsNeedUpdate=!0}),m.frustumCulled=!1,m.instanceMatrix.setUsage(Te),t.items.forEach((e,f)=>m.setColorAt(f,e.tint)),n.add(m)}let u={prepared:!1,task:null,disposed:!1};async function p(t){let d=new AbortController,m=setTimeout(()=>d.abort(),12e3);try{let e=await fetch(new URL("./house63.glb",import.meta.url),{signal:d.signal});if(!e.ok)throw Error("Artwork unavailable");return De(await e.arrayBuffer(),t)}finally{clearTimeout(m)}}function g(t){t.root.traverse(d=>{d.isMesh&&(d.geometry.dispose(),d.material.uniforms?.atlas?.value?.dispose(),d.material.dispose())})}function s(t){if(!(u.prepared||u.disposed||!["crease","pulse"].includes(t)))return u.task||(u.task=(t==="pulse"?$e():Qe(p)).then(d=>{if(u.disposed){g(d);return}d.root.visible=!1,n.add(d.root),u.object=d,u.prepared=!0}).finally(()=>{u.task=null})),u.task}function h(t,d,m,e){let f=c.light;ce.uKey.value=f[0],ce.uRim.value=f[1],ce.uSky.value=f[2],ce.time.value=t,ce.mouse.value=m.x,f[0].set(-.57+.83*Math.sin(t)+m.x*.26,.8+.16*Math.cos(t),.72+.37*Math.cos(t)),u.object?.update(m.board,t,m),c.update(t,d,m,e),l.updateMatrixWorld(!0);for(let v of i.values())if(v.plate&&(v.draw.visible=!(v.plate.userData.fade>=.999)),!!v.draw.visible){for(let w=0;w<v.items.length;w++)v.draw.setMatrixAt(w,v.items[w].matrixWorld);v.draw.instanceMatrix.needsUpdate=!0}}return{world:n,update:h,extra:u,enable:s,period:c.period,free(){u.disposed=!0,u.object&&g(u.object);for(let t of i.values())t.draw.dispose();for(let t of Object.values(r))t.dispose()}}}var Wt={pulse:12,crease:16,hours:24,optic:18,stroke:12},Se=new Map;function Dt(a){if(!Object.hasOwn(ue,a))return Promise.reject(new Error("Chapter unavailable"));if(!Se.has(a)){let r=new URL("chapter-"+a+"-62.glb",import.meta.url),n=new AbortController,l=setTimeout(()=>n.abort(),15e3),i=fetch(r,{signal:n.signal}).then(o=>{if(!o.ok)throw Error("Asset missing");return o.arrayBuffer()}).then(o=>It(Ie[a],De(o,a))).catch(o=>{throw Se.delete(a),o}).finally(()=>clearTimeout(l));Se.set(a,i)}return Se.get(a)}function Bt(a,r){let n=new de({canvas:a,context:r,antialias:!0,alpha:!0,powerPreference:"low-power",preserveDrawingBuffer:!1,stencil:!1});n.setClearColor(0,0);let l=new ye(2*Math.atan(1/6.5)*180/Math.PI,1,1,25);l.position.z=6.5;let i=0;return{size(o,x,c=!1){let u=c&&i?Math.max(o,a.width):o,p=c&&i?Math.max(x,a.height):x;(a.width!==u||a.height!==p||!i)&&n.setSize(u,p,!1),n.setViewport(0,p-x,o,x),n.setScissor(0,p-x,o,x),n.setScissorTest(u!==o||p!==x),i!==o/x&&(i=o/x,l.aspect=i,l.updateProjectionMatrix())},draw(o,x,c,u=0){o.update((x-Math.floor(x))*Math.PI*2,i,c,u),n.render(o.world,l)},free(){n.dispose()}}}var tt={cabinet:"cabinet61",tea:"scent61-tea",yuzu:"scent61-yuzu",wood:"scent61-wood"},{degToRad:ot,lerp:At}=ke;function Vt(a,r){let n=new de({canvas:a.canvas,context:a,antialias:!0,alpha:!0,powerPreference:"low-power"});n.setClearColor(0,0),n.outputColorSpace=Ve,n.toneMapping=Ae,n.shadowMap.enabled=!0,n.shadowMap.type=Be;let l=n.domElement,i=new te,o=new ye(23,1,.5,70);l.className="s61-canvas",l.setAttribute("aria-hidden","true"),l.addEventListener("webglcontextlost",r,{once:!0});let x=new ge,c=new je(n),u=new Ze,p=new He(16251647,13293040,.61),g=c.fromScene(u,.026);i.environment=g.texture,c.dispose(),u.dispose();let s=new H,h=new H,t=e(16774110,1.68,[-4.2,7.4,6.6]),d=e(14281471,2.2,[5.9,5,-3.93]),m=e(16317439,.48,[3.3,3.7,4.6]);t.castShadow=!0,Object.assign(t.shadow.camera,{left:-5.6,right:5.6,top:5.6,bottom:-5.6,near:.5,far:24}),t.shadow.camera.updateProjectionMatrix(),t.shadow.mapSize.set(1024,1024),t.shadow.bias=-18e-5,t.shadow.normalBias=.009,t.shadow.radius=2.7,h.add(p),i.add(s,h);function e(P,D,L){let A=new qe(P,D);return A.position.set(...L),A.target.position.set(0,1.15,0),h.add(A,A.target),A}let f=new Map,v=null,w=null,R=null,y=0,z=null,S=null,C=0,E=!0,I=0,B=0;async function O(P){if(!Object.hasOwn(tt,P))throw Error("Model not available");if(f.has(P))return f.get(P);let D=x.loadAsync(new URL(tt[P]+".glb",import.meta.url).href).then(({scene:L})=>{let A=new Set;return L.traverse(V=>{if(V.isMesh){V.castShadow=!0,V.receiveShadow=!0;for(let M of[V.material].flat())if(!A.has(M)){if(A.add(M),P==="cabinet")/^(05|06|07) /.test(M.name)&&Object.assign(M,{roughness:.26,metalness:.72,envMapIntensity:1.68}),/^(01|02|03) /.test(M.name)&&(M.color.multiplyScalar(1.15),M.roughness=.54,M.envMapIntensity=.84);else{V.castShadow=!1,V.receiveShadow=!1;let F=M.name;/^05  /.test(F)?(Object.assign(M,{transmission:0,opacity:.18,transparent:!0,depthWrite:!1,side:0,roughness:.063,metalness:.25,envMapIntensity:1.31,clearcoat:1,clearcoatRoughness:.117}),M.onBeforeCompile=j=>{j.fragmentShader=j.fragmentShader.replace("#include <opaque_fragment>",`
                 float cosine61 = max(0., dot(normalize(normal),normalize(vViewPosition)));
                 float edge61 = pow(1. - cosine61,1.3);
                 float stripe61 = abs(normal.x);
                 float key61 = smoothstep(.22,.45,stripe61)*(1.-smoothstep(.48,.69,stripe61));
                 float dark61 = smoothstep(.73,.84,stripe61)*(1.-smoothstep(.9,.98,stripe61));
                 float cut61 = 1. - smoothstep(.0,.086,cosine61);
                 outgoingLight = mix(outgoingLight,vec3(.014,.063,.061),.44+dark61*.49);
                 outgoingLight += vec3(1.2,1.31,1.2)*(edge61*.37+key61*.53);
                 outgoingLight = mix(outgoingLight,vec3(.081,.16,.145),cut61*.88);
                 diffuseColor.a=clamp(.072+.45*edge61+.225*key61+.37*dark61,.0,.88);
                 #include <opaque_fragment>`)},V.renderOrder=2):/^Scent /.test(F)?(Object.assign(M,{transmission:0,transparent:!1,opacity:1,depthWrite:!0,roughness:.139,envMapIntensity:.408,clearcoat:1,clearcoatRoughness:.12,metalness:.04}),M.color.set({tea:5549712,yuzu:16563200,wood:138851}[P])):/^Wrap /.test(F)?(Object.assign(M,{transmission:0,transparent:!1,opacity:1,side:0,alphaTest:.31,depthWrite:!0,toneMapped:!1,roughness:.84,metalness:0,envMapIntensity:.16}),M.color.set(16777215),"specularIntensity"in M&&(M.specularIntensity=.11),M.onBeforeCompile=j=>{j.fragmentShader=j.fragmentShader.replace("#include <opaque_fragment>",`
                 float read61 = max(0.,dot(normalize(normal),normalize(vViewPosition)));
                 float rim61 = smoothstep(.4,.88,read61);
                 vec3 print61 = diffuseColor.rgb*(.56+.395*rim61);
                 outgoingLight = mix(print61,clamp(outgoingLight,vec3(.0),vec3(1.)),.14);
                 #include <opaque_fragment>`)},V.renderOrder=1):/^(PRINT|LIGHT)/.test(F)?(M.transmission=0,M.transparent=!0,M.opacity=1,M.depthWrite=!1,M.side=0,M.toneMapped=!1,M.roughness=1,M.envMapIntensity=.18,M.metalness=0,F.startsWith("LIGHT")?(M.color.set(16775133),M.emissive.set(16776179),M.emissiveIntensity=.71):P==="wood"?(M.emissive.set(16776180),M.emissiveIntensity=.63):(M.emissiveIntensity=0,M.color.set(2831660),"specularIntensity"in M&&(M.specularIntensity=0)),V.renderOrder=3):/^(07|Glaze|Chroma) /.test(F)?Object.assign(M,{transmission:0,roughness:.198,metalness:.108,envMapIntensity:.9}):/^(01|02) /.test(F)&&(M.roughness=.141,M.metalness=.95,M.envMapIntensity=1.27)}M.map&&(M.map.anisotropy=Math.min(6,n.capabilities.getMaxAnisotropy()))}}}),P!=="cabinet"&&L.traverse(V=>{V.name.startsWith("PRESS")&&(L.userData.cap=V)}),L}).catch(L=>{throw f.delete(P),L});return f.set(P,D),D}function U(P){let D=P==="wood";i.environmentIntensity=E?.58:D?.57:.68,n.toneMappingExposure=E?1.08:D?.85:.96,t.color.set(D?13362431:P==="tea"?16772570:16775147),d.color.set(D?8372735:P==="yuzu"?13889023:15003647),m.color.set(D?14214655:15659775),p.intensity=E?.39:.34,t.intensity=E?1.97:2.15,m.intensity=E?.68:.49,d.intensity=E?2.15:3.05,t.position.set(...E?[-4.2,7.4,6.6]:[-5.7,5,4.7])}function Z({spin:P=0,pull:D=1,lean:L=0,press:A=0,ink:V=1,tip:M=!1}={}){if(!w||!S||!S.isConnected||!S.clientWidth||n.getContext().isContextLost())return;let F=S.clientWidth,j=S.clientHeight;if(!F||!j)return;if(F!==I||j!==B){I=F,B=j;let q=Math.min(window.devicePixelRatio||1,2,1500/F,1280/j,Math.sqrt(173e4/(F*j)));n.setSize(Math.max(1,Math.round(F*q)),Math.max(1,Math.round(j*q)),!1)}let fe=F/j,oe,ae,se,$,ee,Y;if(E)oe=1.37,ae=.74*D,se=ot(32+P*56),$=ot(24+L*8),ee=At(7.43,8.24,D)*70/36,Y=70,R.position.z=2.035*D,o.fov=2*Math.atan(18/Y/Math.min(fe,26/21))*180/Math.PI;else{oe=2.076,ae=0,se=0,$=.1064+L*.164,Y=92,ee=5.16*Y/36,w.userData.cap&&(w.userData.cap.position.y=-.17*ke.clamp(A,0,1)),w.rotation.y=P*(M?1.05:1.232),w.userData.section61||(w.userData.section61=w.children.flatMap(q=>[q,...q.children]).filter(q=>/^[CD]\./.test(q.name)));for(let q of w.userData.section61)q.visible=!M,q.isMesh&&q.name.startsWith("D.")&&(q.material.opacity=V);M&&($=.4084+L*.12,oe=3.783,Y=78,ee=2.434*Y/36),o.fov=2*Math.atan(18/Y*Math.max(1,(M?1.333:.6)/fe))*180/Math.PI}o.aspect=fe,o.updateProjectionMatrix(),o.position.set(Math.sin(se)*Math.cos($)*ee,oe+Math.sin($)*ee,ae+Math.cos(se)*Math.cos($)*ee),M&&(o.position.x-=.192),o.lookAt(M?-.192:0,oe,ae),n.render(i,o)}function G(){C++,z?.disconnect(),z=null,S?.classList.remove("on61"),l.remove(),S=null,I=0,B=0}async function Q(P,D,L){let A=++C,V=await O(D);return C!==A||!P.isConnected?!1:(z?.disconnect(),z=null,S!==P&&(S?.classList.remove("on61"),S=P),v=D,E=D==="cabinet",s.clear(),w=V,s.add(w),R=E?w.getObjectByName("Center"):null,U(D),I=B=0,Z(L()),P.append(l),P.classList.add("on61"),window.ResizeObserver&&(z=new ResizeObserver(()=>{C===A&&Z(L())}),z.observe(P)),!0)}return{set:Q,paint:Z,stop:G,canvas:l}}export{Ce as BufferAttribute,Pe as BufferGeometry,K as DoubleSide,me as Mesh,st as OrthographicCamera,te as Scene,J as ShaderMaterial,de as WebGLRenderer,Dt as model,Wt as periods,kt as printModel,Bt as projector,Vt as showroom};
