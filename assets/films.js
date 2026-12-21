// A click starts a single inline film. No poster, decoder or request on page load.
(() => {
  'use strict';
  const launchers = Array.from(document.querySelectorAll('a[data-reel]'));
  if (!launchers.length || typeof HTMLDialogElement === 'undefined' ||
      typeof HTMLDialogElement.prototype.showModal !== 'function') return;
  const dialog = document.createElement('dialog');
  dialog.id = 'film-theatre';
  dialog.className = 'film-theatre';
  dialog.setAttribute('aria-labelledby','screening-name');
  dialog.setAttribute('aria-describedby','screening-description');
  dialog.innerHTML = '<div class="film-shell">'+
    '<div class="film-top">'+
    '<div><h2 id="screening-name"></h2><span class="film-caption"></span></div>'+
    '<button type="button" class="film-exit" aria-label="关闭短片" autofocus>'+
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>'+
    '<div class="film-frame"></div>'+
    '<div class="film-actions"><button type="button" class="switch-cut"><span aria-hidden="true"></span><span></span></button>'+
    '<a class="film-next"></a></div><p id="screening-description" class="film-alt"></p></div>';
  document.body.append(dialog);
  const title = dialog.querySelector('h2'), caption = dialog.querySelector('.film-caption');
  const frame = dialog.querySelector('.film-frame'), close = dialog.querySelector('.film-exit');
  const flip = dialog.querySelector('.switch-cut'), next = dialog.querySelector('.film-next');
  const desc = dialog.querySelector('.film-alt');
  const content = {
    audio:'旋转耳机，拆出场景底画、商品和标题，组合为新品发布、参数详情和运动场景三张海报。',
    paper:'工作案例的匿名重绘。纸样绕轴打开，首饰盒盖和三层前片合起。拉开抽屉后看见纯色侧壁。',
    cafe:'像素咖啡杯过渡到四幅街景，白色品牌栏统一系列。概念盒翻至背面，展示四步冲泡图示。',
    mu:'三个时刻，三款泵瓶。看弧形按头下压，再看月光在竖纹上折射。个人概念。'
  };
  let trigger, video, tall, failed, waitTimer, level = 1, muted = false, rate = 1;
  let download, objectURL, pending, returnSpot;
  function release(){
    clearTimeout(waitTimer);
    download?.abort();download=null;pending=null;
    if (!video) return;
    const old = video;video = null;
    old.releaseControls?.();
    level = old.volume;muted = old.muted;rate = old.playbackRate;
    old.pause();old.removeAttribute('src');old.load();
    if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}
    frame.replaceChildren();
  }
  function showCut(vertical, time=0, play=true){
    release();
    const key=trigger.dataset.reel;
    failed=false;tall=vertical;pending={time,play};
    dialog.classList.remove('has-run');
    const url='./assets/spot-'+key+(tall?'-tall':'-wide');
    dialog.dataset.cut=tall?'tall':'wide';
    flip.lastElementChild.textContent=tall?'切换横版':'切换竖版';
    const v=video=document.createElement('video');
    v.controls=true;v.playsInline=true;v.preload='metadata';
    v.setAttribute('aria-label',title.textContent+'，'+(tall?'竖版':'横版')+'，15 秒');
    v.setAttribute('aria-describedby','screening-description');
    v.poster=url+'.webp';v.muted=muted;
    try{v.volume=level}catch{}
    v.defaultPlaybackRate=rate;v.playbackRate=rate;
    const notice=document.createElement('div');
    notice.className='film-load';notice.hidden=true;
    notice.setAttribute('role','status');
    const buffer=document.createElement('div');
    buffer.className='film-buffer';buffer.hidden=true;
    buffer.setAttribute('role','status');buffer.textContent='正在加载短片…';
    frame.replaceChildren(v,buffer,notice);
    v.releaseControls=window.folioTransport?.(v,15);
    const current=()=>video===v && dialog.open;
    function message(text,label,action){
      if(!current())return;
      clearTimeout(waitTimer);buffer.hidden=true;notice.replaceChildren();notice.hidden=false;
      const copy=document.createElement('span');copy.textContent=text;
      const button=document.createElement('button');button.type='button';button.textContent=label;
      button.addEventListener('click',action);notice.append(copy,button);
    }
    function start(){
      v.play()?.catch(err=>{
        if(!current()||failed||err.name==='AbortError')return;
        message('短片已准备好。','开始播放',()=>{notice.hidden=true;start()})
      });
    }
    function error(){
      if(!current()||failed)return;
      failed=true;
      message('这版短片暂时无法播放，也可以切换另一画幅。','重新加载',()=>showCut(tall,time,true));
    }
    v.addEventListener('error',error);
    v.addEventListener('loadedmetadata',()=>{
      if(!current())return;
      if(time>0 && time<v.duration)v.currentTime=time;
      pending=null;
    },{once:true});
    v.addEventListener('playing',()=>{if(current()){clearTimeout(waitTimer);notice.hidden=true}});
    const watch=()=>{
      if(!current()||failed||!notice.hidden)return;
      clearTimeout(waitTimer);
      waitTimer=setTimeout(()=>{
        if(current()&&!failed&&v.readyState<3)message('加载较慢，可以重试或切换画幅。','重新加载',()=>showCut(tall,v.currentTime||time));
      },13200);
    };
    v.addEventListener('waiting',watch);
    v.addEventListener('canplay',()=>{if(current()){clearTimeout(waitTimer);buffer.hidden=true}});
    v.addEventListener('ended',()=>{if(current())dialog.classList.add('has-run')});
    v.addEventListener('play',()=>dialog.classList.remove('has-run'));
    function attach(src){
      if(!current())return;
      v.controls=!v.releaseControls;v.src=src;
      if(play && !document.hidden)start();
    }
    // On static hosts a Range request can yield an entire 200 response.
    // A local Blob gives the player a seekable source on those hosts too.
    // Each cut is about 3 MB. Do not load another until explicitly requested.
    async function fetchCut(){
      const controller=download=new AbortController();
      v.controls=false;buffer.hidden=false;
      const response=await fetch(url+'.mp4',{signal:controller.signal});
      if(!current())return;
      if(!response.ok)throw new Error('video');
      const size=Number(response.headers.get('content-length'));
      let movie;
      if(response.body?.getReader && size>0){
        const reader=response.body.getReader(),chunks=[];
        let received=0,percent=-1;
        while(current()){
          const {value,done}=await reader.read();
          if(!current())return;
          if(done)break;
          chunks.push(value);received+=value.byteLength;
          const step=Math.min(100,Math.floor(received*100/size));
          if(step!==percent){
            percent=step;buffer.textContent='正在加载短片 · '+step+'%';
            watch();
          }
        }
        movie=new Blob(chunks,{type:'video/mp4'});
      }else{
        const data=await response.blob();
        movie=data.type==='video/mp4'?data:new Blob([data],{type:'video/mp4'});
      }
      if(!current() || controller.signal.aborted)return;
      if(!movie.size)throw new Error('empty video');
      download=null;
      objectURL=URL.createObjectURL(movie);
      notice.hidden=true;buffer.hidden=true;attach(objectURL);watch();
    }
    watch();
    if(location.protocol==='file:'||!window.fetch||!window.AbortController||!URL.createObjectURL)attach(url+'.mp4');
    else fetchCut().catch(err=>{if(err.name!=='AbortError')error()});
  }
  function end(back=true){
    const from=trigger;trigger=null;
    if(dialog.open)dialog.close();
    release();
    dialog.classList.remove('has-run');
    document.documentElement.classList.remove('watching-short');
    if(back&&from?.isConnected){
      from.focus({preventScroll:true});
      if(returnSpot && returnSpot.width===innerWidth && returnSpot.height===innerHeight &&
        Math.abs(scrollY-returnSpot.y)>1)scrollTo({top:returnSpot.y,behavior:'instant'});
    }
    returnSpot=null;
  }
  function open(e){
    if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
    const a=e.currentTarget,{reel,heading,caption:note,next:dest,action}=a.dataset;
    if(!content[reel]||!document.getElementById(dest)||dialog.open)return;
    e.preventDefault();
    trigger=a;
    for(const media of document.querySelectorAll('video'))if(!media.paused)media.pause();
    dialog.dataset.reel=reel;title.textContent=heading;
    desc.textContent=content[reel];caption.textContent=note+' · 15\u00a0秒';
    next.setAttribute('href','#'+dest);next.textContent=action;
    returnSpot={width:innerWidth,height:innerHeight,y:scrollY};
    document.documentElement.classList.add('watching-short');
    dialog.showModal();close.focus({preventScroll:true});
    showCut(matchMedia('(orientation: portrait)').matches);
  }
  close.addEventListener('click',()=>end());
  flip.addEventListener('click',()=>{
    const ended=video?.ended;
    const at=ended?0:pending?.time??(video?.currentTime||0);
    const resume=failed||(pending?.play??(!video?.paused||ended));
    showCut(!tall,at,resume);
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();end()});
  dialog.addEventListener('close',()=>{if(!dialog.open && trigger)end()});
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)end()
  });
  next.addEventListener('click',e=>{
    if(e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
    // A normal #fragment keeps native history, including the packaging tabs.
    // A long smooth scroll from the last act back to the first is disorienting.
    const page=document.documentElement;
    page.classList.add('from-screening');
    end(false);
    requestAnimationFrame(()=>requestAnimationFrame(()=>page.classList.remove('from-screening')));
  });
  for(const a of launchers){
    a.setAttribute('aria-haspopup','dialog');
    a.setAttribute('aria-controls',dialog.id);
    a.addEventListener('click',open);
    a.addEventListener('keydown',e=>{
      if(e.key===' '&&!e.repeat){e.preventDefault();a.click()}
    });
  }
  window.addEventListener('pagehide',()=>{if(trigger)end(false)});
  window.addEventListener('hashchange',()=>{if(trigger)end(false)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&video&&!document.pictureInPictureElement)video.pause()})
})();
