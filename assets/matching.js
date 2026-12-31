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
    about:'I draw buildings for a living. On weekends I’m usually at Pilates or trying to get a tennis serve over the net.',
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
    photos:['arch-roof', 'arch-run'],
    about:'New to Chicago. I collect vinyl and cook for way too many people. I have a spare desk if you need one.',
    home:'I work from my bedroom with the door closed. Friday nights are for board games.',
    scenarios:['Fine with me', 'Ask directly', 'Join in'],
    ask:'Last time you shared a kitchen, how did groceries work?',
    answers:['Everything was separate.', 'We split the staples.', 'We shopped together.'],
    music:'I’d be happy to share my records.', chores:'Dishes. I’ll take out the trash.',
    chat:'Do you have room for a record player?', replies:['There’s space in the living room.', 'Let’s measure first.']
  }
];
const habits = [['Work','work'],['Bedtime','bedtime'],['Dishes','dishes'],['Guests','guests'],['Budget','budget']];
const situations = ['A guest stays five nights in a row.', 'Someone else’s dishes sit for three days.', 'Friends are over at midnight before an early shift.'];
const questions = {music:'How do you feel about music in the kitchen?', chores:'What’s the one chore you’d happily trade?'};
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
  if (you.move && p.move.startsWith(you.move)) matches.push('move month');
  if (Math.abs(cost(p.habits[4])-cost(you.budget))<=100) matches.push('rent range');
  ['work routine','bedtime','kitchen habits','guests'].forEach((text,i)=>{
    if (p.habits[i]===you[habits[i][1]]) matches.push(text);
  });
  if (p.scenarios.filter((v,i)=>v===you.scenarios[i]).length>=2) matches.push('house rules');
  return matches;
}
function profile(p) {
  const overlap = reasons(p).slice(0,3);
  return `
    <div class="rm-portrait">${photo(p.image)}
      <div><h3>${p.name}, ${p.age}</h3>Looking from ${p.move}</div>
    </div>
    <p class="rm-fit">${overlap.length ? '<b>What lines up</b> '+overlap.join(' · ') : 'Talk through rent and routines first.'}</p>
    <table aria-label="Living habits"><thead><tr><th scope="col">Topic</th><th scope="col">You</th><th scope="col">${p.name}</th></tr></thead>
    <tbody>${habits.map(([label,key], i) => `<tr><th scope="row">${label}</th><td data-self="${key}"></td><td>${p.habits[i]}</td></tr>`).join('')}</tbody></table>
    ${button('more', 'More about '+p.name+' ↓', 'rm-more')}
    <div class="rm-bio" tabindex="-1" role="group" aria-label="More about ${p.name}">
      <h4>About me</h4><p>${p.about}</p>
      <div class="rm-pair">${p.photos.map(photo).join('')}</div>
      <h4>What to know about me</h4><p>${p.home}</p>
      <h4>What would you do?</h4>
      ${situations.map((s,i) => `<div class="rm-case"><b>${s}</b><div><span>You<br><strong data-scenario="${i}"></strong></span><span>${p.name}<br><strong>${p.scenarios[i]}</strong></span></div></div>`).join('')}
      <small>Social profiles stay private until you both accept. Passing is always private.</small>
    </div>`;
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

function connection(p) {
  const personal = Object.hasOwn(questions, you.question) ? `<p><b>You asked</b><br>${questions[you.question]}</p><p class="rm-bubble">${p[you.question]}</p>` : '';
  return `<div class="rm-note">
    <div class="rm-avatar">${photo(p.image)}</div>
    <h3>${answer ? 'Chat with '+p.name : 'Both said yes!'}</h3>
    <small>${answer ? 'Sample chat · Nothing is sent.' : 'You and '+p.name+' both want to talk about living together.'}</small>
    ${answer ? `
      <div class="rm-message"><p>${p.ask}</p><p class="rm-mine">${answer}</p><p>${p.chat}</p>
      ${message ? `<p class="rm-mine">${message}</p><small>End of sample chat</small>` : p.replies.map((text,i) => button('reply'+i,text)).join('')}</div>
    ` : `<div class="rm-message">${personal}${extraQuestion(p)}
      ${exchange && !exchange.reply ? '' : `<b>Answer to open chat</b><p>${p.ask}</p>
      ${p.answers.map((text,i) => button('answer'+i,text)).join('')}`}</div>`}
    <details><summary>Shared social profiles</summary>
      <p>LinkedIn · ${p.name} (sample)<br>Instagram · ${p.name} (sample)</p>
      <small>Fictional profiles have no external links.</small>
    </details>
  </div>`;
}

function draw(focus = true) {
  drag = null;
  const p = people[index];
  const browsing = you && p && !matched;
  let body, actions;
  if (!you) {
    body = '<div class="rm-note"><h3>Roommates is off</h3><p>Living habits are hidden. Try this with a fictional profile instead.</p></div>';
    actions = button('sample','Try sample profile','rm-primary');
  } else if (!p) {
    body = '<div class="rm-note"><h3>That’s the last profile.</h3><p>These were fictional introductions. Nobody was contacted.</p></div>';
    actions = undo()+button('reset','Start again','rm-primary');
  } else if (matched) {
    body = connection(p);
    actions = undo()+button('next','Keep browsing','rm-primary');
  } else {
    body = profile(p);
    actions = button('pass','Pass')+undo()+button('accept','Yes','rm-primary');
  }
  screen.classList.toggle('rm-browsing',Boolean(browsing));
  screen.innerHTML = `<div class="rm-scroll" tabindex="0" role="region" aria-label="${browsing ? p.name+'’s roommate profile' : 'Roommate demo'}">${body}</div>
    <div class="rm-actions">${actions}</div>
    <div class="rm-notice" role="status"></div>`;
  // The onboarding preview may include free text. Insert it as plain text only.
  screen.querySelectorAll('[data-self]').forEach(cell => { cell.textContent = you[cell.dataset.self]; });
  screen.querySelectorAll('[data-scenario]').forEach(cell => { cell.textContent = you.scenarios[cell.dataset.scenario]; });
  if (exchange && !answer) {
    screen.querySelector('.rm-question').textContent = exchange.question;
    if (exchange.reply) screen.querySelector('.rm-response').textContent = exchange.reply;
  }
  if (focus) screen.firstElementChild.focus({preventScroll:true});
}

function decide(accept) {
  const p = people[index];
  const outgoing = screen.firstElementChild;
  const offset = outgoing.scrollTop;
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
  past.length = 0;
  exchange = null;
  answer = message = '';
  matched = false;
  draw(false);
}
screen.addEventListener('click', event => {
  const action = event.target.closest('[data-do]')?.dataset.do;
  if (!action) return;
  if (action === 'more') {
    const area = screen.firstElementChild;
    screen.querySelector('.rm-bio').focus({preventScroll:true});
    area.scrollTo({top:screen.querySelector('.rm-bio').offsetTop-38,behavior:reduced.matches?'instant':'smooth'});
    return;
  }
  if (action === 'sample') you = sample;
  if (action === 'reset' || action === 'sample') { reset(); screen.firstElementChild.focus(); return; }
  if (action === 'accept' || action === 'pass') return decide(action === 'accept');
  if (action === 'cancel') exchange = null;
  if (action === 'next' || action === 'undo') {
    exchange = null;
    index = action === 'undo' ? past.pop() : index + 1;
    matched = false;
    answer = message = '';
  } else if (action.startsWith('answer')) answer = people[index].answers[Number(action.at(-1))];
  else if (action.startsWith('reply')) message = people[index].replies[Number(action.at(-1))];
  draw();
});
document.addEventListener('kaza:profile', event => {
  you = event.detail;
  reset();
});

// Leave vertical movement to native scrolling. Capture only intentional side swipes.
screen.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || !screen.classList.contains('rm-browsing')) return;
  const card = event.target.closest('.rm-scroll');
  if (!card) return;
  drag = {card, id:event.pointerId, x:event.clientX, y:event.clientY, distance:0};
  (event.target.closest('button') || card).setPointerCapture(event.pointerId);
});
screen.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  if (!drag.distance && Math.abs(dx) < 7) return;
  if (!drag.distance && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
  drag.distance = dx;
  if (!reduced.matches) drag.card.style.transform = `translateX(${dx*.65}px) rotate(${dx*.035}deg)`;
  drag.card.dataset.intent = Math.abs(dx) > 60 ? (dx > 0 ? 'Accept' : 'Reject') : '';
});
function release(event) {
  if (drag?.id !== event.pointerId) return;
  const {distance, card} = drag;
  drag = null;
  if (event.type === 'pointerup' && Math.abs(distance)>60) {
    decide(distance>0);
  } else {
    delete card.dataset.intent;
    card.style.transition = 'transform .25s var(--ease)';
    card.style.transform = '';
    setTimeout(() => card.style.removeProperty('transition'),260);
  }
}
for (const type of ['pointercancel','pointerup','lostpointercapture']) screen.addEventListener(type,release);
reset();
