/* ---------- 08 DRAWING (B, RPG): camera that follows you, people, creatures, juice ---------- */
const cv=$('#cv'),ctx=cv.getContext('2d');
const spc=document.createElement('canvas');spc.width=PW;spc.height=PH;const spx=spc.getContext('2d');
let VW=0,VH=0,SC=3,DPR=1;const CAM={x:0,y:0,init:false};
const sx=x=>(x-CAM.x)*SC, sy=y=>(y-CAM.y)*SC;
function resize(){const r=$('#world').getBoundingClientRect();DPR=window.devicePixelRatio||1;
 const w=Math.max(1,Math.round(r.width*DPR)),h=Math.max(1,Math.round(r.height*DPR));if(w!==VW||h!==VH){VW=w;VH=h;cv.width=w;cv.height=h}
 SC=Math.max(2,Math.min(5,Math.floor(Math.min(w/(17*TS),h/(10*TS)))))}
function updateCamera(dt,snap){const vw=VW/SC,vh=VH/SC;let tx=G.pl.x-vw/2,ty=G.pl.y-8-vh/2;
 tx=vw>=PW?(PW-vw)/2:clamp(tx,0,PW-vw);ty=vh>=PH?(PH-vh)/2:clamp(ty,0,PH-vh);
 if(snap||!CAM.init){CAM.x=tx;CAM.y=ty;CAM.init=true}else{const k=Math.min(1,dt*6);CAM.x+=(tx-CAM.x)*k;CAM.y+=(ty-CAM.y)*k}
 CAM.x=Math.round(CAM.x*SC)/SC;CAM.y=Math.round(CAM.y*SC)/SC}
function blit(img){const vw=VW/SC,vh=VH/SC,x0=Math.max(0,CAM.x),y0=Math.max(0,CAM.y),x1=Math.min(PW,CAM.x+vw),y1=Math.min(PH,CAM.y+vh);
 if(x1<=x0||y1<=y0)return;ctx.drawImage(img,x0,y0,x1-x0,y1-y0,(x0-CAM.x)*SC,(y0-CAM.y)*SC,(x1-x0)*SC,(y1-y0)*SC)}
function drawPerson(c,x,y,p,fr,dir,hat,back){x=Math.round(x);y=Math.round(y);
 c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x-3,y-1,7,2);
 if(p.kid){c.fillStyle=p.pants;c.fillRect(x-2,y-3,1,fr?3:2);c.fillRect(x+1,y-3,1,fr?2:3);c.fillStyle=p.shirt;c.fillRect(x-2,y-6,4,3);c.fillStyle=p.skin;c.fillRect(x-2,y-10,4,4);
  c.fillStyle=p.hair;c.fillRect(x-2,y-11,4,2);c.fillRect(dir<0?x+1:x-2,y-10,1,2);c.fillStyle='#1a1a1a';c.fillRect(dir<0?x-1:x+1,y-8,1,1);return}
 c.fillStyle=p.pants;if(fr){c.fillRect(x-2,y-4,2,4);c.fillRect(x+1,y-4,2,3)}else{c.fillRect(x-2,y-4,2,3);c.fillRect(x+1,y-4,2,4)}
 c.fillStyle=p.shirt;c.fillRect(x-3,y-9,7,5);c.fillStyle=shade(p.shirt,-0.25);c.fillRect(x-3,y-5,7,1);
 c.fillStyle=p.skin;c.fillRect(x-4,y-8,1,3);c.fillRect(x+4,y-8,1,3);c.fillRect(x-2,y-14,5,5);
 c.fillStyle=p.hair;if(back){c.fillRect(x-2,y-15,5,5)}else{c.fillRect(x-2,y-15,5,2);c.fillRect(dir<0?x+2:x-2,y-14,1,3);c.fillStyle='#1a1a1a';c.fillRect(dir<0?x-1:x+1,y-12,1,1)}
 if(hat){c.fillStyle='#f2c14e';c.fillRect(x-3,y-16,7,2);c.fillRect(x-2,y-17,5,1);c.fillStyle='#c99a2e';c.fillRect(x-3,y-15,7,1)}}
function drawWorry(c,w,t){const x=Math.round(w.x),y=Math.round(w.y+Math.sin(t*6+w.id));
 c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x-5,y,10,2);c.fillStyle=w.col;c.fillRect(x-5,y-9,10,8);c.fillRect(x-4,y-11,2,2);c.fillRect(x+2,y-11,2,2);
 c.fillStyle=shade(w.col,-0.3);c.fillRect(x-5,y-2,10,1);const f=Math.floor(t*8+w.id)%2;c.fillStyle=shade(w.col,-0.45);c.fillRect(x-4,y-1,2,f?2:1);c.fillRect(x+2,y-1,2,f?1:2);
 c.fillStyle='#fff';c.fillRect(x-3,y-7,2,2);c.fillRect(x+1,y-7,2,2);c.fillStyle='#e0303a';c.fillRect(x-2,y-6,1,1);c.fillRect(x+2,y-6,1,1);
 c.fillStyle='#fff';c.fillRect(x-2,y-4,1,1);c.fillRect(x,y-4,1,1);c.fillRect(x+2,y-4,1,1)}
function drawFrog(c,f){const x=Math.round(f.x),y=Math.round(f.y);c.fillStyle='#3f9a3a';c.fillRect(x-2,y-2,4,2);c.fillStyle='#62c058';c.fillRect(x-2,y-3,1,1);c.fillRect(x+1,y-3,1,1);c.fillStyle='#1a1a1a';c.fillRect(x-2,y-3,1,1)}
function drawDog(c,d){const x=Math.round(d.x),y=Math.round(d.y),s=d.dir<0?-1:1;c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x-3,y-1,7,1);c.fillStyle='#8a5a2b';c.fillRect(x-3,y-5,6,3);c.fillRect(x+(s>0?2:-4),y-7,3,3);
 c.fillStyle='#5a3a1e';c.fillRect(x+(s>0?3:-4),y-7,1,1);c.fillRect(x-(s>0?4:-3),y-6,1,2);c.fillRect(x-2,y-2,1,d.fr?2:1);c.fillRect(x+1,y-2,1,d.fr?1:2)}
function drawBirds(c,b,t){c.fillStyle='#2b2b38';for(let i=0;i<b.n;i++){const x=Math.round(b.x-i*9*Math.sign(b.vx)),y=Math.round(b.y+(i%2)*6+Math.sin(t*3+i)*2),u=Math.floor(t*6+i)%2;c.fillRect(x-2,y-u,2,1);c.fillRect(x+1,y-u,2,1);c.fillRect(x,y,1,1)}}
function drawCritter(c,k,t){const x=Math.round(k.x),y=Math.round(k.y),f=Math.floor(t*6)%2;c.fillStyle='rgba(0,0,0,.2)';if(k.type!=='eagle')c.fillRect(x-6,y-1,12,2);
 if(k.type==='sheep'){c.fillStyle='#a07850';c.fillRect(x-5,y-7,9,4);c.fillRect(x+3,y-9,3,3);c.fillStyle='#e8dcc0';c.fillRect(x-5,y-4,9,1);c.fillStyle='#6a4a2a';c.fillRect(x+3,y-11,3,2);c.fillRect(x+5,y-10,1,2);c.fillStyle='#5a3a1e';c.fillRect(x-4,y-3,1,f?3:2);c.fillRect(x+2,y-3,1,f?2:3)}
 else if(k.type==='bear'){c.fillStyle='#2a2422';c.fillRect(x-6,y-8,11,6);c.fillRect(x-3,y-11,6,4);c.fillRect(x-3,y-12,1,1);c.fillRect(x+2,y-12,1,1);c.fillStyle='#8a6a4a';c.fillRect(x-1,y-9,2,1);c.fillStyle='#1a1414';c.fillRect(x-5,y-2,2,f?2:1);c.fillRect(x+2,y-2,2,f?1:2)}
 else if(k.type==='eagle'){const u=f?-2:1;c.fillStyle='#6a4424';c.fillRect(x-3,y-2,7,3);c.fillRect(x-9,y-2+u,6,1);c.fillRect(x+4,y-2+u,6,1);c.fillRect(x-7,y-1+u,3,1);c.fillRect(x+5,y-1+u,3,1);c.fillStyle='#f3efe6';c.fillRect(x-5,y-2,2,2);c.fillStyle='#f2c14e';c.fillRect(x-6,y-1,1,1)}
 else if(k.type==='fox'){c.fillStyle='#d9662a';c.fillRect(x-4,y-6,8,3);c.fillRect(x+3,y-8,3,3);c.fillRect(x-8,y-6,4,2);c.fillStyle='#ffffff';c.fillRect(x-9,y-6,1,2);c.fillRect(x+4,y-6,2,1);c.fillStyle='#2b2b38';c.fillRect(x+4,y-9,1,1);c.fillRect(x-3,y-3,1,f?3:2);c.fillRect(x+2,y-3,1,f?2:3)}
 else{c.fillStyle='#5a3a22';c.fillRect(x-7,y-11,13,6);c.fillRect(x-9,y-12,4,6);c.fillStyle='#c8a878';c.fillRect(x-11,y-16,3,1);c.fillRect(x-7,y-16,3,1);c.fillRect(x-10,y-15,5,1);c.fillRect(x-8,y-14,1,2);c.fillStyle='#3a2414';c.fillRect(x-6,y-5,2,f?5:4);c.fillRect(x+3,y-5,2,f?4:5)}}
function drawSprites(c){const t=performance.now()/1000;
 c.fillStyle='rgba(255,255,255,.55)';for(let y=3;y<MH;y++){const rx=MAP.river[y-3],ph=(t*0.8+y*0.37)%1;c.fillRect(rx*TS+Math.floor(ph*28)+2,y*TS+Math.floor(hh(rx,y,5)*12)+2,2,1)}
 if(G.b.garden&&GARDEN){const[x,y]=GARDEN,sea=seasonOf(G.m);if(sea!=='winter')for(let r=0;r<4;r++)for(let i=0;i<9;i++){const px=x+7+i*6,py=y+9+r*9,sw=Math.round(Math.sin(t*2+i*0.7+r)*0.8);
  c.fillStyle='#3f9a3a';c.fillRect(px+sw,py-3,1,3);c.fillRect(px-1+sw,py-3,3,1);if(sea!=='spring'&&(i+r)%3===0){c.fillStyle=['#e0403a','#f29a2a','#f2d04e','#b84ac0'][r];c.fillRect(px+sw,py-4,2,2)}}}
 if(G.b.townhall&&FLAG)for(let i=0;i<7;i++){c.fillStyle=i<3?'#3f72c0':'#d65a5a';c.fillRect(FLAG[0]+i,FLAG[1]+Math.round(Math.sin(t*5-i*0.8)),1,5)}
 for(let i=0;i<LIGHTS.length;i++)if(hh(i,Math.floor(t*3+i*0.37),9)>0.45){c.fillStyle=i%3?'#62d68f':'#72d6ea';c.fillRect(LIGHTS[i][0],LIGHTS[i][1],1,1)}
 if(SCREEN){c.fillStyle=Math.floor(t*2)%2?'#72d6ea':'#3b8fb3';c.fillRect(SCREEN[0],SCREEN[1],SCREEN[2],SCREEN[3]);c.fillStyle='#eef1f8';c.fillRect(SCREEN[0]+1,SCREEN[1]+1+Math.floor(t*4)%3,4,1)}
 for(const k of G.cons){const pl=plotOf(k.id);if(!pl)continue;const[x,y,w,h]=pl.map(v=>v*TS);c.fillStyle='#8a5a2b';for(let i=x+2;i<x+w-2;i+=6)c.fillRect(i,y+4,1,h-6);for(let j=y+6;j<y+h-2;j+=7)c.fillRect(x+2,j,w-4,1);c.fillStyle='#f2c14e';c.fillRect(x+2,y+h-3,Math.round((w-4)*k.t/k.dur),2)}
 for(const p of FX.parts){c.globalAlpha=clamp(p.life/p.max*1.5,0,1);c.fillStyle=p.col;c.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s)}c.globalAlpha=1;
 const ents=[];for(const v of G.vill)ents.push([v.y,()=>drawPerson(c,v.x,v.y,P[v.id],v.path.length||v.tgt?v.fr:0,v.dir)]);
 const pl=G.pl;ents.push([pl.y+0.5,()=>drawPerson(c,pl.x,pl.y,YOU,pl.moving?pl.fr:0,pl.face==='left'?-1:1,true,pl.face==='up')]);
 for(const f of G.frogs)ents.push([f.y,()=>drawFrog(c,f)]);if(G.dog)ents.push([G.dog.y,()=>drawDog(c,G.dog)]);
 for(const w of G.worries)ents.push([w.y,()=>drawWorry(c,w,t)]);if(G.critter)ents.push([G.critter.y,()=>drawCritter(c,G.critter,t)]);
 ents.sort((p,q)=>p[0]-q[0]).forEach(e=>e[1]());if(G.birds)drawBirds(c,G.birds,t)}
function otext(t,x,y,col,fs){ctx.font=`bold ${fs}px ${MONO}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=Math.max(2,fs/4);ctx.strokeStyle='rgba(8,10,20,.9)';ctx.strokeText(t,x,y);ctx.fillStyle=col;ctx.fillText(t,x,y)}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function bubble(t,x,y,fs,o){o=o||{};ctx.font=`${fs}px system-ui,sans-serif`;const lines=wrapText(t,o.max||24);const lh=fs*1.25,w=Math.max(...lines.map(l=>ctx.measureText(l).width))+fs,h=lines.length*lh+fs*0.5;
 let bx=clamp(x-w/2,4,VW-w-4),by=Math.max(4,y-h-fs*0.5);ctx.fillStyle=o.bg||'rgba(255,255,255,.96)';rr(bx,by,w,h,fs*0.4);ctx.fill();ctx.lineWidth=Math.max(1.5,fs/8);ctx.strokeStyle=o.border||'#1a1f2e';ctx.stroke();
 const px=clamp(x,bx+8,bx+w-8);ctx.beginPath();ctx.moveTo(px-fs*0.3,by+h-1);ctx.lineTo(px,by+h+fs*0.45);ctx.lineTo(px+fs*0.3,by+h-1);ctx.fillStyle=o.bg||'rgba(255,255,255,.96)';ctx.fill();
 ctx.fillStyle=o.col||'#1a1f2e';ctx.textAlign='left';ctx.textBaseline='top';lines.forEach((l,i)=>ctx.fillText(l,bx+fs*0.5,by+fs*0.25+i*lh))}
function marker(ch,x,y,fs,col){ctx.fillStyle=col;rr(x-fs*0.55,y-fs*0.65,fs*1.1,fs*1.3,fs*0.25);ctx.fill();ctx.strokeStyle='#2a2410';ctx.lineWidth=2;ctx.stroke();otext(ch,x,y,'#2a2410',fs)}
function edgeArrow(x,y,label,col,fs){const cx=VW/2,cy=VH/2,dx=sx(x)-cx,dy=sy(y)-cy,m=fs*2.2;const k=Math.min((cx-m)/Math.abs(dx||1e-6),(cy-m)/Math.abs(dy||1e-6));const ax=cx+dx*k,ay=cy+dy*k,ang=Math.atan2(dy,dx);
 ctx.save();ctx.translate(ax,ay);ctx.rotate(ang);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(fs*0.9,0);ctx.lineTo(-fs*0.5,-fs*0.6);ctx.lineTo(-fs*0.5,fs*0.6);ctx.closePath();ctx.fill();ctx.restore();
 otext(label,clamp(ax-Math.cos(ang)*fs*2.2,fs*3,VW-fs*3),clamp(ay-Math.sin(ang)*fs*1.4,fs,VH-fs),col,Math.round(fs*0.85))}
const onScreen=(x,y)=>{const X=sx(x),Y=sy(y);return X>-10&&Y>-10&&X<VW+10&&Y<VH+10};
function drawScreen(){const fs=Math.max(12,Math.round(SC*5.5)),T=performance.now()/1000;
 for(const w of G.worries){if(onScreen(w.x,w.y))otext(w.text,sx(w.x),sy(w.y-15),'#ffd6f5',fs);else edgeArrow(w.x,w.y,'worry','#d9a6ff',fs)}
 for(const v of G.vill){const p=P[v.id],quest=G.calls[v.id],puz=G.puzzle&&PUZ[G.puzzle].who===v.id;const bob=Math.sin(T*5)*SC;
  if(onScreen(v.x,v.y)){if(quest)marker('!',sx(v.x),sy(v.y-24)+bob,fs,'#f2c14e');else if(puz)marker('?',sx(v.x),sy(v.y-24)+bob,fs,'#72d6ea');
   if(Math.hypot(v.x-G.pl.x,v.y-G.pl.y)<48)otext(p.name,sx(v.x),sy(v.y+5),'#ffffff',Math.round(fs*0.8));
   if(v.sayT>0&&v.say)bubble(v.say,sx(v.x),sy(v.y-(quest||puz?32:19)),fs*0.95,{max:24})}
  else if(quest)edgeArrow(v.x,v.y,p.name,'#f2c14e',fs);else if(puz)edgeArrow(v.x,v.y,p.name+' ?','#72d6ea',fs)}
 if(G.critter){if(onScreen(G.critter.x,G.critter.y))otext(CRITTERS.find(c=>c.id===G.critter.type).name,sx(G.critter.x),sy(G.critter.y-18),'#bff3ff',Math.round(fs*0.85));else edgeArrow(G.critter.x,G.critter.y,'visitor','#72d6ea',fs)}
 for(const b of FX.bubbles)bubble(b.t,sx(b.x),sy(b.y),fs*0.95,{max:30,bg:'rgba(16,26,48,.96)',col:'#cfefff',border:'#72d6ea'});
 for(const f of FX.floats){ctx.globalAlpha=clamp(f.life/f.max*2,0,1);otext(f.t,sx(f.x),sy(f.y),f.col,fs)}ctx.globalAlpha=1;
 if(!MODAL&&!G.finale){const it=interactTarget();if(it){const X=sx(G.pl.x),Y=sy(G.pl.y-26)+Math.sin(T*4)*SC*0.6;ctx.font=`bold ${Math.round(fs*0.9)}px ${MONO}`;const label='E · '+it.label,w=ctx.measureText(label).width+fs;
  ctx.fillStyle='rgba(42,36,16,.95)';rr(X-w/2,Y-fs*0.75,w,fs*1.5,fs*0.3);ctx.fill();ctx.strokeStyle='#f2c14e';ctx.lineWidth=2;ctx.stroke();otext(label,X,Y,'#ffe08a',Math.round(fs*0.9))}}
 if(HINT&&HINT.ring){const p=HINT.ring();if(p&&onScreen(p.x,p.y)){ctx.strokeStyle='#f2c14e';ctx.lineWidth=Math.max(2,SC*0.8);ctx.beginPath();ctx.arc(sx(p.x),sy(p.y-8),(15+Math.sin(T*6)*2)*SC,0,Math.PI*2);ctx.stroke()}}
 for(const c of FX.conf){ctx.fillStyle=c.c;ctx.fillRect(c.x,c.y,c.r,c.r*0.6)}}
function render(){resize();if(bgDirty){renderBG();buildGrid();bgDirty=false}
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#0e1524';ctx.fillRect(0,0,VW,VH);
 blit(bgc);spx.clearRect(0,0,PW,PH);drawSprites(spx);blit(spc);
 ctx.fillStyle=AGES[ageI()].tint;ctx.fillRect(0,0,VW,VH);
 const dk=darkness();if(dk>0.01){ctx.fillStyle=`rgba(12,18,48,${dk})`;ctx.fillRect(0,0,VW,VH);ctx.globalCompositeOperation='lighter';
  for(const w of WIN){if(!onScreen(w[0],w[1]))continue;const cx=sx(w[0]+w[2]/2),cy=sy(w[1]+w[3]/2),R=10*SC,g=ctx.createRadialGradient(cx,cy,0,cx,cy,R);g.addColorStop(0,`rgba(255,190,90,${0.5*dk})`);g.addColorStop(1,'rgba(255,190,90,0)');ctx.fillStyle=g;ctx.fillRect(cx-R,cy-R,2*R,2*R)}
  ctx.globalCompositeOperation='source-over'}
 drawScreen()}
function fxUpdate(dt){
 if(!reduced()){FX.smokeT-=dt;if(FX.smokeT<=0){FX.smokeT=0.45;for(const ch of CHIM)FX.parts.push({x:ch[0]+rnd(-1,1),y:ch[1],vx:rnd(2,5),vy:rnd(-9,-6),life:2.2,max:2.2,col:ch[2]==='dark'?'#4a4f5a':'#d8dde6',s:2,k:'smoke'})}
  FX.sparkT-=dt;if(SPARK&&FX.sparkT<=0&&darkness()<0.3&&!G.retired){FX.sparkT=rnd(0.4,1.2);for(let i=0;i<3;i++)FX.parts.push({x:SPARK[0]+rnd(-4,4),y:SPARK[1],vx:rnd(-20,20),vy:rnd(-30,-10),life:0.5,max:0.5,col:'#ffd35a',s:1,g:60})}}
 for(const p of FX.parts){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g)p.vy+=p.g*dt;if(p.k==='smoke'&&p.life<1.2)p.s=3}
 FX.parts=FX.parts.filter(p=>p.life>0);if(FX.parts.length>400)FX.parts.splice(0,FX.parts.length-400);
 for(const f of FX.floats){f.life-=dt;f.y-=12*dt}FX.floats=FX.floats.filter(f=>f.life>0);
 for(const b of FX.bubbles)b.life-=dt;FX.bubbles=FX.bubbles.filter(b=>b.life>0);
 for(const c of FX.conf){c.life-=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=300*dt*DPR;c.vx*=0.99}FX.conf=FX.conf.filter(c=>c.life>0&&c.y<VH+20)}
function floatAt(x,y,t,col){if(BOT.on)return;FX.floats.push({x,y,t,col,life:1.4,max:1.4})}
function burst(x,y,col,n){if(BOT.on||reduced())return;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=rnd(10,40);FX.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-10,life:0.6,max:0.6,col,s:2,g:40})}}
function confetti(n){if(BOT.on||reduced())return;const cols=['#f2c14e','#62d68f','#72d6ea','#ff7f70','#b896e6','#ffffff'];for(let i=0;i<n;i++)FX.conf.push({x:VW/2+rnd(-VW*0.3,VW*0.3),y:rnd(-20,VH*0.15),vx:rnd(-120,120)*DPR,vy:rnd(-220,40)*DPR,c:pick(cols),r:rnd(4,8)*DPR,life:rnd(1,2)})}
function drawPortrait(el,id){const c=el.getContext('2d');c.imageSmoothingEnabled=false;const o=document.createElement('canvas');o.width=16;o.height=19;const x=o.getContext('2d');x.fillStyle='#1c2a48';x.fillRect(0,0,16,19);
 if(id&&id.startsWith('critter:'))drawCritter(x,{type:id.slice(8),x:8,y:15},0);else drawPerson(x,8,18,P[id]||YOU,0,1,!P[id]||id==='you');c.clearRect(0,0,48,57);c.drawImage(o,0,0,48,57)}
