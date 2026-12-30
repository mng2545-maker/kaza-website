// Match the portal and the near wall on the first frame, then move both
// about the same vanishing point. No fixed breakpoints or saved coordinates.
addEventListener('pagereveal', event => {
  const transition = event.viewTransition;
  if (!transition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  transition.ready.then(() => {
    const group = name => getComputedStyle(root, '::view-transition-group('+name+')');
    const windowBox = ['roof-view','court-view','table-view'].map(group)
      .find(group => group.transform && group.transform !== 'none');
    if (!windowBox) return;
    const matrix = new DOMMatrix(windowBox.transform);
    const w = parseFloat(windowBox.width);
    const h = parseFloat(windowBox.height);
    if (!w || !h) return;
    const x = matrix.e + w * .5;
    const y = matrix.f + h * .5;
    const k = Math.max(1.12 * innerWidth / w, 1.46 * innerHeight / h);
    root.style.setProperty('--sight', x+'px '+y+'px');
    root.style.setProperty('--through', `translate(${innerWidth / 2 - x}px,${innerHeight / 2 - y}px) scale(${k})`);
    root.classList.add('through');
  }, () => {});
  transition.finished.finally(() => {
    root.classList.remove('through');
    root.style.removeProperty('--sight');
    root.style.removeProperty('--through');
  });
});
