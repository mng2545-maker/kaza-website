import {plans} from './plans.js?v=40';

// The exercise is entirely in memory. Only publish a reviewed snapshot.
// Names and photos are for display, never for ranking.
export let profile = null;
export const questions = {
  music:'How do you feel about music in the kitchen?',
  chores:'What’s the one chore you’d happily trade?'
};
export const activities = [
  ['tennis', 'Play a few sets', 'arch-tennis'],
  ['roof', 'Pizza and music', 'street'],
  ['dinner', 'Try a new restaurant', 'dinner']
];
export const picture = plan => activities.find(([id])=>id===plan.id)[2];
export const escape = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');

export function avatar(person) {
  if(person.avatar==='letter'){
    const letter=Array.from(person.name.trim())[0] || 'K';
    return `<span class="pw-letter" aria-hidden="true">${escape(letter.toUpperCase())}</span>`;
  }
  const file=person.avatar==='photo'?'p5.webp':'profile-bear.svg';
  return `<img class="pw-face" src="assets/${file}" alt="">`;
}

export function suggestEvent({activity,free}) {
  const pick=plans.find(p=>p.id===activity);
  const byTime=plans.slice().sort((a,b)=>parseInt(a.time)-parseInt(b.time));
  const first=byTime.find(p=>parseInt(p.time)>=parseInt(free));
  if(parseInt(pick.time)<parseInt(free)){
    return {plan:first,reason:`${pick.pin} starts at ${pick.time}, before you’re free. This one starts at ${first.time}.`};
  }
  const why={
    tennis:'You’re up for tennis. Ben needs a fourth and has a spare racket.',
    roof:'You picked pizza and music. Maya’s taking song requests.',
    dinner:'You wanted to try a new spot. Zoe has a table for six.'
  };
  return {plan:pick,reason:why[activity]};
}
export function applyProfile(draft){
  const previous=profile;
  if(draft){
    const {name,avatar,activity,free,intro,roommates}=draft;
    const {work,bedtime,dishes,guests,budget,move,question,visitor,sink,noise}=draft;
    const home=roommates?{work,bedtime,dishes,guests,budget,move,question,scenarios:[visitor,sink,noise]}:null;
    profile={name,avatar,activity,free,intro,home,event:suggestEvent(draft)};
  }else profile=null;
  document.dispatchEvent(new CustomEvent('kaza:profile',{detail:{previous,profile}}));
}
