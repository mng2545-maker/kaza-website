import {plans,selectPlan,attending,respondToPlan} from './plans.js?v=40';
// The sample invite shows the guests of whichever plan was picked last.
let now = 0;
document.addEventListener('kaza:plan',({detail:plan})=>{ now = plans.indexOf(plan); });

// A short conversation, including the part that makes showing up alone easier.
const invites = {
  roof: {
    name:'Maya', photo:'p2',
    invite:'Zoe, Ben and I are bringing pizza up to the roof. Got a song for the playlist?',
    line:'I’m in. Can I add a song?',
    response:'You get the first pick. I’ll be by the stairs with the speaker.',
    solo:'Of course! Zoe’s new too. Meet me downstairs at 5:55 and we’ll head up together.'
  },
  tennis: {
    name:'Ben', photo:'p1',
    invite:'Maya and Kai are in. We need a fourth for doubles. My serve still hits the net half the time.',
    line:'Count me in. Got a spare racket?',
    response:'I’ve got a spare. You and me against Maya and Kai?',
    solo:'Yes, let’s be partners. I’ll be by the gate five minutes early, carrying two rackets.'
  },
  dinner: {
    name:'Zoe', photo:'p6',
    invite:'We have a table for six and a couple of seats left. Ben’s already picked out three appetizers.',
    line:'Save me a seat. I’m in!',
    response:'Done. Ask for Zoe’s table when you get here. We’ll be by the window.',
    solo:'Please do! I’ll meet you out front. Ben and Maya are coming on their own too.'
  }
};
const dialog = document.querySelector('.invite-preview');
const replies = dialog.querySelector('.reply-space');
const printButtons = [...document.querySelectorAll('[data-hang]')];
const responses = new Map();
document.addEventListener('kaza:rsvp',e=>{
  const key=e.detail;
  responses.set(key,attending(key)?'yes':null);
  document.querySelector('[data-hang="'+key+'"] strong').dataset.joined=String(attending(key));
});

function option(text, fn, primary = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = primary ? 'btn' : 'quiet';
  button.textContent = text;
  button.addEventListener('click', fn);
  replies.append(button);
}
function preview(key, focus = false) {
  const plan = invites[key];
  const state = responses.get(key);
  replies.replaceChildren();
  if (state) {
    const text = document.createElement('p');
    text.className = 'bubble';
    text.textContent = state === 'solo' ? 'Can I come solo?' : plan.line;
    const host = document.createElement('p');
    host.textContent = state === 'solo' ? plan.solo : plan.response;
    replies.append(text, host);
  }
  function respond(value) {
    responses.set(key,value);
    if(value !== 'solo') respondToPlan(key,value==='yes');
    preview(key,true);
  }
  if (state !== 'yes') option(plan.line, () => respond('yes'), true);
  if (!state) option('Can I come solo?', () => respond('solo'));
  if (state === 'yes') option('Leave this event', () => respond(null));
  if (focus) replies.querySelector('button').focus({preventScroll:true});
  dialog.scrollTop = focus ? dialog.scrollHeight : 0;
}
printButtons.forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.hang;
  selectPlan(key);
  const plan = invites[key];
  dialog.querySelector('.invite-photo').src = button.querySelector('img').src;
  dialog.querySelector('#invite-title').textContent = button.querySelector('strong').textContent;
  dialog.querySelector('.where').textContent = 'Friday · ' + button.querySelector('span').textContent;
  dialog.querySelector('.host img').src = 'assets/' + plan.photo + '.webp';
  dialog.querySelector('.host strong').textContent = plan.name + (key === 'dinner' ? ' · Brand × Kaza' : ' · Kaza host');
  dialog.querySelector('.host p').textContent = plan.invite;
  const faces=plans[now].guests.map(id=>{
    const img=document.createElement('img');
    img.src='assets/p'+id+'.webp';
    img.alt='';
    return img;
  });
  dialog.querySelector('.meet-group span').replaceChildren(...faces);
  preview(key);
  dialog.showModal();
  dialog.scrollTop = 0;
}));
dialog.querySelector('.meet-group').addEventListener('click',e=>{
  if(!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) dialog.close();
});
dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
});
