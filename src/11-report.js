/* ---------- 11 REPORT: the game turns your choices into a mirror (kind, never judging) ---------- */
function traits(){const t=k=>G.tags[k]||0,avgF=G.fearN?G.fearSum/G.fearN:G.fear,tot=Math.max(1,(G.lsM.frugal||0)+(G.lsM.normal||0)+(G.lsM.fancy||0));
 return[{id:'calm',L:'Calm',R:'Worried',v:t('calm')-t('worried')-(avgF-40)/12},
  {id:'frugal',L:'Frugal',R:'Comfort-seeking',v:t('frugal')-t('fancy')+((G.lsM.frugal||0)-(G.lsM.fancy||0))/tot*4},
  {id:'steady',L:'Steady',R:'Market-timing',v:t('steady')-1.5*t('timer')-G.c.panic},
  {id:'people',L:'People-first',R:'Go-it-alone',v:t('social')+t('kind')-t('solo')+G.c.friend/6},
  {id:'outdoor',L:'Outdoorsy',R:'Indoorsy',v:t('outdoor')-t('scroller')+G.c.outside/6},
  {id:'learner',L:'Curious',R:'Headline-driven',v:t('learner')-t('scroller')+G.c.puzRight/2}]}
const ARCH=[
 {name:'The Steady Builder',f:x=>x.steady+x.frugal,txt:`You tended to keep building: saving, investing and holding, whatever the headlines said.`},
 {name:'The Calm Adventurer',f:x=>x.calm+x.outdoor,txt:`You tended to answer fear by heading outside. Fresh air did a lot of your investing work.`},
 {name:'The Community Anchor',f:x=>x.people*1.2,txt:`You tended to put people first. Neighbors came to you, and you showed up for them.`},
 {name:'The Curious Experimenter',f:x=>x.learner+x.calm*0.5+(G.tags.bold||0)*0.5,txt:`You tended to treat change as an experiment: look up the data, try the new tool, learn.`},
 {name:'The Careful Guardian',f:x=>-x.calm+Math.max(0,x.steady)*0.8,txt:`You tended to feel worry strongly, and held steady anyway. That takes real courage.`},
 {name:'The Market Timer',f:x=>-x.steady*1.1,txt:`You tended to act when markets moved. Sometimes that felt safer; often it cost you the rebound.`},
 {name:'The Comfort Seeker',f:x=>-x.frugal*1.1,txt:`You tended to enjoy spending now. Comfort is nice; it also pushed freedom further away.`}];
function archetype(){const T={};traits().forEach(t=>T[t.id]=t.v);let best=ARCH[0],bs=-1e9;for(const a of ARCH){const s=a.f(T);if(s>bs){bs=s;best=a}}return best}
function habits(){const out=[];out.push(`You stopped ${G.c.pops} worries yourself; friends stopped ${G.c.helped}; ${G.c.hits} reached your house.`);
 out.push(`You went outside ${G.c.outside} times, called friends ${G.c.friend} times and wrote ${G.c.grat} gratitude notes.`);
 out.push(G.c.panic?`You sold during a market drop ${G.c.panic} time${G.c.panic>1?'s':''}.`:`You never sold during a market drop.`);
 const ls=Object.entries(G.lsM).sort((a,b)=>b[1]-a[1])[0];if(ls)out.push(`You spent most months living the ${LIFE_N[ls[0]].toLowerCase()} lifestyle.`);
 if(G.freeAt!==null)out.push(`Your stash reached 25× your spending in ${dateStr(G.freeAt)}.`);
 if(G.retiredM>=0)out.push(`You pulled the plug in ${dateStr(G.retiredM)}.`);return out}
function consequences(n){const sc=e=>Math.abs(e.after.cash-e.before.cash)+Math.abs(e.after.stash-e.before.stash)+Math.abs(e.after.spend-e.before.spend)*10+Math.abs(e.after.fear-e.before.fear)*300;
 return G.log.filter(e=>!['rosa2','plug'].includes(e.id)).sort((a,b)=>sc(b)-sc(a)).slice(0,n||3)}
function traitBars(){return traits().map(t=>{const p=clamp(50-t.v*7,4,96);return`<div class="trait"><span>${t.L}</span><div class="tl" role="img" aria-label="${t.L} versus ${t.R}: ${p<45?t.L:p>55?t.R:'balanced'}"><i style="left:${p}%"></i></div><span>${t.R}</span></div>`}).join('')}

/* ----- journal ----- */
let JTAB='log';
function openJournal(tab){if(tab)JTAB=tab;const tabs=[['log','Decisions'],['report','Report'],['lessons','Lessons'],['coll','Collection'],['blog','From the blog'],['updates','Updates'],['about','About']];
 let body='';
 if(JTAB==='log')body=G.log.length?G.log.slice().reverse().map(e=>`<div class="logrow"><b>${e.date} · ${esc(e.title)}</b><br>You chose: ${esc(e.choice)}<br><span class="sub">${esc(e.res)} Cash ${money(e.before.cash)} → ${money(e.after.cash)} · Fear ${Math.round(e.before.fear)} → ${Math.round(e.after.fear)}</span></div>`).join('')+(G.cb.length?`<h3 class="ptitle" style="margin-top:12px">Callbacks</h3>`+G.cb.slice().reverse().map(c=>`<div class="logrow"><b>${dateStr(c.m)}</b> ${esc(c.t)}</div>`).join(''):''):`<p>No decisions yet. Neighbors with a “!” will bring you some.</p>`;
 if(JTAB==='report'){body=`<p class="sub">One chapter per age. Each opens after a short 3-question thinking test.</p>`+CHAPTERS.map((c,i)=>{const st=G.chapters[i];
  return`<div class="chap ${st&&st.open?'':'locked'}"><b>Chapter ${i+1}: ${esc(c.title)}</b><br>${!st?`<span class="sub">Unlocks when Age ${i+1} ends.</span>`:st.open?`<button class="btn" data-act="chap" data-arg="${i}"><b>Read chapter</b></button>`:`<button class="btn primary" data-act="test" data-arg="${i}"><b>Take the thinking test</b><small>3 questions · 2 right to open</small></button>`}</div>`}).join('')+`<h3 class="ptitle" style="margin-top:12px">Your traits so far</h3>${traitBars()}<p><b>${archetype().name}</b>: ${esc(archetype().txt)}</p>`}
 if(JTAB==='lessons')body=G.lessons.length?G.lessons.map(id=>lessonHTML(STORY[id].lesson)).join(''):`<p>Lessons appear here after each decision.</p>`;
 if(JTAB==='coll')body=`<h3 class="ptitle">Visitors seen ${Object.keys(G.seen).length}/5</h3><div class="coll">${CRITTERS.map(c=>`<div>${G.seen[c.id]?`<b>${c.name}</b><br><span class="sub">${esc(c.fact)}</span>`:'???'}</div>`).join('')}</div>
  <h3 class="ptitle" style="margin-top:12px">Fear-fighting skills ${G.skills.length}/6</h3><div class="coll">${SKILLS.map((s,i)=>`<div>${G.skills.includes(i)?`<b>${s.n}</b><br><span class="sub">${esc(s.d)}</span>`:'Locked'}</div>`).join('')}</div>
  <h3 class="ptitle" style="margin-top:12px">Stories ${Object.keys(G.storyDone).length}/${STORIES.length} · Goals ${Object.keys(G.goalsDone).length}/${GOALS.flat().length} · Puzzles solved ${G.c.puzRight}</h3>`;
 if(JTAB==='blog')body=blogTabHTML();
 if(JTAB==='updates')body=updatesHTML();
 if(JTAB==='about')body=aboutHTML();
 openModal(`<h2 id="dlgTitle">Journal</h2><div class="tabs" role="tablist">${tabs.map(t=>`<button role="tab" aria-selected="${JTAB===t[0]}" data-act="tab" data-arg="${t[0]}">${t[1]}</button>`).join('')}</div>${body}<div class="drow"><button class="btn" data-act="close"><b>Close</b><small>Esc</small></button></div>`,
 {wide:true,on:{tab:t=>{JTAB=t;openJournal()},close:closeModal,test:i=>openTest(+i),chap:i=>openChapter(+i),fbopen:()=>openFeedback()}})}
function aboutHTML(){return`<p><b>Stash Valley</b> is a fan-made learning game inspired by Mr. Money Mustache's article “Will the AI Bubble Destroy our Retirement?” (September 25, 2026). It is not affiliated with or endorsed by Mr. Money Mustache. Ideas from the article are paraphrased; opinions are labelled as views.</p>
 <p><b>Numbers.</b> Yearly stock returns are approximate S&amp;P 500 total returns. Monthly moves follow real history (roughly) in 2008, 2009, 2020 and 2022; other months are simulated so each year still matches. Inflation uses approximate U.S. CPI. Pay, spending and taxes are simplified (“take-home pay”).</p>
 <p><b>Not financial advice.</b> The game shows how ideas work; it can't tell you what to do with real money.</p>
 <p class="sub">Built in the Learn-by-Living style: learn by running a small living world, where every choice has a visible consequence. Version ${esc(GAME_VERSION)}.</p>`}
function openTest(ch){const fixed=TESTQ[ch];const mine=G.log.filter(e=>e.age===ch&&e.alts&&e.alts.length>=2&&e.out);
 const qs=[fixed[0],fixed[1]];if(mine.length){const e=pick(mine);qs.push({q:`From your own log: in ${e.date} you chose “${e.choice}” (${e.title}). What did it lead to?`,o:[e.out,...e.alts.filter(a=>a!==e.out).slice(0,2)],why:`Your decision log recorded it: ${e.out} Tracing a choice to its result is how you learn cause and effect.`})}else qs.push(fixed[2]);
 const st={i:0,score:0};const show=()=>{const q=qs[st.i];const opts=shuffle(q.o.map((t,j)=>({t,ok:j===0})));st.opts=opts;
  const html=`<h2 id="dlgTitle">Thinking test · Chapter ${ch+1}</h2><p class="sub">Question ${st.i+1} of 3 · bias, sources, cause and effect</p><p class="dtext">${esc(q.q)}</p>${opts.map((o,j)=>`<button class="btn qopt" data-act="a" data-arg="${j}"><b>${esc(o.t)}</b></button>`).join('')}<div class="drow"><button class="btn" data-act="close"><b>Stop</b><small>Esc</small></button></div>`;
  if(MODAL&&MODAL.test)refreshModal(html);else openModal(html,{test:true,on})};
 const on={a:j=>{const ok=st.opts[+j].ok,q=qs[st.i];if(ok){st.score++;snd('tick')}else{snd('wrong');shakeModal()}
   refreshModal(`<h2 id="dlgTitle">${ok?'Right!':'Not quite.'}</h2><p class="dtext">${esc(q.why)}</p><div class="drow"><button class="btn primary" data-act="next" autofocus><b>${st.i<2?'Next question':'See result'}</b></button></div>`)},
  next:()=>{st.i++;if(st.i<3){show();return}const pass=st.score>=2;if(pass){G.chapters[ch].open=1;addBad(5);confetti(80);snd('fanfare')}
   refreshModal(`<h2 id="dlgTitle">${pass?`Chapter ${ch+1} unlocked!`:'Almost!'}</h2><p class="dtext">You got ${st.score} of 3. ${pass?'Badassity +5.':'You need 2 right. You can try again any time.'}</p><div class="drow">${pass?`<button class="btn primary" data-act="read" autofocus><b>Read the chapter</b></button>`:`<button class="btn primary" data-act="retry" autofocus><b>Try again</b></button>`}<button class="btn" data-act="close"><b>Close</b></button></div>`)},
  read:()=>openChapter(ch),retry:()=>openTest(ch),close:closeModal};
 MODAL=null;show()}
function openChapter(ch){const c=CHAPTERS[ch],as=G.as[ch],avgF=as.n?Math.round(as.fearSum/as.n):Math.round(G.fear);const mine=G.log.filter(e=>e.age===ch);
 openModal(`<h2 id="dlgTitle">Chapter ${ch+1}: ${esc(c.title)}</h2>${c.pages.map(p=>`<p>${esc(p)}</p>`).join('')}
  <h3 class="ptitle">Your numbers this age</h3><p>Average fear ${avgF} · Worries stopped ${as.pops} · Worries that reached you ${as.hits} · Times outside ${as.outside} · Sales ${as.sells}</p>
  ${mine.length?`<h3 class="ptitle">Your decisions this age</h3>${mine.map(e=>`<div class="logrow"><b>${e.date} · ${esc(e.title)}</b><br>${esc(e.choice)} → <span class="sub">${esc(e.out)}</span></div>`).join('')}`:''}
  <h3 class="ptitle">Think about it</h3><p>Which of your choices this age came from fear, and which from facts? How could you check?</p>
  <div class="drow"><button class="btn" data-act="j"><b>Back to journal</b></button><button class="btn primary" data-act="close" autofocus><b>Close</b></button></div>`,{wide:true,on:{close:closeModal,j:()=>openJournal('report')}})}

/* ----- settings & help ----- */
function openSettings(){const row=(k,label,desc)=>`<div class="toggle"><div><b>${label}</b><br><span class="sub">${desc}</span></div><button class="btn ${S[k]?'on':''}" data-act="t" data-arg="${k}" aria-pressed="${!!S[k]}"><b>${S[k]?'On':'Off'}</b></button></div>`;
 openModal(`<h2 id="dlgTitle">Settings</h2>${row('sound','Sound','Soft blips for actions and rewards.')}${row('reduce','Reduce motion','Removes confetti, shakes and edge pulses.')}${row('fewer','Pop-ups: fewer','Stories open by themselves at most every 3 minutes instead of every 90 seconds. They still wait under “Decisions waiting”.')}${row('hints','Tips','One-line tips for new players.')}
  <div class="toggle"><div><b>New game</b><br><span class="sub">Starts over with a new random map. Your current game is autosaved first.</span></div><button class="btn danger" data-act="new"><b>${NEW_ARM>performance.now()?'Click again':'New game'}</b></button></div>
  <div class="drow"><button class="btn primary" data-act="close"><b>Done</b><small>Esc</small></button></div>`,{on:{t:k=>{S[k]=!S[k];saveSettings();applySettings();openSettings()},new:()=>{if(NEW_ARM>performance.now()){autosave();NEW_ARM=0;closeModal();newGame();toast('New game! Rosa is at your fence.','good')}else{NEW_ARM=performance.now()+3000;openSettings()}},close:closeModal}})}
let NEW_ARM=0;
function applySettings(){document.body.classList.toggle('rm',!!S.reduce)}
function openHelp(){openModal(`<h2 id="dlgTitle">How to play</h2>
 <p>You are a carpenter in a small mountain town, from 2006 to 2026. Save money, invest it in an index fund, and live a good life while booms, busts and scary headlines roll through.</p>
 <ul><li><b>Worries</b> (purple creatures) walk toward your house. Click them before they arrive, or fear goes up.</li><li><b>Neighbors with a “!”</b> bring you decisions. Every choice costs something.</li><li><b>Freedom</b> = stash ÷ (25 × yearly spending). At 100% you can retire.</li><li><b>Happiness</b> is a pie: money is only one slice.</li><li>Fill the <b>next-age bar</b> and finish goals for rewards. Chests open at 25, 50 and 75%.</li></ul>
 <table class="ctl"><tr><th>Action</th><th>Mouse / touch</th><th>Keyboard</th></tr>
 <tr><td>Select, talk, stop a worry</td><td>Click / tap</td><td>F stops the nearest worry</td></tr><tr><td>Build menu</td><td>BUILD button</td><td>B</td></tr>
 <tr><td>Decisions waiting / puzzle</td><td>Buttons at bottom-left</td><td>D / P</td></tr><tr><td>Go outside · Call a friend · Gratitude</td><td>Life buttons</td><td>O · C · G</td></tr>
 <tr><td>Invest all cash</td><td>Money buttons</td><td>I</td></tr><tr><td>Pause / speed</td><td>Top bar</td><td>Space / 1 2 3</td></tr>
 <tr><td>Look at a visitor</td><td>Click it</td><td>V</td></tr><tr><td>Journal</td><td>Book icon</td><td>J</td></tr>
 <tr><td>Quick save / load</td><td>Disk / folder icons</td><td>Ctrl+S / F9</td></tr><tr><td>Close a window</td><td>Close button</td><td>Esc</td></tr></table>
 <h3 class="ptitle" style="margin-top:12px">About</h3>${aboutHTML()}
 <div class="drow"><button class="btn primary" data-act="close" autofocus><b>Got it</b></button></div>`,{wide:true,on:{close:closeModal}})}

/* ----- the end: an experiment, an ending, and your report ----- */
const ENDINGS={
 other:{t:'The Other Side of Fear',d:g=>`You stepped through. ${g.plug==='love'?'You kept working because you love it, not because you were scared.':g.plug==='part'?'You kept a little fun work and a lot of freedom.':'You chose freedom.'} Fear showed up, like it always does. You took it for a walk.`},
 omy:{t:'One More Year',d:g=>`You had enough, but fear asked for one more year. Next September, the same question will be waiting. Maybe the answer will be different.`},
 building:{t:'Still Building',d:g=>(g.plug==='retire'||g.plug==='stay')?`You pulled the plug at ${pct(g.exp.fr)} of your FI number. That's a bold experiment: you'll likely need part-time work or a much smaller budget. The good news is that you can always adjust.`:`You're ${pct(g.exp.fr)} of the way to freedom. Every month of saving moves you closer. The next boom and the next bust are both coming, and now you know how to ride them.`}};
function showEnd(){const e=G.exp;if(!e)return;const E=ENDINGS[G.ending],A=archetype(),scN={bear:'a bear market',flat:'a flat, boring year',boom:'another boom'}[e.sc];
 const W=520,H=150,pts=e.path,mn=Math.min(...pts,e.fi*0.6),mx=Math.max(...pts,e.fi);const X=i=>10+i*(W-20)/12,Y=v=>H-12-(v-mn)/(mx-mn||1)*(H-30);
 const svg=`<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;background:#0c1220;border-radius:6px" role="img" aria-label="Your stash during 2027: from ${money(e.start)} to ${money(e.end)}"><line x1="10" x2="${W-10}" y1="${Y(e.fi)}" y2="${Y(e.fi)}" stroke="#62d68f" stroke-dasharray="5 4"/><text x="${W-12}" y="${Y(e.fi)-4}" fill="#62d68f" font-size="11" text-anchor="end" font-family="monospace">FI number</text><polyline fill="none" stroke="#f2c14e" stroke-width="3" points="${pts.map((v,i)=>X(i)+','+Y(v)).join(' ')}"/><text x="12" y="16" fill="#b8c2d8" font-size="11" font-family="monospace">2027: ${scN}</text></svg>`;
 const cons=consequences(3);
 openModal(`<p class="who">THE EXPERIMENT · 2027</p><h2 id="dlgTitle" class="endtitle">${E.t}</h2><p class="dtext">In 2027 the market had ${scN} (${signed(e.ret*100,v=>v.toFixed(0)+'%')}${G.mode!=='total'?` for your ${G.mode==='ai'?'AI-stock':'world'} fund`:''}). ${esc(E.d(G))}</p>${svg}
  <div class="statgrid"><div class="stat"><small>Stash, end of 2027</small><b>${money(e.end)}</b></div><div class="stat"><small>Freedom</small><b>${pct(e.fr)}</b></div><div class="stat"><small>Happiness</small><b>${Math.round(happiness())}</b></div><div class="stat"><small>Average fear</small><b>${Math.round(G.fearN?G.fearSum/G.fearN:G.fear)}</b></div><div class="stat"><small>Badassity</small><b>${Math.round(G.bad)}</b></div><div class="stat"><small>$100k in 2006 became</small><b>${money(1000*MARKET[240])}</b></div></div>
  <h3 class="ptitle">Who you were: ${A.name}</h3><p>${esc(A.txt)}</p>${traitBars()}
  <h3 class="ptitle">Habits</h3><ul>${habits().map(h=>`<li>${esc(h)}</li>`).join('')}</ul>
  ${cons.length?`<h3 class="ptitle">Choices that mattered most</h3>${cons.map(c=>`<div class="logrow"><b>${c.date} · ${esc(c.title)}</b><br>${esc(c.choice)} → <span class="sub">${esc(c.out)}</span></div>`).join('')}`:''}
  <p class="sub">Your report chapters are in the Journal. ${Object.values(G.chapters).filter(c=>c.open).length}/5 unlocked.</p>
  <div class="drow"><button class="btn" data-act="fb"><b>Send feedback</b><small>Key K</small></button><button class="btn" data-act="j"><b>Journal</b></button><button class="btn" data-act="look"><b>Look around town</b></button><button class="btn primary" data-act="again" autofocus><b>Play again</b><small>New random map</small></button></div>`,
 {wide:true,esc:false,on:{fb:()=>openFeedback(),j:()=>openJournal('report'),look:closeModal,again:()=>{closeModal();newGame();toast('New game! Rosa is at your fence again.','good')}}})}
