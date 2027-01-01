import {profile, avatar, escape} from './demo-answers.js?v=43';
import {plans, guests, attending, respondToPlan, selectPlan} from './plans.js?v=40';

// Each introduction belongs to one Friday plan. Only the shared RSVP changes
// other parts of the website. A reload clears the whole sample conversation.
const friday = {
  roof: {
    x:49, y:76, photo:'street', at:'5:55 pm', spot:'Lobby stairs',
    detail:'Maya has the pizza and a little speaker. Pick a song for the walk up. We’ll take a group photo just before sunset.',
    people:{
      2:['I’ll be downstairs with two pizza boxes.','Can I pick the first song?', 'Please do. I’ve played the same three songs all summer.'],
      6:['I’m on dessert duty tonight.','Is the tiramisu coming too?', 'It survived the train ride! I packed enough for seconds.'],
      1:['Look for the guy with the stack of paper plates.','What’s your pizza order?', 'Half mushrooms, half whatever’s left. Want to split one?']
    }
  },
  tennis: {
    x:60, y:19, photo:'arch-tennis', at:'4:55 pm', spot:'Court gate',
    detail:'Ben’s bringing a spare racket. We’ll warm up together and switch doubles partners after every set. First game? You get unlimited serves.',
    people:{
      1:['I’ll have a racket in each hand.','Can I borrow the spare?', 'Absolutely. It’s the one with the extremely pink grip.'],
      2:['I’ll be tying my shoes on the bench.','How rusty can I be?', 'Last week I hit a ball into a tree. You’re in good company.'],
      4:['I’ll be in the green cap.','Want to play doubles together?', 'Yes! I’ll take the net if you don’t mind serving first.']
    }
  },
  dinner: {
    x:26, y:46, photo:'dinner', at:'6:55 pm', spot:'Front entrance',
    detail:'Zoe booked the table by the window. Pick a dish to share when you get there. Ask for Zoe if you get in after seven.',
    people:{
      6:['I’ll be out front in a denim jacket.','What’s good on the menu?', 'The handmade pasta. My sister still talks about it.'],
      1:['I’ll be studying the menu in the window.','Did you really pick three appetizers?', 'I narrowed it down from five. Help me pick the last one?'],
      2:['Look for the blue tote bag.','Is this your first dinner too?', 'Yep. I nearly talked myself out of it. Glad you’re going.']
    }
  }
};
const map=document.querySelector('.plan-map');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const icon=path=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
const arrow=icon('M5 12h14m-6-6 6 6-6 6');
const check=icon('M4 12l5 5L20 6');
const face=id=>`<img alt="" src="assets/p${id}.webp" draggable="false">`;
const cover=p=>`<img alt="" src="assets/${friday[p.id].photo}.webp" draggable="false">`;
const host=p=>guests[p.guests[0]].name;
const where=p=>p.place+' · '+p.time;
const threads=new Map();
const meeting=new Map();
const threadKey=(p,id)=>p.id+'-'+id;
let current=plans[0], screen='map', person, lastGuest, previous='map';

map.innerHTML=`
  <div class="ev-explore">
    <div class="lakeshore">
      <div class="ev-toolbar"><strong>Chicago <span>· Friday</span></strong>
        <button data-list>${icon('M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1')}List</button>
      </div>
      <div class="ev-field" role="group" aria-label="Friday events in Chicago">
        <div class="ev-camera">
          <div class="ev-paper" aria-hidden="true">
            <span>Bucktown</span><span>West Town</span><span>Old Town</span><span>Loop</span><i>Lake Michigan</i>
          </div>
          ${plans.map((p,i)=>`<button class="plan-pin" style="left:${friday[p.id].x}%;top:${friday[p.id].y}%" data-plan="${i}" aria-label="${p.pin}, ${p.title}, ${where(p)}">${face(p.guests[0])}${p.pin}<span>${check}</span></button>`).join('')}
        </div>
      </div>
    </div>
    <div class="guest-sheet"></div>
  </div>
  <div class="ev-panel" hidden></div>
  <span class="sr-only ev-live" role="status"></span>`;
const explore=map.querySelector('.ev-explore');
const pins=[...map.querySelectorAll('[data-plan]')];
const camera=map.querySelector('.ev-camera');
const sheet=map.querySelector('.guest-sheet');
const panel=map.querySelector('.ev-panel');
const live=map.querySelector('.ev-live');
const activePin=()=>pins[plans.indexOf(current)];

function roster(p){
  return `<div class="ev-people" role="group" aria-label="Meet people before the event">
    ${p.guests.map((id,i)=>{
      const talked=threads.has(threadKey(p,id));
      return `<button data-guest="${id}"><span class="sr-only">${talked?'Continue chat with':'Meet'} </span>
        <span class="ev-face">${face(id)}${talked?icon('M3 4h18v12H10l-5 4v-4H3z'):''}</span>
        <span>${guests[id].name}${i?'':' <small>Host</small>'}</span></button>`;
    }).join('')}
  </div>`;
}
function action(p){
  const id=meeting.get(p.id);
  return `<div class="ev-actions">${id?`<button data-meeting>${face(id)}<span>Meet ${guests[id].name} · ${friday[p.id].at}</span>${arrow}</button>`:''}
    <button class="rsvp" data-rsvp aria-pressed="${attending(p.id)}">${attending(p.id)?check+'Going · Cancel RSVP':'Save my spot'}</button></div>`;
}
function drawMap(){
  const p=current;
  const info=friday[p.id];
  camera.style.transform=`translate3d(${(50-info.x)*.38}px,${(50-info.y)*.25}px,0)`;
  pins.forEach((el,i)=>{
    el.setAttribute('aria-pressed',plans[i]===p);
    el.classList.toggle('ev-going',attending(plans[i].id));
  });
  sheet.innerHTML=`<div class="ev-preview">
      ${cover(p)}
      <div><small>${where(p)}</small><h3>${p.title}</h3></div>
      <button data-details aria-label="View details for ${p.title}">${arrow}</button>
    </div>
    <div class="ev-prompt"><b>Meet the group</b>${profile?.event.plan===p?'<span class="ev-picked">For you</span>':'<span>Tap a photo</span>'}</div>
    ${roster(p)}${action(p)}`;
  sheet.scrollTop=0;
}
function eventList(){
  return `<p class="ev-script">Friday in Chicago</p><h3>Where to?</h3>
    <div class="ev-list">${[1,0,2].map(i=>{
      const p=plans[i], id=meeting.get(p.id);
      return `<button data-choose="${i}">${cover(p)}<span><small>${where(p)}</small><b>${p.title}</b>${p===profile?.event.plan?'<em>For you</em> ':''}${id?'Meet '+guests[id].name+' at '+friday[p.id].at:attending(p.id)?'You’re going':'Hosted by '+host(p)}</span>${arrow}</button>`;
    }).join('')}</div>`;
}
function details(p){
  const info=friday[p.id];
  return `<div class="ev-cover">${cover(p)}<span>Friday · ${p.time}</span></div>
    <small>${p.place} · ${p.host} event</small><h3>${p.title}</h3>
    ${p===profile?.event.plan?`<div class="ev-suggestion">${avatar(profile)}<span><b>For ${escape(profile.name)}</b>${profile.event.reason}</span></div>`:''}
    <p>${info.detail}</p>
    <div class="ev-when"><b>Meet ${guests[meeting.get(p.id) || p.guests[0]].name} at ${info.at}</b><br>${info.spot}</div>
    <b>Meet the group</b>${roster(p)}${action(p)}`;
}
function conversation(p,id){
  const g=guests[id], info=friday[p.id];
  const [clue,question,reply]=info.people[id];
  const thread=threads.get(threadKey(p,id));
  const greeting=profile?`Hi ${g.name}, I’m ${escape(profile.name)}. `:'';
  const meet=greeting+(profile?.intro?escape(profile.intro)+' ':'I’m coming solo. ')+'Can we walk in together?';
  const answer=`Yes! Let’s meet at ${info.at}. ${clue}`;
  const other=meeting.get(p.id);
  const button=other===id?'Remove meetup':other?'Meet '+g.name+' instead':attending(p.id)?'Meet '+g.name:'RSVP & meet '+g.name;
  const option=(index,text)=>`<button class="ev-option" data-opener="${index}">${text}${arrow}</button>`;
  const bubble=(q,a)=>`<p class="ev-you">${q}</p><p>${a}</p>`;
  return `<div class="ev-profile${thread?' ev-introduced':''}">
    <div>${face(id)}<span>${id===p.guests[0]?'Hosting':'Going'}</span></div>
    <h3>${g.name}</h3><p>${g.bio}</p>
  </div>
  ${!thread?`<b>Say hi to ${g.name}</b>${option(0,meet)}${option(1,question)}`:
  `<div class="ev-messages">
      ${thread.order.map(n=>n===0?bubble(meet,answer):bubble(question,reply)).join('')}
      ${thread.order.includes(0)?`<div class="ev-ticket">${cover(p)}<span><b>${info.spot}</b>Friday · ${info.at}</span></div>
        ${other && other!==id?`<small>You’re meeting ${guests[other].name} here.</small>`:''}
        <button class="rsvp" data-confirm>${button}</button>`:''}
      ${thread.order.length===1?thread.order[0]===0?option(1,question):option(0,meet):''}
    </div>`}
    <small class="ev-note">Sample conversation · Nothing gets sent</small>`;
}
function show(view,focusTarget){
  screen=view;
  if(view==='map'){
    panel.hidden=true;
    panel.replaceChildren();
    explore.inert=false;
    drawMap();
    if(focusTarget)map.querySelector(focusTarget)?.focus({preventScroll:true});
    return;
  }
  const guest=view==='guest';
  const back=guest && previous==='details'?'Event':'Map';
  explore.inert=true;
  panel.hidden=false;
  panel.innerHTML=`<div class="ev-top"><button data-back>${arrow}${back}</button><span>${view==='list'?'Events':guest?guests[person].name+' · '+current.pin:current.title}</span></div>
    <div class="ev-scroll" tabindex="0" role="region" aria-label="${guest?'Meet '+guests[person].name:view==='list'?'Friday events':'Event details'}">
    ${guest?conversation(current,person):view==='list'?eventList():details(current)}</div>`;
  const scroller=panel.querySelector('.ev-scroll');
  const target=focusTarget && panel.querySelector(focusTarget);
  (target || scroller).focus({preventScroll:true});
  if(target)scroller.scrollTop=target.offsetTop-scroller.clientHeight+target.offsetHeight+20;
  else if(guest && threads.has(threadKey(current,person)))scroller.scrollTop=scroller.scrollHeight;
}
function pick(i){
  if(plans[i]===current)show('map');
  else selectPlan(plans[i].id);
  activePin().focus({preventScroll:true});
}
function startChat(index){
  const key=threadKey(current,person);
  const thread=threads.get(key)||{order:[]};
  if(thread.order.includes(index))return;
  thread.order.push(index);
  threads.set(key,thread);
  const scroller=panel.querySelector('.ev-scroll');
  const prior=scroller.scrollTop;
  scroller.innerHTML=conversation(current,person);
  scroller.focus({preventScroll:true});
  const messages=scroller.querySelector('.ev-messages');
  const start=messages.querySelectorAll('.ev-you')[thread.order.length-1];
  const destination=Math.min(start.offsetTop-12,scroller.scrollHeight-scroller.clientHeight);
  scroller.scrollTop=prior;
  if(scroller.scrollTo)scroller.scrollTo({top:destination,behavior:reduced.matches?'instant':'smooth'});
  else scroller.scrollTop=destination;
  live.textContent=start.nextElementSibling.textContent;
}
function changeMeeting(){
  const leaving=meeting.get(current.id)===person;
  if(leaving)meeting.delete(current.id);
  else {
    meeting.set(current.id,person);
    if(!attending(current.id))respondToPlan(current.id,true);
  }
  show('map',leaving?'[data-rsvp]':'[data-meeting]');
  sheet.scrollTop=sheet.scrollHeight;
  const info=friday[current.id];
  live.textContent=leaving?'Meetup removed. You’re still going.':`Meet ${guests[person].name} at ${info.spot}, ${info.at}. You’re going.`;
}
map.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const d=button.dataset;
  if(d.plan!==undefined||d.choose!==undefined)return pick(Number(d.plan??d.choose));
  if('list' in d)return show('list');
  if('details' in d)return show('details');
  if(d.guest||'meeting' in d){
    previous=screen;
    lastGuest='meeting' in d?'[data-meeting]':'[data-guest="'+d.guest+'"]';
    person=Number(d.guest)||meeting.get(current.id);
    return show('guest');
  }
  if('back' in d){
    if(screen==='guest')return show(previous,lastGuest);
    return show('map',screen==='list'?'[data-list]':'[data-details]');
  }
  if(d.opener!==undefined)return startChat(Number(d.opener));
  if('confirm' in d)return changeMeeting();
  if('rsvp' in d){
    respondToPlan(current.id,!attending(current.id));
    if(screen==='map')sheet.querySelector('[data-rsvp]').focus({preventScroll:true});
    live.textContent=attending(current.id)?'You’re going to '+current.title:'RSVP and meetup canceled for '+current.title;
  }
});

document.addEventListener('kaza:plan',({detail})=>{
  current=detail;
  show('map');
  live.textContent=detail.title+', '+where(detail);
});
document.addEventListener('kaza:rsvp',({detail})=>{
  if(!attending(detail))meeting.delete(detail);
  if(detail===current.id){
    if(screen==='map')drawMap();
    else if(screen==='list')show('list');
    else if(screen==='details')show('details','[data-rsvp]');
    else if(screen==='guest' && !attending(detail))show('guest');
  }
});
document.addEventListener('kaza:open-map',()=>show('map'));
map.addEventListener('keydown',event=>{
  if(!event.target.matches('[data-plan]') || !['ArrowLeft','ArrowRight'].includes(event.key))return;
  event.preventDefault();
  pick((plans.indexOf(current)+(event.key==='ArrowLeft'?-1:1)+plans.length)%plans.length);
});

// Native vertical scrolling and pinch zoom take priority over a horizontal swipe.
let drag;
explore.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,id:e.pointerId};
});
explore.addEventListener('pointercancel',()=>drag=null);
explore.addEventListener('pointerup',e=>{
  if(!drag || e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  drag=null;
  if(Math.abs(dx)<Math.max(48,Math.abs(dy)*1.65))return;
  const stop=event=>{if(event.detail){event.preventDefault();event.stopImmediatePropagation();}};
  map.addEventListener('click',stop,true);
  setTimeout(()=>map.removeEventListener('click',stop,true),0);
  pick((plans.indexOf(current)+(dx<0?1:-1)+plans.length)%plans.length);
});
drawMap();
document.addEventListener('kaza:profile',({detail:{previous}})=>{
  if(!profile || !previous){
    threads.clear();
    meeting.clear();
    for(const plan of plans)if(attending(plan.id))respondToPlan(plan.id,false);
  }
  const wanted=profile?.event.plan || plans[0];
  if(wanted===current)show('map');
  else selectPlan(wanted.id);
});
const linkedPlan=new URLSearchParams(location.search).get('event');
if(linkedPlan)selectPlan(linkedPlan);
