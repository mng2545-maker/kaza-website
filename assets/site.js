{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const motion=matchMedia('(prefers-reduced-motion: reduce)');

// Gentle reveal on scroll
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
$$('.rise').forEach(e=>seen.observe(e));
const line=$('.line');
if(line)new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){line.classList.add('in');o.disconnect()}}),{threshold:.2}).observe(line);

// Home: the doorway opens onto the street as you scroll
const walk=$('.walk');
if(walk){
  const door=walk.querySelector('.door'),img=door.querySelector('img'),shade=door.querySelector('.shade'),city=door.querySelector('.nyc'),text=walk.querySelector('.over'),head=$('header');
  // Preserve native scrolling, link navigation and the original homepage underneath.
  const entry=$('.entry'),crest=$('.entry-crest'),shield=crest.querySelector('g');
  const aperture=$('.entry-window'),word=$('.entry-word');
  const clamp=n=>Math.min(1,Math.max(0,n));
  const smooth=n=>{const a=clamp(n);return a*a*(3-2*a)};
  let previousZoom=-1,travel=0,endScale=1,pivot=0,unit=1,windowTop=0;
  function measureEntry(){
    const atHome=travel>0&&Math.abs(scrollY-travel)<1;
    document.body.classList.toggle('revealing',!motion.matches);
    travel=entry.getBoundingClientRect().height;
    // Keep the link destination in view on a resize or a phone rotation.
    if(atHome&&Math.abs(scrollY-travel)>=1)scrollTo({top:Math.ceil(travel),behavior:'instant'});
    const box=crest.getBoundingClientRect();
    unit=box.width/644;
    // The aperture is 200 units wide. Its straight sides run from y=290 to 628.
    // At the end every corner must be inside the opening, on tall phones too.
    endScale=Math.max(1,document.documentElement.clientWidth/(200*unit),travel/(200*unit))*1.03;
    pivot=(travel/2-(box.top-entry.querySelector('.entry-panel').getBoundingClientRect().top))/unit;
    previousZoom=-1;
  }
  function revealEntry(y){
    const t=motion.matches?0:y>=travel-1?1:clamp(y/Math.max(1,travel));
    if(t===previousZoom)return false;
    previousZoom=t;
    entry.classList.toggle('through',t===1);
    const scale=Math.pow(endScale,t*(.65+.35*t));
    const cy=390+(pivot-390)*smooth(t/.6);
    // Align the top of the street photo with the rising arch of the shield.
    windowTop=motion.matches?0:Math.max(0,travel/2+(cy-pivot-213*scale)*unit-2);
    shield.setAttribute('transform',`translate(322 ${cy}) scale(${scale}) translate(-322 -390)`);
    word.style.opacity=1-smooth(t/.12);
    aperture.style.opacity=1-smooth((t-.26)/.30);
    head.style.setProperty('--nav-opacity',smooth((t-.89)/.11));
    return true;
  }
  const FOCUS=.45; // where the people are across the photo
  let last=-1;
  const mix=(a,b,t)=>a+(b-a)*t;
  const step=()=>{
    const changed=revealEntry(scrollY);
    const p=motion.matches?0:clamp((scrollY-travel)/Math.max(1,walk.offsetHeight-travel-door.clientHeight));
    if(p===last&&!changed)return;last=p;
    const w=door.clientWidth,h=door.clientHeight,small=w<=900;
    // See the street through the crest first, then let the photo settle into its arch.
    const arrival=motion.matches?1:smooth((previousZoom-.64)/.32);
    const e=1-arrival+smooth(p/.72);
    // The arch at rest: left, top, right and bottom edges
    let L,T,R;const B=h;
    if(small){const aw=Math.min(w*.8,440);L=(w-aw)/2;R=L+aw;T=Math.max(text.querySelector('.btn').offsetTop+84,h-aw*1.35)}
    else{const aw=Math.min(w*.41,h*.86);R=w-Math.max(20,w*.05);L=R-aw;T=h*.13}
    // Photo drawn to fill the arch, then the whole screen (3:2 photo)
    const cover=(cw,ch)=>{const s=Math.max(cw/3,ch/2);return[s*3,s*2]};
    const [aw,ah]=cover(R-L,(B-T)*1.04),[fw,fh]=cover(w,h);
    const ax=Math.min(L,Math.max(R-aw,(L+R)/2-aw*FOCUS)),ay=T,fx=Math.min(0,Math.max(w-fw,w/2-fw*mix(.5,FOCUS,arrival))),fy=(h-fh)/2;
    const l=mix(L,0,e),tp=mix(T,0,e),r=mix(R,w,e),rad=mix((R-L)/2,0,Math.max(0,e*1.25-.25));
    door.style.clipPath=`inset(${tp}px ${w-r}px 0 ${l}px round ${rad}px ${rad}px 0 0)`;
    Object.assign(img.style,{inset:'auto',left:0,top:0,maxWidth:'none',width:fw+'px',height:fh+'px',transform:`translate(${mix(ax,fx,e)}px,${Math.max(windowTop,mix(ay,fy,e))}px) scale(${mix(aw/fw,1,e)})`});
    const copy=motion.matches?1:smooth((previousZoom-.87)/.13);
    const o=copy*Math.max(0,1-p*4),q=Math.min(1,Math.max(0,(p-.55)/.25));
    text.style.opacity=o;text.style.visibility=o?'visible':'hidden';text.style.transform=`translateY(${-p*120}px)`;
    shade.style.opacity=q;city.style.opacity=q;city.style.transform=`translateY(${(1-q)*30}px)`;
    head.classList.toggle('w',e>.9);
  };
  let due=0;const ask=()=>{if(!due)due=requestAnimationFrame(()=>{due=0;step()})},redo=()=>{last=-1;measureEntry();ask()};
  addEventListener('scroll',ask,{passive:true});
  addEventListener('resize',redo);
  addEventListener('pageshow',redo);
  if(motion.addEventListener)motion.addEventListener('change',redo);
  else motion.addListener(redo);
  document.fonts&&document.fonts.ready.then(redo);
  // Keyboard users can Tab from the logo right into the navigation.
  head.addEventListener('focusin',ev=>{
    if(ev.target!==head&&scrollY<travel)scrollTo({top:Math.ceil(travel),behavior:'instant'});
  });
  measureEntry();step();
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
  const show=()=>{const w=who();$$('[data-for]').forEach(e=>e.hidden=!e.dataset.for.includes(w));g('nl').textContent=w=='intern'?'What would you like to work on?':'Your message';g('send').textContent=w=='user'?'Join the waitlist':'Send';g('msg').textContent=''};
  const want=location.hash.slice(1),r=want&&form.querySelector(`[value="${CSS.escape(want)}"]`);if(r)r.checked=true;
  $$('[name=who]').forEach(e=>e.addEventListener('change',show));show();
  form.addEventListener('submit',e=>{e.preventDefault();const m=g('email');
    if(!m.value.trim()||!m.validity.valid){m.setAttribute('aria-invalid','true');g('msg').textContent='Please enter a valid email address.';m.focus();return}
    m.removeAttribute('aria-invalid');
    // TODO: connect this to a real sign-up service.
    g('msg').textContent='Sign-ups aren’t open yet, so nothing was sent or saved. Please check back soon.'});
}
}
