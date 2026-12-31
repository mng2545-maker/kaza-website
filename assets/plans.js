// Only the fictional hosts below can put a pin on this map.
export const plans = [
  {id:'roof', title:'Sunset on the roof', pin:'Pizza', host:'Kaza', place:'West Loop', time:'6 pm', x:53,y:76, guests:[2,6,1],note:'Meet Maya by the stairs at 5:55. We’ll head up together for pizza.'},
  {id:'tennis', title:'Very casual tennis', pin:'Tennis', host:'Kaza', place:'Lincoln Park', time:'5 pm', x:64,y:26,guests:[1,2,4],note:'Ben has a spare racket. Give doubles a go, even if it’s your first game.'},
  {id:'dinner', title:'Dinner for six', pin:'Dinner', host:'Kaza partner', place:'Wicker Park', time:'7 pm', x:27,y:48,guests:[6,1,2],note:'Ask for Zoe’s table by the window. We’re ordering a few dishes to share.'}
];
const going = new Set();
export function attending(id){ return going.has(id); }
export function respondToPlan(id,yes){
  if (yes) going.add(id);
  else going.delete(id);
  document.dispatchEvent(new CustomEvent('kaza:rsvp',{detail:id}));
}

// The doorway, sample invitations and map refer to the same fictional Friday.
// Keep the current selection in memory only.
export const guests = {
  1:{name:'Ben',bio:'I play tennis after work. I’ve got a spare racket and a very unreliable serve.',
    hello:'Any chance I could borrow that racket?',answer:'All yours. Fair warning, the grip is hot pink.'},
  2:{name:'Maya',bio:'Just moved here for the summer. Looking for someone who runs as slowly as I do on Sundays.',
    hello:'Does your Sunday run include a coffee stop?',answer:'It’s mostly a coffee stop. Meet you by the lake?'},
  4:{name:'Kai',bio:'Moved to Chicago with two crates of records. Left the record player in Ohio.',
    hello:'I have a turntable. What are we putting on first?',answer:'You pick a side, I’ll bring the whole crate.'},
  6:{name:'Zoe',bio:'I draw buildings for a living. I’ve also spent three weekends trying to get my grandma’s tiramisu right.',
    hello:'Do you need a second opinion on the tiramisu?',answer:'Yes please. My grandma thinks I go too light on the coffee.'}
};
let currentPlan = plans[0];
export function selectPlan(id){
  const next=plans.find(plan=>plan.id===id);
  if(!next || currentPlan===next) return;
  currentPlan=next;
  document.dispatchEvent(new CustomEvent('kaza:plan',{detail:next}));
}
