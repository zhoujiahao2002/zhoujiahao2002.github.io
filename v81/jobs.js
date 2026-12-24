'use strict';
const $=s=>document.querySelector(s);
function anchor(){
 const k=location.hash.slice(1),a=window.caseAnchors;
 if(document.getElementById(k)||!a||!Object.hasOwn(a,k))return;
 const node=document.getElementById(a[k]);if(!node)return;
 history.replaceState(null,'','#'+node.id);node.scrollIntoView()
}
window.addEventListener('hashchange',anchor);window.addEventListener('load',anchor);
for(const btn of document.querySelectorAll('[data-copy]'))btn.onclick=async()=>{
 try{await navigator.clipboard.writeText(btn.dataset.copy);btn.nextElementSibling.textContent='微信号已复制'}
 catch{btn.nextElementSibling.textContent='请手动复制微信号 '+btn.dataset.copy}
}
const cancel=$('[data-cancel]');
if(cancel){
 cancel.hidden=false;const t=setTimeout(()=>location.replace('/'),3000);
 cancel.onclick=()=>{clearTimeout(t);cancel.hidden=true;$('.intro p').textContent='已取消自动返回。'}
}
function toggle(query,attr,label1,label2){
 const btn=$(query);if(!btn)return;btn.hidden=false;
 const host=btn.parentElement;
 function update(){let on=btn.getAttribute('aria-pressed')==='true';host.classList.toggle(attr,on);btn.textContent=on?label1:label2}
 update();btn.onclick=()=>{btn.setAttribute('aria-pressed',btn.getAttribute('aria-pressed')!=='true');update()}
}
toggle('[data-drawer] button','opened','合上中层','拉开中层');
toggle('[data-detail]','zoom','还原纸篮','查看字形留白');
toggle('[data-fold] button','opened','合起屏风','展开屏风');
for(const s of document.querySelectorAll('.series')){
 const panels=[...s.querySelectorAll('figure')],nav=document.createElement('div');nav.className='views';s.prepend(nav);
 const set=i=>panels.forEach((p,n)=>{p.hidden=n!==i;nav.children[n].setAttribute('aria-pressed',i===n)});
 panels.forEach((p,i)=>{let b=document.createElement('button');b.textContent=p.querySelector('figcaption').textContent;b.onclick=()=>set(i);nav.append(b)});
 set(0)
}
document.documentElement.classList.add('js');
