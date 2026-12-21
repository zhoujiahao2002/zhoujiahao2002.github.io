// Director's edition. Only the four small covers are requested at page load.
(() => {
  'use strict';
  const area = document.querySelector('.feature-media');
  if (!area) return;
  const reel = area.querySelector('#showreel');
  const toggle = area.querySelector('.media-toggle');
  const proofs = area.querySelector('#fan-compare');
  const heading = area.querySelector('#medium-heading');
  const main = reel.querySelector('.home-play');
  const strip = reel.querySelector('.reel-strip');
  const entries = Array.from(strip.children);
  const posters = Array.from(main.querySelectorAll('img'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(orientation: portrait)');
  const screen = document.querySelector('#reel-screen');
  const clips = [
    ['进入声场', '商品视觉工作台', './workbench.html#art-direction'],
    ['纸上生形', '包装视觉与工艺', './packaging.html#job-cases'],
    ['PIXEL', 'Pixel Coffee', './personal.html#coffee-faces'],
    ['一日三香', '沐间洗护系列', './mujian'],
    ['NOTCH','双款键盘概念片','./NOTCH#nt-art']
  ];
  const file = shape => './assets/reel-' + shape + '.mp4?v=56';
  const preferred = () => portrait.matches ? 'tall' : 'wide';
  const markers = entries.map(a => Number(a.dataset.at));
  const length = 60;
  const chapter = seconds => Math.max(0, markers.filter(t => seconds >= t).length - 1);
  let selected = 0;
  const action = main.querySelector('.start-reel');
  const baseLabel = main.getAttribute('aria-label');
  function defaultLinks() {
    const source = file(preferred());
    main.href = source + (selected ? '#t=' + markers[selected] : '');
    entries.forEach((a, i) => { a.href = source + '#t=' + markers[i]; });
  }
  defaultLinks();
  portrait.addEventListener?.('change',defaultLinks);
  toggle.hidden = false;
  proofs.hidden = true;
  toggle.addEventListener('click', () => {
    const compare = proofs.hidden;
    area.classList.toggle('compare', compare);
    area.classList.toggle('back', !compare);
    proofs.hidden = !compare;
    reel.hidden = compare;
    heading.textContent = compare ? '耳机海报对比' : '一分钟作品集';
    toggle.querySelector('span').textContent = compare ? '返回短片' : '海报对比';
    proofs.dispatchEvent(new Event('proofvisibility'));
  });
  let titleAnimation;
  function preview(index) {
    if (Number(reel.dataset.panel) === index) return;
    reel.dataset.panel = String(index);
    const title = reel.querySelector('.reel-title');
    title.querySelector('.reel-note span').textContent = '0' + (index + 1);
    title.querySelector('.reel-display').textContent = clips[index][0];
    title.querySelector('.reel-role').textContent = clips[index][1];
    posters.forEach((poster,i) => poster.classList.toggle('is-on',i === index));
    entries.forEach((link,i) => link.classList.toggle('is-on',i === index));
    titleAnimation?.cancel();
    if (title.animate && !reduced.matches)
      titleAnimation = title.animate([{opacity:.4,transform:'translateX(-7px)'},{opacity:1,transform:'none'}],
        {duration:320,easing:'cubic-bezier(.15,.7,.32,1)'});
    reel.classList.toggle('preview',index !== 0);
  }
  entries.forEach((link,i) => {
    link.addEventListener('pointerenter', e => { if(e.pointerType !== 'touch') preview(i); });
    link.addEventListener('focus', () => preview(i));
  });
  // A hover is temporary. Only a deliberate swipe or arrow key changes where play starts.
  function choose(index) {
    selected=(index+clips.length)%clips.length;
    preview(selected);
    defaultLinks();
    const t=action.querySelector('time');
    t.dateTime='PT'+(selected?markers[selected]:length)+'S';
    t.textContent=selected?entries[selected].querySelector('time').textContent:'01:00';
    action.querySelector('span').textContent=selected?'从此播放':'播放合集';
    main.setAttribute('aria-label',selected?entries[selected].getAttribute('aria-label'):baseLabel);
  }
  main.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
    if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
    e.preventDefault();
    choose(e.key==='Home'?0:selected+(e.key==='ArrowRight'?1:-1));
  });
  // Scrub without seeking the video or fetching it. A tap still plays that chapter.
  let browseIndex=0, stops=[];
  window.folioTouch?.(strip,{
    light:false,
    start:()=>{
      browseIndex=selected;
      stops=entries.map(a=>{const r=a.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
    },
    move:({x,y})=>{
      const distance=stops.map(([cx,cy])=>Math.hypot(cx-x,cy-y));
      browseIndex=distance.indexOf(Math.min(...distance));
      preview(browseIndex);
    },
    end:({cancelled})=>choose(cancelled?selected:browseIndex)
  });
  strip.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const i=entries.indexOf(e.target);
    if(i<0)return;
    const to={Home:0,End:entries.length-1,ArrowLeft:i-1,ArrowRight:i+1}[e.key];
    if(!Number.isInteger(to))return;
    e.preventDefault();choose(to);entries[selected].focus({preventScroll:true});
  });
  const art=main.querySelector('.reel-images');
  function tilt(x=0,y=0){
    if(!art)return;
    art.style.setProperty('--hx',x+'%');art.style.setProperty('--hy',y+'%');
  }
  window.folioTouch?.(main,{
    light:false,
    move:({dx,width})=>{if(!reduced.matches)tilt(Math.max(-3,Math.min(3,dx/width*12)))},
    end:({dx,width,cancelled})=>{
      tilt();
      if(!cancelled&&Math.abs(dx)>Math.min(56,width*.127))choose(selected+(dx<0?1:-1));
    }
  });
  main.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||reduced.matches)return;
    const r=main.getBoundingClientRect();
    tilt(((e.clientX-r.x)/r.width-.5)*2,((e.clientY-r.y)/r.height-.5)*2.4);
  },{passive:true});
  main.addEventListener('pointerleave',()=>tilt());
  reel.addEventListener('pointerleave', event => { if (!screen?.open && !strip.contains(document.activeElement) && !strip.hasPointerCapture?.(event.pointerId)) preview(selected); });
  main.addEventListener('focus', () => preview(selected));
  main.addEventListener('pointerenter', () => preview(selected));
  reel.addEventListener('focusout', e => { if (!screen?.open && !reel.contains(e.relatedTarget)) preview(selected); });
  if (!screen?.showModal || !('AbortController' in window)) return;
  const find = selector => screen.querySelector(selector);
  const mount = find('.reel-mount');
  const swap = find('.reel-aspect');
  const waiting = find('.reel-wait');
  const meter = find('progress');
  const recovery = find('.reel-recovery');
  const retry = recovery.querySelector('button');
  const details = find('.reel-link');
  const replay = find('.reel-replay');
  const chapters = Array.from(find('.reel-chapters').children);
  const root = document.documentElement;
  const type = 'video/mp4; codecs="avc1.64001f, mp4a.40.2"';
  let opener, task, current = -1;
  const live = entry => task === entry && screen.open && !entry.failed;
  function clock(seconds) {
    const i = chapter(seconds + 0.001);
    if (current !== i) {
      current = i;
      screen.dataset.panel = String(i);
      chapters.forEach((b,j) => j === i ? b.setAttribute('aria-current','true') : b.removeAttribute('aria-current'));
      replay.hidden = true;
      find('.reel-more strong').hidden = false;
      find('.reel-more strong').textContent = clips[i][1];
      details.querySelector('span').textContent = '进入案例';
      details.href = clips[i][2];
      details.setAttribute('aria-label','查看' + clips[i][1] + '的项目详情');
    }
    chapters.forEach((b,j) => {
      const duration = (markers[j+1] || length) - markers[j];
      b.style.setProperty('--percent',Math.min(100,Math.max(0,(seconds-markers[j])*100/duration)) + '%');
    });
  }
  function dispose() {
    const old = task;
    if (!old) return;
    task = null;
    clearTimeout(old.timer);
    old.releaseControls?.();
    old.request.abort();
    old.video.pause();
    old.video.removeAttribute('src');
    old.video.load();
    old.video.remove();
    if(old.objectURL) URL.revokeObjectURL(old.objectURL);
  }
  function notice(entry,message,action) {
    if(!live(entry)) return;
    waiting.hidden = true;
    recovery.hidden = false;
    recovery.querySelector('span').textContent = message;
    retry.textContent = action;
  }
  function failed(entry,message) {
    if(!live(entry)) return;
    notice(entry,message,'重新加载');
    entry.failed = true;
    clearTimeout(entry.timer);
    entry.request.abort();
    entry.video.pause();
  }
  function timer(entry) {
    clearTimeout(entry.timer);
    entry.timer = setTimeout(() => failed(entry,'连接超时，请检查网络后重试。'),18000);
  }
  function play(entry) {
    if (!live(entry) || document.hidden) return;
    entry.video.play()?.catch(err => {
      if(!live(entry) || err.name === 'AbortError') return;
      if(err.name === 'NotAllowedError') notice(entry,'浏览器需要你确认播放。','点击播放');
      else failed(entry,'当前影片未能播放。');
    });
  }
  function arrived(entry) {
    if(!live(entry) || entry.target == null) return;
    const v = entry.video;
    if(v.readyState < 1) return;
    const buffered = v.buffered;
    if(!entry.complete && (!buffered.length || buffered.end(buffered.length-1)<entry.target+.12)) return;
    const at = entry.target;
    entry.target = null;
    if(Math.abs(v.currentTime-at)>.015) {
      // WebKit may report the old frame for a few events after a programme seek.
      entry.seek = {at,until:performance.now()+1200};
      v.currentTime = at;
    }
    clock(at);
    if(entry.resume) play(entry);
    if(v.readyState >= 2 && !v.seeking) waiting.hidden = true;
  }
  function jump(entry,at,resume) {
    if(!live(entry)) return;
    entry.target = at;
    entry.resume = resume;
    entry.video.pause();
    clock(at);
    recovery.hidden = true;
    waiting.hidden = false;
    arrived(entry);
  }

  // Some static hosts ignore byte ranges. Append the fragmented file as it downloads;
  // fall back to one seekable Blob on browsers without compatible Media Source support.
  function once(target, event, signal) {
    return new Promise((resolve,reject) => {
      if(signal.aborted) { reject(signal.reason); return; }
      const end = e => {
        target.removeEventListener(event,end);
        target.removeEventListener('error',end);
        signal.removeEventListener('abort',end);
        if(e.type === event) resolve();
        else reject(new Error(e.type));
      };
      target.addEventListener(event,end);
      target.addEventListener('error',end);
      signal.addEventListener('abort',end);
    });
  }
  function assign(entry,source) {
    entry.objectURL = URL.createObjectURL(source);
    entry.video.src = entry.objectURL;
  }
  async function stream(entry,response) {
    const signal = entry.request.signal;
    const media = new MediaSource();
    const ready = once(media,'sourceopen',signal);
    assign(entry,media);
    await ready;
    if(!live(entry)) return;
    media.duration = length;
    const buffer = media.addSourceBuffer(type);
    // Normalise Chromium’s 59.999999 microsecond rounding at the tail of 30 fps AVC.
    buffer.timestampOffset = .000001;
    const reader = response.body.getReader();
    const total = Number(response.headers.get('Content-Length'));
    let count = 0, offset = 0;
    const block = new Uint8Array(192*1024);
    async function append() {
      if(!live(entry) || !offset) return;
      buffer.appendBuffer(block.subarray(0,offset));
      await once(buffer,'updateend',signal);
      offset = 0;
      arrived(entry);
    }
    try {
      while(live(entry)) {
        const {value,done} = await reader.read();
        if(done) break;
        timer(entry);
        count += value.byteLength;
        if(total) meter.value = Math.min(1,count/total);
        let pos = 0;
        while(pos < value.byteLength && live(entry)) {
          const size = Math.min(value.byteLength-pos,block.length-offset);
          block.set(value.subarray(pos,pos+size),offset);
          pos += size; offset += size;
          if(offset === block.length) await append();
        }
      }
      await append();
      if(!live(entry)) return;
      if(!count || (total && count < total)) throw new Error('Incomplete file');
      if(media.readyState === 'open') media.endOfStream();
      entry.complete = true;
      arrived(entry);
    } finally {
      reader.releaseLock();
    }
  }
  async function download(entry) {
    const url = file(entry.shape);
    try {
      timer(entry);
      if(location.protocol === 'file:') {
        entry.complete = true;
        entry.video.src = url;
        return;
      }
      const response = await fetch(url,{signal:entry.request.signal});
      if(!live(entry)) return;
      if(!response.ok || /text\/html/i.test(response.headers.get('Content-Type')||'')) throw new Error('Missing video');
      if(entry.fragmented && !entry.simple && response.body && window.MediaSource?.isTypeSupported?.(type)) {
        entry.streaming = true;
        await stream(entry,response);
      } else {
        const total = Number(response.headers.get('Content-Length'));
        if(!response.body) {
          const blob = await response.blob();
          if(!live(entry)) return;
          entry.complete = true;
          assign(entry,blob);
        } else {
          const chunks=[], reader = response.body.getReader();
          let bytes=0;
          while(live(entry)) {
            const {done,value} = await reader.read();
            if(done) break;
            timer(entry);
            bytes+=value.byteLength;
            if(total) meter.value = Math.min(1,bytes/total);
            chunks.push(value);
          }
          if(!live(entry)) return;
          if(!bytes || (total && bytes<total)) throw new Error('Incomplete file');
          entry.complete = true;
          assign(entry,new Blob(chunks,{type:'video/mp4'}));
        }
      }
      if(live(entry) && entry.video.readyState>=1) clearTimeout(entry.timer);
    } catch(err) {
      if(!live(entry)) return;
      if(entry.streaming && err.name!=='TypeError') fallback(entry);
      else failed(entry,'影片加载失败，请检查网络后重试。');
    }
  }
  const position = entry => entry.target ?? (entry.video.ended?0:entry.video.currentTime);
  const playing = entry => entry.target == null ? !entry.video.paused : entry.resume;
  function fallback(entry) {
    if(live(entry)) start(entry.shape,position(entry),playing(entry) || entry.resume,true);
  }
  function start(shape,at=0,resume=true,simple=false) {
    const muted = task?.video.muted || false;
    const volume = task?.video.volume ?? 1;
    const speed = task?.video.playbackRate || 1;
    dispose();
    const video = document.createElement('video');
    const entry = task = {shape,target:at,resume,simple,video,request:new AbortController()};
    screen.dataset.shape = shape;
    swap.querySelector('span').textContent = shape === 'wide' ? '切换竖版' : '切换横版';
    video.controls = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('aria-label','周嘉豪 · 一分钟作品集，'+(shape === 'wide'?'横版':'竖版'));
    video.setAttribute('aria-describedby','reel-synopsis');
    video.muted = muted;
    try {video.volume = volume;} catch {}
    video.defaultPlaybackRate = speed;
    video.playbackRate = speed;
    const on = (name,fn) => video.addEventListener(name,() => {if(live(entry)) fn();});
    const syncClock = () => {
      if (entry.target != null || video.seeking) return;
      const seconds = video.currentTime, seek = entry.seek;
      if (seek && performance.now()<seek.until) {
        if (seconds < seek.at-.04 || seconds > seek.at+2) return;
        if (seconds > seek.at+.02) entry.seek = null;
      }
      clock(seconds);
    };
    on('loadedmetadata', () => {
      if(entry.complete) clearTimeout(entry.timer);
      arrived(entry);
    });
    on('progress', () => arrived(entry));
    on('waiting', () => {if(!video.paused) waiting.hidden=false;});
    for (const event of ['canplay','seeked','playing','loadeddata']) on(event,() => {
      arrived(entry);
      if(entry.target == null && video.readyState>=2) {
        waiting.hidden=true;
        if(event!=='loadeddata') syncClock();
      }
      if(event==='playing') {
        if(entry.target != null || document.hidden) video.pause();
        else {recovery.hidden = true; entry.resume=true;}
      }
    });
    on('timeupdate',syncClock);
    on('ended', () => {
      clock(length);
      waiting.hidden = true;
      current = -1;
      find('.reel-more strong').hidden = true;
      replay.hidden = false;
      details.href = '#projects';
      details.querySelector('span').textContent = '浏览全部项目';
      details.setAttribute('aria-label','浏览全部项目');
    });
    on('error', () => entry.streaming ? fallback(entry) : failed(entry,'此版本暂时无法播放，请重试或切换画幅。'));
    clock(at);
    recovery.hidden = true;
    waiting.hidden = false;
    meter.removeAttribute('value');
    mount.replaceChildren(video);
    entry.releaseControls=window.folioTransport?.(video,length,at=>{
      if(!live(entry))return;
      const resume=playing(entry);
      if(entry.complete || (video.buffered.length && video.buffered.end(video.buffered.length-1)>at+.05)){
        entry.target=null; entry.seek=null; video.currentTime=at; clock(at);
        if(resume&&video.paused)play(entry);
      }else jump(entry,at,resume);
    });
    download(entry);
  }
  function open(e) {
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0) return;
    opener = e.currentTarget;
    if(!screen.open) screen.showModal();
    e.preventDefault();
    root.classList.add('reel-open');
    start(preferred(), opener===main?(selected?markers[selected]:0):Number(opener.dataset.at || 0));
  }
  for(const a of [main,...entries]) {a.setAttribute('aria-haspopup','dialog');a.addEventListener('click',open);}
  swap.addEventListener('click', () => {
    if(task) start(task.shape==='wide'?'tall':'wide',position(task),playing(task) || !!task.failed);
  });
  chapters.forEach((b,index) => b.addEventListener('click',() => {
    if(!task) return;
    if(task.failed) start(task.shape,markers[index]);
    else jump(task,markers[index],true);
  }));
  replay.addEventListener('click', () => {
    if(task) { jump(task,0,true); task.video.focus({preventScroll:true}); }
  });
  retry.addEventListener('click', () => {
    if(!task) return;
    if(task.failed) start(task.shape,position(task));
    else play(task);
  });
  function clean() {
    if(screen.open) return;
    dispose();
    root.classList.remove('reel-open');
    opener?.focus({preventScroll:true});
    opener = null;
  }
  function close() {
    if(screen.open) screen.close();
    clean();
  }
  find('.reel-exit').addEventListener('click',close);
  screen.addEventListener('close',clean);
  screen.addEventListener('click', e => {
    if(e.target !== screen) return;
    const r = screen.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) close();
  });
  details.addEventListener('click', e => {
    if(!e.ctrlKey && !e.metaKey && !e.shiftKey) close();
  });
  document.addEventListener('visibilitychange', () => {
    if(task && document.hidden) {task.resume=false;task.video.pause();}
  });
  window.addEventListener('pagehide', close);
})();
