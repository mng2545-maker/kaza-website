(() => {
  const lights = document.querySelector('.lights');
  lights?.addEventListener('click', () => {
    const evening = lights.closest('.city-scene').classList.toggle('dusk');
    lights.setAttribute('aria-pressed', evening);
  });

  // Use the same selection as the ticket carousel, without moving focus.
  const next = document.querySelector('.gallery .page-turn button:last-child');
  document.querySelector('.next-event')?.addEventListener('click', () => next.click());
})();
