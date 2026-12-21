(() => {
  'use strict';
  const reducedMotion = window.folioPreference || window.matchMedia?.('(prefers-reduced-motion: reduce)') || {matches:true};
  function plainClick(event) {
    return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
  }

  const mediaDeadline = 12000;

  // Each caller owns its request. A closed dialog or a superseded selection can unsubscribe.
  function loadImage(url, ready, failed) {
    const image = new Image();
    let active = true;
    const timer = setTimeout(() => finish(false), mediaDeadline);
    function detach() {
      active = false;
      clearTimeout(timer);
      image.onload = image.onerror = null;
    }
    function cancel() {
      if (!active) return;
      detach();
      image.removeAttribute('src');
    }
    function finish(ok) {
      if (!active) return;
      detach();
      if (ok) ready(image);
      else {
        image.removeAttribute('src');
        failed();
      }
    }
    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    image.src = url;
    return cancel;
  }

  function bindShelf(shelf) {
    const disclosure = shelf.closest('details');
    const message = document.createElement('div');
    message.className = 'plate-failure';
    const note = document.createElement('span');
    note.setAttribute('role','status');
    note.textContent = '封面暂未载入。';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = '重试封面';
    message.append(note,retry);
    let cancel;
    function inspect(reload = false) {
      cancel?.();
      message.parentElement?.removeAttribute('data-unavailable');
      message.remove();
      if (disclosure && !disclosure.open) return;
      const radio = shelf.querySelector('input:checked');
      const figure = radio && shelf.querySelector('[data-plate="' + radio.id.slice(6) + '"]');
      const media = figure?.querySelector('.plate-media');
      let photo = media?.querySelector('img');
      if (!photo) return;
      if (reload) {
        const fresh = photo.cloneNode(false);
        fresh.loading = 'eager';
        photo.replaceWith(fresh);
        photo = fresh;
        radio.focus({preventScroll:true});
      }
      if (photo.complete && photo.naturalWidth) return;
      const timer = setTimeout(fail, mediaDeadline);
      function stop() {
        clearTimeout(timer);
        photo.removeEventListener('error',fail);
        photo.removeEventListener('load',loaded);
      }
      function loaded() {
        stop();
        media.removeAttribute('data-unavailable');
        message.remove();
      }
      function fail() {
        clearTimeout(timer);
        media.dataset.unavailable = '';
        media.append(message);
      }
      cancel = stop;
      photo.addEventListener('load',loaded);
      photo.addEventListener('error',fail);
      if (photo.complete && photo.currentSrc && !photo.naturalWidth) fail();
    }
    retry.addEventListener('click',() => inspect(true));
    shelf.addEventListener('change',() => inspect());
    disclosure?.addEventListener('toggle',() => inspect());
    window.addEventListener('pageshow',() => inspect());
    inspect();
  }

  function bindTypeComparison(loupe) {
    const split = loupe.querySelector('input');
    function setSplit() {
      loupe.style.setProperty('--split', split.value + '%');
      split.setAttribute('aria-valuetext', '专属字稿占 ' + split.value + '%');
    }
    const posters = [...loupe.querySelectorAll('img')];
    const full = document.querySelector('.full-types');
    const recovery = document.querySelector('.type-recovery');
    const retry = recovery?.querySelector('button');
    const printWindow = loupe.querySelector('.type-window');
    if (!split || !full || !retry || !printWindow || posters.length !== 2) return;
    let retrying = false;
    let retryTimer;
    function imageState() {
      const broken = posters.some(image => image.complete && !image.naturalWidth);
      const ready = posters.every(image => image.complete && image.naturalWidth);
      split.disabled = !ready;
      if (broken) {
        clearTimeout(retryTimer);
        loupe.hidden = true;
        recovery.hidden = false;
        full.open = true;
        retrying = false;
      } else if (ready) {
        clearTimeout(retryTimer);
        loupe.hidden = false;
        const restoreFocus = retrying && (document.activeElement === retry || document.activeElement === document.body);
        recovery.hidden = true;
        retry.disabled = false;
        retrying = false;
        if (restoreFocus) split.focus({preventScroll:true});
      }
    }
    for (const image of posters) {
      image.addEventListener('load', imageState);
      image.addEventListener('error', () => { retry.disabled = false; imageState(); });
    }
    retry.addEventListener('click', () => {
      retrying = true;
      retry.disabled = true;
      retryTimer = setTimeout(() => {
        retry.disabled = false;
        retrying = false;
        loupe.hidden = true;
        recovery.hidden = false;
        full.open = true;
      }, mediaDeadline);
      loupe.hidden = false;
      posters.filter(image => !image.naturalWidth).forEach(image => { image.src = image.getAttribute('src'); });
    });
    full.open = false;
    loupe.hidden = false;
    imageState();
    split.addEventListener('input', setSplit);
    function scrub(event) {
      const bounds = printWindow.getBoundingClientRect();
      split.value = String(Math.round((event.clientX - bounds.left) / bounds.width * 100));
      setSplit();
    }
    const touchScrub = x => {
      if (split.disabled) return;
      scrub({clientX:x});
      split.dispatchEvent(new Event('input',{bubbles:true}));
    };
    window.folioTouch?.(printWindow,{
      light:false, allow:()=>!split.disabled,
      move:({x})=>touchScrub(x),tap:e=>touchScrub(e.clientX)
    });
    printWindow.addEventListener('pointerdown', event => {
      if (event.pointerType!=='mouse'||!event.isPrimary || event.button !== 0) return;
      if (split.disabled) return;
      printWindow.setPointerCapture?.(event.pointerId);
      scrub(event);
    });
    printWindow.addEventListener('pointermove', event => {
      if (event.pointerType==='mouse' && !split.disabled && printWindow.hasPointerCapture?.(event.pointerId)) scrub(event);
    });
    printWindow.addEventListener('dragstart', event => event.preventDefault());
    setSplit();
  }

  function bindAtlas(atlas) {
    const artwork = atlas.querySelector('.exhibit img');
    const zoomLink = atlas.querySelector('.zoomable');
    const choices = [...atlas.querySelectorAll('[data-origin]')];
    const status = atlas.querySelector('[role=status]');
    if (!artwork || !zoomLink || !status || !choices.length) return;
    let cancel;
    function fail() {
      atlas.removeAttribute('aria-busy');
      status.classList.remove('sr-only');
      status.textContent = '这张插画未载入，点选街景主题重试。';
    }
    artwork.addEventListener('error', fail);
    if (artwork.complete && !artwork.naturalWidth) fail();
    for (const link of choices) {
      link.addEventListener('click',event => {
        if (!plainClick(event)) return;
        event.preventDefault();
        cancel?.();
        if (link.hasAttribute('aria-current') && artwork.complete && artwork.naturalWidth) {
          status.textContent = '';
          atlas.removeAttribute('aria-busy');
          return;
        }
        const caption = link.dataset.caption;
        atlas.setAttribute('aria-busy','true');
        status.classList.remove('sr-only');
        status.textContent = '正在载入' + caption.split(' · ')[0] + '插画…';
        cancel = loadImage(link.href,image => {
          artwork.src = image.src;
          artwork.alt = caption;
          atlas.querySelector('figcaption').textContent = caption;
          zoomLink.href = image.src;
          zoomLink.setAttribute('aria-label','放大：' + caption);
          for (const item of choices) {
            if (item === link) item.setAttribute('aria-current','true');
            else item.removeAttribute('aria-current');
          }
          atlas.removeAttribute('aria-busy');
          status.textContent = '已展示' + caption;
          status.classList.add('sr-only');
          if (!reducedMotion.matches && artwork.animate) {
            artwork.getAnimations?.().forEach(a=>a.cancel());
            artwork.animate([{opacity:.68,transform:'translateX(-4px)'},{opacity:1,transform:'none'}],{duration:180});
          }
        },fail);
      });
    }
  }

  function bindDieline(desk) {
    const steps = desk.querySelectorAll('button[data-step]');
    const diagrams = desk.querySelectorAll('[data-phase]');
    const detail = document.createElement('p');
    detail.className = 'phase-detail';
    detail.setAttribute('aria-live','polite');
    const controls = desk.querySelector('.process-steps');
    const replayButton = desk.querySelector('.fit-replay');
    const fitShape = desk.querySelector('.fit-shape');
    if (!controls || !steps.length || !diagrams.length || !replayButton || !fitShape) return;
    desk.append(detail);
    desk.dataset.enhanced = '';
    function showPhase(value) {
      const active = [...steps].find(item => item.dataset.step === value);
      if (!active) return;
      detail.textContent = active.querySelector('small')?.textContent || '';
      desk.dataset.step = value;
      for (const phase of diagrams) phase.hidden = phase.dataset.phase !== value;
      for (const item of steps) item.setAttribute('aria-pressed',String(item.dataset.step === value));
    }

    const slider = desk.querySelector('#fit-slider');
    const output = desk.querySelector('.fit-dial output');
    const both = desk.querySelector('#register-both');
    let frame = 0;
    function fit(value) {
      const fraction = value / 100;
      fitShape.setAttribute('d', 'M'+(96+12*fraction)+' '+(91+8*fraction)+'h'+(67-21*fraction)+'v'+(35+2*fraction)+'H'+(96+12*fraction)+'z');
      slider.value = value;
      output.textContent = value === 100 ? '校准后' : value === 0 ? '原排布' : '过渡 '+value+'%';
      slider.setAttribute('aria-valuetext',output.textContent);
    }
    function overlay() {
      if (!both.checked) {
        both.checked = true;
        both.dispatchEvent(new Event('change',{bubbles:true}));
      }
    }
    function replayFit() {
      if (reducedMotion.matches) return;
      cancelAnimationFrame(frame);
      overlay();
      const start = performance.now();
      function advance(now) {
        const p = Math.max(0, Math.min(1, (now-start)/900));
        fit(Math.round(p*p*(3-2*p)*100));
        if(p<1) frame=requestAnimationFrame(advance);
      }
      frame=requestAnimationFrame(advance);
    }
    function setReplayMode() {
      replayButton.hidden = reducedMotion.matches;
      if(reducedMotion.matches)cancelAnimationFrame(frame);
    }
    if(slider&&output&&both){
      slider.closest('.fit-dial').hidden=false;
      slider.addEventListener('input',()=>{
        const value=Number(slider.value);
        cancelAnimationFrame(frame); overlay(); fit(value);
      });
      desk.querySelector('.registration').addEventListener('change',()=>{
        cancelAnimationFrame(frame);
        fit(desk.querySelector('#register-original').checked?0:100);
      });
    }
    replayButton.addEventListener('click', replayFit);
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', setReplayMode);
    else reducedMotion.addListener?.(setReplayMode);
    setReplayMode();
    steps.forEach(step=>{ step.disabled = false; });
    function revealPhase() {
      const target = document.getElementById(location.hash.slice(1));
      const phase = target?.closest('[data-phase]');
      if (phase && desk.contains(phase)) showPhase(phase.dataset.phase);
    }
    showPhase(desk.dataset.step);
    revealPhase();
    window.addEventListener('hashchange',revealPhase);
    for (const step of steps) step.addEventListener('click',()=>{
      showPhase(step.dataset.step);
      const current = document.getElementById(location.hash.slice(1));
      if (current && desk.contains(current) && current.closest('[data-phase]')) {
        const phase = [...diagrams].find(item => !item.hidden);
        if (phase?.id) replaceFragment(phase.id);
      }
      if (step.dataset.step === '2') replayFit();
    });
  }

  function bindLightbox(dialog) {
    const large = dialog.querySelector('img');
    const loading = dialog.querySelector('.image-loading');
    const error = dialog.querySelector('.image-error');
    const retry = error?.querySelector('button');
    const close = dialog.querySelector('header button');
    const title = dialog.querySelector('#lightbox-title');
    if (!dialog.showModal || !large || !loading || !retry || !close || !title) return;
    let opener, cancel, batch=[],index=0,origin;
    const all=[...document.querySelectorAll('a.zoomable')];
    const meta=dialog.querySelector('.light-meta'),strip=dialog.querySelector('.light-scroll'),source=dialog.querySelector('.light-index a');
    function group(link){
      const file=new URL(link.href).pathname.split('/').pop();
      const match=file.match(/^(proof-(?:square|poster|banner|scene)|fresh|audio|shoe|type|mu)-/);
      if(match)return match[1];
      if(/^(coffee-|pixel-)/.test(file))return 'pixel';
      if(/^(liaobots|minimax)\./.test(file))return 'api';
      return file
    }
    function rotate(n){
      if(batch.length<=1||!dialog.open)return;
      index=(index+n+batch.length)%batch.length;opener=batch[index];displayImage()
    }
    for(const button of strip.querySelectorAll('button'))button.addEventListener('click',()=>rotate(+button.dataset.delta));
    dialog.addEventListener('keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();rotate(e.key==='ArrowRight'?1:-1)
    });
    const sheet=dialog.querySelector('.light-sheet');
    let touch;
    sheet.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
    sheet.addEventListener('touchend',e=>{
      const point=e.changedTouches[0],from=touch;touch=null;
      if(!from||!point||e.touches.length||window.visualViewport?.scale>1.02)return;
      const dx=point.clientX-from.clientX,dy=point.clientY-from.clientY;
      if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6)rotate(dx<0?1:-1)
    },{passive:true});
    sheet.addEventListener('touchcancel',()=>touch=null);
    function displayImage() {
      const label=opener.getAttribute('aria-label')?.replace(/^(?:放大查看|放大|查看)[：: ]*/,'')||opener.querySelector('img')?.alt||'作品大图';
      title.textContent=large.alt=label;meta.textContent='';
      source.href=opener.href;strip.hidden=batch.length<=1;
      strip.querySelector('output').textContent=(index+1)+' / '+batch.length;
      cancel?.();
      error.hidden = true;
      large.hidden = true;
      large.removeAttribute('src');
      loading.hidden = false;
      cancel = loadImage(opener.href, image => {
        if (!dialog.open) return;
        large.src = image.src;
        meta.textContent=image.naturalWidth+' × '+image.naturalHeight;
        large.hidden = false;
        loading.hidden = true;
      }, () => {
        if (!dialog.open) return;
        loading.hidden = true;
        error.hidden = false;
      });
    }
    retry.addEventListener('click',() => {
      close.focus({preventScroll:true});
      displayImage();
    });
    for (const link of document.querySelectorAll('.zoomable')) {
      link.addEventListener('click',event => {
        if (!plainClick(event)) return;
        event.preventDefault();
        origin=opener=link;
        const collection=group(link);
        batch=all.filter(it=>group(it)===collection);
        if(collection!=='proof-scene'){
          batch=[...new Set(batch.map(x=>x.href))].map(src=>src===link.href?link:batch.find(x=>x.href===src))
        }
        index=batch.indexOf(link);
        if (!dialog.open) dialog.showModal();
        displayImage();
        close.focus({preventScroll:true});
      });
    }
    close.addEventListener('click',() => dialog.close());
    dialog.addEventListener('click',event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) dialog.close();
    });
    dialog.addEventListener('close',() => {
      // Native close events are queued: a newer image may already have opened.
      if (dialog.open) return;
      cancel?.();
      large.removeAttribute('src');
      origin?.focus({preventScroll:true});
    });
  }

  function bindCaseFiles(files) {
    const links = Array.from(files.querySelectorAll('.case-file-list a'));
    const cases = links.map(link => document.getElementById(link.hash.slice(1)));
    if (!links.length || cases.some(item => !item)) return;
    function select(hash) {
      const index = links.findIndex(link => link.hash === hash);
      if (index < 0) return;
      links.forEach((link,i) => {
        if (i === index) link.setAttribute('aria-current','true');
        else link.removeAttribute('aria-current');
        cases[i].hidden = i !== index;
      });
    }
    function followLocation() {
      if (links.some(link => link.hash === location.hash)) {
        const article = document.getElementById(location.hash.slice(1));
        const wasHidden=article.hidden;
        select(location.hash);
        if (wasHidden) requestAnimationFrame(()=>{ if(location.hash==='#'+article.id) article.scrollIntoView({block:'start'}); });
      }
      else select(links[0].hash);
    }
    files.addEventListener('click',event => {
      const link = event.target.closest('.case-file-list a');
      if (!link || !plainClick(event)) return;
      event.preventDefault();
      select(link.hash);
      if (location.hash !== link.hash) {
        try { history.pushState(null,'',link.hash); }
        catch { location.hash = link.hash; }
      }
    });
    window.addEventListener('hashchange',followLocation);
    window.addEventListener('pageshow',followLocation);
    files.dataset.enhanced = '';
    followLocation();
  }

  // The transparent dark header belongs to the opening spread only.
  const cover=document.querySelector('.profile, .scene-track');
  const masthead=document.querySelector('.mast');
  if(cover&&masthead){
    const setTone=()=>masthead.classList.toggle('is-cover',cover.getBoundingClientRect().bottom>masthead.offsetHeight*.63);
    setTone();
    if('IntersectionObserver' in window){
      let watcher;
      function observeTone(){
        watcher?.disconnect();
        watcher=new IntersectionObserver(setTone,{rootMargin:'-'+Math.round(masthead.offsetHeight*.63)+'px 0px 0px'});
        watcher.observe(cover);
        setTone();
      }
      observeTone();
      if(window.ResizeObserver)new ResizeObserver(observeTone).observe(masthead);
    }else window.addEventListener('scroll',setTone,{passive:true});
    window.addEventListener('pageshow',setTone);
  }
  function sizeMast(mast) {
    function measure() {
      document.documentElement.style.setProperty('--mast-height',mast.offsetHeight + 'px');
    }
    if (window.ResizeObserver) new ResizeObserver(measure).observe(mast);
    else window.addEventListener('resize',measure);
    measure();
  }

  function replaceFragment(id) {
    try { history.replaceState(history.state,'','#' + id); }
    catch { /* Some file viewers disallow history changes. Keep the control usable. */ }
  }

  function revealControl() {
    const choice = document.getElementById(location.hash.slice(1));
    if (!choice?.matches('input[type=radio]')) return;
    const disclosure = choice.closest('details');
    if (disclosure) disclosure.open = true;
    if (!choice.checked) {
      choice.checked = true;
      choice.dispatchEvent(new Event('change',{bubbles:true}));
    }
    const panel = choice.closest('fieldset, [data-phase]');
    if (panel) requestAnimationFrame(() => {
      if (location.hash === '#' + choice.id) panel.scrollIntoView({block:'start',behavior:'instant'});
    });
  }

  document.addEventListener('change',event => {
    const next = event.target;
    if (!next.matches('input[type=radio][id]') || !next.checked) return;
    const current = document.getElementById(location.hash.slice(1));
    if (current !== next && current?.matches('input[type=radio]') && current.name === next.name) {
      replaceFragment(next.id);
    }
  });

  if (document.body.dataset.page === 'index') {
    const fan = document.querySelector('.fan');
    const start = document.querySelector('.profile-link');
    const fixed=start?.href,label=start?.textContent;
    function syncSample() {
      const sample = fan?.querySelector('input:checked');
      if (!start || !sample) return;
      const active=fan.closest('.feature-media')?.classList.contains('compare');
      const link=new URL(fixed);
      if(active){
        link.hash='flat-originals';link.searchParams.set('project','proof');link.searchParams.set('sample',sample.value);
      }
      const title=fan.querySelector('label[for="'+sample.id+'"]:not([aria-hidden])')?.textContent||'所选稿';
      start.textContent=active?'查看「'+title+'」':label;
      start.href=link.href;
    }
    const preview = document.querySelector('.featured-shot[data-sample]');
    if (preview) {
      const link = new URL(preview.href);
      link.searchParams.set('sample',preview.dataset.sample);
      preview.href = link.href;
    }
    fan?.addEventListener('change',syncSample);
    fan?.addEventListener('proofvisibility',syncSample);
    window.addEventListener('pageshow',syncSample);
    syncSample();
    function followBookmark() {
      const destination = document.getElementById(location.hash.slice(1));
      if (!destination?.classList.contains('legacy-fragment')) return;
      const address = new URL(destination.href);
      address.search = location.search;
      location.replace(address.href);
    }
    window.addEventListener('hashchange',followBookmark);
    followBookmark();
  }

  document.querySelectorAll('.showcase').forEach(bindShelf);
  document.querySelectorAll('.type-loupe').forEach(bindTypeComparison);
  document.querySelectorAll('.atlas').forEach(bindAtlas);
  document.querySelectorAll('.fold-desk').forEach(bindDieline);
  document.querySelectorAll('#lightbox').forEach(bindLightbox);
  document.querySelectorAll('.case-files').forEach(bindCaseFiles);
  document.querySelectorAll('.mast').forEach(sizeMast);
  window.addEventListener('hashchange',revealControl);
  revealControl();
})();
;(() => {
  'use strict';
  const figure = document.querySelector('#drawer-work .jewel-study');
  const toggle = figure?.querySelector('.jewel-action');
  if (!toggle) return;
  function setDrawer(open) {
    figure.dataset.drawer = open ? 'open' : 'closed';
    toggle.textContent = open ? '收回中层抽屉' : '拉开中层抽屉';
    toggle.setAttribute('aria-expanded', String(open));
  }
  setDrawer(false);
  toggle.addEventListener('click', () => setDrawer(figure.dataset.drawer !== 'open'));
  toggle.hidden = false;
  window.readingMotion?.follow(figure,value=>{
    figure.dataset.flow='';
    figure.style.setProperty('--slide',String(value));
    if((figure.dataset.drawer==='open')!==(value>=.5))setDrawer(value>=.5);
  },()=>{delete figure.dataset.flow},[toggle]);
})();

;(() => {
  const plates = document.querySelectorAll('.audio-plates .zoomable, .pixel-spread figure .zoomable');
  if (!plates.length) return;
  const active = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  plates.forEach(plate => {
    function reset() {
      for (const key of ['--tilt-x','--tilt-y','--spot-x','--spot-y']) plate.style.removeProperty(key);
    }
    plate.addEventListener('pointermove', event => {
      if (!active.matches || event.pointerType === 'touch') return;
      const box = plate.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      plate.style.setProperty('--tilt-x', ((.5-y)*7).toFixed(2)+'deg');
      plate.style.setProperty('--tilt-y', ((x-.5)*9).toFixed(2)+'deg');
      plate.style.setProperty('--spot-x', (x*100).toFixed(1)+'%');
      plate.style.setProperty('--spot-y', (y*100).toFixed(1)+'%');
    }, {passive:true});
    plate.addEventListener('pointerleave',reset);
    plate.addEventListener('pointercancel',reset);
    active.addEventListener?.('change',reset);
  });
})();
document.addEventListener('click',event=>{
  const link=event.target.closest?.('a[href^="#"]');
  if (link && !event.defaultPrevented && event.button===0) document.documentElement.classList.add('in-page-navigation');
});
window.addEventListener('pagehide',()=>document.documentElement.classList.remove('in-page-navigation'));
