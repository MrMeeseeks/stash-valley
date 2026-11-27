"""Check every post pack in content/posts/ against content/POST-PACK-FORMAT.md.

Usage: python tools/validate_pack.py      (exit code 1 if any pack is invalid)
build.py imports validate() and refuses to build with an invalid pack.
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
POSTS = ROOT / "content" / "posts"
NEIGHBORS = {"rosa", "marcus", "walt", "dana", "june", "kit", "priya", "sam", "lena", "omar"}
TAGS = {"calm", "worried", "frugal", "fancy", "steady", "timer", "social", "solo", "outdoor", "scroller", "learner", "bold", "kind"}
EFFECTS = {"cash": (-20000, 20000), "fear": (-20, 20), "bad": (0, 10), "rel": (-5, 8), "health": (-5, 8),
           "grat": (-5, 8), "kind": (-5, 8), "spend": (-3000, 6000), "pay": (-10, 15)}


def _text(errs, where, value, limit, required=True):
    if value is None or value == "":
        if required:
            errs.append(f"{where}: missing")
        return
    if not isinstance(value, str):
        errs.append(f"{where}: must be text")
        return
    if len(value) > limit:
        errs.append(f"{where}: {len(value)} characters, limit is {limit}")
    if "<" in value or ">" in value:
        errs.append(f"{where}: no < or > characters allowed")


def validate(pack, filename=""):
    errs = []
    if not isinstance(pack, dict):
        return ["pack must be a JSON object"]
    pid = pack.get("id", "")
    if not isinstance(pid, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}-[a-z0-9-]{1,70}", pid):
        errs.append("id: must look like YYYY-MM-DD-slug (lowercase, digits, dashes)")
    elif filename and filename != pid + ".json":
        errs.append(f"file name must be {pid}.json")
    url = pack.get("url", "")
    if not isinstance(url, str) or not url.startswith("https://www.mrmoneymustache.com/") or len(url) > 300:
        errs.append("url: must start with https://www.mrmoneymustache.com/")
    _text(errs, "title", pack.get("title"), 100)
    date = pack.get("date", "")
    if not isinstance(date, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date):
        errs.append("date: must be YYYY-MM-DD")
    elif isinstance(pid, str) and not pid.startswith(date):
        errs.append("id must start with the date")
    _text(errs, "summary", pack.get("summary"), 600)
    if pack.get("who") not in NEIGHBORS:
        errs.append(f"who: must be one of {sorted(NEIGHBORS)}")
    quest = pack.get("quest")
    if not isinstance(quest, dict):
        errs.append("quest: missing")
    else:
        _text(errs, "quest.title", quest.get("title"), 80)
        _text(errs, "quest.text", quest.get("text"), 400)
        choices = quest.get("choices")
        if not isinstance(choices, list) or not 2 <= len(choices) <= 4:
            errs.append("quest.choices: need 2 to 4 choices")
        else:
            for i, c in enumerate(choices):
                w = f"quest.choices[{i}]"
                if not isinstance(c, dict):
                    errs.append(f"{w}: must be an object")
                    continue
                _text(errs, w + ".t", c.get("t"), 90)
                _text(errs, w + ".n", c.get("n"), 90)
                _text(errs, w + ".res", c.get("res"), 220)
                _text(errs, w + ".out", c.get("out"), 160, required=False)
                tags = c.get("tags", [])
                if not isinstance(tags, list) or any(t not in TAGS for t in tags):
                    errs.append(f"{w}.tags: only {sorted(TAGS)}")
                eff = c.get("effects", {})
                if not isinstance(eff, dict):
                    errs.append(f"{w}.effects: must be an object")
                    continue
                for k, v in eff.items():
                    if k not in EFFECTS:
                        errs.append(f"{w}.effects.{k}: unknown effect")
                    elif not isinstance(v, int) or isinstance(v, bool) or not EFFECTS[k][0] <= v <= EFFECTS[k][1]:
                        errs.append(f"{w}.effects.{k}: whole number from {EFFECTS[k][0]} to {EFFECTS[k][1]}")
    lesson = pack.get("lesson")
    if not isinstance(lesson, dict):
        errs.append("lesson: missing")
    else:
        _text(errs, "lesson.n", lesson.get("n"), 60)
        _text(errs, "lesson.t", lesson.get("t"), 320)
        _text(errs, "lesson.ex", lesson.get("ex"), 320, required=False)
        _text(errs, "lesson.view", lesson.get("view"), 320, required=False)
    worries = pack.get("worries")
    if not isinstance(worries, list) or not 1 <= len(worries) <= 3:
        errs.append("worries: need 1 to 3 pairs")
    else:
        for i, w in enumerate(worries):
            if not (isinstance(w, list) and len(w) == 2):
                errs.append(f"worries[{i}]: must be [worry, reframe]")
                continue
            _text(errs, f"worries[{i}][0]", w[0], 30)
            _text(errs, f"worries[{i}][1]", w[1], 160)
    return errs


def load_packs():
    """Return (packs, problems). Packs are sorted oldest first."""
    packs, problems = [], []
    for f in sorted(POSTS.glob("*.json")):
        try:
            pack = json.loads(f.read_text(encoding="utf-8"))
        except Exception as e:  # noqa: BLE001 - report any parse problem
            problems.append(f"{f.name}: not valid JSON ({e})")
            continue
        errs = validate(pack, f.name)
        problems += [f"{f.name}: {e}" for e in errs]
        if not errs:
            packs.append(pack)
    packs.sort(key=lambda p: p["date"])
    return packs, problems


if __name__ == "__main__":
    POSTS.mkdir(parents=True, exist_ok=True)
    packs, problems = load_packs()
    for p in problems:
        print("ERROR", p)
    print(f"{len(packs)} valid pack(s), {len(problems)} problem(s)")
    sys.exit(1 if problems else 0)
