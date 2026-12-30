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
  document.querySelector('header .logo').focus({preventScroll:true});
  window.scrollTo({top:0});
});
}
