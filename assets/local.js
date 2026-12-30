(() => {
  const lights = document.querySelector('.lights');
  lights?.addEventListener('click', () => {
    const evening = lights.closest('.city-scene').classList.toggle('dusk');
    lights.setAttribute('aria-pressed', evening);
  });
})();
