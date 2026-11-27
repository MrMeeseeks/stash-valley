/* ---------- 09 UI: resources on top, goals at the side, actions at the bottom ---------- */
function toast(msg,kind,ms){if(BOT.on)return;const el=document.createElement('div');el.className='toast '+(kind||'info');el.textContent=msg;const box=$('#toasts');box.appendChild(el);
 while(box.children.length>4)box.firstChild.remove();setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),450)},ms||4500);$('#sr').textContent=msg}
function banner(t,s){if(BOT.on)return;const b=$('#banner');b.innerHTML=`<div class="bx"><h2>${esc(t)}</h2><p>${esc(s)}</p></div>`;b.hidden=false;clearTimeout(banner.tm);banner.tm=setTimeout(()=>b.hidden=true,2800)}
let AC=null;
function snd(k){if(BOT.on||!S.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const now=AC.currentTime;
 const tone=(f,d,type,v,t0,f2)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,now+(t0||0));if(f2)o.frequency.exponentialRampToValueAtTime(f2,now+(t0||0)+d);g.gain.setValueAtTime(v||0.04,now+(t0||0));g.gain.exponentialRampToValueAtTime(0.0001,now+(t0||0)+d);o.connect(g).connect(AC.destination);o.start(now+(t0||0));o.stop(now+(t0||0)+d+0.02)};
 ({click:()=>tone(660,0.06,'square',0.03),tick:()=>tone(1320,0.05,'triangle',0.04),pop:()=>tone(420,0.09,'square',0.035,0,900),chime:()=>{tone(880,0.25,'triangle',0.05);tone(1320,0.3,'triangle',0.04,0.08)},
  fanfare:()=>[523,659,784,1046].forEach((f,i)=>tone(f,0.18,'square',0.035,i*0.11)),low:()=>tone(196,0.28,'triangle',0.06),horn:()=>tone(147,0.35,'sawtooth',0.02,0,130),
  build:()=>{tone(220,0.06,'square',0.05);tone(220,0.06,'square',0.05,0.12);tone(988,0.3,'triangle',0.05,0.24)},coin:()=>{tone(988,0.06,'square',0.035);tone(1318,0.12,'square',0.035,0.06)},
  wrong:()=>tone(160,0.3,'sine',0.06)})[k]()}catch(e){}}
const setTxt=(sel,t)=>{const el=$(sel);if(el&&el.textContent!==t)el.textContent=t};
const setHTML=(el,h)=>{if(el&&el._h!==h){el._h=h;el.innerHTML=h;return true}return false};
function trend(sel,key){const h=G.hist,el=$(sel);if(h.length<2){el.textContent='';return}const d=h[h.length-1][key]-h[h.length-2][key];
 const t=d>0.5?'▲':d<-0.5?'▼':'';if(el.textContent!==t){el.textContent=t;el.className='tr '+(d>0.5?'up':d<-0.5?'down':'')}el.title=d?`${d>0?'Up':'Down'} ${money(Math.abs(d))} last month`:''}
function updTop(){setTxt('#dateTxt',dateStr(G.m));setTxt('#ageTxt',G.finale?'Finale · the experiment':`Age ${G.age+1} of 5 · ${AGES[G.age].name}`);
 setTxt('#vCash',money(G.cash));trend('#tCash','cash');setTxt('#vStash',money(G.stash));trend('#tStash','stash');
 const fr=freedom(),hp=happiness();setTxt('#vFree',pct(fr));$('#bFree').style.width=Math.min(100,fr*100)+'%';
 setTxt('#vFear',String(Math.round(G.fear)));$('#bFear').style.width=G.fear+'%';setTxt('#vHappy',String(Math.round(hp)));$('#bHappy').style.width=hp+'%';setTxt('#vBad',String(Math.round(G.bad)));
 setTxt('#speedTxt',G.speed+'×');const pb=$('#bPause');const pi=G.paused?'play':'pause';if(pb._i!==pi){pb._i=pi;pb.innerHTML=`<span class="ic">${svgIcon(pi)}</span>`;pb.setAttribute('aria-label',G.paused?'Resume (Space)':'Pause (Space)')}
 const sb=$('#bSound'),si=S.sound?'sound':'mute';if(sb._i!==si){sb._i=si;sb.innerHTML=`<span class="ic">${svgIcon(si)}</span>`}}
function goalsHTML(){if(G.finale)return`<h3>Finale · September 2026</h3><p>The article is written. Time for the big decision.</p>`;
 const a=G.age,A=AGES[a],p=ageProgress(),goals=GOALS[a].filter(g=>!G.goalsDone[g.id]).slice(0,2),doneN=GOALS[a].length-GOALS[a].filter(g=>!G.goalsDone[g.id]).length;
 let h=`<h3>Age ${a+1} of 5 · ${esc(A.name)}</h3><div class="sub">${A.years}. ${esc(A.idea)}</div>
 <div class="agebar" role="progressbar" aria-label="Progress to the next age" aria-valuenow="${Math.round(p*100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${(p*100).toFixed(1)}%"></i>${[0.25,0.5,0.75].map(q=>`<span class="ch" style="left:${q*100}%" title="Reward chest at ${q*100}%">${svgIcon(G.chests[a+':'+q]?'chestO':'chest')}</span>`).join('')}</div>
 <div class="sub">${a<4?`Next age in ${AGE_START[a+1]-G.m} months: ${AGES[a+1].name} (${dateStr(AGE_START[a+1])})`:`Finale: ${dateStr(END_M)}`} · Goals ${doneN}/${GOALS[a].length}</div>`;
 for(const g of goals){const pr=clamp(g.p(G),0,1);h+=`<div class="goal"><span class="bx" aria-hidden="true"></span><div style="flex:1"><div>${esc(g.t)}</div><small>${g.lab?esc(g.lab(G))+' · ':''}Reward: ${rwText(g.rw)}</small><div class="gprog"><i style="width:${(pr*100).toFixed(0)}%"></i></div></div></div>`}
 if(!goals.length)h+=`<div class="goal done"><span class="bx" aria-hidden="true"></span><div>All goals done this age. Nice work!</div></div>`;return h}
function advisor(){const sp=annualSpend(),dd=drawdown();
 if(G.finale)return[`It's decision time.`,`Look at your Freedom number and your fear. There is no single right answer.`];
 if(!G.b.kiosk)return[`Build the Index Fund Kiosk. It lets your savings own a slice of every big company.`,`Cash in a drawer doesn't grow. An index fund rises and falls with the whole market, which has grown over long periods.`];
 if(G.cash<0)return[`You're spending more than you earn. Try the Frugal lifestyle.`,`Debt raises your background fear. Every $1 of yearly spending you cut is $1 saved, and lowers your FI number by $25.`];
 if(G.fear>=70)return[`Your Danger Detection Machine is blinking red. Go outside or call a friend.`,`Fear is useful for lions, not for stock charts. Action cures fear: move, talk, write down what you're grateful for.`];
 if(dd>=0.2&&G.stash>1000)return[`Stocks are "on sale". Selling now turns a paper loss into a real one.`,`Every crash so far has been followed by a recovery for the whole market. The people who got hurt most were the ones who sold near the bottom.`];
 if(G.cash>sp/4&&!G.autoInvest&&!G.retired)return[`Idle cash isn't growing. Invest it, or turn on Auto-invest.`,`Prices rise a little every year, so cash slowly buys less. Keep a few months of bills, and let the rest work.`];
 if(freedom()>=1&&!G.retired)return[`Your stash is 25× your spending. You could pull the plug!`,`The 4% rule: if you spend about 4% of your stash a year, it has historically lasted 30+ years. Being flexible makes it even safer.`];
 if(happiness()<55)return[`Money is one slice of happiness. Friends, gratitude and the outdoors fill the rest.`,`Look at the happiness pie. Relationships alone are worth twice as much as your whole life situation.`];
 if(G.lifestyle==='fancy')return[`Fancy spending pushes freedom further away.`,`Each $1 you stop spending each year lowers your FI number by $25, and frees $1 to invest.`];
 return[AGES[ageI()].idea,`Your savings rate is ${pct(saveRate())}. A higher savings rate is the fastest way to more Freedom.`]}
function drawPie(){const el=$('#pieCv');const W=120;if(el.width!==W*DPR){el.width=W*DPR;el.height=W*DPR;el.style.width=W+'px';el.style.height=W+'px'}const c=el.getContext('2d');c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,W,W);
 const sl=[['Genetics (luck)',G.gen,45,'#8a93a8'],['Relationships',G.pie.rel,20,'#e07a3f'],['Healthy activities',G.pie.health,10,'#a8683a'],['Life situation',lifeSlice(),10,'#7fae4a'],['Gratitude',G.pie.grat,5,'#f2c14e'],['Optimism',optimism(),5,'#ff9f5a'],['Kindness',G.pie.kind,5,'#62d68f']];
 let a0=-Math.PI/2;const cx=60,cy=60,R=56;for(const s of sl){const span=s[2]/100*Math.PI*2;c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,R,a0,a0+span);c.closePath();c.fillStyle='#0c1220';c.fill();
  const fr=clamp(s[1]/s[2],0,1);c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,R*(0.25+0.75*fr),a0,a0+span);c.closePath();c.fillStyle=s[3];c.fill();c.strokeStyle='#1b2540';c.lineWidth=1.5;c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,R,a0,a0+span);c.closePath();c.stroke();a0+=span}
 setHTML($('#pieLeg'),sl.map(s=>`<div><span><i class="sw" style="background:${s[3]}"></i>${s[0]}</span><b>${Math.round(s[1])}/${s[2]}</b></div>`).join('')+`<div><span>Total</span><b class="gold">${Math.round(happiness())}</b></div>`)}
function drawMarket(){const el=$('#mktCv');const W=280,H=110;if(el.width!==W*DPR){el.width=W*DPR;el.height=H*DPR;el.style.width='100%';el.style.maxWidth=W+'px'}const c=el.getContext('2d');c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,W,H);
 const h=G.hist.slice(-60);if(h.length<2)return;
 const line=(vals,y0,hh,col,extra)=>{let mn=Math.min(...vals),mx=Math.max(...vals);if(extra!==undefined){mn=Math.min(mn,extra);mx=Math.max(mx,extra)}if(mx-mn<1e-9)mx=mn+1;const X=i=>4+i*(W-8)/(vals.length-1),Y=v=>y0+hh-(v-mn)/(mx-mn)*hh;
  c.strokeStyle=col;c.lineWidth=2;c.beginPath();vals.forEach((v,i)=>i?c.lineTo(X(i),Y(v)):c.moveTo(X(i),Y(v)));c.stroke();return Y};
 c.fillStyle='#0c1220';c.fillRect(0,0,W,H);c.fillStyle='#b8c2d8';c.font='10px '+MONO;c.textAlign='left';c.fillText('Market index',4,11);c.fillText('Your stash',4,62);
 const Y1=line(h.map(x=>x.idx),14,36,'#72d6ea',G.peak);c.setLineDash([3,3]);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.beginPath();c.moveTo(4,Y1(G.peak));c.lineTo(W-4,Y1(G.peak));c.stroke();c.setLineDash([]);
 const st=h.map(x=>x.stash);const fiV=G.flags.fiLine?h[h.length-1].fi:undefined;const Y2=line(st,66,38,'#f2c14e',fiV);
 if(fiV!==undefined){c.setLineDash([4,3]);c.strokeStyle='#62d68f';c.lineWidth=1.5;c.beginPath();c.moveTo(4,Y2(fiV));c.lineTo(W-4,Y2(fiV));c.stroke();c.setLineDash([]);c.fillStyle='#62d68f';c.textAlign='right';c.fillText('FI number',W-4,Y2(fiV)-3)}
 const dd=drawdown();setHTML($('#mktTxt'),`Index <b>${G.idx.toFixed(0)}</b> (×${(G.idx/100).toFixed(2)} since Aug 2006)${dd>0.01?` · <span class="bad">${pct(dd)} below its peak</span>`:' · <span class="ok">at its peak</span>'}<br>Stash <b>${money(G.stash)}</b> · FI number <b>${money(25*annualSpend())}</b>${G.mode!=='total'?` · Fund: <b>${G.mode==='ai'?'AI stocks':'World index'}</b>`:''}`)}
function setBtn(sel,dis,sub){const b=$(sel);if(!b)return;b.disabled=!!dis;if(sub!==undefined){const s=b.querySelector('small');if(s&&s.textContent!==sub)s.textContent=sub}}
function updBottom(){const kiosk=!!G.b.kiosk,fin=G.finale||!!G.ending;
 setBtn('#mInvAll',!kiosk||G.cash<1||fin,kiosk?`Buy index fund with ${money(Math.max(0,G.cash))}`:'Build the Index Fund Kiosk first');
 setBtn('#mInv1k',!kiosk||G.cash<1000||fin,kiosk?'Buy index fund':'Needs the kiosk');
 setBtn('#mSell1k',G.stash<1000||fin);setBtn('#mSellAll',G.stash<1||fin,SELL_ARM>performance.now()?'Click again to sell it all':'Click twice to confirm');$('#mSellAll').classList.toggle('confirm',SELL_ARM>performance.now());
 const ab=$('#mAuto');ab.disabled=!kiosk||fin;ab.classList.toggle('on',G.autoInvest);setTxt('#mAutoB',`Auto-invest: ${G.autoInvest?'ON':'off'}`);
 const fr=freedom();setTxt('#mPlugB',G.retired?'Back to work':'Pull the plug');setBtn('#mPlug',fin||(!G.retired&&fr<1),G.retired?`Retired since ${dateStr(G.retiredM)}`:fr>=1?'You can retire now!':`Retire at 100% Freedom (${pct(fr)})`);
 for(const b of document.querySelectorAll('[data-ls]')){const ls=b.dataset.ls;b.classList.toggle('on',G.lifestyle===ls);b.disabled=fin;b.setAttribute('aria-pressed',G.lifestyle===ls)}
 setTxt('#lsF',money(LIFE.frugal*G.infl)+'/yr');setTxt('#lsN',money(LIFE.normal*G.infl)+'/yr');setTxt('#lsX',money(LIFE.fancy*G.infl)+'/yr');
 const tr=G.b.trail?1.3:1;
 const act=(id,cd,max,sub)=>{const b=$(id);b.disabled=G.cd[cd]>0||fin;setTxt(id+'S',G.cd[cd]>0?`Ready in ${Math.ceil(G.cd[cd])} s`:sub);$(id+'C').style.width=(G.cd[cd]>0?100-G.cd[cd]/max*100:100)+'%'};
 act('#aOut','outside',18,`Fear −${calmBy('outside')} · Health +${(3*(hasSkill(4)?2:1)*tr).toFixed(0)}`);act('#aFriend','friend',20,`Fear −${calmBy('friend')} · Relationships +${G.b.cafe?5:3}`);act('#aGrat','grat',12,`Fear −${calmBy('grat')} · Gratitude +1.5`);
 setHTML($('#lifeStats'),`${G.retired?'Retired':'Take-home pay '+money(annualPay())+'/yr'} · Spending ${money(annualSpend())}/yr<br>Savings rate <b>${pct(saveRate())}</b> · Fear hits you at ${pct(resist())} strength`)}
let SELL_ARM=0,DEMO_ARM=0;
function selHTML(){if(!SEL)return`<h3 class="ptitle">Selected</h3><p>Click a neighbor, a building, an empty lot or a worry.</p><p class="sub">Neighbors with a gold “!” want to talk.</p>`;
 const o=SEL.o;switch(SEL.type){
  case'v':{const p=P[o.id],call=G.calls[o.id];return`<h3 class="ptitle">Neighbor</h3><h4>${p.name}</h4><p>${esc(p.trait)} · loves ${esc(p.passion)}</p>${p.kid?'':`<p class="sub">Remembers: “Coffee was $1.50 in 2006. Now it's $${(1.5*G.infl).toFixed(2)}.”</p>`}${call?`<button class="btn primary" data-act="talk" data-arg="${o.id}"><b>Talk to ${p.name}</b><small>${esc(tx(STORY[call].title))}</small></button>`:''}`}
  case'you':return`<h3 class="ptitle">You</h3><h4>You, the carpenter</h4><p>${G.retired?`Retired since ${dateStr(G.retiredM)}.`:`Take-home pay ${money(annualPay())}/yr.`} Spending ${money(annualSpend())}/yr.</p><p class="sub">Savings rate ${pct(saveRate())} · FI number ${money(25*annualSpend())}</p>`;
  case'w':return`<h3 class="ptitle">A worry</h3><h4>“${esc(o.text)}”</h4><p>${hasSkill(1)?esc(o.worst):'Click it to shoo it away before it reaches your house.'}</p><button class="btn primary" data-act="popsel"><b>Face this fear</b><small>Badassity +${hasSkill(1)?2:1}</small></button>`;
  case'c':{const C=CRITTERS.find(c=>c.id===o.type);return`<h3 class="ptitle">Visitor</h3><h4>${C.name}</h4><p>${G.seen[o.type]?esc(C.fact):'Click it in the world to take a closer look.'}</p>`}
  case'house':return`<h3 class="ptitle">Your home</h3><h4>Home sweet home</h4><p>${G.b.solar?'Solar roof: −$1,800/yr in bills.':'No solar yet.'} ${G.b.bikeshed?'Your bike waits by the door.':''}</p><p class="sub">Spending ${money(annualSpend())}/yr</p>`;
  case'workshop':return`<h3 class="ptitle">Workshop</h3><h4>Your workshop · level ${1+(G.b.nailgun?1:0)+(G.b.aitools?1:0)}</h4><p>${G.retired?'You only build for fun now.':`Take-home pay ${money(annualPay())}/yr.`}</p>${['nailgun','aitools'].map(id=>G.b[id]?`<p class="ok">${BUILD[id].name} ✓</p>`:G.age>=BUILD[id].age?`<button class="btn primary" data-act="build" data-arg="${id}" ${canBuild(id)?'disabled':''}><b>${BUILD[id].name} · ${money(costOf(id))}</b><small>${esc(canBuild(id)||BUILD[id].eff)}</small></button>`:'').join('')}`;
  case'dc':return`<h3 class="ptitle">Data center</h3><h4>The data center</h4><p>${G.flags.dc==='clean'?'Runs partly on solar with closed-loop cooling.':'Runs on gas generators. Busy day and night.'}</p>`;
  case'home':{const who=PEOPLE.filter(p=>p.home===SEL.id).map(p=>p.name).join(' & ');return`<h3 class="ptitle">House</h3><h4>${who}'s house</h4><p class="sub">Smoke from the chimney means someone's home.</p>`}
  case'b':{const B=BUILD[SEL.id],built=G.b[SEL.id],why=canBuild(SEL.id);
   return`<h3 class="ptitle">${built?'Building':'Empty lot'}</h3><h4>${B.name}</h4><p>${esc(B.eff)}</p><p class="sub">${esc(B.teach)}</p>${built?`<button class="btn danger ${DEMO_ARM>performance.now()?'confirm':''}" data-act="demo" data-arg="${SEL.id}"><b>Demolish</b><small>${DEMO_ARM>performance.now()?'Click again to confirm':`Refund ${money(Math.round(costOf(SEL.id)/2))}`}</small></button>`:`<button class="btn primary" data-act="build" data-arg="${SEL.id}" ${why?'disabled':''}><b>Build · ${money(costOf(SEL.id))}</b><small>${esc(why||'Takes a few seconds')}</small></button>`}`}}
 return''}
function updEdges(){const on=new Set();if(G.warn)SIDES[G.warn.s].e.split('').forEach(e=>on.add(e));for(const w of G.worries)if(w.age<4)SIDES[w.side].e.split('').forEach(e=>on.add(e));
 for(const e of 'NSEW'){const el=$('#e'+e);const want=on.has(e)&&!reduced();if(el.classList.contains('on')!==want)el.classList.toggle('on',want)}}
function updHint(){HINT=null;const box=$('#hint');if(S.hints&&!G.finale){for(const h of HINTS){if(G.hints[h.id])continue;if(h.done(G)){G.hints[h.id]=1;continue}if(h.show(G)){HINT=h;break}}}
 if(HINT){setTxt('#hintTxt',HINT.t);box.hidden=false}else box.hidden=true;
 const canB=BUILD_ORDER.some(id=>!canBuild(id));$('#buildBtn').classList.toggle('glow',(HINT&&HINT.btn)||(canB&&G.t-Math.max(G.lastBuildMenuT,G.lastBuildT)>30))}
function updOver(){const d=$('#decBtn'),n=G.queue.length;d.hidden=!n||G.finale;if(n)setHTML(d,`<b>Decisions waiting (${n})</b><small>${esc(P[STORY[G.queue[0]].who]?P[STORY[G.queue[0]].who].name+': ':'')}${esc(tx(STORY[G.queue[0]].title))} · key D</small>`);
 const p=$('#puzBtn');p.hidden=!G.puzzle||G.finale;if(G.puzzle)setHTML(p,`<b>${esc(PUZ[G.puzzle].btn)}</b><small>Optional · skipping costs nothing · key P</small>`)}
function uiTick(){if(!G||BOT.on)return;updTop();setHTML($('#goalsBox'),goalsHTML());const[a,m]=advisor();setTxt('#advTxt',a);setTxt('#advMoreTxt',m);
 updBottom();setHTML($('#selPanel'),selHTML());updEdges();updHint();updOver();
 uiTick.n=(uiTick.n||0)+1;if(uiTick.n%3===0){drawPie();drawMarket()}}
