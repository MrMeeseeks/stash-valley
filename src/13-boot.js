/* ---------- 13 INPUT & BOOT ---------- */
const running=()=>G&&!G.paused&&!MODAL&&!G.finale&&!G.ending;
function toWorld(e){const r=cv.getBoundingClientRect();return{x:((e.clientX-r.left)*DPR-OX)/K,y:((e.clientY-r.top)*DPR-OY)/K}}
function hitTest(x,y){let best=null,bd=1e9;
 for(const w of G.worries){const d=Math.hypot(w.x-x,w.y-6-y);if(d<16&&d<bd){bd=d;best={type:'w',o:w}}}if(best)return best;
 if(G.critter&&Math.hypot(G.critter.x-x,G.critter.y-6-y)<18)return{type:'c',o:G.critter};
 for(const v of [...G.vill,G.avatar])if(Math.abs(v.x-x)<7&&y>v.y-19&&y<v.y+3)return{type:v===G.avatar?'you':'v',o:v};
 const tx=Math.floor(x/TS),ty=Math.floor(y/TS),inR=p=>tx>=p[0]&&tx<p[0]+p[2]&&ty>=p[1]&&ty<p[1]+p[3];
 if(inR(HOUSE))return{type:'house'};if(inR(WORKSHOP))return{type:'workshop'};if(G.b.datacenter&&inR(DC_PLOT))return{type:'dc'};
 for(const id of ['kiosk','bikeshed','library','garden','cafe','trail','townhall'])if(inR(BUILD[id].plot)&&(G.b[id]||G.age>=BUILD[id].age))return{type:'b',id};
 for(const h of HOMES)if(inR(h.plot))return{type:'home',id:h.id};return null}
function onWorldClick(e){if(!G||MODAL)return;initAudio();const p=toWorld(e),h=hitTest(p.x,p.y);
 if(!h){SEL=null;return}
 if(h.type==='w'){if(!G.finale&&!G.ending)popWorry(h.o,'you');return}
 if(h.type==='c'){SEL=h;openCritter();return}
 if(h.type==='v'&&G.calls[h.o.id]&&!G.finale){SEL=h;openStory(G.calls[h.o.id]);return}
 SEL=h;snd('click')}
let audioReady=false;function initAudio(){if(!audioReady){audioReady=true;snd('tick')}}
function bindUI(){
 cv.addEventListener('click',onWorldClick);
 cv.addEventListener('mousemove',e=>{if(!G||MODAL)return;const p=toWorld(e);cv.style.cursor=hitTest(p.x,p.y)?'pointer':'default'});
 $('#dlg').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||!MODAL||!MODAL.on)return;const f=MODAL.on[b.dataset.act];if(f){snd('click');f(b.dataset.arg)}});
 $('#selPanel').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||!G)return;const a=b.dataset.act,arg=b.dataset.arg;
  if(a==='talk'&&G.calls[arg])openStory(G.calls[arg]);
  else if(a==='build'){startBuild(arg)}
  else if(a==='popsel'&&SEL&&SEL.type==='w')popWorry(SEL.o,'you');
  else if(a==='demo'){if(DEMO_ARM>performance.now()){DEMO_ARM=0;demolish(arg)}else{DEMO_ARM=performance.now()+3000;$('#selPanel')._h=null}}});
 $('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&MODAL&&MODAL.esc!==false&&!MODAL.test){if(MODAL.onEsc)MODAL.onEsc();else closeModal()}});
 const on=(id,f)=>$(id).addEventListener('click',()=>{initAudio();f()});
 on('#buildBtn',openBuild);on('#bFeedback',openFeedback);on('#bJournal',()=>openJournal());on('#bSettings',openSettings);on('#bHelp',openHelp);
 on('#bPause',()=>{G.paused=!G.paused;toast(G.paused?'Paused. Press Space to resume.':'Resumed.','info',1500)});
 on('#bSpeed',()=>{G.speed=G.speed>=3?1:G.speed+1});on('#bSound',()=>{S.sound=!S.sound;saveSettings()});
 on('#bSave',()=>saveGame('quick'));on('#bLoad',()=>loadGame('quick'));on('#bDrawer',()=>$('#side').classList.toggle('open'));
 on('#decBtn',openDecisions);on('#puzBtn',openPuzzle);
 on('#hintX',()=>{S.hints=false;saveSettings();toast('Tips hidden. Turn them back on in Settings.','info')});
 on('#advMore',()=>{const t=$('#advMoreTxt'),open=t.hidden;t.hidden=!open;$('#advMore').textContent=open?'Less':'More';$('#advMore').setAttribute('aria-expanded',open)});
 on('#mInvAll',()=>{const a=invest(G.cash);if(a){snd('coin');floatAt(KIOSK_POS.x,KIOSK_POS.y-30,'Invested '+money(a),'#f2c14e')}});
 on('#mInv1k',()=>{if(invest(1000))snd('coin')});
 on('#mSell1k',()=>{if(sell(1000,'manual'))snd('click')});
 on('#mSellAll',()=>{if(SELL_ARM>performance.now()){SELL_ARM=0;const a=sell(G.stash,'manual');if(a)toast(`Sold ${money(a)} of index fund. It's cash now: safe from crashes, but not growing.`,'info')}else SELL_ARM=performance.now()+3000});
 on('#mAuto',()=>{if(G.b.kiosk){G.autoInvest=!G.autoInvest;snd('click')}});
 on('#mPlug',doRetire);
 document.querySelectorAll('[data-ls]').forEach(b=>b.addEventListener('click',()=>setLifestyle(b.dataset.ls)));
 on('#aOut',actOutside);on('#aFriend',actFriend);on('#aGrat',actGrat);
 window.addEventListener('keydown',onKey);window.addEventListener('resize',()=>{resize()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)autosave()});}
function onKey(e){if(!G)return;const k=e.key;
 if(MODAL){if(k==='Escape'&&MODAL.esc!==false&&!MODAL.forced){e.preventDefault();if(MODAL.onEsc)MODAL.onEsc();else closeModal()}
  else if(k==='Tab'){const f=[...$('#dlg').querySelectorAll('button:not([disabled]),[href],textarea,[tabindex]:not([tabindex="-1"])')];if(!f.length)return;const i=f.indexOf(document.activeElement);
   if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}return}
 if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='s'){e.preventDefault();saveGame('quick');return}
 if(k==='F9'){e.preventDefault();loadGame('quick');return}
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
 const K2={' ':()=>{G.paused=!G.paused},'1':()=>G.speed=1,'2':()=>G.speed=2,'3':()=>G.speed=3,b:openBuild,j:()=>openJournal(),k:openFeedback,d:openDecisions,p:openPuzzle,h:openHelp,
  f:()=>{if(!G.finale)popNearest()},o:actOutside,c:actFriend,g:actGrat,i:()=>{if(invest(G.cash))snd('coin')},
  v:()=>{if(G.critter){SEL={type:'c',o:G.critter};FX.ping=1.5;toast(`There it is! Click the ${CRITTERS.find(c=>c.id===G.critter.type).name.toLowerCase()} to look closer.`,'info',2500)}},Escape:()=>{SEL=null;$('#side').classList.remove('open')}};
 const f=K2[k]||K2[k.toLowerCase()];if(f){if(k===' ')e.preventDefault();initAudio();f()}}
let last=performance.now();
function frame(now){const rdt=Math.min(0.1,(now-last)/1000);last=now;
 if(running()){let s=rdt*G.speed;while(s>1e-6&&running()){const d=Math.min(0.05,s);try{sim(d)}catch(err){ERRS.push('sim: '+err.message);console.error(err)}s-=d}}
 try{fxUpdate(rdt);render()}catch(err){if(ERRS.length<50)ERRS.push('render: '+err.message);console.error(err)}
 requestAnimationFrame(frame)}
function boot(data){fillIcons();bindUI();applySettings();installBlogPacks();let loaded=false;
 const tryLoad=raw=>{try{const d=JSON.parse(raw);if(d&&d.v===3&&!d.ending){G=d;afterLoad();return true}}catch(e){}return false};
 if(data&&data.save)loaded=tryLoad(data.save);
 if(!loaded){try{const raw=localStorage.getItem('sv_auto');if(raw&&tryLoad(raw)){loaded=true;setTimeout(()=>toast('Welcome back! Your saved game is restored. (New game: Settings)','good',5000),400)}}catch(e){}}
 if(!loaded){newGame();setTimeout(()=>{const r=vById('rosa');if(r){r.say='Hey neighbor! Got a minute?';r.sayT=5}},1200)}
 blogNews();initFeedback();
 resize();requestAnimationFrame(frame);setInterval(uiTick,200);setInterval(()=>{if(G&&!BOT.on&&!G.ending)autosave()},30000);
 window.SV={get G(){return G},sim,monthTick,botRun,newGame,openStory,saveGame,loadGame,ERRS,BOT,MARKET:()=>MARKET,step,showEnd,get MODAL(){return MODAL}}}
/* test hook: run the game without animation frames, at any speed */
function step(sec){let s=sec||0;while(s>1e-6){const d=Math.min(0.05,s);if(running())sim(d);s-=d}fxUpdate(0.05);render();uiTick();return{t:+G.t.toFixed(1),date:dateStr(G.m),modal:!!MODAL,errs:ERRS.length}}
(()=>{const hot=window.claude&&window.claude.hot;
 try{if(hot&&typeof hot.snapshot==='function')hot.snapshot(()=>({save:G&&!BOT.on?JSON.stringify(G):null}))}catch(e){}
 try{if(hot&&typeof hot.ready==='function'){hot.ready(boot);return}}catch(e){}
 boot((hot&&hot.data)||{})})();
