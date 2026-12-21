// Reading sequences in the body of a chapter. The article and its anchors stay in normal flow.
(()=>{
  'use strict';
  const story=window.readingMotion?.story;
  if(!story)return;
  const q=(s,r=document)=>r.querySelector(s);
  const all=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const clamp=x=>Math.min(1,Math.max(0,x));
  const set=(el,k,n)=>el.style.setProperty(k,String(+n.toFixed(4)));
  const enter=(el,key,start,end)=>{
    if(!el)return;
    story(el,v=>set(el,key,v),{start,end,ambient:true,reset:()=>el.style.removeProperty(key)});
  };

  // Land the headline first. Its explanation settles as the corresponding image enters.
  for(const head of all('.story-head,.revision>header,.case-brief-title,.mu-titleline,.archive-title,.pixel-jacket-copy,.draft-narrative,.atlas-copy,.inspect-copy,.label-audit>div,.mu-ident>div,.mu-media>div:first-child,.stress>div:first-child,.handoff-text header,.shoe-case>div:first-child,.scent-notes')){
    head.classList.add('read-text');
    enter(head,'--read-in',.01,.28);
  }
  for(const group of all('.rule-notes,.channel-path,.stress dl,.results-ledger dl,.handoff-text dl')){
    for(const row of group.children){
      row.classList.add('read-row');
      enter(row,'--read-row',.025,.275);
    }
  }
  for(const panel of all('.proof-result,.revision-version,.scent-exhibition,.mu-films,.channel-view,.ui-insets,.stress-sheet,.mu-media>div:first-child .exhibit')){
    panel.classList.add('read-work');
    enter(panel,'--unveil',.035,.385);
  }

  const desk=q('#revision'),press=q('.press-table');
  if(desk&&press){
    // A single proof runs through the real pre- and post-edit files. The unedited scene stays put.
    const notes=q('.press-tools p',desk);
    const tools=all('[data-proof-view]',desk);
    const first=desk.dataset.view;
    const original=notes.textContent;
    // The automatic scrub is visual. Announce deliberate actions only.
    let phase='';
    const describe=(view,caption)=>{
      if(phase===view)return;
      phase=view;desk.dataset.view=view;
      for(const btn of tools)btn.setAttribute('aria-pressed',String(btn.dataset.proofView===view));
      notes.textContent=caption;
    };
    story(press,t=>{
      if(!phase)notes.setAttribute('aria-live','off');
      const cut=clamp((t-.13)/.55);
      set(press,'--pass',cut);
      set(press,'--mark',clamp((t-.7)/.30));
      press.classList.add('in-review');
      if(t<.14)describe('before','原稿「慢焙时刻」使用专属木刻字稿。');
      else if(t<.73)describe('after','对照「周末开杯」的排字，场景图保持不变。');
      else describe('delta',original);
    },{start:.09,end:.52,controls:[desk],reset(manual){
      if(!manual&&phase)describe(first,original);
      phase='';press.classList.remove('in-review');notes.removeAttribute('aria-live');
    }});
  }

  const loupe=q('.type-loupe');
  if(loupe){
    const slider=q('#type-split');
    story(loupe,t=>{
      if(slider.disabled)return;
      const x=Math.round(12+76*Math.sin(t*Math.PI*.834));
      slider.value=String(x);
      loupe.dataset.ink=x>56?'art':x<44?'live':'pair';
      slider.setAttribute('aria-valuetext','专属字稿占 '+x+'%');
      loupe.style.setProperty('--split',x+'%');
    },{start:.125,end:.61,controls:[loupe],reset:()=>delete loupe.dataset.ink});
  }

  const pack=q('.path-proof');
  if(pack){
    const slider=q('#handoff-split');
    const caption=q('figcaption',pack);
    const copy=q('.handoff-text');
    let state;
    function split(t){
      const next=t<.23?'box':t<.8?'separate':'paths';
      if(state!==next){
        state=next;
        copy.dataset.highlight=state;
        caption.textContent=state==='box'?'交付示意 · 先看盒面图案在成盒后的比例':state==='separate'?'交付示意 · 把图案轮廓从样机中分离':'交付示意 · 成盒看外观，矢量路径保留可编辑节点';
      }
      set(pack,'--pull',t);
      slider.value=String(Math.round(t*100));
      slider.setAttribute('aria-valuetext','分离 '+slider.value+'%');
    }
    q('.path-controls',pack).hidden=false;
    slider.addEventListener('input',()=>split(slider.valueAsNumber/100));
    split(1);
    story(pack,split,{start:.12,end:.56,finishAtBottom:true,controls:[slider]});
  }

  const lens=q('.label-lens');
  if(lens){
    const panel=q('.label-photo',lens),slider=q('#label-split',lens);
    const modes=all('input[name=lens]',lens);
    q('.tone-track',lens).hidden=false;
    lens.classList.add('tone-proof');
    const split=t=>{
      const n=Math.round(t*100);
      slider.value=String(n);
      slider.setAttribute('aria-valuetext','灰度覆盖 '+n+'%');
      lens.style.setProperty('--gray-cut',n+'%');
      lens.classList.toggle('tone-between',n>0&&n<100);
      modes[0].checked=n===0;modes[1].checked=n===100;
    };
    slider.addEventListener('input',()=>split(slider.valueAsNumber/100));
    for(const input of modes)input.addEventListener('change',()=>split(input.id==='lens-color'?0:1));
    split(modes[1].checked?1:0);
    story(lens,t=>split(clamp((t-.09)/.82)),{start:.16,end:.605,controls:[lens]});
  }
  // A film remains under its own player controls. Move the printed item and screen, never the playhead.
  const media=q('.mu-films');
  if(media){
    const video=q('video',media);
    const lock=story(media,t=>{
      if(video.paused)set(media,'--lift',t);
    },{start:.06,end:.44,finishAtBottom:true,controls:[media],reset:()=>media.style.removeProperty('--lift')});
    video.addEventListener('play',lock);
  }
})();