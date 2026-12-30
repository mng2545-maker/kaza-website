// Keep all sample decisions local to this visit.
document.querySelectorAll('.studio .scr').forEach(screen => {
  const button = screen.querySelector('.try-it');
  const replies = [...screen.querySelectorAll('[data-reply]')];

  const original = replies.map(reply => reply.textContent);
  const sync = () => { screen.inert = !screen.classList.contains('on'); };
  sync();
  new MutationObserver(sync).observe(screen, { attributes:true, attributeFilter:['class'] });
  if (!button) return;
  const initial = button.textContent;
  button.addEventListener('click', () => {
    const attr = 'aria-pressed';
    const active = button.getAttribute(attr) !== 'true';
    button.setAttribute(attr, String(active));
    button.textContent = active ? button.dataset.alt : initial;
    replies.forEach((reply, i) => {
      reply.textContent = active ? reply.dataset.reply : original[i];
    });
  });
});

// An outing leads into a fictional group conversation. Nothing is submitted.
(() => {
  const crew = document.querySelector('.studio .crew');
  if (!crew) return;
  const chat = document.querySelector('.studio .chat');
  const avatar = id => `<img class="pal" src="assets/p${id}.webp" alt="">`;
  const button = (action, text, style='') => `<button type="button" data-social="${action}" class="${style}">${text}</button>`;
  const message = (person,id,text) => `<div class="chat-line">${avatar(id)}<div><b>${person}</b><p>${text}</p></div></div>`;
  const faces = [2,1,4,6].map(avatar).join('');
  let pace = '', buddy = false, vote = '', coming = false, introductions = false, greeting = false;
  const places = [
    {name:'Patio coffee',host:'Maya',id:2,reply:'Boathouse at 10! I’ll get a table by the water.'},
    {name:'Cinnamon rolls',host:'Ben',id:1,reply:'Bakery on Euclid at 10! I’ll get in line.'}
  ];

  function outing() {
    if (introductions) {
      crew.innerHTML = `<div class="chat-title"><h3 tabindex="-1">A few hellos</h3><small>Sunday loop · Forest Park</small></div>
        <div class="social-body">
          ${message('Maya · First time',2,'I’m walking the first mile. Look for my striped tote!')}
          ${message('Ben · Jog host',1,'I’ll be in a blue cap. We run together and stop for water.')}
          ${message('Kai · First time',4,'Anyone else walking? I’m here for the coffee.')}
          ${button('hellos','← Back to Sunday','main')}
        </div>`;
      return;
    }
    const joined = !!pace;
    const host = pace === 'Jog' ? 'Ben' : 'Maya';
    const spot = pace === 'Jog' ? 'by the steps in a blue cap' : 'by the fountain with a striped tote';
    crew.innerHTML = `<div class="outing-shot"><img src="assets/arch-run.webp" alt="A group out for a morning run"><div>Forest Park · Sunday, 9 am<h3 tabindex="-1">Sunday loop</h3></div></div>
      <div class="social-body">
        <div class="guest-list">${faces}<span><b>${joined ? '9' : '8'} going</b><br>${joined ? '4' : '3'} first-timers</span></div>
        ${joined ? `<h4>You’re in for the ${pace.toLowerCase()}!</h4>
          ${message(host,pace === 'Jog'?1:2,buddy ? 'See you at 8:50! I’ll be '+spot+'.' : 'Coming solo? I can meet you ten minutes early.')}
          ${button('buddy',buddy?'Skip early meetup':'Meet '+host+' at 8:50','mini')}
          ${button('chat','Open group chat →','main')}
          ${button('cancel','Change or cancel RSVP','mini')}` :
          `<h4>Walk or jog?</h4><p>Meet outside the World’s Fair Pavilion. Walk a mile or jog an easy 5K. Coffee at ten.</p>
          <div class="pace">${button('Walk','I’ll walk','main')}${button('Jog','I’ll jog','main')}</div>
          ${button('hellos','Meet the crew','mini')}`}
      </div>`;
  }
  function conversation(){
    if (greeting) {
      chat.innerHTML = `<div class="chat-title"><h3 tabindex="-1">Sunday crew</h3><small>Group chat · Sample replies</small></div>
        <div class="social-body">
          <p class="my-hello">Hey, I’m coming solo. Anyone else?</p>
          ${message('Maya',2,'Me too! I’m walking the first mile. Look for my striped tote.')}
          ${message('Kai',4,'First time here! I’ll wave you over by the fountain.')}
          ${button('greet','Back to the coffee vote','main')}
        </div>`;
      return;
    }
    const winner = places.find(p => p.name === vote);
    chat.innerHTML = `<div class="chat-title"><h3 tabindex="-1">Sunday crew</h3><small>Group chat · ${pace ? 9 : 8} people</small></div>
      <div class="social-body">
        ${message('Maya',2,'Coffee after the loop? We could sit by the lake.')}
        ${message('Ben',1,'Or warm cinnamon rolls on Euclid?')}
        <h4>Pick a spot</h4>
        ${places.map((place,i) => `<button type="button" class="poll" data-social="vote${i}" aria-pressed="${place === winner}"><span>${place.name}</span><span>${place===winner?'3 votes':'2 votes'}</span></button>`).join('')}
        ${winner ? message(winner.host,winner.id,coming?'Great! I’ll save you a seat.':winner.reply) : '<small>Vote to break the tie.</small>'}
        ${winner ? button('coming',coming?'Cancel my RSVP':'Count me in','main') : button('greet','Say hi to the crew','mini')}
      </div>`;
  }
  [crew,chat].forEach(panel => panel.addEventListener('click',event => {
    const action = event.target.closest('[data-social]')?.dataset.social;
    if (!action) return;
    if (action === 'chat') {
      document.getElementById('friends').click();
      requestAnimationFrame(() => chat.querySelector('h3').focus({preventScroll:true}));
      return;
    }
    switch(action) {
      case 'greet': greeting = !greeting; break;
      case 'hellos': introductions = !introductions; break;
      case 'Walk': case 'Jog': pace = action; break;
      case 'buddy': buddy = !buddy; break;
      case 'cancel': pace = ''; buddy = false; break;
      case 'coming': coming = !coming; break;
      default: {
        const place = places[Number(action.at(-1))];
        vote = vote === place.name ? '' : place.name;
        coming = false;
      }
    }
    outing();
    conversation();
    const target = action === 'hellos' || action === 'greet' ? panel.querySelector('h3') : panel.querySelector(`[data-social="${action}"]`) || panel.querySelector('h3');
    target.focus({preventScroll:true});
    panel.scrollTop = 0;
  }));
  outing();
  conversation();
})();
