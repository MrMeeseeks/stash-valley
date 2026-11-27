/* ---------- 04 CONTENT: goals, puzzles, thinking tests, report chapters, hints ---------- */
const GOALS=[
 [{id:'rosa',t:`Answer Rosa's question`,p:g=>g.storyDone.rosa?1:0,rw:{cash:500}},
  {id:'kiosk',t:`Build the Index Fund Kiosk`,p:g=>g.b.kiosk?1:0,rw:{bad:3}},
  {id:'invest',t:`Invest $5,000`,p:g=>g.invested/5000,lab:g=>`${money(Math.min(g.invested,5000))} / $5,000`,rw:{cash:500}},
  {id:'pop5',t:`Stop 5 worries`,p:g=>g.c.pops/5,lab:g=>`${Math.min(g.c.pops,5)}/5`,rw:{bad:5}},
  {id:'out3',t:`Go outside 3 times`,p:g=>g.c.outside/3,lab:g=>`${Math.min(g.c.outside,3)}/3`,rw:{fear:-10}}],
 [{id:'lib',t:`Build the Library`,p:g=>g.b.library?1:0,rw:{fear:-10}},
  {id:'hold',t:`Don't sell for 12 months in a row`,p:g=>g.noSell/12,lab:g=>`${Math.min(g.noSell,12)}/12 months`,rw:{bad:8}},
  {id:'marcus',t:`Help Marcus when he needs it`,p:g=>g.flags.helpedMarcus?1:0,rw:{bad:3}},
  {id:'pop15',t:`Stop 15 worries in total`,p:g=>g.c.pops/15,lab:g=>`${Math.min(g.c.pops,15)}/15`,rw:{bad:5}}],
 [{id:'nail',t:`Upgrade to the Nail Gun Workshop`,p:g=>g.b.nailgun?1:0,rw:{cash:1000}},
  {id:'free25',t:`Reach 25% Freedom`,p:g=>freedom()/0.25,lab:g=>`${pct(Math.min(freedom(),0.25))} / 25%`,rw:{bad:5}},
  {id:'garden',t:`Plant the Community Garden`,p:g=>g.b.garden?1:0,rw:{fear:-8}},
  {id:'puz',t:`Solve a neighbor's math question`,p:g=>g.c.puzRight>=1?1:0,rw:{cash:500}}],
 [{id:'cafe',t:`Build the Neighborhood Café`,p:g=>g.b.cafe?1:0,rw:{fear:-10}},
  {id:'happy',t:`Reach 70 happiness`,p:g=>happiness()/70,lab:g=>`${Math.round(happiness())}/70`,rw:{bad:5}},
  {id:'trail',t:`Build the Trailhead`,p:g=>g.b.trail?1:0,rw:{cash:1000}},
  {id:'grat',t:`Write 5 gratitude notes`,p:g=>g.c.grat/5,lab:g=>`${Math.min(g.c.grat,5)}/5`,rw:{bad:3}}],
 [{id:'ai',t:`Decide about AI tools`,p:g=>(g.storyDone.ai||g.b.aitools)?1:0,rw:{cash:1000}},
  {id:'hall',t:`Build the Town Hall`,p:g=>g.b.townhall?1:0,rw:{fear:-10}},
  {id:'calm',t:`Keep fear under 40 for 12 months`,p:g=>g.calmMonths/12,lab:g=>`${Math.min(g.calmMonths,12)}/12 months`,rw:{bad:8}},
  {id:'free100',t:`Reach 100% Freedom`,p:g=>freedom(),lab:g=>`${pct(Math.min(freedom(),1))} / 100%`,rw:{bad:10}}]];
const rwText=rw=>rw.cash?`+${money(rw.cash)}`:rw.bad?`Badassity +${rw.bad}`:rw.fear?`Fear ${rw.fear}`:'';

/* puzzles use the player's live numbers, and a right answer changes the game */
const PUZZLES=[
 {id:'fi',who:'kit',btn:`Kit has a retirement question`,ok:g=>true,make:g=>{const S=annualSpend();return{q:`You spend ${money(S)} a year. With the 4% rule, about how big must your stash be to retire?`,opts:[money(S*25),money(S*4),money(S*10)],why:`Withdrawing 4% a year means the stash must be 1 ÷ 0.04 = 25 times your spending: ${money(S)} × 25 = ${money(S*25)}.`,rew:`Your FI number now shows on the stash chart. Badassity +4`,fx:g=>{g.flags.fiLine=1;addBad(4)}}}},
 {id:'recover',who:'walt',btn:`Walt is doing crash math`,ok:g=>drawdown()>=0.12,make:g=>{const d=drawdown(),need=d/(1-d),a=(100*(1-d)).toFixed(0),b=(100*d).toFixed(0);return{q:`Stocks are down ${pct(d)} from their peak. How much must they rise to get back to the peak?`,opts:[pct(need),pct(d),pct(d/2)],why:`If 100 drops to ${a}, it must climb ${b} points to get back. ${b} ÷ ${a} = ${pct(need)}. That's why deep drops feel so slow to recover.`,rew:`Knowing the math calms you. Fear −12`,fx:g=>addFear(-12)}}},
 {id:'saverate',who:'kit',btn:`Kit wants to check your savings rate`,ok:g=>!g.retired&&annualPay()>annualSpend(),make:g=>{const I=annualPay(),S=annualSpend(),r=(I-S)/I;return{q:`You take home ${money(I)} a year and spend ${money(S)}. What's your savings rate?`,opts:[pct(r),pct(S/I),pct(r/2)],why:`Savings rate = (pay − spending) ÷ pay = (${money(I)} − ${money(S)}) ÷ ${money(I)} = ${pct(r)}.`,rew:`Kit spots a forgotten subscription. Spending −$600/yr`,fx:g=>{g.spendMod-=600}}}},
 {id:'runway',who:'june',btn:`June asks how long your stash would last`,ok:g=>g.stash>5000,make:g=>{const A=g.stash,S=annualSpend(),y=A/S;return{q:`Your stash is ${money(A)}. You spend ${money(S)} a year. With zero growth, about how many years could you live on it?`,opts:[y.toFixed(1)+' years',(y*2).toFixed(1)+' years',(y/2).toFixed(1)+' years'],why:`${money(A)} ÷ ${money(S)} = ${y.toFixed(1)} years. Growth would stretch it further.`,rew:`Seeing your runway calms you. Fear −8`,fx:g=>addFear(-8)}}},
 {id:'cashdrag',who:'priya',btn:`Priya asks about your cash pile`,ok:g=>g.b.kiosk&&g.cash>annualSpend()/3,make:g=>{const C=g.cash,i=(CPI[yearOf(g.m)]||2.5)/100,lost=C*Math.max(i,0.01);return{q:`You hold ${money(C)} in cash. Prices rise about ${(Math.max(i,0.01)*100).toFixed(1)}% this year. About how much buying power does that cash lose?`,opts:[money(lost),money(lost*4),'$0'],why:`${money(C)} × ${(Math.max(i,0.01)*100).toFixed(1)}% = ${money(lost)}. Cash feels safe, but it slowly buys less.`,rew:`You invest your spare cash now, keeping 3 months for bills. Badassity +3`,fx:g=>{invest(g.cash-annualSpend()/4);addBad(3)}}}},
 {id:'solarpay',who:'priya',btn:`Priya has a solar math puzzle`,ok:g=>g.age>=2&&!g.b.solar,make:g=>{const C=costOf('solar'),Sv=1800*g.infl,y=C/Sv;return{q:`Panels cost ${money(C)} and save ${money(Sv)} a year. How many years until they pay for themselves?`,opts:[y.toFixed(1)+' years',(y*2).toFixed(1)+' years',(y/3).toFixed(1)+' years'],why:`${money(C)} ÷ ${money(Sv)} = ${y.toFixed(1)} years. After that, the savings are free money.`,rew:`Priya offers you 15% off solar.`,fx:g=>{g.flags.solarOff=1}}}},
 {id:'nail',who:'marcus',btn:`Marcus is crunching nail-gun numbers`,ok:g=>g.age>=2&&!g.b.nailgun&&!g.retired,make:g=>{const I=annualPay();return{q:`A nail gun makes you 15% more productive. Your pay is ${money(I)}. About what could you earn with it?`,opts:[money(I*1.15),money(I*1.5),money(I+15)],why:`${money(I)} × 1.15 = ${money(I*1.15)}. Tools that pay back are worth buying.`,rew:`Marcus finds you a deal: Nail Gun Workshop 10% off.`,fx:g=>{g.flags.nailOff=1}}}},
 {id:'realyield',who:'omar',btn:`Omar asks about bonds`,ok:g=>g.age>=4,make:g=>{const i=CPI[yearOf(g.m)]||3;return{q:`A bond pays 6% a year. Inflation is ${i.toFixed(1)}%. What's the real yield?`,opts:[(6-i).toFixed(1)+'%','6.0%',(6+i).toFixed(1)+'%'],why:`Real yield = interest − inflation = 6% − ${i.toFixed(1)}% = ${(6-i).toFixed(1)}%. That's what you actually gain in buying power.`,rew:`Badassity +5`,fx:g=>addBad(5)}}},
 {id:'double',who:'june',btn:`June found the Rule of 72`,ok:g=>g.stash>10000,make:g=>{const A=g.stash;return{q:`At 7% a year, money doubles in about 72 ÷ 7 ≈ 10 years. Your stash is ${money(A)}. About what would it be in 10 years at 7%?`,opts:[money(A*2),money(A*1.07),money(A*7)],why:`72 ÷ 7 ≈ 10 years to double, so ${money(A)} → about ${money(A*2)}. Real markets don't grow smoothly, but over decades they've done better than that on average.`,rew:`Patience feels easier now. Fear −6 · Badassity +3`,fx:g=>{addFear(-6);addBad(3)}}}}];
const PUZ={};PUZZLES.forEach(p=>PUZ[p.id]=p);

/* thinking tests: bias, sources, cause and effect (+1 question from the player's own log) */
const TESTQ=[
 [{q:`Rosa says, "Everyone on TV says a crash is coming." What's the best next step?`,o:[`Check what long-term data shows`,`Sell everything just in case`,`Trust the loudest voice`],why:`Loud voices aren't evidence. Long-term data shows how often scary predictions came true, and what happened after.`},
  {q:`Which source best shows how stocks did over 20 years?`,o:[`A chart of index returns with dividends`,`A viral post about one stock`,`A friend's hot tip`],why:`A broad index chart covers thousands of companies over many years. One stock or one tip is a tiny, biased sample.`},
  {q:`Walt fears banks because of his parents' Depression stories. This is an example of…`,o:[`A fear shaped by personal history`,`A fact about today's banks`,`Inflation`],why:`Our past shapes what we fear. Knowing that helps us judge the present on its own facts.`}],
 [{q:`Your stash fell 40% and you didn't sell. What happened to that loss?`,o:[`It stayed on paper and could recover`,`It was locked in forever`,`The bank took it`],why:`A loss becomes permanent only when you sell. Broad index funds have recovered from every crash so far, though it can take years.`},
  {q:`The news shows mostly scary stories. That's an example of…`,o:[`Selection bias: choosing what to show`,`A balanced view`,`Random sampling`],why:`News picks the most dramatic stories. That makes the world look scarier than it is on average.`},
  {q:`After a 50% drop, how much must a fund gain to get back to even?`,o:[`100%`,`50%`,`25%`],why:`$100 falls to $50. Getting from $50 back to $100 is a 100% gain.`}],
 [{q:`Why does a nail gun make a town richer?`,o:[`More gets built per hour of work`,`It prints money`,`It raises prices`],why:`Productivity means more output from the same work. That's where real prosperity comes from.`},
  {q:`The article says solar got about 40× cheaper. How could you check that claim?`,o:[`Look up data from an energy research group`,`Ask only the person selling panels`,`Assume it's true because it's in an article`],why:`Check claims against independent data. Sellers and authors can both be biased or mistaken.`},
  {q:`In 2006 many experts predicted oil would run out soon. What does that teach about predictions?`,o:[`Confident predictions often miss`,`Experts are always right`,`Never read anything again`],why:`New technology and choices change the future. Hold predictions loosely and watch the data.`}],
 [{q:`Theo's bigger house makes yours feel small. This is called…`,o:[`The contrast effect`,`Inflation`,`Productivity`],why:`We judge by comparing with others nearby, not by what we actually have.`},
  {q:`Which happiness slices are mostly in your control?`,o:[`Relationships, gratitude, kindness, activities`,`Genetics`,`Only money`],why:`Genetics is the biggest slice, but relationships, gratitude, optimism, kindness and activities are yours to work on.`},
  {q:`The 2020 crash recovered within months. Does that mean every crash will recover that fast?`,o:[`No. 2008 took years.`,`Yes, always`,`Crashes never recover`],why:`Each crash is different. 2020 recovered in months; 2008 took years. Plan for both.`}],
 [{q:`AI stocks drove most recent market gains. Which fact supports "bubble" worries?`,o:[`Gains are concentrated in a few companies`,`Lots of people use AI`,`AI can write code`],why:`Usefulness isn't the question. Concentration and high prices make a crash more painful if hopes fall short.`},
  {q:`One reader says AI is useless; the author says it's very useful. What's the best approach?`,o:[`Weigh evidence from both and test it yourself`,`Pick the side you like`,`Ignore both forever`],why:`Strong opinions on both sides are normal. Look at evidence, try the tools, and stay open to changing your mind.`},
  {q:`"This time is different." Why are these risky words in investing?`,o:[`People use them to justify any price`,`Nothing ever changes`,`They are always false`],why:`Sometimes things really are different. But the phrase is often used to explain away prices that later fall.`}]];

/* one deep topic per report chapter, written in short pages */
const CHAPTERS=[
 {title:'Your worries, then and now',pages:[`In 2006, people worried about a housing bubble, wars, the national debt, inflation, peak oil and jobs moving overseas.`,`In 2026, they worry about an AI bubble, the national debt, inflation and wars. The list changes. The habit stays.`,`The article's point: our danger detectors were built for lions and wolves. When those are gone, they keep scanning, and find new things to fear.`]},
 {title:'The math of a crash',pages:[`A 50% drop needs a 100% gain to recover. That's why crashes feel so deep.`,`From late 2007 to early 2009, U.S. stocks lost more than half their value. By 2013 they were above the old peak. By 2026 a 2006 investment had grown about 8.5 times.`,`The trick isn't avoiding crashes. It's not selling during them.`]},
 {title:'Where prosperity comes from',pages:[`Stock prices are numbers on computers. Real wealth is people doing useful work with better tools.`,`When a carpenter frames a wall twice as fast, the town gets more homes for the same work. Over decades, that adds up.`,`The author says American wages have grown about 330% more than prices since 1950. That's his figure, and worth checking.`]},
 {title:'The happiness pie',pages:[`The article shares a rough, non-scientific pie: genetics 45%, relationships 20%, healthy activities 10%, life situation 10%, and gratitude, optimism and kindness 5% each.`,`Money mostly lives in "life situation." Past a comfortable level, more of it barely moves the needle.`,`The slices you control (friends, kindness, gratitude, time outdoors) add up to almost half.`]},
 {title:'The cognitive nail gun',pages:[`The author calls AI a cognitive nail gun. It boosts efficiency, displaces some workers, creates new industries and rewards owners.`,`About $1.8 trillion has gone into the AI buildout since 2022, according to the article. For scale, the whole U.S. interstate highway system cost about $660 billion in today's dollars.`,`Myth check: "Experts know when the bubble will pop." Nobody does. Owning the whole market means you don't need to.`]}];


/* first-five-minutes hints: one at a time, gone the moment it's done */
const HINTS=[
 {id:'move',t:`Walk with WASD or the arrow keys, or click where you want to go.`,show:g=>g.c.steps<12,done:g=>g.c.steps>=12},
 {id:'rosa',t:`Rosa has a gold “!”. Walk up to her and press E (or click her) to talk.`,show:g=>!g.storyDone.rosa&&!g.skipped.rosa,done:g=>!!g.storyDone.rosa||!!g.skipped.rosa,ring:()=>vById('rosa')},
 {id:'kiosk',t:`Walk to the empty lot east of your house and press E to build the Index Fund Kiosk.`,show:g=>!!g.storyDone.rosa&&!g.b.kiosk,done:g=>g.b.kiosk||isConstructing('kiosk'),ring:()=>({x:(BUILD.kiosk.plot[0]+1)*TS,y:(BUILD.kiosk.plot[1]+2)*TS+10})},
 {id:'invest',t:`Step up to the kiosk and press E to invest your cash. Turn on Auto-invest too.`,show:g=>g.b.kiosk&&g.invested===0&&!g.autoInvest,done:g=>g.invested>0||g.autoInvest,ring:()=>({x:(BUILD.kiosk.plot[0]+1)*TS,y:(BUILD.kiosk.plot[1]+2)*TS+10})},
 {id:'worry',t:`A worry is walking to your house! Walk into it to start a fear battle.`,show:g=>g.worries.length>0&&g.c.pops===0,done:g=>g.c.pops>0,ring:()=>G.worries[0]},
 {id:'energy',t:`You get 3 energy each season for activities. Then sleep at home, or press Z.`,show:g=>!!g.storyDone.rosa&&g.season===0,done:g=>g.season>0},
 {id:'sleep',t:`Out of energy. Walk home and sleep, or press Z, to start the next season.`,show:g=>g.energy===0&&!g.finale,done:g=>false}];
