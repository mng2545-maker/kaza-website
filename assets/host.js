const tabs = [...document.querySelectorAll('.host-pick button')];
const examples = document.querySelector('.host-examples');
const plans = [...examples.querySelectorAll('.host-plan')];
let current = 0;
function select(index) {
  current = (index + plans.length) % plans.length;
  tabs.forEach((button,i) => {
    button.setAttribute('aria-pressed', i === current);
    plans[i].hidden = i !== current;
  });
}
tabs.forEach((button,i) => {
  button.onclick = () => select(i);
  button.onkeydown = event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    select(current + (event.key === 'ArrowRight' ? 1 : -1));
    tabs[current].focus();
  };
});
let start;
examples.addEventListener('touchstart',event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
examples.addEventListener('touchend',event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(60, Math.abs(dy)*1.5)) select(current + (dx < 0 ? 1 : -1));
  start = null;
}, {passive:true});
function openQuestion() {
  const question = document.getElementById(location.hash.slice(1));
  if (question?.tagName === 'DETAILS') question.open = true;
}
openQuestion();
addEventListener('hashchange',openQuestion);

// Adjust a sample ticket before bringing the draft to the proposal form.
plans.forEach(article=>{
  const stub=article.querySelector('.stub span');
  const link=article.querySelector('.host-detail a');
  const [count,unit]=stub.textContent.split(' ');
  let size=Number(count);
  const field=document.createElement('div');
  field.className='group-size';
  field.innerHTML='<span>Group size</span><button type="button" aria-label="One fewer person">−</button><output aria-live="polite"></output><button type="button" aria-label="One more person">+</button>';
  const [less,more]=field.querySelectorAll('button');
  function change(step){
    size=Math.max(2,Math.min(12,size+step));
    less.disabled=size===2;
    more.disabled=size===12;
    field.querySelector('output').textContent=size+' people';
    stub.textContent=size+' '+unit;
    link.href='propose.html?seats='+size+link.hash;
    if(step && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      stub.animate([{transform:'translateY(4px)',opacity:.4},{transform:'none',opacity:1}],{duration:220});
    }
  }
  less.onclick=()=>change(-1);
  more.onclick=()=>change(1);
  link.before(field);
  change(0);
});
