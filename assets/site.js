{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// Gentle reveal on scroll
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
$$('.rise').forEach(e=>seen.observe(e));
const line=$('.line');
if(line)new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){line.classList.add('in');o.disconnect()}}),{threshold:.2}).observe(line);

// Home: the doorway opens onto the street as you scroll
const walk=$('.walk');
if(walk){
  const door=walk.querySelector('.door'),img=door.querySelector('img'),shade=door.querySelector('.shade'),city=door.querySelector('.nyc'),text=walk.querySelector('.over'),head=$('header');
  const FOCUS=.45; // where the people are across the photo
  let last=-1;
  const mix=(a,b,t)=>a+(b-a)*t;
  const step=()=>{
    const p=calm?0:Math.min(1,Math.max(0,scrollY/Math.max(1,walk.offsetHeight-innerHeight)));
    if(p===last)return;last=p;
    const w=door.clientWidth,h=door.clientHeight,small=w<=900,t=Math.min(1,p/.72),e=t*t*(3-2*t);
    // The arch at rest: left, top, right and bottom edges
    let L,T,R;const B=h;
    if(small){const aw=Math.min(w*.8,440);L=(w-aw)/2;R=L+aw;T=Math.max(text.querySelector('.btn').offsetTop+84,h-aw*1.35)}
    else{const aw=Math.min(w*.41,h*.86);R=w-Math.max(20,w*.05);L=R-aw;T=h*.13}
    // Photo drawn to fill the arch, then the whole screen (3:2 photo)
    const cover=(cw,ch)=>{const s=Math.max(cw/3,ch/2);return[s*3,s*2]};
    const [aw,ah]=cover(R-L,(B-T)*1.04),[fw,fh]=cover(w,h);
    const ax=Math.min(L,Math.max(R-aw,(L+R)/2-aw*FOCUS)),ay=T,fx=Math.min(0,Math.max(w-fw,w/2-fw*FOCUS)),fy=(h-fh)/2;
    const l=mix(L,0,e),tp=mix(T,0,e),r=mix(R,w,e),rad=mix((R-L)/2,0,Math.max(0,e*1.25-.25));
    door.style.clipPath=`inset(${tp}px ${w-r}px 0 ${l}px round ${rad}px ${rad}px 0 0)`;
    Object.assign(img.style,{inset:'auto',left:0,top:0,maxWidth:'none',width:fw+'px',height:fh+'px',transform:`translate(${mix(ax,fx,e)}px,${mix(ay,fy,e)}px) scale(${mix(aw/fw,1,e)})`});
    const o=Math.max(0,1-p*4),q=Math.min(1,Math.max(0,(p-.55)/.25));
    text.style.opacity=o;text.style.visibility=o?'visible':'hidden';text.style.transform=`translateY(${-p*120}px)`;
    shade.style.opacity=q;city.style.opacity=q;city.style.transform=`translateY(${(1-q)*30}px)`;
    head.classList.toggle('w',e>.9);
  };
  let due=0;const ask=()=>{if(!due)due=requestAnimationFrame(()=>{due=0;step()})},redo=()=>{last=-1;ask()};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',redo);document.fonts&&document.fonts.ready.then(redo);step();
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
