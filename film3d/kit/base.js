// The 3D tile kit: timing from the approved script, drawing on the 160 x 160 tile board (colour + height). Any film: ?slug=<slug>.
export const SLUG = new URLSearchParams(location.search).get("slug"); if (!SLUG) throw new Error("no ?slug=");
export const S = 160, N = S * S;
export const c01 = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, io = (t) => { t = c01(t); return t * t * t * (t * (6 * t - 15) + 10); }, out4 = (t) => 1 - (1 - c01(t)) ** 4, R = (t, a, d) => c01((t - a) / d), rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, back = (t) => { t = c01(t) - 1; return 1 + 2.4 * t * t * t + 1.4 * t * t; };
export const C = { base: "#3f63c8", deep: "#22367c", sky: "#9cc0ff", white: "#f7f8fc", ink: "#17181d", or: "#f59a23", peach: "#fdb384", red: "#e5503f", gr: "#35b27a", wood: "#b0755a", kraft: "#cc935e", grey: "#8d97ad" };
export const SANS = '"Bricolage Grotesque"', MONO = '"JetBrains Mono"';
const json = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error("missing " + u); return r.json(); };
/** a file from film3d/films/<slug>/data/ as bytes, for films that show real data */
export const raw = async (n) => { const r = await fetch(`/film3d/films/${SLUG}/data/${n}`); if (!r.ok) throw new Error("missing data/" + n); return new Uint8Array(await r.arrayBuffer()); };
export const data = await json(`/public/yt/${SLUG}/video.json`);
export const lines = data.lines, words = data.words, norm = (s) => s.toLowerCase().replace(/[^\w.-]/g, "").replace(/\.$/, "");
export const L = (i) => lines[i].start, E = (i) => lines[i].end;
/** second when a word is said: c(4, "network"), c(26, "weight#1") = second time in the line */
export const c = (line, w) => { const [k, n] = w.split("#"), m = words.filter((x) => x.line === line && norm(x.text) === k); if (!m[+(n ?? 0)]) throw new Error(`cue "${w}" is not in line ${line}: ${lines[line].caption}`); return m[+(n ?? 0)].start; };

const mk = () => { const e = document.createElement("canvas"); e.width = e.height = S; return e.getContext("2d", { willReadFrequently: true }); };
export const A = { col: mk(), hgt: mk() }, B = { col: mk(), hgt: mk() }; let cur = A; export const target = (b) => { cur = b; for (const g of [b.col, b.hgt]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; } P.bg(C.base); };
const gray = (h) => { const v = Math.round(c01(h) * 255); return `rgb(${v},${v},${v})`; }, both = (col, h, fn) => { cur.col.fillStyle = cur.col.strokeStyle = col; fn(cur.col); cur.hgt.fillStyle = cur.hgt.strokeStyle = gray(h); fn(cur.hgt); };
const arc = (cx, cy, rx, ry, a, b) => Array.from({ length: 25 }, (_, i) => { const t = ((a + ((b - a) * i) / 24) * Math.PI) / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; }), S7 = [[.24, .24], [.5, .22], [.76, .21], [.62, .5], [.45, .84]];
export const INK = { 0: [arc(.5, .5, .22, .32, -80, 280)], 1: [[[.38, .32], [.53, .18], [.52, .84]]], 2: [[...arc(.5, .36, .21, .18, -170, 30), [.28, .82], [.77, .8]]], 3: [[...arc(.47, .34, .2, .16, -150, 90), ...arc(.47, .67, .23, .17, -90, 150)]], 4: [[[.58, .18], [.25, .6], [.77, .6]], [[.62, .38], [.6, .86]]], 5: [[[.72, .19], [.37, .19], [.34, .47], ...arc(.48, .64, .23, .2, -110, 150)]], 6: [[[.62, .17], [.42, .38], ...arc(.5, .65, .2, .19, 190, -170)]], 7: [S7], 8: [[...arc(.5, .34, .16, .15, 90, 450), ...arc(.5, .67, .21, .18, -90, 270)]], 9: [[...arc(.49, .36, .19, .17, 0, -360), [.67, .5], [.6, .85]]], "7bar": [S7, [[.42, .53], [.74, .51]]], "7tilt": [[[.4, .27], [.56, .18], [.54, .5], [.5, .85]]], "7wide": [[[.14, .34], [.86, .22], [.36, .86]]], "7top": [[[.24, .24], [.5, .22], [.76, .21]]], "7leg": [[[.76, .21], [.62, .5], [.45, .84]]], bar: [[[.42, .53], [.74, .51]]] };
function trail(g, pts, p) { let T = 0; const d = pts.slice(1).map((b, i) => { const l = Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]); T += l; return l; }); let left = T * c01(p); g.beginPath(); g.moveTo(...pts[0]); for (let i = 0; i < d.length && left > 0; i++) { const k = d[i] ? Math.min(1, left / d[i]) : 1; g.lineTo(mix(pts[i][0], pts[i + 1][0], k), mix(pts[i][1], pts[i + 1][1], k)); left -= d[i]; } g.stroke(); }
export const P = {
  bg: (col, h = 0) => both(col, h, (g) => g.fillRect(0, 0, S, S)),
  rect: (x, y, w, h, col, ht = 0, r = 0) => { if (w > 0 && h > 0) both(col, ht, (g) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }); },
  circ: (x, y, r, col, ht = 0) => { if (r > 0) both(col, ht, (g) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); },
  ring: (x, y, r, w, col, ht = 0) => { if (r > 0) both(col, ht, (g) => { g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }); },
  line: (pts, w, col, ht = 0, p = 1) => { if (p > 0) both(col, ht, (g) => { g.lineWidth = w; g.lineCap = g.lineJoin = "round"; trail(g, pts, p); }); },
  arrow: (x0, y0, x1, y1, w, col, ht, p = 1) => { if (p <= 0) return; const a = Math.atan2(y1 - y0, x1 - x0), x = mix(x0, x1, p), y = mix(y0, y1, p), k = w * 2.2; P.line([[x0, y0], [x, y]], w, col, ht); P.line([[x - k * Math.cos(a - .7), y - k * Math.sin(a - .7)], [x, y], [x - k * Math.cos(a + .7), y - k * Math.sin(a + .7)]], w, col, ht); },
  text: (s, x, y, size, col, ht = 0, o = {}) => both(col, ht, (g) => { g.font = `${o.w ?? 800} ${size}px ${o.f ?? SANS}`; g.textAlign = o.a ?? "center"; g.textBaseline = "middle"; g.fillText(s, x, y + size * .06); }),
  dig: (d, x, y, size, col, ht = 0, p = 1, w = .1) => { const s = INK[d]; if (p > 0) s.forEach((k, i) => P.line(k.map(([u, v]) => [x + (u - .5) * size, y + (v - .5) * size]), size * w, col, ht, c01(p * s.length - i))); },
  a: (a, fn) => { if (a <= 0) return; const o = [cur.col.globalAlpha, cur.hgt.globalAlpha]; cur.col.globalAlpha *= c01(a); cur.hgt.globalAlpha *= c01(a); fn(); cur.col.globalAlpha = o[0]; cur.hgt.globalAlpha = o[1]; },
  x: (x, y, r, w, ht = .4, p = 1) => { P.line([[x - r, y - r], [x + r, y + r]], w, C.red, ht, p * 2); P.line([[x + r, y - r], [x - r, y + r]], w, C.red, ht, p * 2 - 1); },
};
const T0 = { col: mk(), hgt: mk() };
/** paint every tile from a function: f(i, x, y) -> [r, g, b, height 0..1, alpha 0..1] */
export function paint(f, a = 1) { const u = T0.col.createImageData(S, S), v = T0.hgt.createImageData(S, S); for (let i = 0; i < N; i++) { const q = f(i, i % S, (i / S) | 0); if (!q) continue; const j = i * 4, h = c01(q[3]) * 255; u.data[j] = q[0]; u.data[j + 1] = q[1]; u.data[j + 2] = q[2]; u.data[j + 3] = v.data[j + 3] = 255 * (q[4] ?? 1); v.data[j] = v.data[j + 1] = v.data[j + 2] = h; } T0.col.putImageData(u, 0, 0); T0.hgt.putImageData(v, 0, 0); P.a(a, () => { cur.col.drawImage(T0.col.canvas, 0, 0); cur.hgt.drawImage(T0.hgt.canvas, 0, 0); }); }
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), NEG = hex("#8fb6ff"), POS = hex("#ff9d2e"), MID = hex("#1d2f70"), HOT = hex("#f7f8fc");
export const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], rgb = hex;
/** colour of one weight: blue below zero, orange above, dark near zero */
export const wc = (w) => lerp3(MID, w < 0 ? NEG : POS, Math.min(1, Math.abs(w) * 1.5) ** .8);
export const curve = (f, x0, x1, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const x = mix(x0, x1, i / n); return [x, f(x)]; });
