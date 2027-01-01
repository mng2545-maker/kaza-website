// Sample events only. Kaza has not launched and none of these are booked.
// host: 'kaza' for a Kaza event, 'brand' for a Brand × Kaza event.
// demo: the matching plan in the app demo, where one exists.
export const cities = [
  {id:'new-york', nudge:[30,6], name:'New York', center:[-73.983,40.733], zoom:11.6, events:[
    {title:'Intern welcome mixer', area:'Murray Hill', when:'Thursday · 6:30 pm', host:'kaza', at:[-73.978,40.748]},
    {title:'Easy run, then coffee', area:'West Village', when:'Saturday · 9 am', host:'brand', at:[-74.004,40.735]},
    {title:'Rooftop welcome night', area:'Williamsburg', when:'Friday · 7 pm', host:'kaza', at:[-73.957,40.715]}
  ]},
  {id:'chicago', name:'Chicago', center:[-87.655,41.902], zoom:11.9, events:[
    {title:'Sunset on the roof', area:'West Loop', when:'Friday · 6 pm', host:'kaza', at:[-87.652,41.882], demo:'roof'},
    {title:'Very casual tennis', area:'Lincoln Park', when:'Friday · 5 pm', host:'kaza', at:[-87.640,41.922], demo:'tennis'},
    {title:'Dinner for six', area:'Wicker Park', when:'Friday · 7 pm', host:'brand', at:[-87.677,41.909], demo:'dinner'}
  ]},
  {id:'san-francisco', nudge:[12,-4], name:'San Francisco', center:[-122.417,37.772], zoom:11.7, events:[
    {title:'Picnic on the grass', area:'Mission District', when:'Sunday · 1 pm', host:'kaza', at:[-122.427,37.760]},
    {title:'Bay-side run', area:'SoMa', when:'Saturday · 10 am', host:'brand', at:[-122.394,37.781]}
  ]},
  {id:'seattle', name:'Seattle', center:[-122.329,47.620], zoom:12, events:[
    {title:'Waterfront walk', area:'South Lake Union', when:'Sunday · 11 am', host:'kaza', at:[-122.337,47.627]},
    {title:'Pottery night', area:'Capitol Hill', when:'Wednesday · 7 pm', host:'brand', at:[-122.319,47.615]}
  ]},
  {id:'boston', nudge:[24,-18], name:'Boston', center:[-71.078,42.347], zoom:12.4, events:[
    {title:'Walk along the river', area:'Back Bay', when:'Sunday · 11 am', host:'kaza', at:[-71.086,42.353]},
    {title:'Beginner Pilates', area:'South End', when:'Saturday · 10 am', host:'brand', at:[-71.072,42.340]}
  ]},
  {id:'washington-dc', nudge:[2,16], name:'Washington, DC', center:[-77.023,38.895], zoom:11.8, events:[
    {title:'Newcomer picnic', area:'Dupont Circle', when:'Sunday · 1 pm', host:'kaza', at:[-77.043,38.910]},
    {title:'Trivia night', area:'Navy Yard', when:'Wednesday · 7 pm', host:'brand', at:[-77.003,38.876]}
  ]},
  {id:'austin', nudge:[-8,8], name:'Austin', center:[-97.743,30.266], zoom:12, events:[
    {title:'Patio dinner', area:'East Austin', when:'Friday · 7 pm', host:'kaza', at:[-97.720,30.262]},
    {title:'Lake trail run', area:'Zilker', when:'Saturday · 8 am', host:'brand', at:[-97.767,30.267]}
  ]},
  {id:'los-angeles', name:'Los Angeles', center:[-118.370,34.052], zoom:10.4, events:[
    {title:'Sunset hike', area:'Silver Lake', when:'Friday · 6 pm', host:'kaza', at:[-118.270,34.087]},
    {title:'Beach morning', area:'Santa Monica', when:'Saturday · 10 am', host:'brand', at:[-118.495,34.012]}
  ]},
  {id:'atlanta', name:'Atlanta', center:[-84.377,33.774], zoom:12, events:[
    {title:'BeltLine stroll', area:'Old Fourth Ward', when:'Sunday · 4 pm', host:'kaza', at:[-84.366,33.766]},
    {title:'Taco table for eight', area:'Midtown', when:'Thursday · 7 pm', host:'brand', at:[-84.384,33.783]}
  ]},
  {id:'dallas', nudge:[0,-8], name:'Dallas', center:[-96.793,32.792], zoom:12.3, events:[
    {title:'Rooftop mixer', area:'Deep Ellum', when:'Friday · 7 pm', host:'kaza', at:[-96.783,32.784]},
    {title:'Pickleball night', area:'Uptown', when:'Tuesday · 6 pm', host:'brand', at:[-96.802,32.800]}
  ]},
  {id:'denver', name:'Denver', center:[-104.996,39.760], zoom:12, events:[
    {title:'Hike meetup', area:'Highland', when:'Saturday · 9 am', host:'kaza', at:[-105.012,39.762]},
    {title:'Climbing for first-timers', area:'RiNo', when:'Thursday · 6 pm', host:'brand', at:[-104.980,39.768]}
  ]},
  {id:'miami', name:'Miami', center:[-80.170,25.793], zoom:11.9, events:[
    {title:'Beach volleyball', area:'South Beach', when:'Sunday · 10 am', host:'kaza', at:[-80.132,25.782]},
    {title:'Coffee tasting', area:'Wynwood', when:'Saturday · 11 am', host:'brand', at:[-80.199,25.801]}
  ]}
];
export const hosts = {kaza:'Kaza', brand:'Brand × Kaza'};
