/* ---------- 12 PLACES (RPG): walk up to a door, press E, choose what to do ---------- */
const actBtn=id=>{const a=ACTS[id];return`<button class="btn wide" data-act="do" data-arg="${id}" ${G.energy<=0?'disabled':''}><b>${a.n} · 1 energy</b><small>${esc(G.energy<=0?'No energy left this season':a.d())}</small></button>`};
const placeHead=(title,sub,ic)=>`<div class="dhead">${ic?`<span class="ic big">${svgIcon(ic)}</span>`:''}<div><div class="who">${esc(sub)}</div><h2 id="dlgTitle">${esc(title)}</h2></div></div>`;
const energyLine=()=>`<p class="sub">Energy this season: <b class="gold">${G.energy}</b> of ${G.retired?5:3}. ${G.retired?'Retired life gives you more free time.':''}</p>`;
function placeModal(html,extraOn){openModal(html+`<div class="drow"><button class="btn" data-act="close"><b>Leave</b><small>Esc</small></button></div>`,{wide:false,on:Object.assign({close:closeModal,do:id=>{if(doAct(id))closeModal()}},extraOn||{})})}
function openPlace(e){if(G.finale||BATTLE)return;snd('click');
 if(e.type==='house'){const gr=G.gratS===G.season;
  placeModal(placeHead('Home','YOUR HOUSE','heart')+`<p>Your cozy house. ${G.b.solar?'Solar panels hum on the roof.':''}</p>${energyLine()}
   <div class="btns col"><button class="btn primary wide" data-act="sleep"><b>Sleep · end ${seasonName(G.m)}</b><small>Six months pass. The market moves. You wake up with full energy.</small></button>
   <button class="btn wide" data-act="grat" ${gr?'disabled':''}><b>Write in your gratitude journal · free</b><small>${gr?'Done this season':`Gratitude +1.5 · Fear −${calmBy('grat')}`}</small></button>
   <button class="btn wide" data-act="save"><b>Save the game</b><small>Quick save slot (Ctrl+S)</small></button></div>`,
   {sleep:()=>{closeModal();endSeason()},grat:()=>{G.gratS=G.season;addPie('grat',1.5);addFear(-calmBy('grat'));G.c.grat++;toast('Thankful for '+pick(['sunny mornings','working legs','good coffee','Rosa’s bread','a dry roof','old friends','frogs (Mila insists)'])+'.','good');checkGoals();closeModal()},save:()=>{saveGame('quick');closeModal()}});return}
 if(e.type==='workshop'){const lv=1+(G.b.nailgun?1:0)+(G.b.aitools?1:0);
  placeModal(placeHead('Workshop',`LEVEL ${lv} · ${G.retired?'RETIRED, BUILDING FOR FUN':'TAKE-HOME PAY '+money(annualPay())+'/YR'}`,'hammer')+`<p>Sawdust, coffee and the hum of tools. Better tools mean more done per hour, which is where prosperity comes from.</p>${energyLine()}
   <div class="btns col">${G.retired?'':actBtn('overtime')}${['nailgun','aitools'].map(id=>G.b[id]?`<p class="ok">${BUILD[id].name} ✓ (${BUILD[id].eff})</p>`:G.age>=BUILD[id].age?`<button class="btn primary wide" data-act="build" data-arg="${id}" ${canBuild(id)?'disabled':''}><b>Upgrade: ${BUILD[id].name} · ${money(costOf(id))}</b><small>${esc(canBuild(id)||BUILD[id].eff+'. '+BUILD[id].teach)}</small></button>`:`<p class="sub">${BUILD[id].name}: unlocks in Age ${BUILD[id].age+1}.</p>`).join('')}</div>`,
   {build:id=>{if(startBuild(id))closeModal()}});return}
 if(e.type==='lot'){const B=BUILD[e.id],why=canBuild(e.id);
  placeModal(placeHead(`Empty lot`,`FOR THE ${B.name.toUpperCase()}`,'hammer')+`<p>${esc(B.teach)}</p><p><b>${esc(B.eff)}</b></p>`+(isConstructing(e.id)?`<p class="ok">Under construction…</p>`:`<button class="btn primary wide" data-act="build" data-arg="${e.id}" ${why?'disabled':''}><b>Build · ${money(costOf(e.id))}</b><small>${esc(why||'Ready in a moment')}</small></button>`),
   {build:id=>{if(startBuild(id))closeModal()}});return}
 if(e.type==='home'){const who=PEOPLE.filter(p=>p.home===e.id);const v=who.map(p=>vById(p.id)).find(v=>v&&Math.hypot(v.x-G.pl.x,v.y-G.pl.y)<40);
  if(v){talkTo(v);return}toast(`You knock at ${who.map(p=>p.name).join(' & ')}'s house. Nobody's home right now.`,'info');return}
 if(e.type==='dc'){toast(G.flags.dc==='clean'?'The data center hums quietly. Solar panels cover the roof.':'The data center roars. Its gas generators run day and night.','info',4000);return}
 const id=e.id;
 if(id==='kiosk'){openKiosk();return}
 const P2={bikeshed:['Bike Shed','A BIKE IS CHEAP TRANSPORT AND EXERCISE','bike','You walk faster now that you bike everywhere.'],library:['Library','BOOKS BEAT HEADLINES','read','Quiet, warm and full of ideas. June waves from the desk.'],
  garden:['Community Garden','FOOD, DIRT AND FRIENDS','garden','Neighbors are weeding and swapping zucchini.'],cafe:['Neighborhood Café','RELATIONSHIPS ARE THE BIGGEST SLICE YOU CONTROL','coffee','It smells like cinnamon. Someone you know is always here.'],
  trail:['Trailhead','PEOPLE ARE BUILT TO MOVE OUTDOORS','hike','The trail climbs into the mountains.'],townhall:['Town Hall','POSITIVE, PRODUCTIVE PEOPLE','volunteer','Flyers for the spring fair and a town meeting.']}[id];
 if(P2)placeModal(placeHead(P2[0],P2[1],null)+`<p>${esc(P2[3])}</p>${energyLine()}<div class="btns col">${actBtn(P2[2])}</div>`)}
function openRiver(){if(G.finale||BATTLE)return;placeModal(placeHead('The river','COLD, CLEAR AND FULL OF FROGS',null)+`<p>The water rushes over smooth stones. Mila swears she saw a giant frog here.</p>${energyLine()}<div class="btns col">${actBtn('river')}</div>`)}
function openKiosk(){const fr=freedom(),sp=annualSpend(),dd=drawdown(),arm=SELL_ARM>performance.now();
 const html=placeHead('Index Fund Kiosk','OWN A SLICE OF EVERY BIG COMPANY','coin')+`
  <div class="statgrid"><div class="stat"><small>Cash</small><b>${money(G.cash)}</b></div><div class="stat"><small>Stash</small><b>${money(G.stash)}</b></div><div class="stat"><small>Freedom</small><b>${pct(fr)}</b></div><div class="stat"><small>Market</small><b>${dd>0.01?'−'+pct(dd)+' from peak':'At its peak'}</b></div></div>
  <div class="mrow"><button class="btn" data-act="invAll" ${G.cash<1?'disabled':''}><b>Invest all cash</b><small>${money(Math.max(0,G.cash))}</small></button><button class="btn" data-act="inv1k" ${G.cash<1000?'disabled':''}><b>Invest $1,000</b><small>Buy index fund</small></button><button class="btn ${G.autoInvest?'on':''}" data-act="auto"><b>Auto-invest: ${G.autoInvest?'ON':'off'}</b><small>Keeps 3 months of bills</small></button></div>
  <div class="mrow"><button class="btn" data-act="sell1k" ${G.stash<1000?'disabled':''}><b>Sell $1,000</b><small>Back to cash</small></button><button class="btn danger ${arm?'confirm':''}" data-act="sellAll" ${G.stash<1?'disabled':''}><b>Sell everything</b><small>${arm?'Click again to sell it all':'Click twice to confirm'}</small></button><button class="btn primary" data-act="plug" ${!G.retired&&fr<1?'disabled':''}><b>${G.retired?'Back to work':'Pull the plug'}</b><small>${G.retired?'Pay resumes next season':fr>=1?'You can retire now!':'Retire at 100% Freedom'}</small></button></div>
  <h3 class="ptitle" style="margin-top:10px">Lifestyle · yearly spending</h3><div class="lsg">${['frugal','normal','fancy'].map(ls=>`<button class="btn ${G.lifestyle===ls?'on':''}" data-act="ls" data-arg="${ls}" aria-pressed="${G.lifestyle===ls}"><b>${LIFE_N[ls]}</b><small>${money(LIFE[ls]*G.infl)}/yr</small></button>`).join('')}</div>
  <p class="sub">Your spending: ${money(sp)}/yr · FI number (25×): ${money(25*sp)} · Savings rate ${pct(saveRate())}</p>`;
 openModal(html+`<div class="drow"><button class="btn" data-act="close"><b>Leave</b><small>Esc</small></button></div>`,{kiosk:true,on:{close:closeModal,
  invAll:()=>{const a=invest(G.cash);if(a){snd('coin');toast(`Invested ${money(a)}.`,'good',2500)}openKiosk()},inv1k:()=>{if(invest(1000))snd('coin');openKiosk()},auto:()=>{G.autoInvest=!G.autoInvest;openKiosk()},
  sell1k:()=>{sell(1000,'manual');openKiosk()},sellAll:()=>{if(SELL_ARM>performance.now()){SELL_ARM=0;const a=sell(G.stash,'manual');if(a)toast(`Sold ${money(a)}. It's cash now: safe from crashes, but not growing.`,'info')}else SELL_ARM=performance.now()+3000;openKiosk()},
  plug:()=>{doRetire();openKiosk()},ls:ls=>{setLifestyle(ls);openKiosk()}}})}
let SELL_ARM=0;
function askSleep(){if(G.finale||G.ending||MODAL)return;if(G.energy<=0){endSeason();return}
 openModal(`<h2 id="dlgTitle">End ${seasonName(G.m)}?</h2><p>You still have <b class="gold">${G.energy} energy</b>. Unused energy doesn't carry over.</p><div class="drow"><button class="btn" data-act="close"><b>Keep playing</b><small>Esc</small></button><button class="btn primary" data-act="go" autofocus><b>Sleep now</b><small>Six months pass</small></button></div>`,{on:{close:closeModal,go:()=>{closeModal();endSeason()}}})}
function openSeasonReport(b){const d=G.idx/b.idx-1,ds=G.stash-b.stash,cbs=G.cb.slice(b.cb),months=G.hist.filter(h=>h.m>b.m&&h.m<=G.m);
 const W=300,H=70,vals=[b.idx,...months.map(h=>h.idx)],mn=Math.min(...vals),mx=Math.max(...vals)||1;const X=i=>8+i*(W-16)/Math.max(1,vals.length-1),Y=v=>H-8-(v-mn)/((mx-mn)||1)*(H-20);
 const svg=`<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;background:#0c1220;border-radius:6px" role="img" aria-label="Market index this season: ${signed(d*100,v=>v.toFixed(1)+'%')}"><polyline fill="none" stroke="${d>=0?'#62d68f':'#ff7f70'}" stroke-width="3" points="${vals.map((v,i)=>X(i)+','+Y(v)).join(' ')}"/><text x="10" y="14" fill="#b8c2d8" font-size="11" font-family="monospace">Market ${signed(d*100,v=>v.toFixed(1)+'%')}</text></svg>`;
 const newQ=G.queue.filter(id=>(G.qAt[id]||0)>b.m).map(id=>P[STORY[id].who].name);
 const html=`<p class="who">SEASON REPORT · ${dateStr(b.m)} TO ${dateStr(G.m)}</p><h2 id="dlgTitle">${G.finale?'September 2026':seasonName(G.m)+' begins'}</h2>${svg}
  <div class="statgrid"><div class="stat"><small>Stash</small><b>${money(G.stash)}</b><small class="${ds>=0?'ok':'bad'}">${signed(ds,money)}</small></div><div class="stat"><small>Cash</small><b>${money(G.cash)}</b></div><div class="stat"><small>Freedom</small><b>${pct(freedom())}</b></div><div class="stat"><small>Fear</small><b>${Math.round(G.fear)}</b><small class="${G.fear<=b.fear?'ok':'bad'}">${signed(G.fear-b.fear,v=>Math.round(v))}</small></div></div>
  ${cbs.length?`<h3 class="ptitle">What happened</h3>${cbs.map(c=>`<div class="logrow">${esc(c.t)}</div>`).join('')}`:''}
  ${G.age>b.age?`<p class="ok"><b>New age: ${esc(AGES[G.age].name)}.</b> You learned a new battle move: ${SKILL_AT[G.age].map(i=>esc(SKILLS[i].n)).join(' and ')}.</p>`:''}
  ${newQ.length?`<p><b class="gold">New quests:</b> ${esc(newQ.join(', '))} ${newQ.length>1?'are':'is'} waiting with a gold “!”.</p>`:''}
  ${G.worries.length?`<p class="bad">${G.worries.length} worr${G.worries.length>1?'ies are':'y is'} walking toward your house.</p>`:''}
  ${G.bossQ.length?`<p class="bad"><b>Something big is coming…</b></p>`:''}
  <div class="drow"><button class="btn primary" data-act="close" autofocus><b>${G.finale?'Continue':'Start the season'}</b><small>Enter</small></button></div>`;
 openModal(html,{on:{close:closeModal}});snd(d>=0?'chime':'low')}
function openHelp(){openModal(`<h2 id="dlgTitle">How to play</h2>
 <p>You are a carpenter in a small mountain town, from 2006 to 2026. Walk around, help your neighbors, invest at the kiosk, and fight the worries that come for your house.</p>
 <ul><li><b>Seasons:</b> each turn is half a year. You get 3 energy for activities (5 once you retire). Sleep at home or press Z to end the season; the stock market moves while you sleep.</li>
 <li><b>Quests:</b> neighbors with a gold “!” have a decision for you. Every choice costs something.</li>
 <li><b>Fear battles:</b> walk into a worry to fight it. Your moves are the six ways to fight fear from the article. Big market drops become boss battles.</li>
 <li><b>Freedom</b> = stash ÷ (25 × yearly spending). At 100% you can retire at the kiosk.</li></ul>
 <table class="ctl"><tr><th>Action</th><th>Mouse / touch</th><th>Keyboard</th></tr>
 <tr><td>Walk</td><td>Click or tap where to go</td><td>WASD or arrow keys</td></tr><tr><td>Talk, enter, use</td><td>Click a neighbor or door</td><td>E, Space or Enter</td></tr>
 <tr><td>End the season</td><td>Sleep button</td><td>Z</td></tr><tr><td>Battle moves</td><td>Click a move</td><td>1–9</td></tr>
 <tr><td>Build menu · Journal</td><td>Buttons</td><td>B · J</td></tr><tr><td>Pause</td><td>Pause icon</td><td>P</td></tr>
 <tr><td>Quick save / load</td><td>Disk / folder icons</td><td>Ctrl+S / F9</td></tr><tr><td>Close a window</td><td>Leave button</td><td>Esc</td></tr></table>
 <h3 class="ptitle" style="margin-top:12px">About</h3>${aboutHTML()}
 <div class="drow"><button class="btn primary" data-act="close" autofocus><b>Got it</b></button></div>`,{wide:true,on:{close:closeModal}})}
