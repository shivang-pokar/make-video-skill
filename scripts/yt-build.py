#!/usr/bin/env python3
"""Approved script -> timeline, for both looks (regular and 3D). Run from anywhere.

  python3 scripts/yt-build.py <slug>           script.json + a SILENT timeline at the real voice's speaking pace. Free.
  python3 scripts/yt-build.py <slug> --voice   Sarvam voice (paid, cached per chapter) + exact word times + lip-sync

In:  yt/<slug>/script.md     "## 1. Chapter name" headings, one spoken line per row (Hindi in Devanagari, English in English)
     yt/<slug>/captions.txt  "@ Chapter name" headings, the same lines in Roman Hinglish, SAME NUMBER OF WORDS per line
     yt/<slug>/extras.json   optional: {"title": "...", "lines": {"4": {"popout": {...}}, "9": {"board": {...}}}} (line numbers from 0)
Out: yt/<slug>/script.json, public/yt/<slug>/video.json (+ voice.wav with --voice)
"""
import array, importlib.util, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) < 2 or sys.argv[1].startswith("-"): sys.exit(__doc__)
slug, voice = sys.argv[1], "--voice" in sys.argv[2:]
D, OUT = f"{ROOT}/yt/{slug}/", f"{ROOT}/public/yt/{slug}/"
os.chdir(ROOT)

def read(name, mark):
    names, groups = [], []
    for l in open(D + name, encoding="utf-8"):
        l = l.strip()
        if l.startswith(mark): names.append(l[len(mark):].strip()); groups.append([])
        elif l and groups: groups[-1].append(l)
    return names, groups

_, V = read("script.md", "## ")
T, C = read("captions.txt", "@")
if [len(x) for x in V] != [len(x) for x in C]: sys.exit(f"lines per chapter differ: script.md {[len(x) for x in V]}, captions.txt {[len(x) for x in C]}")
extras = json.load(open(D + "extras.json", encoding="utf-8")) if os.path.exists(D + "extras.json") else {}
lines, bad = [], []
for n, (vs, cs) in enumerate(zip(V, C)):
    size = sum(len(v) + 1 for v in vs)
    if size > 2500: bad.append(f"chapter {n + 1} is {size} characters; Sarvam takes 2,500: split it")
    for k, (v, c) in enumerate(zip(vs, cs)):
        if len(v.split()) != len(c.split()): bad.append(f"line {len(lines)}: {len(v.split())} words in script.md, {len(c.split())} in captions.txt\n   {v}\n   {c}")
        l = {"voice": v, "caption": c, "pause": 1.0 if k == len(vs) - 1 else .55}
        if k == 0: l.update(chapter=str(n + 1), title=T[n])
        l.update(extras.get("lines", {}).get(str(len(lines)), {})); lines.append(l)
if bad: sys.exit("\n".join(bad))
script = {"title": slug, "voice": {"model": "bulbul:v4-flash", "speaker": "sunny_enhi_customer", "pace": 1.0, "temp": .3}, **{k: v for k, v in extras.items() if k != "lines"}, "lines": lines}
json.dump(script, open(D + "script.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
chars = sum(len(l["voice"]) + 1 for l in lines)
print(f"{len(lines)} lines, {len(V)} chapters (first lines {[i for i, l in enumerate(lines) if 'chapter' in l]}), {chars} characters, voice costs about Rs {chars * 20 / 10000:.1f}")

if voice:
    for cmd in (["python3", "scripts/yt-make.py", slug], ["node", "scripts/yt-align.mjs", slug], ["python3", "scripts/yt-make.py", slug]): subprocess.run(cmd, check=True)
    sys.exit()
old = OUT + "video.json"
if os.path.exists(old) and json.load(open(old)).get("audio"): sys.exit("script.json written; the timeline has a real voice, so it was left alone. Use --voice (only changed chapters cost money)")

# Silent: yt-make's own timeline code, fed with silence whose word times follow the pace measured on the real voice (EP005)
spec = importlib.util.spec_from_file_location("ytmake", f"{ROOT}/scripts/yt-make.py"); mk = importlib.util.module_from_spec(spec); spec.loader.exec_module(mk)
def silent(slug, script, dry):
    out = []
    for l in script["lines"]:
        ts = l["caption"].split(); num = sum(bool(re.search(r"\d", w)) for w in ts)
        wt = [len(re.sub(r"\W", "", w)) + 2 + (9 if re.search(r"[.?!:]$", w) else 4 if w[-1] == "," else 0) + (5 if re.search(r"\d", w) else 0) for w in ts]
        dur, a, ws = len(l["caption"]) * .0573 + .25 * num, .05, []
        for q in wt: b = a + dur * q / sum(wt); ws.append((a, b)); a = b
        out.append((array.array("h", bytes(2 * int((a + .05) * mk.RATE))), {"words": ws}))
    return out, {i for i, l in enumerate(script["lines"]) if "chapter" in l}
mk.voice_lines = silent; sys.argv = ["yt-make.py", slug, "--dry"]; mk.main()
if os.path.exists(OUT + "voice.wav"): os.remove(OUT + "voice.wav")  # it is only silence
