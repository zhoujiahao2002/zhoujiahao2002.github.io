// A single transport below the artwork, shared by the feature and the project films.
(() => {
 'use strict';
 const glyphs={
   play:'M7 4.8 19.5 12 7 19.2Z',pause:'M6.5 5h3v14h-3zM14.5 5h3v14h-3z',
   sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4.3 4 0 8 M19 5q7 7 0 14',
   silent:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
   expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
   shrink:'M9 4v5H4m11-5v5h5m-5 11v-5h5M9 20v-5H4',
   pip:'M20 8V5H3v14h6M12 11h9v8h-9z',
   loop:'M4 11a8 8 0 1 1 1.6 6M4 5v6h6'
 };
 const stamp=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const label=(b,text,icon)=>{
   b.title=text;b.setAttribute('aria-label',text);
   if(icon)b.querySelector('path').setAttribute('d',glyphs[icon]);
 };
 window.folioTransport=(v,seconds,seekTo)=>{
   const stage=v.parentElement;
   if(!stage||!window.AbortController || !window.CSS?.supports('selector(:has(*))') || !CSS.supports('container-type','inline-size')) return;
   const life=new AbortController();
   const on=(el,key,fn)=>el.addEventListener(key,fn,{signal:life.signal});
   const bar=document.createElement('div');
   bar.className='movie-controls';
   bar.setAttribute('role','group');bar.setAttribute('aria-label','播放控制');
   const icon=key=>'<button type="button" class="m-'+key+'"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path/></svg></button>';
   bar.innerHTML=icon('play')+
     '<span class="m-time" aria-hidden="true"><span>0:00</span><span> / '+stamp(seconds)+'</span></span>'+
     '<input class="m-seek" type="range" min="0" max="'+seconds+'" step="0.01" value="0" aria-label="播放进度">'+
     icon('sound')+'<input class="m-volume" type="range" min="0" max="1" step="0.05" aria-label="音量">'+
     '<button type="button" class="m-rate"></button>'+icon('pip')+icon('zoom');
   const $=key=>bar.querySelector('.m-'+key);
   const play=$('play'),zoom=$('zoom'),mute=$('sound'),rate=$('rate'),slider=$('seek'),volume=$('volume'),pip=$('pip');
   const activate=()=>v.play()?.catch(()=>refresh());
   const toggle=()=>{if(v.paused||v.ended)activate();else v.pause()};
   const refresh=()=>{
     const ended=v.ended||v.currentTime>=seconds-.001;
     const paused=v.paused||ended;
     label(play,ended?'重新播放':paused?'播放':'暂停',ended?'loop':paused?'play':'pause');
     play.classList.toggle('loop',ended);
     const quiet=v.muted||v.volume===0;
     label(mute,quiet?'开启声音':'静音',quiet?'silent':'sound');
     volume.value=quiet?'0':String(v.volume);
     volume.style.setProperty('--played',Number(volume.value)*100+'%');
     rate.textContent=v.playbackRate+'×';
     label(rate,'播放速度为 '+v.playbackRate+' 倍，点击切换');
     const full=document.fullscreenElement===stage;
     label(zoom,full?'退出全屏':'全屏播放',full?'shrink':'expand');
     label(pip,document.pictureInPictureElement===v?'退出画中画':'画中画','pip');
   };
   function progress(t=v.currentTime){
     const s=Math.min(seconds,Math.max(0,t));
     slider.value=String(s);
     slider.style.setProperty('--played',(100*s/seconds)+'%');
     const time=stamp(s);
     $('time').firstChild.textContent=time;
     slider.setAttribute('aria-valuetext',time+' / '+stamp(seconds));
   }
   function seek(time){
     const to=Math.max(0,Math.min(seconds,time));
     if(seekTo)seekTo(to);else v.currentTime=to;
     progress(to);
   }
   const check=()=>{for(const el of bar.querySelectorAll('button,input'))el.disabled=v.readyState<1||!!v.error};
   on(slider,'input',()=>seek(slider.valueAsNumber));
   on(volume,'input',()=>{v.muted=false;try{v.volume=volume.valueAsNumber}catch{} refresh()});
   on(rate,'click',()=>{const steps=[.75,1,1.25,1.5,2];v.playbackRate=steps[(steps.indexOf(v.playbackRate)+1)%steps.length]});
   on(mute,'click',()=>{if(v.volume===0){try{v.volume=.8}catch{}v.muted=false}else v.muted=!v.muted});
   on(play,'click',toggle);
   on(v,'click',()=>{if(!v.controls && v.readyState>=1)toggle()});
   on(v,'timeupdate',()=>progress());
   on(v,'loadedmetadata',()=>{progress();refresh();check()});
   on(v,'error',check);
   for(const name of ['playing','play','pause','ended','volumechange','ratechange','seeked','enterpictureinpicture','leavepictureinpicture'])on(v,name,refresh);
   const fullscreen=async()=>{
     try{
       if(document.fullscreenElement===stage)await document.exitFullscreen();
       else if(stage.requestFullscreen&&document.fullscreenEnabled)await stage.requestFullscreen();
       else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();
     }catch{
       if(v.webkitEnterFullscreen){try{v.webkitEnterFullscreen();return}catch{}}
       zoom.hidden=true;
     }
   };
   zoom.hidden=!(stage.requestFullscreen && document.fullscreenEnabled || v.webkitEnterFullscreen);
   pip.hidden=!(document.pictureInPictureEnabled&&v.requestPictureInPicture);
   on(zoom,'click',fullscreen);
   on(document,'fullscreenchange',refresh);
   on(pip,'click',async()=>{try{if(document.pictureInPictureElement===v)await document.exitPictureInPicture();else await v.requestPictureInPicture()}catch{pip.hidden=true}});
   on(stage,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||v.readyState<1||e.target===volume)return;
     const k=e.key;
     if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();seek(v.currentTime+(k==='ArrowLeft'?-1:1)*(e.shiftKey?1/30:5))}
     else if(k===' ' && e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
     else if(k==='f'&&!zoom.hidden){e.preventDefault();fullscreen()}
     else if(k==='m'){e.preventDefault();mute.click()}
   });
   on(v,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();toggle()}});
   progress();refresh();check();
   v.tabIndex=0;
   v.controls=false;stage.append(bar);stage.classList.add('has-transport');
   return ()=>{
     life.abort();bar.remove();stage.classList.remove('has-transport');
     if(document.fullscreenElement===stage)document.exitFullscreen()?.catch(()=>{});
   };
 };
})();
