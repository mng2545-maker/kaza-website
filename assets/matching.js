import {profile as member, questions, escape, avatar} from './demo-answers.js?v=43';
import {plans,selectPlan} from './plans.js?v=40';
// Fictional, local-only profiles. No addresses, social accounts or messages leave the demo.
const screen = document.querySelector('.phone .matching');
const sample = {
  work: 'Office', bedtime: '1 am', dishes: 'Same night', guests: 'Weekends',
  move:'August', budget: '$1,100', scenarios: ['Talk privately', 'Ask directly', 'Ask for quiet']
};
const people = [
  {
    name:'Zoe', age:23, move:'August 1', image:'p6', mutual:true,
    habits:['Hybrid', '1 am', 'Same night', 'Rarely', '$1,150'],
    photos:['arch-pilates', 'tennis'],
    about:'I draw buildings for a living. On Saturdays I’m usually at Pilates or trying to get a tennis serve over the net.',
    home:'I love a dinner party. I just like a heads-up so I can make enough tiramisu.',
    scenarios:['Set a limit', 'Ask directly', 'Ask for quiet'],
    ask:'Last time you had friends over for dinner, who cleaned up?',
    answers:['I did it before bed.', 'We all pitched in.', 'We left it until morning.'],
    music:'I’m usually singing along.', chores:'Vacuuming. I’ll do the bathroom instead.',
    chat:'What’s your go-to Saturday dinner?', replies:['Pasta from scratch.', 'Tacos. Always tacos.']
  },
  {
    name:'Jordan', age:24, move:'July 15', image:'p3', mutual:false,
    habits:['Office', '10 pm', 'Right away', 'Weekends', '$1,000'],
    photos:['arch-run', 'dinner'],
    about:'I’m training for the Chicago half marathon. Looking for a place within jogging distance of the lakefront.',
    home:'I leave early and keep my running shoes by the door. I’ll make extra coffee if you’re up.',
    scenarios:['Talk privately', 'Wash them', 'Earplugs']
  },
  {
    name:'Kai', age:25, move:'August 15', image:'p4', mutual:true,
    habits:['Remote', 'Midnight', 'Next day', 'Most days', '$1,200'],
    photos:['dinner', 'arch-run'],
    about:'New to Chicago. I collect vinyl and cook for way too many people. I have a spare desk if you need one.',
    home:'I work from my bedroom with the door closed. Friday nights are for board games.',
    scenarios:['Fine with me', 'Ask directly', 'Join in'],
    ask:'Last time you shared a kitchen, how did groceries work?',
    answers:['Everything was separate.', 'We split the staples.', 'We shopped together.'],
    music:'I’d be happy to share my records.', chores:'Dishes. I’ll take out the trash.',
    chat:'Do you have room for a record player?', replies:['There’s space in the living room.', 'Let’s measure first.']
  }
];
const habits = [['Work','work'],['Bedtime','bedtime'],['Dishes','dishes'],['Guests','guests'],['Budget','budget'],['Move','move']];
const situations = ['A guest stays five nights in a row.', 'Someone else’s dishes sit for three days.', 'Friends are over at midnight before an early shift.'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let you = sample, index = 0, matched = false, answer = '', message = '', drag;
const past = [];
const button = (action, text, style = '') => `<button type="button" data-do="${action}" class="${style}">${text}</button>`;
const photo = file => `<img alt="" src="assets/${file}.webp" draggable="false">`;
const undo = () => `<button type="button" class="rm-undo" data-do="undo" aria-label="Undo last swipe" ${past.length ? '' : 'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h9a6 6 0 1 1 0 12H8M10 4l-6 6 6 6"/></svg>Undo</button>`;

// Local demo ranking uses only agreed household answers, never names, jobs or schools.
function reasons(p) {
  const matches = [];
  const cost = value => Number(value.replace(/[$,]/g,''));
  if (you.move==='Flexible' || (you.move && p.move.startsWith(you.move))) matches.push('move month');
  if (Math.abs(cost(p.habits[4])-cost(you.budget))<=100) matches.push('similar budgets');
  ['work routine','bedtime','kitchen habits','guests'].forEach((text,i)=>{
    if (p.habits[i]===you[habits[i][1]]) matches.push(text);
  });
  if (p.scenarios.filter((v,i)=>v===you.scenarios[i]).length>=2) matches.push('house rules');
  return matches;
}
// House details and replies belong to the fictional demo only.
const details = {
  Zoe:{
    area:'Wicker Park',line:'I’ll make the tiramisu if you make the coffee.',
    captions:['Zoe','Saturday mornings','Still working on my serve'],
    after:['You and me both. I sleep better when the sink is empty.', 'That’s my rule too. Whoever cooks gets a pass.', 'Fair. I’d probably soak the pans before bed.'],
    close:['I have a pasta roller! We should put it to use.', 'I know a great spot on Milwaukee Ave.'],
    event:'dinner',invite:'A few of us are getting dinner Friday. Want to join us?'
  },
  Jordan:{
    area:'Lakeview',line:'I’m up early for a run. There’s always coffee left for you.',
    captions:['Jordan','Sunday long run','Pasta the night before']
  },
  Kai:{
    area:'Lincoln Park',line:'I packed two crates of records and left my turntable in Ohio.',
    captions:['Kai','The view from the roof','Out before work'],
    after:['Makes sense. I’ll label my leftovers this time.', 'Deal. I go through a lot of olive oil.', 'Perfect. The market is a ten-minute walk.'],
    close:['Excellent. I’ll ask my brother to send mine up.', 'Good call. I can bring a tape measure.'],
    event:'tennis',invite:'I’m playing doubles in the park on Friday. Want to be my partner?'
  }
};
const chats = new Map();
let comparison = false, inbox = false, revisit = -1, slide = 0;
const inboxLink = () => chats.size ? button('inbox','Chats ('+chats.size+')','rm-inbox') : '';
function profile(p) {
  const info=details[p.name];
  const overlap=reasons(p).slice(0,3);
  const matchLine = overlap.length ? overlap.join(' · ') : 'Discuss rent and routines';
  if (comparison) return `
    <div class="rm-compare">
      <div class="rm-person">${member?.home?avatar(member):''}${photo(p.image)}<h3>${member?.home?escape(member.name):'You'} &amp; ${p.name}</h3></div>
      <p class="rm-fit"><b>What lines up</b> ${matchLine}</p>
      <table aria-label="Living habits"><thead><tr><th scope="col">Topic</th><th scope="col">${member?.home?escape(member.name):'You'}</th><th scope="col">${p.name}</th></tr></thead>
      <tbody>${habits.map(([label,key], i) => `<tr><th scope="row">${label}</th><td data-self="${key}"></td><td>${p.habits[i] || p.move}</td></tr>`).join('')}</tbody></table>
      <div class="rm-bio">
        <h4>Worth asking</h4><p>${you.guests!==p.habits[3]?'How much notice do you like before friends come over?':you.bedtime!==p.habits[1]?'What time should we keep the apartment quiet?':'How would we split the cost of groceries?'}</p>
        <h4>What would you do?</h4>
        ${situations.map((s,i) => `<div class="rm-case"><b>${s}</b><div><span>You<br><strong data-scenario="${i}"></strong></span><span>${p.name}<br><strong>${p.scenarios[i]}</strong></span></div></div>`).join('')}
      </div>
    </div>`;
  return `<div class="rm-portrait">
      ${[p.image,...p.photos].map((file,i)=>`<img src="assets/${file}.webp" alt="" draggable="false" class="${i===slide?'shown':''}">`).join('')}
      <div><h3>${p.name}, ${p.age}</h3><span>${info.area} · ${p.move}</span></div>
      <button type="button" class="rm-gallery" data-do="photo" aria-label="Next photo of ${p.name}">
        <span class="rm-progress" aria-hidden="true">${info.captions.map((_,i)=>`<i class="${i===slide?'lit':''}"></i>`).join('')}</span>
      </button>
      <span class="rm-caption" aria-live="polite">${slide?info.captions[slide]:''}</span>
    </div>
    <div class="rm-opening">
      <div class="rm-facts"><strong>${p.habits[4]} <span>/ month</span></strong>${inboxLink()}</div>
      <p>${info.line}</p>
      <button class="rm-fit" data-do="compare"><b>Compare routines</b><span>${matchLine}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>
      </button>
    </div>
    <div class="rm-bio">
      <h4>My weekends</h4><p>${p.about}</p>
      <div class="rm-pair">${p.photos.map(photo).join('')}</div>
      <h4>At home</h4><p>${p.home}</p>
      ${button('compare','Compare house rules','rm-more')}
    </div>`;
}
function turnPhoto(p){
  const info=details[p.name];
  slide=(slide+1)%info.captions.length;
  const portrait=screen.querySelector('.rm-portrait');
  for(const selector of ['img','.rm-progress i']){
    portrait.querySelectorAll(selector).forEach((el,i)=>el.classList.toggle(selector==='img'?'shown':'lit',i===slide));
  }
  portrait.querySelector('.rm-caption').textContent=slide?info.captions[slide]:'';
}


// In this local role-play the visitor can try both sides of one custom question.
let exchange;
function extraQuestion(p) {
  if (exchange?.reply) return '<p class="rm-question"></p><p class="rm-bubble rm-response"></p>';
  if (exchange) return `<form class="rm-extra" autocomplete="off">
    <b>Try answering as ${p.name}</b><p class="rm-question"></p>
    <textarea required maxlength="120" aria-label="Sample answer" placeholder="Write a made-up answer"></textarea>
    <button class="rm-primary">Preview answer</button>${button('cancel','Remove question')}</form>`;
  return `<details><summary>Ask ${p.name} your own question</summary>
    <form class="rm-extra" autocomplete="off">
      <small>Ask about routines at home. You can try both sides here. Nothing is sent.</small>
      <textarea required maxlength="120" aria-label="Your question" placeholder="How do you split the chores?"></textarea>
      <button class="rm-primary">Preview question</button>
    </form></details>`;
}
// A limited topic check for fictional examples. No submissions or real screening.
function questionAllowed(text) {
  const topic = /\b(clean\w*|dish\w*|kitchen|chores?|laundry|guests?|visitors?|bills?|rent|groceries|food|cook\w*|music|noise|quiet|sleep\w*|bedtime|trash|recycling|bathroom|roommates?|utilities|routine\w*|shared spaces?)\b/i;
  const personal = /religio|faith|race|racial|ethni|nationality|origin|citizen|immigra|famil|children|kids?|bab(y|ies)|pregnan|marri|health|medic|disab|diagnos|gender|sex|orientat|church|muslim|christian|hindu|jewish|politic|salary|income|age\b|years old|phone|email|address|[<>@]|https?:|\d{5}/i;
  return text.length >= 8 && topic.test(text) && !personal.test(text);
}
screen.addEventListener('submit', event => {
  if (!event.target.matches('.rm-extra')) return;
  event.preventDefault();
  const field = event.target.querySelector('textarea');
  const value = field.value.trim();
  if (!value || (!exchange && !questionAllowed(value))) {
    field.setCustomValidity(exchange ? 'Add a sample reply.' : 'Try asking about chores, guests or quiet hours. Keep personal details out.');
    field.reportValidity();
    return;
  }
  if (exchange) exchange.reply = value;
  else exchange = {question:value};
  draw();
  screen.querySelector('.rm-extra textarea, [data-do="answer0"]')?.focus();
});
screen.addEventListener('input', event => {
  if (event.target.matches('.rm-extra textarea')) event.target.setCustomValidity('');
});

function invitation(id){
  const plan=plans.find(item=>item.id===id);
  return button('meet',photo(id)+`<span><b>${plan.title}</b>Friday · ${plan.time}<br>${plan.place}</span>
    <span class="sr-only">Open on the map</span>
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>`,'rm-invitation');
}
function connection(p) {
  const info=details[p.name];
  const personal = Object.hasOwn(questions, you.question) ? `<p><b>You asked</b><br>${questions[you.question]}</p><p class="rm-bubble">${p[you.question]}</p>` : '';
  const shared=`<details><summary>Shared social profiles</summary>
      <p>LinkedIn · ${p.name} (sample)<br>Instagram · ${p.name} (sample)</p>
      <small>Fictional profiles have no external links.</small></details>`;
  if(answer) return `<div class="rm-thread">
    <div class="rm-person">${photo(p.image)}<div><h3>${p.name}</h3><small>Sample chat · Nothing is sent</small></div></div>
    <div class="rm-bubbles">
      ${exchange?.reply ? '<p class="rm-mine rm-question"></p><p class="rm-response"></p>' : ''}
      <p>${p.ask}</p><p class="rm-mine">${answer}</p>
      <p>${info.after[p.answers.indexOf(answer)]}</p><p>${p.chat}</p>
      ${message ? `<p class="rm-mine">${message}</p><p>${info.close[p.replies.indexOf(message)]}</p>
        <p>${info.invite}</p>${invitation(info.event)}` :
        p.replies.map((text,i)=>button('reply'+i,text)).join('')}
    </div>${shared}</div>`;
  return `<div class="rm-note rm-intro">
    <div class="rm-avatar">${photo(p.image)}<svg viewBox="0 0 48 44" aria-hidden="true"><path pathLength="1" d="M5 25Q10 12 9 4M14 30Q24 16 34 12M21 39Q32 34 43 36"/></svg></div>
    <h3>You both said yes!</h3>
    <small>${member?.home?escape(member.name)+', ':''}${p.name} has a question for you.</small>
    <div class="rm-message">${personal}
      <p class="rm-ask">${p.ask}</p>
      ${exchange && !exchange.reply ? '' : p.answers.map((text,i) => button('answer'+i,text)).join('')}
      ${extraQuestion(p)}
    </div>${shared}</div>`;
}
function listChats(){
  return `<div class="rm-list"><h3>Your chats</h3><p>Sample conversations clear on reload.</p>
    ${[...chats].map(([id,chat])=>{
      const person=people[id];
      return button('open'+id,photo(person.image)+`<span><b>${person.name}</b>${chat.message ? details[person.name].invite : chat.answer ? person.chat : person.ask}</span>`,'rm-chat-row');
    }).join('')}</div>`;
}
function remember(){
  if(matched) chats.set(revisit>=0?revisit:index,{answer,message,exchange});
}
function leaveChat(){
  answer=message='';
  exchange=null;
  matched=false;
  revisit=-1;
}
function draw(focus = true) {
  drag = null;
  const p = people[revisit>=0?revisit:index];
  const browsing = you && p && !matched && !inbox && !comparison;
  let body, actions;
  if (!you) {
    body = '<div class="rm-note"><h3>Roommates is off</h3><p>You picked events only. Add your home routine to start comparing profiles.</p></div>';
    actions = button('enable','Set up roommates','rm-primary');
  } else if (inbox) {
    body = listChats();
    actions = button('resume','Back to profiles','rm-primary');
  } else if (!p) {
    body = '<div class="rm-note"><h3>That’s the last profile.</h3><p>These were fictional introductions. Nobody was contacted.</p>'+inboxLink()+'</div>';
    actions = undo()+button('reset','Start again','rm-primary');
  } else if (matched) {
    remember();
    body = connection(p);
    actions = revisit>=0 ? button('go-inbox','Your chats')+button('resume','Profiles','rm-primary') : undo()+button('next','Keep browsing','rm-primary');
  } else {
    body = profile(p);
    actions = comparison?button('back','Back to '+p.name,'rm-primary'):button('pass','Pass')+undo()+button('accept','Yes','rm-primary');
  }
  screen.classList.toggle('rm-browsing',Boolean(browsing));
  screen.innerHTML = `<div class="rm-scroll" tabindex="0" role="region" aria-label="${inbox?'Sample chats':matched?'Conversation with '+p.name:comparison?'Compare routines':browsing?p.name+'’s roommate profile':'Roommate demo'}">${body}</div>
    <div class="rm-actions">${actions}</div>
    <div class="rm-notice" role="status"></div>`;
  screen.querySelectorAll('[data-self]').forEach(cell => { cell.textContent = you[cell.dataset.self]; });
  screen.querySelectorAll('[data-scenario]').forEach(cell => { cell.textContent = you.scenarios[cell.dataset.scenario]; });
  if (exchange && matched) {
    screen.querySelector('.rm-question').textContent = exchange.question;
    if (exchange.reply) screen.querySelector('.rm-response').textContent = exchange.reply;
  }
  const view=screen.firstElementChild;
  if (focus) view.focus({preventScroll:true});
  if(answer && matched){
    const end=view.querySelector('[data-do=meet],[data-do=reply1]');
    view.scrollTop=Math.max(0,end.getBoundingClientRect().bottom-view.getBoundingClientRect().bottom+20);
  }
}


function decide(accept) {
  const p = people[index];
  const outgoing = screen.firstElementChild;
  const offset = outgoing.scrollTop;
  slide=0;
  past.push(index);
  matched = accept && p.mutual;
  if (!matched) index++;
  draw();
  if (!reduced.matches) {
    // Finish the motion from the exact point where the finger lifted.
    outgoing.inert = true;
    outgoing.classList.add('rm-outgoing');
    outgoing.removeAttribute('data-intent');
    outgoing.setAttribute('aria-hidden','true');
    screen.append(outgoing);
    outgoing.scrollTop = offset;
    const end = accept ? 'translateX(120%) rotate(9deg)' : 'translateX(-120%) rotate(-9deg)';
    const animation = outgoing.animate([{transform:outgoing.style.transform || 'none'}, {transform:end}], {
      duration:260, easing:'cubic-bezier(.3,.56,.36,1)',fill:'forwards'
    });
    animation.onfinish = () => outgoing.remove();
  }
  if (accept && !matched) {
    const notice = screen.querySelector('.rm-notice');
    notice.textContent = 'Waiting for '+p.name+' to accept';
    setTimeout(() => notice.remove(), 2400);
  }
}
function reset() {
  if(you) people.sort((a,b)=>reasons(b).length-reasons(a).length || a.name.localeCompare(b.name));
  index = 0;
  chats.clear();
  slide=0;
  comparison=inbox=false;
  revisit=-1;
  past.length = 0;
  exchange = null;
  answer = message = '';
  matched = false;
  draw(false);
}
screen.addEventListener('click', event => {
  const action = event.target.closest('[data-do]')?.dataset.do;
  if (!action) return;
  const person=people[revisit>=0?revisit:index];
  if(action==='photo') return turnPhoto(person);
  if(action==='meet'){
    selectPlan(details[person.name].event);
    document.dispatchEvent(new Event('kaza:open-map'));
    document.getElementById('city').click();
    const target=document.querySelector('.plan-pin[aria-pressed=true]');
    target?.focus({preventScroll:true});
    return;
  }
  if(action==='enable')return document.dispatchEvent(new Event('kaza:enable-home'));
  if(action==='reset'){reset();screen.firstElementChild.focus();return;}
  if(action==='accept'||action==='pass')return decide(action==='accept');
  if(action==='compare'||action==='back') comparison=action==='compare';
  if(action==='inbox'||action==='go-inbox'||action==='resume'){
    leaveChat();
    inbox=action!=='resume';
  }
  if(action.startsWith('open')){
    revisit=Number(action.slice(4));
    ({answer,message,exchange}=chats.get(revisit));
    inbox=false;
    matched=true;
  }
  if(action==='cancel')exchange=null;
  if(action==='next'||action==='undo'){
    if(action==='undo'){
      index=past.pop();
      chats.delete(index);
    }else index++;
    leaveChat();
    slide=0;
  }else if(action.startsWith('answer')) answer=person.answers[Number(action.at(-1))];
  else if(action.startsWith('reply')) message=person.replies[Number(action.at(-1))];
  draw();
});

document.addEventListener('kaza:profile', event => {
  const {previous}=event.detail;
  const next=member ? member.home : sample;
  const same=previous && member && JSON.stringify(you)===JSON.stringify(next);
  you=next;
  if(same)draw(false);
  else reset();
});

// The profile finish screen shows the same result as the deck, even on ties.
export function firstRoommate(){
  if(!you)return null;
  const top=people[0];
  const [work,bedtime,dishes,,budget]=top.habits;
  let note='Compare your routines';
  if(you.move===top.move.split(' ')[0])note=`You’re both moving in ${you.move}.`;
  if(you.budget===budget)note=`You both budgeted ${budget} a month.`;
  if(you.dishes===dishes)note=({ 'Same night':'You both do the dishes before bed.', 'Right away':'Neither of you leaves dishes in the sink.', 'Next day':'You both leave the dishes for tomorrow.' })[dishes];
  if(you.bedtime===bedtime)note=`You both turn in at ${bedtime.toLowerCase()}.`;
  if(work==='Remote' && you.work===work)note='You both work from home.';
  return {name:top.name,image:top.image,note,started:index>0 || matched || inbox};
}

// Leave vertical movement to native scrolling. Capture only intentional side swipes.
screen.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || !screen.classList.contains('rm-browsing')) return;
  const card = event.target.closest('.rm-scroll');
  if (!card || event.target.closest('button:not(.rm-gallery)')) return;
  card.style.removeProperty('transition');
  drag = {card, id:event.pointerId, x:event.clientX, y:event.clientY, distance:0};
  (event.target.closest('button') || card).setPointerCapture(event.pointerId);
});
screen.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  if (!drag.distance && Math.abs(dx) < 7 && Math.abs(dy)<7) return;
  if (!drag.distance && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
  drag.distance = dx;
  if (!reduced.matches) drag.card.style.transform = `translate3d(${dx*.7}px,0,0) rotate(${dx*.035}deg)`;
  drag.card.dataset.intent = Math.abs(dx) > 60 ? (dx > 0 ? 'Accept' : 'Reject') : '';
});
function release(event) {
  if (drag?.id !== event.pointerId) return;
  const {distance, card} = drag;
  drag = null;
  if (event.type === 'pointerup' && Math.abs(distance)>9) {
    const suppressTap=e=>{if(e.detail){e.preventDefault();e.stopImmediatePropagation();}};
    screen.addEventListener('click',suppressTap,true);
    setTimeout(()=>screen.removeEventListener('click',suppressTap,true),0);
  }
  if (event.type === 'pointerup' && Math.abs(distance)>60) {
    decide(distance>0);
  } else {
    delete card.dataset.intent;
    if(!reduced.matches) card.style.transition = 'transform .22s var(--ease)';
    card.style.transform = '';
    setTimeout(() => card.style.removeProperty('transition'),260);
  }
}
for (const type of ['pointercancel','pointerup','lostpointercapture']) screen.addEventListener(type,release);
reset();
