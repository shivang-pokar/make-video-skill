// Record a clean screen clip of a web page: fresh Chrome profile (no personal data), app window, macOS screencapture.
// node scripts/yt-record.mjs <url> public/yt/<slug>/<clip>.mov [seconds=14]
// Records a 1280x720 (2560x1440 on Retina) clip: fresh Chrome profile (no personal data, no extensions),
// declines cookie banners, closes site pop-ups, scrolls down and back, rings the "Download for macOS" button.
// Needs macOS Screen Recording permission for the app running it (the owner grants it, never Claude).
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [url, outArg, secs = "14"] = process.argv.slice(2);
const out = resolve(outArg); // screencapture only saves to absolute paths
const PORT = 9333;
const W = 1280, H = 720, X = 0, Y = 40, TITLE = 28; // window is TITLE px taller; the capture skips the title bar
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(process.env.SCRATCH ?? tmpdir(), "chrome-rec-"));

const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-extensions",
  `--app=${url}`, `--window-position=${X},${Y}`, `--window-size=${W},${H + TITLE}`, `--remote-debugging-port=${PORT}`,
], { stdio: "ignore" });

let ws;
for (let i = 0; i < 60 && !ws; i++) {
  await wait(500);
  try {
    const pages = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
    const page = pages.find((p) => p.type === "page");
    if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
  } catch {}
}
if (!ws) { chrome.kill(); throw new Error("Chrome did not start"); }
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const send = (method, params = {}) => new Promise((res) => {
  const my = ++id;
  const on = (e) => { const m = JSON.parse(e.data); if (m.id === my) { ws.removeEventListener("message", on); res(m.result); } };
  ws.addEventListener("message", on);
  ws.send(JSON.stringify({ id: my, method, params }));
});
const js = (expression) => send("Runtime.evaluate", { expression, returnByValue: true }).then((r) => r?.result?.value);

for (let i = 0; i < 40; i++) { if ((await js("document.readyState")) === "complete") break; await wait(250); }
await wait(2500); // fonts, images, animations
// cookie banner: take the privacy-preserving choice if one is shown
await js(`(() => { const b=[...document.querySelectorAll('button')].find(x=>/reject|decline|necessary only|only necessary/i.test(x.textContent)); if(b){b.click(); return 'declined';} return 'none'; })()`);
await wait(800);
// close site pop-ups (news cards, chat bubbles) so only the page itself is on camera
await js(`(() => { let n=0; for (const b of document.querySelectorAll('button[aria-label]')) { if (/close|dismiss/i.test(b.getAttribute('aria-label'))) { b.click(); n++; } } return n; })()`);
await wait(600);

// passive mode (URL ending in #rec): the page animates itself (our code / terminal / player pages); just record
const passive = url.endsWith("#rec");
const rec = spawn("screencapture", ["-v", "-V", secs, "-x", `-R${X},${Y + TITLE},${W},${H}`, out], { stdio: "inherit" });
if (passive) {
  await js("window.__start && window.__start()");
  await new Promise((r) => rec.on("exit", r));
  await send("Browser.close").catch(() => {});
  chrome.kill();
  console.log("saved", out);
  process.exit(0);
}
await wait(2500);
const scroll = async (dy, steps) => { for (let i = 0; i < steps; i++) { await js(`window.scrollBy(0, ${dy})`); await wait(45); } };
await scroll(14, 45);  // slowly down
await wait(1500);
await scroll(-30, 30); // back up
await wait(600);
// bring the macOS download button into view and ring it, like a highlight in an edit
console.log("button:", await js(`(() => { const a=[...document.querySelectorAll('a,button')].find(x=>/download for mac|macos/i.test(x.textContent)); if(!a) return 'not found'; a.scrollIntoView({behavior:'smooth', block:'center'}); a.style.outline='4px solid #f0a07e'; a.style.outlineOffset='6px'; a.style.borderRadius='12px'; return a.textContent.trim().slice(0,40); })()`));
await new Promise((r) => rec.on("exit", r));
await send("Browser.close").catch(() => {});
chrome.kill();
console.log("saved", out);
