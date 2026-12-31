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
