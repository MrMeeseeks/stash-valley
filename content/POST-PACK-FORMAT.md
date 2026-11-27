# Post pack format

Each new blog post becomes one JSON file in `content/posts/`, named `<id>.json`.
`tools/validate_pack.py` checks every pack, and `build.py` refuses to build if a pack is invalid.
Packs are **data only**. The games never run anything from a pack as code.

## Fields
```json
{
  "id": "2026-12-03-some-post-slug",
  "url": "https://www.mrmoneymustache.com/2026/12/03/some-post-slug/",
  "title": "The post's title, as published",
  "date": "2026-12-03",
  "summary": "Two to four plain sentences in your own words: what the post argues and why it matters for money and happiness.",
  "who": "june",
  "quest": {
    "title": "Short quest name",
    "text": "One or two sentences. A neighbor brings the post's idea to the player as a real decision.",
    "choices": [
      {"t": "Plain action", "n": "Trade-off note shown under it", "tags": ["calm"],
       "effects": {"fear": -5, "bad": 2}, "res": "What happens right away.", "out": "What it led to, in a few words."}
    ]
  },
  "lesson": {"n": "Idea name", "t": "One or two sentences that explain the idea.",
             "ex": "Optional real example, with the source named.", "view": "Optional: other serious views."},
  "worries": [["Worry text!", "Worst case: a calm, honest reframe."]]
}
```

## Rules
- **id**: `YYYY-MM-DD-slug`, lowercase letters, digits and dashes only, made from the post URL.
- **url**: must start with `https://www.mrmoneymustache.com/`.
- **who**: one neighbor: rosa, marcus, walt, dana, june, kit, priya, sam, lena or omar. Pick the one whose personality fits. June, the librarian, is the default for a new article.
- **quest.choices**: 2 to 4 choices. Every choice costs something, and none is labelled right or good. Tags come only from: calm, worried, frugal, fancy, steady, timer, social, solo, outdoor, scroller, learner, bold, kind.
- **effects** (all optional, whole numbers):

| Key | Meaning | Range |
|---|---|---|
| cash | cash right now, in dollars | −20000 to 20000 |
| fear | fear change | −20 to 20 |
| bad | Badassity gained | 0 to 10 |
| rel, health, grat, kind | happiness-pie slices | −5 to 8 |
| spend | yearly spending change, in 2006 dollars | −3000 to 6000 |
| pay | take-home pay change, in percent | −10 to 15 |

- **worries**: 1 to 3 pairs. Worry text is 30 characters or less and ends with "!". The reframe starts with "Worst case:".
- **Writing**: grade 7–8 reading level, sentences under 20 words. Paraphrase. Use no quote longer than 14 words, and at most one quote per pack, credited. Label the author's opinions as the author's view, and give another serious view when the topic is contested. Keep facts that are in the post and name them as the post's figures. Never invent numbers.
- Text limits: title 100, summary 600, quest.title 80, quest.text 400, choice t 90 and n 90, res 220, out 160, lesson t, ex and view 320. No `<` or `>` characters.
