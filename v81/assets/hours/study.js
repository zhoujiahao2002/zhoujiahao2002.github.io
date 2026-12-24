(()=>{
 const root=document.querySelector('#hours');
 if(!root)return;
 const row=root.querySelector('.hours-row'),bar=root.querySelector('.hours-switch'),choices=[...bar.children];
 const motion=matchMedia('(prefers-reduced-motion:reduce)');
 bar.hidden=false;
 function set(i){choices.forEach((b,n)=>b.setAttribute('aria-pressed',n===i?'true':'false'))}
 function select(i,behavior){row.scrollTo({left:row.children[i].offsetLeft-row.children[0].offsetLeft,behavior});set(i)}
 choices.forEach((button,i)=>button.addEventListener('click',()=>select(i,motion.matches?'auto':'smooth')));
 row.addEventListener('scroll',()=>{if(row.offsetWidth>0)set(Math.round(row.scrollLeft/(row.offsetWidth+12)))},{passive:true});
 if(window.ResizeObserver)new ResizeObserver(()=>select(Math.max(0,choices.findIndex(b=>b.getAttribute('aria-pressed')==='true')),'instant')).observe(row);
 root.querySelectorAll('[data-zoom61]').forEach((button,i)=>{
 button.addEventListener('click',()=>setTimeout(()=>{
 const dlg=document.querySelector('.zoom61[open]');
 if(!dlg){window.open(row.children[i].querySelector('a').href,'_blank','noopener');return}
 const full=row.children[i].querySelector('a').href;
 dlg.querySelector('a.raw61').href=full;
 },0));
 });
})();