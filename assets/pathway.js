// Role-specific navigation is carried by links, never by a cookie or browser history.
(() => {
  'use strict';
  const via = new URLSearchParams(location.search).get('via');
  const routes = new Map([
    ['aigc', {title:'AIGC 视觉设计师', order:['personal','workbench','packaging']}],
    ['product', {title:'AI 产品经理', order:['workbench','packaging','personal']}],
    ['packaging-design', {title:'包装设计师', order:['packaging','personal','workbench']}]
  ]);
  const route = routes.get(via);
  const current = document.body.dataset.page;
  if (!route || !route.order.includes(current)) return;

  const {order,title} = route;
  const position = order.indexOf(current);
  const entry = './' + via + '.html';
  const chapters = {
    workbench: {label:'商品视觉工作台', cover:'audio'},
    packaging: {label:'包装工作经历', cover:'paper'},
    personal: {label:'个人视觉设计', cover:'cafe'}
  };
  const chapterLink = id => './' + id + '.html?via=' + via;
  const query = selector => document.querySelector(selector);
  const nav = query('.mast .bar nav');
  const tabs = new Map();

  // Only rewrite known, relative document links. Keep fragments, media,
  // editor controls and generated object URLs untouched.
  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    if (href && href.split('?')[0] === './assets/profile.pdf') {
      link.href = './assets/cv-' + via + '.pdf?v=61';
      link.download = '周嘉豪_' + title.replace(/ /g,'') + '_简历.pdf';
      link.setAttribute('aria-label','下载周嘉豪的' + title + '简历 PDF');
      const caption = link.querySelector('span');
      if (caption) caption.textContent = '岗位简历';
      else link.textContent = '下载岗位简历';
      continue;
    }
    const match = /^\.\/(index|personal|workbench|packaging)\.html(?=[?#]|$)/.exec(href);
    if (!match) continue;
    const id = match[1];
    if (id === 'index') {
      link.href = entry + (link.hash === '#practice' ? '#about' : link.hash);
      if (link.classList.contains('wordmark')) link.setAttribute('aria-label','周嘉豪，返回' + title + '作品集');
    } else {
      const params = new URLSearchParams(link.search);
      params.set('via',via);
      link.href = match[0] + '?' + params + link.hash;
      if (link.parentElement === nav) tabs.set(id,link);
    }
  }
  if (nav && tabs.size === order.length) {
    const about = nav.querySelector('a[href$="#about"]');
    for (const id of order) nav.insertBefore(tabs.get(id),about);
  }
  const number = query('.scene-lead .chapter-role > span');
  if (number) number.textContent = String(position + 1).padStart(2,'0');
  const closing = query('footer .closing-id p');
  if (closing) closing.textContent = '广州 · ' + title + '求职作品集';

  // Preserve the existing anchor nodes observed by the chapter motion engine.
  function neighbour(link,step) {
    if (!link) return;
    const id = order[position + step];
    const caption = document.createElement('small');
    caption.textContent = id ? (step < 0 ? '上一章' : '下一章') : '作品集';
    link.href = id ? chapterLink(id) : entry + '#projects';
    link.replaceChildren(caption,id ? chapters[id].label : (step < 0 ? '项目经历' : '回到项目经历'));
    if (id && step > 0) {
      const cover = new Image(1440,810);
      cover.alt = '';
      cover.loading = 'lazy';
      cover.src = './assets/cover-' + chapters[id].cover + '.webp';
      link.append(cover);
    }
  }
  neighbour(query('.chapter-end > a:first-child'),-1);
  neighbour(query('.chapter-end > a:last-child'),1);
})();
