/* ---------- 15 INPUT & BOOT (RPG): keys or clicks to walk, E to interact ---------- */
const running=()=>G&&!G.paused&&!MODAL&&!G.finale&&!G.ending&&!BATTLE;
setInterval(()=>{if(G&&!BOT.on&&!MODAL&&!BATTLE&&!G.ending&&(G.finale||G.bossQ.length))tryAutoOpen()},400);
function toWorld(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*DPR/SC+CAM.x,y:(e.clientY-r.top)*DPR/SC+CAM.y}}
function onWorldClick(e){if(!G||MODAL||G.finale||G.ending)return;initAudio();const p=toWorld(e);walkTo(p.x,p.y)}
let audioReady=false;function initAudio(){if(!audioReady){audioReady=true;snd('tick')}}
const KEYMAP={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
function freshStart(){if(MODAL){$('#modal').hidden=true;MODAL=null}CUR=null;newGame();renderBG();buildGrid();bgDirty=false;CAM.init=false;BATTLE=null;startSeason();const r=vById('rosa');if(r){r.say='Hey neighbor! Got a minute?';r.sayT=6}}
function bindUI(){
 cv.addEventListener('click',onWorldClick);
 $('#dlg').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||!MODAL||!MODAL.on)return;const f=MODAL.on[b.dataset.act];if(f){snd('click');f(b.dataset.arg)}});
 $('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&MODAL&&MODAL.esc!==false&&!MODAL.test&&!MODAL.battle){if(MODAL.onEsc)MODAL.onEsc();else closeModal()}});
 const on=(id,f)=>$(id).addEventListener('click',()=>{initAudio();f()});
 on('#aAct',interact);on('#aSleep',askSleep);on('#aBuild',openBuild);on('#aJournal',()=>openJournal());
 on('#bFeedback',openFeedback);on('#bJournal',()=>openJournal());on('#bSettings',openSettings);on('#bHelp',openHelp);
 on('#bPause',()=>{G.paused=!G.paused;toast(G.paused?'Paused. Press P to resume.':'Resumed.','info',1500)});
 on('#bSound',()=>{S.sound=!S.sound;saveSettings()});on('#bSave',()=>saveGame('quick'));on('#bLoad',()=>loadGame('quick'));on('#bDrawer',()=>$('#side').classList.toggle('open'));
 on('#hintX',()=>{S.hints=false;saveSettings();toast('Tips hidden. Turn them back on in Settings.','info')});
 on('#advMore',()=>{const t=$('#advMoreTxt'),open=t.hidden;t.hidden=!open;$('#advMore').textContent=open?'Less':'More';$('#advMore').setAttribute('aria-expanded',open)});
 document.querySelectorAll('[data-dir]').forEach(b=>{const d=b.dataset.dir,down=e=>{e.preventDefault();initAudio();HELD[d]=1},up=()=>{HELD[d]=0};
  b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up)});
 window.addEventListener('keydown',onKey);window.addEventListener('keyup',e=>{const d=KEYMAP[e.code];if(d)HELD[d]=0});
 window.addEventListener('blur',()=>{for(const k in HELD)HELD[k]=0});
 window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{if(document.hidden)autosave()})}
function onKey(e){if(!G)return;const k=e.key;
 if(MODAL){for(const d in HELD)HELD[d]=0;
  if(MODAL.battle&&/^[1-9]$/.test(k)){e.preventDefault();const b=$('#dlg').querySelectorAll('[data-act="mv"]')[+k-1];if(b&&!b.disabled)b.click();return}
  if(k==='Escape'&&MODAL.esc!==false&&!MODAL.forced){e.preventDefault();if(MODAL.onEsc)MODAL.onEsc();else closeModal()}
  else if(k==='Tab'){const f=[...$('#dlg').querySelectorAll('button:not([disabled]),[href],textarea,[tabindex]:not([tabindex="-1"])')];if(!f.length)return;const i=f.indexOf(document.activeElement);
   if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}return}
 if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='s'){e.preventDefault();saveGame('quick');return}
 if(k==='F9'){e.preventDefault();loadGame('quick');return}
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const d=KEYMAP[e.code];if(d){e.preventDefault();initAudio();HELD[d]=1;G.pl.goal=null;return}
 const K2={e:interact,' ':interact,Enter:interact,z:askSleep,b:openBuild,j:()=>openJournal(),k:openFeedback,h:openHelp,p:()=>{G.paused=!G.paused},Escape:()=>$('#side').classList.remove('open')};
 const f=K2[k]||K2[k.toLowerCase()];if(f){e.preventDefault();initAudio();f()}}
function worldTick(dt){G.t+=dt;for(const c of G.cons)c.t+=dt;const done=G.cons.filter(c=>c.t>=c.dur);if(done.length){G.cons=G.cons.filter(c=>c.t<c.dur);done.forEach(c=>finishBuild(c.id))}
 updatePlayer(dt);if(MODAL||BATTLE)return;updateNPCs(dt);updateWorries(dt);updateFrogs(dt);updateDog(dt);updateBirds(dt);updateCritter(dt);
 G.gT=(G.gT||0)+dt;if(G.gT>=0.5){G.gT=0;checkGoals()}
 if(!G.storyDone.rosa&&!G.skipped.rosa&&!G.queue.includes('rosa'))triggerStory('rosa');
 if(G.bossQ.length&&!MODAL&&!BATTLE)tryAutoOpen()}
let last=performance.now();
function frame(now){const rdt=Math.min(0.1,(now-last)/1000);last=now;
 if(running()){try{worldTick(rdt)}catch(err){if(ERRS.length<50)ERRS.push('world: '+err.message);console.error(err)}}
 try{updateCamera(rdt);fxUpdate(rdt);render()}catch(err){if(ERRS.length<50)ERRS.push('render: '+err.message);console.error(err)}
 requestAnimationFrame(frame)}
/* test hook: run the game without animation frames */
function step(sec){let s=sec||0;while(s>1e-6){const d=Math.min(0.05,s);if(running())worldTick(d);s-=d}updateCamera(0.05,true);fxUpdate(0.05);render();uiTick();return{t:+G.t.toFixed(1),season:seasonName(G.m),energy:G.energy,modal:!!MODAL,battle:!!BATTLE,errs:ERRS.length}}
function boot(data){fillIcons();bindUI();applySettings();installBlogPacks();let loaded=false;
 const tryLoad=raw=>{try{const d=JSON.parse(raw);if(d&&d.v===3&&d.pl&&!d.ending){G=d;afterLoad();return true}}catch(e){}return false};
 if(data&&data.save)loaded=tryLoad(data.save);
 if(!loaded){try{const raw=localStorage.getItem(SAVE_KEYS.auto);if(raw&&tryLoad(raw)){loaded=true;setTimeout(()=>toast('Welcome back! Your saved game is restored. (New game: Settings)','good',5000),400)}}catch(e){}}
 if(!loaded)freshStart();
 blogNews();initFeedback();
 resize();updateCamera(0,true);requestAnimationFrame(frame);setInterval(uiTick,200);setInterval(()=>{if(G&&!BOT.on&&!G.ending)autosave()},30000);
 window.SV={get G(){return G},botRun,newGame,freshStart,step,endSeason,startBattle,startBoss,openStory,saveGame,loadGame,ERRS,BOT,get MODAL(){return MODAL},get BATTLE(){return BATTLE},MARKET:()=>MARKET,showEnd,walkTo,interact,useMove}}
(()=>{const hot=window.claude&&window.claude.hot;
 try{if(hot&&typeof hot.snapshot==='function')hot.snapshot(()=>({save:G&&!BOT.on?serializeG():null}))}catch(e){}
 try{if(hot&&typeof hot.ready==='function'){hot.ready(boot);return}}catch(e){}
 boot((hot&&hot.data)||{})})();
