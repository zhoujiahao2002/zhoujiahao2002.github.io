const items=[...document.querySelectorAll('.leaf')],sel=document.querySelector('#pages'),back=document.querySelector('#prev'),next=document.querySelector('#next');
items.forEach((item,i)=>sel.add(new Option((i+1)+' / '+items.length+'　'+item.dataset.label,i)));
function update(){let top=items.findLastIndex(e=>e.getBoundingClientRect().top<innerHeight*.42);let i=Math.max(0,top);sel.value=i;back.disabled=!i;next.disabled=i===items.length-1}
function goto(i){if(!items[i])return;items[i].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});history.replaceState(null,'','#p'+(i+1))}
sel.onchange=()=>goto(+sel.value);back.onclick=()=>goto(+sel.value-1);next.onclick=()=>goto(+sel.value+1);
addEventListener('keydown',e=>{if(e.target.tagName==='SELECT')return;if(e.key==='ArrowLeft')back.click();if(e.key==='ArrowRight')next.click()});addEventListener('scroll',update,{passive:true});update();