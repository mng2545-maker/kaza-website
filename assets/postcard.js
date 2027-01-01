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
  const noteField = form.querySelector('#note');
  noteField.required = hosting;
  if (!hosting) noteField.removeAttribute('aria-invalid');
  if (!form.querySelector('[aria-invalid=true]')) form.querySelector('#msg').textContent = '';
  form.querySelector('.preview-note').textContent = hosting
    ? 'Send your idea and email to Kaza for review. We’ll use them to follow up.'
    : 'Only your email is required for launch updates.';
  const [image, note] = hosting ? hosts[hostIndex()] : samples[plan.selectedIndex];
  intro.textContent = hosting
    ? 'Tell us about your business and the event you’d like to host, and where.'
    : 'For interns and new full-time hires. We’ll email you when Kaza launches in 2027.';
  if (caption.textContent !== note) {
    caption.textContent = note;
    photo.src = 'assets/' + image + '.webp';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      photo.animate([{opacity:.25,transform:'scale(1.06)'},{opacity:1,transform:'none'}],{duration:440,easing:'ease-out'});
    }
  }
}
// Links from the events map fill in the city and what the visitor wants.
const asked = new URLSearchParams(location.search);
if (['both','roommates','plans'].includes(asked.get('want'))) plan.value = asked.get('want');
if (asked.get('city')) form.querySelector('#city').value = asked.get('city').slice(0,80);
form.addEventListener('change',update);
form.querySelector('#note').addEventListener('input',event=>{
  if(event.target.value.trim() && event.target.hasAttribute('aria-invalid')){
    event.target.removeAttribute('aria-invalid');
    form.querySelector('#msg').textContent='';
  }
});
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
    form.querySelector('#note').removeAttribute('aria-invalid');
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
    form.querySelector('#note').setAttribute('aria-invalid','true');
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
    proof.querySelector('p').textContent=partner?'We’ll review your event idea and follow up by email.':'We’ll email you when the app launches. Until then, you can try the demo.';
    proof.querySelector(".mail-print img").src=photo.src;
    proof.querySelector(".mail-print span").textContent=partner?"Thanks for the idea!":"See you there";
    const next=proof.querySelector("a");
    next.href=partner?"partners.html#idea":plan.value==="plans"?"app.html#city":"app.html#roommates";
    next.textContent=partner?"More hosting ideas":plan.value==="plans"?"Explore sample events":"Try roommate matching";
    form.hidden=true;
    proof.hidden=false;
    proof.focus();
    msg.textContent='';
  }catch{
    msg.tabIndex=-1;
    msg.focus();
    msg.textContent='We couldn’t confirm your submission. Please try again in a moment.';
  }finally{
    clearTimeout(timeout);
    controls.forEach(el=>el.disabled=false);
  }
});

// A request is recorded for manual review. Never disclose membership or
// change someone's signup based on an unverified email address.
const help = document.querySelector('#request-help');
help.addEventListener('submit', async event=>{
  event.preventDefault();
  const button = help.querySelector('button');
  const status = help.querySelector('[role=status]');
  const reply = help.elements.email;
  if(button.disabled) return;
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply.value.trim())){
    reply.setAttribute('aria-invalid','true');
    status.textContent='Enter an email address like alex@example.com.';
    reply.focus();
    return;
  }
  reply.removeAttribute('aria-invalid');
  const data = Object.fromEntries(new FormData(help));
  button.disabled=true;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  status.textContent='Sending…';
  try{
    const response=await fetch(help.action,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(data),signal:controller.signal});
    if(!response.ok || (await response.json()).saved!==true) throw Error();
    help.reset();
    status.textContent='Request received for manual review. No waitlist entry has been changed.';
  }catch{
    status.textContent='We couldn’t confirm your request. Please try again.';
  }finally{
    clearTimeout(timeout);
    button.disabled=false;
    status.focus();
  }
});

// The handwritten preview is local. Only the existing submit handler saves anything.
const signature=form.querySelector('.signoff');
const firstName=form.querySelector('#name');
function sign(){
  const name=firstName.value.trim();
  signature.hidden=!name;
  signature.querySelector('b').textContent=name;
  signature.querySelector('span').textContent=form.elements.who.value==='partner'?'Thanks,':'See you there,';
}
firstName.addEventListener('input',sign);
form.addEventListener('change',sign);
window.addEventListener('hashchange',sign);
sign();
