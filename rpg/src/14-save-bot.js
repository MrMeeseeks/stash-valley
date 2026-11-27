/* ---------- 14 SAVES (one JSON write) and the BOT TEST (fast automated games, no walking) ---------- */
const SAVE_KEYS={auto:'svrpg_auto',quick:'svrpg_quick'};
function serializeG(){const s=Object.assign({},G);if(BATTLE){if(BATTLE.boss&&!G.bossDone[BATTLE.boss]&&!G.bossQ.includes(BATTLE.boss))s.bossQ=[BATTLE.boss,...G.bossQ];if(BATTLE.w)s.worries=[...G.worries,BATTLE.w]}return JSON.stringify(s)}
function saveGame(slot,silent){if(BOT.on||!G)return;try{localStorage.setItem(SAVE_KEYS[slot],serializeG());if(!silent)toast('Game saved.','good',2000)}catch(e){if(!silent)toast('Could not save here: '+e.message,'bad')}}
function autosave(){saveGame('auto',true)}
function loadGame(slot){try{const raw=localStorage.getItem(SAVE_KEYS[slot]);if(!raw){toast('No quick save yet. Press Ctrl+S to make one.','bad');return false}
 if(slot==='quick')saveGame('auto',true);const d=JSON.parse(raw);if(!d||d.v!==3||!d.pl){toast('That save is from another version.','bad');return false}
 if(MODAL){$('#modal').hidden=true;MODAL=null}BATTLE=null;G=d;afterLoad();toast(slot==='quick'?'Quick save loaded.':'Welcome back!','good');return true}catch(e){toast('Could not load: '+e.message,'bad');return false}}
function afterLoad(){G.qAt=G.qAt||{};G.skipped=G.skipped||{};G.bossQ=G.bossQ||[];G.queue=G.queue.filter(id=>STORY[id]);for(const k in G.calls)if(!STORY[G.calls[k]])delete G.calls[k];MARKET=buildMarket(G.seed);MAP=buildMap(G.seed);bgDirty=true;CUR=null;CAM.init=false;
 FX.parts=[];FX.floats=[];FX.bubbles=[];FX.conf=[];G.pl.path=[];G.pl.goal=null;G.vill.forEach(v=>{v.goal=null;v.path=[];v.tgt=null});
 renderBG();buildGrid();bgDirty=false;
 if(G.ending)setTimeout(showEnd,400);else setTimeout(()=>{if(!MODAL)tryAutoOpen()},700)}

/* Bot test: each bot season = quests, battles, activities, money moves, then sleep. */
const STYLE_W={builder:{steady:2,learner:2,kind:1.5,social:1,outdoor:1,calm:1,frugal:0.5},saver:{frugal:3,steady:3,calm:1,learner:1},panicky:{timer:3,worried:2.5,scroller:1.5,fancy:1.5,solo:0.5},random:{},passive:{}};
function botPick(s,ch){if(s.id==='plug'){const fr=freedom();if(G.retired)return BOT.style==='panicky'?2:0;
  if(BOT.style==='builder'||BOT.style==='saver')return fr>=1?0:2;if(BOT.style==='panicky')return 1;return Math.floor(Math.random()*ch.length)}
 const w=STYLE_W[BOT.style]||{};let best=0,bs=-1e9;ch.forEach((c,i)=>{let sc=Math.random()*(BOT.style==='random'||BOT.style==='passive'?10:0.8);(c.tags||[]).forEach(t=>sc+=w[t]||0);if(sc>bs){bs=sc;best=i}});return best}
function botSeason(){const st=BOT.style;
 if(G.season===0&&!G.lsSet){G.lsSet=1;setLifestyle(st==='saver'?'frugal':st==='panicky'?'fancy':st==='random'?pick(['frugal','normal','fancy']):'normal')}
 if(!G.b.kiosk&&G.cash>=costOf('kiosk'))G.b.kiosk=1;
 if(G.b.kiosk&&st!=='panicky')G.autoInvest=true;
 if(st==='panicky'&&G.b.kiosk){if(drawdown()<0.05&&G.cash>annualSpend()/3)invest(G.cash-annualSpend()/4);if(drawdown()>0.15&&G.stash>0&&Math.random()<0.4)sell(G.stash,'panic')}
 const wants=st==='builder'?BUILD_ORDER:st==='saver'?['kiosk','bikeshed','library','solar','garden','nailgun','aitools']:st==='random'?shuffle(BUILD_ORDER.slice()):st==='passive'?['kiosk']:['kiosk','cafe','nailgun','trail'];
 for(const id of wants)if(!canBuild(id)&&G.cash-costOf(id)>annualSpend()/12){G.cash-=costOf(id);finishBuild(id);break}
 const qp={builder:1,saver:1,panicky:0.9,random:0.7,passive:0.3}[st];for(const id of [...G.queue])if(Math.random()<qp)openStory(id);
 const fp={builder:0.9,saver:0.8,panicky:0.6,random:0.6,passive:0.25}[st];for(const w of [...G.worries])if(Math.random()<fp)startBattle(w);
 if(G.puzzle&&st!=='passive'){const q=PUZ[G.puzzle].make(G);if(Math.random()<0.7){q.fx(G);G.c.puzRight++}else G.c.puzWrong++;G.flags['pz_'+G.puzzle]=1;G.puzzle=null}
 if(G.critter&&!G.seen[G.critter.type]&&Math.random()<0.6){G.seen[G.critter.type]=1;G.c.critters++;G.critter=null}
 const plan={builder:['hike','coffee','overtime','read','garden','river'],saver:['overtime','river','read','overtime'],panicky:['overtime','coffee','overtime'],random:Object.keys(ACTS),passive:['river']}[st];
 let guard=0;while(G.energy>0&&guard++<12){const ok=plan.filter(a=>actAvail(a));if(!ok.length||(st==='passive'&&Math.random()<0.5))break;doAct(st==='random'?pick(ok):ok[guard%ok.length])}
 if(G.gratS!==G.season&&st!=='panicky'&&st!=='passive'){G.gratS=G.season;addPie('grat',1.5);addFear(-calmBy('grat'));G.c.grat++}
 if(!G.retired&&freedom()>=1.05&&(st==='builder'||st==='saver'))doRetire();
 for(const w of [...G.worries])if(Math.random()<0.5)hitHouse(w);
 endSeason()}
function actAvail(a){if(a==='overtime')return!G.retired;if(a==='hike')return!!G.b.trail;if(a==='bike')return!!G.b.bikeshed;if(a==='read')return!!G.b.library;if(a==='garden')return!!G.b.garden;if(a==='coffee')return!!G.b.cafe;if(a==='volunteer')return!!G.b.townhall;return true}
function botRun(n,styles){n=n||25;styles=styles||['builder','saver','panicky','random','passive'];const keep=G,keepM=MODAL;MODAL=null;BOT.on=true;const rows=[],errs=[],t0=performance.now();
 for(const st of styles)for(let i=0;i<n;i++){try{BATTLE=null;newGame(Math.floor(Math.random()*1e9));buildGrid();BOT.style=st;startSeason();let guard=0;while(!G.ending&&guard++<120){botSeason();let g2=0;while(G.bossQ.length&&!G.finale&&g2++<5)tryAutoOpen()}
  rows.push({st,end:G.ending||'none',fr:G.exp?G.exp.fr:freedom(),freeAt:G.freeAt!==null?yearOf(G.freeAt)+monOf(G.freeAt)/12:null,ret:G.retiredM>=0?yearOf(G.retiredM):null,fear:G.fearN?G.fearSum/G.fearN:0,fmax:G.fearMax||0,
   wins:G.wins||0,losses:G.losses||0,bosses:Object.keys(G.bossDone).length,seasons:G.season,stories:Object.keys(G.storyDone).length,expired:G.stats.expired||0,goals:Object.keys(G.goalsDone).length,lv:level(),happy:happiness(),panic:G.c.panic,save:JSON.stringify(G).length})}
 catch(e){errs.push(`${st}: ${e.message} @ ${(e.stack||'').split('\n').slice(1,3).join(' | ')}`)}}
 BOT.on=false;BATTLE=null;G=keep;MODAL=keepM;if(G){MARKET=buildMarket(G.seed);MAP=buildMap(G.seed)}bgDirty=true;
 const by={};rows.forEach(r=>(by[r.st]=by[r.st]||[]).push(r));const avg=(a,k)=>a.length?a.reduce((s,r)=>s+(r[k]||0),0)/a.length:0,r1=v=>Math.round(v*10)/10;
 const summary=Object.entries(by).map(([st,a])=>{const fi=a.filter(r=>r.freeAt);return{style:st,games:a.length,endOther:a.filter(r=>r.end==='other').length,endOneMoreYear:a.filter(r=>r.end==='omy').length,endBuilding:a.filter(r=>r.end==='building').length,
  avgFreedom:r1(avg(a,'fr')*100)+'%',reachedFI:fi.length,avgFIyear:r1(avg(fi,'freeAt')),retiredEarly:a.filter(r=>r.ret).length,avgFear:r1(avg(a,'fear')),maxFear:r1(avg(a,'fmax')),battlesWon:r1(avg(a,'wins')),battlesLost:r1(avg(a,'losses')),bosses:r1(avg(a,'bosses')),
  seasons:r1(avg(a,'seasons')),stories:r1(avg(a,'stories')),expired:r1(avg(a,'expired')),goals:r1(avg(a,'goals')),level:r1(avg(a,'lv')),happiness:Math.round(avg(a,'happy')),panicSells:r1(avg(a,'panic')),saveKB:r1(avg(a,'save')/1024)}});
 return{summary,errors:errs,ms:Math.round(performance.now()-t0)}}
