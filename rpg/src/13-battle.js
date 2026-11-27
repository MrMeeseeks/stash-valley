/* ---------- 13 FEAR BATTLES: your moves are the article's six ways to fight fear ---------- */
let BATTLE=null;
const LV_T=[0,10,25,45,70,100,135,175,220,270,330];
function level(){let l=1;for(let i=1;i<LV_T.length;i++)if(G.bad>=LV_T[i])l=i+1;return l}
const power=()=>Math.round(6+1.5*(level()-1));
const BOSSES={
 crash08:{name:'The Great Crash',dread:60,atk:11,col:'#3a2a8a',intro:`Red arrows swirl into a storm over your street. Dana is shouting: "Sell before it hits zero!"`,worst:`Worst case: big paper losses for a few years. The whole market has never gone to zero.`},
 covid:{name:'Pandemic Panic',dread:55,atk:10,col:'#8a2a5a',intro:`The town is shut and stocks just fell fast. The worry fills the sky.`,worst:`Worst case: hard months at home. Health first. The market recovered within months.`},
 bear22:{name:'The Bear Market',dread:55,atk:9,col:'#6a3a2a',intro:`Prices are rising and stocks keep sliding. A bear-shaped worry growls at your door.`,worst:`Worst case: a long slide. Bear markets end, and buying during them has paid off before.`},
 aibubble:{name:'The AI Bubble',dread:80,atk:12,col:'#4a3ab8',intro:`The biggest worry of 2026 floats over town, glowing: "This time is different!"`,worst:`Worst case: a bear market. Stocks fall, then recover, as after 2008. You own the whole market, so you don't have to guess.`}};
const TAUNTS=['What if it all goes wrong?','Everyone on TV agrees with me!','This time is different!','You could lose everything!','Check the news again!','Are you sure you saved enough?'];
const MOVES=[
 {id:'face',n:'Face it',d:()=>`Deal ${power()} dread`},
 {id:'breathe',n:'Breathe',d:()=>`Fear −10`},
 {id:'history',skill:0,n:'Know your history',d:()=>`Deal ${Math.round(power()*1.3)} dread`},
 {id:'identify',skill:1,n:'Identify the fear',d:()=>`Name the worst case. Your hits do 60% more.`},
 {id:'action',skill:2,n:'Take action',d:()=>`Deal ${Math.round(power()*1.2+4)} dread`},
 {id:'tune',skill:3,n:'Tune out the noise',d:()=>`Block its next 2 attacks`},
 {id:'positive',skill:4,n:'Positive behaviors',d:()=>`Fear −15 · deal ${Math.round(power()*0.5)}`},
 {id:'people',skill:5,n:'Positive people',d:()=>G.pie.rel>=6?`A friend helps: deal ${Math.round(power()*1.6)}`:`Needs Relationships 6+`},
 {id:'run',n:'Walk away',d:()=>`Leave. Fear +3`}];
function availMoves(){const B=BATTLE,out=[];
 if(B.story&&!B.decided){const ch=typeof B.story.choices==='function'?B.story.choices(G):B.story.choices;ch.forEach((c,i)=>out.push({dec:i,n:tx(c.t),d:()=>tx(c.n)}))}
 for(const m of MOVES){if(m.skill!==undefined&&!hasSkill(m.skill))continue;if(m.id==='run'&&B.boss)continue;out.push(m)}return out}
const worstOf=B=>B.w?B.w.worst:BOSSES[B.boss].worst;
function startBattle(w){if(BATTLE||MODAL||G.finale)return;const i=G.worries.indexOf(w);if(i>=0)G.worries.splice(i,1);
 BATTLE={w,name:`“${w.text}”`,dread:w.dread,max:w.dread,atk:w.atk,col:w.col,exposed:false,shield:0,log:[`A worry blocks your path: “${w.text}”`],boss:null,story:null,decided:true,turns:0};
 if(BOT.on){botBattle();return}snd('horn');renderBattle(true)}
function startBoss(id){const B0=BOSSES[id];if(!B0||G.bossDone[id])return;const s=STORY[id]&&!G.storyDone[id]?STORY[id]:null;
 BATTLE={w:null,name:B0.name,dread:B0.dread,max:B0.dread,atk:B0.atk,col:B0.col,exposed:false,shield:0,log:[B0.intro],boss:id,story:s,decided:!s,turns:0};
 G.stats.popups.push({t:G.season,src:'boss'});if(BOT.on){botBattle();return}snd('boss');renderBattle(true)}
function drawFoe(el,B){const c=el.getContext('2d');c.imageSmoothingEnabled=false;const o=document.createElement('canvas');o.width=24;o.height=20;const x=o.getContext('2d');
 drawWorry(x,{x:12,y:17,id:1,col:B.col},performance.now()/1000);if(B.boss){x.fillStyle='#f2c14e';x.fillRect(8,4,8,2);x.fillRect(8,2,2,2);x.fillRect(11,1,2,3);x.fillRect(14,2,2,2)}c.clearRect(0,0,el.width,el.height);c.drawImage(o,0,0,el.width,el.height)}
function renderBattle(first){const B=BATTLE;if(!B)return;const ms=availMoves(),calm=Math.round(100-G.fear);
 const html=`<div class="bhead"><canvas class="foe" width="96" height="80" aria-hidden="true"></canvas><div class="bstat"><div class="who">${B.boss?'BOSS WORRY':'WORRY'}${B.exposed?' · EXPOSED':''}</div><h2 id="dlgTitle">${esc(B.name)}</h2>
  <div class="hpbar"><i style="width:${(B.dread/B.max*100).toFixed(0)}%"></i></div><small>Dread ${B.dread} / ${B.max}</small></div></div>
  <div class="bhead me">${portrait('you')}<div class="bstat"><div class="who">YOU · LEVEL ${level()} · POWER ${power()}</div><div class="hpbar calm"><i style="width:${calm}%"></i></div><small>Calm ${calm} / 100 · fear ${Math.round(G.fear)}${B.shield?` · ${B.shield} attacks blocked`:''}</small></div></div>
  <div class="blog" aria-live="polite">${B.log.slice(-3).map(l=>`<p>${esc(l)}</p>`).join('')}</div>
  ${B.exposed?`<p class="reframe"><b>The worst case:</b> ${esc(worstOf(B))}</p>`:''}
  ${B.story&&!B.decided?`<p class="decide"><b>Decide what to do with your stash.</b> This fight can't end until you choose. Stash: ${money(G.stash)} · Cash: ${money(G.cash)}</p>`:''}
  <div class="moves">${ms.map((m,i)=>`<button class="btn mv ${m.dec!==undefined?'primary':''}" data-act="mv" data-arg="${i}" ${m.id==='people'&&G.pie.rel<6?'disabled':''} ${m.id==='face'?'autofocus':''}><b><span class="kbd">${i+1}</span> ${esc(m.n)}</b><small>${esc(m.d())}</small></button>`).join('')}</div>`;
 const on={mv:i=>useMove(+i)};
 if(first)openModal(html,{wide:true,esc:false,battle:true,on});else refreshModal(html);
 const f=$('#dlg canvas.foe');if(f)drawFoe(f,B)}
function useMove(i){const B=BATTLE;if(!B)return;const m=availMoves()[i];if(!m||(m.id==='people'&&G.pie.rel<6))return;B.turns++;
 if(m.dec!==undefined){decide(m.dec);return}
 const mult=B.exposed?1.6:1;let dmg=0,msg='';
 switch(m.id){case'face':dmg=power();msg='You face it head-on.';break;
  case'breathe':addFear(-10);msg='You breathe in for four, out for six. Fear −10.';break;
  case'history':dmg=power()*1.3;msg='You remember: this fear is older than this problem.';break;
  case'identify':if(!B.exposed){B.exposed=true;msg='You name the worst case out loud. It shrinks.';if(!BOT.on)FX.bubbles.push({x:G.pl.x,y:G.pl.y-30,t:worstOf(B),life:4})}else msg='You already see it clearly.';dmg=power()*0.5;break;
  case'action':dmg=power()*1.2+4;msg='You do something useful about it.';break;
  case'tune':B.shield=2;msg='You turn off the news. Its next 2 attacks miss.';break;
  case'positive':addFear(-15);dmg=power()*0.5;msg='You go for a run and cook a real dinner. Fear −15.';break;
  case'people':dmg=power()*1.6;msg=`${pick(['Rosa','Marcus','Kit','June','Priya'])} shows up to help!`;break;
  case'run':endBattle('run');return}
 dmg=Math.round(dmg*mult);if(dmg){B.dread=Math.max(B.story&&!B.decided?1:0,B.dread-dmg);msg+=` −${dmg} dread.`}B.log.push(msg);if(!BOT.on)snd(dmg?'hit':'tick');
 if(B.dread<=0){endBattle('win');return}worryTurn()}
function decide(i){const B=BATTLE,s=B.story,ch=typeof s.choices==='function'?s.choices(G):s.choices,c=ch[i];
 applyChoice(s,ch,i);B.decided=true;B.choice=c;B.log.push(`You chose: ${tx(c.t)}. ${tx(c.res)}`);
 if((c.tags||[]).includes('timer')&&/sell/i.test(tx(c.t))){endBattle('sold');return}
 const dmg=Math.round(power()*2.2*(B.exposed?1.6:1));B.dread=Math.max(0,B.dread-dmg);B.log.push(`Holding steady hits hard: −${dmg} dread.`);if(!BOT.on)snd('hit');
 if(B.dread<=0){endBattle('win');return}worryTurn()}
function worryTurn(){const B=BATTLE;
 if(B.shield>0){B.shield--;B.log.push(`${B.name} shouts, but you aren't listening.`)}
 else{const f=B.atk*resist();addFear(B.atk);B.log.push(`${B.name}: "${pick(TAUNTS)}" Fear +${Math.round(f)}.`);if(G.fear>=100){endBattle('lose');return}}
 if(!BOT.on)renderBattle()}
function endBattle(r){const B=BATTLE;BATTLE=null;let title='',body='',lesson='';
 if(r==='win'){const xp=Math.round(3+B.max/10)+(B.boss?10:0);addBad(xp);addFear(-4);G.c.pops++;G.as[ageI()].pops++;G.wins=(G.wins||0)+1;if(B.boss)G.bossDone[B.boss]=1;
  title=B.boss?`You beat ${B.name}!`:'Worry defeated!';body=`${worstOf(B)} Badassity +${xp}.`;if(B.story)lesson=lessonHTML(B.story.lesson);if(!BOT.on){confetti(B.boss?120:40);snd('fanfare')}}
 else if(r==='sold'){G.bossDone[B.boss]=1;title='The worry left… with part of your stash.';body=`You sold to make the fear stop. ${B.story?tx(B.choice.out||''):''}`;lesson=lessonHTML(B.story.lesson);if(!BOT.on)snd('low')}
 else if(r==='lose'){G.fear=85;G.losses=(G.losses||0)+1;if(B.w){pushAway(B.w);G.worries.push(B.w)}title='You ran home in a panic.';body='Fear is at 85. Rest, see friends, and come back stronger.';
  if(B.boss&&B.story&&!B.decided){title='You ran home shaking.';body='The decision about your stash still waits. Take a breath and decide calmly.'}else if(B.boss)G.bossDone[B.boss]=1;if(!BOT.on)snd('wrong')}
 else if(r==='run'){addFear(3);if(B.w){pushAway(B.w);G.worries.push(B.w)}title='You walked away.';body='The worry is still out there, walking toward your house.'}
 checkGoals();if(BOT.on){if(r==='lose'&&B.boss&&B.story&&!G.storyDone[B.story.id])openStory(B.story.id);return}
 const reopen=r==='lose'&&B.boss&&B.story&&!G.storyDone[B.story.id]?B.story.id:null;
 refreshModal(`<p class="who">${r==='win'?'VICTORY':r==='sold'?'YOU SOLD':r==='run'?'RETREAT':'DEFEAT'}</p><h2 id="dlgTitle">${esc(title)}</h2><p class="dtext">${esc(body)}</p>${lesson}<div class="drow"><button class="btn primary" data-act="done" autofocus><b>Continue</b><small>Enter</small></button></div>`);
 MODAL.on={done:()=>{closeModal();if(reopen)setTimeout(()=>openStory(reopen,{forced:true}),60)}};MODAL.esc=true;MODAL.onEsc=MODAL.on.done}
function pushAway(w){const a=Math.atan2(w.y-G.pl.y,w.x-G.pl.x)||0;w.x=clamp(G.pl.x+Math.cos(a)*48,0,PW);w.y=clamp(G.pl.y+Math.sin(a)*48,50,PH)}
function botBattle(){let guard=0;while(BATTLE&&guard++<60){const B=BATTLE,ms=availMoves();let i=-1;
 if(B.story&&!B.decided){const ch=typeof B.story.choices==='function'?B.story.choices(G):B.story.choices;decide(botPick(B.story,ch));continue}
 const idx=id=>ms.findIndex(m=>m.id===id);
 if(BOT.style==='panicky'&&!B.boss&&Math.random()<0.25)i=idx('run');
 else if(!B.exposed&&idx('identify')>=0)i=idx('identify');
 else if(G.fear>72&&!B.healed&&idx('positive')>=0)i=idx('positive');else if(G.fear>82&&!B.healed)i=idx('breathe');
 else{let best=-1,bd=-1;ms.forEach((m,j)=>{const d={face:1,history:1.3,action:1.25,people:G.pie.rel>=6?1.6:0}[m.id]||0;if(d>bd){bd=d;best=j}});i=best}
 if(i<0)i=0;const m=ms[i];B.healed=!!m&&(m.id==='breathe'||m.id==='positive');useMove(i)}
 if(BATTLE)endBattle('run')}
