// The waitlist, one step at a time. The ticket is a local preview; only submit saves anything.
(() => {
  // Old partner links pointed here. Proposals now have their own page.
  if (/^#partner(-[123])?$/.test(location.hash)) {
    location.replace('propose.html' + location.search + location.hash);
    return;
  }
  const form = document.querySelector('#f');
  const steps = [...form.querySelectorAll('.wl-step')];
  const label = form.querySelector('#step-label');
  const bars = [...form.querySelectorAll('.wl-progress i')];
  const spots = [...form.querySelectorAll('input[name=spot]')];
  const city = form.querySelector('#city');
  const email = form.querySelector('#email');
  const name = form.querySelector('#name');
  const msg = form.querySelector('#msg');
  const send = form.querySelector('#send');
  const proof = document.querySelector('#proof');
  const ticket = document.querySelector('.wl-ticket');
  const wantLabels = {both:'A roommate and events', roommates:'A roommate', plans:'Events'};
  const want = () => form.querySelector('input[name=want]:checked').value;
  const place = () => city.value.trim() || spots.find(spot => spot.checked)?.value || '';
  let current = 0;

  function draw() {
    const put = (key, text) => ticket.querySelector('[data-t=' + key + ']').textContent = text;
    put('city', place() || 'Your city');
    put('want', wantLabels[want()]);
    put('name', name.value.trim() || 'You');
  }
  function show(index, focus) {
    current = index;
    steps.forEach((step, i) => step.hidden = i !== index);
    bars.forEach((bar, i) => bar.classList.toggle('done', i <= index));
    label.textContent = 'Step ' + (index + 1) + ' of ' + steps.length;
    msg.textContent = '';
    if (focus) steps[index].querySelector('legend').focus();
  }

  // Links from the events map fill in the city and what the visitor wants.
  const asked = new URLSearchParams(location.search);
  const wanted = asked.get('want');
  if (wantLabels[wanted]) form.querySelector('input[name=want][value=' + wanted + ']').checked = true;
  const from = (asked.get('city') || '').slice(0, 80);
  if (from) {
    const match = spots.find(spot => spot.value === from);
    if (match) match.checked = true; else city.value = from;
  }

  spots.forEach(spot => spot.addEventListener('change', () => city.value = ''));
  city.addEventListener('input', () => {
    if (city.value.trim()) spots.forEach(spot => spot.checked = false);
  });
  form.addEventListener('input', draw);
  form.addEventListener('change', draw);
  form.querySelectorAll('.wl-next').forEach(button => button.onclick = () => show(current + 1, true));
  form.querySelectorAll('.wl-back').forEach(button => button.onclick = () => show(current - 1, true));
  email.addEventListener('input', () => {
    if (email.validity.valid) {
      email.removeAttribute('aria-invalid');
      msg.textContent = '';
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    // Enter on an earlier step moves on instead of sending.
    if (current < steps.length - 1) { show(current + 1, true); return; }
    if (send.disabled) return;
    if (!email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      email.setAttribute('aria-invalid', 'true');
      msg.textContent = 'Please enter a valid email address.';
      email.focus();
      return;
    }
    const body = {who:'user', email:email.value.trim(), name:name.value.trim(),
      website:form.querySelector('#website').value, city:place(), interest:want()};
    const controls = [...form.elements];
    controls.forEach(el => el.disabled = true);
    msg.textContent = 'Sending…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(form.action, {method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify(body), signal:controller.signal});
      if (!response.ok || (await response.json()).saved !== true) throw Error();
      const next = proof.querySelector('a');
      next.href = body.interest === 'plans' ? 'app.html#city' : 'app.html#roommates';
      next.textContent = body.interest === 'plans' ? 'Explore sample events' : 'Try roommate matching';
      msg.textContent = '';
      form.hidden = true;
      proof.hidden = false;
      ticket.classList.add('done');
      proof.focus();
    } catch {
      msg.textContent = 'We couldn’t confirm your submission. Please try again in a moment.';
      msg.tabIndex = -1;
      msg.focus();
    } finally {
      clearTimeout(timeout);
      controls.forEach(el => el.disabled = false);
    }
  });

  // Skip the questions a link already answered.
  show(from ? (wantLabels[wanted] ? 2 : 1) : 0, false);
  draw();

  // A request is recorded for manual review. Never disclose membership or
  // change someone's signup based on an unverified email address.
  const help = document.querySelector('#request-help');
  help.addEventListener('submit', async event => {
    event.preventDefault();
    const button = help.querySelector('button');
    const status = help.querySelector('[role=status]');
    const reply = help.elements.email;
    if (button.disabled) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply.value.trim())) {
      reply.setAttribute('aria-invalid', 'true');
      status.textContent = 'Enter an email address like alex@example.com.';
      reply.focus();
      return;
    }
    reply.removeAttribute('aria-invalid');
    const data = Object.fromEntries(new FormData(help));
    button.disabled = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    status.textContent = 'Sending…';
    try {
      const response = await fetch(help.action, {method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify(data), signal:controller.signal});
      if (!response.ok || (await response.json()).saved !== true) throw Error();
      help.reset();
      status.textContent = 'Request received for manual review. No waitlist entry has been changed.';
    } catch {
      status.textContent = 'We couldn’t confirm your request. Please try again.';
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
      status.focus();
    }
  });
})();
