{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// Gentle reveal on scroll
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
$$('.rise').forEach(e=>seen.observe(e));
const menu=$('.menu');
if(menu){
  const toggle=menu.querySelector('summary');
  const links=[...menu.querySelectorAll('a')];
  const mobile=matchMedia('(max-width:900px)');
  const close=()=>{menu.open=false};
  mobile.addEventListener('change',close);
  addEventListener('pagehide',close);
  menu.addEventListener('toggle',()=>{
    document.body.style.overflow=menu.open?'hidden':'';
    // Hide siblings along the open menu's ancestor chain from keyboard and screen readers.
    if(menu.open){
      for(let node=menu;node!==document.body;node=node.parentElement){
        for(const other of node.parentElement.children){
          if(other!==node && !other.inert && !other.matches('script')){
            other.dataset.menuBlocked='';
            other.inert=true;
          }
        }
      }
    }else{
      for(const other of $$('[data-menu-blocked]')){
        delete other.dataset.menuBlocked;
        other.inert=false;
      }
    }
    toggle.textContent=menu.open?'Close':'Menu';
  });
  document.addEventListener('keydown',e=>{
    if(!menu.open)return;
    if(e.key==='Escape'){close();toggle.focus()}
    if(e.key==='Tab'){
      const last=links.at(-1);
      if(e.shiftKey && document.activeElement===toggle){e.preventDefault();last.focus()}
      else if(!e.shiftKey && document.activeElement===last){e.preventDefault();toggle.focus()}
    }
  });
}
const topLink=document.querySelector('.to-top');
topLink?.addEventListener('click',e=>{
  e.preventDefault();
  window.scrollTo({top:0,behavior:'instant'});
  // Let the scroll animation restore the navigation before moving focus.
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelector('.entry, header .logo').focus({preventScroll:true})));
});
}

// Make room when readers increase letter, word or line spacing. Measure the
// heading again when the user's stylesheet or browser text size changes.
{
  const title = document.querySelector('h1');
  function textLayout(){
    const style = getComputedStyle(title);
    const em = parseFloat(style.fontSize);
    const expanded = parseFloat(style.letterSpacing) > .055 * em ||
      parseFloat(style.wordSpacing) > .09 * em || parseFloat(style.lineHeight) > 1.32 * em;
    document.documentElement.classList.toggle('expanded-text', expanded);
  }
  if(title && typeof ResizeObserver !== 'undefined' && typeof getComputedStyle === 'function'){
    textLayout();
    new ResizeObserver(textLayout).observe(title);
  }
}
