#!/usr/bin/env python3
"""Make a YouTube studio video from a script file. One command, any topic.

  python3 scripts/yt-make.py <slug>            voice + timings + lip-sync -> public/yt/<slug>/video.json
  python3 scripts/yt-make.py <slug> --render   ... and render out/yt/<slug>.mp4
  python3 scripts/yt-make.py <slug> --dry      no voice: placeholder timings, to check the look for free

In:  yt/<slug>/script.json   (format: .claude/skills/make-video/references/fields.md)
Voice: Sarvam Bulbul v4 (voice/sarvam.py, key in .env), one request per line, cached in yt/<slug>/lines/
       so editing one line only re-voices that line.
Lip-sync: Rhubarb Lip Sync if `rhubarb` is on PATH (phonetic recognizer, fine for Hinglish), else the video
       picks mouths from loudness.
Needs: python3, ffmpeg. Optional: rhubarb.
"""
import array, hashlib, json, math, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
YT = os.environ.get("YT_DIR", ROOT)  # the folder holding voice/sarvam.py and .env
FPS, RATE = 30, 48000
LEAD, GAP, TAIL = 0.5, 0.32, 1.6
VISEME = {"A": "mm", "B": "small", "C": "ee", "D": "aa", "E": "oh", "F": "oh", "G": "small", "H": "small", "X": "rest"}
DEFAULT_VOICE = {"speaker": "sunny_enhi_customer", "lang": "hi-IN", "pace": 1.0, "temp": 0.3}
IN_GAP, CH_GAP = 0.08, 0.7  # extra silence between lines of one chapter take / between chapters


def die(msg):
    sys.exit(f"yt-make: {msg}")


def pcm(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(RATE), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return array.array("h", raw)


def rms_frames(s):
    step = RATE // FPS
    return [math.sqrt(sum(x * x for x in s[i:i + step]) / max(1, len(s[i:i + step]))) for i in range(0, len(s), step)]


def chapters_of(lines):
    """Groups of line indexes voiced as ONE Sarvam take (steady tone). A line with "chapter" starts a group;
    without chapter marks, consecutive lines are grouped up to ~700 characters."""
    groups, cur, chars = [], [], 0
    marked = any(l.get("chapter") for l in lines)
    for i, l in enumerate(lines):
        n = len(l["voice"])
        if cur and ((marked and l.get("chapter")) or (not marked and chars + n > 700)):
            groups.append(cur); cur, chars = [], 0
        cur.append(i); chars += n
    if cur:
        groups.append(cur)
    return groups


def clauses(text):
    """Word groups between spoken pauses: a word ending in , . : ? ! or a danda closes a clause."""
    out, cur = [], []
    for w in text.split():
        cur.append(w)
        if re.search(r"[,.:?!;\u0964][\"')]*$", w):
            out.append(cur); cur = []
    return out + ([cur] if cur else [])


def split_take(s, texts):
    """Split one chapter take into lines at its real pauses. Every clause end is matched to a pause in one go
    (dynamic programming: natural clause lengths + long pauses at line ends), not one cut at a time.
    Returns [(samples, [(pause_start, pause_end) seconds inside this piece, one per inner clause end])]."""
    step = RATE // 100  # 10 ms
    env = [math.sqrt(sum(x * x for x in s[i:i + step]) / max(1, len(s[i:i + step]))) for i in range(0, len(s), step)]
    thr = max(env) * 0.06
    voiced = [k for k, e in enumerate(env) if e > thr]
    a, b = voiced[0], voiced[-1] + 1
    runs, k = [], a
    while k < b:  # silences >= 70 ms inside the speech
        if env[k] <= thr:
            j = k
            while j < b and env[j] <= thr:
                j += 1
            if j - k >= 7:
                runs.append((k, j))
            k = j
        else:
            k += 1
    weights, line_end = [], []
    for t in texts:
        cs = clauses(t)
        for n, c in enumerate(cs):
            weights.append(sum(len(w) for w in c) + len(c)); line_end.append(n == len(cs) - 1)
    m = len(weights) - 1  # boundaries between clauses
    speech = (b - a) - sum(y - x for x, y in runs)
    scale, total, acc = speech / sum(weights), sum(weights), 0
    prev = {(a, a): (0.0, None)}  # pause chosen for the last boundary -> (cost, link)
    layers = []
    for n in range(m):
        acc += weights[n]
        want = int(a + (b - a) * acc / total)
        cur = {}
        for r in runs + [(want, want)]:
            long = r[1] - r[0]
            own = -min(long, 60) * (0.5 if line_end[n] else 0.25) + ((60 if line_end[n] else 8) if long == 0 else 0)
            best = None
            for q, (c0, _) in prev.items():
                if r[0] <= q[1] + 4:
                    continue
                spoken = (r[0] - q[1]) - sum(y - x for x, y in runs if x >= q[1] and y <= r[0])
                e = weights[n] * scale
                c = c0 + (spoken - e) ** 2 / e * 1.2 + own + 0.15 * sum(y - x for x, y in runs if x >= q[1] and y <= r[0])
                if best is None or c < best[0]:
                    best = (c, q)
            if best:
                cur[r] = best
        layers.append(cur); prev = cur
    pick = []
    if m:
        def last_cost(r):
            e = weights[-1] * scale; sp = (b - r[1]) - sum(y - x for x, y in runs if x >= r[1])
            return prev[r][0] + (sp - e) ** 2 / e * 1.2
        r = min(prev, key=last_cost)
        for layer in reversed(layers):
            pick.append(r); r = layer[r][1]
        pick.reverse()
    out, start, inner = [], 0, []
    for n, r in enumerate(pick + [(len(env), len(env))]):
        if line_end[n]:
            end = len(s) if n == m else (r[0] + r[1]) // 2 * step
            out.append((s[start:end], [((x * step - start) / RATE, (y * step - start) / RATE) for x, y in inner])); start, inner = end, []
        else:
            inner.append(r)
    return out


def split_aligned(s, texts, times):
    """Split a chapter take with exact word times. Returns [(samples, {"words": [(start, end) inside this piece]})]."""
    counts = [len(t.split()) for t in texts]
    if sum(counts) != len(times):
        die(f"align.json has {len(times)} words, the script has {sum(counts)}: run scripts/yt-align.mjs again")
    out, k, start = [], 0, 0
    for n, c in enumerate(counts):
        w = times[k:k + c]; k += c
        end = len(s) if n == len(counts) - 1 else int((w[-1][1] + times[k][0]) / 2 * RATE)
        out.append((s[start:end], {"words": [(a - start / RATE, b - start / RATE) for a, b in w]}))
        start = end
    return out


def voice_lines(slug, script, dry):
    """One Sarvam take per chapter (cached by text + voice settings), split back into lines.
    Returns (list of sample arrays per line, set of line indexes that start a chapter)."""
    v = {**DEFAULT_VOICE, **script.get("voice", {})}
    lines = script["lines"]
    folder = os.path.join(ROOT, "yt", slug, "chapters")
    os.makedirs(folder, exist_ok=True)
    groups = chapters_of(lines)
    starts = {g[0] for g in groups}
    if dry:
        out = [array.array("h", [int(3000 * math.sin(k / 9)) if (k // 2400) % 4 else 0 for k in range(int((0.08 * len(l["caption"]) + 0.3) * RATE))]) for l in lines]
        return [(o, []) for o in out], starts
    todo, takes = [], []
    for gi, g in enumerate(groups):
        text = " ".join(lines[i]["voice"].strip() for i in g)
        tag = hashlib.sha1(json.dumps([text, v], ensure_ascii=False).encode()).hexdigest()[:12]
        wav = os.path.join(folder, f"{gi:02d}-{tag}.wav")
        if len(text) > 2500:
            die(f"chapter {gi} is {len(text)} characters; Sarvam takes 2,500 per request. Add a \"chapter\" mark to split it")
        if not os.path.exists(wav) or os.path.getsize(wav) < 1000:
            todo.append((gi, text, wav))
        takes.append(wav)
    if todo:
        sys.path.insert(0, os.path.join(YT, "voice"))
        try:
            import sarvam  # YT/voice/sarvam.py
        except ImportError:
            die(f"can't find {YT}/voice/sarvam.py (set YT_DIR if the YT folder moved)")
        key = sarvam.api_key()
        model = v.get("model", sarvam.MODEL)  # "voice": {"model": "bulbul:v3", "speaker": "sunny"} in script.json; v3 and v4 speaker names differ
        chars = sum(len(t) for _, t, _ in todo)
        print(f"voicing {len(todo)} chapter(s), {chars} characters, about Rs {chars * sarvam.PRICES[model] / 10000:.2f} ({model}, {v['speaker']}, pace {v['pace']}, temp {v['temp']})")
        for gi, text, wav in todo:
            for old in os.listdir(folder):
                if old.startswith(f"{gi:02d}-"):
                    os.remove(os.path.join(folder, old))
            for attempt in range(3):  # Sarvam sometimes times out; write the file only after a full answer
                try:
                    audio_bytes = sarvam.tts(text, v["speaker"], v["lang"], v["pace"], v["temp"], key, model)
                    break
                except (TimeoutError, OSError) as e:
                    if attempt == 2:
                        die(f"chapter {gi}: Sarvam failed 3 times ({e}); voiced chapters so far are cached, run again")
                    print(f"  chapter {gi:02d} timed out, retrying ({attempt + 1}/3)")
            with open(wav + ".part", "wb") as f:
                f.write(audio_bytes)
            os.replace(wav + ".part", wav)
            print(f"  chapter {gi:02d} ({len(text)} chars) {text[:50]}")
    out = []
    for g, wav in zip(groups, takes):
        exact = wav.replace(".wav", ".align.json")  # from scripts/yt-align.mjs: real word times, better than pauses
        texts = [lines[i]["voice"] for i in g]
        out += split_aligned(pcm(wav), texts, json.load(open(exact))) if os.path.exists(exact) else split_take(pcm(wav), texts)
    return out, starts


def at_word(spec, line_idx, words, line_frames):
    """'pose' / 'face' spec -> (name, frame). 'count' = line start, 'count@teen' = at that word, 'count@3' = 4th word."""
    name, _, where = spec.partition("@")
    if not where:
        return name, line_frames[line_idx]
    lw = [w for w in words if w["line"] == line_idx]
    if where.isdigit():
        k = min(int(where), len(lw) - 1)
    else:
        k = next((j for j, w in enumerate(lw) if re.sub(r"\W", "", w["text"].lower()).startswith(where.lower())), None)
        if k is None:
            die(f"line {line_idx}: word '{where}' not in caption")
    return name, round(lw[k]["start"] * FPS)


def main():
    if len(sys.argv) < 2:
        die("usage: yt-make.py <slug> [--render] [--dry]")
    slug, flags = sys.argv[1], set(sys.argv[2:])
    dry = "--dry" in flags
    src = os.path.join(ROOT, "yt", slug, "script.json")
    if not os.path.exists(src):
        die(f"no {src}")
    script = json.load(open(src, encoding="utf-8"))
    lines = script["lines"]
    out_dir = os.path.join(ROOT, "public", "yt", slug)
    os.makedirs(out_dir, exist_ok=True)

    # 1. voice, joined with pauses; word timings spread over each line's voiced span
    takes, chapter_starts = voice_lines(slug, script, dry)
    audio = array.array("h", [0] * int(LEAD * RATE))
    words, spans = [], []
    for i, (line, (s, inner)) in enumerate(zip(lines, takes)):
        t0 = len(audio) / RATE
        if isinstance(inner, dict):  # exact word times (yt-align.mjs)
            ts = line["caption"].split()
            if len(ts) != len(inner["words"]):
                die(f"line {i}: caption has {len(ts)} words, voice has {len(inner['words'])}")
            for t, (wa, wb) in zip(ts, inner["words"]):
                words.append({"text": t, "start": round(t0 + wa, 3), "end": round(t0 + wb, 3), "line": i})
            spans.append((words[-len(ts)]["start"], words[-1]["end"]))
            audio.extend(s)
            run_on = i + 1 < len(lines) and (i + 1) not in chapter_starts and takes[i + 1][1]["words"][0][0] + len(s) / RATE - inner["words"][-1][1] < 0.07
            audio.extend([0] * int((0 if run_on else line.get("pause", CH_GAP if (i + 1) in chapter_starts else IN_GAP)) * RATE))
            continue  # run_on = no real pause here, so add none: a gap would cut a word
        r = rms_frames(s)
        thr = max(r) * 0.12 if r else 0
        voiced = [k for k, x in enumerate(r) if x > thr] or [0, max(0, len(r) - 1)]
        a, b = t0 + voiced[0] / FPS, t0 + (voiced[-1] + 1) / FPS
        # words spread inside each clause, so they re-sync at every comma and full stop
        cs = clauses(line["caption"])
        if len(cs) != len(inner) + 1:
            cs, inner = [line["caption"].split()], []
        edges = [a] + [x for q in inner for x in (t0 + q[0], t0 + q[1])] + [b]
        for n, c in enumerate(cs):
            ca, cb = edges[2 * n], edges[2 * n + 1]
            weights = [len(re.sub(r"\W", "", t)) + 2 for t in c]
            tot, acc = sum(weights), 0
            for t, w in zip(c, weights):
                ws = ca + (cb - ca) * acc / tot
                acc += w
                words.append({"text": t, "start": round(ws, 3), "end": round(ca + (cb - ca) * acc / tot, 3), "line": i})
        spans.append((round(a, 3), round(b, 3)))
        audio.extend(s)
        nxt = CH_GAP if (i + 1) in chapter_starts else IN_GAP
        audio.extend([0] * int((line.get("pause", nxt)) * RATE))
    audio.extend([0] * int(TAIL * RATE))
    raw = os.path.join(out_dir, "voice-raw.wav")
    import wave
    with wave.open(raw, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(audio.tobytes())
    voice = os.path.join(out_dir, "voice.wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(RATE), voice], check=True)
    os.remove(raw)

    r = rms_frames(pcm(voice))
    peak = sorted(r)[int(len(r) * 0.97)] or 1
    v = [0 if x / peak < 0.08 else min(1.0, x / peak) for x in r]
    loud = [round((v[max(0, i - 1)] + 2 * v[i] + v[min(len(v) - 1, i + 1)]) / 4, 3) for i in range(len(v))]
    frames = len(loud)
    line_frames = [round(a * FPS) for a, _ in spans]

    # 2. lip-sync
    visemes = []
    if shutil.which("rhubarb") and not dry:
        tmp = os.path.join(out_dir, "rhubarb.json")
        subprocess.run(["rhubarb", "-r", "phonetic", "-f", "json", "-o", tmp, voice], check=True, capture_output=True)
        visemes = [{"t": c["start"], "s": VISEME.get(c["value"], "rest")} for c in json.load(open(tmp))["mouthCues"]]
        os.remove(tmp)
        print(f"lip-sync: {len(visemes)} mouth cues (Rhubarb)")
    else:
        print("lip-sync: from loudness (install Rhubarb Lip Sync for exact mouths)")

    # 3. poses, faces and boards on the timeline
    poses, faces, boards, scenes = [], [], [], []
    steps = {"steps": []}
    titles = []
    seen_board = False
    for i, line in enumerate(lines):
        start = line_frames[i]
        if line.get("board"):
            boards.append({"at": start, "line": i, **line["board"]})
        if "popout" in line:  # avatar in the centre, app tiles popping out ({"apps", "focus", "headline", "highlight"}) or false
            po = line["popout"]
            if po:
                focus = [list(reversed(at_word(f, i, words, line_frames))) for f in po.get("focus", [])]
                if scenes and scenes[-1]["kind"] == "popout" and scenes[-1]["apps"] == po["apps"]:
                    scenes[-1]["focus"] += focus  # same tiles: keep them, only move the focus
                else:
                    scenes.append({"at": 0 if i == 0 else start, "kind": "popout", "apps": po["apps"], "focus": focus,
                                   "headline": po.get("headline"), "highlight": po.get("highlight")})
            else:
                scenes.append({"at": start, "kind": "studio"})
        if line.get("title"):  # explainer layout: the big title above the card, from this line on
            titles.append({"at": start, "text": line["title"]})
        if line.get("step"):  # step tracker (src/yt/steps.tsx): a new step starts at this line
            steps["steps"].append({"at": start, "title": line["step"]})
        if line.get("steps_done"):
            steps["doneAt"] = start
        if "claude" in line:  # animated Claude app (src/yt/claudeapp.tsx); consecutive lines = one session
            cl = line["claude"]
            if cl:
                at = at_word("x@" + str(cl["at"]), i, words, line_frames)[1] if cl.get("at") is not None else start + 6
                same = scenes and scenes[-1]["kind"] == "claude" and not cl.get("new")
                if not same:
                    scenes.append({"at": 0 if i == 0 else start, "kind": "claude",
                                   "claude": {"folder": cl.get("folder", "my-yt-channel"), "title": cl.get("title"), "turns": []}})
                if cl.get("setup"):  # animated first-time steps: Code tab, Select folder, pick, Open
                    scenes[-1]["claude"]["setup"] = at
                if cl.get("pick"):  # the folder-pick part of the setup starts here (e.g. "folder choose karo")
                    scenes[-1]["claude"]["pick"] = at
                if cl.get("prompt"):
                    scenes[-1]["claude"]["turns"].append({"at": at, "prompt": cl["prompt"], "reply": cl.get("reply", []),
                                                          "tools": cl.get("tools", []), "done": cl.get("done")})
            else:
                scenes.append({"at": start, "kind": "studio"})
        if "screen" in line:  # screen recording from this line on ({"src", "from"}), or false = back to the studio
            sc = line["screen"]
            if sc:
                clip = os.path.join(out_dir, sc["src"])
                if not os.path.exists(clip):
                    die(f"line {i}: screen clip public/yt/{slug}/{sc['src']} not found")
                dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", clip],
                                           capture_output=True, text=True, check=True).stdout.strip())
                sc_at = at_word("x@" + str(sc["at"]), i, words, line_frames)[1] if sc.get("at") is not None else start  # "at": word = switch mid-line
                scenes.append({"at": 0 if i == 0 else sc_at, "kind": "screen", "src": sc["src"], "from": sc.get("from", 0),
                               "speed": sc.get("speed", 1), "clipFrames": int((dur - sc.get("from", 0)) / sc.get("speed", 1) * FPS)})
            else:
                scenes.append({"at": start, "kind": "studio"})
        specs = line.get("pose")
        if specs is None:  # automatic: wave in, present/point at a new board, thumbs at the end, else hands on keys
            if i == 0:
                specs = ["wave"]
            elif i == len(lines) - 1:
                specs = ["thumbs"]
            elif line.get("board"):
                specs = ["point" if seen_board else "present"]
            else:
                specs = ["type"]
        for sp in specs if isinstance(specs, list) else [specs]:
            poses.append(at_word(sp, i, words, line_frames))
        if line.get("board"):
            seen_board = True
        for sp in (line["face"] if isinstance(line.get("face"), list) else [line["face"]]) if line.get("face") else []:
            name, fr = at_word(sp, i, words, line_frames)
            end = round(spans[i][1] * FPS) + 10
            faces.append([fr, end, name])
    if not lines[-1].get("face"):
        faces.append([line_frames[-1], frames, "happy"])

    # item reveal lines -> frames ("at" / "fixAt" are line numbers in the script; default: the board's line + k)
    def lf(x):
        return line_frames[min(int(x), len(lines) - 1)]
    for b in boards:
        for k, it in enumerate(b.get("items", [])):
            if isinstance(it, str):
                it = b["items"][k] = {"text": it}
            if "at" in it:
                it["atFrame"] = lf(it["at"])
            elif b.get("type") == "list" and b["line"] + k < len(lines):
                it["atFrame"] = lf(b["line"] + k)  # list: one item per line
            else:
                it["atFrame"] = b["at"]
            if "fixAt" in it:
                it["fixFrame"] = lf(it["fixAt"])

    data = {"slug": slug, "title": script.get("title", slug), "fps": FPS, "frames": frames,
            "lines": [{"start": a, "end": b, "caption": l["caption"]} for (a, b), l in zip(spans, lines)],
            "words": words, "loudness": loud, "visemes": visemes,
            "poses": [[f, n] for n, f in sorted(poses, key=lambda p: p[1])], "faces": faces, "boards": boards, "scenes": scenes, "steps": steps, "titles": titles, "stepLabel": script.get("step_label"), "stepTotal": script.get("step_total"), "doneLabel": script.get("done_label"),
            "audio": not dry}
    json.dump(data, open(os.path.join(out_dir, "video.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"{slug}: {len(lines)} lines, {len(boards)} boards, {frames / FPS:.1f}s -> public/yt/{slug}/video.json")

    if "--render" in flags:
        os.makedirs(os.path.join(ROOT, "out", "yt"), exist_ok=True)
        mp4 = os.path.join("out", "yt", f"{slug}.mp4")
        subprocess.run(["npx", "remotion", "render", "src/index.ts", "YtVideo", mp4, f"--props={json.dumps({'slug': slug})}", "--timeout=120000", "--concurrency=2"], cwd=ROOT, check=True)  # 2 at a time: more overloads the screen-clip frame reader
        print(f"rendered -> {mp4}")


if __name__ == "__main__":
    main()
