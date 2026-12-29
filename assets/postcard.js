// Keep the preview disclosure in sync with direct links from Partners.
(() => {
  const form = document.querySelector('#f');
  const email = form.querySelector('#email');
  const intro = document.querySelector('.post-title p');
  const update = () => {
    intro.textContent = form.elements.who.value === 'partner'
      ? 'What’s one thing you’d love to show someone new to St. Louis?'
      : 'Kaza opens in St. Louis in 2027. Here’s a first look at the waitlist.';
  };
  form.addEventListener('change', update);
  window.addEventListener('hashchange', update);
  update();

  email.addEventListener('input', () => {
    if (email.validity.valid) {
      email.removeAttribute('aria-invalid');
      form.querySelector('#msg').textContent = '';
    }
  });
})();
