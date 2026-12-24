(()=>{
const slider=document.getElementById('shift');
if(slider){
const set=(id,txt)=>document.getElementById(id).textContent=txt;
function update(){
let x=Number(slider.value),left=x-.2,right=10.6-x;
document.getElementById('bottle').setAttribute('transform','translate('+x+' 0)');
for(let [id,val] of Object.entries({left,right,delta:Math.abs(7.8-x),amount:x}))set(id,val.toFixed(1)+' mm');
set('warn',left<=0?'泵嘴中心触及或超出外框，需要右移或调整锁泵朝向。':right<=0?'瓶肩已触及右侧外框，需减少偏移或调整盒型。':x===7.8?'瓶标与窗心横向对齐。先验证右侧余量。':'瓶标与窗心横向错开，请同时复核托位与窗位。');
}
slider.oninput=update;document.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{slider.value=b.dataset.set;update()});update()
}
document.querySelectorAll('video').forEach(v=>v.onplay=()=>document.querySelectorAll('video').forEach(q=>{if(q!==v)q.pause()}));
})();