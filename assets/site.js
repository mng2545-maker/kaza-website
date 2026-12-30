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
// Join form
const form=$('#f');
if(form){
  const g=i=>document.getElementById(i),who=()=>form.querySelector('[name=who]:checked').value;
  const show=()=>{const w=who();$$('[data-for]').forEach(e=>e.hidden=!e.dataset.for.includes(w));g('msg').textContent=''};
  const want=location.hash.slice(1),r=want&&form.querySelector(`[value="${CSS.escape(want)}"]`);if(r)r.checked=true;
  $$('[name=who]').forEach(e=>e.addEventListener('change',show));show();
  form.addEventListener('submit',e=>{e.preventDefault();const m=g('email');
    if(!m.value.trim()||!m.validity.valid){m.setAttribute('aria-invalid','true');g('msg').textContent='Please enter a valid email address.';m.focus();return}
    m.removeAttribute('aria-invalid');
    const preview=g('proof');
    const list=preview.querySelector('dl');
    list.replaceChildren();
    const fields=who()==='partner'?['name','email','note']:['name','email','city','want'];
    for(const id of fields){
      const field=g(id);
      if(!field.value.trim()) continue;
      const term=document.createElement('dt'),value=document.createElement('dd');
      term.textContent=field.labels[0].textContent;
      value.textContent=field.value;
      list.append(term,value);
    }
    g('msg').textContent='';
    form.hidden=true;
    preview.hidden=false;
    preview.focus();
    g('edit').onclick=()=>{
      preview.hidden=true;
      form.hidden=false;
      m.focus();
    };});
}
}
