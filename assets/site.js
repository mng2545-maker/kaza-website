{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// Gentle reveal on scroll
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
$$('.rise').forEach(e=>seen.observe(e));
const line=$('.line');
if(line)new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){line.classList.add('in');o.disconnect()}}),{threshold:.2}).observe(line);

// Home: walk through the doorway as you scroll
const walk=$('.walk');
if(walk&&!calm){
  const img=walk.querySelector('img'),glow=walk.querySelector('.glow'),text=walk.querySelector('.over');
  // Centre of the front door in each picture, as a share of its width and height
  const doors={wide:[.74,.79],tall:[.5,.76]};
  let last=-1;
  const step=()=>{
    const p=Math.min(1,Math.max(0,scrollY/(walk.offsetHeight-innerHeight)));
    if(p!==last){last=p;
      const W=img.naturalWidth||2000,H=img.naturalHeight||1125,DOOR=W>H?doors.wide:doors.tall;
      const w=img.clientWidth,h=img.clientHeight,k=Math.max(w/W,h/H),pos=getComputedStyle(img).objectPosition.split(' ').map(parseFloat);
      const x=(w-W*k)*pos[0]/100+W*k*DOOR[0],y=(h-H*k)*pos[1]/100+H*k*DOOR[1];
      const s=1+6*p*p*p+1.1*p,m=Math.min(1,p*1.25);
      img.style.transformOrigin=`${x}px ${y}px`;
      img.style.transform=`translate(${(w/2-x)*m*m}px,${(h/2-y)*m*m}px) scale(${s})`;
      glow.style.opacity=Math.max(0,(p-.62)/.3);
      const o=Math.max(0,1-p*3.2);text.style.opacity=o;text.style.transform=`translateY(${-p*140}px)`;text.style.visibility=o?'visible':'hidden';
    }};
  let due=0;const ask=()=>{if(!due)due=requestAnimationFrame(()=>{due=0;step()})};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',()=>{last=-1;ask()});img.addEventListener('load',()=>{last=-1;ask()});step();
}

// App page: the phone changes with each chapter
const chapters=$$('.ch'),screens=$$('aside .scr');
if(chapters.length){
  chapters.forEach((c,i)=>{const m=document.createElement('div');m.className='phone m';m.setAttribute('aria-hidden','true');m.append(screens[i].cloneNode(true));c.append(m)});
  const mid=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)screens.forEach((s,i)=>s.classList.toggle('on',i===chapters.indexOf(e.target)))}),{rootMargin:'-50% 0px -50% 0px'});
  chapters.forEach(c=>mid.observe(c));
}

const menu=$('.menu');
if(menu){addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false});menu.addEventListener('toggle',()=>{document.body.style.overflow=menu.open?'hidden':''});addEventListener('pagehide',()=>{menu.open=false})}

// Join form
const form=$('#f');
if(form){
  const g=i=>document.getElementById(i),who=()=>form.querySelector('[name=who]:checked').value;
  const show=()=>{const w=who();$$('[data-for]').forEach(e=>e.hidden=!e.dataset.for.includes(w));g('nl').textContent='Your message';g('send').textContent=w=='user'?'Join the waitlist':'Send';g('msg').textContent=''};
  const want=location.hash.slice(1),r=want&&form.querySelector(`[value="${CSS.escape(want)}"]`);if(r)r.checked=true;
  $$('[name=who]').forEach(e=>e.addEventListener('change',show));show();
  form.addEventListener('submit',e=>{e.preventDefault();const m=g('email');
    if(!m.value.trim()||!m.validity.valid){m.setAttribute('aria-invalid','true');g('msg').textContent='Please enter a valid email address.';m.focus();return}
    m.removeAttribute('aria-invalid');
    // TODO: connect this to a real sign-up service.
    g('msg').textContent='Sign-ups aren’t open yet, so nothing was sent or saved. Please check back soon.'});
}

// Internship applications: paste the Tally form's embed address between the quotes,
// for example https://tally.so/embed/abc123. Until then the page says "Applications open soon".
const APPLY_FORM='';
const apply=$('#apply-form');
if(apply&&APPLY_FORM){
  const f=document.createElement('iframe');f.src=APPLY_FORM;f.title='Internship application form';
  apply.replaceChildren(f);
}
}
