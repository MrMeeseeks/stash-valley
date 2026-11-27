/* ---------- 06 WORLD (RPG): walkable grid, movement, neighbors, worries, seasons ---------- */
let GRID=null;const ENTRIES=[];
const DIRS=[[0,1],[1,0],[0,-1],[-1,0]],FACE={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const PLACE_IDS=['kiosk','bikeshed','library','garden','cafe','trail','townhall'];
const tileOf=o=>[Math.floor(o.x/TS),Math.floor((o.y-1)/TS)];
const walk=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&!GRID[y][x];
function entryOf(pl,id){return id==='kiosk'?[22,10]:[pl[0]+Math.floor(pl[2]/2),pl[1]+pl[3]]}
function buildGrid(){GRID=[];for(let y=0;y<MH;y++){const r=[];for(let x=0;x<MW;x++){const t=MAP.t[y][x];r.push(t===2||t===4?1:0)}GRID.push(r)}
 for(const t of MAP.trees)GRID[t.y][t.x]=1;
 ENTRIES.length=0;const add=(pl,type,id,block)=>{if(block)for(let j=pl[1];j<pl[1]+pl[3];j++)for(let i=pl[0];i<pl[0]+pl[2];i++)GRID[j][i]=1;const e=entryOf(pl,id);ENTRIES.push({x:e[0],y:e[1],type,id,pl})};
 add(HOUSE,'house','house',1);add(WORKSHOP,'workshop','workshop',1);HOMES.forEach(h=>add(h.plot,'home',h.id,1));
 for(const id of PLACE_IDS){const pl=BUILD[id].plot;if(G.b[id])add(pl,'b',id,1);else if(isConstructing(id))add(pl,'lot',id,1);else if(G.age>=BUILD[id].age)add(pl,'lot',id,0)}
 if(G.b.datacenter)add(DC_PLOT,'dc','dc',1)}
function bfs(sx,sy,goal){const W=MW,prev=new Int32Array(MW*MH).fill(-1),st=sx+sy*W,q=[st];prev[st]=st;let found=-1;
 for(let qi=0;qi<q.length;qi++){const c=q[qi],cx=c%W,cy=(c/W)|0;if(goal(cx,cy)){found=c;break}
  for(const[dx,dy]of DIRS){const nx=cx+dx,ny=cy+dy;if(!walk(nx,ny))continue;const n=nx+ny*W;if(prev[n]!==-1)continue;prev[n]=c;q.push(n)}}
 if(found<0)return null;const path=[];let c=found;while(c!==st){path.push([c%W,(c/W)|0]);c=prev[c]}return path.reverse()}
const vById=id=>G.vill.find(v=>v.id===id);
const darkness=()=>{if(G.finale)return 0.3;const max=G.retired?5:3,used=1-G.energy/max;return used<0.5?0:used<0.9?(used-0.5)*0.6:0.45};
function bankSpot(){const y=pick([8,9,10,11,12,15,16,17,18,19]);const rx=MAP.river[y-3];return{x:(rx-1)*TS+rnd(3,13),y:y*TS+rnd(5,14)}}
const homeEntry=hid=>entryOf(HOME[hid].plot,hid);
function roadTile(){for(let i=0;i<40;i++){const x=Math.floor(rnd(1,35)),y=pick([7,14,24]);if(walk(x,y))return[x,y]}return[20,14]}
const ageProgress=()=>{if(G.finale)return 1;const a=ageI(),s=AGE_START[a],e=AGE_START[a+1];return clamp((G.m-s)/(e-s),0,1)};
const seasonName=m=>(monOf(m)>=7||monOf(m)===0?'Fall ':'Spring ')+(monOf(m)===0?yearOf(m)-1:yearOf(m));

/* ----- the player: grid steps, bump to interact, click to walk ----- */
const HELD={up:0,down:0,left:0,right:0};let bumpCd=0;
function plTile(){return tileOf(G.pl)}
function setPlPath(path,goal){G.pl.path=path||[];G.pl.goal=goal||null}
function updatePlayer(dt){const pl=G.pl;bumpCd-=dt;
 if(!pl.path.length){const k=['up','down','left','right'].find(d=>HELD[d]);
  if(k){pl.face=k;pl.goal=null;const[tx,ty]=plTile(),nx=tx+FACE[k][0],ny=ty+FACE[k][1];const npc=npcAt(nx,ny);
   if(npc){if(bumpCd<=0){bumpCd=0.4;talkTo(npc)}}
   else if(walk(nx,ny))pl.path=[[nx,ny]];
   else if(bumpCd<=0){bumpCd=0.4;const e=ENTRIES.find(e=>e.x===tx&&e.y===ty&&e.type!=='lot'&&nx>=e.pl[0]&&nx<e.pl[0]+e.pl[2]&&ny>=e.pl[1]&&ny<e.pl[1]+e.pl[3]);if(e)openPlace(e);else if(MAP.t[ny]&&MAP.t[ny][nx]===2)openRiver()}}}
 if(pl.path.length){const[tx,ty]=pl.path[0],X=tx*TS+8,Y=ty*TS+13,dx=X-pl.x,dy=Y-pl.y,d=Math.hypot(dx,dy),s=(G.b.bikeshed?96:76)*dt;
  if(Math.abs(dx)>Math.abs(dy))pl.face=dx<0?'left':'right';else if(Math.abs(dy)>0.5)pl.face=dy<0?'up':'down';
  if(d<=s){pl.x=X;pl.y=Y;pl.path.shift();G.c.steps++;if(!pl.path.length&&pl.goal){const g=pl.goal;pl.goal=null;arrive(g)}}else{pl.x+=dx/d*s;pl.y+=dy/d*s}
  pl.ft+=dt;if(pl.ft>0.13){pl.ft=0;pl.fr^=1}pl.moving=true}else pl.moving=false;
 for(const w of [...G.worries])if(Math.hypot(w.x-pl.x,w.y-pl.y)<12){startBattle(w);return}
 if(G.critter&&Math.hypot(G.critter.x-pl.x,G.critter.y-pl.y)<16&&!G.critter.met){G.critter.met=1;openCritter()}}
function npcAt(x,y){return G.vill.find(v=>{const t=tileOf(v);return t[0]===x&&t[1]===y})}
function walkTo(wx,wy){const tx=Math.floor(wx/TS),ty=Math.floor(wy/TS),[sx,sy]=plTile();if(tx<0||ty<0||tx>=MW||ty>=MH)return;
 for(const w of G.worries)if(Math.hypot(w.x-wx,w.y-6-wy)<14){setPlPath(bfs(sx,sy,(x,y)=>Math.abs(x-Math.floor(w.x/TS))+Math.abs(y-Math.floor(w.y/TS))<=1));return}
 if(G.critter&&Math.hypot(G.critter.x-wx,G.critter.y-6-wy)<16){setPlPath(bfs(sx,sy,(x,y)=>Math.abs(x-Math.floor(G.critter.x/TS))+Math.abs(y-Math.floor(G.critter.y/TS))<=1));return}
 const npc=G.vill.find(v=>Math.abs(v.x-wx)<8&&wy>v.y-19&&wy<v.y+3);
 if(npc){const nt=tileOf(npc);if(Math.abs(nt[0]-sx)+Math.abs(nt[1]-sy)<=1){faceTo(nt);talkTo(npc);return}setPlPath(bfs(sx,sy,(x,y)=>Math.abs(x-nt[0])+Math.abs(y-nt[1])===1),{type:'npc',id:npc.id});return}
 const e=ENTRIES.find(e=>tx>=e.pl[0]&&tx<e.pl[0]+e.pl[2]&&ty>=e.pl[1]&&ty<e.pl[1]+e.pl[3]);
 if(e){if(sx===e.x&&sy===e.y){openPlace(e);return}setPlPath(bfs(sx,sy,(x,y)=>x===e.x&&y===e.y),{type:'entry',e});return}
 if(MAP.t[ty][tx]===2){setPlPath(bfs(sx,sy,(x,y)=>DIRS.some(([dx,dy])=>MAP.t[y+dy]&&MAP.t[y+dy][x+dx]===2)),{type:'river'});return}
 if(walk(tx,ty))setPlPath(bfs(sx,sy,(x,y)=>x===tx&&y===ty))}
function faceTo(t){const[sx,sy]=plTile();G.pl.face=t[0]<sx?'left':t[0]>sx?'right':t[1]<sy?'up':'down'}
function arrive(g){if(g.type==='npc'){const v=vById(g.id);if(v){faceTo(tileOf(v));talkTo(v)}}else if(g.type==='entry'){G.pl.face='up';openPlace(g.e)}else if(g.type==='river')openRiver()}
function interactTarget(){const[tx,ty]=plTile(),f=FACE[G.pl.face];
 const near=G.vill.filter(v=>{const t=tileOf(v);return Math.abs(t[0]-tx)+Math.abs(t[1]-ty)<=1});
 const v=near.find(v=>{const t=tileOf(v);return t[0]===tx+f[0]&&t[1]===ty+f[1]})||near.find(v=>G.calls[v.id])||near[0];
 if(v){const p=P[v.id];return{type:'npc',v,label:G.calls[v.id]?`Talk to ${p.name} (quest)`:(G.puzzle&&PUZ[G.puzzle].who===v.id)?`${p.name} has a question`:`Chat with ${p.name}`}}
 const e=ENTRIES.find(e=>e.x===tx&&e.y===ty)||ENTRIES.find(e=>e.type==='lot'&&tx>=e.pl[0]&&tx<e.pl[0]+e.pl[2]&&ty>=e.pl[1]&&ty<e.pl[1]+e.pl[3]);
 if(e)return{type:'entry',e,label:placeLabel(e)};
 if(DIRS.some(([dx,dy])=>MAP.t[ty+dy]&&MAP.t[ty+dy][tx+dx]===2))return{type:'river',label:'Skip stones by the river'};
 return null}
function interact(){const t=interactTarget();if(!t)return;if(t.type==='npc'){faceTo(tileOf(t.v));talkTo(t.v)}else if(t.type==='entry')openPlace(t.e);else if(t.type==='river')openRiver()}
function placeLabel(e){if(e.type==='house')return'Home: sleep, journal, save';if(e.type==='workshop')return'Workshop: work and upgrades';if(e.type==='b')return BUILD[e.id].name;if(e.type==='lot')return`Empty lot: build the ${BUILD[e.id].name}`;
 if(e.type==='home')return`${PEOPLE.filter(p=>p.home===e.id).map(p=>p.name).join(' & ')}'s house`;return'Data center'}

/* ----- neighbors: wander on real paths, wait at home when they have a quest ----- */
function talkTo(v){const id=v.id,p=P[id];if(G.finale)return;
 if(G.calls[id]){openStory(G.calls[id]);return}
 if(G.puzzle&&PUZ[G.puzzle].who===id){openPuzzle();return}
 v.say=pick((PLINES[id]||[]).concat(LINES[ageI()]));v.sayT=3.5;
 if(!G.talked[id]){G.talked[id]=1;if(!p.kid&&Object.keys(G.talked).filter(k=>!P[k].kid).length<=3){addPie('rel',1);floatAt(v.x,v.y-24,'Relationships +1','#72d6ea')}}snd('tick')}
function npcPath(v,t){const s=tileOf(v);return bfs(s[0],s[1],(x,y)=>x===t[0]&&y===t[1])||[]}
function stepNPC(v,dt,spd){const[tx,ty]=v.path[0],X=tx*TS+8,Y=ty*TS+13,dx=X-v.x,dy=Y-v.y,d=Math.hypot(dx,dy),s=spd*dt;
 if(d<=s){v.x=X;v.y=Y;v.path.shift()}else{v.x+=dx/d*s;v.y+=dy/d*s;if(Math.abs(dx)>0.3)v.dir=dx<0?-1:1}v.ft+=dt;if(v.ft>0.16){v.ft=0;v.fr^=1}}
function pickTargetTile(v){const p=P[v.id];if(darkness()>0.25)return homeEntry(p.home);
 const o=[homeEntry(p.home),roadTile(),roadTile()];for(const e of ENTRIES)if((e.type==='b'&&['cafe','garden','library','townhall'].includes(e.id))||(p.job==='workshop'&&e.type==='workshop'))o.push([e.x,e.y]);return pick(o)}
function updateNPCs(dt){for(const v of G.vill){const p=P[v.id];
 v.sayCd-=dt;if(v.sayT>0)v.sayT-=dt;
 if(v.sayCd<=0){v.sayCd=rnd(16,40);if(!BOT.on&&G.vill.filter(o=>o.sayT>0).length<2&&Math.hypot(v.x-G.pl.x,v.y-G.pl.y)<140){v.say=pick(Math.random()<0.5&&PLINES[v.id]?PLINES[v.id]:LINES[ageI()]);v.sayT=3}}
 const quest=G.calls[v.id]||(G.puzzle&&PUZ[G.puzzle].who===v.id);
 if(quest){if(v.goal!=='wait'){v.path=npcPath(v,homeEntry(p.home));v.goal='wait'}if(v.path.length)stepNPC(v,dt,34);continue}
 if(v.goal==='wait'){v.goal=null;v.path=[]}
 if(p.kid){kidUpdate(v,dt);continue}
 if(v.path.length)stepNPC(v,dt,28);else{v.wait-=dt;if(v.wait<=0){v.path=npcPath(v,pickTargetTile(v));v.wait=rnd(3,8)}}}}
function kidUpdate(v,dt){
 if(darkness()>0.3&&v.goal!=='home'){v.tgt=null;v.path=npcPath(v,homeEntry(P[v.id].home));v.goal='home'}else if(darkness()<=0.3&&v.goal==='home')v.goal=null;
 if(v.path.length){stepNPC(v,dt,30);return}if(v.goal==='home')return;
 if(v.tgt){const dx=v.tgt.x-v.x,dy=v.tgt.y-v.y,d=Math.hypot(dx,dy),s=26*dt;if(d<=s){v.x=v.tgt.x;v.y=v.tgt.y;v.tgt=null}else{v.x+=dx/d*s;v.y+=dy/d*s;if(Math.abs(dx)>0.3)v.dir=dx<0?-1:1}v.ft+=dt;if(v.ft>0.16){v.ft=0;v.fr^=1}return}
 v.wait-=dt;if(v.wait>0)return;let f=null,bd=1e9;for(const x of G.frogs){const d=Math.hypot(x.x-v.x,x.y-v.y);if(d<bd){bd=d;f=x}}
 if(f&&bd<8){if(!f.j){const s=bankSpot();f.sx=f.x;f.sy=f.y;f.tx=s.x;f.ty=s.y;f.j=0.01}v.wait=rnd(0.6,1.6);if(!BOT.on&&Math.random()<0.3){v.say=pick(PLINES[v.id]);v.sayT=1.6}return}
 if(f){const t=tileOf(v),ft=tileOf(f);if(Math.abs(t[0]-ft[0])+Math.abs(t[1]-ft[1])>2){v.path=npcPath(v,[clamp(ft[0],0,MW-1),clamp(ft[1],0,MH-1)]);if(!v.path.length)v.tgt={x:f.x,y:f.y+2}}else v.tgt={x:f.x+rnd(-2,2),y:f.y+2}}}
function updateFrogs(dt){for(const f of G.frogs){if(f.j){f.j+=dt/0.9;const k=Math.min(1,f.j);f.x=f.sx+(f.tx-f.sx)*k;f.y=f.sy+(f.ty-f.sy)*k-Math.sin(k*Math.PI)*6;if(f.j>=1)f.j=0}
 else{f.t-=dt;if(f.t<=0){f.t=rnd(2,5);f.sx=f.x;f.sy=f.y;f.tx=clamp(f.x+rnd(-10,10),0,PW);f.ty=clamp(f.y+rnd(-6,6),60,PH-10);f.j=0.01}}}}
function updateDog(dt){const d=G.dog,t=vById('theo');if(!d||!t)return;const tx=t.x-9,ty=t.y+1,dx=tx-d.x,dy=ty-d.y,dist=Math.hypot(dx,dy);
 if(dist>4){const s=Math.min(dist,(dist>30?40:22)*dt);d.x+=dx/dist*s;d.y+=dy/dist*s;if(Math.abs(dx)>0.3)d.dir=dx<0?-1:1;d.ft+=dt;if(d.ft>0.12){d.ft=0;d.fr^=1}}}
function updateBirds(dt){if(!G.birds){G.birdAt-=dt;if(G.birdAt<=0){const l=Math.random()<0.5;G.birds={x:l?-20:PW+20,y:rnd(50,220),vx:l?38:-38,n:3+Math.floor(Math.random()*3)};G.birdAt=rnd(25,45)}return}
 G.birds.x+=G.birds.vx*dt;if(G.birds.x<-40||G.birds.x>PW+40)G.birds=null}

/* ----- worries walk toward your house; walk into one to fight it ----- */
function spawnWorry(s){const sd=SIDES[s],[text,worst]=pick(WORRIES[ageI()]),a=ageI();
 G.worries.push({id:G.wid++,x:sd.x(),y:sd.y(),text,worst,side:s,age:0,spd:6+a*0.4+rnd(-1,1),col:pick(['#7a4fb0','#5a4fa0','#8a3f8f','#4f5fb0','#6a4fc0']),dread:Math.round(16+a*5+rnd(0,6)),atk:4+a*1.2})}
function spawnSeasonWorries(){let n=1+(Math.random()<0.5?1:0)+(drawdown()>=0.15?2:0)+(G.flags.newsJunkie?1:0)-(G.b.library?1:0)-(hasSkill(3)&&Math.random()<0.5?1:0);
 n=clamp(n,G.season===0?1:0,5)-G.worries.length;for(let i=0;i<n;i++)spawnWorry(Math.floor(Math.random()*8));
 if(n>0&&!BOT.on&&G.season>0)toast(`${n===1?'A worry has':n+' worries have'} come to town. Face them before they reach your house.`,'bad',4500)}
function updateWorries(dt){const tx=HOUSE_DOOR.x,ty=HOUSE_DOOR.y+6;
 for(const w of [...G.worries]){w.age+=dt;const dx=tx-w.x,dy=ty-w.y,d=Math.hypot(dx,dy);if(d<10){hitHouse(w);continue}w.x+=dx/d*w.spd*dt;w.y+=dy/d*w.spd*dt}}
function hitHouse(w){const i=G.worries.indexOf(w);if(i<0)return;G.worries.splice(i,1);const f=6*resist();addFear(6);G.c.hits++;G.as[ageI()].hits++;
 if(!BOT.on){floatAt(w.x,w.y-16,`Fear +${Math.round(f)}`,'#ff7f70');burst(w.x,w.y-5,'#ff7f70',12);snd('low');toast(`“${w.text}” reached your house. Fear +${Math.round(f)}`,'bad',3000)}}

/* ----- legendary visitor: one per age ----- */
function updateCritter(dt){const c=G.critter;if(!c)return;c.t+=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;if(c.x<-40||c.x>PW+40||c.y<-40||c.y>PH+40||c.t>90)G.critter=null}
function spawnCritter(){const C=CRITTERS[ageI()];G.critterDone=true;let c;
 if(C.id==='sheep')c={x:-16,y:46,vx:8,vy:0};else if(C.id==='bear'){const rx=MAP.river[22];c={x:(rx-1)*TS+4,y:PH+12,vx:0,vy:-6}}
 else if(C.id==='eagle')c={x:PW+20,y:rnd(110,170),vx:-12,vy:0};else if(C.id==='fox')c={x:-20,y:rnd(300,340),vx:10,vy:-0.5};else c={x:PW+20,y:14*TS+12,vx:-7,vy:0};
 Object.assign(c,{type:C.id,t:0});G.critter=c;if(!BOT.on){toast(`A ${C.name.toLowerCase()} is passing through town! Walk up to it to take a look.`,'gold',6000);snd('chime')}}

/* ----- stories become quests: neighbors with a "!" wait for you ----- */
const BOSS_IDS=['crash08','covid','bear22'];
function triggerStory(id){const s=STORY[id];if(!s||G.storyDone[id]||G.skipped[id]||G.queue.includes(id)||G.bossQ.includes(id)||(CUR&&CUR.id===id))return;
 if(BOSS_IDS.includes(id)){G.bossQ.push(id);return}if(s.finale)return;
 G.queue.push(id);G.qAt[id]=G.m;if(s.who)G.calls[s.who]=id;
 if(!BOT.on&&id!=='rosa')toast(`${s.who?P[s.who].name:'A neighbor'} has a new quest for you (gold “!”).`,'info')}
function checkStories(){const into=G.m-AGE_START[ageI()];
 for(const s of STORIES){if(s.age!==G.age||s.timed||s.delayed||s.finale||G.storyDone[s.id]||G.skipped[s.id]||G.queue.includes(s.id)||G.bossQ.includes(s.id))continue;
  if(s.at!==undefined&&into<s.at)continue;if(s.cond&&!s.cond(G))continue;triggerStory(s.id)}}
function tryAutoOpen(){if(MODAL||!G||G.ending||BATTLE)return;
 if(G.bossQ.length&&!G.finale){startBoss(G.bossQ.shift());return}
 if(G.finale&&!G.storyDone.rosa2)openStory('rosa2',{forced:true});else if(G.finale&&!G.storyDone.plug)openStory('plug',{forced:true})}

/* ----- chests, goals ----- */
function checkChests(){const p=ageProgress();for(const q of [0.25,0.5,0.75]){const k=G.age+':'+q;if(p>=q&&!G.chests[k]){G.chests[k]=1;openChest()}}}
function openChest(){const k=pick(['cash','calm','bad']);let msg;
 if(k==='cash'){const amt=Math.max(200,Math.round(annualPay()/12*0.75/50)*50);G.cash+=amt;msg=`Reward chest: a ${money(amt)} bonus job!`}
 else if(k==='calm'){addFear(-10);msg='Reward chest: a perfect sunny day. Fear −10'}else{addBad(5);msg='Reward chest: you fixed something tricky. Badassity +5'}
 if(!BOT.on){toast(msg,'gold');confetti(50);snd('coin')}return msg}
function checkGoals(){if(G.finale)return;for(const g of GOALS[ageI()]){if(G.goalsDone[g.id])continue;if(g.p(G)>=1){G.goalsDone[g.id]=1;const rw=g.rw;
 if(rw.cash)G.cash+=rw.cash;if(rw.bad)addBad(rw.bad);if(rw.fear)addFear(rw.fear);
 if(!BOT.on){toast(`Quest done: ${g.t}. ${rwText(rw)}`,'good');confetti(70);snd('fanfare')}}}}

/* ----- energy & activities: 3 actions a season (5 when retired) ----- */
const FACTS=[`In 2006 many people feared peak oil. By 2026, electric cars were about a quarter of new car sales worldwide (the article's figure).`,
 `Extreme poverty fell from about 20% of people in 2005 to about 8% twenty years later, the article says.`,
 `Infant mortality was cut roughly in half from 2005 to 2025, according to the article.`,
 `The whole U.S. interstate highway system cost about $660 billion in today's dollars. AI spending since 2022 is about $1.8 trillion, per the article.`,
 `A 50% drop needs a 100% gain to get back to even. That's why crashes feel so deep.`,
 `The 4% rule: a stash of 25 times your yearly spending has historically lasted 30 years or more.`,
 `An index fund owns small slices of hundreds of companies, so no single failure can sink you.`,
 `Prices in the U.S. rose about 60% from 2006 to 2026. Cash in a drawer quietly shrinks.`,
 `Solar panels got about 40 times cheaper over 20 years, by the article's figure.`];
const ACTS={
 overtime:{n:'Work overtime',d:()=>`+${money(annualPay()/12)} cash`,fx:g=>{const a=annualPay()/12;g.cash+=a;g.c.overtime++;return`You worked a long week. +${money(a)}`}},
 hike:{n:'Hike the mountain trail',d:()=>`Fear −${calmBy('outside')} · Health +${hasSkill(4)?8:4}`,fx:g=>{addFear(-calmBy('outside'));addPie('health',hasSkill(4)?8:4);g.c.outside++;g.as[ageI()].outside++;return'The view from the ridge shrinks every worry.'}},
 bike:{n:'Ride your bike',d:()=>`Fear −${Math.round(calmBy('outside')*0.8)} · Health +${hasSkill(4)?6:3}`,fx:g=>{addFear(-Math.round(calmBy('outside')*0.8));addPie('health',hasSkill(4)?6:3);g.c.outside++;g.as[ageI()].outside++;return'Wind in your hair, money in your pocket.'}},
 river:{n:'Skip stones by the river',d:()=>`Fear −${Math.round(calmBy('outside')*0.7)} · Health +${hasSkill(4)?4:2}`,fx:g=>{addFear(-Math.round(calmBy('outside')*0.7));addPie('health',hasSkill(4)?4:2);g.c.outside++;g.as[ageI()].outside++;return'Seven skips! The frogs are impressed.'}},
 read:{n:'Read a book',d:()=>`Badassity +6 · Fear −5`,fx:g=>{addBad(6);addFear(-5);g.c.read++;return pick(FACTS)}},
 garden:{n:'Garden with neighbors',d:()=>`Health +2 · Kindness +1 · Fear −4`,fx:g=>{addPie('health',2);addPie('kind',1);addFear(-4);g.c.garden++;return'Tomatoes, dirt under your nails, good company.'}},
 coffee:{n:'Coffee with a friend',d:()=>`Relationships +5 · Fear −${calmBy('friend')}`,fx:g=>{addPie('rel',5);addFear(-calmBy('friend'));g.c.friend++;return'Two hours flew by. You laughed a lot.'}},
 volunteer:{n:'Volunteer at the town hall',d:()=>`Kindness +2 · Relationships +2 · Fear −3`,fx:g=>{addPie('kind',2);addPie('rel',2);addFear(-3);return'You helped plan the spring fair.'}}};
function doAct(id){if(G.energy<=0){toast('No energy left this season. Sleep at home (or press Z).','bad');snd('wrong');return false}
 G.energy--;const msg=ACTS[id].fx(G);if(!BOT.on){snd('chime');floatAt(G.pl.x,G.pl.y-24,ACTS[id].n,'#62d68f');toast(msg,'good',5000)}checkGoals();return true}

/* ----- seasons: half a year per turn; sleep to move time forward ----- */
function startSeason(){G.energy=G.retired?5:3;G.talked={};G.gratS=-1;spawnSeasonWorries();
 if(!G.critterDone&&G.m-AGE_START[ageI()]>=3&&!G.finale)spawnCritter();
 if(G.puzzle&&G.season-(G.puzzleS||0)>=2)G.puzzle=null;
 if(!G.puzzle&&G.season>=1&&Math.random()<0.55){const ok=PUZZLES.filter(p=>p.ok(G)&&!G.calls[p.who]),fresh=ok.filter(p=>!G.flags['pz_'+p.id]);const p=pick(fresh.length?fresh:ok);if(p){G.puzzle=p.id;G.puzzleS=G.season}}
 if(G.season>=1)blogTick();
 if(G.m>=mOf(2026,1)&&!G.bossDone.aibubble&&!G.bossQ.includes('aibubble')&&!G.finale)G.bossQ.push('aibubble');
 if(!BOT.on&&!G.finale)banner(seasonName(G.m),`Age ${G.age+1}: ${AGES[ageI()].name} · ${G.energy} energy`)}
function endSeason(){if(!G||G.finale||G.ending||MODAL)return;
 const b={m:G.m,idx:G.idx,stash:G.stash,cash:G.cash,fear:G.fear,happy:happiness(),pay:0,cb:G.cb.length,age:G.age,inv:G.invested};
 const n=Math.min(6,END_M-G.m);for(let i=0;i<n;i++){monthTick();if(G.finale||G.ending)break}
 G.season++;checkChests();checkGoals();
 if(G.finale||G.ending){if(!BOT.on&&!G.ending)openSeasonReport(b);return}
 startSeason();if(!BOT.on)openSeasonReport(b);else tryAutoOpen()}
