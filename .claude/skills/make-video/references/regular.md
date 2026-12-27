# Regular notebook look (`YtExplainer`)

Light notebook paper, big serif title, one card or drawing, caption strip, desk avatar bottom right.
Field-by-field details (boards, popout, screen, claude, step, pose, face) are in `fields.md`.

**Two ways to fill the middle**
1. **Drawn stage**: best for concepts and comparisons. One continuous SVG scene in `src/yt/stages/<Name>.tsx`, registered by slug in `STAGES` in `src/yt/stages/index.tsx`. Models: `OpenWeights.tsx`, `BmadGsd.tsx` (from published episodes, code only); kit: `src/yt/draw.tsx`. Every move uses `cue(line, "word")`. Draw in x 116-1450, y 230-890. Don't add the slug to `AVATAR_ON` or `FULL_SCREEN`: the avatar stays on. Optional sounds: `yt/<slug>/sfx.json` (used with audio only).
2. **Cards**: best for tutorials. Per-line fields go in `yt/<slug>/extras.json` (never edit script.json, it is rebuilt), then run `yt-build.py` again:
```json
{ "title": "DNS kya hai", "step_label": "STEP", "lines": { "0": { "popout": { "apps": ["claude"], "headline": "..." } }, "7": { "step": "Setup", "screen": { "src": "clip.mp4" } } } }
```

**Showing things**
- Using an app: a real recording of that app (`node scripts/yt-record.mjs <url> public/yt/<slug>/<clip>.mov 14`, converted to 1080p H.264 mp4). Logins, keys and private tabs never on camera. If a recording needs the owner's login, ask for that clip together with the script at STOP 1.
- Claude app: always the animated one (`claude` field), never recorded. Code and files: always in VS Code, with placeholder keys.
- Mentioning apps: `popout` with real icons from `public/apps/`.
- Boards only for numbers and ideas, never as a list of steps. The `compare` board marks left red ✕ and right green ✓: use it only for bad against good.
- Tutorials show the step tracker (`step`, `steps_done`). Blue theme, yellow brush highlight. A new picture every 2-5 lines.

**Check**: `sh scripts/yt-preview.sh <slug> out/yt/<slug>-check` makes a half-size preview and contact sheets, one frame every 2 seconds.
If a render was stopped and you then changed anything, delete `out/yt/.<slug>-chunks` first: finished chunks are reused as they are.
