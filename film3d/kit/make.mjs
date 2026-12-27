// The whole 3D film in one command, run from the repo root:
//   node film3d/kit/make.mjs <slug>              renders, joins (with the voice if the timeline has one) and files it in the episode folder
//   node film3d/kit/make.mjs <slug> check        contact sheets instead: out/yt/<slug>-check/sheet-N.png (the end of every scene, 12 per sheet, in order)
// A stopped render continues where it was; changed scenes, timeline or kit start it again.
import { execFileSync, spawnSync } from "node:child_process"; import { createHash } from "node:crypto"; import fs from "node:fs"; import path from "node:path";
const root = path.resolve(import.meta.dirname, "../.."), kit = import.meta.dirname, [slug, mode] = process.argv.slice(2); process.chdir(root);
const tl = `public/yt/${slug}/video.json`, film = `film3d/films/${slug}`; for (const f of [tl, `${film}/scenes.js`]) if (!fs.existsSync(f)) { console.error("missing " + f); process.exit(1); }
const run = (...a) => { const r = spawnSync("node", a, { stdio: "inherit" }); if (r.status) { console.error("stopped: " + a.join(" ")); process.exit(1); } }, data = JSON.parse(fs.readFileSync(tl));
if (mode === "check") { const d = `out/yt/${slug}-check`; fs.rmSync(d, { recursive: true, force: true }); run(`${kit}/render.mjs`, slug, d, "still", "scenes", "0", "999");
  const f = fs.readdirSync(d).filter((x) => x.endsWith(".png")).sort((a, b) => parseFloat(a) - parseFloat(b)); f.forEach((x, i) => fs.renameSync(`${d}/${x}`, `${d}/s${String(i).padStart(3, "0")}_${x}`)); fs.writeFileSync(`${d}/list.txt`, f.map((x, i) => `file 's${String(i).padStart(3, "0")}_${x}'\nduration 1`).join("\n"));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-i", `${d}/list.txt`, "-vf", "fps=1,scale=640:-1,tile=3x4", `${d}/sheet-%d.png`]); console.log(f.length, "scenes ->", fs.readdirSync(d).filter((x) => x.startsWith("sheet")).map((x) => `${root}/${d}/${x}`).join("\n")); process.exit(); }
const h = createHash("sha1"), walk = (d) => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach((e) => e.isDirectory() ? walk(`${d}/${e.name}`) : h.update(e.name).update(fs.readFileSync(`${d}/${e.name}`))); walk(kit); walk(film); h.update(fs.readFileSync(tl)); if (data.audio) h.update(fs.readFileSync(`public/yt/${slug}/voice.wav`));
const key = h.digest("hex").slice(0, 10), tmp = `out/yt/.${slug}-3d`, n = Math.max(1, Math.ceil(data.frames / 2700)), parts = []; if (fs.existsSync(tmp)) for (const f of fs.readdirSync(tmp)) if (!f.startsWith(key)) fs.rmSync(`${tmp}/${f}`);
for (let i = 1; i <= n; i++) { const f = `${key}-p${i}.mp4`; parts.push(`${tmp}/${f}`); if (fs.existsSync(`${tmp}/${f}.ok`)) { console.log(`part ${i}/${n}: done already`); continue; } console.log(`part ${i}/${n}`); run(`${kit}/render.mjs`, slug, tmp, "film", f, `${i}/${n}`); fs.writeFileSync(`${tmp}/${f}.ok`, ""); }
if (data.audio) { run(`${kit}/render.mjs`, slug, tmp, "sound", `${key}-voice.m4a`); parts.unshift(`${tmp}/${key}-voice.m4a`); }
const out = `out/yt/${slug}${data.audio ? "" : "_silent"}.mp4`; run(`${kit}/join.mjs`, out, ...parts); fs.rmSync(tmp, { recursive: true });
run("scripts/yt-publish.mjs", slug, out, data.audio ? "voice" : "silent");
