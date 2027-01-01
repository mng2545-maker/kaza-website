// Both entry points use the same interactive phone and scene backgrounds.
document.querySelector('.studio').innerHTML = `
<h2 class="sr-only">Interactive demo with fictional profiles and events</h2>
<div class="set" aria-hidden="true">
<img src="assets/station.webp" alt="" class="now">
<img src="assets/arch-friends.webp" alt="">
</div>
<svg class="cheers" aria-hidden="true" viewBox="0 0 110 94"><path d="M9 49Q16 20 19 8M29 59Q55 23 72 13M42 81Q77 68 101 68" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" pathLength="1"/></svg>
<div class="phone" role="group" aria-label="Interactive demo with fictional people and plans">
<div class="status-bar" aria-hidden="true">5:40<svg width="47" height="12" viewBox="0 0 47 12" fill="currentColor"><path d="M0 11V8h2v3zm4 0V6h2v5zm4 0V4h2v7zm4 0V1h2v10zM17 4q6 -6 12 0l-6 7zM32 2h13v8H32zm14 2h1v4h-1z"/></svg></div>
<div class="scr on matching"></div>
<div class="scr plan-map" inert></div>
</div>
<small>Demo only · Fictional profiles and events</small>
`;

// Expand the same interactive screen. Keep the current chat, scroll and map.
(() => {
  const studio=document.querySelector('.studio');
  const phone=studio.querySelector('.phone');
  const modes=[...document.querySelectorAll('.modes button')];
  const launch=document.createElement('button');
  launch.type='button';
  launch.className='open-demo';
  launch.setAttribute('aria-haspopup','dialog');
  launch.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/></svg>Expand demo';
  studio.insertBefore(launch,studio.querySelector('small'));
  const viewer=document.createElement('dialog');
  viewer.className='demo-view';
  viewer.setAttribute('aria-label','Kaza demo with fictional profiles and plans');
  viewer.innerHTML='<div class="demo-bar"><button type="button">Roommates</button><button type="button">Events</button><button autofocus type="button" aria-label="Close demo">×</button></div><small>Demo only · Nothing gets sent</small>';
  studio.append(viewer);
  const controls=[...viewer.querySelectorAll('.demo-bar button')];
  const sync=()=>modes.forEach((mode,i)=>controls[i].setAttribute('aria-pressed',mode.getAttribute('aria-pressed')));
  modes.forEach((mode,i)=>{
    controls[i].onclick=()=>mode.click();
    mode.addEventListener('click',()=>queueMicrotask(sync));
  });
  controls[2].onclick=()=>viewer.close();
  const spacer=document.createElement('div');
  spacer.className='demo-space';
  function move(parent,before){
    const scrollers=[...phone.querySelectorAll('.rm-scroll,.guest-sheet,.ev-explore,.ev-scroll')];
    const tops=scrollers.map(el=>el.scrollTop);
    parent.insertBefore(phone,before);
    scrollers.forEach((el,i)=>el.scrollTop=tops[i]);
  }
  launch.onclick=()=>{
    spacer.style.height=phone.offsetHeight+'px';
    studio.insertBefore(spacer,phone);
    sync();
    viewer.showModal();
    move(viewer,viewer.querySelector('small'));
  };
  viewer.addEventListener('close',()=>{
    phone.classList.add('demo-returned');
    move(studio,spacer);
    spacer.remove();
    launch.focus({preventScroll:true});
  });
  viewer.addEventListener('click',event=>{
    if(event.target!==viewer)return;
    const b=viewer.getBoundingClientRect();
    if(event.clientX<b.left||event.clientY<b.top||event.clientX>b.right||event.clientY>b.bottom)viewer.close();
  });
})();
