// Play the video when someone arrives through "See how Kaza works in your life".
// It starts muted (there is no sound) and stays still for people who reduce motion.
const video = document.querySelector('#life video');
function playIfAsked() {
  if (location.hash === '#life' && !matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(() => {});
}
playIfAsked();
addEventListener('hashchange', playIfAsked);
