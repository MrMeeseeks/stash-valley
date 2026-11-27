/* ---------- 10 DIALOGS: every pop-up pauses play; focus stays inside; Esc closes ---------- */
let lastFocus=null;
function openModal(html,o){o=o||{};lastFocus=document.activeElement;MODAL=o;const d=$('#dlg');d.className='dlg'+(o.wide?' wide':'');d.innerHTML=html;$('#modal').hidden=false;
 fillIcons(d);d.querySelectorAll('canvas[data-p]').forEach(c=>drawPortrait(c,c.dataset.p));d.scrollTop=0;
 setTimeout(()=>{const f=d.querySelector('[autofocus]')||d.querySelector('button:not([disabled])');if(f)f.focus({preventScroll:true});d.scrollTop=0},30)}
function closeModal(){$('#modal').hidden=true;const o=MODAL;MODAL=null;if(lastFocus&&lastFocus.focus&&document.contains(lastFocus))lastFocus.focus();if(o&&o.onClose)o.onClose();setTimeout(()=>{if(G&&!MODAL)tryAutoOpen()},50)}
function refreshModal(html){const d=$('#dlg');d.innerHTML=html;fillIcons(d);d.querySelectorAll('canvas[data-p]').forEach(c=>drawPortrait(c,c.dataset.p));d.scrollTop=0;setTimeout(()=>{const f=d.querySelector('[autofocus]')||d.querySelector('button:not([disabled])');if(f)f.focus({preventScroll:true});d.scrollTop=0},30)}
function shakeModal(){if(reduced())return;const d=$('#dlg');d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake')}
const portrait=id=>`<canvas class="portrait" data-p="${id}" width="48" height="57" aria-hidden="true"></canvas>`;
function snap(){return{cash:G.cash,stash:G.stash,fear:G.fear,happy:happiness(),bad:G.bad,spend:annualSpend(),pay:G.retired?0:annualPay()}}
function diffLine(a,b){const out=[],add=(n,d,f,good)=>{if(Math.abs(d)<0.5)return;const up=d>0;out.push(`<span class="${(up===good)?'up':'dn'}">${n} ${signed(d,f)}</span>`)};
 add('Cash',b.cash-a.cash,money,true);add('Stash',b.stash-a.stash,money,true);add('Spending/yr',b.spend-a.spend,money,false);add('Pay/yr',b.pay-a.pay,money,true);
 add('Fear',b.fear-a.fear,v=>Math.round(v),false);add('Happiness',b.happy-a.happy,v=>Math.round(v),true);add('Badassity',b.bad-a.bad,v=>Math.round(v),true);
 return out.length?`<div class="fxline" aria-label="What changed">${out.join('')}</div>`:''}
function lessonHTML(l){if(!l)return'';return`<div class="lesson"><div class="ln">Lesson · ${esc(l.n)}</div><p>${esc(l.t)}</p>${l.ex?`<p class="ex">${esc(l.ex)}</p>`:''}${l.view?`<p class="view"><b>Other views:</b> ${esc(l.view)}</p>`:''}</div>`}

/* ----- stories ----- */
function openStory(id,o){o=o||{};const s=STORY[id];if(!s||G.storyDone[id])return;
 if((id==='nailgun'&&G.b.nailgun)||(id==='solar'&&G.b.solar)||(id==='ai'&&G.b.aitools)){G.storyDone[id]=true;dropStory(id);return}
 if(o.auto){G.lastAuto=G.t;G.stats.popups.push({t:G.t,src:s.urgent?'urgent':'story'})}
 G.urgentQ=G.urgentQ.filter(q=>q!==id);if(!G.queue.includes(id)&&!s.finale){G.queue.unshift(id);G.qAt[id]=G.m}
 const ch=typeof s.choices==='function'?s.choices(G):s.choices;
 if(BOT.on){applyChoice(s,ch,botPick(s,ch));afterStory(s);return}
 CUR={id,ch,chosen:-1,o};snd('chime');
 const who=s.who?P[s.who]:null;
 const html=`<div class="dhead">${s.who?portrait(s.who):''}<div><div class="who">${who?esc(who.name.toUpperCase())+' · '+esc(who.trait):''}</div><h2 id="dlgTitle">${esc(tx(s.title))}</h2></div></div>
  <p class="dtext">${esc(tx(s.text))}</p><div class="choices">${ch.map((c,i)=>`<button class="choice" data-act="ch" data-arg="${i}"><b>${esc(tx(c.t))}</b><small>${esc(tx(c.n))}</small></button>`).join('')}</div>
  ${s.finale?'':`<p class="sub" style="margin-top:10px">Not ready? Press Esc to decide later. Every choice costs something; none is “the right one”.</p>`}`;
 openModal(html,{esc:!s.finale,onEsc:()=>{CUR=null;closeModal()},on:{ch:i=>{if(CUR.chosen>=0)return;CUR.chosen=+i;const d=applyChoice(s,ch,+i);
   refreshModal(`<div class="dhead">${s.who?portrait(s.who):''}<div><div class="who">YOU CHOSE</div><h2 id="dlgTitle">${esc(tx(ch[+i].t))}</h2></div></div><p class="result">${esc(tx(ch[+i].res))}</p>${diffLine(d.before,d.after)}${lessonHTML(s.lesson)}<div class="drow"><button class="btn primary" data-act="cont" autofocus><b>Continue</b><small>Enter</small></button></div>`);
   snd('tick');if(d.after.happy>d.before.happy+2||d.after.bad>d.before.bad)confetti(30)},
  cont:()=>{CUR=null;closeModal();afterStory(s)}}})}
function dropStory(id){G.queue=G.queue.filter(q=>q!==id);G.urgentQ=G.urgentQ.filter(q=>q!==id);for(const k in G.calls)if(G.calls[k]===id)delete G.calls[k]}
function applyChoice(s,ch,i){const c=ch[i],before=snap();if(c.fx)c.fx(G);(c.tags||[]).forEach(t=>G.tags[t]=(G.tags[t]||0)+1);
 G.storyDone[s.id]=true;dropStory(s.id);const after=snap();
 G.log.push({m:G.m,date:dateStr(G.m),age:Math.min(G.age,4),id:s.id,title:tx(s.title),choice:tx(c.t),res:tx(c.res),out:c.out||tx(c.res),alts:ch.filter((x,j)=>j!==i).map(x=>x.out||tx(x.res)),before,after});
 if(s.lesson&&!G.lessons.includes(s.id))G.lessons.push(s.id);return{before,after}}
function afterStory(s){if(s.next)openStory(s.next,{forced:true});else if(s.after)s.after()}
function openDecisions(){if(!G.queue.length)return;if(G.queue.length===1){openStory(G.queue[0]);return}
 openModal(`<h2 id="dlgTitle">Decisions waiting</h2><p class="sub">Neighbors who want to talk. Open one whenever you're ready.</p><div class="choices">${G.queue.map(id=>{const s=STORY[id];return`<button class="choice" data-act="open" data-arg="${id}"><b>${esc(tx(s.title))}</b><small>${s.who?esc(P[s.who].name):''}</small></button>`}).join('')}</div><div class="drow"><button class="btn" data-act="close"><b>Later</b><small>Esc</small></button></div>`,
 {on:{open:id=>{closeModal();openStory(id)},close:closeModal}})}

/* ----- build menu ----- */
function openBuild(){if(G.finale)return;G.lastBuildMenuT=G.t;let h=`<h2 id="dlgTitle">Build</h2><p class="sub">Cash: <b class="gold">${money(G.cash)}</b>. Every building changes your town and teaches an idea. Demolish refunds half.</p><div class="bgrid">`;
 for(const id of BUILD_ORDER){const B=BUILD[id],why=canBuild(id),locked=G.age<B.age;
  h+=`<div class="bcard ${locked?'locked':''}"><h4>${esc(B.name)}${G.b[id]?' ✓':''}</h4><p class="eff">${esc(B.eff)}</p><p>${esc(B.teach)}</p>${G.b[id]?`<p class="ok">Built</p>`:locked?`<p>Unlocks in Age ${B.age+1}: ${esc(AGES[B.age].name)}</p>`:`<button class="btn primary" data-act="build" data-arg="${id}" ${why?'disabled':''}><b>Build · ${money(costOf(id))}</b><small>${esc(why||'Takes a few seconds')}</small></button>`}</div>`}
 openModal(h+`</div><div class="drow"><button class="btn" data-act="close"><b>Close</b><small>Esc</small></button></div>`,{wide:true,on:{build:id=>{if(startBuild(id))closeModal()},close:closeModal}})}

/* ----- puzzles ----- */
function openPuzzle(){if(!G.puzzle)return;const pz=PUZ[G.puzzle],q=pz.make(G);G.flags['pz_'+pz.id]=1;
 const opts=shuffle(q.opts.map((t,i)=>({t,ok:i===0})));
 openModal(`<div class="dhead">${portrait(pz.who)}<div><div class="who">${esc(P[pz.who].name.toUpperCase())} · USES YOUR REAL NUMBERS</div><h2 id="dlgTitle">${esc(pz.btn)}</h2></div></div><p class="dtext">${esc(q.q)}</p>${opts.map((o,i)=>`<button class="btn qopt" data-act="ans" data-arg="${i}"><b>${esc(o.t)}</b></button>`).join('')}<p class="sub">Right answer: ${esc(q.rew)}${G.streak?` · Streak ${G.streak}: bonus Badassity +${G.streak}`:''}</p><div class="drow"><button class="btn" data-act="skip"><b>Skip</b><small>Costs nothing</small></button></div>`,
 {puz:true,on:{ans:i=>{const ok=opts[+i].ok;G.puzzle=null;G.puzzleAt=G.t+120;
   if(ok){G.c.puzRight++;q.fx(G);if(G.streak)addBad(G.streak);G.streak=Math.min(G.streak+1,3);snd('fanfare');confetti(60)}else{G.c.puzWrong++;G.streak=0;snd('wrong');shakeModal()}
   refreshModal(`<h2 id="dlgTitle">${ok?'Right!':'Not quite. Here is how it works:'}</h2><p class="dtext">${esc(q.why)}</p>${ok?`<p class="ok"><b>${esc(q.rew)}</b></p>`:`<p class="sub">The answer was <b>${esc(q.opts[0])}</b>. No penalty. Another question will come later.</p>`}<div class="drow"><button class="btn primary" data-act="close" autofocus><b>Continue</b></button></div>`)},
  skip:()=>{G.puzzle=null;G.puzzleAt=G.t+120;closeModal()},close:closeModal}})}

/* ----- legendary visitor ----- */
function openCritter(){const c=G.critter;if(!c)return;const C=CRITTERS.find(x=>x.id===c.type),first=!G.seen[c.type];
 if(first){G.seen[c.type]=1;G.c.critters++;addBad(5);addFear(-5);confetti(50)}
 openModal(`<div class="dhead">${portrait('critter:'+c.type)}<div><div class="who">A SIGHTING · ${Object.keys(G.seen).length}/5 SEEN</div><h2 id="dlgTitle">${C.name}</h2></div></div><p class="dtext">${esc(C.fact)}</p>${first?`<p class="ok"><b>First sighting! Badassity +5 · Fear −5</b></p>`:''}<div class="drow"><button class="btn primary" data-act="close" autofocus><b>Back to town</b></button></div>`,{on:{close:closeModal}})}
