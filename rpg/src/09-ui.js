/* ---------- 09 UI (RPG): stats on top, quest log at the side, a small action bar ---------- */
function toast(msg,kind,ms){if(BOT.on)return;const el=document.createElement('div');el.className='toast '+(kind||'info');el.textContent=msg;const box=$('#toasts');box.appendChild(el);
 while(box.children.length>4)box.firstChild.remove();setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),450)},ms||4500);$('#sr').textContent=msg}
function banner(t,s){if(BOT.on)return;const b=$('#banner');b.innerHTML=`<div class="bx"><h2>${esc(t)}</h2><p>${esc(s)}</p></div>`;b.hidden=false;clearTimeout(banner.tm);banner.tm=setTimeout(()=>b.hidden=true,2600)}
let AC=null;
function snd(k){if(BOT.on||!S.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const now=AC.currentTime;
 const tone=(f,d,type,v,t0,f2)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,now+(t0||0));if(f2)o.frequency.exponentialRampToValueAtTime(f2,now+(t0||0)+d);g.gain.setValueAtTime(v||0.04,now+(t0||0));g.gain.exponentialRampToValueAtTime(0.0001,now+(t0||0)+d);o.connect(g).connect(AC.destination);o.start(now+(t0||0));o.stop(now+(t0||0)+d+0.02)};
 ({click:()=>tone(660,0.06,'square',0.03),tick:()=>tone(1320,0.05,'triangle',0.04),pop:()=>tone(420,0.09,'square',0.035,0,900),chime:()=>{tone(880,0.25,'triangle',0.05);tone(1320,0.3,'triangle',0.04,0.08)},
  fanfare:()=>[523,659,784,1046].forEach((f,i)=>tone(f,0.18,'square',0.035,i*0.11)),low:()=>tone(196,0.28,'triangle',0.06),horn:()=>tone(147,0.35,'sawtooth',0.02,0,130),
  build:()=>{tone(220,0.06,'square',0.05);tone(220,0.06,'square',0.05,0.12);tone(988,0.3,'triangle',0.05,0.24)},coin:()=>{tone(988,0.06,'square',0.035);tone(1318,0.12,'square',0.035,0.06)},
  wrong:()=>tone(160,0.3,'sine',0.06),hit:()=>tone(240,0.08,'square',0.05,0,120),boss:()=>{tone(110,0.5,'sawtooth',0.04);tone(98,0.6,'sawtooth',0.03,0.25)}})[k]()}catch(e){}}
const setTxt=(sel,t)=>{const el=$(sel);if(el&&el.textContent!==t)el.textContent=t};
const setHTML=(el,h)=>{if(el&&el._h!==h){el._h=h;el.innerHTML=h;return true}return false};
function trend(sel,key){const h=G.hist,el=$(sel);if(h.length<2){el.textContent='';return}const d=h[h.length-1][key]-h[h.length-2][key];
 const t=d>0.5?'▲':d<-0.5?'▼':'';if(el.textContent!==t){el.textContent=t;el.className='tr '+(d>0.5?'up':d<-0.5?'down':'')}}
function updTop(){setTxt('#dateTxt',G.finale?'Sep 2026':seasonName(G.m));setTxt('#ageTxt',G.finale?'Finale · the experiment':`Age ${G.age+1} of 5 · ${AGES[G.age].name}`);
 setTxt('#vCash',money(G.cash));trend('#tCash','cash');setTxt('#vStash',money(G.stash));trend('#tStash','stash');
 const fr=freedom(),hp=happiness();setTxt('#vFree',pct(fr));$('#bFree').style.width=Math.min(100,fr*100)+'%';
 setTxt('#vFear',String(Math.round(G.fear)));$('#bFear').style.width=G.fear+'%';setTxt('#vHappy',String(Math.round(hp)));$('#bHappy').style.width=hp+'%';
 const lv=level();setTxt('#vLv',`Lv ${lv}`);const lo=LV_T[lv-1],hi=LV_T[lv]||LV_T[lv-1]+80;$('#bLv').style.width=clamp((G.bad-lo)/(hi-lo),0,1)*100+'%';$('#chLv').title=`Badassity ${Math.round(G.bad)} · next level at ${hi}`;
 const max=G.retired?5:3;setHTML($('#chEnergy'),Array.from({length:max},(_,i)=>`<i class="pip ${i<G.energy?'on':''}"></i>`).join(''));$('#chEnergy').title=`${G.energy} of ${max} energy left this season`;$('#chEnergy').setAttribute('aria-label',`Energy: ${G.energy} of ${max}`);
 const pb=$('#bPause'),pi=G.paused?'play':'pause';if(pb._i!==pi){pb._i=pi;pb.innerHTML=`<span class="ic">${svgIcon(pi)}</span>`}
 const sb=$('#bSound'),si=S.sound?'sound':'mute';if(sb._i!==si){sb._i=si;sb.innerHTML=`<span class="ic">${svgIcon(si)}</span>`}}
function questHTML(){if(G.finale)return`<h3>Finale · September 2026</h3><p>The article is written. Time for the big decision.</p>`;
 const a=G.age,A=AGES[a],p=ageProgress(),goals=GOALS[a].filter(g=>!G.goalsDone[g.id]).slice(0,2),doneN=GOALS[a].length-GOALS[a].filter(g=>!G.goalsDone[g.id]).length;
 let h=`<h3>Age ${a+1} of 5 · ${esc(A.name)}</h3><div class="sub">${A.years}. ${esc(A.idea)}</div>
 <div class="agebar" role="progressbar" aria-label="Progress to the next age" aria-valuenow="${Math.round(p*100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${(p*100).toFixed(1)}%"></i>${[0.25,0.5,0.75].map(q=>`<span class="ch" style="left:${q*100}%" title="Reward chest at ${q*100}%">${svgIcon(G.chests[a+':'+q]?'chestO':'chest')}</span>`).join('')}</div>
 <div class="sub">${a<4?`Next age: ${AGES[a+1].name}, ${dateStr(AGE_START[a+1])}`:`Finale: ${dateStr(END_M)}`} · Goals ${doneN}/${GOALS[a].length}</div>`;
 for(const g of goals){const pr=clamp(g.p(G),0,1);h+=`<div class="goal"><span class="bx" aria-hidden="true"></span><div style="flex:1"><div>${esc(g.t)}</div><small>${g.lab?esc(g.lab(G))+' · ':''}Reward: ${rwText(g.rw)}</small><div class="gprog"><i style="width:${(pr*100).toFixed(0)}%"></i></div></div></div>`}
 if(!goals.length)h+=`<div class="goal done"><span class="bx" aria-hidden="true"></span><div>All goals done this age. Nice work!</div></div>`;
 const qs=G.queue.filter(id=>STORY[id].who);if(qs.length||G.puzzle){h+=`<h3 style="margin-top:10px">Neighbors waiting</h3>`;
  for(const id of qs){const s=STORY[id],w=P[s.who];h+=`<div class="qrow"><b class="gold">!</b> ${esc(w.name)}: ${esc(tx(s.title))}<small>Waiting by ${esc(PEOPLE.find(p=>p.home===w.home).name)}'s house · leaves in about ${Math.max(1,Math.ceil((12-(G.m-(G.qAt[id]||G.m)))/6))} season(s)</small></div>`}
  if(G.puzzle){const z=PUZ[G.puzzle];h+=`<div class="qrow"><b style="color:var(--cyan)">?</b> ${esc(P[z.who].name)}: ${esc(z.btn)}<small>Optional math with your real numbers</small></div>`}}
 return h}
function advisor(){const sp=annualSpend(),dd=drawdown();
 if(G.finale)return[`It's decision time.`,`Look at your Freedom number and your fear. There is no single right answer.`];
 if(!G.b.kiosk)return[`Build the Index Fund Kiosk on the lot east of your house.`,`An index fund owns a slice of every big company. Cash in a drawer doesn't grow.`];
 if(G.cash<0)return[`You're spending more than you earn. Try the Frugal lifestyle at the kiosk.`,`Every $1 of yearly spending you cut is $1 saved, and lowers your FI number by $25.`];
 if(G.fear>=70)return[`Your fear is high. Hike, skip stones or have coffee with a friend.`,`Fear is useful for lions, not stock charts. Action cures fear.`];
 if(dd>=0.2&&G.stash>1000)return[`Stocks are "on sale". Selling now turns a paper loss into a real one.`,`Every crash so far has been followed by a recovery for the whole market.`];
 if(G.cash>sp/4&&!G.autoInvest&&!G.retired)return[`Idle cash isn't growing. Visit the kiosk to invest it.`,`Keep a few months of bills in cash and let the rest work. Auto-invest does it for you.`];
 if(freedom()>=1&&!G.retired)return[`Your stash is 25× your spending. You can retire at the kiosk!`,`The 4% rule: spending about 4% of your stash a year has historically lasted 30+ years.`];
 if(G.energy===0)return[`Out of energy. Sleep at home (or press Z) to start the next season.`,`Each season is half a year. The market moves while you sleep.`];
 if(happiness()<55)return[`Money is one slice of happiness. Friends, gratitude and the outdoors fill the rest.`,`Coffee with a friend, the garden and hiking all fill your pie.`];
 return[AGES[ageI()].idea,`Your savings rate is ${pct(saveRate())}. A higher savings rate is the fastest way to more Freedom.`]}
function drawPie(){const el=$('#pieCv');const W=120;if(el.width!==W*DPR){el.width=W*DPR;el.height=W*DPR;el.style.width=W+'px';el.style.height=W+'px'}const c=el.getContext('2d');c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,W,W);
 const sl=[['Genetics (luck)',G.gen,45,'#8a93a8'],['Relationships',G.pie.rel,20,'#e07a3f'],['Healthy activities',G.pie.health,10,'#a8683a'],['Life situation',lifeSlice(),10,'#7fae4a'],['Gratitude',G.pie.grat,5,'#f2c14e'],['Optimism',optimism(),5,'#ff9f5a'],['Kindness',G.pie.kind,5,'#62d68f']];
 let a0=-Math.PI/2;const cx=60,cy=60,R=56;for(const s of sl){const span=s[2]/100*Math.PI*2;c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,R,a0,a0+span);c.closePath();c.fillStyle='#0c1220';c.fill();
  const fr=clamp(s[1]/s[2],0,1);c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,R*(0.25+0.75*fr),a0,a0+span);c.closePath();c.fillStyle=s[3];c.fill();c.strokeStyle='#1b2540';c.lineWidth=1.5;c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,R,a0,a0+span);c.closePath();c.stroke();a0+=span}
 setHTML($('#pieLeg'),sl.map(s=>`<div><span><i class="sw" style="background:${s[3]}"></i>${s[0]}</span><b>${Math.round(s[1])}/${s[2]}</b></div>`).join('')+`<div><span>Total</span><b class="gold">${Math.round(happiness())}</b></div>`)}
function drawMarket(){const el=$('#mktCv');const W=280,H=110;if(el.width!==W*DPR){el.width=W*DPR;el.height=H*DPR;el.style.width='100%';el.style.maxWidth=W+'px'}const c=el.getContext('2d');c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,W,H);
 const h=G.hist.slice(-60);if(h.length<2){c.fillStyle='#0c1220';c.fillRect(0,0,W,H);c.fillStyle='#b8c2d8';c.font='11px '+MONO;c.fillText('The chart fills in as seasons pass.',8,58);return}
 const line=(vals,y0,hh,col,extra)=>{let mn=Math.min(...vals),mx=Math.max(...vals);if(extra!==undefined){mn=Math.min(mn,extra);mx=Math.max(mx,extra)}if(mx-mn<1e-9)mx=mn+1;const X=i=>4+i*(W-8)/(vals.length-1),Y=v=>y0+hh-(v-mn)/(mx-mn)*hh;
  c.strokeStyle=col;c.lineWidth=2;c.beginPath();vals.forEach((v,i)=>i?c.lineTo(X(i),Y(v)):c.moveTo(X(i),Y(v)));c.stroke();return Y};
 c.fillStyle='#0c1220';c.fillRect(0,0,W,H);c.fillStyle='#b8c2d8';c.font='10px '+MONO;c.textAlign='left';c.fillText('Market index',4,11);c.fillText('Your stash',4,62);
 const Y1=line(h.map(x=>x.idx),14,36,'#72d6ea',G.peak);c.setLineDash([3,3]);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.beginPath();c.moveTo(4,Y1(G.peak));c.lineTo(W-4,Y1(G.peak));c.stroke();c.setLineDash([]);
 const fiV=G.flags.fiLine?h[h.length-1].fi:undefined;const Y2=line(h.map(x=>x.stash),66,38,'#f2c14e',fiV);
 if(fiV!==undefined){c.setLineDash([4,3]);c.strokeStyle='#62d68f';c.lineWidth=1.5;c.beginPath();c.moveTo(4,Y2(fiV));c.lineTo(W-4,Y2(fiV));c.stroke();c.setLineDash([]);c.fillStyle='#62d68f';c.textAlign='right';c.fillText('FI number',W-4,Y2(fiV)-3)}
 const dd=drawdown();setHTML($('#mktTxt'),`Index <b>${G.idx.toFixed(0)}</b> (×${(G.idx/100).toFixed(2)} since Aug 2006)${dd>0.01?` · <span class="bad">${pct(dd)} below its peak</span>`:' · <span class="ok">at its peak</span>'}<br>Stash <b>${money(G.stash)}</b> · FI number <b>${money(25*annualSpend())}</b>${G.mode!=='total'?` · Fund: <b>${G.mode==='ai'?'AI stocks':'World index'}</b>`:''}`)}
function updBar(){const it=!MODAL&&!G.finale?interactTarget():null;setTxt('#promptTxt',it?it.label:(G.energy>0?`${G.energy} energy left. Walk to a place and press E.`:'No energy left. Sleep at home, or press Z.'));
 $('#aAct').disabled=!it;$('#aSleep').disabled=!!(G.finale||G.ending);setTxt('#aSleepS',`Ends ${seasonName(G.m)}`);
 setHTML($('#lifeStats'),`${G.retired?'Retired':'Pay '+money(annualPay())+'/yr'} · Spend ${money(annualSpend())}/yr · Saving ${pct(saveRate())} · Power ${power()}`)}
function updHint(){HINT=null;const box=$('#hint');if(S.hints&&!G.finale){for(const h of HINTS){if(G.hints[h.id])continue;if(h.done(G)){G.hints[h.id]=1;continue}if(h.show(G)){HINT=h;break}}}
 if(HINT){setTxt('#hintTxt',HINT.t);box.hidden=false}else box.hidden=true}
function uiTick(){if(!G||BOT.on)return;updTop();setHTML($('#goalsBox'),questHTML());const[a,m]=advisor();setTxt('#advTxt',a);setTxt('#advMoreTxt',m);
 updBar();updHint();uiTick.n=(uiTick.n||0)+1;if(uiTick.n%3===0){drawPie();drawMarket()}}
