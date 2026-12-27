#!/usr/bin/env python3
"""Captions file from a film's word timings: python3 scripts/yt-srt.py <slug> <out.srt>
Cues of at most two lines of 42 characters, cut at sentence ends and commas first."""
import json, re, sys
slug, out = sys.argv[1:3]
v = json.load(open(f"public/yt/{slug}/video.json"))
MAX, ROW = 80, 42
txt = lambda ws: " ".join(w["text"] for w in ws)
def rows(s):
    if len(s) <= ROW: return s
    cuts = [i for i, ch in enumerate(s) if ch == " " and i <= ROW and len(s) - i - 1 <= ROW]
    if not cuts: return None
    i = min(cuts, key=lambda i: abs(i - len(s) / 2) - (8 if s[i - 1] in ",.?:" else 0))
    return s[:i] + "\n" + s[i + 1:]
def split(ws):
    s = txt(ws)
    if len(s) <= MAX and rows(s): return [ws]
    best = None
    for i in range(1, len(ws)):
        end = ws[i - 1]["text"][-1]
        cost = abs(len(txt(ws[:i])) - len(s) / 2) - {".": 40, "?": 40, ",": 22, ":": 22}.get(end, 0)
        if min(i, len(ws) - i) < 3: cost += 60
        if best is None or cost < best[0]: best = (cost, i)
    return split(ws[:best[1]]) + split(ws[best[1]:])
cues = []
for i, line in enumerate(v["lines"]):
    ws = [w for w in v["words"] if w["line"] == i]
    assert txt(ws) == line["caption"], (i, txt(ws), line["caption"])
    cues += split(ws)
f = lambda s: "%02d:%02d:%02d,%03d" % (s // 3600, s // 60 % 60, s % 60, round(s * 1000) % 1000)
blocks, last = [], 0
for n, ws in enumerate(cues):
    a = max(ws[0]["start"], last)
    nxt = cues[n + 1][0]["start"] if n + 1 < len(cues) else v["frames"] / v["fps"]
    b = min(ws[-1]["end"] + .35, nxt)   # stay up a moment, never over the next one
    assert b > a, (n, a, b)
    last = b
    blocks.append(f"{n+1}\n{f(a)} --> {f(b)}\n{rows(txt(ws))}\n")
    if (cps := len(txt(ws)) / (b - a)) > 22 or b - a < .8: print("check", n + 1, round(cps, 1), round(b - a, 2), txt(ws))
open(out, "w").write("\n".join(blocks))
print(len(cues), "cues, longest", max(len(txt(c)) for c in cues))
