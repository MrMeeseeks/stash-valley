"""Build Stash Valley games: joins the module files of a game (in name order) into one playable HTML file.

Usage:
  python build.py          builds the town game  (src/      -> stash-valley.html)
  python build.py rpg      builds the RPG game   (rpg/src/  -> stash-valley-rpg.html)
  python build.py all      builds both

Each build also writes an artifact-ready copy to artifact/<name> (no html/head/body wrapper),
for publishing as a Claude artifact. Like the Game Bible says, the build stops if two modules
declare the same top-level name.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent
TARGETS = {"town": ("src", "stash-valley.html"), "rpg": ("rpg/src", "stash-valley-rpg.html")}
TOP = re.compile(r"^(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)", re.M)


def top_names(code):
    names = set(TOP.findall(code))
    for line in code.splitlines():
        m = re.match(r"^(?:const|let)\s+(.*)$", line)
        if m and "," in m.group(1) and "(" not in m.group(1).split("=")[0]:
            for part in re.findall(r"(?:^|,)\s*([A-Za-z_$][\w$]*)\s*=", m.group(1)):
                names.add(part)
    return names


def artifact_version(html):
    s = html.replace('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n', "", 1)
    s = re.sub(r'<meta name="viewport"[^>]*>\n', "", s, count=1)
    s = s.replace("</head>\n<body>\n", "", 1)
    s = s.replace("</body>\n</html>", "", 1)
    return s


def build(key):
    src_dir, out_name = TARGETS[key]
    src = ROOT / src_dir
    modules = sorted(src.glob("[0-9][0-9]-*.js"))
    if not modules:
        sys.exit(f"No modules found in {src_dir}/")
    seen, parts = {}, []
    for mod in modules:
        code = mod.read_text(encoding="utf-8")
        for name in top_names(code):
            if name in seen:
                sys.exit(f"Build stopped: '{name}' is declared in both {seen[name]} and {mod.name}")
            seen[name] = mod.name
        parts.append(f"/* ===== {mod.name} ===== */\n{code}")
    js = "(()=>{\n'use strict';\n" + "\n".join(parts) + "\n})();"
    html = (src / "index.template.html").read_text(encoding="utf-8")
    html = html.replace("/*CSS*/", (src / "style.css").read_text(encoding="utf-8")).replace("/*JS*/", js)
    (ROOT / out_name).write_text(html, encoding="utf-8")
    (ROOT / "artifact").mkdir(exist_ok=True)
    (ROOT / "artifact" / out_name).write_text(artifact_version(html), encoding="utf-8")
    print(f"Built {out_name}: {len(modules)} modules, {len(seen)} top-level names, {(ROOT / out_name).stat().st_size // 1024} KB")


if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else "town"
    for k in (TARGETS if arg == "all" else [arg]):
        build(k)
