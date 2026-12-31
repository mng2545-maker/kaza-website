// A single selected chapter drives both sides of each spread.
(() => {
  const all = selector => [...document.querySelectorAll(selector)];
  const one = selector => document.querySelector(selector);
  const select = (buttons, index) => buttons.forEach((button, i) =>
    button.setAttribute('aria-pressed', i === index));
  const display = (panels, index) => panels.forEach((panel, i) => panel.hidden = i !== index);
  function photographs(images, index, active = 'now') {
    images.forEach((image, i) => {
      image.classList.toggle(active, index === i);
      if (!image.closest('.set')) image.setAttribute('aria-hidden', index !== i);
    });
  }
  function arrows(selector, cycle) {
    all(selector + ' button').forEach((button, i) => button.onclick = () => cycle(i ? 1 : -1));
  }
  // Keep native vertical scrolling. A horizontal gesture changes one scene.
  function browse(surface, controls, next) {
    const area = one(surface);
    let origin;
    area.addEventListener('touchstart', event => {
      origin = event.touches.length === 1 && !event.target.closest('.matching,.plan-map') ? event.touches[0] : null;
    }, {passive:true});
    area.addEventListener('touchend', event => {
      if (!origin) return;
      const dx = event.changedTouches[0].clientX - origin.clientX;
      const dy = event.changedTouches[0].clientY - origin.clientY;
      origin = null;
      if (Math.abs(dx) > Math.max(55, Math.abs(dy)*1.5)) next(dx < 0 ? 1 : -1);
    }, {passive:true});
    controls.forEach((control,i) => control.addEventListener('keydown',event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const offset = event.key === 'ArrowRight' ? 1 : -1;
      const selected = (i + offset + controls.length) % controls.length;
      controls[selected].focus({preventScroll:true});
      controls[selected].click();
    }));
  }
  const modes = all('.modes button');
  if (modes.length) {
    let current = 0;
    function present(index) {
      current = (index + modes.length) % modes.length;
      select(modes,current);
      display(all('.feature'),current);
      photographs(all('.set img'),current);
      photographs(all('.scr'),current,'on');
      all('.scr').forEach((panel,i) => panel.inert = current !== i);
      one('.page-turn span').textContent = (current+1)+' / '+modes.length;
    }
    function fromHash(){
      const hash = location.hash === '#invites' ? '#city' : location.hash;
      const index = modes.findIndex(mode => '#'+mode.id === hash);
      if(index >= 0 || !location.hash) present(Math.max(0,index));
    }
    function choose(index) {
      present(index);
      history.replaceState(null,'','#'+modes[current].id);
    }
    modes.forEach((mode,i) => mode.onclick = () => choose(i));
    one('#profile')?.addEventListener('click', event => {
      const link = event.target.closest('a[href="#roommates"],a[href="#city"]');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      choose(modes.indexOf(one(link.hash)));
      modes[current].focus({preventScroll:true});
      one('.studio .phone').scrollIntoView({block:'center'});
    });
    arrows('.walkthrough .page-turn',delta => choose(current + delta));
    browse('.studio',modes, delta => choose(current + delta));
    present(0);
    fromHash();
    addEventListener('hashchange',fromHash);
  }
  const form = one('#f');
  if(form) {
    const host = one('#who-partner');
    const note = one('#note');
    const size=Number(new URLSearchParams(location.search).get('seats'));
    const group=defaultSize=>Number.isInteger(size) && size>=2 && size<=12 ? size : defaultSize;
    const prompts = [
      'I’d like to host a beginner Pilates class for '+group(8)+' people and serve tea after.',
      'I’d like to lead an easy mile in Lincoln Park for '+group(8)+' people, then stop for coffee.',
      'I’d like to host a rooftop pizza dinner for '+group(6)+' people at sunset.'
    ];
    function routeForm(){
      const match = location.hash.match(/^#partner(?:-([123]))?$/);
      if (!match && location.hash && location.hash !== '#user') return;
      const choice = match ? host : one('#who-user');
      choice.checked = true;
      choice.dispatchEvent(new Event('change'));
      if (!note.value || prompts.includes(note.value)) {
        note.value = match?.[1] ? prompts[Number(match[1])-1] : '';
      }
      one('#proof').hidden = true;
      form.hidden = false;
      update();
    }
    addEventListener('hashchange',routeForm);
    routeForm();
    function update(){
      one('#send').textContent = host.checked ? 'Send proposal' : 'Join the waitlist';
    }
    update();
    form.addEventListener('change',update);
  }
})();

// Only the illustrated next-page link opens its own arch. Other navigation
// keeps the smaller Kaza mark, including Back and Forward traversals.
(() => {
  const link = document.querySelector('a.threshold');
  if (!link || !('onpageswap' in window)) return;
  const root = document.documentElement;
  const reset = () => root.classList.remove('opening');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    root.classList.add('opening');
  });
  addEventListener('pageswap', event => {
    if (!event.viewTransition || event.activation?.entry.url !== link.href) reset();
    else event.viewTransition.finished.then(reset,reset);
  });
  addEventListener('pageshow', reset);
})();
