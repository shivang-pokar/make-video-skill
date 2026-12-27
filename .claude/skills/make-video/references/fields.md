# Per-line fields for the regular look

Put these in `yt/<slug>/extras.json` under the line number (from 0). `yt/dns-demo/extras.json` is a working example.

- `pose` (optional): `type · present · point · ok · thumbs · count · wave · shrug`. `"count@teen"` = at the caption word
  starting with "teen"; `"ok@3"` = at the 4th word; a list = several in one line. Left out → automatic: wave on line 1,
  `present` on the first board, `point` on later boards, `thumbs` on the last line, hands on the keyboard (`type`) otherwise.
  Gestures are all on the viewer's right (towards the board).
- `face` (optional, same `@word` syntax): `surprised · happy · thinking` (also any mouth/eye set in `public/kit/`).
  The last line gets `happy` automatically. Blinks and lip-sync are automatic.
- `pause` (optional): seconds of silence after the line (default 0.32).
- `board` (optional): a new board scene starting at this line. Stays until the next board.
- `screen` (optional): `{"src": "clip.mov", "from": 0, "speed": 1}` switches to a screen recording from this line
  (file in `public/yt/<slug>/`): the clip big, the talking avatar cam bottom-right, captions bottom-left. It stays
  until a line with `"screen": false` (back to the studio) or another `screen`. If the narration outlasts the clip,
  its last frame is held. Record clips with `node scripts/yt-record.mjs <url> public/yt/<slug>/<clip>.mov 14`
  (fresh Chrome profile) or OBS "Screen Only" / QuickTime. Logins, keys and personal tabs never on camera.
- `claude` (optional): the **animated Claude app** (Code tab, drawn in code: `src/yt/claudeapp.tsx`) in the screen
  frame with the avatar cam. Use it for every "Claude Code ko bolo ..." step instead of recording the real app
  (Claude can't drive its own app, and a recording would show the owner's sessions and usage).
  `{"prompt": "...", "reply": ["..."], "tools": [["Write", "path", lines]], "done": "...", "title": "...",
  "folder": "my-yt-channel", "at": "word", "new": false}`. The prompt types, sends, "Thinking…", the reply streams,
  file writes appear. Consecutive `claude` lines are one session (earlier turns scroll up) unless `"new": true`.
  A turn needs ~4–5 s: leave `at` out (starts with the line) and keep the scene on for the next line if it's short.
  First-time setup is animated too: `{"setup": true, "at": "code"}` (Chat → Code tab), then on the next line
  `{"pick": true, "at": "folder"}` (Select folder → pick → Open). Never screen-record the real Claude app.
- `step` (tutorials): `"step": "Avatar"` on the line where a step starts; `"steps_done": true` on the line after
  the last step. Shows a roadmap card at each step (all steps, done ones ticked, current glowing), a "Step 3/8"
  badge top-right, and the full step list beside screen recordings (`src/yt/steps.tsx`). Short titles (1–2 words).
- `popout` (optional): avatar in the centre with real app icons around him, for MENTIONING apps:
  `{"apps": ["claude", "chatgpt", ...], "focus": ["claude@claude"], "headline": "...", "highlight": "..."}`.
  Same apps on consecutive lines = one scene, only the focus moves; `"popout": false` returns to the studio.
  Icons: `public/apps/<name>.png`, see the README there.

## Board types
| type | fields | notes |
|---|---|---|
| `title` | `kicker`, `title`, `subtitle` | opening / chapter cards |
| `checklist` | `title`, `label` (default "GALTI"), `items: [{title, fix, at, fixAt}]` | `at` / `fixAt` = script line numbers (0-based) when the item appears / gets its green fix |
| `list` | `title`, `items: ["…", …]` or `[{text, at}]` | without `at`: one item per line from the board's line |
| `stat` | `title`, `value` ("50,000", "₹99", "3x"), `subtitle`, `note` | number counts up; `note` = red catch badge |
| `compare` | `title`, `left: {label, points}`, `right: {label, points}` | left = bad (red ✕), right = good (green ✓) |
| `code` | `title`, `code` | types itself out |
| `image` | `title`, `src` (file in `public/yt/<slug>/`), `caption` | screenshots, charts |
| `subscribe` | `title`, `handle` | end card |
