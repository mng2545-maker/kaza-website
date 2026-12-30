const form = document.querySelector('#f');
const email = form.querySelector('#email');
const intro = document.querySelector('.post-title p');
const caption = document.querySelector('.snapshots figcaption');
const photo = document.querySelector('.snapshots img');
const plan = form.querySelector('#want');
const samples = [
  ['station','Coffee at ten?'],
  ['arch-friends','Spare key?'],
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
  for (const field of form.querySelectorAll('[data-for]')) field.hidden = field.dataset.for !== form.elements.who.value;
  form.querySelector('#msg').textContent = '';
  form.querySelector('.preview-note').textContent = hosting
    ? 'Send your idea and email to Kaza for review. We’ll use them to follow up.'
    : 'Join to receive Kaza launch emails. Only your email is required.';
  const [image, note] = hosting ? hosts[hostIndex()] : samples[plan.selectedIndex];
  intro.textContent = hosting
    ? 'What would your brand host in Chicago? Tell us how you’d welcome someone coming alone.'
    : 'Get an email when Kaza opens. Chicago goes first in 2027, and you can join from anywhere.';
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

const proof = document.querySelector('#proof');
const msg = form.querySelector('#msg');
const send = form.querySelector('#send');
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(send.disabled) return;
  if(!email.value.trim() || !email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){
    email.setAttribute('aria-invalid','true');
    msg.textContent='Please enter a valid email address.';
    email.focus();
    return;
  }
  const who=form.elements.who.value;
  const partner=who==='partner';
  const value=id=>form.querySelector('#'+id).value.trim();
  if(partner && !value('note')){
    msg.textContent='Tell us a little about your event idea.';
    form.querySelector('#note').focus();
    return;
  }
  const body={who,email:value('email'),name:value('name'),website:value('website'),
    ...(partner ? {note:value('note')} : {city:value('city'),interest:value('want')})};
  const controls=[...form.elements];
  controls.forEach(el=>el.disabled=true);
  msg.textContent='Sending…';
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  try{
    const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body),signal:controller.signal});
    if(!response.ok || (await response.json()).saved!==true) throw Error();
    proof.querySelector('h2').textContent=partner?'Idea received!':'You’re on the list.';
    proof.querySelector('p').textContent=partner?'Thanks for sharing your idea. The Kaza team will review it before any event is listed.':'We’ll email you when Kaza opens. In the meantime, try a roommate introduction or meet the people coming to dinner.';
    form.hidden=true;
    proof.hidden=false;
    proof.focus();
    msg.textContent='';
  }catch{
    msg.textContent='We couldn’t confirm your submission. Please try again in a moment.';
  }finally{
    clearTimeout(timeout);
    controls.forEach(el=>el.disabled=false);
  }
});
