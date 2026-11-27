/* ---------- 02 DATA: time, ages, market, town layout ---------- */
const TS=16,MW=40,MH=26,PW=MW*TS,PH=MH*TS;
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const yearOf=m=>2006+Math.floor((m+7)/12), monOf=m=>(m+7)%12, dateStr=m=>MON[monOf(m)]+' '+yearOf(m), mOf=(y,mo)=>(y-2006)*12+mo-7;
// month 0 = Aug 2006, month 241 = Sep 2026 (when the article was written)
const AGE_START=[0,17,41,113,185,241], END_M=241, MONTH_SEC=[7.5,6,3,3,3.5];
const AGES=[
 {name:'The Worry Years',years:'2006–2007',idea:'Save, invest in index funds, and notice your worries.',tint:'rgba(255,220,160,0.04)',roof:'#b5523b',wall:'#ead7b2'},
 {name:'The Great Crash',years:'2008–2009',idea:'Crashes are normal. Selling turns a paper loss into a real one.',tint:'rgba(110,120,150,0.12)',roof:'#7d5a4a',wall:'#d8cbb0'},
 {name:'Prosperity from Productivity',years:'2010–2015',idea:'Better tools let people make more per hour. That is where wealth comes from.',tint:'rgba(160,220,255,0.05)',roof:'#3f7a8c',wall:'#efe4c9'},
 {name:'The Happiness Pie',years:'2016–2021',idea:'Money is one slice of happiness. Friends, gratitude and the outdoors fill the rest.',tint:'rgba(255,190,140,0.05)',roof:'#c0703a',wall:'#f3e7d0'},
 {name:'The AI Bubble',years:'2022–2026',idea:'AI is a cognitive nail gun. Is the stock boom a bubble?',tint:'rgba(170,160,255,0.06)',roof:'#5b5f97',wall:'#e8edf2'},
];
const SKILLS=[
 {n:'Know your own history',d:'Many money fears come from your past. Each skill makes fear hit 4% softer.'},
 {n:'Identify the fear',d:'Clicking a worry now shows its worst case and gives double Badassity.'},
 {n:'Take action',d:'Action cures fear: Go outside, Call a friend and Gratitude calm you 50% more.'},
 {n:'Tune out the noise',d:'Worries show up less often.'},
 {n:'Positive behaviors',d:'Time outdoors counts double for your health slice.'},
 {n:'Positive people',d:'One more friend walks out to stop worries before they reach you.'},
];
const SKILL_AT=[[0],[1],[2],[3,4],[5]];

/* Yearly S&P 500 total returns (approximate). 2006 = Sep–Dec only, 2026 = Jan–Aug only.
   2008, 2009, 2020 and 2022 follow real monthly moves (approximate); other months are simulated noise
   that adds up to the real yearly number. Result: $100,000 in Aug 2006 ≈ $852,000 in Aug 2026, as in the article. */
const ANNUAL={2006:.094,2007:.0549,2008:-.37,2009:.2646,2010:.1506,2011:.0211,2012:.16,2013:.3239,2014:.1369,2015:.0138,2016:.1196,2017:.2183,2018:-.0438,2019:.3149,2020:.184,2021:.2871,2022:-.1811,2023:.2629,2024:.2502,2025:.1788,2026:.119};
const REALM={2008:[-6.1,-3.5,-.6,4.8,1.1,-8.6,-1,1.2,-9.1,-16.9,-7.5,.8],2009:[-8.6,-11,8.5,9.4,5.3,0,7.4,3.4,3.6,-2,5.7,1.8],2020:[-.2,-8.4,-12.5,12.7,4.5,1.8,5.5,7,-3.9,-2.8,10.8,3.7],2022:[-5.3,-3.1,3.6,-8.8,0,-8.4,9.1,-4.2,-9.3,8,5.4,-5.9]};
const CPI={2007:2.8,2008:3.8,2009:-.4,2010:1.6,2011:3.2,2012:2.1,2013:1.5,2014:1.6,2015:.1,2016:1.3,2017:2.1,2018:2.4,2019:1.8,2020:1.2,2021:4.7,2022:8,2023:4.1,2024:2.9,2025:2.7,2026:2.8};
function buildMarket(seed){
 const r=mulberry32((seed>>>0)+1013904223);const idx=[100];
 for(let y=2006;y<=2026;y++){
  const n=y===2006?4:y===2026?8:12;const logs=[];
  for(let i=0;i<n;i++)logs.push(REALM[y]?Math.log(1+REALM[y][i]/100+0.0017):gauss(r)*0.032);
  const s=logs.reduce((a,b)=>a+b,0),adj=(Math.log(1+ANNUAL[y])-s)/n;
  for(const l of logs)idx.push(idx[idx.length-1]*Math.exp(l+adj));
  if(y===2026)idx.push(idx[idx.length-1]*1.005);
 }
 return idx;
}

const LIFE={frugal:26000,normal:38000,fancy:46000}, LIFE_N={frugal:'Frugal',normal:'Normal',fancy:'Fancy'};
const START_PAY=52000;
const HOUSE=[18,9,4,4], WORKSHOP=[11,9,5,4], DC_PLOT=[27,16,5,4];
const BUILD={
 kiosk:{name:'Index Fund Kiosk',age:0,cost:300,plot:[23,9,2,2],eff:'Unlocks investing and Auto-invest.',teach:'An index fund owns a small slice of every big company, with tiny fees. No stock picking needed.'},
 bikeshed:{name:'Bike Shed',age:0,cost:600,plot:[23,11,3,2],eff:'Spending −$1,200/yr · Health +2 (lasting)',teach:'A bike is cheap transport and exercise in one.'},
 library:{name:'Library',age:1,cost:1500,plot:[6,4,4,3],eff:'Worries come 35% less often · Fear settles lower',teach:'Swap daily news for books: learn deeply and worry less.'},
 nailgun:{name:'Nail Gun Workshop',age:2,cost:4000,eff:'Take-home pay +15%',teach:'Prosperity comes from productivity: more work done per hour.'},
 garden:{name:'Community Garden',age:2,cost:1000,plot:[26,4,5,3],eff:'Health +1 · Kindness +1 (lasting) · Spending −$400/yr',teach:'Growing food with neighbors feeds body and friendships.'},
 solar:{name:'Solar Roof',age:2,cost:9000,eff:'Spending −$1,800/yr',teach:'Solar panels got far cheaper. These pay for themselves in about 5 years.'},
 cafe:{name:'Neighborhood Café',age:3,cost:3000,plot:[12,16,4,3],eff:'Relationships +6 (lasting) · A friend helps stop worries',teach:'Close relationships are the biggest happiness slice you control.'},
 trail:{name:'Trailhead',age:3,cost:2000,plot:[31,3,3,2],eff:'Health +3 (lasting) · Go outside works 30% better',teach:'People are built to move and solve problems outdoors.'},
 aitools:{name:'AI Workshop',age:4,cost:6000,eff:'Take-home pay +15%',teach:'AI is a "cognitive nail gun": it speeds up thinking work.'},
 townhall:{name:'Town Hall',age:4,cost:2500,plot:[17,3,6,4],eff:'Two friends help stop worries · Relationships +2 (lasting)',teach:'Spend time with positive, productive people.'},
};
const BUILD_ORDER=['kiosk','bikeshed','library','nailgun','garden','solar','cafe','trail','aitools','townhall'];
const plotOf=id=>BUILD[id]&&BUILD[id].plot?BUILD[id].plot:(id==='nailgun'||id==='aitools')?WORKSHOP:id==='solar'?HOUSE:id==='datacenter'?DC_PLOT:null;
const plotDoor=pl=>({x:(pl[0]+pl[2]/2)*TS,y:(pl[1]+pl[3])*TS+5});
const HOUSE_DOOR=plotDoor(HOUSE), WS_DOOR=plotDoor(WORKSHOP), KIOSK_POS=plotDoor(BUILD.kiosk.plot);
const HOMES=[
 {id:'h1',plot:[2,9,3,3],roof:'#a34a3a',wall:'#e9d3a6'},{id:'h2',plot:[2,16,3,3],roof:'#4a6aa3',wall:'#e3dccb'},
 {id:'h3',plot:[6,20,3,3],roof:'#6a8f4a',wall:'#efe0c0'},{id:'h4',plot:[22,17,3,3],roof:'#8a4aa3',wall:'#e6d9cf'},
 {id:'h5',plot:[15,21,3,3],roof:'#a3803a',wall:'#eadfc8'},{id:'h6',plot:[25,21,3,3],roof:'#3a8f8a',wall:'#e9e4d6'},
 {id:'h7',plot:[33,20,3,3],roof:'#a33a6a',wall:'#efe3d3'}];
const HOME={};HOMES.forEach(h=>HOME[h.id]=h);
const homeDoor=id=>plotDoor(HOME[id].plot);
const PEOPLE=[
 {id:'rosa',name:'Rosa',home:'h1',trait:'Big-hearted worrier',passion:'baking bread',shirt:'#d65a5a',pants:'#3b3f5c',hair:'#3b2416',skin:'#e7b48c'},
 {id:'marcus',name:'Marcus',home:'h2',job:'workshop',trait:'Hard worker',passion:'old trucks',shirt:'#3f72c0',pants:'#2b2b38',hair:'#141414',skin:'#8d5a36'},
 {id:'walt',name:'Walt',home:'h3',trait:'Careful saver',passion:'coffee and crosswords',shirt:'#7c8a5a',pants:'#4a4033',hair:'#d8d8d8',skin:'#efc9a4'},
 {id:'dana',name:'Dana',home:'h4',trait:'Smooth talker',passion:'real estate deals',shirt:'#8a52c4',pants:'#22222e',hair:'#c9a23a',skin:'#f1c7a0'},
 {id:'june',name:'June',home:'h5',job:'library',trait:'Curious librarian',passion:'books',shirt:'#2f9e8f',pants:'#3a3550',hair:'#6b3a1f',skin:'#c68b5e'},
 {id:'kit',name:'Kit',home:'h6',trait:'Planner',passion:'spreadsheets',shirt:'#e09a3a',pants:'#2e3440',hair:'#2a1a12',skin:'#f0c8a0'},
 {id:'priya',name:'Priya',home:'h7',job:'garden',trait:'Builder',passion:'solar power',shirt:'#e0c23a',pants:'#3a3a48',hair:'#101010',skin:'#a86b45'},
 {id:'sam',name:'Sam',home:'h4',job:'workshop',trait:'Easygoing driver',passion:'road trips',shirt:'#5a9e4a',pants:'#2b3040',hair:'#5a3a22',skin:'#d9a37a'},
 {id:'lena',name:'Lena',home:'h6',trait:'Inventor',passion:'AI tools',shirt:'#4a5ac4',pants:'#24242e',hair:'#a03a2a',skin:'#f3d0b0'},
 {id:'omar',name:'Omar',home:'h5',job:'workshop',trait:'Skeptical foreman',passion:'history books',shirt:'#9a4a3a',pants:'#30303a',hair:'#202020',skin:'#b07850'},
 {id:'mila',name:'Mila',home:'h1',kid:true,trait:'Rosa’s daughter',passion:'frogs',shirt:'#ff9fb0',pants:'#4a4a6a',hair:'#3b2416',skin:'#e7b48c'},
 {id:'theo',name:'Theo',home:'h3',kid:true,trait:'Walt’s grandson',passion:'tag',shirt:'#6fd3e8',pants:'#4a4a6a',hair:'#d0a040',skin:'#f0c8a0'}];
const P={};PEOPLE.forEach(p=>P[p.id]=p);
const YOU={id:'you',name:'You',trait:'Carpenter',passion:'building things',shirt:'#2f6fa5',pants:'#384a78',hair:'#4a2a1a',skin:'#e0b08a'};
P.you=YOU;
const ROADS=[[0,14,39,14],[0,24,39,24],[7,7,33,7],[8,8,8,13],[16,8,16,13],[28,8,28,13],[32,5,32,6],[20,13,20,23],[13,13,13,13],[24,13,24,13],[3,12,3,13],[3,19,3,23],[7,23,7,23],[23,20,23,23],[14,19,14,23],[29,20,29,23],[34,23,34,23]];
const SEASONS={
 spring:{g1:'#5f9f4b',g2:'#4e8b3d',g3:'#79b65c',path:'#cda86c',pathE:'#a7844f',water:'#3f80cf',water2:'#79acec',leaf:'#3f8f3a',leaf2:'#62b04f',flow:['#ff8fb0','#ffe08a','#ffffff','#b896e6']},
 summer:{g1:'#579a44',g2:'#478437',g3:'#6fae52',path:'#cfa96a',pathE:'#a7844f',water:'#3a7bcc',water2:'#73a8ea',leaf:'#357f32',leaf2:'#55a346',flow:['#ff7f70','#ffe08a','#ffffff']},
 autumn:{g1:'#86994a',g2:'#73853d',g3:'#a0ad58',path:'#c9a066',pathE:'#a17c48',water:'#3f78c0',water2:'#73a2dc',leaf:'#c8672a',leaf2:'#e39a3b',flow:['#c8672a','#e39a3b']},
 winter:{g1:'#e4ebf2',g2:'#cdd9e5',g3:'#f8fbff',path:'#d3cbbd',pathE:'#b0a691',water:'#7aa6d4',water2:'#bed8f0',leaf:'#2f6a3e',leaf2:'#3f7d4c',flow:[]}};
const seasonOf=m=>{const mo=monOf(m);return mo===11||mo<=1?'winter':mo<=4?'spring':mo<=7?'summer':'autumn'};

const LINES=[
 ['Houses only go up!','Gas is almost $3 a gallon!','Did you see my new flat-screen?','They say oil is running out.','My cousin flips houses now.'],
 ['My 401(k) is now a 201(k).','The bank down the road closed.','Should I sell everything?','Nobody is hiring.','Free books at the library!'],
 ['Business is picking up!','These nail guns are amazing.','My phone does everything now.','Remember 2008? Feels far away.','Solar panels went on sale.'],
 ['Banana bread, again.','Did you see that sunset?','Zoom meeting at 9.','Stocks are back already?','Bigger house next door…'],
 ['My chatbot wrote my wedding toast.','Is it a bubble?','A data center? Here?','AI checked my beam span!','Groceries cost more again.']];
const PLINES={rosa:['Aren’t you worried?','I baked too much bread again.','Did you see the news?'],walt:['In my day, we saved string.','Coffee cans never go bankrupt.'],dana:['Have I got a deal for you!','Location, location!'],june:['Read anything good?','Books beat headlines.'],kit:['Let me check my spreadsheet.','24 times spending… or 25?'],priya:['The sun is free, you know.','Panels keep getting cheaper.'],marcus:['Measure twice, cut once.','Want to see my truck?'],lena:['AI is a tool, not magic.','I trained a model on bird songs.'],omar:['History rhymes.','What’s the evidence?'],sam:['Road trip this weekend?'],mila:['Frog!','I found a big one!'],theo:['Tag! You’re it!','Race you!']};
// [worry, worst-case reframe]
const WORRIES=[
 [['Housing bubble!','Worst case: house prices fall. You still have a home to live in.'],['Peak oil!','Worst case: gas gets pricey. A bike still works.'],['Jobs moving overseas!','Worst case: you learn a new skill. Houses get built where people live.'],['National debt!','Worst case: higher taxes someday. You can adjust your plan.'],['Inflation!','Worst case: prices rise. Stocks tend to rise with them over time.'],['War overseas!','Worst case: sad news far away. Help where you can, and vote.'],['Stocks are too high!','Worst case: a crash. Broad index funds have always recovered so far.']],
 [['Banks failing!','Worst case: a deep recession. Spending less and holding still works.'],['Stocks to zero!','Worst case: big losses on paper. The whole market has never gone to zero.'],['Lose my job?','Worst case: you find other work. Cash and skills buy time.'],['Depression 2.0!','Worst case: hard years. People still need homes fixed.'],['Housing crash!','Worst case: your home is worth less on paper. It still keeps you dry.']],
 [['Debt ceiling drama!','Worst case: scary headlines for a week.'],['Euro crisis!','Worst case: a dip in stocks. Dips end.'],['Robots take jobs!','Worst case: jobs change. New tools create new jobs too.'],['Missing hot stocks!','Worst case: someone brags at a party. Your index still grows.'],['Another crash coming!','Worst case: it does. You already know how to hold.']],
 [['Trade war!','Worst case: some prices rise. You can buy less stuff.'],['Pandemic!','Worst case: hard months at home. Health first, money later.'],['Neighbors are richer!','Worst case: a bigger house next door. Yours is still great.'],['Record highs = crash?','Worst case: a correction. Records are normal in a growing economy.'],['Toilet paper gone!','Worst case: a few weird weeks.']],
 [['AI bubble!','Worst case: a bear market. Stocks fall, then recover, as after 2008.'],['AI takes my job!','Worst case: you change jobs. Your skills and friends come with you.'],['National debt!','Worst case: higher rates for a while. The economy keeps working.'],['Wars!','Worst case: scary news far away. Help where you can.'],['Inflation is back!','Worst case: prices up. Pay and stocks tend to rise too.'],['Superintelligence!','Worst case: out of your hands. Focus on what you can control.']]];
const CRITTERS=[
 {id:'sheep',name:'Bighorn sheep',fact:'Bighorn sheep climb cliffs that look impossible. Their trick: small, steady steps.'},
 {id:'bear',name:'Black bear',fact:'Bears sleep through the lean winter and wake up when food returns. The original “hold through the downturn.”'},
 {id:'eagle',name:'Golden eagle',fact:'Eagles ride rising warm air to climb without flapping. Let compounding do the work.'},
 {id:'fox',name:'Red fox',fact:'A fox listens for mice under the snow and pounces with patience. Calm beats frantic.'},
 {id:'moose',name:'Moose',fact:'A moose strolls down Main Street. Nobody panics; everybody takes photos. Big changes can be fascinating instead of scary.'}];
const SIDES=[
 {n:'the north',e:'N',x:()=>rnd(140,330),y:()=>-8},{n:'the north-east',e:'NE',x:()=>PW+8,y:()=>rnd(64,100)},
 {n:'the east',e:'E',x:()=>PW+8,y:()=>rnd(80,330)},{n:'the south-east',e:'SE',x:()=>PW+8,y:()=>PH+8},
 {n:'the south',e:'S',x:()=>rnd(60,580),y:()=>PH+8},{n:'the south-west',e:'SW',x:()=>-8,y:()=>PH+8},
 {n:'the west',e:'W',x:()=>-8,y:()=>rnd(60,350)},{n:'the north-west',e:'NW',x:()=>-8,y:()=>rnd(64,100)}];

/* random map each game: river path, trees, flowers, rocks, mountain peaks */
function buildMap(seed){
 const r=mulberry32((seed>>>0)*7+12345);
 const t=[],res=[];
 for(let y=0;y<MH;y++){t.push(new Array(MW).fill(0));res.push(new Array(MW).fill(0))}
 for(let y=0;y<3;y++)for(let x=0;x<MW;x++){t[y][x]=4;res[y][x]=1}
 let rx=36+Math.floor(r()*2);const river=[];
 for(let y=3;y<MH;y++){if(y>3&&r()<0.3)rx=clamp(rx+(r()<0.5?-1:1),36,37);river.push(rx);t[y][rx]=2;t[y][rx+1]=2;res[y][rx]=res[y][rx+1]=res[y][rx-1]=1}
 for(const s of ROADS){for(let y=Math.min(s[1],s[3]);y<=Math.max(s[1],s[3]);y++)for(let x=Math.min(s[0],s[2]);x<=Math.max(s[0],s[2]);x++){t[y][x]=t[y][x]===2?3:1;res[y][x]=1}}
 const resv=pl=>{for(let j=pl[1]-1;j<=pl[1]+pl[3];j++)for(let i=pl[0]-1;i<=pl[0]+pl[2];i++)if(j>=0&&j<MH&&i>=0&&i<MW)res[j][i]=1};
 [HOUSE,WORKSHOP,DC_PLOT,...HOMES.map(h=>h.plot),...Object.values(BUILD).filter(b=>b.plot).map(b=>b.plot)].forEach(resv);
 const trees=[],flowers=[],rocks=[];
 for(let y=3;y<MH;y++)for(let x=0;x<MW;x++){
  if(res[y][x]||t[y][x]!==0)continue;
  const edge=Math.min(x,MW-1-x,MH-1-y),p=edge<2?0.34:edge<4?0.15:0.06,q=r();
  if(q<p)trees.push({x,y,pine:r()<0.45,v:r()});else if(q<p+0.06)flowers.push({x,y});else if(q<p+0.075)rocks.push({x,y});
 }
 const peaks=[];let px=-30;while(px<PW+20){const w=60+r()*64,h=24+r()*24;peaks.push({x:px,w,h,snow:r()<0.85});px+=w*0.55+r()*20}
 return{t,res,river,trees,flowers,rocks,peaks};
}
