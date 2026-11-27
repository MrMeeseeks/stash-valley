/* ---------- BLOG PACKS: new posts from the blog become quests, worries and journal pages ----------
   POST_PACKS is plain data that build.py adds from content/posts/*.json, after tools/validate_pack.py
   checks it. Nothing in a pack runs as code: effects are a short list of bounded numbers applied here. */
const BLOG=[];
const BLOG_TAGS=['calm','worried','frugal','fancy','steady','timer','social','solo','outdoor','scroller','learner','bold','kind'];
const BLOG_FX={cash:[-20000,20000],fear:[-20,20],bad:[0,10],rel:[-5,8],health:[-5,8],grat:[-5,8],kind:[-5,8],spend:[-3000,6000],pay:[-10,15]};
const bstr=(v,n)=>String(v==null?'':v).replace(/[<>]/g,'').slice(0,n);
function blogFx(eff){const e={};for(const k in BLOG_FX){const v=Number(eff&&eff[k]);if(isFinite(v)&&v)e[k]=clamp(v,BLOG_FX[k][0],BLOG_FX[k][1])}
 return g=>{if(e.cash)g.cash+=e.cash;if(e.fear)addFear(e.fear);if(e.bad)addBad(e.bad);for(const k of ['rel','health','grat','kind'])if(e[k])addPie(k,e[k]);if(e.spend)g.spendMod+=e.spend;if(e.pay)g.prodMod*=1+e.pay/100}}
function installBlogPacks(){const packs=typeof POST_PACKS!=='undefined'&&Array.isArray(POST_PACKS)?POST_PACKS:[];
 for(const p of packs){try{if(!p||!p.id||!p.quest||!Array.isArray(p.quest.choices)||p.quest.choices.length<2)continue;
  const id='blog_'+String(p.id).replace(/[^a-z0-9-]/g,'');if(STORY[id])continue;
  const who=P[p.who]&&!P[p.who].kid&&p.who!=='you'?p.who:'june',title=bstr(p.title,100),date=bstr(p.date,10);
  const url=/^https:\/\/www\.mrmoneymustache\.com\/[^\s"'<>]*$/.test(String(p.url))?String(p.url):'';
  const s={id,age:-1,blog:true,who,title:bstr(p.quest.title,80),text:`New on the blog (${date}): “${title}”. `+bstr(p.quest.text,400),
   choices:p.quest.choices.slice(0,4).map(c=>({t:bstr(c.t,90),n:bstr(c.n,90),tags:(Array.isArray(c.tags)?c.tags:[]).filter(t=>BLOG_TAGS.includes(t)),fx:blogFx(c.effects),res:bstr(c.res,220),out:bstr(c.out||c.res,160)})),
   lesson:p.lesson?{n:bstr(p.lesson.n,60),t:bstr(p.lesson.t,320),ex:p.lesson.ex?bstr(p.lesson.ex,320):undefined,view:p.lesson.view?bstr(p.lesson.view,320):undefined}:null};
  STORIES.push(s);STORY[id]=s;
  for(const w of (Array.isArray(p.worries)?p.worries:[]).slice(0,3))if(Array.isArray(w)&&w[0])WORRIES.forEach(pool=>pool.push([bstr(w[0],30),bstr(w[1],160)]));
  BLOG.push({id,title,date,url,summary:bstr(p.summary,600),lesson:s.lesson?s.lesson.n:''})}catch(e){ERRS.push('blog pack: '+e.message)}}
 BLOG.sort((a,b)=>b.date.localeCompare(a.date))}
/* one blog quest waits at a time, newest post first; blog quests never expire */
function blogTick(){if(!BLOG.length||!G||G.finale||G.ending)return;if(G.queue.some(id=>STORY[id]&&STORY[id].blog))return;
 const b=BLOG.find(b=>!G.storyDone[b.id]&&!(G.skipped&&G.skipped[b.id]));if(b)triggerStory(b.id)}
function blogNews(){if(!BLOG.length)return;const top=BLOG[0];let seen='';try{seen=localStorage.getItem('sv_blog_seen')||''}catch(e){}
 if(seen!==top.id){setTimeout(()=>toast(`New from the blog: “${top.title}”. ${P[STORY[top.id].who].name} has a quest about it. (Journal → From the blog)`,'gold',9000),2000);try{localStorage.setItem('sv_blog_seen',top.id)}catch(e){}}}
function blogTabHTML(){const head=`<p class="sub">New articles on the blog become quests, worries and lessons in this game. Summaries are in our own words; read the originals for the full story.</p>`;
 if(!BLOG.length)return head+`<p>No new posts since “Will the AI Bubble Destroy our Retirement?” (Sep 25, 2026), the article this game is built on. When the next one appears, it shows up here.</p>`;
 return head+BLOG.map(b=>{const st=G.storyDone[b.id]?'done':G.queue.includes(b.id)?`waiting: ${esc(P[STORY[b.id].who].name)} has a gold “!”`:'coming up';
  return`<div class="logrow"><b>${esc(b.date)} · ${esc(b.title)}</b><br>${esc(b.summary)}<br><span class="sub">Quest: ${st}${b.lesson?` · Lesson: ${esc(b.lesson)}`:''}</span>${b.url?`<br><a href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">Read the full article</a>`:''}</div>`}).join('')}
