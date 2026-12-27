# make-video: topic → finished YouTube explainer, with Claude Code

Type a topic. Claude Code researches it, writes a Hinglish script, draws every scene in code, adds a voice if you want one, renders a 1080p video and prepares the thumbnail, title and description.

```
/make-video how DNS works 3d
/make-video Git vs GitHub regular
```

## Samples
Both clips come from the same six-line script, [`yt/dns-demo`](yt/dns-demo).

| 3D | Regular |
|---|---|
| ![3D sample](docs/sample-3d.gif) | ![Regular sample](docs/sample-regular.gif) |
| 25,600 real 3D tiles form every picture. Best for "how does it work inside" topics. [mp4](docs/sample-3d.mp4) | Notebook page with cards, drawings and screen clips. Best for tutorials and comparisons. [mp4](docs/sample-regular.mp4) |

They are short silent demos of the setup. A real video has a scene for almost every line.

<details><summary>More pictures: 3D scenes and a thumbnail</summary>

![3D scenes](docs/scenes-3d.png)
![Thumbnail example](docs/thumbnail-example.png)
</details>

## What happens when you run it
It stops for you twice. Everything else it does by itself.

1. Creates an episode folder, researches the topic and saves its sources.
2. Writes the script. **Stop 1: you approve it or ask for changes.**
3. **Stop 2: silent, or with audio?** It shows the voice cost first.
4. Draws the scenes, looks at every one and fixes problems.
5. Adds the voice and lip-sync, if you chose audio.
6. Renders, then writes the thumbnail, title, description and subtitles.

It never uploads anything. Chose silent? Say "add voice" later and the pictures re-sync to it.

## Setup (once)
You need a **Mac** (rendering uses Metal, word timing uses the Mac's Hindi voice) and [Claude Code](https://claude.com/claude-code).

1. Install the tools: Google Chrome, Node.js 22 or newer, Python 3.10 or newer, and ffmpeg.
   ```bash
   brew install node python ffmpeg
   ```
2. Get the code:
   ```bash
   git clone https://github.com/shivang-pokar/make-video-skill.git
   cd make-video-skill
   npm install
   ```
3. Check that it works. This makes the silent 3D sample in `out/yt/`, with no key and no cost:
   ```bash
   npm run demo:3d
   ```

**Only for videos with audio**
- Copy `.env.example` to `.env` and add your [Sarvam AI](https://www.sarvam.ai) key. The voice cost about ₹20 per 10,000 characters in December 2026; check their site for today's price.
- Add the Hindi voice "Lekha" in System Settings → Accessibility → Spoken Content. It only measures word timing and is never heard.
- Optional: put [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync) on your PATH for exact mouth shapes. Without it, the mouth follows loudness.

## Use it
Open the folder in Claude Code (`claude`) and type `/make-video <topic>`. Add `3d` or `regular`, or let it choose.

Your files land in `Videos/Series/01-Explainers/episodes/EP001-<name>/`:

| folder | what's inside |
|---|---|
| `01-research` | sources with check dates |
| `02-script` | the approved script |
| `04-edit` | silent videos |
| `05-export` | videos with audio |
| `06-thumbnail`, `07-publish` | thumbnail, title, description, subtitles |

New versions never overwrite old ones.

## Run the steps yourself
| command | what it does |
|---|---|
| `python3 scripts/yt-build.py <slug>` | checks the script, makes a free silent timeline, shows the voice cost |
| `python3 scripts/yt-build.py <slug> --voice` | makes the voice (**paid**), word timing and lip-sync |
| `node film3d/kit/make.mjs <slug> check` | contact sheets of all 3D scenes |
| `node film3d/kit/make.mjs <slug>` | renders the 3D video |
| `sh scripts/yt-preview.sh <slug> out/check` | quick preview of the regular video |
| `COMP=YtExplainer sh scripts/yt-render.sh <slug>` | renders the regular video |

A script is two files: `yt/<slug>/script.md` for the voice and `captions.txt` for the screen, with the same number of words on each line. Copy `yt/dns-demo` to start.

On a MacBook Air, the 22-second samples each rendered in about 15 seconds.

## Make it yours
- **Avatar:** replace the PNGs in `public/kit-front/` (same names, 1300×1000, transparent).
- **Channel name:** search for `techonomics` in `src/yt/`.
- **Voice:** change the speaker in `scripts/yt-build.py`.
- **App icons:** none are included; see [`public/apps/README.md`](public/apps/README.md).
- **Writing and design rules:** edit [`.claude/skills/make-video/`](.claude/skills/make-video).

## Problems?
| you see | do this |
|---|---|
| `cue "word" is not in line 4` | the scene uses a word the caption no longer has; update the scene |
| `10 words in script.md, 9 in captions.txt` | make both versions of that line the same length |
| `Sarvam error 402` | that Sarvam account has no credits |
| a 404 line, then `errors 0` | harmless: the page has no favicon |
| `/make-video` doesn't appear | start Claude Code inside this folder |

## Licence
The code is MIT. The avatar and the Techonomics name are not covered: please use your own. The regular look uses [Remotion](https://www.remotion.dev/docs/license), which needs a paid licence for some companies.

Made by @techonomics.in.
