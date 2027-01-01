// The proposal builder. The preview is local; only submit saves anything.
(() => {
  const form = document.querySelector('#pr');
  const field = id => form.querySelector('#' + id);
  const pick = name => form.querySelector('input[name=' + name + ']:checked').value;
  const text = (id, value) => document.querySelector('#' + id).textContent = value;
  const photos = {'Dinner':'dinner', 'Run club':'street', 'Fitness class':'arch-pilates',
    'Coffee meetup':'station', 'Something else':'arch-friends'};
  const audiences = {'People about to move':'For people about to move',
    'People who just arrived':'For people who just arrived',
    'Both':'For people about to move and new arrivals'};
  const photo = document.querySelector('#pv-photo');

  function draw() {
    const type = pick('type');
    const source = 'assets/' + photos[type] + '.webp';
    if (photo.getAttribute('src') !== source) photo.src = source;
    const size = Number(field('size').value);
    text('pv-brand', (field('biz').value.trim() || 'Your business') + ' × Kaza');
    text('pv-title', type === 'Something else' ? 'Your event' : type);
    text('pv-meta', [field('city').value.trim() || 'Your city', pick('when'),
      size >= 2 ? 'Room for ' + size : ''].filter(Boolean).join(' · '));
    text('pv-who', audiences[pick('audience')]);
    text('pv-idea', field('idea').value.trim() || 'Your idea shows up here as you type.');
    text('count', field('idea').value.length);
  }

  // The examples on the Partners page arrive with a starting draft.
  const asked = Number(new URLSearchParams(location.search).get('seats'));
  const seats = fallback => Number.isInteger(asked) && asked >= 2 && asked <= 12 ? asked : fallback;
  const drafts = {
    1:{type:'Fitness class', size:seats(8), city:'',
      idea:'I’d like to host a beginner Pilates class for ' + seats(8) + ' people and serve tea after.'},
    2:{type:'Run club', size:seats(8), city:'Chicago',
      idea:'I’d like to lead an easy mile in Lincoln Park for ' + seats(8) + ' people, then stop for coffee.'},
    3:{type:'Dinner', size:seats(6), city:'',
      idea:'I’d like to host a rooftop pizza dinner for ' + seats(6) + ' people at sunset.'}
  };
  const draft = drafts[location.hash.match(/^#partner-([123])$/)?.[1]];
  if (draft) {
    form.querySelector('input[name=type][value="' + draft.type + '"]').checked = true;
    field('size').value = draft.size;
    field('city').value = draft.city;
    field('idea').value = draft.idea;
  }

  form.addEventListener('input', draw);
  form.addEventListener('change', draw);
  draw();

  const msg = field('msg');
  const send = field('send');
  const idea = field('idea');
  const email = field('email');
  const emailOk = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) && email.validity.valid;
  function complain(input, message) {
    input.setAttribute('aria-invalid', 'true');
    msg.textContent = message;
    input.focus();
  }
  [[idea, () => idea.value.trim()], [email, emailOk]].forEach(([input, ok]) =>
    input.addEventListener('input', () => {
      if (input.hasAttribute('aria-invalid') && ok()) {
        input.removeAttribute('aria-invalid');
        msg.textContent = '';
      }
    }));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (send.disabled) return;
    if (!idea.value.trim()) return complain(idea, 'Tell us a little about your event idea.');
    if (!emailOk()) return complain(email, 'Please enter a valid email address.');
    // The database keeps one proposal field, so the details travel with the idea.
    const note = [['Business', field('biz').value.trim()], ['Event', pick('type')],
      ['City', field('city').value.trim()], ['Group size', field('size').value.trim()],
      ['For', pick('audience')], ['When', pick('when')]]
      .filter(([, value]) => value).map(([key, value]) => key + ': ' + value)
      .join('\n') + '\n\n' + idea.value.trim();
    const body = {who:'partner', email:email.value.trim(), name:field('name').value.trim(),
      website:field('website').value, note:note.slice(0, 1000)};
    const controls = [...form.elements];
    controls.forEach(el => el.disabled = true);
    msg.textContent = 'Sending…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(form.action, {method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify(body), signal:controller.signal});
      if (!response.ok || (await response.json()).saved !== true) throw Error();
      msg.textContent = '';
      document.querySelector('.pr-grid').hidden = true;
      const sent = document.querySelector('#sent');
      sent.hidden = false;
      sent.focus();
    } catch {
      msg.textContent = 'We couldn’t confirm your submission. Please try again in a moment.';
      msg.tabIndex = -1;
      msg.focus();
    } finally {
      clearTimeout(timeout);
      controls.forEach(el => el.disabled = false);
    }
  });
})();
