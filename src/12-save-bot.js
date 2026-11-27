/* ---------- 12 SAVES (one JSON write) and the BOT TEST (many fast automated games) ---------- */
const SAVE_KEYS={auto:'sv_auto',quick:'sv_quick'};
function saveGame(slot,silent){if(BOT.on||!G)return;try{localStorage.setItem(SAVE_KEYS[slot],JSON.stringify(G));if(!silent)toast('Game saved.','good',2000)}catch(e){if(!silent)toast('Could not save: '+e.message,'bad')}}
function autosave(){saveGame('auto',true)}
function loadGame(slot){try{const raw=localStorage.getItem(SAVE_KEYS[slot]);if(!raw){toast('No quick save yet. Press Ctrl+S to make one.','bad');return false}
 if(slot==='quick')saveGame('auto',true);const d=JSON.parse(raw);if(!d||d.v!==3){toast('That save is from an older version.','bad');return false}
 if(MODAL){$('#modal').hidden=true;MODAL=null}G=d;afterLoad();toast(slot==='quick'?'Quick save loaded.':'Welcome back! Your game is restored.','good');return true}catch(e){toast('Could not load: '+e.message,'bad');return false}}
function afterLoad(){G.qAt=G.qAt||{};G.skipped=G.skipped||{};G.queue=G.queue.filter(id=>STORY[id]);G.urgentQ=G.urgentQ.filter(id=>STORY[id]);for(const k in G.calls)if(!STORY[G.calls[k]])delete G.calls[k];MARKET=buildMarket(G.seed);MAP=buildMap(G.seed);bgDirty=true;SEL=null;CUR=null;FX.parts=[];FX.floats=[];FX.bubbles=[];FX.conf=[];
 G.worries.forEach(w=>w.by=null);G.vill.forEach(v=>{v.goal=null;v.path=[]});
 if(G.ending)setTimeout(showEnd,400);else if(G.finale)setTimeout(()=>{if(!MODAL)openStory(G.storyDone.rosa2?'plug':'rosa2',{forced:true})},700)}

/* Bot test: 4 play styles, random maps, full games at high speed. Reports endings, freedom,
   pop-up rate, fear and errors, so balance is checked by numbers before people play. */
const STYLE_W={builder:{steady:2,learner:2,kind:1.5,social:1,outdoor:1,calm:1,frugal:0.5},saver:{frugal:3,steady:3,calm:1,learner:1},panicky:{timer:3,worried:2.5,scroller:1.5,fancy:1.5,solo:0.5},random:{}};
function botPick(s,ch){if(s.id==='plug'){const fr=freedom();if(G.retired)return BOT.style==='panicky'?2:0;
  if(BOT.style==='builder'||BOT.style==='saver')return fr>=1?0:2;if(BOT.style==='panicky')return 1;return Math.floor(Math.random()*ch.length)}
 const w=STYLE_W[BOT.style]||{};let best=0,bs=-1e9;ch.forEach((c,i)=>{let sc=Math.random()*(BOT.style==='random'?10:0.8);(c.tags||[]).forEach(t=>sc+=w[t]||0);if(sc>bs){bs=sc;best=i}});return best}
function botTick(dt){G.botT=(G.botT||0)+dt;if(G.botT<1)return;G.botT=0;const st=BOT.style;
 if(st==='passive'){for(const w of [...G.worries])if(Math.random()<0.06)popWorry(w,'you');if(!G.b.kiosk&&G.cash>=300&&!isConstructing('kiosk'))startBuild('kiosk');if(G.b.kiosk)G.autoInvest=true;return}
 const pp={builder:0.6,saver:0.45,panicky:0.3,random:0.4}[st];for(const w of [...G.worries])if(Math.random()<pp*0.4)popWorry(w,'you');
 if(G.m===1&&!G.lsSet){G.lsSet=1;setLifestyle(st==='saver'?'frugal':st==='panicky'?'fancy':st==='random'?pick(['frugal','normal','fancy']):'normal')}
 if(!G.b.kiosk&&G.cash>=300&&!isConstructing('kiosk'))startBuild('kiosk');
 if(G.b.kiosk&&st!=='panicky'&&!G.flags.botNoAuto)G.autoInvest=true;
 if(st==='panicky'&&G.b.kiosk){if(drawdown()<0.05&&G.cash>annualSpend()/3)invest(G.cash-annualSpend()/4);if(drawdown()>0.15&&G.stash>0&&Math.random()<0.08)sell(G.stash,'panic')}
 const wants=st==='builder'?BUILD_ORDER:st==='saver'?['kiosk','bikeshed','library','solar','garden','nailgun','aitools']:st==='random'?shuffle(BUILD_ORDER.slice()):['kiosk','cafe','nailgun','trail'];
 for(const id of wants)if(!canBuild(id)&&G.cash-costOf(id)>annualSpend()/12){startBuild(id);break}
 const th={builder:45,saver:45,panicky:60,random:40}[st],pr={builder:0.25,saver:0.2,panicky:0.1,random:0.15}[st];
 if(G.fear>th&&G.cd.outside<=0&&Math.random()<pr)actOutside();
 if(G.cd.friend<=0&&Math.random()<0.08)actFriend();if(G.cd.grat<=0&&Math.random()<0.06)actGrat();
 if(!G.retired&&freedom()>=1.05&&(st==='builder'||st==='saver'))doRetire();
 if(G.critter&&!G.seen[G.critter.type]&&Math.random()<0.3){G.seen[G.critter.type]=1;G.c.critters++}
 if(G.puzzle){const q=PUZ[G.puzzle].make(G);if(Math.random()<0.7){q.fx(G);G.c.puzRight++}else G.c.puzWrong++;G.puzzle=null;G.puzzleAt=G.t+120}
 if(G.queue.length&&Math.random()<(st==='random'?0.2:0.35))openStory(G.queue[0])}
function botRun(n,styles){n=n||25;styles=styles||['builder','saver','panicky','random','passive'];const keep=G,keepSel=SEL,keepM=MODAL;MODAL=null;BOT.on=true;const rows=[],errs=[],t0=performance.now();
 for(const st of styles)for(let i=0;i<n;i++){try{newGame(Math.floor(Math.random()*1e9));BOT.style=st;let guard=0;while(!G.ending&&guard<20000){sim(0.25);guard++}
  const pops=G.stats.popups;rows.push({st,end:G.ending||'none',fr:G.exp?G.exp.fr:freedom(),freeAt:G.freeAt!==null?yearOf(G.freeAt)+monOf(G.freeAt)/12:null,ret:G.retiredM>=0?yearOf(G.retiredM):null,
   fear:G.fearN?G.fearSum/G.fearN:0,fmax:G.fearMax||0,fhi:(G.fearHi||0)/Math.max(1,G.fearN)*100,panic:G.c.panic,pops:G.c.pops,hits:G.c.hits,popups:pops.length,mins:G.t/60,stories:Object.keys(G.storyDone).length,goals:Object.keys(G.goalsDone).length,happy:happiness(),save:JSON.stringify(G).length,age:G.age,qLeft:G.queue.length,expired:G.stats.expired||0,first:pops.length?pops[0].t:null})}
 catch(e){errs.push(`${st}: ${e.message} @ ${(e.stack||'').split('\n').slice(1,3).join(' | ')}`)}}
 BOT.on=false;G=keep;SEL=keepSel;MODAL=keepM;if(G){MARKET=buildMarket(G.seed);MAP=buildMap(G.seed)}bgDirty=true;
 const by={};rows.forEach(r=>(by[r.st]=by[r.st]||[]).push(r));const avg=(a,k)=>a.length?a.reduce((s,r)=>s+(r[k]||0),0)/a.length:0,r1=v=>Math.round(v*10)/10;
 const summary=Object.entries(by).map(([st,a])=>{const fi=a.filter(r=>r.freeAt);return{style:st,games:a.length,endOther:a.filter(r=>r.end==='other').length,endOneMoreYear:a.filter(r=>r.end==='omy').length,endBuilding:a.filter(r=>r.end==='building').length,
  avgFreedom:r1(avg(a,'fr')*100)+'%',reachedFI:fi.length,avgFIyear:r1(avg(fi,'freeAt')),retiredEarly:a.filter(r=>r.ret).length,avgFear:r1(avg(a,'fear')),maxFear:r1(avg(a,'fmax')),pctMonthsFear60:r1(avg(a,'fhi')),panicSells:r1(avg(a,'panic')),
  autoPopupsPerMin:Math.round(avg(a,'popups')/Math.max(0.01,avg(a,'mins'))*100)/100,firstPopupSec:r1(avg(a.filter(r=>r.first!==null),'first')),gameMin:r1(avg(a,'mins')),stories:r1(avg(a,'stories')),goals:r1(avg(a,'goals')),worriesHit:r1(avg(a,'hits')),happiness:Math.round(avg(a,'happy')),saveKB:r1(avg(a,'save')/1024),queueLeft:r1(avg(a,'qLeft')),expired:r1(avg(a,'expired'))}});
 return{summary,errors:errs,ms:Math.round(performance.now()-t0)}}
