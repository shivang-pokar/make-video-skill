// Exact word times for a voiced yt-make video. Free, offline (macOS only).
//   node scripts/yt-align.mjs <slug>     then run  python3 scripts/yt-make.py <slug>  again (no new voice cost)
// How: every word is spoken by the macOS Hindi voice (`say -v Lekha`, a ruler only, never heard in the video), the words are
// joined into a reference whose word borders are known, and the reference is matched to the Sarvam take by sound (MFCC + DTW).
// Out: yt/<slug>/chapters/<take>.align.json = [[start, end], ...] in seconds, one per word of the chapter.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
const run = promisify(execFile), slug = process.argv[2], SR = 16000, HOP = 160, WIN = 400, NF = 512, NM = 26, NC = 13;
const dir = `yt/${slug}/chapters`, tmp = path.join(os.tmpdir(), "yt-align"); fs.mkdirSync(tmp, { recursive: true });
const lines = JSON.parse(fs.readFileSync(`yt/${slug}/script.json`, "utf8")).lines;
const hintFile = `yt/${slug}/align-hints.json`, hints = fs.existsSync(hintFile) ? JSON.parse(fs.readFileSync(hintFile, "utf8")) : []; // optional [[chapter, word index, second of the pause after it], ...]
const groups = []; lines.forEach((l, i) => { if (l.chapter || !groups.length) groups.push([]); groups.at(-1).push(...l.voice.trim().split(/\s+/)); });
const pcm = async (f) => { const { stdout } = await run("ffmpeg", ["-v", "error", "-i", f, "-ac", "1", "-ar", String(SR), "-f", "s16le", "-"], { encoding: "buffer", maxBuffer: 1 << 28 }); return new Int16Array(stdout.buffer, stdout.byteOffset, stdout.length >> 1); };
const mel = (f) => 2595 * Math.log10(1 + f / 700), imel = (m) => 700 * (10 ** (m / 2595) - 1);
const edges = Array.from({ length: NM + 2 }, (_, i) => (imel(mel(100) + ((mel(7000) - mel(100)) * i) / (NM + 1)) * NF) / SR);
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = (-2 * Math.PI) / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + len / 2, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } } }
function feats(s, HOP = 160) { // MFCC (mean/variance normalised over speech) + a loudness term that keeps pauses on pauses
  const N = Math.max(1, Math.floor((s.length - WIN) / HOP)), out = [], en = [];
  for (let t = 0; t < N; t++) { const re = new Float64Array(NF), im = new Float64Array(NF); let e = 0;
    for (let i = 0; i < WIN; i++) { const x = (s[(t * HOP | 0) + i] - 0.97 * (s[(t * HOP | 0) + i - 1] || 0)) / 32768; e += (s[(t * HOP | 0) + i] / 32768) ** 2; re[i] = x * (0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (WIN - 1))); }
    fft(re, im); const lm = [];
    for (let m = 0; m < NM; m++) { let v = 1e-9; for (let k = Math.ceil(edges[m]); k < edges[m + 2]; k++) v += (re[k] ** 2 + im[k] ** 2) * (k < edges[m + 1] ? (k - edges[m]) / (edges[m + 1] - edges[m]) : (edges[m + 2] - k) / (edges[m + 2] - edges[m + 1])); lm.push(Math.log(v)); }
    out.push(Array.from({ length: NC - 1 }, (_, c) => lm.reduce((a, v, m) => a + v * Math.cos((Math.PI * (c + 1) * (m + 0.5)) / NM), 0))); en.push(10 * Math.log10(e / WIN + 1e-9)); }
  const top = [...en].sort((a, b) => a - b)[Math.floor(N * 0.95)], sp = en.map((e) => e > top - 32);
  for (let c = 0; c < NC - 1; c++) { let m = 0, v = 0, n = 0; out.forEach((o, t) => { if (sp[t]) { m += o[c]; n++; } }); m /= n; out.forEach((o, t) => { if (sp[t]) v += (o[c] - m) ** 2; }); v = Math.sqrt(v / n) || 1; out.forEach((o) => { o[c] = (o[c] - m) / v; }); }
  return { f: out, sp }; }
const said = (w) => w.replace(/[।,.:?!;"']/g, "").replace(/^(WQ|WK|WV|KV|RNN|GPU|GPT|MLP|HTTP|BLEU)$/, (x) => (x === "BLEU" ? "blue" : x.split("").join(" "))) || w;
async function word(w) { const f = path.join(tmp, createHash("sha1").update(said(w)).digest("hex").slice(0, 16) + ".aiff"); if (!fs.existsSync(f)) await run("say", ["-v", "Lekha", "-o", f, said(w)]);
  const s = await pcm(f); let a = 0, b = s.length, pk = 0; for (const x of s) pk = Math.max(pk, Math.abs(x)); while (a < b && Math.abs(s[a]) < pk * 0.02) a++; while (b > a && Math.abs(s[b - 1]) < pk * 0.02) b--; return s.slice(a, b); }
const all = [...new Set(groups.flat())], bank = {}; let q = 0;
await Promise.all(Array.from({ length: 6 }, async () => { while (q < all.length) { const w = all[q++]; bank[w] = await word(w); } }));
for (const [gi, words] of groups.entries()) {
  const file = fs.readdirSync(dir).find((f) => f.startsWith(String(gi).padStart(2, "0") + "-") && f.endsWith(".wav")), take = feats(await pcm(`${dir}/${file}`));
  const parts = [], span = []; let at = 0; const push = (s) => { parts.push(s); at += s.length; };
  push(new Int16Array(SR * 0.15)); for (const w of words) { const a = at; push(bank[w]); span.push([a / HOP, at / HOP]); if (/[।,.:?!;]$/.test(w)) push(new Int16Array(SR * (/[।.?!]$/.test(w) ? 0.3 : 0.15))); } push(new Int16Array(SR * 0.15));
  const ref = new Int16Array(at); let o = 0; for (const p of parts) { ref.set(p, o); o += p.length; }
  const count = (x) => x.sp.filter(Boolean).length, HR = Math.min(320, Math.max(100, (HOP * count(feats(ref))) / count(take))); // same speaking speed on both sides
  const long = new Uint8Array(take.sp.length); for (let k = 0; k < long.length; k++) if (!take.sp[k]) { let j = k; while (j < long.length && !take.sp[j]) j++; if (j - k >= 16) long.fill(1, k, j); k = j; } // real pauses belong between clauses, not inside words
  const R = feats(ref, HR), n = R.f.length, m = take.f.length, INF = 1e12, back = new Uint8Array(n * m), runs = [], pins = new Map(), pinned = new Set(); let prev, prev2, dPrev, T, best = null, trial = null; const tried = new Set(), log = [];
  for (let k = 0; k < m; k++) if (!take.sp[k]) { let j = k; while (j < m && !take.sp[j]) j++; if (j - k >= 9) runs.push([k, j]); k = j; }
  const on = (i, r) => r[0] < T[i + 1][0] + 6 && r[1] > T[i][1] - 6, ends = words.map((w, i) => (/[।,.:?!]$/.test(w) && i + 1 < words.length ? i : -1)).filter((i) => i >= 0);
  for (const [g, w, sec] of hints) if (g === gi) { const q = runs.find((q) => q[0] * 0.01 <= sec && q[1] * 0.01 >= sec); if (!q) throw new Error(`hint ${g},${w}: no pause at ${sec}s`); pins.set(Math.round((((span[w][1] + span[w + 1][0]) / 2) * HOP) / HR), q); pinned.add(w); }
  for (let pass = 0; pass < 40; pass++) { // each pass anchors long pauses that ended up inside a phrase to the clause end beside them
  prev = new Float64Array(m).fill(INF); prev2 = prev; dPrev = new Float64Array(m);
  for (let i = 0; i < n; i++) { const cur = new Float64Array(m).fill(INF), dCur = new Float64Array(m).fill(INF), r = R.f[i], rs = R.sp[i], c0 = Math.max(0, Math.floor((i / n - 0.16) * m) - 150), c1 = Math.min(m, Math.ceil((i / n + 0.16) * m) + 150);
    for (let j = c0; j < c1; j++) { const pin = pins.get(i); if (pin && (j < pin[0] || j >= pin[1])) continue; const t = take.f[j], ts = take.sp[j]; let d; if (!rs && !ts) d = 0.3; else if (rs !== ts) d = long[j] ? 16 : 6; else { d = 0; for (let c = 0; c < NC - 1; c++) d += (r[c] - t[c]) ** 2; d = Math.sqrt(d); } dCur[j] = d;
      let b = i && j ? prev[j - 1] + d : i || j ? INF : d, k = 0;
      if (i && !rs && !pins.has(i) && prev[j] + 1.2 < b) { b = prev[j] + 1.2; k = 1; }                                    // skip a pause the speaker did not make
      if (j && cur[j - 1] + d + (rs || ts ? 1.6 : 0) < b) { b = cur[j - 1] + d + (rs || ts ? 1.6 : 0); k = 2; } // speaker is slower
      if (i > 1 && j && prev2[j - 1] + dPrev[j] + d + 0.8 < b) { b = prev2[j - 1] + dPrev[j] + d + 0.8; k = 3; }  // speaker is faster, at most 2x: no word can vanish
      cur[j] = b; back[i * m + j] = k; }
    prev2 = prev; prev = cur; dPrev = dCur; }
  const lo = new Int32Array(n).fill(m), hi = new Int32Array(n); for (let i = n - 1, j = m - 1; i >= 0 && j >= 0; ) { lo[i] = Math.min(lo[i], j); hi[i] = Math.max(hi[i], j); const k = back[i * m + j]; if (k === 3) { i--; lo[i] = Math.min(lo[i], j); hi[i] = Math.max(hi[i], j); } if (k !== 2) i--; if (k !== 1) j--; }
  T = span.map((x) => x.map((y) => (y * HOP) / HR)).map(([a, b]) => { let s = lo[Math.min(n - 1, Math.round(a))], e = hi[Math.min(n - 1, Math.round(b) - 1)]; while (s < e && !take.sp[s]) s++; while (e > s && !take.sp[e]) e--; return [s, e + 1]; });
  for (let i = 1; i < T.length; i++) { if (T[i][0] < T[i - 1][1]) { const x = Math.round((T[i][0] + T[i - 1][1]) / 2); T[i - 1][1] = Math.max(T[i - 1][0] + 1, x); T[i][0] = T[i - 1][1]; } if (T[i][1] <= T[i][0]) T[i][1] = T[i][0] + 1; }
  const cost = prev[m - 1];
  if (trial) { const ok = cost < best.cost + 100; log.push(`${words[trial.c]}${ok ? "+" : "-"}${Math.round(cost - best.cost)}`); if (ok) best = { cost, T }; else { pins.delete(trial.at); pinned.delete(trial.c); T = best.T; } trial = null; } else best = { cost, T };
  for (const r of runs) { if (r[1] - r[0] < 16 || r[0] < 20 || r[1] > m - 20 || ends.some((i) => on(i, r))) continue;
    const at = T.findIndex((w) => w[1] > (r[0] + r[1]) / 2), c = ends.filter((i) => !pinned.has(i) && Math.abs(i + 1 - at) <= 3 && !runs.some((q) => q[1] - q[0] >= 14 && on(i, q))).sort((a, b) => Math.abs(a + 1 - at) - Math.abs(b + 1 - at))[0];
    if (c === undefined || tried.has(c + ":" + r[0])) continue;
    tried.add(c + ":" + r[0]); pinned.add(c); trial = { c, at: Math.round((((span[c][1] + span[c + 1][0]) / 2) * HOP) / HR) }; pins.set(trial.at, r); break; } // one anchor at a time, kept only if the sound match stays as good
  if (!trial) break; }
  for (let i = 0; i + 1 < T.length; i++) if (/[।,.:?!]$/.test(words[i])) { const q = runs.find((q) => q[1] - q[0] >= 14 && q[0] > T[i][0] + 10 && q[1] < T[i][1]); if (q && T[i][1] - q[1] < 0.25 * (T[i][1] - T[i][0])) { T[i][1] = q[0]; T[i + 1][0] = q[1]; } } // a pause near the end of a clause's last word = its real end
  fs.writeFileSync(`${dir}/${file.replace(".wav", ".align.json")}`, JSON.stringify(T.map(([a, b]) => [(a * HOP) / SR, (b * HOP) / SR])));
  // self-check: a full stop in the text should land on a real pause in the audio
  let ok = 0, tot = 0; const bad = []; words.forEach((w, i) => { if (/[।.?!]$/.test(w) && i + 1 < T.length) { tot++; let sil = 0; for (let k = T[i][1] - 6; k < T[i + 1][0] + 6; k++) if (!take.sp[k]) sil++; if (sil >= 8) ok++; else bad.push(w + "|" + words[i + 1]); } });
  console.log(`${file} ${words.length} words, cost/frame ${(best.cost / (n + m)).toFixed(2)}, full stops on a pause ${ok}/${tot} anchors ${log.join(" ")} ${bad.join("  ")}`);
}
