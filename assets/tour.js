// Keep all sample decisions local to this visit.
document.querySelectorAll('.studio .scr').forEach(screen => {
  const button = screen.querySelector('.try-it');
  const replies = [...screen.querySelectorAll('[data-reply]')];
  const initial = button.textContent;
  const original = replies.map(reply => reply.textContent);
  const sync = () => { screen.inert = !screen.classList.contains('on'); };
  sync();
  new MutationObserver(sync).observe(screen, { attributes:true, attributeFilter:['class'] });
  button.addEventListener('click', () => {
    const attr = replies.length ? 'aria-pressed' : 'aria-expanded';
    const active = button.getAttribute(attr) !== 'true';
    button.setAttribute(attr, String(active));
    button.textContent = active ? button.dataset.alt : initial;
    replies.forEach((reply, i) => {
      reply.textContent = active ? reply.dataset.reply : original[i];
    });
    if (!replies.length) {
      screen.querySelector('.cmp').hidden = active;
      screen.querySelector('#draft').hidden = !active;
    }
  });
});
