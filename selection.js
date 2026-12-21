const oldPaths={"workbench":"./workbench#workbench","bench-title":"./workbench#bench-title","lab":"./workbench#lab","atl-cut":"./workbench#atl-cut","atl-create":"./workbench#atl-create","atl-undo":"./workbench#atl-undo","atl-redo":"./workbench#atl-redo","atl-keep":"./workbench#atl-keep","atl-png":"./workbench#atl-png","proof-canvas":"./workbench#proof-canvas","atl-frame":"./workbench#atl-frame","atl-transform":"./workbench#atl-transform","atl-rotate-handle":"./workbench#atl-rotate-handle","atl-resize-handle":"./workbench#atl-resize-handle","atl-surface":"./workbench#atl-surface","atl-handle":"./workbench#atl-handle","atl-guide":"./workbench#atl-guide","atl-expand":"./workbench#atl-expand","atl-paper-size":"./workbench#atl-paper-size","atl-spin":"./workbench#atl-spin","atl-minus":"./workbench#atl-minus","atl-zoom":"./workbench#atl-zoom","atl-plus":"./workbench#atl-plus","atl-center":"./workbench#atl-center","atl-bleed":"./workbench#atl-bleed","atl-wait":"./workbench#atl-wait","atl-title":"./workbench#atl-title","atl-caption":"./workbench#atl-caption","atl-size":"./workbench#atl-size","atl-reflow":"./workbench#atl-reflow","atl-layouts":"./workbench#atl-layouts","atl-glb":"./workbench#atl-glb","atl-setfile":"./workbench#atl-setfile","atl-options":"./workbench#atl-options","atl-mode":"./workbench#atl-mode","atl-restore-part":"./workbench#atl-restore-part","atl-head":"./workbench#atl-head","atl-sub":"./workbench#atl-sub","atl-layer-name":"./workbench#atl-layer-name","atl-face-note":"./workbench#atl-face-note","atl-type-scale":"./workbench#atl-type-scale","atl-type-angle":"./workbench#atl-type-angle","atl-type-tracking":"./workbench#atl-type-tracking","atl-poses":"./workbench#atl-poses","atl-yaw":"./workbench#atl-yaw","atl-pitch":"./workbench#atl-pitch","atl-roll":"./workbench#atl-roll","atl-x":"./workbench#atl-x","atl-y":"./workbench#atl-y","atl-scale":"./workbench#atl-scale","atl-orbit":"./workbench#atl-orbit","atl-elev":"./workbench#atl-elev","atl-looks":"./workbench#atl-looks","atl-light":"./workbench#atl-light","atl-power":"./workbench#atl-power","atl-warm":"./workbench#atl-warm","atl-decor":"./workbench#atl-decor","atl-backs":"./workbench#atl-backs","atl-shape-label":"./workbench#atl-shape-label","atl-reset":"./workbench#atl-reset","atl-formats":"./workbench#atl-formats","atl-ratio":"./workbench#atl-ratio","atl-quality":"./workbench#atl-quality","atl-density":"./workbench#atl-density","atl-check":"./workbench#atl-check","atl-count":"./workbench#atl-count","atl-saved":"./workbench#atl-saved","atl-peek":"./workbench#atl-peek","atl-notice":"./workbench#atl-notice","atl-view":"./workbench#atl-view","flat-originals":"./workbench#flat-originals","archive-lab":"./workbench#archive-lab","lab-title":"./workbench#lab-title","save-proof":"./workbench#save-proof","proof-toast":"./workbench#proof-toast","product-choice":"./workbench#product-choice","reset":"./workbench#reset","cases":"./workbench#cases","variantLabel":"./workbench#variantLabel","variantCount":"./workbench#variantCount","variants":"./workbench#variants","archive-canvas":"./workbench#archive-canvas","set-layer":"./workbench#set-layer","fit-mode":"./workbench#fit-mode","fill-mode":"./workbench#fill-mode","view-set":"./workbench#view-set","guide-toggle":"./workbench#guide-toggle","expand-proof":"./workbench#expand-proof","source-caption":"./workbench#source-caption","art":"./workbench#art","target-caption":"./workbench#target-caption","proof-media-status":"./workbench#proof-media-status","set-note":"./workbench#set-note","zoom-minus":"./workbench#zoom-minus","zoom":"./workbench#zoom","zoom-plus":"./workbench#zoom-plus","zoomOut":"./workbench#zoomOut","center-proof":"./workbench#center-proof","subtitle":"./workbench#subtitle","caption":"./workbench#caption","ratioOut":"./workbench#ratioOut","sample-rationale":"./workbench#sample-rationale","use-draft":"./workbench#use-draft","pan-help":"./workbench#pan-help","model-label":"./workbench#model-label","provider":"./workbench#provider","model-menu":"./workbench#model-menu","model":"./workbench#model","model-value":"./workbench#model-value","model-options":"./workbench#model-options","ratio-label":"./workbench#ratio-label","original-ratio":"./workbench#original-ratio","ratio-picks":"./workbench#ratio-picks","ratios-menu":"./workbench#ratios-menu","more-ratios":"./workbench#more-ratios","ratio-options":"./workbench#ratio-options","ratio":"./workbench#ratio","size-label":"./workbench#size-label","size-note":"./workbench#size-note","size-picks":"./workbench#size-picks","size":"./workbench#size","quick-save":"./workbench#quick-save","announce":"./workbench#announce","proof-view":"./workbench#proof-view","static-proof":"./workbench#static-proof","product-brief":"./workbench#product-brief","product-brief-title":"./workbench#product-brief-title","scope-title":"./workbench#scope-title","revision":"./workbench#revision","revision-title":"./workbench#revision-title","check-square":"./workbench#check-square","check-poster":"./workbench#check-poster","check-banner":"./workbench#check-banner","check-scene":"./workbench#check-scene","legibility":"./workbench#legibility","stress-title":"./workbench#stress-title","stress-small":"./workbench#stress-small","stress-large":"./workbench#stress-large","decision-title":"./workbench#decision-title","first-order":"./workbench#first-order","art-direction":"./workbench#art-direction","type-rule":"./workbench#type-rule","type-split":"./workbench#type-split","type-legend":"./workbench#type-legend","open-models":"./workbench#open-models","channel-read":"./workbench#channel-read","channel-draw":"./workbench#channel-draw","bench-results":"./workbench#bench-results","bench-results-title":"./workbench#bench-results-title","packaging":"./packaging#packaging","pack-title":"./packaging#pack-title","house-work":"./packaging#house-work","house-title":"./packaging#house-title","house-phase-0":"./packaging#house-phase-0","house-phase-1":"./packaging#house-phase-1","house-phase-2":"./packaging#house-phase-2","window-original":"./packaging#window-original","window-adjusted":"./packaging#window-adjusted","register-original":"./packaging#register-original","register-both":"./packaging#register-both","register-final":"./packaging#register-final","fit-slider":"./packaging#fit-slider","job-role-title":"./packaging#job-role-title","job-cases":"./packaging#job-cases","drawer-work":"./packaging#drawer-work","proposal-work":"./packaging#proposal-work","press-gold":"./packaging#press-gold","press-flower":"./packaging#press-flower","press-burst":"./packaging#press-burst","bezier-pt":"./packaging#bezier-pt","basket-work":"./packaging#basket-work","leaf-cluster":"./packaging#leaf-cluster","basket-side":"./packaging#basket-side","screen-work":"./packaging#screen-work","pack-handoff":"./packaging#pack-handoff","handoff-title":"./packaging#handoff-title","gilt":"./packaging#gilt","rays":"./packaging#rays","rib":"./packaging#rib","fan":"./packaging#fan","ornament":"./packaging#ornament","handoff-split":"./packaging#handoff-split","path-caption":"./packaging#path-caption","coffee":"./personal#coffee","personal-title":"./personal#personal-title","pixel":"./personal#pixel","coffee-title":"./personal#coffee-title","visual-role-title":"./personal#visual-role-title","coffee-faces":"./personal#coffee-faces","faces-title":"./personal#faces-title","face-pair":"./personal#face-pair","face-front":"./personal#face-front","face-back":"./personal#face-back","preflight":"./personal#preflight","preflight-title":"./personal#preflight-title","origin-atlas":"./personal#origin-atlas","origin-art":"./personal#origin-art","mujian":"./personal#mujian","mu-title":"./personal#mu-title","mu-inspect":"./personal#mu-inspect","mu-check-title":"./personal#mu-check-title","scent-scenes":"./personal#scent-scenes","scent-all":"./personal#scent-all","scent-tea":"./personal#scent-tea","scent-yuzu":"./personal#scent-yuzu","scent-wood":"./personal#scent-wood","label-audit":"./personal#label-audit","label-audit-title":"./personal#label-audit-title","lens-color":"./personal#lens-color","lens-gray":"./personal#lens-gray","label-split":"./personal#label-split","scent-cards":"./personal#scent-cards","mu-motion":"./personal#mu-motion","hero-title":"./studio#hero-title","medium-heading":"./studio#medium-heading","showreel":"./studio#showreel","reel-metal":"./studio#reel-metal","fan-compare":"./studio#fan-compare","look-blue":"./studio#look-blue","look-grey":"./studio#look-grey","look-track":"./studio#look-track","orbit":"./studio#orbit","motion-lock":"./studio#motion-lock","projects":"./studio#projects","fold-wall":"./studio#fold-wall","fold-night":"./studio#fold-night","fold-tile":"./studio#fold-tile","fold-window":"./studio#fold-window","cover-studio":"./studio#cover-studio","cover-pixel":"./studio#cover-pixel","cover-mu":"./studio#cover-mu","cover-job":"./studio#cover-job","reel-screen":"./studio#reel-screen","reel-synopsis":"./studio#reel-synopsis","reel-heading":"./studio#reel-heading"};
function restoreBookmark(){
 const id=location.hash.slice(1);
 if(!Object.prototype.hasOwnProperty.call(oldPaths,id))return;
 const target=new URL(oldPaths[id],location.href);
 target.search=location.search;
 location.replace(target.href);
}
restoreBookmark();
window.addEventListener('hashchange',restoreBookmark);
const $ = s=>document.querySelector(s);
const all = s=>Array.from(document.querySelectorAll(s));
function group(sel,run) {
 const buttons=all(sel+' [data-i]');
 const apply=i=>{buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));run(i)};
 buttons.forEach((b,i)=>b.onclick=()=>apply(i));apply(0);
}
const trio=all('.trio figure');
group('#sound',i=>{
 trio.forEach((el,n)=>el.classList.toggle('active',n===i));
 $('.variant-copy').textContent=['电子声场　/　冷光与金属字呼应耳罩材质。','中性编辑　/　白底与细线把视线留给轮廓。','运动动势　/　跑道斜切，标题顺着动势倾斜。'][i]
});
group('#roast',i=>{
 $('.mosaic').classList.toggle('changed',!!i);
 all('.mosaic .before:not(.t4 img)').forEach(el=>el.setAttribute('aria-hidden',String(!!i)));
 all('.mosaic .after').forEach(el=>el.setAttribute('aria-hidden',String(!i)));
 $('.revision').textContent=i?'改稿　/　方图换成两行，无字场景不变。':'原稿　/　三张带标题的物料使用同一句文案。';
});
const nav=all('.navlinks a'),chap=nav.map(a=>$(a.hash));
let tick=false;
function update(){
 let current=-1;
 chap.forEach((a,n)=>{if(a.getBoundingClientRect().top<=innerHeight*.36)current=n});
 nav.forEach((a,i)=>{a.classList.toggle('on',i===current);if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 $('.progress').style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+')';
 tick=false
}
function paint(){if(!tick){tick=true;requestAnimationFrame(update)}}
addEventListener('scroll',paint,{passive:true});addEventListener('resize',paint);update();
const cover=$('.cover .leaf'),obj=$('.phones');
cover.onpointermove=e=>{
 if(e.pointerType!=='mouse'||!matchMedia('(prefers-reduced-motion:no-preference)').matches)return;
 const r=cover.getBoundingClientRect();
 obj.style.setProperty('--x',((e.clientX-r.left)/r.width-.5)*24+'px');obj.style.setProperty('--y',((e.clientY-r.top)/r.height-.5)*22+'px');
};
cover.onpointerleave=()=>obj.removeAttribute('style');
const dialog=$('dialog'),video=$('video');
$('.play').onclick=()=>{
 video.src='assets/reel-'+(matchMedia("(orientation:portrait)").matches?'tall':'wide')+'.mp4';dialog.showModal();video.play().catch(()=>{});
};
$('#close').onclick=()=>dialog.close();dialog.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
dialog.onclick=e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()};
group('#layers',i=>$('.parts').classList.toggle('flat',i===1));
const adjust=$('.adjust input');
function reposition(){
 const f=Number(adjust.value)/100;
 $('#window-adjusted').setAttribute('d','M'+(96+12*f)+' '+(91+8*f)+'h'+(67-21*f)+'v'+(35+2*f)+'H'+(96+12*f)+'Z');
 $('.adjust output').value=f===1?'校准后':f===0?'原位置':'调整中'
}
adjust.addEventListener('input',reposition);


trio.forEach((f,i)=>{f.onclick=()=>all('#sound .options button')[i].click()});
const scrollToHash=()=>{if(location.hash==='#practice')$('#about').scrollIntoView({behavior:'instant'})};
window.addEventListener('hashchange',scrollToHash);
scrollToHash();
