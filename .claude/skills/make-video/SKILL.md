---
name: make-video
description: Make a whole Techonomics YouTube video from just a topic, in the 3D tile-film look or the regular notebook look - research, Hinglish script, scenes, optional Sarvam voice, render, thumbnail, title and description, filed in the episode folder. Use when the user types /make-video, gives a topic and wants a video, says "make a 3D video on X", "regular video on X", "new episode on X", or wants to add voice to a silent video made this way. Not for Instagram reels or for clipping existing videos.
---

# Topic in, finished video out

`/make-video <topic> [3d | regular]`. The owner stops you exactly **twice**: (1) approve the script, (2) silent or with audio.
Everything else you decide and do yourself. Never upload or post.

Run every command from the repo root. Episodes live in `Videos/Series/`.

## 0. Pick the look
If the owner named one, use it. If not, pick one, say which and why in a line, and carry on; they can change it at the script stop.
- **3d**: ideas and "how does it really work inside" topics (AI, networks, algorithms). Read `references/3d.md`.
- **regular**: tool tutorials, comparisons, anything showing real apps or steps. Read `references/regular.md`.

## 1. Set up and research
1. Choose a new kebab-case slug (`yt/<slug>` must not exist). `Videos/_scripts/new-episode.sh 01-Explainers <short-name> <slug>`; set `title` and `format` in its `episode.json`.
2. Research from primary sources. Save claims with URL and check date in the episode's `01-research/sources.md`.
   Prices, plans, limits and "free" claims: official page only, or leave them out. In tool/method explainers show no prices at all.

## 2. Script, then STOP 1
Read `references/script.md`, write `yt/<slug>/script.md` and `yt/<slug>/captions.txt`, then run
`python3 scripts/yt-build.py <slug>` (free; checks both files match, prints length and voice cost).
Show the owner: the one-sentence message, the look, the length, and the full script (Roman captions, by chapter).
Ask them to approve or change it. Build no scenes before a clear yes. After changes, show the changed lines and ask again.

## 3. STOP 2: silent or with audio?
Straight after the script is approved, ask one question with AskUserQuestion, giving the real cost `yt-build.py` printed:
- **With audio**: Sarvam voice, lip-sync, subtitles file.
- **Silent**: same film with captions, no voice cost; voice can be added later.
"With audio" is the permission to spend that amount on this script. If the script grows or a retake is needed beyond it, ask again.

## 4. Build the pictures
Always build on the free silent timeline first, even for "with audio": cues are tied to words, so they move with the real voice by themselves.
Follow the look's reference file. Then check every contact sheet by eye and fix until all are true:
- the avatar is visible in every frame, and nothing covers it, the caption or the headline
- each picture shows what its line says, one big idea at a time, no text checklists
- nothing is cut off, blob-like or unreadable; no empty screen longer than about half a second
- numbers on screen match the script and add up

## 5. Voice (only if they chose audio)
`python3 scripts/yt-build.py <slug> --voice`. Only new or changed chapters are paid for.
Read the output: "full stops on a pause" should be nearly all (e.g. 9/10). If a chapter is poor, add `yt/<slug>/align-hints.json`
(`[[chapter, word index, second of the pause after it], ...]`, all from 0) and run it again; that is free.
Then repeat the contact-sheet check: real timing can shorten a scene. A 402 from Sarvam = that account has no credits: tell the owner. Never print keys.

## 6. Render
- 3d: `node film3d/kit/make.mjs <slug>`  ·  regular: `COMP=YtExplainer sh scripts/yt-render.sh <slug>`
- Run it in the background: about 6 minutes for a 9-minute 3D film. One render at a time; two together are no faster.
- It files itself, never overwriting: with audio in `05-export/`, silent in `04-edit/`.
- Check the file: length equals the timeline, 1920x1080, a sound track if and only if audio was chosen, and a few frames from start, middle and end.

## 7. Publishing pack
- **Thumbnail** (1280x720): copy the closest `src/yt/stages/*Thumb.tsx` to a new file, register it in `src/Root.tsx` as `EPxxxThumb` (like `ExampleThumbA`), render with
  `npx remotion still src/index.ts EPxxxThumb <episode>/06-thumbnail/EPxxx_thumbnail_v1.jpg`. Deep blue with rays, big white headline (2-4 words), yellow strip, two big objects, avatar shrugging on the right. Look at it.
- `07-publish/title.txt`: title, 3 alternates, tags, pinned comment. `07-publish/description.txt`: hook, chapters with times from `public/yt/<slug>/video.json` (first at 0:00), sources with check date, hashtags.
- With audio: `python3 scripts/yt-srt.py <slug> <episode>/07-publish/EPxxx_hinglish.srt`.
- Update `episode.json` (status, length, export), `Videos/Content-Calendar.md` and the series' `SERIES-PLAN.md`.

Finish with SendUserFile for the video and thumbnail, the title, the length, the voice cost, and anything you could not verify.

## Later: "add voice" to a silent one
Start at step 5 with the approved script, after confirming the cost. Then steps 6 and 7.

## Hard rules
- No voice before STOP 2. No upload, ever, unless the owner asks separately.
- Other films are finished work: don't edit another film's folder or another slug. Changes to `film3d/kit` affect every film; re-check `dns-demo` after one.
- The user's own instructions and saved notes win over this file.
