(() => {
  'use strict';
  const root = document.querySelector('.proof');
  const find = id => document.getElementById(id);
  if (!root) return;
  const fallback = find('static-proof');
  function showFallbackReason() {
    const note = fallback?.querySelector('p')?.firstChild;
    if (note?.nodeType === Node.TEXT_NODE) note.textContent = '交互校样暂不可用，可先浏览静态样稿。';
    if (fallback) fallback.hidden = false;
    root.hidden = true;
  }
  // Keep the static proof intact if templates and the model catalogue drift apart.
  const required = ['cases','variants','model-menu','model','model-value','model-options','provider',
    'ratio','size','zoom','zoomOut','reset','variantLabel','caption','sample-rationale','subtitle',
    'ratioOut','art','proof-media-status','announce','proof-view','expand-proof','model-label','ratio-options',
    'original-ratio','size-picks','ratio-picks','ratios-menu','more-ratios','variantCount','size-note',
    'view-set','set-layer','set-note','target-caption','source-caption','fit-mode','fill-mode','guide-toggle','zoom-minus','zoom-plus','use-draft'];
  if (!find('quick-save') || !find('save-proof') || !find('proof-toast') || !fallback || required.some(id => !root.contains(find(id))) || !root.querySelector('.proof-stage')
      || !find('proof-media-status').querySelector('button') || !find('proof-media-status').querySelector('span')) {
    showFallbackReason();
    return;
  }
  let catalog, files;
  try {
    catalog = JSON.parse(find('catalog').textContent);
    files = JSON.parse(find('assets').textContent);
  } catch { showFallbackReason(); return; }
  const models = catalog?.models;
  const groups = catalog?.groups;
  const textValue = value => typeof value === 'string' && !!value.trim();
  const ratioValue = value => typeof value === 'string' && /^[1-9]\d{0,2}:[1-9]\d{0,2}$/.test(value);
  const listOf = (values, test) => Array.isArray(values) && values.length > 0 && values.every(test);
  const unique = values => new Set(values).size === values.length;
  function validModel(model) {
    return model && [model.id,model.label,model.provider].every(textValue)
      && listOf(model.ratios, ratioValue) && unique(model.ratios)
      && listOf(model.resolutions, textValue) && unique(model.resolutions);
  }
  function validGroup(group) {
    return Array.isArray(group) && group.length === 3 && group.slice(0,2).every(textValue) && listOf(group[2], entry =>
      Array.isArray(entry) && entry.length === 3 && textValue(entry[0]) && textValue(entry[1])
      && /^[a-z0-9-]+$/.test(entry[1]) && files?.[entry[1]] === './assets/' + entry[1] + '.webp' && ratioValue(entry[2]));
  }
  if (!listOf(models,validModel) || !unique(models.map(model => model.id)) ||
      !groups?.coffee || !Object.keys(groups).every(textValue) || !Object.values(groups).every(validGroup)) {
    showFallbackReason();
    return;
  }
  const firstGroup = groups.audio ? 'audio' : 'coffee';
  const defaults = {model:models[0].id, group:firstGroup, index:0, ratio:groups[firstGroup][2][0][2], size:models[0].resolutions[0], zoom:100, x:0, y:0, mode:'fit', grid:false};
  const treatment = {
    'audio-1':'新品发布。冷蓝光带勾出耳罩，金属描边标题呼应光线。',
    'audio-2':'商品详情。用灰色展台和留白衬托轮廓，突出头梁与耳罩。',
    'audio-3':'主题活动。用跑道和倾斜标题制造动势。运动场景不代表已验证防汗性能。',
    'fresh-poster':'竖版先读「慢焙时刻」，再落到咖啡包装与木刻底画。',
    'fresh-square':'方形首图集中保留品牌、包装与主标题，适合商品入口。',
    'fresh-banner':'横幅把画面拉开，为标题与商品分别留出位置。',
    'fresh-scene':'侧光和台面呈现包装的立体关系，交付给商品场景位。',
    'shoe-1':'橙色跑道呼应鞋面的橙蓝配色，形成推荐的运动场景。',
    'shoe-2':'自选简报把地点改为广州清晨桥下，蓝灰水泥和远处暖光改变场景氛围。'
  };
  const state = {...defaults};
  const sample = new URLSearchParams(location.search).get('sample');
  for (const [group,[,,variants]] of Object.entries(groups)) {
    const index = variants.findIndex(([,key]) => key === sample);
    if (index < 0) continue;
    Object.assign(state,{group,index,ratio:variants[index][2]});
    break;
  }
  const params = new URLSearchParams(location.search);
  const selectedModel = models.find(m => m.id === params.get('model')) || models[0];
  state.model = selectedModel.id;
  if (selectedModel.ratios.includes(params.get('ratio'))) state.ratio = params.get('ratio');
  if (selectedModel.resolutions.includes(params.get('size'))) state.size = params.get('size');
  const menu = find('model-menu');
  const modelOptions = find('model-options');
  const topRails = document.querySelectorAll('.mast, .scene-contents');
  const stage = root.querySelector('.proof-stage');
  const status = find('proof-media-status');
  const retry = status.querySelector('button');
  let art = find('art');
  let cancelImage;
  let displayedKey = '';
  let previewActive = !window.IntersectionObserver;
  let groupInMenu = null;
  function createButton(label, dataKey, value, container, thumbnail) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset[dataKey] = value;
    if (thumbnail) {
      const img = new Image();
      img.alt = '';
      img.loading = 'lazy';
      img.src = thumbnail;
      img.onerror = () => img.remove();
      button.append(img);
    }
    button.append(document.createTextNode(label));
    container.append(button);
    return button;
  }
  for (const model of models) {
    const button = createButton(model.label,'model',model.id,modelOptions);
    const provider = document.createElement('small');
    provider.textContent = model.provider;
    const spec = document.createElement('span');
    spec.className = 'model-spec';
    spec.textContent = model.ratios.length + ' 种画幅 · ' + model.resolutions.join(' / ');
    button.append(provider,spec);
  }
  for (const [key, entry] of Object.entries(groups)) {
    const firstImage = entry[2][0][1];
    const thumbnail = ['fresh-poster','audio-1','shoe-1'].includes(firstImage)
      ? './assets/' + firstImage + '-choice.webp' : files[firstImage];
    createButton(entry[0],'group',key,find('cases'),thumbnail);
  }
  function mark(container, dataKey, value) {
    for (const item of container.children) {
      item.setAttribute('aria-pressed', String(item.dataset[dataKey] === String(value)));
    }
  }
  function fillSelect(id, options, current) {
    const control = find(id);
    if (options.length !== control.length || options.some((v,i)=>v !== control.options[i].value)) {
      control.replaceChildren(...options.map(v=>new Option(v,v)));
    }
    control.value = current;
    control.disabled = options.length === 1;
  }
  function showImage(key, label) {
    if (!previewActive) return;
    stageFormat();
    if (displayedKey === key) return;
    cancelImage?.();
    displayedKey = key;
    // Use the actual preview node for the request so a second fetch cannot fail after preload.
    const candidate = new Image();
    candidate.id = 'art';
    candidate.draggable = false;
    candidate.alt = label;
    candidate.hidden = true;
    art.replaceWith(candidate);
    art = candidate;
    find('quick-save').disabled = save.disabled = true;
    stage.style.removeProperty('--source-image');
    stage.setAttribute('aria-busy','true');
    status.hidden = false;
    retry.hidden = true;
    status.querySelector('span').textContent = '正在载入校样…';
    const timer = setTimeout(failed, 12000);
    function finish() {
      clearTimeout(timer);
      candidate.onload = candidate.onerror = null;
      cancelImage = null;
    }
    function cancel() {
      finish();
      candidate.removeAttribute('src');
    }
    cancelImage = cancel;
    candidate.onload = () => {
      if (candidate !== art) return;
      finish();
      stage.style.setProperty('--source-image','url("'+candidate.src+'")');
      art.hidden = false;
      updateSave();
      draw();
      status.hidden = true;
      stage.setAttribute('aria-busy','false');
    };
    function failed() {
      if (candidate !== art) return;
      cancel();
      displayedKey = '';
      stage.setAttribute('aria-busy','false');
      status.querySelector('span').textContent = '校样暂未载入，可重试或切换方案。';
      retry.hidden = false;
    }
    candidate.onerror = failed;
    candidate.src = localFiles[key] || files[key];
  }
  const crop = root.querySelector('.crop');
  const sheet = root.querySelector('.preview-sheet');
  const view = find('proof-view');
  const figure = root.querySelector('.proof-result');
  const expand = find('expand-proof');
  const ratioOf = value => { const [w,h] = value.split(':'); return w / h; };
  const current = () => groups[state.group][2][state.index];
  const clamp = (n, max) => Math.min(max, Math.max(-max, n));
  const sizes = [...new Set(models.flatMap(m => m.resolutions))];
  const resetFrame = (mode = 'fit') => Object.assign(state, {zoom:100, x:0, y:0, mode});
  // Preview-only PNG. K sets the long edge of a local raster, never a model invocation.
  const save = find('save-proof');
  const toast = find('proof-toast');
  let noticeTimer, saving = false, frame;
  function notify(message) {
    clearTimeout(noticeTimer);
    const local = save.getBoundingClientRect().top < 110;
    (local ? root.querySelector('.size-field') : find('archive-lab')).append(toast);
    toast.classList.toggle('inline-toast',local);
    toast.textContent = message;
    toast.hidden = false;
    noticeTimer = setTimeout(()=>toast.hidden=true,4200);
  }
  function dimensions() {
    const edge = ({'1K':1024,'2K':2048,'4K':4096})[state.size] || 1024;
    const r = ratioOf(state.ratio);
    return [Math.round(edge * Math.min(1,r)), Math.round(edge * Math.min(1,1/r))];
  }
  function canSave() {
    return !saving && !studio.loading && displayedKey === current()[1] && !art.hidden && !!art.naturalWidth;
  }
  function updateSave() {
    find('quick-save').disabled = save.disabled = !canSave();
    save.title = '本地合成 PNG · ' + dimensions().join(' × ') + ' px。放大不会增加原图细节。';
  }
  // Both the stage and exported negative space come from Sculta sets.
  // Use two camera renders per set. No WebGL context is needed on mobile.
  const setNames = {audio:'声学展厅',coffee:'烘焙拱廊',shoe:'桥下跑道'};
  const setSwitch = find('view-set');
  const setLayer = find('set-layer');
  const studio = {key:'', photo:null, loading:null, failed:false, timer:0};
  let localFiles = {};
  try {
    const embedded = find('offline-assets');
    if (embedded) localFiles = JSON.parse(embedded.textContent) || {};
  } catch { /* Missing embedded media falls back to relative assets. */ }
  function solo(on) {
    stage.classList.toggle('solo',on);
    for (const panel of [sheet,stage.querySelector('.zoom-tools'),stage.querySelector('.fit-modes')]) {
      panel.inert=on;
    }
    find('guide-toggle').disabled=on;
    setSwitch.setAttribute('aria-pressed',String(on));
    setSwitch.querySelector('span').textContent=on?'回到海报':'看布景';
    setSwitch.title=on?'回到海报':'查看 Sculta 三维布景';
    setSwitch.setAttribute('aria-label',setSwitch.title);
    find('set-note').hidden=!on;
    find('set-note').textContent='Sculta  /  '+setNames[state.group];
  }
  setSwitch.addEventListener('click',()=>{
    if(studio.failed){studio.key='';stageFormat();return;}
    solo(!stage.classList.contains('solo'));
  });
  stage.addEventListener('keydown',event=>{
    if(event.key==='Escape' && stage.classList.contains('solo')) {
      event.preventDefault();
      event.stopPropagation();
      solo(false);
      setSwitch.focus({preventScroll:true});
    }
  });
  function sceneSource() {
    return 'set-'+state.group+'-'+(ratioOf(state.ratio)>1.15?'wide':'tall');
  }
  function stageFormat() {
    const r=ratioOf(state.ratio);
    const t=Math.max(0,Math.min(1,.53-.48*Math.log2(r)));
    root.style.setProperty('--shape',String(t));
    root.dataset.layout=r>1.5?'wide':r<.88?'tall':'square';
    stage.style.setProperty('--lens',String(1+.036*t));
    if (!root.dataset.framed) requestAnimationFrame(()=>requestAnimationFrame(()=>{root.dataset.framed='true';}));
    if (!previewActive) return;
    const name=sceneSource();
    if (studio.key===name) return;
    const sameSet=studio.key.startsWith('set-'+state.group+'-');
    studio.key=name;
    studio.photo=null;
    studio.failed=false;
    setSwitch.disabled=true;
    solo(false);
    clearTimeout(studio.timer);
    if (studio.loading) studio.loading.onerror=studio.loading.onload=null;
    if (!sameSet) setLayer.replaceChildren();
    stage.style.removeProperty('--scene-image');
    const candidate=new Image();
    studio.loading=candidate;
    candidate.alt='';
    candidate.draggable=false;
    candidate.decoding='async';
    function finish(ready) {
      if (studio.loading!==candidate) return;
      clearTimeout(studio.timer);
      studio.loading=null;
      studio.failed=!ready;
      candidate.onload=candidate.onerror=null;
      if (ready) {
        studio.photo=candidate;
        stage.style.setProperty('--scene-image','url("'+candidate.src+'")');
        setLayer.replaceChildren(candidate);
        setSwitch.disabled=false;
      } else {
        setLayer.replaceChildren();
        setSwitch.title='场景未载入，点击重试';
        setSwitch.setAttribute('aria-label',setSwitch.title);
        setSwitch.querySelector('span').textContent='重试布景';
        setSwitch.disabled=false;
      }
      draw();
      updateSave();
    }
    candidate.onload=async()=>{
      // Do not enable download before the new camera has decoded.
      try { if (candidate.decode) await candidate.decode(); }
      catch { finish(false); return; }
      finish(true);
    };
    candidate.onerror=()=>finish(false);
    studio.timer=setTimeout(()=>finish(false),9000);
    candidate.src=localFiles[name] || './assets/'+name+'.webp';
    updateSave();
  }
  function paintMat(ctx,width,height) {
    ctx.fillStyle=getComputedStyle(root).getPropertyValue('--stage-outer').trim() || '#172335';
    ctx.fillRect(0,0,width,height);
  }
  save.addEventListener('click',async()=>{
    if (!canSave()) return;
    if (stage.classList.contains('solo')) solo(false);
    const [width,height] = dimensions();
    const title = [groups[state.group][0],current()[0],width+'x'+height,'校样'].join('_');
    const {w,h,x,y} = frame;
    const canvas = document.createElement('canvas');
    saving = true;
    find('quick-save').disabled = save.disabled = true;
    save.setAttribute('aria-busy','true');
    try {
      canvas.width=width; canvas.height=height;
      const ctx = canvas.getContext('2d',{alpha:false});
      ctx.imageSmoothingQuality='high';
      if (w < 1 || h < 1) paintMat(ctx,width,height);
      ctx.drawImage(art,(.5+x-w/2)*width,(.5+y-h/2)*height,w*width,h*height);
      const blob = await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if (!blob) throw new Error('encoding');
      const link = document.createElement('a');
      link.href=URL.createObjectURL(blob);
      link.download=title+'.png';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      notify('已生成 PNG 校样 · ' + width + ' × ' + height + ' px');
    } catch (error) {
      notify(error?.name === 'SecurityError' ? '浏览器限制本地图片导出，请从网页版下载校样。' : '校样未能保存，请降低输出规格后重试。');
    } finally {
      canvas.width=canvas.height=0;
      saving = false;
      save.removeAttribute('aria-busy');
      updateSave();
    }
  });
  const locator = sheet.querySelector('.origin-map');
  function aim(e) {
    if (!locator.hasPointerCapture(e.pointerId)) return;
    const bounds = locator.getBoundingClientRect();
    state.x = (.5-(e.clientX-bounds.left)/bounds.width)*frame.w;
    state.y = (.5-(e.clientY-bounds.top)/bounds.height)*frame.h;
    draw();
  }
  locator.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button !== 0 || !locator.classList.contains('can-aim')) return;
    locator.setPointerCapture(e.pointerId);
    aim(e);
  });
  locator.addEventListener('pointermove',aim);
  locator.addEventListener('lostpointercapture',rememberSample);
  function setZoom(next) {
    const old = state.zoom;
    state.zoom = Math.max(100,Math.min(200,next));
    state.x *= state.zoom / old;
    state.y *= state.zoom / old;
    draw();
    queueRemember();
  }
  let maxX = 0, maxY = 0, drag;
  // The specific coffee package is centred at 74.6% in its 16:9 source.
  function setFit(mode) {
    resetFrame(mode);
    if (mode === 'fill' && current()[1] === 'fresh-banner') {
      state.x = -.246 * ratioOf(current()[2]) / ratioOf(state.ratio);
    }
    if (mode === 'fill' && current()[1] === 'audio-1' && ratioOf(state.ratio) > 1) {
      state.y = .16 * ratioOf(state.ratio) / ratioOf(current()[2]);
    }
  }
  if (params.get('mode') === 'fill') setFit('fill');
  const launchZoom = Number(params.get('zoom'));
  if (launchZoom >= 100 && launchZoom <= 200 && launchZoom % 5 === 0) {
    state.zoom = launchZoom;
    state.x *= launchZoom / 100;
    state.y *= launchZoom / 100;
  }
  for (const axis of ['x','y']) {
    const offset = params.get('pan_'+axis);
    if (offset && /^-?\d{1,2}(?:\.\d{1,8})?$/.test(offset)) state[axis] = Number(offset);
  }
  let queuedRemember;
  function queueRemember() {
    clearTimeout(queuedRemember);
    queuedRemember = setTimeout(rememberSample,180);
  }
  // Both the crop and its locator on the source use the same normalized coordinates.
  function draw() {
    const [, key, native] = current();
    const a = art.naturalWidth && art.naturalHeight ? art.naturalWidth / art.naturalHeight : ratioOf(native);
    const r = ratioOf(state.ratio);
    const full = state.mode === 'fit';
    const base = full ? Math.min : Math.max;
    const w = base(1,a/r) * state.zoom / 100;
    const h = base(1,r/a) * state.zoom / 100;
    maxX = Math.max(0, (w - 1) / 2);
    maxY = Math.max(0, (h - 1) / 2);
    state.x = clamp(state.x,maxX);
    state.y = clamp(state.y,maxY);
    frame = {w,h,x:state.x,y:state.y};
    const perc = value => value * 100 + '%';
    root.style.setProperty('--ratio', r);
    stage.style.setProperty('--native', a);
    Object.assign(art.style,{width:perc(w),height:perc(h),left:perc(.5+state.x),top:perc(.5+state.y)});
    const canPan = maxX > .001 || maxY > .001;
    crop.classList.toggle('pannable',canPan);
    crop.tabIndex = canPan ? 0 : -1;
    locator.classList.toggle('can-aim',canPan);
    const stacked = r >= 3 && r/a >= 1.45;
    const paired = stacked || (r < .88 && a/r > (canPan ? 1.22 : 1.5));
    crop.classList.toggle('has-margins',w < .99999 || h < .99999);
    stage.classList.toggle('set-extended',w < .975 || h < .975);
    sheet.classList.toggle('stacked',stacked);
    sheet.classList.toggle('paired',paired);
    sheet.querySelector('.source-pane').hidden = find('target-caption').hidden = !paired;
    if (paired) {
      find('source-caption').textContent = '原稿  ' + native + (canPan ? ' · 点击取景' : '');
      find('target-caption').textContent = '预览  ' + state.ratio;
      const win = sheet.querySelector('.map-window');
      win.hidden = !canPan;
      Object.assign(win.style,{left:perc((maxX-state.x)/w),top:perc((maxY-state.y)/h),
        width:perc(Math.min(1,1/w)),height:perc(Math.min(1,1/h))});
    }
    const grid = root.querySelector('.rule-thirds');
    grid.hidden = !state.grid;
    find('guide-toggle').setAttribute('aria-pressed',String(state.grid));
    find('fit-mode').setAttribute('aria-pressed',String(full));
    find('fill-mode').setAttribute('aria-pressed',String(!full));
    find('zoom').value = state.zoom;
    find('zoom').style.setProperty('--filled', (state.zoom-100)+'%');
    find('zoomOut').textContent = state.zoom + '%';
    find('zoom').setAttribute('aria-valuetext', state.zoom + '%');
    find('zoom-minus').disabled = state.zoom <= 100;
    find('zoom-plus').disabled = state.zoom >= 200;
    const mismatch = Math.abs(Math.log(a/r)) > .012;
    const visible = Math.max(1,Math.round(100/Math.max(1,w)/Math.max(1,h)));
    const note = studio.failed && (w<.99 || h<.99) ? '布景未能载入，校样暂用纯色衬底。' : canPan ? '保留原稿约 ' + visible + '%，拖动画面调整取景。'
      : mismatch ? '完整保留原稿，空白处延展' + setNames[state.group] + '。' : treatment[key] || current()[0];
    if (find('sample-rationale').textContent !== note) find('sample-rationale').textContent = note;
    const choice = find('use-draft');
    const variants = groups[state.group][2];
    const score = entry => Math.abs(Math.log(r / ratioOf(entry[2])));
    const better = variants.reduce((best,v)=>score(v)<score(best)?v:best,current());
    const centerAudio = key === 'audio-1' && r > 1 && !full &&
      (state.zoom !== 100 || Math.abs(state.y - clamp(.16*r/ratioOf(native),maxY)) > .01);
    if (centerAudio) {
      choice.hidden = false;
      choice.dataset.draft = 'focus-audio';
      choice.textContent = '对准耳机';
      choice.title = '保留画幅，将耳机移到取景中心';
      return;
    }
    choice.hidden = groups[state.group][1] !== '交付物' || score(current())-score(better)<.26;
    if (!choice.hidden) {
      choice.dataset.draft = variants.indexOf(better);
      choice.textContent = '换用' + better[0] + ' ↗';
      choice.title = '保留目标画幅 ' + state.ratio;
    }
  }
  function makeShape(button, ratio) {
    const glyph = document.createElement('span');
    glyph.className = 'ratio-shape';
    glyph.setAttribute('aria-hidden','true');
    const r = ratioOf(ratio);
    glyph.style.width = Math.max(.2,Math.min(1,r))+'em';
    glyph.style.height = Math.max(.2,Math.min(1,1/r))+'em';
    button.prepend(glyph);
  }
  const symbols = {
    'audio-1':'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4',
    'audio-2':'M3 4h18v16H3zM9 4v16m0-10h12',
    'audio-3':'M4 19 13 5M11 19l9-14M2 12h2m14 0h4',
    'shoe-1':'M1 19h9a7 7 0 0 0 0-14H1m0 10h9a3 3 0 0 0 0-6H1m3-4v4m0 6v4',
    'shoe-2':'M2 18v-8h20v8M5 18v-4m14 4v-4M3 8l6-4 6 4M4 20h16'
  };
  function variantButton([name,key,ratio],i) {
    const button = createButton(name,'option',String(i),find('variants'));
    if (!symbols[key]) return makeShape(button,ratio);
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const path = document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',symbols[key]);
    svg.append(path);
    button.prepend(svg);
  }
  for(const size of sizes) createButton(size,'quality',size,find('size-picks'));
  function formats(model) {
    const list = find('ratio-options');
    if (list.dataset.owner !== model.id) {
      list.replaceChildren();
      for(const ratio of model.ratios) makeShape(createButton(ratio,'format',ratio,list),ratio);
      list.dataset.owner = model.id;
    }
    const quick = find('ratio-picks');
    const favorites = ['1:1','3:4','9:16','16:9'].filter(r=>model.ratios.includes(r));
    if (!favorites.includes(state.ratio)) favorites.splice(3,1,state.ratio);
    if (quick.dataset.values !== favorites.join()) {
      quick.replaceChildren();
      for(const ratio of favorites) makeShape(createButton(ratio,'format',ratio,quick),ratio);
      quick.dataset.values = favorites.join();
    }
    mark(quick,'format',state.ratio);
    mark(list,'format',state.ratio);
    mark(find('size-picks'),'quality',state.size);
    for(const el of find('size-picks').children) el.disabled = !model.resolutions.includes(el.dataset.quality);
    find('size-note').textContent = (model.resolutions.length === 1 ? '仅 ' + state.size + ' · ' : '') + dimensions().join(' × ') + ' px';
    const original = find('original-ratio');
    original.disabled = !model.ratios.includes(current()[2]) || current()[2] === state.ratio;
    original.textContent = (original.disabled ? '原稿 ' : '还原至 ') + current()[2];
  }
  function rememberSample() {
    try {
      const url = new URL(location.href);
      url.searchParams.set('sample',current()[1]);
      url.searchParams.set('project','proof');
      url.hash='flat-originals';
      url.searchParams.delete('layer');url.searchParams.delete('panel');
      if (state.ratio !== current()[2]) url.searchParams.set('ratio',state.ratio);
      else url.searchParams.delete('ratio');
      if (state.model !== defaults.model) url.searchParams.set('model',state.model);
      else url.searchParams.delete('model');
      if (state.size !== defaults.size) url.searchParams.set('size',state.size);
      else url.searchParams.delete('size');
      if (state.mode === 'fill') url.searchParams.set('mode','fill');
      else url.searchParams.delete('mode');
      if (state.zoom !== 100) url.searchParams.set('zoom',state.zoom);
      else url.searchParams.delete('zoom');
      for (const axis of ['x','y']) {
        if (state.mode === 'fill' || state[axis] !== 0) url.searchParams.set('pan_'+axis, Number(state[axis].toFixed(7)));
        else url.searchParams.delete('pan_'+axis);
      }
      if (location.href !== url.href) history.replaceState(history.state,'',url);
    } catch { /* Local file previews may restrict history. */ }
  }
  function render(message = '') {
    if (stage.classList.contains('solo') && message) solo(false);
    const model = models.find(item => item.id === state.model);
    const [product, axis, variants] = groups[state.group];
    const [label,key,native] = current();
    const changes = [];
    if (!model.ratios.includes(state.ratio)) {
      state.ratio = model.ratios.includes(native) ? native : model.ratios[0];
      resetFrame();
      changes.push('画幅已调整为 ' + state.ratio);
    }
    if (!model.resolutions.includes(state.size)) {
      state.size = model.resolutions[0];
      changes.push('规格已调整为 ' + state.size);
    }
    mark(modelOptions,'model',state.model);
    mark(find('cases'),'group',state.group);
    if (groupInMenu !== state.group) {
      find('variants').replaceChildren();
      variants.forEach(variantButton);
      groupInMenu = state.group;
    }
    mark(find('variants'),'option',state.index);
    fillSelect('ratio',model.ratios,state.ratio);
    fillSelect('size',model.resolutions,state.size);
    formats(model);
    updateSave();
    find('variantLabel').textContent = axis;
    find('variantCount').textContent = (state.index+1) + ' / ' + variants.length;
    find('model-value').textContent = model.label;
    find('provider').textContent = model.provider;
    find('caption').textContent = label;
    root.dataset.sample = key;
    find('subtitle').textContent = product;
    find('ratioOut').textContent = state.ratio + '  ·  ' + state.size;
    const notice = changes.join('，');
    if (notice && message) notify(notice);
    find('announce').textContent = [message, notice].filter(Boolean).join('，');

    showImage(key,product + '，' + label);
    draw();
    if (message) rememberSample();
  }
  function choose(group, index, keep = false) {
    if (!Object.prototype.hasOwnProperty.call(groups,group)) return;
    const variants = groups[group][2];
    if (index === undefined) index = group === state.group ? state.index : 0;
    if (!variants[index]) return;
    if (group === state.group && index === state.index) {
      if (!displayedKey) render();
      return;
    }
    resetFrame();
    Object.assign(state,{group,index,ratio:keep ? state.ratio : variants[index][2]});
    render(variants[index][0] + '，目标画幅 ' + state.ratio);
  }
  function wireMenu(menu,trigger,modelOptions) {
    function closeMenu(returnFocus) {
      menu.open = false;
      if (returnFocus) trigger.focus({preventScroll:true});
    }
    function positionMenu() {
      if (!menu.open || !modelOptions.clientWidth) return;
      const view = window.visualViewport;
      const top = view?.offsetTop || 0;
      const bottom = top + (view?.height || innerHeight);
      const bounds = trigger.getBoundingClientRect();
      // The chapter rail may stick directly below the masthead or scroll away.
      let availableTop = top;
      for (const rail of topRails) {
        const box = rail.getBoundingClientRect();
        if (box.top < bounds.top && box.bottom > availableTop)
          availableTop = box.bottom;
      }
      const gap = 8 + parseFloat(getComputedStyle(document.documentElement).fontSize) * .25;
      const above = bounds.top - availableTop - gap;
      const below = bottom - bounds.bottom - gap;
      const up = below < modelOptions.scrollHeight + 2 && above > below;
      menu.toggleAttribute('data-above',up);
      modelOptions.style.setProperty('--menu-room', Math.max(44, Math.floor(up ? above : below)) + 'px');
    }
    // Keep the active choice inside the menu without scrolling the whole chapter.
    function exposeOption(button) {
      if (!button) return;
      const top = button.offsetTop;
      if (top < modelOptions.scrollTop) modelOptions.scrollTop = top;
      else if (top + button.offsetHeight > modelOptions.scrollTop + modelOptions.clientHeight)
        modelOptions.scrollTop = top + button.offsetHeight - modelOptions.clientHeight;
    }
    menu.addEventListener('toggle',() => {
      if (!menu.open) return;
      positionMenu();
      requestAnimationFrame(positionMenu);
      exposeOption(modelOptions.contains(document.activeElement) ? document.activeElement :
        modelOptions.querySelector('[aria-pressed=true]'));
    });
    // Recompute after the details element opens and when late font loading moves the trigger.
    const refreshOpenMenu = () => { if (menu.open) positionMenu(); };
    if ('ResizeObserver' in window) {
      const resize = new ResizeObserver(refreshOpenMenu);
      resize.observe(root);
      topRails.forEach(rail => resize.observe(rail));
    }
    document.fonts?.ready.then(refreshOpenMenu);
    window.addEventListener('resize',positionMenu);
    window.addEventListener('scroll',positionMenu,{passive:true});
    window.visualViewport?.addEventListener('resize',positionMenu);
    window.visualViewport?.addEventListener('scroll',positionMenu);
    menu.addEventListener('keydown',event=>{
      if (event.key === 'Escape' && menu.open) {
        event.preventDefault(); closeMenu(true); return;
      }
      const columns = menu.id === 'ratios-menu' ? 4 : 1;
      if (!['ArrowUp','ArrowDown','Home','End'].includes(event.key) &&
          !(columns > 1 && ['ArrowLeft','ArrowRight'].includes(event.key))) return;
      event.preventDefault();
      menu.open = true;
      const items = Array.from(modelOptions.children);
      const active = items.indexOf(document.activeElement);
      const selected = items.findIndex(el=>el.getAttribute('aria-pressed') === 'true');
      const i = active === -1 ? selected : active;
      let next = event.key === 'Home' ? 0 : items.length-1;
      if (event.key === 'ArrowDown') next = active === -1 ? selected : (i+columns)%items.length;
      if (event.key === 'ArrowUp') next = (i+items.length-columns)%items.length;
      if (event.key === 'ArrowLeft') next = (i+items.length-1)%items.length;
      if (event.key === 'ArrowRight') next = (i+1)%items.length;
      positionMenu();
      items[next].focus({preventScroll:true});
      exposeOption(items[next]);
    });
    document.addEventListener('pointerdown',event=>{
      if (menu.open && !menu.contains(event.target)) closeMenu(false);
    });
    menu.addEventListener('focusout',event=>{
      if (event.relatedTarget && !menu.contains(event.relatedTarget)) closeMenu(false);
    });
    menu.addEventListener('focusin',event=>{
      if (modelOptions.contains(event.target)) exposeOption(event.target);
    });
    return closeMenu;
  }
  const closeModels = wireMenu(menu,find('model'),modelOptions);
  const closeFormats = wireMenu(find('ratios-menu'),find('more-ratios'),find('ratio-options'));
  function setFormat(ratio) {
    if (!models.find(m => m.id === state.model).ratios.includes(ratio)) return;
    resetFrame();
    state.ratio = ratio;
    render('目标画幅 ' + ratio);
  }
  const slot = document.createComment('preview');
  const focusExpand = () => expand.focus({preventScroll:true});
  function enlarge() {
    if (view.open) { view.close(); return; }
    figure.replaceWith(slot);
    view.append(figure);
    expand.querySelector('span').hidden = false;
    expand.setAttribute('aria-label','关闭放大预览');
    expand.title = '关闭放大预览';
    view.showModal();
    focusExpand();
  }
  view.addEventListener('close',()=>{
    solo(false);
    slot.replaceWith(figure);
    expand.querySelector('span').hidden = true;
    expand.setAttribute('aria-label','放大预览');
    expand.title = '放大预览';
    focusExpand();
  });
  view.addEventListener('click', e=>{ if(e.target === view) view.close(); });
  if (!view.showModal) expand.hidden = true;
  crop.addEventListener('pointerdown',event=>{
    if (!crop.classList.contains('pannable') || !event.isPrimary || event.button !== 0) return;
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY,ox:state.x,oy:state.y,
      width:crop.clientWidth,height:crop.clientHeight};
    crop.setPointerCapture(event.pointerId);
  });
  crop.addEventListener('pointermove',event=>{
    if (event.pointerId !== drag?.id) return;
    state.x = drag.ox + (event.clientX-drag.x) / drag.width;
    state.y = drag.oy + (event.clientY-drag.y) / drag.height;
    draw();
  });
  crop.addEventListener('lostpointercapture',()=>{drag = null; rememberSample();});
  crop.addEventListener('keydown',event=>{
    if (!crop.classList.contains('pannable')) return;
    const n = event.shiftKey ? .16 : .04;
    if (event.key==='ArrowRight') state.x+=n;
    else if (event.key==='ArrowLeft') state.x-=n;
    else if (event.key==='ArrowUp') state.y-=n;
    else if (event.key==='ArrowDown') state.y+=n;
    else return;
    event.preventDefault();
    draw();
    queueRemember();
  });
  crop.addEventListener('dblclick',()=>{resetFrame();draw();rememberSample();});
  root.addEventListener('click',event=>{
    const b = event.target.closest('button');
    if (!b) return;
    if (b === retry) {
      const [label,key] = current();
      showImage(key,groups[state.group][0] + '，' + label);
      stage.focus({preventScroll:true});
    } else if (b.dataset.model) {
      const chosen = models.find(item => item.id === b.dataset.model);
      if (!chosen) return;
      state.model = chosen.id;
      closeModels(true); render('已选择 ' + chosen.label);
    } else if (b.dataset.group) choose(b.dataset.group);
    else if (b.dataset.option !== undefined) choose(state.group,Number(b.dataset.option));
    else if (b.dataset.format) {
      closeFormats(find('ratio-options').contains(b));
      setFormat(b.dataset.format);
    } else if (b.dataset.quality) {
      state.size = b.dataset.quality; render('输出规格 ' + state.size);
    } else if (b.id === 'reset') {
      Object.assign(state,defaults);
      render('已恢复默认校样。');
    } else if (b.id === 'original-ratio') {
      setFormat(current()[2]);
      find('ratio-picks').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
    } else if (b.id === 'use-draft') {
      if (b.dataset.draft === 'focus-audio') {
        setFit('fill');
        draw();
        rememberSample();
      } else choose(state.group,Number(b.dataset.draft),true);
      stage.focus({preventScroll:true});
    } else if (b === expand) enlarge();
    else if (b.id === 'zoom-minus') setZoom(state.zoom-10);
    else if (b.id === 'zoom-plus') setZoom(state.zoom+10);
    else if (b.id === 'guide-toggle') { state.grid = !state.grid; draw(); }
    else if (['center-proof','fit-mode','fill-mode'].includes(b.id)) {
      setFit(b.id === 'fill-mode' ? 'fill' : 'fit');
      draw();
      rememberSample();
    }
  });
  find('ratio').addEventListener('change',e=>setFormat(e.target.value));
  find('size').addEventListener('change',e=>{state.size=e.target.value; render('输出规格 ' + state.size);});
  find('zoom').addEventListener('input',event=>setZoom(Number(event.target.value)));
  window.addEventListener('pageshow',() => {
    closeModels(false); closeFormats(false); render();
  });
  render();
  root.hidden = false;
  save.hidden = false;
  find('quick-save').addEventListener('click',()=>save.click());
  fallback.hidden = true;
  if (!previewActive) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) activate();
    }, {rootMargin:'200px'});
    function activate() {
      if (previewActive) return;
      previewActive = true;
      observer.disconnect();
      root.removeEventListener('focusin', activate);
      const [label, key] = groups[state.group][2][state.index];
      showImage(key, groups[state.group][0] + '，' + label);
    }
    observer.observe(root);
    root.addEventListener('focusin', activate);
  }
})();
