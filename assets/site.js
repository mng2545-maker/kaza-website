{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// Gentle reveal on scroll
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
$$('.rise').forEach(e=>seen.observe(e));
const menu=$('.menu');
if(menu){
  const toggle=menu.querySelector('summary');
  const links=[...menu.querySelectorAll('a')];
  const mobile=matchMedia('(max-width:900px)');
  const close=()=>{menu.open=false};
  mobile.addEventListener('change',close);
  addEventListener('pagehide',close);
  menu.addEventListener('toggle',()=>{
    document.body.style.overflow=menu.open?'hidden':'';
    toggle.textContent=menu.open?'Close':'Menu';
  });
  document.addEventListener('keydown',e=>{
    if(!menu.open)return;
    if(e.key==='Escape'){close();toggle.focus()}
    if(e.key==='Tab'){
      const last=links.at(-1);
      if(e.shiftKey && document.activeElement===toggle){e.preventDefault();last.focus()}
      else if(!e.shiftKey && document.activeElement===last){e.preventDefault();toggle.focus()}
    }
  });
}
const topLink=document.querySelector('.to-top');
topLink?.addEventListener('click',e=>{
  e.preventDefault();
  document.querySelector('header .logo').focus({preventScroll:true});
  window.scrollTo({top:0});
});
// Join form
const form=$('#f');
if(form){
  const g=i=>document.getElementById(i),who=()=>form.querySelector('[name=who]:checked').value;
  const show=()=>{const w=who();$$('[data-for]').forEach(e=>e.hidden=!e.dataset.for.includes(w));g('msg').textContent=''};
  const want=location.hash.slice(1),r=want&&form.querySelector(`[value="${CSS.escape(want)}"]`);if(r)r.checked=true;
  $$('[name=who]').forEach(e=>e.addEventListener('change',show));show();
  form.addEventListener('submit',e=>{e.preventDefault();const m=g('email');
    if(!m.value.trim()||!m.validity.valid){m.setAttribute('aria-invalid','true');g('msg').textContent='Please enter a valid email address.';m.focus();return}
    m.removeAttribute('aria-invalid');
    const preview=g('proof');
    const list=preview.querySelector('dl');
    list.replaceChildren();
    const fields=who()==='partner'?['name','email','note']:['name','email','city','want'];
    for(const id of fields){
      const field=g(id);
      if(!field.value.trim()) continue;
      const term=document.createElement('dt'),value=document.createElement('dd');
      term.textContent=field.labels[0].textContent;
      value.textContent=field.value;
      list.append(term,value);
    }
    g('msg').textContent='';
    form.hidden=true;
    preview.hidden=false;
    preview.focus();
    g('edit').onclick=()=>{
      preview.hidden=true;
      form.hidden=false;
      m.focus();
    };});
}
}

// Sample actions only change the current page, with no storage or requests.
const choices = document.querySelectorAll('.choices button');
choices.forEach(choice => choice.addEventListener('click', () => {
  const previous = [...choices].findIndex(item => item.getAttribute('aria-pressed') === 'true');
  const direction = [...choices].indexOf(choice) < previous ? '-32px' : '32px';
  document.querySelector('.device').style.setProperty('--direction', direction);
  choices.forEach(other => {
    other.setAttribute('aria-pressed', other === choice);
    document.getElementById(other.getAttribute('aria-controls')).hidden = other !== choice;
  });
}));
document.querySelectorAll('.device button').forEach(button => {
  const initial = button.textContent;
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    const active = button.getAttribute('aria-pressed') === 'false';
    button.textContent = active ? button.dataset.after : initial;
    button.setAttribute('aria-pressed', active);
  });
});


// Each answer is compared with the same fictional roommate. Nothing leaves the page.
const start = document.querySelector('.start');
if (start) {
  const intro = document.querySelector('.first');
  const panel = document.querySelector('.test');
  const prompt = panel.querySelector('.prompt');
  const picture = document.querySelector('.picture');
  const questions = [
    {
      title: 'Dinner’s over. What happens to the dishes?',
      short: ['Tonight', 'Tomorrow'],
      options: ['We wash up tonight', 'They can wait until morning'],
      maya: 0, topic: 'dishes',
      ask: 'Maya likes to wake up to a clean sink. Would rinsing everything before bed work for both of you?',
      photo: 'dinner', alt: 'Friends finishing dinner together'
    },
    {
      title: 'A friend needs your couch for the weekend.',
      short: ['Heads-up', 'Ask first'],
      options: ['I’d send a heads-up', 'I’d ask my roommate first'],
      maya: 1, topic: 'overnight guests',
      ask: 'Maya wants a say before someone stays over. How far ahead would you each want to know?',
      photo: 'roof', alt: 'Friends talking on a rooftop'
    },
    {
      title: 'It’s ten on a weeknight. How loud is the living room?',
      short: ['Headphones', 'TV on'],
      options: ['Headphones only', 'We’re still watching TV'],
      maya: 0, topic: 'quiet hours',
      ask: 'Maya gets up early. Could you agree on a time to turn the TV down?',
      photo: 'station', alt: 'Two friends catching up'
    }
  ];
  const answers = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function paintPhoto(item) {
    const previous = picture.querySelector('.example');
    const next = item ? (item.summary ? document.createElement('div') : new Image()) : picture.querySelector('.carton');
    if (item) {
      if (item.summary) {
        const rows = questions.map((q, i) =>
          '<tr><th scope="row">' + ['Dishes', 'Guests', '10 pm'][i] + '</th><td>' +
          q.short[answers[i]] + '</td><td>' + q.short[q.maya] + '</td></tr>').join('');
        next.innerHTML = '<div class="results"><div class="maya"><img src="assets/p2.webp" alt=""><div><h3>Maya, 23</h3><p>Moving to the Central West End in August</p></div></div>' +
          '<table aria-label="Roommate comparison"><thead><tr><th>At home</th><th>You</th><th>Maya</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      } else {
        next.src = 'assets/' + item.photo + '.webp';
        next.alt = item.alt;
      }
      next.className = 'example';
      picture.append(next);
    }
    if(previous){previous.className='leaving';previous.setAttribute('aria-hidden','true')}
    if (!reduced.matches && item) {
      const reveal = () => {
        if (!next.classList.contains('example')) {previous?.remove();return}
        next.animate([
          {clipPath:'inset(100% 43% 0 round 48% 48% 0 0)',transform:'scale(1.08)'},
          {clipPath:'inset(0 round 0)',transform:'scale(1)'}
        ],{duration:570,easing:'cubic-bezier(.22,.8,.24,1)'}).finished.then(()=>previous?.remove());
      };
      if (!item.summary && !next.complete) {
        next.style.visibility='hidden';
        next.addEventListener('load',()=>{next.style.visibility='';reveal()},{once:true});
      }
      else reveal();
    } else if (previous) {
      if (reduced.matches) previous.remove();
      else previous.animate([{opacity:1},{opacity:0}],{duration:350}).finished.then(()=>previous.remove());
    }
  }
  function closeTest() {
    answers.length = 0;
    panel.hidden = true;
    intro.hidden = false;
    picture.classList.remove('showing-results');
    paintPhoto(null);
    start.focus({preventScroll:true});
  }
  function draw() {
    const q = questions[answers.length];
    if (q) {
      prompt.innerHTML = '<p class="edition">Question ' + (answers.length+1) + ' of 3</p><h2 tabindex="-1">' + q.title + '</h2>';
      q.options.forEach((label,i) => {
        const choice = document.createElement('button');
        choice.className = 'choice';
        choice.textContent = label;
        choice.onclick = () => { answers.push(i); draw(); };
        prompt.append(choice);
      });
    } else {
      const differences = questions.filter((item,i) => answers[i] !== item.maya);
      const same = questions.filter((item,i) => answers[i] === item.maya);
      const list = items => new Intl.ListFormat('en').format(items.map(item => item.topic));
      const title = differences.length ? 'Talk about ' + differences[0].topic + '.' : 'You agree on all three.';
      const shared = same.length ? 'You and Maya agree on ' + list(same) + '.' : 'You and Maya answered all three questions differently.';
      const followUp = differences.length ? differences[0].ask : 'Here’s a question to take to a viewing together. If one of you moves out early, who finds the next roommate?';
      const more = differences.length > 1 ? '<p>You’ll also want to talk about ' + list(differences.slice(1)) + '.</p>' : '';
      prompt.innerHTML = '<p class="edition">Maya · Sample roommate</p><h2 tabindex="-1">' + title + '</h2><p>' + (differences.length ? shared+' ' : '') + followUp + '</p>' + more + '<a class="btn" href="app.html#roommates">See how Kaza works →</a>';
    }
    picture.classList.toggle('showing-results', !q);
    paintPhoto(q || {summary:true});
    prompt.querySelector('h2').focus({preventScroll:true});
    if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({block:'start'});
  }
  start.onclick = () => { intro.hidden = true; panel.hidden = false; draw(); };
  panel.querySelector('.reset').onclick = closeTest;
  panel.querySelector('.undo').onclick = () => {
    if (!answers.length) return closeTest();
    answers.pop();
    draw();
  };
  panel.addEventListener('keydown', e => { if(e.key === 'Escape') closeTest(); });
}
