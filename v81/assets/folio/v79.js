/*
 * 周嘉豪作品集 · V79 交互增强脚本（零外部依赖，兼容 prefers-reduced-motion）
 * 1. 去原生黑条的极简视频控制器
 * 2. 沐间青柚 160px 手机搜索缩略图实测切换器
 * 3. S3 精品展板与实测图点击放大灯箱（支持 Esc / 左右键）
 */
(() => {
  'use strict';

  /* 1. 自定义极简视频控件 */
  const fmt = (sec) => {
    if (!Number.isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const videos = [...document.querySelectorAll('.stage video')];
  videos.forEach((v) => {
    if (v.closest('.v79-vwrap')) return;
    v.removeAttribute('controls');
    v.setAttribute('playsinline', '');

    const wrap = document.createElement('div');
    wrap.className = 'v79-vwrap';
    v.parentNode.insertBefore(wrap, v);
    wrap.appendChild(v);

    const bar = document.createElement('div');
    bar.className = 'v79-vbar';
    bar.innerHTML =
      '<button type="button" class="v79-vplay" aria-label="播放或暂停短片">▶ 播放</button>' +
      '<div class="v79-vprog" role="slider" tabindex="0" aria-label="播放进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>' +
      '<span class="v79-vtime">0:00</span>' +
      '<button type="button" class="v79-vmute" aria-label="静音切换">静音</button>';
    wrap.appendChild(bar);

    const playBtn = bar.querySelector('.v79-vplay');
    const muteBtn = bar.querySelector('.v79-vmute');
    const prog = bar.querySelector('.v79-vprog');
    const fill = prog.querySelector('i');
    const timeEl = bar.querySelector('.v79-vtime');

    const syncUI = () => {
      playBtn.textContent = v.paused ? '▶ 播放' : '❚❚ 暂停';
      muteBtn.textContent = v.muted ? '开声' : '静音';
      const pct = v.duration ? Math.min(100, (v.currentTime / v.duration) * 100) : 0;
      fill.style.width = pct.toFixed(1) + '%';
      prog.setAttribute('aria-valuenow', String(Math.round(pct)));
      timeEl.textContent = v.duration ? `${fmt(v.currentTime)} / ${fmt(v.duration)}` : fmt(v.currentTime);
    };

    const togglePlay = () => {
      if (v.paused) {
        videos.forEach((o) => { if (o !== v && !o.paused) o.pause(); });
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    };

    playBtn.addEventListener('click', togglePlay);
    v.addEventListener('click', togglePlay);
    muteBtn.addEventListener('click', () => {
      v.muted = !v.muted;
      syncUI();
    });
    prog.addEventListener('click', (e) => {
      if (!v.duration) return;
      const r = prog.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      v.currentTime = ratio * v.duration;
      syncUI();
    });
    prog.addEventListener('keydown', (e) => {
      if (!v.duration) return;
      if (e.key === 'ArrowRight') { v.currentTime = Math.min(v.duration, v.currentTime + 2); syncUI(); }
      if (e.key === 'ArrowLeft') { v.currentTime = Math.max(0, v.currentTime - 2); syncUI(); }
    });

    ['play', 'pause', 'timeupdate', 'loadedmetadata', 'ended'].forEach((ev) => v.addEventListener(ev, syncUI));
    syncUI();
  });

  /* 2. 沐间青柚 160px 缩略图实测切换 */
  document.querySelectorAll('.v79-verify160').forEach((box) => {
    const btns = [...box.querySelectorAll('.v79-tabs button')];
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.scale || 'full';
        box.setAttribute('data-scale', mode);
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });
  });

  /* 3. 沉浸式点击放大灯箱 */
  const triggers = [...document.querySelectorAll('[data-v79-zoom]')];
  if (triggers.length) {
    let dlg = document.querySelector('dialog.v79-lightbox');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.className = 'v79-lightbox';
      dlg.innerHTML =
        '<div class="v79-lb-head"><span class="v79-lb-title"></span>' +
        '<div><button type="button" class="v79-lb-prev" aria-label="上一张">←</button> ' +
        '<button type="button" class="v79-lb-next" aria-label="下一张">→</button> ' +
        '<button type="button" class="v79-lb-close" aria-label="关闭大图">关闭 ×</button></div></div>' +
        '<div class="v79-lb-body"><img alt=""></div>';
      document.body.appendChild(dlg);
    }

    const titleEl = dlg.querySelector('.v79-lb-title');
    const imgEl = dlg.querySelector('.v79-lb-body img');
    let idx = 0;

    const show = (i) => {
      idx = (i + triggers.length) % triggers.length;
      const t = triggers[idx];
      const src = t.getAttribute('data-v79-zoom') || t.querySelector('img')?.src || '';
      const label = t.getAttribute('data-v79-title') || t.querySelector('img')?.alt || '';
      imgEl.src = src;
      imgEl.alt = label;
      titleEl.textContent = `${idx + 1} / ${triggers.length}　${label}`;
    };

    triggers.forEach((t, i) => {
      t.addEventListener('click', () => {
        show(i);
        if (!dlg.open) dlg.showModal();
      });
    });

    dlg.querySelector('.v79-lb-prev').addEventListener('click', () => show(idx - 1));
    dlg.querySelector('.v79-lb-next').addEventListener('click', () => show(idx + 1));
    dlg.querySelector('.v79-lb-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }
})();
