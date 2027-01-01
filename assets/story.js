// Each tab turns over one print in the stack. The reverse gesture works too.
const photos = document.querySelector('.first-photos');
const prints = [...photos.children];
const controls = [...document.querySelectorAll('.first-choices button')];
const demo = document.querySelector('.first-five .go');
const lines = document.querySelectorAll('.first-lines p');
const reveal=document.querySelector('.first-answer button');
const reply=document.getElementById('reply');
const samples=[
  ['Zoe','p6','Saturday at ten? I’ll bring the apartment listings. You pick the coffee shop.','app.html#roommates','Try roommate matching'],
  ['Ben','p1','You’re in. I’ve got a spare racket, and I promise we’re not keeping score.','app.html?event=tennis#city','See the tennis plan'],
  ['Maya','p2','Yes! I’ll be by the stairs at 5:55 with a stack of pizza boxes.','app.html?event=roof#city','See the rooftop plan']
];
let selected = 0;
function showReply(show){
  reply.hidden=!show;
  reveal.setAttribute('aria-expanded',show);
  reveal.textContent=(show?'Hide ':'See ')+samples[selected][0]+'’s reply';
}
reveal.onclick=()=>showReply(reply.hidden);
function select(index) {
  selected = (index + prints.length) % prints.length;
  const [,portrait,message,href,label]=samples[selected];
  showReply(false);
  reply.querySelector('img').src='assets/'+portrait+'.webp';
  reply.querySelector('p').textContent=message;
  demo.href=href;
  demo.querySelector('span').textContent=label;
  prints.forEach((print, i) => {
    print.dataset.order = (i - selected + prints.length) % prints.length;
    print.setAttribute('aria-hidden', i !== selected);
    controls[i].setAttribute('aria-pressed', i === selected);
    lines[i].hidden = i !== selected;
  });
}
controls.forEach((button, i) => {
  button.onclick = () => select(i);
  button.onkeydown = event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    select(i + (event.key === 'ArrowRight' ? 1 : -1));
    controls[selected].focus({preventScroll:true});
  };
});
let start;
photos.addEventListener('pointerdown', event => {
  if (event.isPrimary) start = event.clientX;
});
photos.addEventListener('pointercancel', () => start = null);
photos.addEventListener('pointerup', event => {
  if (start == null || !event.isPrimary) return;
  const distance = event.clientX - start;
  start = null;
  select(selected + (distance > 42 ? -1 : 1));
});
select(0);
