// Both entry points use the same interactive phone and scene backgrounds.
document.querySelector('.studio').innerHTML = `
<div class="set">
<img src="assets/street.webp" alt="" class="now" fetchpriority="high">
<img src="assets/dinner.webp" alt="">
<img src="assets/tennis.webp" alt="">
<img src="assets/arch-roommates.webp" alt="">
<img src="assets/station.webp" alt="">
</div>
<svg class="cheers" aria-hidden="true" viewBox="0 0 110 94"><path d="M9 49Q16 20 19 8M29 59Q55 23 72 13M42 81Q77 68 101 68" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" pathLength="1"/></svg>
<div class="phone" role="group" aria-label="Interactive demo with fictional people and plans">
<div class="status-bar" aria-hidden="true">5:40<svg width="47" height="12" viewBox="0 0 47 12" fill="currentColor"><path d="M0 11V8h2v3zm4 0V6h2v5zm4 0V4h2v7zm4 0V1h2v10zM17 4q6 -6 12 0l-6 7zM32 2h13v8H32zm14 2h1v4h-1z"/></svg></div>
<div class="scr on social crew"></div>
<div class="scr social chat"></div>
<div class="scr map plan-map"></div>
<div class="scr"><small>You and Maya</small><div class="big">Two rooms to fill</div>
<div class="four"><img class="ph" src="assets/p5.webp?v=12" alt=""><img class="ph" src="assets/p2.webp?v=12" alt=""><div class="ar no">+</div><div class="ar no">+</div></div>
<div class="ln"><small>Budget each</small><span>$1,000 to $1,200</span></div><div class="ln"><small>Moving in</small><span>August</span></div>
<div style="margin:22px 0 12px"><b>Asked to join</b></div>
<div class="ln" style="border:0;padding:0"><img class="ph" src="assets/p3.webp?v=12" alt="" style="width:44px;height:56px"><div style="flex:1"><b>Jordan, 24</b><br><small>Engineer</small></div></div>
<p class="vote"><small aria-live="polite" data-reply="You voted yes. Waiting for Maya.">You both have to say yes.</small></p>
<button class="try-it" aria-pressed="false" data-alt="Undo my vote">Vote yes for Jordan</button></div>
<div class="scr matching"></div>
</div>
<small>Try the phone · Everyone here is fictional</small>
`;
