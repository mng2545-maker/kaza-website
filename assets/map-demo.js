import {plans, attending, respondToPlan} from './plans.js?v=29';

const guests = {
  1:['Ben','Tennis after work. Always happy to lend a racket.'],
  2:['Maya','Summer intern. Looking for a good deep dish and a Sunday running buddy.'],
  4:['Kai','My first summer in Chicago. I have a record collection and no record player.'],
  6:['Zoe','Learning to play tennis. I’ll bring tiramisu if you bring coffee.']
};
const map = document.querySelector('.plan-map');
map.innerHTML = `
  <div class="lakeshore">
    <svg viewBox="0 0 310 330" aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id="grid" width="29" height="32" patternUnits="userSpaceOnUse">
          <path d="M0 16H29M14 0V32M0 0H29V32" stroke="white" stroke-width="2" fill="none"/>
        </pattern>
      </defs>
      <path d="M0 0h310v330H0z" fill="#e2e8ee"/>
      <path d="M0 0h310v330H0z" fill="url(#grid)"/>
      <path fill="#bbd8cb" d="M194 0h48l10 140-28-8-14-83h-16zM14 146h43v29H14zm239 130h28l7 54h-35z"/>
      <path d="M0 45l224 216M44 0l95 101v229M0 275h290M29 0v330M0 128h237M0 211h283" stroke="white" stroke-width="5" fill="none"/>
      <path d="M74-8l26 84q16 41 56 68l35 53q15 14 14 31l14 11-9 48-58 45M216 241l45-9" fill="none" stroke="#9fc4ea" stroke-width="7"/>
      <path d="M222 0l-1 56 20 38-6 30 14 26 4 42 16 14-7 12 23 6-17 5 17 70-7 31h32V0z" fill="#92bdec" stroke="#fff" stroke-width="4"/>
      <g font-size="10" fill="#4d6282" font-weight="600" text-anchor="middle">
        <text x="88" y="91">BUCKTOWN</text><text x="73" y="229">WEST TOWN</text>
        <text x="242" y="269">LOOP</text><text x="228" y="155">OLD TOWN</text>
        <text transform="translate(285 105) rotate(77)" fill="#244b7b">Lake Michigan</text>
      </g>
    </svg>
    <strong>Chicago · Friday</strong>
    ${plans.map((p,i)=>`<button class="plan-pin" style="left:${p.x}%;top:${p.y}%" data-plan="${i}" aria-label="${p.title}, ${p.place}">${p.pin}</button>`).join('')}
  </div>
  <div class="guest-sheet" aria-live="polite"></div>`;
const sheet=map.querySelector('.guest-sheet');
let chosen=0;
function render(){
  const p=plans[chosen];
  map.querySelectorAll('[data-plan]').forEach((el,i)=>el.setAttribute('aria-pressed',i===chosen));
  sheet.innerHTML=`<small>${p.host} · ${p.place} · ${p.time}</small>
    <h3>${p.title}</h3><p>${p.note}</p>
    <div class="guest-list"><b>Who’s going</b>
      ${p.guests.map(id=>`<button data-guest="${id}" aria-label="Meet ${guests[id][0]}"><img src="assets/p${id}.webp" alt=""></button>`).join('')}
    </div>
    <button class="rsvp" data-rsvp aria-pressed="${attending(p.id)}">${attending(p.id)?'Going · Cancel RSVP':'Save my spot'}</button>`;
  sheet.scrollTop=0;
}
map.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button) return;
  const {plan,guest,back,rsvp}=button.dataset;
  if(plan!==undefined){chosen=Number(plan);render();}
  if(guest){
    const [name,bio]=guests[guest];
    sheet.innerHTML=`<img class="guest-face" src="assets/p${guest}.webp" alt=""><h3>${name}</h3><p>${bio}</p>
    <button class="rsvp" data-back="${guest}">Back to ${plans[chosen].pin.toLowerCase()}</button>`;
    sheet.querySelector('button').focus({preventScroll:true});
  }
  if(back){render();sheet.querySelector('[data-guest="'+back+'"]').focus({preventScroll:true});}
  if(rsvp!==undefined){
    const id=plans[chosen].id;
    respondToPlan(id,!attending(id));
    sheet.querySelector('[data-rsvp]').focus({preventScroll:true});
  }
});
document.addEventListener('kaza:rsvp',e=>{if(plans[chosen].id===e.detail)render();});
render();
