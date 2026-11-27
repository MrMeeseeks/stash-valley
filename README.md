# Stash Valley: two games from one article

Two pixel "Learn-by-Living" games built from Mr. Money Mustache's article
*Will the AI Bubble Destroy our Retirement?* (Sep 25, 2026), following
*The Learn-by-Living Game Bible*. Both are fan-made and not affiliated with Mr. Money Mustache.

**Play now:** https://mrmeeseeks.github.io/stash-valley/ (a public start page with both games)

| Game | Play on the web (public) | Play on Claude (has the feedback box; private to you until you share it) | Play locally |
|---|---|---|---|
| **Stash Valley**: town sim, about 15 min | https://mrmeeseeks.github.io/stash-valley/stash-valley.html | https://claude.ai/artifact/Eu2FV6NjYZ546FUUWogq1N | double-click `stash-valley.html` |
| **Stash Valley Quest**: RPG, about 25–40 min | https://mrmeeseeks.github.io/stash-valley/stash-valley-rpg.html | https://claude.ai/artifact/8iVsf2e6S7MuewPZ45Y3uz | double-click `stash-valley-rpg.html` |

A backup of the original town game is in `backup/stash-valley-town-v1 (2026-11-27)/`.

## Live updates from the blog
Both games grow with the blog. A scheduled task (**Stash Valley: add new blog posts to the games**, daily at about 9:05 AM, while the Claude app is open) does this:
1. `tools/check_feed.py` reads the blog's RSS feed and finds posts newer than Sep 25, 2026.
2. Each new post becomes a **post pack** in `content/posts/`: a summary in our own words, a new neighbor quest, 1–3 new worries and a lesson. The rules are in `content/POST-PACK-FORMAT.md`.
3. `tools/validate_pack.py` checks the pack and `build.py` builds it into both games. Then both links are republished at the same URLs, and the change is pushed to GitHub.

In the games, June (or another neighbor) brings a gold-"!" quest titled "New on the blog", and the Journal's **From the blog** tab lists every post with a link to the original. Players who have a game open get the update automatically and keep their progress. Packs are plain data with bounded numbers, so nothing from the blog ever runs as code. To add a pack by hand, write the JSON file and run `python build.py all`.

## Player feedback loop
Players press the **speech-bubble button** (key K) in the online games to send a note: bug, confusing, too hard or easy, idea, or liked it.
- **Where notes go:** each player's notes are saved privately in that game's artifact database. Players see only their own notes, plus a status reply (Fixed, Planned, Thanks, Seen, Not planned, Sent to the owner). Only you, the owner, can read everyone's.
- **What handles them:** a scheduled task (**Stash Valley: handle player feedback**, every 6 hours while the Claude app is open) reads new notes, makes small safe fixes, tests them with `node tools/qa.js`, republishes both games, pushes the change to GitHub, replies to each player and reports here. It follows `feedback/HOW-TO-HANDLE-FEEDBACK.md`.
- **What needs you:** big ideas and risky changes go to `feedback/PROPOSALS.md` for your OK. Every run is logged in `feedback/LOG.md`. Before each automatic fix, the task copies the source to `backup/auto/`.
- **Changelog:** in-game, Journal → **Updates** lists every change ("you said, we did"). The version number is in `content/version.json`.
- **Who can send notes:** people you share a game with at **Contributor** level or higher. Viewers can play but can't send notes.

## Stash Valley Quest (RPG)
You are a carpenter walking around a mountain town from 2006 to 2026.
- **Walk** with WASD or the arrow keys, or click or tap where to go (there's an on-screen D-pad on phones). Press **E** to talk or enter.
- **Seasons**: each turn is half a year with 3 energy (5 once you retire). Spend it at places: hike the trail, coffee at the café, read at the library, garden, or work overtime. **Sleep** at home (or press **Z**) and the real stock market moves while you sleep.
- **Quests**: neighbors with a gold **!** bring the article's decisions (the truck, Dana's house flip, the nail gun, AI tools, the town meeting…). A **?** is an optional math puzzle using your real numbers.
- **Fear battles**: walk into a worry ("Housing bubble!", "AI bubble!"). Your moves are the article's six ways to fight fear: *Know your history, Identify the fear, Take action, Tune out the noise, Positive behaviors, Positive people*. You learn them age by age.
- **Bosses**: The Great Crash (2009), Pandemic Panic (2020), The Bear Market (2022) and The AI Bubble (2026). In the first three, *Sell everything* is one of your moves. You can make the fear stop that way, but your stash leaves with it.
- **Kiosk**: invest, auto-invest, choose a lifestyle, and retire at 100% Freedom (stash = 25× your spending).
- **Finale**: Rosa asks the same question she asked in 2006, you decide whether to pull the plug, 2027 plays out as an experiment, and you get an ending plus a report on how you played.

## Stash Valley (town sim)
A faster version: worries walk toward your house and you click them away, neighbors bring decisions, you build the town, and time runs on its own. Keys: B build · O/C/G life actions · I invest · D decisions · F stop a worry · Space pause.

## Files and rebuilding
- `src/` holds the town modules and `rpg/src/` the RPG modules. They share the data, story, content and report modules, copied into each folder.
- `python build.py` builds the town game, `python build.py rpg` builds the RPG, and `python build.py all` builds both. Each build also writes an artifact-ready copy to `artifact/`. The build stops if two modules declare the same name.
- The code is public on GitHub at https://github.com/MrMeeseeks/stash-valley. GitHub Pages serves the start page (`index.html`) and both games from `main`, so each push updates the web versions within a few minutes. Some things stay out of the repo on purpose (see `.gitignore`): the two source PDFs, `content/inbox/` (full blog text, used only to write summaries), `feedback/inbox/` (raw player notes), `artifact/` (made by `build.py`) and `backup/auto/`.
- Both scheduled tasks commit and push their own changes to GitHub. If the folder has changes nobody has committed yet, they skip the push and name those files in their report. So commit your own edits, or ask Claude to.

## Bot tests (from the bible)
Open a game and run `SV.botRun(25)` in the browser console. It plays 25 fast games for each of 5 styles: builder, saver, panicky, random and passive.

Latest RPG run, 125 games: **0 errors**, saves about 40 KB, and every style meets all 4 bosses.

| Style | Endings (other side of fear / one more year / still building) | Reached FI (avg year) | Avg fear (max) |
|---|---|---|---|
| builder | 25 / 0 / 0 | 25 (2020) | 12 (74) |
| saver (frugal) | 25 / 0 / 0 | 25 (2015) | 12 (74) |
| panicky (fancy, sells in crashes) | 0 / 19 / 6 | 2 | 45 (95) |
| random | 16 / 9 / 0 | 21 (2020) | 14 (85) |
| passive (rarely talks or fights) | 13 / 8 / 4 | 20 (2025) | 32 (95) |

Latest town run, 125 games: 0 errors. Endings spread similarly. See the backup's README for its table.

## Where these differ from the bible, on purpose
- Shorter games (about 15 min for the town, 25–40 min for the RPG) to keep them easy to play.
- Town game: stories open by themselves every 90 s (3 min on "fewer"), and unanswered ones expire so their context stays fresh. RPG: stories never pop up; neighbors wait for you. Only the 4 boss fights open by themselves.
- Workshop upgrades give +15% pay instead of +25–30%, tuned with the bot test.
- The town map fits on one screen, so there is no minimap. The RPG camera follows you, and edge arrows point to quests and worries.

## Not done yet
- Only English. No Farsi or Spanish, and no right-to-left support.
- No human playtest yet (the bible asks for 5 players). Phone landscape is unchecked.
- No content notes or store page. The games are public on GitHub Pages now: keep the "inspired by" credit, and ask before using Mr. Money Mustache's name in a title.

Market and inflation numbers are approximate (real yearly S&P 500 returns, with real monthly moves in 2008, 2009, 2020 and 2022). Not financial advice.
