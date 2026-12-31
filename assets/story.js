// Each tab turns over one print in the stack. The reverse gesture works too.
const photos = document.querySelector('.first-photos');
const prints = [...photos.children];
const controls = [...document.querySelectorAll('.first-choices button')];
const demo = document.querySelector('.first-five .go');
const lines = document.querySelectorAll('.first-lines p');
let selected = 0;
function select(index) {
  selected = (index + prints.length) % prints.length;
  demo.href = selected ? 'app.html#city' : 'app.html#roommates';
  demo.querySelector('span').textContent = selected ? 'Explore sample events' : 'Try roommate matching';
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
