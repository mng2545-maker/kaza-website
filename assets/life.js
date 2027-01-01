// Play the video when someone arrives through "See how Kaza works in your life".
// It starts muted (there is no sound) and stays still for people who reduce motion.
const video = document.querySelector('#life video');
function playIfAsked() {
  if (location.hash !== '#life' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Drop the cover picture so it doesn't flash up before the first frame.
  const cover = video.poster;
  if (video.paused && !video.currentTime) video.removeAttribute('poster');
  video.play().catch(() => { video.poster = cover; });
}
playIfAsked();
addEventListener('hashchange', playIfAsked);
