// Both entry points use the same interactive phone and scene backgrounds.
document.querySelector('.studio').innerHTML = `
<h2 class="sr-only">Interactive demo with fictional profiles and events</h2>
<div class="set" aria-hidden="true">
<img src="assets/station.webp" alt="" class="now">
<img src="assets/arch-roof.webp" alt="">
</div>
<svg class="cheers" aria-hidden="true" viewBox="0 0 110 94"><path d="M9 49Q16 20 19 8M29 59Q55 23 72 13M42 81Q77 68 101 68" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" pathLength="1"/></svg>
<div class="phone" role="group" aria-label="Interactive demo with fictional people and plans">
<div class="status-bar" aria-hidden="true">5:40<svg width="47" height="12" viewBox="0 0 47 12" fill="currentColor"><path d="M0 11V8h2v3zm4 0V6h2v5zm4 0V4h2v7zm4 0V1h2v10zM17 4q6 -6 12 0l-6 7zM32 2h13v8H32zm14 2h1v4h-1z"/></svg></div>
<div class="scr on matching"></div>
<div class="scr plan-map" inert></div>
</div>
<small>Demo only · Fictional profiles and events</small>
`;
