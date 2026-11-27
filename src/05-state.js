/* ---------- 05 STATE & ECONOMY: one game object holds everything ---------- */
let G=null, MARKET=[], MAP=null, CUR=null, MODAL=null, SEL=null, bgDirty=true, HINT=null;
const BOT={on:false,style:'builder'};
const FX={parts:[],floats:[],bubbles:[],conf:[],ping:0,smokeT:0,sparkT:0};
let WIN=[],CHIM=[],LIGHTS=[],SPARK=null,FLAG=null,SCREEN=null,GARDEN=null;
const S=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('sv_settings')||'{}')}catch(e){}return Object.assign({sound:true,reduce:false,fewer:false,hints:true},s)})();
const saveSettings=()=>{try{localStorage.setItem('sv_settings',JSON.stringify(S))}catch(e){}};

function newGame(seed){
 seed=seed||Math.floor(Math.random()*1e9);
 const speed=G?G.speed:1;
 G={v:3,seed,t:0,m:0,mt:0,age:0,speed,paused:false,
  cash:3000,stash:0,invested:0,peakStash:0,idx:100,peak:100,soldIdx:0,mode:'total',
  lifestyle:'normal',lsM:{},spendMod:0,spendTemp:0,tempUntil:-1,cut:0,cutUntil:-1,
  infl:1,wage:1,prodMod:1,retired:false,retiredM:-1,freeAt:null,autoInvest:false,
  fear:25,bad:0,gen:24+Math.floor(Math.random()*13),
  pie:{health:3,rel:6,grat:1,kind:1},floorMod:{health:0,rel:0,grat:0,kind:0},
  c:{outside:0,friend:0,grat:0,pops:0,hits:0,puzRight:0,puzWrong:0,panic:0,sells:0,critters:0,helped:0},
  b:{kiosk:0,bikeshed:0,library:0,nailgun:0,garden:0,solar:0,cafe:0,trail:0,aitools:0,townhall:0,datacenter:0},
  cons:[],flags:{},tags:{},storyDone:{},skipped:{},qAt:{},queue:[],urgentQ:[],calls:{rosa:'rosa'},log:[],cb:[],lessons:[],sched:[],
  goalsDone:{},chests:{},chapters:{},skills:[0],seen:{},critter:null,critterAt:40,critterDone:false,
  worries:[],nextWorry:50,warn:null,wid:1,birds:null,birdAt:15,
  hist:[{m:0,idx:100,stash:0,cash:3000,fear:25,fi:25*LIFE.normal}],fearSum:0,fearN:0,noSell:0,calmMonths:0,
  as:[0,1,2,3,4].map(()=>({pops:0,hits:0,outside:0,sells:0,stash0:0,fearSum:0,n:0})),
  lastAuto:-999,puzzleAt:80,puzzle:null,puzzleExp:0,streak:0,
  cd:{outside:0,friend:0,grat:0},stats:{popups:[]},hints:{},
  finale:false,ending:null,plug:null,exp:null,lastBuildT:0,lastBuildMenuT:0};
 MARKET=buildMarket(seed);MAP=buildMap(seed);
 G.vill=PEOPLE.map(p=>{const d=homeDoor(p.home);return{id:p.id,x:d.x+rnd(-8,8),y:d.y+rnd(2,8),path:[],wait:rnd(0,5),dir:1,fr:0,ft:0,say:'',sayT:0,sayCd:rnd(8,30),goal:null}});
 G.avatar={id:'you',x:HOUSE_DOOR.x,y:HOUSE_DOOR.y+4,path:[],wait:2,dir:1,fr:0,ft:0,task:null,taskT:0};
 G.frogs=[0,1,2].map(()=>{const s=bankSpot();return{x:s.x,y:s.y,t:rnd(1,4),j:0,sx:s.x,sy:s.y,tx:s.x,ty:s.y}});
 G.dog={x:HOUSE_DOOR.x+30,y:HOUSE_DOOR.y+20,dir:1,fr:0,ft:0};
 bgDirty=true;SEL=null;CUR=null;FX.parts=[];FX.floats=[];FX.bubbles=[];FX.conf=[];
}

const ageI=()=>Math.min(G.age,4);
const prod=()=>(G.b.nailgun?1.15:1)*(G.b.aitools?1.15:1)*G.prodMod;
function annualPay(){return START_PAY*G.wage*prod()*(G.m<G.cutUntil?1-G.cut:1)}
function bSpend(){return(G.b.bikeshed?-1200:0)+(G.b.solar?-1800:0)+(G.b.garden?-400:0)}
function annualSpend(){return Math.max(9000,LIFE[G.lifestyle]+G.spendMod+bSpend()+(G.m<G.tempUntil?G.spendTemp:0))*G.infl}
const freedom=()=>G.stash/(25*annualSpend());
const drawdown=()=>1-G.idx/G.peak;
const saveRate=()=>{const p=annualPay();return G.retired||p<=0?0:Math.max(0,(p-annualSpend())/p)};
function resist(){return Math.max(0.4,1-G.bad/300-G.skills.length*0.04)}
const hasSkill=i=>G.skills.includes(i);
function addFear(n){if(n>0)n*=resist();G.fear=clamp(G.fear+n,0,100)}
function addBad(n){G.bad=Math.max(0,G.bad+n)}
const PIE_MAX={health:10,rel:20,grat:5,kind:5};
function floorOf(k){let f={health:1,rel:2,grat:0,kind:0}[k]+(G.floorMod[k]||0);
 if(k==='health')f+=(G.b.bikeshed?2:0)+(G.b.trail?3:0)+(G.b.garden?1:0);
 if(k==='rel')f+=(G.b.cafe?6:0)+(G.b.townhall?2:0);
 if(k==='kind')f+=(G.b.garden?1:0);
 return Math.min(f,PIE_MAX[k])}
function addPie(k,n){G.pie[k]=clamp(G.pie[k]+n,floorOf(k),PIE_MAX[k])}
const optimism=()=>5*(1-G.fear/100);
const lifeSlice=()=>10*clamp(0.3+0.7*Math.min(1,freedom())-(G.cash<0?0.3:0),0,1);
function happiness(){return G.gen+G.pie.health+G.pie.rel+G.pie.grat+G.pie.kind+optimism()+lifeSlice()}
function invest(a){a=Math.min(a,G.cash);if(!(a>=1)||!G.b.kiosk)return 0;G.cash-=a;G.stash+=a;G.invested+=a;return a}
function sell(a,kind){a=Math.min(a,G.stash);if(!(a>=1))return 0;G.stash-=a;G.cash+=a;
 if(kind!=='bills'){G.noSell=0;G.c.sells++;G.as[ageI()].sells++;G.soldIdx=G.idx;if(drawdown()>=0.12)G.c.panic++}
 return a}
function later(n,id){G.sched.push({m:G.m+n,id})}
function laterAt(m,id){G.sched.push({m:Math.max(m,G.m+1),id})}
function troughSince(n){let mn=Infinity;for(const h of G.hist.slice(-n))mn=Math.min(mn,h.idx);return mn===Infinity?G.idx:mn}
function costOf(id){let c=BUILD[id].cost;
 if(id==='solar'){if(G.flags.solarCheap)c=6000;if(G.flags.solarOff)c*=0.85;return Math.round(c)}
 if(id==='library'&&G.flags.libDiscount)c*=0.5;if(id==='nailgun'&&G.flags.nailOff)c*=0.9;
 return Math.round(c*G.infl/50)*50}
const isConstructing=id=>G.cons.some(c=>c.id===id);
function canBuild(id){const B=BUILD[id];if(G.b[id])return'Already built';if(G.age<B.age)return`Unlocks in Age ${B.age+1}`;if(isConstructing(id))return'Under construction';if(G.finale)return'The game is ending';const c=costOf(id);if(G.cash<c)return`Need ${money(c-G.cash)} more cash`;return''}
function startBuild(id){if(canBuild(id))return false;G.cash-=costOf(id);G.cons.push({id,t:0,dur:3});G.lastBuildT=G.t;bgDirty=true;snd('click');if(!BOT.on)toast(`Building the ${BUILD[id].name}…`,'info',2500);return true}
function finishBuild(id){G.b[id]=1;bgDirty=true;G.lastBuildT=G.t;
 const pl=plotOf(id);if(pl&&!BOT.on){const cx=(pl[0]+pl[2]/2)*TS,cy=(pl[1]+pl[3]/2)*TS;burst(cx,cy,'#d8c8a0',18);burst(cx,cy,'#f2c14e',10)}
 for(const k of ['health','rel','grat','kind'])G.pie[k]=Math.max(G.pie[k],floorOf(k));
 snd('build');if(!BOT.on){toast(`${BUILD[id].name} built! ${BUILD[id].eff}`,'good',5000);confetti(40)}}
function demolish(id){if(!G.b[id])return;const refund=Math.round(costOf(id)/2);G.b[id]=0;G.cash+=refund;bgDirty=true;SEL=null;toast(`${BUILD[id].name} demolished. ${money(refund)} refunded.`,'info');
 for(const k of ['health','rel','grat','kind'])G.pie[k]=Math.min(G.pie[k],PIE_MAX[k])}
function setLifestyle(ls){if(!LIFE[ls]||G.lifestyle===ls)return;G.lifestyle=ls;snd('click');if(!BOT.on)toast(`Lifestyle: ${LIFE_N[ls]}. Yearly spending is now ${money(annualSpend())}.`,'info')}
function doRetire(){if(G.retired){G.retired=false;toast('Back to work at the shop. Pay resumes next month.','info');return}
 if(freedom()<1)return;G.retired=true;G.retiredM=G.m;snd('fanfare');
 if(!BOT.on){banner('You pulled the plug!',`Retired in ${dateStr(G.m)}. Your stash now pays your bills.`);confetti(120)}}

/* life actions: the player's tools against fear */
const calmBy=(k)=>{const m=(hasSkill(2)?1.5:1)*(k==='outside'&&G.b.trail?1.3:1);return Math.round({outside:Math.max(3,G.fear*0.35),friend:Math.max(2,G.fear*0.2),grat:Math.max(1,G.fear*0.1)}[k]*m)};
function actOutside(){if(G.cd.outside>0||G.finale)return;G.cd.outside=18;const m=calmBy('outside');
 addFear(-m);addPie('health',3*(hasSkill(4)?2:1)*(G.b.trail?1.3:1));G.c.outside++;G.as[ageI()].outside++;avatarTask('outside');
 if(!BOT.on){floatAt(G.avatar.x,G.avatar.y-20,`Fresh air! Fear −${m}`,'#62d68f');snd('chime')}}
function actFriend(){if(G.cd.friend>0||G.finale)return;G.cd.friend=20;
 addPie('rel',G.b.cafe?5:3);addFear(-calmBy('friend'));G.c.friend++;avatarTask('friend');
 if(!BOT.on){floatAt(G.avatar.x,G.avatar.y-20,'Good talk!','#72d6ea');snd('tick')}}
const THANKS=['sunny mornings','working legs','good coffee','Rosa’s bread','a dry roof','library books','a reliable bike','clean water','old friends','frogs (Mila insists)','a quiet evening','fixing things'];
function actGrat(){if(G.cd.grat>0||G.finale)return;G.cd.grat=12;
 addPie('grat',1.5);addFear(-calmBy('grat'));G.c.grat++;
 if(!BOT.on){floatAt(G.avatar.x,G.avatar.y-20,'Thankful for '+pick(THANKS),'#ffe08a');snd('tick')}}

function newYear(y){const c=(CPI[y]||2.5)/100;G.infl*=1+c;if(!G.retired)G.wage*=1+c+0.005;
 if(!BOT.on){const pr=c>=0?`Prices rose ${(c*100).toFixed(1)}%`:`Prices fell ${(-c*100).toFixed(1)}%`;toast(`Happy New Year ${y}! ${pr}${G.retired?'.':`, and your pay rose ${((c+0.005)*100).toFixed(1)}%.`}`,'info',5000)}}

function monthTick(){
 const prev=G.idx;G.m++;const y=yearOf(G.m),mo=monOf(G.m),a=ageI();
 G.idx=MARKET[G.m];if(G.idx>G.peak)G.peak=G.idx;
 let r=G.idx/prev-1;if(G.mode==='ai')r=r*1.5+0.003;else if(G.mode==='world')r=r*0.82+0.001;
 const before=G.stash;G.stash=Math.max(0,G.stash*(1+r));if(G.stash>G.peakStash)G.peakStash=G.stash;
 if(mo===0)newYear(y);
 const pay=G.retired?0:annualPay()/12,sp=annualSpend()/12;
 G.cash+=pay-sp;
 if(G.cash<0&&G.stash>0)sell(Math.min(G.stash,-G.cash+(G.retired?sp*3:0)),'bills');
 else if(G.retired&&G.cash<sp&&G.stash>0)sell(Math.min(G.stash,sp*3),'bills');
 if(G.cash<0)addFear(3);
 if(G.autoInvest&&G.b.kiosk&&!G.retired&&G.cash>sp*3)invest(G.cash-sp*3);
 // the market moves your Danger Detection Machine
 if(r<0)addFear(-r*100*2.2*(G.retired?1.25:1)*(G.stash>1000?1:0.35));else G.fear=Math.max(0,G.fear-r*100*0.3);
 // background worry pulls fear toward a base level set by your news diet and your cash
 const base=30-(G.b.library?8:0)-(G.flags.tunedOut?5:0)+(G.flags.newsJunkie?12:0)+(G.cash<0?10:0);
 G.fear=clamp(G.fear+(base-G.fear)*(G.fear>base?0.08:0.15)+rnd(-1.5,1.5),0,100);
 G.debtM=G.cash<0?(G.debtM||0)+1:0;
 if(G.debtM>=12&&G.m-(G.netAt===undefined?-99:G.netAt)>=36){G.netAt=G.m;G.spendMod-=2500;if(!BOT.on)toast('Safety net: Kit sat down with your budget and found $2,500 a year of waste to cut.','gold',8000)}
 for(const k of ['health','rel','grat','kind']){const d={health:0.5,rel:0.6,grat:0.25,kind:0.08}[k]*(G.fear>=80&&(k==='health'||k==='rel')?2:1);G.pie[k]=Math.max(floorOf(k),G.pie[k]-d)}
 if(!BOT.on){if(pay>0)floatAt(WS_DOOR.x,WS_DOOR.y-30,'+'+money(pay),'#62d68f');const ch=G.stash-before;if(Math.abs(ch)>=50&&G.b.kiosk)floatAt(KIOSK_POS.x,KIOSK_POS.y-36,(ch>0?'+':'−')+money(Math.abs(ch)),ch>0?'#62d68f':'#ff7f70')}
 G.lsM[G.lifestyle]=(G.lsM[G.lifestyle]||0)+1;G.fearSum+=G.fear;G.fearN++;G.fearMax=Math.max(G.fearMax||0,G.fear);if(G.fear>=60)G.fearHi=(G.fearHi||0)+1;G.as[a].fearSum+=G.fear;G.as[a].n++;
 if(G.age>=1)G.noSell++;G.calmMonths=G.fear<40?G.calmMonths+1:0;
 if(G.freeAt===null&&freedom()>=1){G.freeAt=G.m;if(!BOT.on){toast('Your stash is 25× your spending. You are financially independent! You can pull the plug any time.','gold',8000);confetti(80);snd('fanfare')}}
 G.hist.push({m:G.m,idx:G.idx,stash:Math.round(G.stash),cash:Math.round(G.cash),fear:Math.round(G.fear),fi:Math.round(25*annualSpend())});
 const due=G.sched.filter(s=>s.m<=G.m);
 if(due.length){G.sched=G.sched.filter(s=>s.m>G.m);for(const s of due){const f=DELAY[s.id];const msg=f?f(G):null;if(msg){G.cb.push({m:G.m,t:msg});if(!BOT.on)toast(msg,'gold',8000)}}}
 if(G.m>=AGE_START[G.age+1]){if(G.age+1>=5){startFinale();return}ageUp()}
 if(seasonOf(G.m)!==seasonOf(G.m-1))bgDirty=true;
 checkStories();
 const TTL=[10,12,24,24,18][ageI()];
 for(const id of [...G.queue]){if((CUR&&CUR.id===id)||!STORY[id]||STORY[id].blog)continue;const u=STORY[id].until;if(G.m-(G.qAt[id]===undefined?G.m:G.qAt[id])>TTL||(u!==undefined&&G.m>u)){dropStory(id);G.skipped[id]=1;G.stats.expired=(G.stats.expired||0)+1;const s=STORY[id];if(!BOT.on&&s.who)toast(`${P[s.who].name} stopped waiting for an answer.`,'info',3500)}}
}
function ageUp(){
 G.age++;const A=AGES[G.age];
 for(const i of SKILL_AT[G.age])if(!G.skills.includes(i))G.skills.push(i);
 G.chapters[G.age-1]={open:0};if(G.age===1)G.noSell=0;if(G.age===4)G.calmMonths=0;
 G.as[G.age].stash0=G.stash;G.critterAt=G.t+rnd(25,55);G.critterDone=false;bgDirty=true;
 if(!BOT.on){banner(`Age ${G.age+1}: ${A.name}`,`${A.years} · ${A.idea}`);confetti(140);snd('fanfare');
  SKILL_AT[G.age].forEach(i=>toast(`New fear-fighting skill: ${SKILLS[i].n}. ${SKILLS[i].d}`,'gold',8000));
  toast(`Report chapter ${G.age} is ready. Open the Journal to unlock it.`,'info',6000);autosave()}
}
function startFinale(){G.finale=true;G.queue=[];G.urgentQ=[];G.calls={};G.worries=[];G.chapters[4]={open:0};
 if(BOT.on){openStory('rosa2',{forced:true});return}
 banner('September 2026','The article is written. What comes next is an experiment.');snd('fanfare');autosave();
 setTimeout(()=>{if(G.finale&&!G.ending&&!MODAL)openStory('rosa2',{forced:true})},2400)}
function finishGame(){runExperiment();if(!BOT.on){autosave();showEnd()}}
function runExperiment(){
 const r=Math.random(),sc=r<0.4?'bear':r<0.65?'flat':'boom';
 const RET={total:{bear:-0.28,flat:0.03,boom:0.18},ai:{bear:-0.45,flat:-0.02,boom:0.33},world:{bear:-0.21,flat:0.04,boom:0.13}};
 const ret=(RET[G.mode]||RET.total)[sc],sp=annualSpend(),pay=annualPay();
 const income=(G.plug==='retire'||G.plug==='stay')?0:G.plug==='part'?pay*0.3:pay;
 const logs=[];for(let i=0;i<12;i++)logs.push(gauss(Math.random)*0.035+(sc==='bear'?(i<7?-0.03:0.02):0));
 const s=logs.reduce((a,b)=>a+b,0),adj=(Math.log(1+ret)-s)/12;
 let v=G.stash;const path=[v];for(const l of logs){v=Math.max(0,v*Math.exp(l+adj)+(income-sp)/12);path.push(v)}
 const fi=25*sp*1.028,fr=(v+Math.max(0,G.cash))/fi;
 const brave=['retire','stay','love','part'].includes(G.plug);
 G.exp={sc,ret,path,start:G.stash,end:v,fr,fi};G.ending=fr<0.8?'building':brave?'other':'omy';
}
