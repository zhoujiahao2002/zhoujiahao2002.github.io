/* Serve byte-range capable hosts directly. If a static host responds with
   the entire film, attach that same response as one seekable local media URL. */
(()=>{
 const active=new WeakMap();
 function dispose(video){
  const s=active.get(video);if(!s)return;
  active.delete(video);s.abort.abort();
  if(s.object)URL.revokeObjectURL(s.object);
 }
 async function prepare(video,url,startAt,note,ready){
  dispose(video);
  const state={abort:new AbortController()};
  active.set(video,state);
  const live=()=>active.get(video)===state;
  const direct=()=>{if(live())ready(url)};
  if(!location.protocol.startsWith('http')||!window.fetch){direct();return}
  let progressTimer;
  try{
   progressTimer=setTimeout(()=>{if(live())note('正在准备影片…')},650);
   const res=await fetch(url,{headers:{Range:'bytes=0-1'},signal:state.abort.signal,credentials:'same-origin'});
   if(!live())return;
   if(res.status===206||!res.ok){res.body?.cancel().catch(()=>{});direct();return}
   const size=Number(res.headers.get('Content-Length'));
   let blob;
   if(!res.body||!size)blob=await res.blob();
   else{
    const reader=res.body.getReader(),chunks=[];let count=0,shown=0,then=performance.now();
    for(;;){
     const {value,done}=await reader.read();if(done)break;
     if(!live()){reader.cancel().catch(()=>{});return}
     chunks.push(value);count+=value.byteLength;
     const pct=Math.min(99,Math.floor(count/size*100));
     if(pct>shown&&performance.now()-then>240){shown=pct;then=performance.now();note('正在载入　'+pct+'%')}
    }
    blob=new Blob(chunks,{type:'video/mp4'});
   }
   if(!live())return;
   state.object=URL.createObjectURL(blob);
   ready(state.object)
  }catch(e){if(live()&&e.name!=='AbortError')direct()}
  finally{clearTimeout(progressTimer);if(live())note('')}
 }
 window.directorMedia={dispose,prepare};
})();
