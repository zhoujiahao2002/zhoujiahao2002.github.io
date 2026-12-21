/* Pixel Coffee: turn a pair of printed faces, inspect a detail, compare the four streets. */
(() => {
  'use strict';
  const chapter = document.querySelector('#pixel');
  const story = window.readingMotion?.story;
  if (!chapter || !story) return;
  const q = s => chapter.querySelector(s);
  const part = (name,tag='span') => {
    const item = document.createElement(tag);
    item.className = name;
    return item;
  };

  // The two guides are copies of the actual flat artwork. At rest the link is
  // the unmodified photograph, including its original caption and zoom action.
  function proofs() {
    const deck = q('.face-deck');
    const pair = q('.faces [data-side="pair"] a');
    const sides = ['front','back'].map(side => q('.faces [data-side="' + side + '"] img'));
    if (!deck || !pair || sides.some(img=>!img)) return;
    const leaves = part('pc-proof-leaves');
    leaves.setAttribute('aria-hidden','true');
    sides.forEach(img => {
      const leaf = part('pc-proof-leaf');
      leaf.style.backgroundImage = 'url("' + img.src + '")';
      leaves.append(leaf);
    });
    pair.append(leaves);
    story(pair, t => {
      if (!q('#face-pair').checked || location.hash==='#face-pair') {
        deck.style.removeProperty('--pc-turn');
        return;
      }
      deck.style.setProperty('--pc-turn',t);
    }, {start:.16,end:.51,controls:[deck],reset:()=>deck.style.removeProperty('--pc-turn')});
  }

  // Coordinates refer to the fixed original crop, expressed in its width.
  // The highlighted portion follows the same trajectory as the lens.
  function inspect() {
    const root = q('#preflight');
    const link = q('.inspect-paper a');
    const artwork = link?.querySelector('img');
    if (!root || !artwork) return;
    const lens = part('pc-proof-lens');
    lens.setAttribute('aria-hidden','true');
    lens.style.backgroundImage = 'url("' + artwork.src + '")';
    link.append(lens);
    const reset = () => root.style.removeProperty('--pc-lens');
    story(link,t=>{
      if (q('.inspect-paper').dataset.spot!=='origin') {reset();return}
      root.style.setProperty('--pc-lens',t);
    },{start:.14,end:.62,controls:[root],reset});
  }

  // Keep the original atlas link as the only high-resolution selection.
  // The other three landmarks use the same source links and error handling.
  function streetRack() {
    const root=q('#origin-atlas'), rack=q('#origin-art .exhibit');
    const choices=[...chapter.querySelectorAll('a[data-origin]')];
    if (!root || !rack || choices.length!==4 || !CSS.supports('width:1cqw')) return;
    const previews=choices.slice(1).map((link,i)=>{
      const card=part('pc-street-card','button');
      card.type='button';
      card.style.setProperty('--slot',i);
      card.append(part('pc-street-name'));
      rack.append(card);
      card.addEventListener('click',()=>choices[Number(card.dataset.index)].click());
      return card;
    });

    let selected=null, manual=false;
    const update=()=>{
      const current=choices.find(c=>c.hasAttribute('aria-current'));
      if (!current || current===selected) return;
      selected=current;
      choices.filter(c=>c!==current).forEach((choice,i)=>{
        const card=previews[i];
        card.dataset.index=choices.indexOf(choice);
        card.firstElementChild.textContent=choice.dataset.caption.split(' · ').pop().replace('街心雕像','雕像');
        card.setAttribute('aria-label','切换至'+choice.dataset.caption);
        card.style.backgroundImage='url("'+choice.href+'")';
      });
    };
    const open=t=>{
      rack.classList.add('pc-street-rack');
      rack.style.setProperty('--pc-open',t);
      for (const card of previews) {
        if(card.inert!==(t<.58))card.inert=t<.58;
      }
    };
    const takeOver=()=>{
      if (!rack.classList.contains('pc-street-rack')) return;
      manual=true;
      open(1);
    };
    root.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))takeOver()});
    root.addEventListener('click',takeOver,true);
    const observer=new MutationObserver(update);
    observer.observe(q('.origin-choices'),{subtree:true,attributes:true,attributeFilter:['aria-current']});
    open(0);
    story(rack,t=>{
      update();
      if (!manual)open(t);
    },{start:.09,end:.425,reset:()=>{
      manual=false;
      // Preserve the same layout height on exit, including when returning from a deep link.
      open(1);
    }});
  }
  proofs();inspect();streetRack();
})();