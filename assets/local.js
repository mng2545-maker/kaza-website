(() => {
  const lights = document.querySelector('.lights');
  const city = document.querySelector('.city-scene');
  const section=document.querySelector('.local-stops');
  const panel=section.querySelector('.local-stop');
  const buttons=[...section.querySelectorAll('button')];
  // Each neighborhood pairs a day out with one of the Friday sample plans.
  const daytime=[
    ['Lunch by the lake','Meet at the North Avenue Beach House. One of you brings a blanket, the other brings snacks.','arch-friends','Noon','picnic'],
    ['A paperback swap','Pick out a book for each other. Meet outside Myopic Books and find a spot to read in the park.','station','2 pm','books'],
    ['Breakfast on Fulton','Meet at the Morgan stop and walk over for breakfast. Save the catch-up for the walk back.','street','9 am','market']
  ];
  const evening=[
    ['Very casual tennis','Ben needs a fourth in Lincoln Park. He’s bringing a spare racket if you’re coming straight from work.','arch-tennis','5 pm','tennis'],
    ['Dinner for six','Zoe asked for the table by the window. She’ll meet you outside if you’re coming on your own.','dinner','7 pm','dinner'],
    ['Sunset on the roof','Maya is bringing the pizza. Everyone else gets a song on the playlist.','roof','6 pm','roof']
  ];
  let night=false, current=0;
  function visit(index){
    current=(index+buttons.length)%buttons.length;
    const [title,text,image,time,link]=(night?evening:daytime)[current];
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===current));
    section.querySelector('.local-title span').textContent=night?'Friday in Chicago':'Saturday in Chicago';
    panel.querySelector('img').src='assets/'+image+'.webp';
    panel.querySelector('figcaption').textContent=time;
    panel.querySelector('h3').textContent=title;
    panel.querySelector('p').textContent=text;
    panel.querySelector('a').href=night?'app.html?event='+link+'#city':'events.html?stop='+link+'#city-guide';
    panel.querySelector('a').textContent=night?'Meet the group':'See the Saturday guide';
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      panel.animate([{opacity:.45,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
    }
  }
  buttons.forEach((button,i)=>{
    button.onclick=()=>visit(i);
    button.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      visit(i+(e.key==='ArrowRight'?1:-1));
      buttons[current].focus();
    };
  });
  lights.addEventListener('click', () => {
    night=city.classList.toggle('dusk');
    lights.setAttribute('aria-pressed', night);
    section.classList.toggle('after-hours',night);
    visit(current);
  });
})();
