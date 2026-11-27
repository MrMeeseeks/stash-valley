/* ---------- FEEDBACK: players send notes from inside the game; the owner's Claude reads them and acts ----------
   Online (claude.ai) only. Each player writes one document, feedback/<their id>, that only they and the owner can read.
   The owner's scheduled task adds a reply per note (fixed, planned, thanks…) that the player then sees here.
   We send: the note, its type, game + version, in-game date, Freedom, fear and screen size. Never the player's name. */
const FB={db:null,uid:null,state:'loading',items:[],replies:{},last:0,unsub:null,cat:'bug',fun:0};
const FB_CATS=[['bug','Bug','Something broke'],['confusing','Confusing','I did not get it'],['balance','Too hard or easy','Money, fear, battles'],['idea','Idea','Something to add'],['liked','Liked it','Keep this']];
const FB_STATUS={fixed:'Fixed',planned:'Planned',thanks:'Thanks!',seen:'Seen',declined:'Not planned',owner:'Sent to the owner'};
async function initFeedback(){
 try{if(!window.claude||typeof window.claude.use!=='function'){FB.state='offline';return}
  const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
  if(!db||!user){FB.state='offline';return}
  FB.db=db;FB.uid=await user.id();if(!FB.uid){FB.state='signedout';return}
  FB.state='ready';
  const t=setTimeout(()=>{if(FB.state==='ready'&&!FB.loaded)FB.slow=true},10000);
  FB.unsub=db.doc('feedback/'+FB.uid).onSnapshot(s=>{if(!s.metadata.fromCache){clearTimeout(t);FB.slow=false}FB.loaded=true;const d=s.exists?s.data():null;
   FB.items=d&&Array.isArray(d.items)?d.items:[];FB.replies=d&&d.replies&&typeof d.replies==='object'?d.replies:{};if(MODAL&&MODAL.fb)renderFeedback()},
   e=>{clearTimeout(t);if(e&&e.code==='revoked')FB.state='offline'})}
 catch(e){FB.state='offline'}}
function fbContext(){const g=G||{};let date='';try{date=typeof seasonName==='function'?seasonName(g.m):dateStr(g.m)}catch(e){}
 return{date,age:(g.age||0)+1,freedom:Math.round(freedom()*100)/100,fear:Math.round(g.fear||0),w:window.innerWidth||0,h:window.innerHeight||0}}
async function sendFeedback(text){
 if(FB.state!=='ready')return{ok:false,msg:'Feedback is not available here.'};
 const now=Date.now();if(now-FB.last<20000)return{ok:false,msg:'Thanks! Please wait a few seconds before sending another note.'};
 text=String(text||'').replace(/\s+/g,' ').trim().slice(0,600);if(text.length<3)return{ok:false,msg:'Please write a few words first.'};
 const item={id:'f'+now.toString(36)+Math.random().toString(36).slice(2,6),at:now,game:GAME_KIND,ver:GAME_VERSION,cat:FB.cat,text,fun:FB.fun||null,ctx:fbContext()};
 const ref=FB.db.doc('feedback/'+FB.uid);
 try{const s=await ref.get();if(s.exists){const d=s.data()||{};const items=(Array.isArray(d.items)?d.items:[]).slice(-29).concat([item]);await ref.update({items})}else await ref.set({items:[item],replies:{}});
  FB.last=now;return{ok:true}}
 catch(e){const c=e&&e.code;if(c==='invalid_argument'){FB.state='readonly';return{ok:false,msg:'Your access to this game cannot save notes. Ask the owner for Contributor access.'}}
  if(c==='quota_exceeded')return{ok:false,msg:'The feedback box is full right now. Please try again later.'};
  if(c==='unavailable'){await new Promise(r=>setTimeout(r,800+Math.random()*800));try{const s=await ref.get();const d=s.exists?s.data()||{}:null;if(d)await ref.update({items:(Array.isArray(d.items)?d.items:[]).slice(-29).concat([item])});else await ref.set({items:[item],replies:{}});FB.last=now;return{ok:true}}catch(e2){}}
  return{ok:false,msg:'Could not send right now. Please try again in a minute.'}}}
function fbListHTML(){if(!FB.items.length)return'';
 return`<h3 class="ptitle" style="margin-top:12px">Your notes</h3>`+FB.items.slice().reverse().slice(0,12).map(it=>{const r=FB.replies[it.id];const st=r&&FB_STATUS[r.status]?FB_STATUS[r.status]:'New';
  return`<div class="logrow"><b>${esc(new Date(it.at).toLocaleDateString())} · ${esc((FB_CATS.find(c=>c[0]===it.cat)||['','Note'])[1])}</b> <span class="fbchip ${r?esc(r.status):'new'}">${esc(st)}${r&&r.ver?' · v'+esc(r.ver):''}</span><br>${esc(String(it.text).slice(0,160))}${r&&r.note?`<br><span class="sub">Reply: ${esc(String(r.note).slice(0,240))}</span>`:''}</div>`}).join('')}
function renderFeedback(msg,ok){if(!MODAL||!MODAL.fb)return;const ta=$('#fbText'),keep=ta?ta.value:'';
 let body;
 if(FB.state==='offline')body=`<p>Feedback works in the online version of the game. <a href="${esc(GAME_LINK)}" target="_blank" rel="noopener noreferrer">Open it on Claude</a> and press the speech-bubble button there.</p>`;
 else if(FB.state==='signedout')body=`<p>Sign in to Claude to send feedback.</p>`;
 else if(FB.state==='readonly')body=`<p>Your access to this game can't save notes. Ask the game's owner for <b>Contributor</b> access, or leave a comment on the page.</p>${fbListHTML()}`;
 else if(FB.state==='loading')body=`<p>Connecting…</p>`;
 else body=`<div class="btns" role="radiogroup" aria-label="What kind of note">${FB_CATS.map(c=>`<button class="btn ${FB.cat===c[0]?'on':''}" role="radio" aria-checked="${FB.cat===c[0]}" data-act="cat" data-arg="${c[0]}"><b>${c[1]}</b><small>${c[2]}</small></button>`).join('')}</div>
  <label class="sub" for="fbText" style="display:block;margin-top:10px">Your note (up to 600 characters)</label><textarea id="fbText" maxlength="600" rows="4" placeholder="What happened, and where? Example: In Spring 2009 the kiosk button did nothing."></textarea><div class="sub" id="fbCount">0/600</div>
  <div class="btns" style="margin-top:6px;align-items:center"><span class="sub">How fun is it so far?</span>${[1,2,3,4,5].map(n=>`<button class="btn ${FB.fun===n?'on':''}" data-act="fun" data-arg="${n}" aria-pressed="${FB.fun===n}" aria-label="${n} out of 5"><b>${n}</b></button>`).join('')}</div>
  <p class="sub">Sent with your note: game version, your in-game date, Freedom and fear, and screen size. Not your name. Only the game's owner can read your notes.</p>
  ${msg?`<p class="${ok?'ok':'bad'}" role="status">${esc(msg)}</p>`:''}${FB.slow?'<p class="sub">Your earlier notes can\'t be reached yet. New notes still send.</p>':''}
  <div class="drow"><button class="btn" data-act="close"><b>Close</b><small>Esc</small></button><button class="btn primary" data-act="send"><b>Send note</b><small>Claude reads every one</small></button></div>${fbListHTML()}`;
 refreshModal(`<h2 id="dlgTitle">Send feedback</h2><p class="sub">Tell us what's broken, confusing, too hard or fun. Claude reads every note, fixes what it safely can and shows the change under Journal → Updates. Bigger ideas go to the game's owner.</p>${body}${FB.state!=='ready'?'<div class="drow"><button class="btn" data-act="close"><b>Close</b><small>Esc</small></button></div>':''}`);
 const t2=$('#fbText');if(t2){t2.value=keep;const upd=()=>{const c=$('#fbCount');if(c)c.textContent=t2.value.length+'/600'};t2.addEventListener('input',upd);upd();if(!msg)setTimeout(()=>t2.focus({preventScroll:true}),40)}}
function openFeedback(){openModal('<h2 id="dlgTitle">Send feedback</h2>',{fb:true,on:{close:closeModal,cat:c=>{FB.cat=c;renderFeedback()},fun:n=>{FB.fun=+n===FB.fun?0:+n;renderFeedback()},
 send:async()=>{const ta=$('#fbText');const r=await sendFeedback(ta?ta.value:'');if(r.ok){if(ta)ta.value='';FB.fun=0;snd('chime');renderFeedback('Sent. Thank you! Check back here for a reply.',true)}else{snd('wrong');renderFeedback(r.msg,false)}}}});renderFeedback()}
function updatesHTML(){const log=Array.isArray(CHANGELOG)?CHANGELOG:[];
 return`<p class="sub">This game keeps improving. Fixes from player notes and new blog posts show up here. You are playing version ${esc(GAME_VERSION)}.</p>`+log.map(e=>`<div class="logrow"><b>Version ${esc(e.version)} · ${esc(e.date)}</b><ul>${(e.items||[]).map(i=>`<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')+`<div class="drow"><button class="btn primary" data-act="fbopen"><b>Send feedback</b><small>Key K</small></button></div>`}
