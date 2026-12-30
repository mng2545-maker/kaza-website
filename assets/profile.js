// A scripted, in-memory walkthrough. Only approved household answers reach the comparison.
const section = document.querySelector('#profile');
section.innerHTML = `
  <div class="pw-intro">
    <h2>What do <br>you do <br>for fun?</h2>
    <p>Tell people what you’d like to do together and when you’re free. A first hello gets easier when there’s already a plan.</p>
    <div class="pw-postscript" aria-hidden="true">
      <img src="assets/arch-friends.webp" alt=""><span>See you Sunday!</span>
    </div>
  </div>
  <div class="pw-sheet">
    <div class="pw-index"><span>Profile demo</span><span id="pw-page"></span></div>
    <form autocomplete="off"></form>
  </div>`;
const form = section.querySelector('form');
const topics = [
  ['hobby','What would you invite a friend to do?', ['Walk in Forest Park','Get coffee','Play tennis']],
  ['week','When are you usually free?', ['After work','Weekends','It varies']],
  ['work','What hours do you work?', ['9 to 5','Day shifts','Nights']],
  ['bedtime','When do you turn in?', ['10 pm','Midnight','1 am']],
  ['dishes','When do you wash up?', ['Right away','Same night','Next day']],
  ['guests','How often do you have people over?', ['Rarely','Weekends','Most days']],
  ['budget','What’s your monthly rent limit?', ['$900','$1,100','$1,300']],
  ['move','When would you move in?', ['June','August','Flexible']]
];
const scenarios = [
  ['visitor','Your roommate’s guest has stayed five nights in a row. What do you do?', ['Talk privately','Set a limit','Fine with me']],
  ['sink','Last time someone else left dishes for three days, what did you do?', ['Ask directly','Wash them','Wait']],
  ['noise','Friends are over at midnight. You have an early shift. What’s your move?', ['Ask for quiet','Join in','Earplugs']]
];
const questions = {
  music:'How do you feel about music in the kitchen?',
  chores:'What’s the one chore you’d happily trade?'
};
const labels = ['Plans','Free time','Work','Bedtime','Dishes','Guests','Rent limit','Move date'];
const initial = () => ({name:'Alex', job:'', school:'', question:'', roommates:false, sample:false});
let answers = initial();
let chat = false;
let step = 0;
let pages = [];
let approved = false;
let view = 'friend';

const escape = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');
const action = (id, text, style = '') => `<button type="button" data-action="${id}" class="${style}">${text}</button>`;
const input = (key, title, placeholder, max = 42, required = false) =>
  `<label class="pw-input">${escape(title)}<input type="text" name="${key}" maxlength="${max}"
    placeholder="${escape(placeholder)}" value="${escape(answers[key])}" ${required ? 'required pattern=".*\\S.*"' : ''}></label>`;
function choose([key, prompt, options]) {
  const list = answers[key] && !options.includes(answers[key]) ? [...options, answers[key]] : options;
  return `<fieldset><legend>${prompt}</legend><div class="pw-options">${list.map(option =>
    `<label><input type="radio" name="${key}" value="${escape(option)}" required ${answers[key] === option ? 'checked' : ''}>
    <span>${escape(option)}</span></label>`).join('')}</div></fieldset>`;
}
function start() {
  return `<p>Use a made-up name and answers. This preview clears when you refresh.</p>
    <label class="pw-toggle">I’m looking for a roommate<input type="checkbox" role="switch" name="roommates" ${answers.roommates ? 'checked' : ''}></label>
    <p class="pw-mode">${modeNote()}</p>
    ${action('chat','<span>Talk it through<small>Write a reply or try a sample answer.</small></span>', 'pw-route')}
    ${action('tap','<span>Quick taps<small>Choose from a few suggestions.</small></span>', 'pw-route')}`;
}
const modeNote = () => answers.roommates ? 'We’ll ask about rent and routines after your interests.' : 'Leave this off to meet people for plans only.';
function identity() {
  return `<div class="pw-person">${photo()}${input('name','First name','Alex',24,true)}</div>
    ${action('sample',answers.sample ? 'Remove LinkedIn sample' : 'Try a LinkedIn sample','pw-text')}
    <p>Sample name and photo only. This demo won’t connect to LinkedIn.</p>
    <div class="pw-pair">${input('job','Job (optional)','Illustrator')}${input('school','School (optional)','WashU')}</div>
    <p>Only you can see these two answers.</p>`;
}
function photo() {
  return answers.sample ? '<img src="assets/p2.webp" alt="Sample portrait">' :
    '<img src="assets/icon.svg" alt="Kaza placeholder">';
}
function promptChat(index) {
  const [key, question, replies] = topics[index];
  const last = topics[index-1];
  return `${last ? `<div class="pw-last">${escape(answers[last[0]])}</div>` : ''}
    <div class="pw-prompt">${question}</div>
    <div class="pw-options">${replies.map((reply,i) => action(i,reply)).join('')}</div>
    ${input(key,'Or write a short reply',replies[0],index < 2 ? 90 : 18,true)}`;
}
function privateQuestion() {
  return `<label class="pw-input">Ask a match (optional)<select name="question">
    <option value="">No extra question</option>${Object.entries(questions).map(([key, question]) =>
      `<option value="${key}" ${answers.question === key ? 'selected' : ''}>${question}</option>`).join('')}</select></label>`;
}
function buildPages() {
  pages = [['Let’s introduce you.', start],['What should we call you?', identity]];
  if (chat) {
    topics.slice(0,answers.roommates ? 8 : 2).forEach((_,i) =>
      pages.push(['Chat with Kaza', () => promptChat(i)]));
  } else {
    pages.push(['A week in St. Louis', () => topics.slice(0,2).map(choose).join('')]);
    if (answers.roommates) {
      pages.push(['Around the house', () => topics.slice(2,5).map(choose).join('')],
        ['Sharing a place', () => topics.slice(5).map(choose).join('')]);
    }
  }
  if (answers.roommates) pages.push(['What would you do?', () => scenarios.map(choose).join('') + privateQuestion()]);
  pages.push(['How does this look?', summary]);
}

function rows(items) {
  return `<dl>${items.map(([label,value]) =>
    `<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`;
}
function invitation() {
  const [target, text] = answers.hobby === 'Play tennis'
    ? ['city','Join Ben for doubles']
    : answers.hobby === 'Get coffee'
      ? ['friends','Choose a coffee spot with the crew']
      : ['crews','Meet the Sunday crew'];
  return `<a href="#${target}">${text} →</a>`;
}
function summary() {
  const home = answers.roommates && (!approved || view === 'roommate');
  const views = approved && answers.roommates ? `<div class="pw-options" role="group" aria-label="Profile view">
    ${['friend','roommate'].map(id => `<button type="button" data-action="${id}" aria-pressed="${id === view}">${id === 'friend' ? 'Friend view' : 'Roommate view'}</button>`).join('')}</div>` : '';
  const context = !approved ? 'Review both sections before approving.' : home ? 'Only people looking for a roommate see the household details.' : 'Friends see your plans and free time.';
  const fields = topics.map(([key],i) => [labels[i],answers[key]]);
  const personal = [['Job',answers.job],['School',answers.school]].filter(([,value]) => value);
  return `${views}
    <div class="pw-person">${photo()}<strong>${escape(answers.name)}</strong></div>
    <p>${!approved && !home ? 'Check what friends would see.' : context}</p>
    ${rows(fields.slice(0,2))}
    ${home ? `<h4>Roommate view only</h4>
      ${rows([...fields.slice(2),['Five nights over',answers.visitor],['Dishes left out',answers.sink],['Midnight noise',answers.noise]])}
      ${answers.question ? `<p>After matching · ${questions[answers.question]}</p>` : ''}` : ''}
    ${!approved && personal.length ? '<h4>Private draft only</h4>' + rows(personal) : ''}
    ${approved ? `<p>${home ? 'Compare your routine with someone else’s.' : 'Try a plan with the group.'}</p>
      ${home ? '<a href="#roommates">Compare with a sample roommate →</a>' : invitation()}
      ${action('mode',answers.roommates ? 'Turn off roommate view' : 'Set up roommate view','pw-text')}` : ''}`;
}

function render(first = false) {
  const review = step === pages.length - 1;
  const [title, contents] = pages[step];
  section.querySelector('#pw-page').textContent = approved ? 'Preview ready' : step ? `${step} / ${pages.length - 1}` : 'St. Louis';
  const submit = review ? 'See my preview' : step === pages.length - 2 ? 'Review profile' : 'Continue';
  const controls = approved ? action('edit','Edit profile','pw-main') + action('reset','Start over','pw-text') :
    `<button class="pw-main">${submit}</button>${action('back','Back','pw-text')}${review ? action('edit','Edit details','pw-text') : ''}`;
  form.innerHTML = `<h3 tabindex="-1">${approved ? 'Your profile' : title}</h3>${contents()}
    ${step ? `<div class="pw-controls">${controls}</div>` : ''}`;
  if (!first) {
    form.querySelector('h3').focus({preventScroll:true});
    const rect = form.getBoundingClientRect();
    if (rect.top < 0 || rect.top > innerHeight * .4) form.scrollIntoView({block:'start',behavior:'instant'});
  }
}
function share() {
  const {work,bedtime,dishes,guests,budget,move,question,visitor,sink,noise} = answers;
  const detail = approved && answers.roommates ?
    {work,bedtime,dishes,guests,budget,move,question,scenarios:[visitor,sink,noise]} : null;
  document.dispatchEvent(new CustomEvent('kaza:profile',{detail}));
}
form.addEventListener('input', event => {
  const field = event.target;
  if (field.name === 'roommates') {
    answers.roommates = field.checked;
    form.querySelector('.pw-mode').textContent = modeNote();
  } else answers[field.name] = field.value.trim();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (approved || !step) return;
  if (step === pages.length - 1) {
    approved = true;
    view = answers.roommates ? 'roommate' : 'friend';
    share();
  } else step++;
  render();
});
form.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const id = button.dataset.action;
  if (id === 'sample') {
    if (!answers.sample) answers.previous = answers.name;
    answers.sample = !answers.sample;
    answers.name = answers.sample ? 'Maya' : answers.previous;
  } else if (id === 'chat' || id === 'tap') {
    chat = id === 'chat';
    buildPages();
    step = 1;
  } else if (id === 'back') step--;
  else if (id === 'friend' || id === 'roommate') view = id;
  else if (id === 'mode') {
    answers.roommates = !answers.roommates;
    view = 'friend';
    if (answers.roommates) {
      approved = false;
      step = chat ? 4 : 3;
    }
    buildPages();
    if (approved) step = pages.length - 1;
    share();
  } else if (id === 'edit' || id === 'reset') {
    if (id === 'reset') answers = initial();
    approved = false;
    step = id === 'edit' ? 1 : 0;
    share();
  } else {
    const [key,,options] = topics[step - 2];
    answers[key] = options[Number(id)];
    step++;
  }
  render();
});
buildPages();
render(true);
