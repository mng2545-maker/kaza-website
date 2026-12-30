const form = document.querySelector('#f');
const email = form.querySelector('#email');
const intro = document.querySelector('.post-title p');
const caption = document.querySelector('.snapshots figcaption');
const photo = document.querySelector('.snapshots img');
const plan = form.querySelector('#want');
const samples = [
  ['station','Coffee at ten?'],
  ['arch-tennis','One more set?'],
  ['dinner','Dinner at six?'],
  ['roof','See you up top!']
];
const hosts = [
  ['arch-video','Your idea here'],
  ['arch-pilates','Spare mat?'],
  ['street','One easy mile'],
  ['roof','Pizza at sunset']
];
const hostIndex = () => Number(location.hash.match(/^#partner-([123])$/)?.[1] || 0);
function update() {
  const hosting = form.elements.who.value === 'partner';
  form.querySelector('.preview-note').textContent = hosting
    ? 'Demo only. Nothing gets sent or saved.'
    : 'Waitlist demo. Nothing gets sent or saved.';
  const [image, note] = hosting ? hosts[hostIndex()] : samples[plan.selectedIndex];
  intro.textContent = hosting
    ? 'What would you love to host in St. Louis? Tell us where you’d meet and how you’d welcome someone coming alone.'
    : 'Kaza opens in St. Louis in 2027. What would you like to do with a few new friends?';
  if (caption.textContent !== note) {
    caption.textContent = note;
    photo.src = 'assets/' + image + '.webp';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      photo.animate([{opacity:.25,transform:'scale(1.06)'},{opacity:1,transform:'none'}],{duration:440,easing:'ease-out'});
    }
  }
}
form.addEventListener('change',update);
window.addEventListener('hashchange',update);
update();
email.addEventListener('input', () => {
  if (email.validity.valid) {
    email.removeAttribute('aria-invalid');
    form.querySelector('#msg').textContent = '';
  }
});
