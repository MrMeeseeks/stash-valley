/* ---------- 01 UTILS ---------- */
const ERRS=[];
window.addEventListener('error',e=>{ERRS.push(String(e.message||e))});
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const MONO='ui-monospace,"Cascadia Mono",Consolas,"Courier New",monospace';
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(r){let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function hh(x,y,s){let h=(x*374761393+y*668265263+(s||0)*982451653)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function money(n){const neg=n<-0.5;n=Math.abs(n);let s;if(n>=1e6)s='$'+(n/1e6).toFixed(n>=1e7?1:2)+'M';else s='$'+Math.round(n).toLocaleString('en-US');return(neg?'−':'')+s}
const pct=(x,d=0)=>(x*100).toFixed(d)+'%';
const signed=(n,f)=>(n>=0?'+':'−')+f(Math.abs(n));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;if(amt<0){r*=1+amt;g*=1+amt;b*=1+amt}else{r+=(255-r)*amt;g+=(255-g)*amt;b+=(255-b)*amt}return'#'+((1<<24)|(Math.round(r)<<16)|(Math.round(g)<<8)|Math.round(b)).toString(16).slice(1)}
function wrapText(t,max){const out=[];let line='';for(const x of String(t).split(' ')){if((line+' '+x).trim().length>max&&line){out.push(line);line=x}else line=(line+' '+x).trim()}if(line)out.push(line);return out}
const tx=v=>typeof v==='function'?v(G):v;
const reduced=()=>S.reduce||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* pixel icons, 8x8, used beside every resource and tool word */
const IPAL={k:'#0b0f1a',y:'#f2c14e',Y:'#ffe08a',o:'#d98a2b',g:'#62d68f',G:'#2e9a5c',r:'#ff7f70',R:'#c4473b',c:'#72d6ea',C:'#3b8fb3',w:'#eef1f8',s:'#9aa6bd',S:'#5d6a85',b:'#9a6a3a',B:'#6a4422',p:'#b896e6',P:'#7a55b8'};
const ICONS={
 coin:["..kkkk..",".kYYYyk.","kYyyyyok","kYyokyok","kyyokyok","kyyyyyok",".kyooook","..kkkk.."],
 chart:["......gg","......gg","...gg.gg","...gg.gg","gg.gg.gg","gg.gg.gg","kkkkkkkk","........"],
 flag:["kY......","kYYYYY..","kYYYYYYY","kYYYYY..","kY......","k.......","k.......","kk......"],
 fear:["..pppp..",".pppppp.","ppwkpwkp","pppppppp","pPpPpPpP",".pppppp.","p.p..p.p","........"],
 heart:[".rr..rr.","rwrrrrrr","rwrrrrrr","rrrrrrrr",".rrrrrr.","..rrrr..","...rr...","........"],
 bolt:["....yY..","...yY...","..yY....",".yYYYYy.","....yY..","...yY...","..yY....",".y......"],
 cal:["kkkkkkkk","kRRRRRRk","kwwwwwwk","kwkwkwkk","kwwwwwwk","kwkwkwkk","kwwwwwwk","kkkkkkkk"],
 pause:["........",".ww..ww.",".ww..ww.",".ww..ww.",".ww..ww.",".ww..ww.",".ww..ww.","........"],
 play:["........",".w......",".www....",".wwwww..",".wwwww..",".www....",".w......","........"],
 sound:["...w....","..ww..w.","wwww.w.w","wwww.w.w","wwww.w.w","..ww..w.","...w....","........"],
 mute:["...w....","..ww....","wwww.r.r","wwww..r.","wwww.r.r","..ww....","...w....","........"],
 disk:["kkkkkkk.","kCwwwCkk","kCwwwCCk","kCCCCCCk","kCwwwwCk","kCwwwwCk","kCwwwwCk","kkkkkkkk"],
 folder:["........","kkkk....","kyyykkkk","kyyyyyyk","kyyyyyyk","kyyyyyyk","kyyyyyyk","kkkkkkkk"],
 book:[".kkkkkk.","kcwwwwck","kcwwwwck","kcwwwwck","kcwwwwck","kcwwwwck","kccccccc",".kkkkkkk"],
 gear:["...ss...",".s.ss.s.","..ssss..","sssSSsss","sssSSsss","..ssss..",".s.ss.s.","...ss..."],
 hammer:[".SSSSS..",".SsssS..",".SSSSS..","...bB...","...bB...","...bB...","...bB...","...BB..."],
 list:["........","wwwwwwww","........","wwwwwwww","........","wwwwwwww","........","........"],
 chest:["........",".BBBBBB.","BbbbbbbB","BBBYYBBB","BbbYYbbB","BbbbbbbB","BBBBBBBB","........"],
 chestO:[".BBBBBB.","B......B","BYyYyYyB","BBBYYBBB","BbbYYbbB","BbbbbbbB","BBBBBBBB","........"],
 star:["...Y....","...Y....","YYYYYYY.",".YYYYY..","..YYY...",".YY.YY..","Y.....Y.","........"],
 chat:["........",".cccccc.","cccccccc","cwcwcwcc","cccccccc",".cccccc.","..cc....",".c......"],
};
function svgIcon(n){const rows=ICONS[n];if(!rows)return'';let r='';rows.forEach((row,y)=>{for(let x=0;x<8;x++){const ch=row[x];if(ch&&ch!=='.'&&IPAL[ch])r+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${IPAL[ch]}"/>`}});return`<svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`}
function fillIcons(root){(root||document).querySelectorAll('[data-ic]').forEach(el=>{el.innerHTML=svgIcon(el.dataset.ic)})}
