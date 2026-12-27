"""Mix quiet sound effects under the voice: public/yt/<slug>/mix.wav (yt-render.sh uses it when it exists).
python3 scripts/yt-sfx.py <slug>      cues: yt/<slug>/sfx.json = [[line, "word", "sound", frame_offset, gain], ...]
Sounds are synthesised here (no samples, no licences): pop, whoosh, stamp, tick, lock, ding, paper, buzz."""
import array, json, math, os, random, re, sys, wave
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
slug = sys.argv[1]; pub = f"{ROOT}/public/yt/{slug}"
v = json.load(open(f"{pub}/video.json")); w = wave.open(f"{pub}/voice.wav")
SR, ch = w.getframerate(), w.getnchannels(); assert w.getsampwidth() == 2
pcm = array.array("h", w.readframes(w.getnframes())); out = [float(x) for x in pcm]
rng = random.Random(7); T = 2 * math.pi
def env(t, d, a=0.004): return min(1, t / a) * max(0, 1 - t / d) ** 2
def noise(d, f0, f1, shape):                       # band-ish noise with a moving low-pass
    lo = hi = 0; r = []
    for i in range(int(d * SR)):
        t = i / SR; k = min(0.99, T * (f0 + (f1 - f0) * t / d) / SR); n = rng.uniform(-1, 1); lo += k * (n - lo); hi += k * 0.25 * (lo - hi); r.append((lo - hi) * shape(t, d))
    return r
def tone(d, f0, f1, a=0.004):
    ph = 0; r = []
    for i in range(int(d * SR)):
        t = i / SR; ph += T * (f1 + (f0 - f1) * math.exp(-t * 28)) / SR; r.append(math.sin(ph) * env(t, d, a))
    return r
def add(*xs): return [sum(x[i] if i < len(x) else 0 for x in xs) for i in range(max(map(len, xs)))]
def late(x, d): return [0.0] * int(d * SR) + x
def sc(x, g): return [y * g for y in x]
hump = lambda t, d: math.sin(math.pi * t / d) ** 2
S = {
 "pop": tone(0.13, 260, 640), "tick": sc(tone(0.05, 2100, 1500, 0.001), 0.6), "whoosh": sc(noise(0.38, 500, 3200, hump), 1.6),
 "stamp": add(tone(0.28, 240, 62, 0.001), sc(noise(0.09, 2600, 600, env), 1.3)),
 "lock": add(sc(noise(0.04, 6000, 3000, env), 1.4), late(add(sc(noise(0.06, 5000, 1500, env), 1.6), tone(0.16, 320, 120, 0.001)), 0.09)),
 "ding": add(sc(tone(0.7, 1318, 1318), 0.5), late(sc(tone(0.8, 1760, 1760), 0.4), 0.09)),
 "paper": sc(noise(0.22, 5200, 2600, lambda t, d: hump(t, d) * (0.6 + 0.4 * math.sin(t * 190))), 1.2), "buzz": sc(add(tone(0.22, 150, 140), sc(tone(0.22, 302, 280), 0.6)), 0.8),
}
norm = lambda s: re.sub(r"[^\w]", "", s.lower())
for line, word, name, off, gain in json.load(open(f"{ROOT}/yt/{slug}/sfx.json")):
    ws = [x for x in v["words"] if x["line"] == line]
    if not ws: continue
    word, _, nth = word.partition("#")                # "definition#1" = the second time it is said
    m = [x for x in ws if norm(x["text"]) == norm(word)][int(nth or 0):] or [x for x in ws if norm(x["text"]).startswith(norm(word))]
    if not m: sys.exit(f"sfx: '{word}' is not in line {line}")
    i0 = int((m[0]["start"] + off / v["fps"]) * SR)
    for i, y in enumerate(S[name]):
        for c in range(ch):
            k = (i0 + i) * ch + c
            if 0 <= k < len(out): out[k] += y * gain * 32767 * 0.16
o = wave.open(f"{pub}/mix.wav", "w"); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(SR)
o.writeframes(array.array("h", [max(-32000, min(32000, int(x))) for x in out]).tobytes()); o.close()
print(f"sfx mixed -> public/yt/{slug}/mix.wav")
