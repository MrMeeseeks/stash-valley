# Stash Valley — Booms, Busts & Badassity

A pixel "Learn-by-Living" game built from Mr. Money Mustache's article
*Will the AI Bubble Destroy our Retirement?* (Sep 25, 2026), following
*The Learn-by-Living Game Bible*. Fan-made and not affiliated with Mr. Money Mustache.

## Play
Double-click **`stash-valley.html`**. No install and no internet needed. The game autosaves in your browser.

You are a carpenter in a mountain town from Aug 2006 to Sep 2026 (about 15 minutes at 1× speed).
- **Worries** (purple creatures like "Housing bubble!", "AI bubble!") walk toward your house. Click them (or press **F**) before they arrive.
- **Neighbors with a gold "!"** bring decisions based on the article: the truck, the house flip, the 2008 crash, the nail gun, the happiness pie, the AI town meeting and more.
- **Freedom** = stash ÷ (25 × yearly spending). At 100% you can pull the plug.
- **Happiness** is the article's pie: money is only one slice.
- The finale asks the article's question, *pull the plug or one more year?*, then runs 2027 as an experiment.

Keys: B build · O/C/G life actions · I invest · D decisions · P puzzle · J journal · V visitor · Space pause · 1/2/3 speed · Ctrl+S / F9 quick save/load · Esc close.

## How the article became game systems
| Article idea | In the game |
|---|---|
| 2006 worries vs 2026 worries | Worry creatures change each age; Rosa asks the same question in 2006 and 2026 |
| $100k → $852k despite the 2008 crash | Real yearly S&P 500 returns drive the market; 2008, 2009, 2020 and 2022 follow real monthly moves |
| Prosperity comes from productivity | Nail Gun and AI workshop upgrades raise pay |
| Happiness pie | Live pie in the side panel; your actions fill the slices you control |
| Fear is a Danger Detection Machine | Fear meter, worries, and 6 fear-fighting skills (one or two per age) |
| Action cures fear / Badassity | Go outside, call a friend, gratitude; Badassity makes fear hit softer |
| Everything is an experiment | The 2027 finale: bear, flat or boom year, then your ending |
| AI = cognitive nail gun | Lena's AI story, Sam losing his route, the town meeting with several views |

## Files
- `stash-valley.html` is the game (built file, about 194 KB).
- `src/` holds the modules (data, stories, sim, drawing, UI, dialogs, report, saves/bot, boot) plus the CSS and HTML template.
- `build.py` joins the modules into the HTML file and stops if two modules declare the same name. Run `python build.py` after editing `src/`.

## Bot test (from the bible)
Open the game, then run `SV.botRun(25)` in the browser console. It plays 25 fast games for each of 5 styles and reports endings, freedom, fear, pop-up rate, stories seen and errors.

Latest run (125 games): **0 errors**. Saves are about 40 KB. The first story opens at 25 s. Pop-ups open by themselves about once every 90 s.

| Style | Endings (other side of fear / one more year / still building) | Reached FI (avg year) |
|---|---|---|
| builder (normal lifestyle, builds everything) | 25 / 0 / 0 | 25 (2021) |
| saver (frugal) | 25 / 0 / 0 | 25 (2017) |
| panicky (fancy lifestyle, sells in crashes) | 0 / 0 / 25 | 0 |
| random | 12 / 5 / 8 | 19 (2021) |
| passive (never clicks neighbors) | 10 / 7 / 8 | 15 (2025) |

## Where this differs from the bible, on purpose
- **A full game takes about 15 minutes, not 45 to 90**, because the request was "easy to play". Because of that, stories open by themselves every 90 s (3 min on "Pop-ups: fewer") instead of every 3.5 min. Unanswered decisions expire after about a minute so their context stays fresh.
- Ages follow the calendar (2006–2026), so everyone reaches the finale. Balance is measured by endings instead of "age reached".
- Workshop upgrades give +15% pay instead of +25–30%, tuned with the bot test because pay drives savings.
- Raids became worries; defenders are friends (Café, Town Hall, the Positive People skill). The whole map fits on screen, so there is no minimap, pan or zoom.

## Not done yet
- Only English. No Farsi or Spanish, and no right-to-left support.
- No human playtest yet (the bible asks for 5 players). Phone landscape is unchecked, and draw time is unmeasured.
- No content notes or store page. If you publish it publicly, keep the "inspired by" credit and ask before using Mr. Money Mustache's name in the title.

Market and inflation numbers are approximate. Not financial advice.
