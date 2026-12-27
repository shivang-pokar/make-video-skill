// File a finished video in its episode folder (the one whose episode.json has this slug), as the next version, never overwriting.
//   node scripts/yt-publish.mjs <slug> <file.mp4> voice|silent      voice -> 05-export, silent -> 04-edit
import fs from "node:fs"; import path from "node:path";
const [slug, file, kind] = process.argv.slice(2), base = path.join(import.meta.dirname, "../Videos/Series"), dirs = (d) => (fs.existsSync(d) ? fs.readdirSync(d) : []).map((x) => path.join(d, x));
const ep = dirs(base).flatMap((s) => dirs(path.join(s, "episodes"))).find((e) => { const j = path.join(e, "episode.json"); return fs.existsSync(j) && JSON.parse(fs.readFileSync(j)).slug === slug; });
if (!ep) { console.log(`finished: ${path.resolve(file)}\nno episode folder has slug "${slug}", so it was not filed`); process.exit(); }
const [, num, name] = path.basename(ep).match(/^(EP\d+)-(.*)$/), dir = path.join(ep, kind === "silent" ? "04-edit" : "05-export"), stem = `${num}_${name}${kind === "silent" ? "_silent" : ""}_v`; fs.mkdirSync(dir, { recursive: true });
const v = Math.max(0, ...fs.readdirSync(dir).filter((f) => f.startsWith(stem)).map((f) => parseInt(f.slice(stem.length)) || 0)) + 1, dst = path.join(dir, `${stem}${v}.mp4`); fs.copyFileSync(file, dst, fs.constants.COPYFILE_EXCL);
for (const f of ["script.json", "script.md"]) if (fs.existsSync(`yt/${slug}/${f}`)) fs.copyFileSync(`yt/${slug}/${f}`, path.join(ep, "02-script", f)); console.log("finished ->", dst);
