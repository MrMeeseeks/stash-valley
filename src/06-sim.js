/* ---------- 06 WORLD SIM: fixed steps, life happens without the player ---------- */
function sim(dt){
 if(!G||G.finale||G.ending)return;
 G.t+=dt;
 for(const k in G.cd)if(G.cd[k]>0)G.cd[k]=Math.max(0,G.cd[k]-dt);
 for(const c of G.cons)c.t+=dt;
 const done=G.cons.filter(c=>c.t>=c.dur);
 if(done.length){G.cons=G.cons.filter(c=>c.t<c.dur);done.forEach(c=>finishBuild(c.id))}
 G.mt+=dt;const ms=MONTH_SEC[ageI()];
 while(G.mt>=ms){G.mt-=ms;monthTick();if(G.finale||G.ending)return}
 if(!G.storyDone.rosa&&!G.skipped.rosa&&G.t>=25)triggerStory('rosa');
 if(G.t>=50&&(G.storyDone.rosa||G.skipped.rosa))blogTick();
 worrySpawn(dt);updateWorries(dt);updateVillagers(dt);updateAvatar(dt);updateFrogs(dt);updateDog(dt);updateBirds(dt);updateCritter(dt);
 checkChests();tryAutoOpen();puzzleTick();
 G.gT=(G.gT||0)+dt;if(G.gT>=0.5){G.gT=0;checkGoals()}
 if(BOT.on)botTick(dt);
}
const vById=id=>id==='you'?G.avatar:G.vill.find(v=>v.id===id);
const darkness=()=>{const p=(G.t%36)/36;return p<0.62?0:p<0.72?(p-0.62)*5:p<0.9?0.5:(1-p)*5};
function bankSpot(){const y=pick([8,9,10,11,12,15,16,17,18,19]);const rx=MAP.river[y-3];return{x:(rx-1)*TS+rnd(3,13),y:y*TS+rnd(5,14)}}
function roadSpot(){return{x:rnd(2,34)*TS+8,y:14*TS+8+rnd(-3,3)}}
function routeTo(v,tx,ty){const RY=14*TS+8,LY=24*TS+8;v.path=[];
 if(Math.abs(v.y-ty)<24){v.path.push([tx,v.y],[tx,ty]);return}
 const ry=(v.y>RY+40&&ty>RY+40)?LY:RY;v.path.push([v.x,ry],[tx,ry],[tx,ty])}
function stepWalker(v,dt,speed){if(!v.path.length)return false;const[tx,ty]=v.path[0];const dx=tx-v.x,dy=ty-v.y,d=Math.hypot(dx,dy),s=speed*dt;
 if(d<=s){v.x=tx;v.y=ty;v.path.shift()}else{v.x+=dx/d*s;v.y+=dy/d*s;if(Math.abs(dx)>0.3)v.dir=dx<0?-1:1}
 v.ft+=dt;if(v.ft>0.16){v.ft=0;v.fr^=1}return true}
function doorFor(id){if(id==='workshop')return WS_DOOR;if(BUILD[id]&&G.b[id]&&BUILD[id].plot)return plotDoor(BUILD[id].plot);return null}

/* ----- worries: fears walk in from 8 sides, with a warning first ----- */
function worryGap(){let g=20*(G.b.library?1.35:1)*(G.flags.tunedOut?1.15:1)*(hasSkill(3)?1.15:1)*(G.flags.newsJunkie?0.85:1)*(drawdown()>=0.15?0.55:1)*rnd(0.8,1.2);return Math.max(7,g)}
function worrySpawn(dt){
 G.nextWorry-=dt;
 if(G.nextWorry<=6&&!G.warn){G.warn={s:Math.floor(Math.random()*8),t:6};if(!BOT.on){if(G.c.pops<4)toast(`A worry is coming from ${SIDES[G.warn.s].n}!`,'bad',3500);snd('horn')}}
 if(G.warn)G.warn.t-=dt;
 if(G.nextWorry<=0){const s=G.warn?G.warn.s:Math.floor(Math.random()*8);if(G.worries.length<6)spawnWorry(s);G.warn=null;G.nextWorry=worryGap()}
}
function spawnWorry(s){const sd=SIDES[s];const[text,worst]=pick(WORRIES[ageI()]);
 G.worries.push({id:G.wid++,x:sd.x(),y:sd.y(),text,worst,side:s,age:0,spd:10+ageI()*0.6+rnd(-1,2),col:pick(['#7a4fb0','#5a4fa0','#8a3f8f','#4f5fb0','#6a4fc0']),by:null})}
function updateWorries(dt){
 const tx=HOUSE_DOOR.x,ty=HOUSE_DOOR.y-4;
 for(const w of [...G.worries]){w.age+=dt;const dx=tx-w.x,dy=ty-w.y,d=Math.hypot(dx,dy);
  if(d<10){hitHouse(w);continue}
  w.x+=dx/d*w.spd*dt+Math.sin(G.t*3+w.id)*0.15;w.y+=dy/d*w.spd*dt}}
function hitHouse(w){const i=G.worries.indexOf(w);if(i<0)return;G.worries.splice(i,1);const f=6*resist();addFear(6);G.c.hits++;G.as[ageI()].hits++;
 if(!BOT.on){floatAt(w.x,w.y-16,`Fear +${Math.round(f)}`,'#ff7f70');burst(w.x,w.y-5,'#ff7f70',12);snd('low')}
 if(SEL&&SEL.o===w)SEL=null}
function popWorry(w,by){const i=G.worries.indexOf(w);if(i<0)return;G.worries.splice(i,1);const a=ageI();
 if(by==='you'){G.c.pops++;G.as[a].pops++;const b=hasSkill(1)?2:1;addBad(b);addFear(-1);
  if(!BOT.on){floatAt(w.x,w.y-14,`+${b} Badassity`,'#f2c14e');if(hasSkill(1))FX.bubbles.push({x:w.x,y:w.y-12,t:`${w.text} ${w.worst}`,life:4.5});else floatAt(w.x,w.y-24,'Shoo!','#ffffff')}}
 else{G.c.helped++;addFear(-0.5);if(!BOT.on)floatAt(w.x,w.y-14,`${P[by].name} stopped it!`,'#72d6ea')}
 if(!BOT.on){burst(w.x,w.y-5,'#a77ae0',14);snd('pop')}
 if(SEL&&SEL.o===w)SEL=null}
function popNearest(){let best=null,bd=1e9;for(const w of G.worries){const d=Math.hypot(w.x-HOUSE_DOOR.x,w.y-HOUSE_DOOR.y);if(d<bd){bd=d;best=w}}if(best)popWorry(best,'you')}
const fightNow=()=>G.worries.some(w=>Math.hypot(w.x-HOUSE_DOOR.x,w.y-HOUSE_DOOR.y)<90);

/* ----- villagers: names, jobs, speech, story calls, helpers ----- */
function pickTarget(v){const p=P[v.id];if(darkness()>0.25)return homeDoor(p.home);
 const o=[homeDoor(p.home),roadSpot(),roadSpot()];const j=p.job&&doorFor(p.job);if(j)o.push(j,j);
 for(const b of ['cafe','cafe','garden','library','townhall','trail']){const d=doorFor(b);if(d)o.push(d)}return pick(o)}
function updateVillagers(dt){
 const helpersN=(G.b.cafe?1:0)+(G.b.townhall?2:0)+(hasSkill(5)?1:0);let helpers=0;const callers=Object.keys(G.calls);
 for(const v of G.vill){const p=P[v.id];
  v.sayCd-=dt;if(v.sayT>0)v.sayT-=dt;
  if(v.sayCd<=0){v.sayCd=rnd(14,40);if(!BOT.on&&G.vill.filter(o=>o.sayT>0).length<2){v.say=pick(Math.random()<0.5&&PLINES[v.id]?PLINES[v.id]:LINES[ageI()]);v.sayT=3.2}}
  if(G.calls[v.id]){const k=callers.indexOf(v.id);const tx=HOUSE_DOOR.x-22-k*12,ty=HOUSE_DOOR.y+15;
   if(v.goal!=='call'){routeTo(v,tx,ty);v.goal='call'}if(v.path.length)stepWalker(v,dt,30);else v.dir=1;continue}
  if(v.goal==='call'){v.goal=null;v.path=[]}
  if(!p.kid&&helpers<helpersN&&G.worries.length){helpers++;let w=G.worries.find(x=>x.by===v.id);
   if(!w){let bd=1e9;for(const x of G.worries)if(!x.by){const d=Math.hypot(x.x-v.x,x.y-v.y);if(d<bd){bd=d;w=x}}if(w)w.by=v.id}
   if(w){v.goal='help';v.path=[[w.x,w.y]];stepWalker(v,dt,32);if(Math.hypot(v.x-w.x,v.y-w.y)<8)popWorry(w,v.id);continue}}
  if(v.goal==='help'){v.goal=null;v.path=[]}
  if(p.kid){kidUpdate(v,dt);continue}
  if(v.path.length)stepWalker(v,dt,20);else{v.wait-=dt;if(v.wait<=0){const tg=pickTarget(v);routeTo(v,tg.x+rnd(-6,6),tg.y+rnd(0,6));v.wait=rnd(3,9)}}
 }}
function kidUpdate(v,dt){
 if(darkness()>0.3){if(!v.path.length&&v.goal!=='home'){const d=homeDoor(P[v.id].home);routeTo(v,d.x,d.y);v.goal='home'}stepWalker(v,dt,26);return}
 if(v.goal==='home')v.goal=null;
 if(v.path.length){stepWalker(v,dt,26);return}
 v.wait-=dt;if(v.wait>0)return;
 let f=null,bd=1e9;for(const x of G.frogs){const d=Math.hypot(x.x-v.x,x.y-v.y);if(d<bd){bd=d;f=x}}
 if(f&&bd<8){if(!f.j){const s=bankSpot();f.sx=f.x;f.sy=f.y;f.tx=s.x;f.ty=s.y;f.j=0.01}v.wait=rnd(0.6,1.6);if(!BOT.on&&Math.random()<0.3){v.say=pick(PLINES[v.id]);v.sayT=1.6}return}
 if(f){v.path=[[f.x+rnd(-2,2),f.y+2]]}}
function updateFrogs(dt){for(const f of G.frogs){if(f.j){f.j+=dt/0.9;const k=Math.min(1,f.j);f.x=f.sx+(f.tx-f.sx)*k;f.y=f.sy+(f.ty-f.sy)*k-Math.sin(k*Math.PI)*6;if(f.j>=1)f.j=0}
 else{f.t-=dt;if(f.t<=0){f.t=rnd(2,5);f.sx=f.x;f.sy=f.y;f.tx=clamp(f.x+rnd(-10,10),0,PW);f.ty=clamp(f.y+rnd(-6,6),60,PH-10);f.j=0.01}}}}
function updateDog(dt){const d=G.dog,t=vById('theo');if(!d||!t)return;const tx=t.x-9,ty=t.y+1,dx=tx-d.x,dy=ty-d.y,dist=Math.hypot(dx,dy);
 if(dist>4){const s=Math.min(dist,(dist>30?40:22)*dt);d.x+=dx/dist*s;d.y+=dy/dist*s;if(Math.abs(dx)>0.3)d.dir=dx<0?-1:1;d.ft+=dt;if(d.ft>0.12){d.ft=0;d.fr^=1}}}
function updateBirds(dt){if(!G.birds){G.birdAt-=dt;if(G.birdAt<=0){const l=Math.random()<0.5;G.birds={x:l?-20:PW+20,y:rnd(50,220),vx:l?38:-38,n:3+Math.floor(Math.random()*3)};G.birdAt=rnd(25,45)}return}
 G.birds.x+=G.birds.vx*dt;if(G.birds.x<-40||G.birds.x>PW+40)G.birds=null}

/* ----- the player's avatar works, rests and heads outside ----- */
function avatarTask(t){const a=G.avatar;a.task=t;a.taskT=8;a.path=[];a.wait=0}
function updateAvatar(dt){const a=G.avatar;if(a.task){a.taskT-=dt;if(a.taskT<=0)a.task=null}
 if(a.path.length){stepWalker(a,dt,a.task?42:24);return}
 a.wait-=dt;if(a.wait>0)return;let tg;
 if(a.task==='outside')tg=G.b.trail?plotDoor(BUILD.trail.plot):bankSpot();
 else if(a.task==='friend')tg=G.b.cafe?plotDoor(BUILD.cafe.plot):homeDoor('h1');
 else if(darkness()>0.3)tg=HOUSE_DOOR;
 else if(G.retired)tg=pick([HOUSE_DOOR,doorFor('garden')||HOUSE_DOOR,doorFor('cafe')||bankSpot(),bankSpot()]);
 else tg=Math.random()<0.75?WS_DOOR:HOUSE_DOOR;
 routeTo(a,tg.x+rnd(-5,5),tg.y+rnd(0,5));a.wait=rnd(3,7)}

/* ----- legendary visitor: one per age, never attacks ----- */
function updateCritter(dt){
 if(!G.critter&&!G.critterDone&&G.t>=G.critterAt&&G.age<=4)spawnCritter();
 const c=G.critter;if(!c)return;c.t+=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;
 if(c.x<-40||c.x>PW+40||c.y<-40||c.y>PH+40||c.t>70){G.critter=null;if(SEL&&SEL.type==='c')SEL=null}}
function spawnCritter(){const C=CRITTERS[G.age];G.critterDone=true;let c;
 if(C.id==='sheep')c={x:-16,y:46,vx:15,vy:0};
 else if(C.id==='bear'){const rx=MAP.river[22];c={x:(rx-1)*TS+4,y:PH+12,vx:0,vy:-13}}
 else if(C.id==='eagle')c={x:PW+20,y:rnd(70,130),vx:-30,vy:0};
 else if(C.id==='fox')c={x:-20,y:rnd(300,350),vx:22,vy:-1};
 else c={x:PW+20,y:14*TS+12,vx:-13,vy:0};
 Object.assign(c,{type:C.id,t:0});G.critter=c;
 if(!BOT.on){toast(`A ${C.name.toLowerCase()} is passing through! Click it, or press V.`,'gold',6000);snd('chime')}}

/* ----- chests at 25/50/75% of each age, and goals ----- */
function ageProgress(){const a=ageI();if(G.finale)return 1;const s=AGE_START[a],e=AGE_START[a+1];return clamp((G.m-s+G.mt/MONTH_SEC[a])/(e-s),0,1)}
function checkChests(){const p=ageProgress();for(const q of [0.25,0.5,0.75]){const k=G.age+':'+q;if(p>=q&&!G.chests[k]){G.chests[k]=1;openChest()}}}
function openChest(){const k=pick(['cash','calm','bad']);let msg;
 if(k==='cash'){const amt=Math.max(200,Math.round(annualPay()/12*0.75/50)*50);G.cash+=amt;msg=`Reward chest: a ${money(amt)} bonus job!`}
 else if(k==='calm'){addFear(-10);msg='Reward chest: a perfect sunny day. Fear −10'}
 else{addBad(5);msg='Reward chest: you fixed something tricky. Badassity +5'}
 if(!BOT.on){toast(msg,'gold');confetti(50);snd('coin')}}
function checkGoals(){if(G.finale)return;for(const g of GOALS[ageI()]){if(G.goalsDone[g.id])continue;if(g.p(G)>=1){G.goalsDone[g.id]=1;const rw=g.rw;
 if(rw.cash)G.cash+=rw.cash;if(rw.bad)addBad(rw.bad);if(rw.fear)addFear(rw.fear);
 if(!BOT.on){toast(`Goal done: ${g.t}. ${rwText(rw)}`,'good');confetti(70);snd('fanfare')}}}}

/* ----- interruption budget: one gate for every pop-up that opens by itself ----- */
const gap=()=>S.fewer?180:90;
function triggerStory(id){const s=STORY[id];if(!s||G.storyDone[id]||G.skipped[id]||G.queue.includes(id)||G.urgentQ.includes(id)||(CUR&&CUR.id===id))return;
 if(s.urgent){G.urgentQ.push(id);tryAutoOpen();return}
 G.queue.push(id);G.qAt[id]=G.m;if(s.who)G.calls[s.who]=id;
 if(!BOT.on&&id!=='rosa')toast(`${s.who?P[s.who].name:'A neighbor'} wants to talk. Click the “!” or open Decisions.`,'info');
 tryAutoOpen()}
function tryAutoOpen(){if(MODAL||!G||G.ending)return;
 if(G.urgentQ.length){openStory(G.urgentQ[0],{auto:true});return}
 if(G.finale)return;
 if(G.queue.length&&(G.t-G.lastAuto)>=gap()&&!fightNow())openStory(G.queue[0],{auto:true})}
function checkStories(){const into=G.m-AGE_START[ageI()];
 for(const s of STORIES){if(s.age!==G.age||s.timed||s.delayed||s.finale||G.storyDone[s.id]||G.skipped[s.id]||G.queue.includes(s.id)||G.urgentQ.includes(s.id))continue;
  if(s.at!==undefined&&into<s.at)continue;if(s.cond&&!s.cond(G))continue;triggerStory(s.id)}}

/* ----- puzzles: optional, named for the situation, one every 2 minutes at most ----- */
function puzzleTick(){
 if(G.puzzle){if(G.t>G.puzzleExp&&!(MODAL&&MODAL.puz)){G.puzzle=null;G.puzzleAt=G.t+60}return}
 if(G.t<G.puzzleAt||G.finale)return;
 const ok=PUZZLES.filter(p=>p.ok(G));if(!ok.length){G.puzzleAt=G.t+30;return}
 const fresh=ok.filter(p=>!(G.flags['pz_'+p.id]));const p=pick(fresh.length?fresh:ok);
 G.puzzle=p.id;G.puzzleExp=G.t+70;G.puzzleAt=G.t+120}
