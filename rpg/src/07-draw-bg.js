/* ---------- 07 DRAWING (A): the town, drawn in code with 16 px tiles, cached ---------- */
const bgc=document.createElement('canvas');bgc.width=PW;bgc.height=PH;const bgx=bgc.getContext('2d');
function grassT(c,x,y,SP){const px=x*TS,py=y*TS;c.fillStyle=SP.g1;c.fillRect(px,py,TS,TS);for(let i=0;i<6;i++){c.fillStyle=i%2?SP.g2:SP.g3;c.fillRect(px+Math.floor(hh(x,y,i)*15),py+Math.floor(hh(x,y,i+9)*15),1,i%3?1:2)}}
function pathT(c,x,y,SP){const px=x*TS,py=y*TS;c.fillStyle=SP.path;c.fillRect(px,py,TS,TS);c.fillStyle=SP.pathE;
 const isP=(i,j)=>{const t=MAP.t[j]&&MAP.t[j][i];return t===1||t===3};
 if(!isP(x,y-1))c.fillRect(px,py,TS,1);if(!isP(x,y+1))c.fillRect(px,py+TS-1,TS,1);if(!isP(x-1,y))c.fillRect(px,py,1,TS);if(!isP(x+1,y))c.fillRect(px+TS-1,py,1,TS);
 for(let i=0;i<3;i++){c.fillStyle=i?SP.pathE:shade(SP.path,0.18);c.fillRect(px+2+Math.floor(hh(x,y,i)*12),py+2+Math.floor(hh(y,x,i)*12),1,1)}}
function waterT(c,x,y,SP){const px=x*TS,py=y*TS;c.fillStyle=SP.water;c.fillRect(px,py,TS,TS);c.fillStyle=SP.water2;
 for(let i=0;i<2;i++)c.fillRect(px+Math.floor(hh(x,y,i+3)*10),py+Math.floor(hh(x,y,i+7)*14),4,1);
 const land=(i,j)=>{const t=MAP.t[j]&&MAP.t[j][i];return t!==undefined&&t!==2&&t!==3};c.fillStyle=shade(SP.water,-0.3);if(land(x-1,y))c.fillRect(px,py,1,TS);if(land(x+1,y))c.fillRect(px+TS-1,py,1,TS)}
function bridgeT(c,x,y,SP){const px=x*TS,py=y*TS;c.fillStyle=SP.water;c.fillRect(px,py,TS,TS);c.fillStyle='#9a6a3a';c.fillRect(px,py+2,TS,12);c.fillStyle='#7a5028';for(let i=0;i<TS;i+=4)c.fillRect(px+i,py+2,1,12);c.fillStyle='#5a3a1e';c.fillRect(px,py+1,TS,2);c.fillRect(px,py+13,TS,2)}
function mountains(c,sea){c.fillStyle='#3e4a60';c.fillRect(0,0,PW,48);
 for(const p of MAP.peaks){const cx=p.x+p.w/2,top=48-p.h;
  for(let y=Math.floor(top);y<48;y++){const t=(y-top)/p.h,half=Math.round(t*p.w/2),snow=p.snow&&y<top+p.h*(sea==='winter'?0.5:0.28);
   c.fillStyle=snow?'#eef3f8':'#6b7a93';c.fillRect(Math.round(cx)-half,y,half,1);c.fillStyle=snow?'#cdd8e6':'#56647c';c.fillRect(Math.round(cx),y,half,1)}}
 c.fillStyle=SEASONS[sea].g2;c.fillRect(0,45,PW,3)}
function flowerT(c,f,SP,sea){if(!SP.flow.length)return;const px=f.x*TS,py=f.y*TS;for(let i=0;i<3;i++){c.fillStyle=SP.flow[Math.floor(hh(f.x,f.y,i+20)*SP.flow.length)];const a=2+Math.floor(hh(f.x,f.y,i+30)*11),b=2+Math.floor(hh(f.x,f.y,i+40)*11);c.fillRect(px+a,py+b,sea==='autumn'?2:1,1);if(sea!=='autumn'){c.fillStyle=SP.g2;c.fillRect(px+a,py+b+1,1,1)}}}
function rockT(c,r,sea){const px=r.x*TS+4,py=r.y*TS+8;c.fillStyle='#7d8798';c.fillRect(px,py,7,4);c.fillRect(px+1,py-1,5,1);c.fillStyle='#a3adbd';c.fillRect(px+1,py,3,1);c.fillStyle='#5d6676';c.fillRect(px,py+3,7,1);if(sea==='winter'){c.fillStyle='#f8fbff';c.fillRect(px+1,py-1,5,1)}}
function treeT(c,t,sea,SP){const px=t.x*TS,py=t.y*TS;
 if(t.pine){c.fillStyle='rgba(0,0,0,.18)';c.fillRect(px+3,py+14,10,2);c.fillStyle='#5a3a1e';c.fillRect(px+7,py+12,2,4);
  for(let i=0;i<3;i++){const w=12-i*3,y0=py+9-i*4;c.fillStyle='#2f6b3a';c.fillRect(px+8-w/2,y0,w,4);c.fillStyle='#3f8048';c.fillRect(px+8-w/2,y0,Math.ceil(w/2),1)}
  if(sea==='winter'){c.fillStyle='#f4f8fb';c.fillRect(px+6,py+1,4,1);c.fillRect(px+4,py+5,3,1);c.fillRect(px+10,py+9,3,1)}return}
 c.fillStyle='rgba(0,0,0,.18)';c.fillRect(px+3,py+13,11,3);c.fillStyle='#6a4424';c.fillRect(px+7,py+9,3,7);
 if(sea==='winter'){c.fillRect(px+4,py+5,1,5);c.fillRect(px+12,py+4,1,6);c.fillRect(px+5,py+5,7,1);c.fillRect(px+8,py+1,1,8);c.fillStyle='#f4f8fb';c.fillRect(px+4,py+4,2,1);c.fillRect(px+11,py+3,2,1);c.fillRect(px+7,py,3,1);return}
 c.fillStyle=SP.leaf;c.fillRect(px+3,py+3,11,7);c.fillRect(px+5,py+1,7,11);c.fillStyle=SP.leaf2;c.fillRect(px+5,py+2,4,3);c.fillRect(px+4,py+4,2,2);
 c.fillStyle=shade(SP.leaf,-0.25);c.fillRect(px+9,py+9,4,2);c.fillRect(px+12,py+6,2,3);
 if(t.v>0.7){c.fillStyle=sea==='autumn'?'#a8402a':'#d84a3a';c.fillRect(px+6,py+6,1,1);c.fillRect(px+10,py+4,1,1)}}
function houseBox(c,x,y,w,h,roof,wall,rh){c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+3,y+h-1,w-2,3);
 c.fillStyle=wall;c.fillRect(x+1,y+rh-2,w-2,h-rh+2);c.fillStyle=shade(wall,-0.18);c.fillRect(x+1,y+h-2,w-2,2);c.fillRect(x+1,y+rh-2,w-2,2);
 c.fillStyle=roof;c.fillRect(x-1,y,w+2,rh);c.fillStyle=shade(roof,-0.2);for(let yy=y+3;yy<y+rh-1;yy+=3)c.fillRect(x-1,yy,w+2,1);
 c.fillStyle=shade(roof,0.22);c.fillRect(x-1,y,w+2,1);c.fillStyle=shade(roof,-0.38);c.fillRect(x-1,y+rh-1,w+2,1);return y+rh}
function doorD(c,x,y,col){x=Math.round(x);c.fillStyle=shade(col,-0.3);c.fillRect(x-4,y-10,8,10);c.fillStyle=col;c.fillRect(x-3,y-9,6,9);c.fillStyle='#f2c14e';c.fillRect(x+1,y-5,1,1)}
function winD(c,x,y,w,h){w=w||6;h=h||5;c.fillStyle='#3a2a1a';c.fillRect(x-1,y-1,w+2,h+2);c.fillStyle='#8fd0f0';c.fillRect(x,y,w,h);c.fillStyle='#cfefff';c.fillRect(x,y,2,1);c.fillStyle='#3a2a1a';c.fillRect(x+Math.floor(w/2),y,1,h);WIN.push([x,y,w,h])}
function chimD(c,x,y){c.fillStyle='#8a5a4a';c.fillRect(x,y-4,5,8);c.fillStyle='#5a3a2a';c.fillRect(x,y-4,5,1);CHIM.push([x+2,y-5])}
function ringD(c,cx,cy,r){c.fillRect(cx-r,cy-1,1,3);c.fillRect(cx+r,cy-1,1,3);c.fillRect(cx-1,cy-r,3,1);c.fillRect(cx-1,cy+r,3,1)}
function homeD(c,h){const[x,y,w,hh2]=h.plot.map(v=>v*TS);const wy=houseBox(c,x+3,y+6,w-6,hh2-8,h.roof,h.wall,18);chimD(c,x+w-14,y+8);doorD(c,x+w/2,y+hh2-2,shade(h.roof,-0.2));winD(c,x+7,wy+4,5,5);winD(c,x+w-12,wy+4,5,5)}
function houseD(c){const[x,y,w,h]=HOUSE.map(v=>v*TS),A=AGES[ageI()];
 c.fillStyle='#efe4cc';for(let i=x+2;i<x+w-2;i+=4)c.fillRect(i,y+h-4,2,4);c.fillRect(x+2,y+h-3,w-4,1);
 const wy=houseBox(c,x+5,y+6,w-10,h-14,A.roof,A.wall,24);chimD(c,x+w-20,y+9);
 if(G.b.solar){c.fillStyle='#1f2f5c';c.fillRect(x+9,y+9,28,12);c.fillStyle='#5f86c8';for(let i=0;i<=4;i++)c.fillRect(x+9+i*7,y+9,1,12);c.fillRect(x+9,y+15,28,1);c.fillStyle='#a9c8f5';c.fillRect(x+10,y+10,5,1);c.fillRect(x+17,y+10,5,1)}
 doorD(c,x+w/2,y+h-8,'#7a3b2a');winD(c,x+11,wy+6);winD(c,x+w-17,wy+6);
 c.fillStyle='#8a5a2b';c.fillRect(x+10,wy+13,8,2);c.fillRect(x+w-18,wy+13,8,2);c.fillStyle='#ff7f70';c.fillRect(x+11,wy+12,2,1);c.fillRect(x+15,wy+12,1,1);c.fillStyle='#ffe08a';c.fillRect(x+w-17,wy+12,1,1);c.fillRect(x+w-14,wy+12,2,1);
 c.fillStyle='#4a4a5a';c.fillRect(x+w-7,y+h-13,1,9);c.fillStyle='#c4473b';c.fillRect(x+w-9,y+h-16,5,4);
 if(G.b.bikeshed){c.fillStyle='#2b2b38';ringD(c,x+12,y+h-9,2);ringD(c,x+19,y+h-9,2);c.fillStyle='#d65a5a';c.fillRect(x+13,y+h-11,6,1);c.fillRect(x+15,y+h-13,1,3)}}
function workshopD(c){const[x,y,w,h]=WORKSHOP.map(v=>v*TS),lvl=1+(G.b.nailgun?1:0)+(G.b.aitools?1:0);
 const wy=houseBox(c,x+3,y+8,w-6,h-12,'#9b3f2f',lvl>=3?'#dfe6ee':'#c98a5a',22);
 const dx=x+w/2-10,dy=y+h-20;c.fillStyle='#4a2e18';c.fillRect(dx,dy,20,16);c.fillStyle='#7a5230';c.fillRect(dx+1,dy+1,18,15);c.fillStyle='#4a2e18';c.fillRect(dx+9,dy+1,2,15);
 for(let i=0;i<14;i++){c.fillRect(dx+1+Math.floor(i*8/14),dy+1+i,1,1);c.fillRect(dx+18-Math.floor(i*8/14),dy+1+i,1,1)}
 winD(c,x+8,wy+5);winD(c,x+w-15,wy+5);
 c.fillStyle='#3a2a1a';c.fillRect(x+w/2-9,y+2,18,9);c.fillStyle='#ecd9ad';c.fillRect(x+w/2-8,y+3,16,7);c.fillStyle='#5d6a85';c.fillRect(x+w/2-4,y+4,7,2);c.fillStyle='#8a5a2b';c.fillRect(x+w/2-1,y+6,2,3);
 c.fillStyle='#c4924f';c.fillRect(x+2,y+h-7,12,2);c.fillRect(x+3,y+h-9,10,2);c.fillStyle='#8a5a2b';c.fillRect(x+2,y+h-7,1,2);c.fillRect(x+3,y+h-9,1,2);
 if(lvl>=2){c.fillStyle='#8c919c';c.fillRect(x+3,y+h-6,w-6,3);c.fillStyle='#6c717c';for(let i=x+5;i<x+w-4;i+=6)c.fillRect(i,y+h-6,1,3);c.fillStyle='#5a3a1e';c.fillRect(x+w-8,y,1,14);c.fillStyle='#3f7a8c';c.fillRect(x+w-7,y,6,4);c.fillStyle='#f2c14e';c.fillRect(x+w-5,y+1,2,2)}
 SCREEN=null;if(lvl>=3){c.fillStyle='#f2c14e';c.fillRect(x+2,y+8,w-4,1);c.fillRect(x+2,wy-1,w-4,1);c.fillStyle='#14203a';c.fillRect(x+w/2+12,wy+3,9,7);SCREEN=[x+w/2+13,wy+4,7,5];c.fillStyle='#9aa6bd';c.fillRect(x+12,y+3,1,5);c.fillRect(x+11,y+3,3,1)}
 SPARK=[x+w/2,y+h-6]}
const DRAWB={
 kiosk(c,pl){const[x,y,w,h]=pl.map(v=>v*TS);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+4,y+h-2,w-6,3);c.fillStyle='#f3efe6';c.fillRect(x+4,y+12,w-8,h-14);c.fillStyle='#cfc8b8';c.fillRect(x+4,y+h-4,w-8,2);
  for(let i=0;i<w-4;i+=4){c.fillStyle=(i/4)%2?'#f3efe6':'#2e9a5c';c.fillRect(x+2+i,y+8,4,6)}c.fillStyle='#2e9a5c';for(let i=0;i<w-4;i+=4)c.fillRect(x+3+i,y+14,2,1);
  c.fillStyle='#24314f';c.fillRect(x+8,y+16,w-16,6);WIN.push([x+8,y+16,w-16,6]);c.fillStyle='#8a5a2b';c.fillRect(x+6,y+22,w-12,2);
  c.fillStyle='#f2c14e';c.fillRect(x+w/2-4,y,8,8);c.fillStyle='#7a5a10';c.fillRect(x+w/2-1,y+1,2,6);c.fillRect(x+w/2-2,y+2,4,1);c.fillRect(x+w/2-2,y+4,4,1);c.fillRect(x+w/2-2,y+6,4,1)},
 bikeshed(c,pl){const[x,y,w,h]=pl.map(v=>v*TS);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+3,y+h-2,w-4,3);c.fillStyle='#3a2a20';c.fillRect(x+3,y+8,w-6,h-10);c.fillStyle='#7a5028';c.fillRect(x+2,y+3,w-4,6);c.fillStyle='#5a3a1e';c.fillRect(x+2,y+8,w-4,1);c.fillStyle='#8a5a2b';c.fillRect(x+3,y+8,2,h-10);c.fillRect(x+w-5,y+8,2,h-10);
  const bike=(bx,col)=>{c.fillStyle='#c9ced8';ringD(c,bx,y+h-6,3);ringD(c,bx+9,y+h-6,3);c.fillStyle=col;c.fillRect(bx,y+h-9,9,1);c.fillRect(bx+3,y+h-12,1,4);c.fillRect(bx+2,y+h-12,3,1);c.fillRect(bx+8,y+h-11,1,3)};bike(x+9,'#d65a5a');bike(x+26,'#3f72c0')},
 library(c,pl){const[x,y,w,h]=pl.map(v=>v*TS);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+4,y+h-2,w-6,3);c.fillStyle='#d9d2bf';c.fillRect(x+4,y+16,w-8,h-20);
  for(let i=0;i<14;i++){const half=Math.round((w/2-2)*(i+1)/14);c.fillStyle=i===13?'#7d8798':'#a3adbd';c.fillRect(x+w/2-half,y+2+i,half*2,1)}
  c.fillStyle='#5d6676';c.fillRect(x+3,y+16,w-6,2);winD(c,x+15,y+24,5,8);winD(c,x+44,y+24,5,8);
  c.fillStyle='#f2eee2';for(let i=0;i<4;i++)c.fillRect(x+9+i*14,y+19,4,h-26);c.fillStyle='#b8b2a2';for(let i=0;i<4;i++)c.fillRect(x+12+i*14,y+19,1,h-26);
  doorD(c,x+w/2,y+h-5,'#5a3a1e');c.fillStyle='#b8b2a2';c.fillRect(x+6,y+h-5,w-12,2);c.fillStyle='#9a9484';c.fillRect(x+8,y+h-3,w-16,2);
  c.fillStyle='#3f72c0';c.fillRect(x+w/2-4,y+8,8,5);c.fillStyle='#f3efe6';c.fillRect(x+w/2-3,y+9,3,3);c.fillRect(x+w/2+1,y+9,2,3)},
 garden(c,pl){const[x,y,w,h]=pl.map(v=>v*TS);c.fillStyle='#6a4a2a';c.fillRect(x+3,y+5,w-6,h-9);for(let r=0;r<4;r++){c.fillStyle='#4f3520';c.fillRect(x+5,y+9+r*9,w-22,3)}
  c.fillStyle='#c9a36a';for(let i=x+2;i<x+w-1;i+=5){c.fillRect(i,y+3,2,5);c.fillRect(i,y+h-6,2,5)}c.fillRect(x+2,y+5,w-4,1);c.fillRect(x+2,y+h-4,w-4,1);for(let j=y+3;j<y+h-2;j+=6){c.fillRect(x+2,j,2,4);c.fillRect(x+w-4,j,2,4)}
  c.fillStyle='#8a5a2b';c.fillRect(x+w-12,y+12,1,14);c.fillRect(x+w-16,y+15,9,1);c.fillStyle='#e0c060';c.fillRect(x+w-14,y+9,5,4);c.fillStyle='#3f72c0';c.fillRect(x+w-14,y+16,5,6);GARDEN=[x,y,w,h]},
 cafe(c,pl){const[x,y,w,h]=pl.map(v=>v*TS);const wy=houseBox(c,x+3,y+4,w-6,h-8,'#6a3a2a','#f4e6c8',16);
  for(let i=0;i<w-6;i+=4){c.fillStyle=(i/4)%2?'#ffffff':'#d65a5a';c.fillRect(x+3+i,wy,4,5)}c.fillStyle='#d65a5a';for(let i=0;i<w-6;i+=4)c.fillRect(x+4+i,wy+5,2,1);
  c.fillStyle='#3a2a1a';c.fillRect(x+7,wy+8,18,11);c.fillStyle='#8fd0f0';c.fillRect(x+8,wy+9,16,9);WIN.push([x+8,wy+9,16,9]);c.fillStyle='#cfefff';c.fillRect(x+9,wy+10,4,1);
  doorD(c,x+w-16,y+h-4,'#5a3a1e');c.fillStyle='#3a2a1a';c.fillRect(x+w/2-8,y+5,16,7);c.fillStyle='#f2c14e';c.fillRect(x+w/2-7,y+6,14,5);c.fillStyle='#6a3a2a';c.fillRect(x+w/2-4,y+7,3,3);c.fillRect(x+w/2+1,y+7,3,3);
  c.fillStyle='#8a5a2b';c.fillRect(x+4,y+h-3,10,2);c.fillRect(x+5,y+h-1,1,2);c.fillRect(x+12,y+h-1,1,2)},
 trail(c,pl){const[x,y,w,h]=pl.map(v=>v*TS);c.fillStyle='#b08a58';for(let i=0;i<h+10;i++){const off=Math.round(Math.sin(i/5)*3);c.fillRect(x+w/2-3+off,y+h-i,6,1)}
  c.fillStyle='#6a4424';c.fillRect(x+8,y+10,2,16);c.fillStyle='#8a5a2b';c.fillRect(x+3,y+8,14,7);c.fillStyle='#ecd9ad';c.fillRect(x+4,y+9,12,5);c.fillStyle='#2e9a5c';c.fillRect(x+6,y+11,2,1);c.fillRect(x+8,y+10,1,3);c.fillRect(x+10,y+11,4,1);
  c.fillStyle='#8a5a2b';c.fillRect(x+w-16,y+h-10,12,2);c.fillRect(x+w-16,y+h-8,1,4);c.fillRect(x+w-5,y+h-8,1,4);c.fillStyle='#6a4424';c.fillRect(x+w-16,y+h-13,12,2);
  c.fillStyle='#7d8798';c.fillRect(x+w-12,y+3,8,5);c.fillStyle='#a3adbd';c.fillRect(x+w-11,y+3,4,1)},
 townhall(c,pl){const[x,y,w,h]=pl.map(v=>v*TS),A=AGES[ageI()];const wy=houseBox(c,x+4,y+14,w-8,h-18,A.roof,'#ece4d0',16);
  c.fillStyle='#ece4d0';c.fillRect(x+w/2-10,y+2,20,16);c.fillStyle=A.roof;c.fillRect(x+w/2-12,y,24,4);c.fillStyle='#f8f4ea';c.fillRect(x+w/2-5,y+6,10,9);c.fillStyle='#2b2b38';c.fillRect(x+w/2,y+7,1,4);c.fillRect(x+w/2,y+10,3,1);
  winD(c,x+18,wy+8,5,7);winD(c,x+w-23,wy+8,5,7);c.fillStyle='#ffffff';for(let i=0;i<6;i++)c.fillRect(x+12+i*14,wy+2,3,h-(wy-y)-8);
  doorD(c,x+w/2,y+h-5,'#5a3a1e');c.fillStyle='#b8b2a2';c.fillRect(x+w/2-14,y+h-5,28,2);c.fillRect(x+w/2-16,y+h-3,32,2);
  c.fillStyle='#5d6676';c.fillRect(x+w-10,y,1,16);FLAG=[x+w-9,y+1]}};
function dcD(c){const[x,y,w,h]=DC_PLOT.map(v=>v*TS);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x+4,y+h-2,w-6,3);c.fillStyle='#8f99a8';c.fillRect(x+3,y+14,w-6,h-16);c.fillStyle='#c5ccd6';c.fillRect(x+2,y+6,w-4,10);c.fillStyle='#a8b0bc';c.fillRect(x+2,y+15,w-4,1);
 if(G.flags.dc==='clean'){c.fillStyle='#1f2f5c';for(let i=0;i<4;i++)c.fillRect(x+6+i*17,y+7,14,7);c.fillStyle='#5f86c8';for(let i=0;i<4;i++)c.fillRect(x+6+i*17,y+10,14,1)}
 else{c.fillStyle='#5d6676';c.fillRect(x+10,y-4,6,11);c.fillRect(x+22,y-2,6,9);CHIM.push([x+13,y-5,'dark'],[x+25,y-3,'dark'])}
 for(let r=0;r<3;r++)for(let i=0;i<8;i++){const lx=x+8+i*8,ly=y+22+r*10;c.fillStyle='#1a2236';c.fillRect(lx,ly,5,6);LIGHTS.push([lx+1,ly+1],[lx+3,ly+3])}
 c.fillStyle='#5d6676';c.fillRect(x+w/2-5,y+h-12,10,10);c.fillStyle='#3a4254';c.fillRect(x+w/2-4,y+h-11,8,9)}
function emptyPlot(c,pl){const[x,y,w,h]=pl.map(v=>v*TS);c.fillStyle='rgba(255,255,255,.4)';
 for(let i=x+1;i<x+w-1;i+=3){c.fillRect(i,y+1,2,1);c.fillRect(i,y+h-2,2,1)}for(let j=y+1;j<y+h-1;j+=3){c.fillRect(x+1,j,1,2);c.fillRect(x+w-2,j,1,2)}
 c.fillStyle='#8a5a2b';c.fillRect(x+w/2,y+h/2-2,1,7);c.fillStyle='#f3efe6';c.fillRect(x+w/2-5,y+h/2-7,11,6);c.fillStyle='#2e9a5c';c.fillRect(x+w/2-3,y+h/2-5,7,2)}
function renderBG(){const c=bgx,sea=seasonOf(G.m),SP=SEASONS[sea];WIN=[];CHIM=[];LIGHTS=[];GARDEN=null;FLAG=null;
 c.clearRect(0,0,PW,PH);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const t=MAP.t[y][x];if(t===1)pathT(c,x,y,SP);else if(t===2)waterT(c,x,y,SP);else if(t===3)bridgeT(c,x,y,SP);else grassT(c,x,y,SP)}
 mountains(c,sea);MAP.flowers.forEach(f=>flowerT(c,f,SP,sea));MAP.rocks.forEach(r=>rockT(c,r,sea));
 const objs=[];MAP.trees.forEach(t=>objs.push({y:t.y*TS+15,d:()=>treeT(c,t,sea,SP)}));
 HOMES.forEach(h=>objs.push({y:(h.plot[1]+h.plot[3])*TS,d:()=>homeD(c,h)}));
 objs.push({y:(HOUSE[1]+HOUSE[3])*TS,d:()=>houseD(c)},{y:(WORKSHOP[1]+WORKSHOP[3])*TS,d:()=>workshopD(c)});
 for(const id of ['kiosk','bikeshed','library','garden','cafe','trail','townhall']){const B=BUILD[id],pl=B.plot;objs.push({y:(pl[1]+pl[3])*TS,d:()=>{if(G.b[id])DRAWB[id](c,pl);else if(G.age>=B.age&&!isConstructing(id))emptyPlot(c,pl)}})}
 if(G.b.datacenter)objs.push({y:(DC_PLOT[1]+DC_PLOT[3])*TS,d:()=>dcD(c)});
 objs.sort((a,b)=>a.y-b.y).forEach(o=>o.d())}
