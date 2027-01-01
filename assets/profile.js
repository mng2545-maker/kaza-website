import {activities, avatar, escape, questions, suggestEvent, picture, applyProfile, profile} from './demo-answers.js?v=43';
import {firstRoommate} from './matching.js?v=43';
import {selectPlan} from './plans.js?v=40';

const section=document.querySelector('#profile');
const viewer=document.querySelector('.demo-view');
const arrow='<svg class="pw-arrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const check='<svg class="pw-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 13 5 5L20 6"/></svg>';
const bear='<img src="assets/profile-bear.svg" alt="" class="pw-face">';
const action=(id,text,style='')=>`<button type="button" class="${style}" data-action="${id}">${text}</button>`;
const blank=()=>({roommates:true,name:'',avatar:'bear',intro:'',job:'',school:'',question:''});
const choices={
  free:['When can you get there on Friday?','5 pm','6 pm','7 pm'],
  work:['Where do you work most days?','Office','Hybrid','Remote'],
  bedtime:['When do you call it a night?','10 pm','Midnight','1 am'],
  dishes:['When do you wash up after dinner?','Right away','Same night','Next day'],
  guests:['How often do friends come over?','Rarely','Weekends','Most days'],
  budget:['What’s your share of the monthly rent?','$900','$1,000','$1,100','$1,200','$1,300'],
  move:['When do you want to move in?','June','July','August','Flexible'],
  visitor:['A friend has stayed over five nights.','Talk privately','Set a limit','Fine with me'],
  sink:['Their dishes have been in the sink for days.','Ask directly','Wash them','Wait'],
  noise:['It’s midnight. You’re up early. Your roommate has friends over.','Ask for quiet','Join in','Earplugs']
};
const labels={move:'Move in',budget:'Monthly rent',work:'Work',bedtime:'Bedtime',dishes:'Dishes',guests:'Visitors',visitor:'Overnight guests',sink:'Full sink',noise:'Late nights'};
const homeKeys=Object.keys(labels);
const startButton=document.createElement('button');
startButton.type='button';
startButton.className='pw-launch';
startButton.setAttribute('aria-label','Open your demo profile');
startButton.setAttribute('aria-haspopup','dialog');
viewer.querySelector('.demo-bar').lastElementChild.before(startButton);
section.innerHTML=`
  <div class="pw-intro">
    <h2><span>Next stop,</span> Chicago.</h2>
    <p>Imagine you’re moving here this summer. Find someone to split the rent with or make plans for your first Friday.</p>
    <div class="pw-prints" aria-hidden="true">
      <figure><img src="assets/station.webp" alt=""><figcaption>Hi!</figcaption></figure>
      <figure><img src="assets/dinner.webp" alt=""><figcaption>Friday, 7 pm</figcaption></figure>
      <img class="pw-key" alt="" src="assets/keyring.svg">
    </div>
  </div>
  <div class="pw-card"></div>
  <dialog class="pw-dialog" aria-labelledby="pw-title">
    <form autocomplete="off">
      <div class="pw-head">
        ${action('back',arrow+'<span class="sr-only">Back</span>','pw-back')}
        <span id="pw-page"></span>
        ${action('close','<span aria-hidden="true">×</span><span class="sr-only">Close setup</span>','pw-close')}
        <div class="pw-track" aria-hidden="true"><i></i></div>
      </div>
      <div class="pw-scroll"></div>
      <div class="pw-foot"></div>
    </form>
  </dialog>`;
const card=section.querySelector('.pw-card');
const dialog=section.querySelector('dialog');
const form=dialog.querySelector('form');
const body=form.querySelector('.pw-scroll');
const foot=form.querySelector('.pw-foot');
const setup=document.querySelector('.setup-link');
let answers=blank(), saved=null, chat=false, step=0, pages=[], mode='setup', view='friend', paused=false;
function intent(){
  return `<fieldset><legend>What are you looking for?</legend>
    <div class="pw-intent">${['A roommate and events','Events only'].map((text,i)=>`<label>
      <input type="radio" name="intent" value="${i}" ${answers.roommates===!i?'checked':''}>
      <span>${i?'<svg viewBox="0 0 32 32"><path d="M4 7h24v6a3 3 0 0 0 0 6v6H4v-6a3 3 0 1 0 0-6zM20 8v2m0 5v2m0 5v2"/></svg>':'<svg viewBox="0 0 32 32"><path d="M17 15a7 7 0 1 1 2 2L9 27H4v-5l4-4h3v-3h6z"/><circle cx="23" cy="9" r="1.7"/></svg>'}${text}<i>${check}</i></span>
    </label>`).join('')}</div></fieldset>`;
}
function welcome(inDialog=false){
  return `${inDialog?'<h3 id="pw-title" tabindex="-1">Set up your profile</h3>':'<div class="pw-brand"><img src="assets/icon.svg" alt="">Kaza<span>Profile demo</span></div>'}
    ${intent()}
    <p class="pw-privacy">Use a made-up name. This stays on this page and clears when you reload.</p>
    ${action('tap','Quick setup '+arrow,'pw-main')}
    ${action('chat',bear+'Chat through setup','pw-chat')}`;
}
function showCard(){
  startButton.innerHTML=profile?avatar(profile):bear;
  setup.firstChild.textContent=profile?'View your demo profile ':paused?'Finish your demo profile ':'Set up your demo profile ';
  card.innerHTML=paused?`<div class="pw-brand">${avatar(answers)}Profile demo</div><h3>Pick up where you left off.</h3>
      <p>${escape(pages[step].title)}</p>${action('resume','Continue setup '+arrow,'pw-main')}
      ${action('discard',saved?'Discard edits':'Start over','pw-text')}`:
    saved?`<div class="pw-brand">${avatar(saved)}${escape(saved.name)}<span>Demo profile</span></div>
      ${destinations()}${action('profile','View or edit profile','pw-text')}`:welcome();
}
function input(key,title,placeholder,max=40,required=false){
  return `<label class="pw-input">${title}<input type="text" name="${key}" maxlength="${max}" value="${escape(answers[key])}"
    placeholder="${placeholder}" ${required?'required pattern=".*\\S.*"':''}></label>`;
}
function identity(){
  return `<p>Pick a picture and use a made-up first name.</p>
    <fieldset><legend class="sr-only">Choose a demo avatar</legend><div class="pw-avatars">${['bear','photo','letter'].map((type,i)=>`<label>
      <input type="radio" name="avatar" value="${type}" aria-label="${['Kaza bear','Sample portrait','My initial'][i]}" ${answers.avatar===type?'checked':''}>
      <span>${avatar({...answers,avatar:type})}</span></label>`).join('')}</div></fieldset>
    ${input('name','First name','Alex',24,true)}
    ${action('sample',answers.sample?'Remove sample':'Use a sample LinkedIn profile','pw-text')}
    <p class="pw-fine">Sample name and photo only. No LinkedIn connection.</p>
    <details class="pw-private" ${answers.job||answers.school?'open':''}><summary>Job and school (optional)</summary>
      <p>Only visible to you. Neither affects your suggestions.</p>
      ${input('job','Job','Illustrator')}${input('school','School','WashU')}</details>`;
}
function options(key){
  const [question,...items]=choices[key];
  return `<fieldset><legend>${question}</legend><div class="pw-options">
    ${items.map(value=>`<label><input type="radio" name="${key}" value="${value}" required ${answers[key]===value?'checked':''}><span>${value}</span></label>`).join('')}
  </div></fieldset>`;
}
function interests(){
  const greeting=chat?`<div class="pw-bubble">${bear}<p>Hey ${escape(answers.name)}! If I saved you a spot on Friday, what would you want to do?</p></div>`:'';
  return `${greeting}<fieldset><legend ${chat?'class="sr-only"':''}>What sounds fun?</legend><div class="pw-activities">
    ${activities.map(([id,label,image])=>`<label>
      <input type="radio" name="activity" value="${id}" required ${answers.activity===id?'checked':''}>
      <span><img src="assets/${image}.webp" alt="">${label}<i>${check}</i></span>
    </label>`).join('')}</div></fieldset>
    ${options('free')}
    <p class="pw-hint" role="status">${suggestion()}</p>
    ${input('intro','A line to say hello (optional)','First week in town!',70)}`;
}
function suggestion(){
  if(!answers.free || !answers.activity)return 'We’ll use both answers to suggest a plan.';
  const {plan,reason}=suggestEvent(answers);
  return plan.title+' · '+plan.time+'. '+reason;
}
function question(){
  return `<label class="pw-input">Ask a match (optional)<select name="question">
    <option value="">No extra question</option>${Object.entries(questions).map(([key,label])=>`<option value="${key}" ${key===answers.question?'selected':''}>${label}</option>`).join('')}</select></label>`;
}
function dialogue(key){
  const [prompt,...items]=choices[key];
  const previous=pages[step-1]?.key;
  return `<div class="pw-thread">
      ${previous?`<div class="pw-recent">${choices[previous][0]}</div><p class="pw-self">${escape(answers[previous])}</p>`:''}
      <div class="pw-bubble">${bear}<p>${prompt}</p></div></div>
    <div class="pw-replies">${items.map((label,i)=>action('answer-'+i,label+arrow)).join('')}</div>
    ${input(key,'Or type a short reply',items[0],26,true)}`;
}
function movingNote(){
  const when=answers.move;
  return !when || when==='Flexible'?'Chicago, IL':'Chicago in '+when;
}
function makePages(){
  pages=[{title:'What should we call you?',content:identity},
    {title:'Your first Friday',content:interests}];
  if(answers.roommates){
    if(chat){
      for(const key of homeKeys)pages.push({title:'Chat with Kaza',key,content:()=>dialogue(key)});
      pages.push({title:'Anything to ask first?',content:()=>'<p>When you both say yes, you’ll see their answer in the chat.</p>'+question()});
    }else{
      const group=(title,art,...keys)=>({title,content:()=>art+keys.map(options).join('')});
      const move=`<div class="pw-move" aria-hidden="true"><img src="assets/keyring.svg" alt=""><span>${escape(movingNote())}</span></div>`;
      const coffee='<div class="pw-scene" aria-hidden="true"><img src="assets/coffee.svg" alt=""></div>';
      const guests='<div class="pw-scene" aria-hidden="true"><img src="assets/arch-friends.webp" alt=""></div>';
      pages.push(group('Moving day',move,'move','budget'),
        group('On a workday',coffee,'work','bedtime','dishes'),
        group('Having people over',guests,'guests','visitor'),
        {title:'Sharing a place',content:()=>options('sink')+options('noise')+question()});
    }
  }
  pages.push({title:'Look good?',content:review});
}
function rows(items){
  return `<dl>${items.map(([label,value])=>`<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`;
}
function review(){
  const activity=activities.find(([id])=>id===answers.activity)[1];
  const personal=[['Job',answers.job],['School',answers.school]].filter(([,value])=>value);
  return `<div class="pw-id">${avatar(answers)}<div><b>${escape(answers.name)}</b><p>Chicago · ${answers.roommates?'Roommates and events':'Events only'}</p></div></div>
    ${mode==='view' && answers.roommates?`<div class="pw-views" role="group" aria-label="Profile view">
      <button type="button" data-action="friend" aria-pressed="${view==='friend'}">Guest view</button>
      <button type="button" data-action="roommate" aria-pressed="${view==='roommate'}">Roommate view</button></div>`:''}
    ${mode!=='view'||view==='friend'?`<h4>For other guests</h4>${rows([['Up for',activity],['Free Friday',answers.free],...(answers.intro?[['Hello',answers.intro]]:[])])}`:''}
    ${answers.roommates && (mode!=='view'||view==='roommate')?`<h4>For roommates only</h4>${rows(homeKeys.map(key=>[labels[key],answers[key]]))}
      ${answers.question?`<p>After matching · ${questions[answers.question]}</p>`:''}`:''}
    ${mode!=='view' && personal.length?'<h4>Only you</h4>'+rows(personal):''}`;
}
function destinations(){
  const match=firstRoommate();
  const {plan,reason}=profile.event;
  const link=(id,image,title,detail)=>action(id,`<img src="assets/${image}.webp" alt=""><span><b>${title}</b><small>${detail}</small></span>${arrow}`,'pw-next');
  return `<div class="pw-nexts">${match?link('roommates',match.image,match.started?'Back to roommates':'Meet '+match.name,match.started?'Pick up where you left off.':match.note):''}
    ${link('city',picture(plan),plan.title,'Friday · '+plan.time+' · '+plan.place)}</div>
    <p class="pw-fine">${reason}</p>`;
}
function startInDemo(){
  mode='welcome';
  form.querySelector('.pw-back').hidden=true;
  form.querySelector('#pw-page').textContent='Profile demo';
  form.querySelector('.pw-track i').style.transform='scaleX(0)';
  body.innerHTML=`<div class="pw-page">${welcome(true)}</div>`;
  foot.replaceChildren();
  body.scrollTop=0;
  if(!dialog.open)dialog.showModal();
  body.querySelector('h3').focus({preventScroll:true});
}
function render(back=false){
  const ready=mode==='ready',editing=mode==='setup',reviewing=step===pages.length-1;
  const title=ready?'Welcome, '+escape(answers.name)+'.':editing?escape(pages[step].title):'Your demo profile';
  form.querySelector('.pw-back').hidden=!editing;
  form.querySelector('#pw-page').textContent=editing?`Profile demo · ${step+1} of ${pages.length}`:'Kaza · Chicago';
  form.querySelector('.pw-track i').style.transform='scaleX('+(editing?(step+1)/pages.length:1)+')';
  body.innerHTML=`<div class="pw-page ${back?'pw-reverse':''}"><h3 id="pw-title" tabindex="-1">${title}</h3>
    ${ready?`<div class="pw-arrived" aria-hidden="true">${avatar(profile)}</div><p>Your demo profile is ready. Here’s where you could start.</p>${destinations()}${action('profile','View my profile','pw-text')}`:
    editing?pages[step].content():review()+action('mode',answers.roommates?'Switch to events only':'Set up roommates','pw-text')+action('reset','Start over','pw-text')}
    </div>`;
  foot.innerHTML=editing?`<button type="submit" class="pw-main">${reviewing?'Use my demo profile':step===pages.length-2?'Review profile':'Continue'} ${arrow}</button>
    ${reviewing?'<small>Demo only. This won’t create an account or join the waitlist.</small>':''}`:
    ready?action('close','Done','pw-main'):action('edit','Edit my answers','pw-main');
  body.scrollTop=0;
  if(!dialog.open)dialog.showModal();
  body.querySelector('h3').focus({preventScroll:true});
}
function openSetup(asChat){
  chat=asChat;
  paused=false;
  mode='setup';
  step=0;
  makePages();
  render();
}
function openProfile(){
  if(paused){paused=false;render();return;}
  if(saved){answers={...saved};view='friend';mode='view';render();return;}
  if(viewer.open)return startInDemo();
  section.scrollIntoView({block:'start'});
  card.querySelector('input:checked')?.focus({preventScroll:true});
}
function finish(){
  saved={...answers};
  applyProfile(saved);
  mode='ready';
  paused=false;
  showCard();
  render();
}
function close(){
  if(mode==='setup')paused=true;
  dialog.close();
  showCard();
  if(!viewer.open)card.querySelector('button')?.focus({preventScroll:true});
}
function openDemo(id){
  if(dialog.open)dialog.close();
  document.getElementById(id).click();
  if(id==='city'){
    selectPlan(profile.event.plan.id);
    document.dispatchEvent(new Event('kaza:open-map'));
  }
  if(!viewer.open)document.querySelector('.open-demo').click();
  viewer.querySelector('.demo-bar [aria-pressed=true]').focus({preventScroll:true});
}
function enableHome(){
  if(!saved)return openProfile();
  answers={...saved,roommates:true};
  mode='setup';
  paused=false;
  makePages();
  step=2;
  render();
}
function next(){
  if(step===pages.length-1)return finish();
  step++;
  render();
}

section.addEventListener('input',e=>{
  const field=e.target;
  if(!field.name)return;
  if(field.name==='intent'){answers.roommates=field.value==='0';return;}
  answers[field.name]=field.value.trim();
  if(field.name==='move' && form.querySelector('.pw-move span'))form.querySelector('.pw-move span').textContent=movingNote();
  if(field.name==='name')form.querySelector('.pw-letter').textContent=Array.from(answers.name)[0]?.toUpperCase() || 'K';
  if(field.name==='activity'||field.name==='free')form.querySelector('.pw-hint').textContent=suggestion();
});
form.addEventListener('submit',e=>{
  e.preventDefault();
  if(mode==='setup')next();
});
dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
section.addEventListener('click',e=>{
  const button=e.target.closest('[data-action]');
  if(!button)return;
  const id=button.dataset.action;
  if(id==='tap'||id==='chat')return openSetup(id==='chat');
  if(id==='close')return close();
  if(id==='resume'||id==='profile')return openProfile();
  if(id==='back'){
    if(step===0){
      if(viewer.open && !saved)return startInDemo();
      paused=false;
      dialog.close();
      if(saved)answers={...saved};
      showCard();
      return;
    }
    step--;render(true);
  }else if(id==='sample'){
    if(!answers.sample)answers.beforeSample={name:answers.name,avatar:answers.avatar};
    Object.assign(answers,answers.sample?answers.beforeSample:{name:'Alex',avatar:'photo'});
    answers.sample=!answers.sample;
    render();
  }else if(id.startsWith('answer-')){
    const key=pages[step].key;
    answers[key]=choices[key][Number(id.split('-')[1])+1];
    next();
  }else if(id==='roommates'||id==='city')openDemo(id);
  else if(id==='edit')openSetup(chat);
  else if(id==='friend'||id==='roommate'){
    view=id;render();form.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }else if(id==='mode'){
    if(!answers.roommates)return enableHome();
    answers.roommates=false;finish();
  }else if(id==='discard'||id==='reset'){
    if(id==='reset'){saved=null;applyProfile(null);}
    answers=saved?{...saved}:blank();
    paused=false;
    if(dialog.open)dialog.close();
    showCard();
    if(viewer.open && id==='reset')return startInDemo();
    if(!viewer.open)card.querySelector('input:checked,button')?.focus({preventScroll:true});
  }
});
// Keep the active field and Continue in the visible area when the phone
// keyboard covers part of the layout viewport. Leave pinch zoom to the browser.
const viewport=window.visualViewport;
function fitKeyboard(){
  if(!dialog.open || !viewport)return;
  const typing=viewport.scale===1 && innerHeight-viewport.height>100;
  if(typing){
    dialog.style.height=viewport.height+'px';
    dialog.style.top=viewport.offsetTop+'px';
    dialog.style.marginBlock='0';
    const field=document.activeElement;
    if(field?.matches('.pw-input input'))field.scrollIntoView({block:'nearest',behavior:'instant'});
  }else{
    dialog.style.removeProperty('height');
    dialog.style.removeProperty('top');
    dialog.style.removeProperty('margin-block');
  }
}
viewport?.addEventListener('resize',fitKeyboard);
dialog.addEventListener('close',()=>dialog.removeAttribute('style'));
viewer.addEventListener('close',showCard);
document.addEventListener('kaza:enable-home',enableHome);
startButton.addEventListener('click',openProfile);
showCard();
