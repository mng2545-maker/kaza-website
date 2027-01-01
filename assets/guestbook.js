import {plans,guests,selectPlan} from './plans.js?v=40';

const section = document.querySelector('.guestbook');
const album = section.querySelector('.album');
const photos = [...album.querySelectorAll('button')];
const nights = [...section.querySelectorAll('[data-night]')];
const story = section.querySelector('.guest-story');
const hello = section.querySelector('.hello-guest');
const invite = section.querySelector('.guest-invite');
const noMotion = matchMedia('(prefers-reduced-motion: reduce)');
let plan = plans[0], active = 1, talking = false;

function describe(index, chat = false){
  active = index;
  talking = chat;
  photos.forEach((button,i)=>button.setAttribute('aria-pressed',i===index));
  const guest = guests[photos[index].dataset.person];
  const author = document.createElement('h3');
  const words = document.createElement('p');
  if (chat) {
    author.textContent='You';
    words.textContent=guest.hello;
    const name=document.createElement('h3');
    const answer=document.createElement('p');
    name.textContent=guest.name;
    answer.textContent=guest.answer;
    story.replaceChildren(author,words,name,answer);
  } else {
    author.textContent=guest.name+(index===1?' is hosting':' is going');
    words.textContent=guest.bio;
    story.replaceChildren(author,words);
  }
  story.classList.toggle('talking',chat);
  hello.textContent=chat?'Back to '+guest.name:'Say hi to '+guest.name;
  if(!noMotion.matches && section.getBoundingClientRect().top<innerHeight){
    story.animate([{opacity:.45,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:310,easing:'ease-out'});
  }
}

function showNight(next){
  plan=next;
  nights.forEach(button=>button.setAttribute('aria-pressed',button.dataset.night===plan.id));
  const [host,left,right]=plan.guests;
  [left,host,right].forEach((id,i)=>{
    const photo=photos[i];
    photo.dataset.person=id;
    photo.querySelector('img').src='assets/p'+id+'.webp';
    photo.querySelector('span').textContent=guests[id].name;
    photo.setAttribute('aria-label',guests[id].name+(i===1?', host':', guest'));
  });
  invite.setAttribute('aria-label','Open invite for '+plan.title);
  describe(1);
}
document.addEventListener('kaza:plan',event=>showNight(event.detail));
nights.forEach(button=>button.addEventListener('click',()=>selectPlan(button.dataset.night)));
photos.forEach((button,i)=>button.addEventListener('click',()=>describe(i)));
hello.addEventListener('click',()=>describe(active,!talking));
invite.addEventListener('click',()=>document.querySelector('[data-hang="'+plan.id+'"]').click());

for(const group of [nights,photos]){
  group.forEach((button,i)=>button.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    const delta = event.key==='ArrowRight'?1:-1;
    const next=group[(i+delta+group.length)%group.length];
    next.focus({preventScroll:true});
    next.click();
  }));
}
showNight(plan);
