import React from "react";
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadSans } from "@remotion/google-fonts/DMSans";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import { loadFont as loadHand } from "@remotion/google-fonts/Caveat";
import { KitAvatar } from "../YtStudio2";
import { BoardScene, setBoardTheme } from "./boards";
import { ClaudeApp } from "./claudeapp";
import { VideoData, YtVideoProps } from "./YtVideo";
import { makeCues, AVATAR_ON, BIG_CAPTION, FULL_SCREEN, STAGES } from "./stages";
import { AudioLines, Clapperboard, LucideIcon, Mic } from "lucide-react";

// EXPLAINER layout (owner's sample "avatar-explainer-blue.mp4" + the "How LLMs work" reference):
// dark navy with a dot grid, small "techonomics" label + step, big serif title, ONE content card with the visual,
// a caption strip with a blue accent bar, and the avatar small bottom-right at a desk (laptop, mug) in a blue circle.
// The avatar keeps one pose: only the mouth (lip-sync) and blinks move. Same video.json as YtVideo.
// Fonts like the reference: Fraunces (titles), DM Sans (text), DM Mono (labels, file names), Caveat (hand notes).

const { fontFamily: SERIF } = loadSerif("normal", { weights: ["700", "800"], subsets: ["latin"] });
const { fontFamily: SANS } = loadSans("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });
const { fontFamily: MONO } = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] });
const { fontFamily: HAND } = loadHand("normal", { weights: ["600", "700"], subsets: ["latin"] });

// LIGHT paper theme like the reference (owner, 2026-12-01): content floats with soft shadows, no card border.
// Our colours on it: navy ink, Techonomics blue, peach accents.
const T = { paper: "#f7f5ef", grid: "rgba(47,95,208,.07)", ink: "#16224d", mute: "#7a84a6", blue: "#2f5fd0", peach: "#e0703f",
  strip: "#ffffff", green: "#2f9e6b", panel: "#1b2442" };
const SHADOW = "0 28px 60px rgba(22,34,77,.22), 0 6px 16px rgba(22,34,77,.12)";
export const CARD = { left: 116, top: 236, w: 1340, h: 664 };
const CAPTION = { left: 116, top: 918, w: 1320 };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- background + header ----------
const Background: React.FC = () => (
  <AbsoluteFill style={{ background: T.paper }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${T.grid} 1.5px, transparent 1.5px), linear-gradient(90deg, ${T.grid} 1.5px, transparent 1.5px)`, backgroundSize: "40px 40px" }} />
    {/* notebook margin line, like the reference */}
    <div style={{ position: "absolute", left: 76, top: 0, bottom: 0, width: 2.5, background: "rgba(224,112,63,.35)" }} />
  </AbsoluteFill>
);

const Header: React.FC<{ data: VideoData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titles = data.titles ?? [];
  const cur = titles.filter((t) => frame >= t.at).pop();
  const steps = data.steps?.steps ?? [];
  const si = steps.filter((s) => frame >= s.at).length - 1;
  const done = data.steps?.doneAt !== undefined && frame >= data.steps.doneAt;
  const p = cur ? spring({ frame: frame - cur.at, fps, config: { damping: 16, stiffness: 140 } }) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 116, top: 64, display: "flex", alignItems: "center", gap: 18, fontFamily: MONO, fontSize: 24, letterSpacing: 2 }}>
        <span style={{ color: T.blue, fontFamily: SANS, fontWeight: 800, letterSpacing: 0, fontSize: 28 }}>techonomics</span>
        {si >= 0 && !done && <span style={{ color: T.peach }}>{data.stepLabel ?? "STEP"} {si + 1} OF {data.stepTotal ?? steps.length}</span>}
        {done && <span style={{ color: T.green }}>{data.doneLabel ?? `ALL ${steps.length} ${data.stepLabel ?? "STEP"}S DONE ✓`}</span>}
      </div>
      {cur && (
        <div key={cur.at} style={{ position: "absolute", left: 116, top: 112, right: 420, fontFamily: SERIF, fontWeight: 800, fontSize: 76, lineHeight: 1.08, color: T.ink,
          letterSpacing: -1, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 18}px)` }}>
          {cur.text}
        </div>
      )}
    </>
  );
};

// ---------- caption strip: the whole spoken line ----------
const Caption: React.FC<{ data: VideoData; big?: "left" | "centre" }> = ({ data, big }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const lines = data.lines ?? [];
  const li = lines.findIndex((l, k) => t >= l.start - 0.05 && (k + 1 >= lines.length || t < lines[k + 1].start - 0.05));
  if (li < 0) return null;
  const line = lines[li];
  const p = interpolate(t - line.start, [-0.05, 0.15], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", ...(big === "centre" ? { left: 960, top: 930, width: "max-content", maxWidth: 1740, translate: "-50% 0", textAlign: "center" as const } : { left: big ? 90 : CAPTION.left, top: big ? 930 : CAPTION.top, maxWidth: big ? 1370 : CAPTION.w }), boxSizing: "border-box", padding: "14px 26px", borderRadius: 10,
      background: T.strip, borderLeft: `6px solid ${T.blue}`, boxShadow: "0 8px 24px rgba(22,34,77,.12)", fontFamily: SANS, fontWeight: 700, fontSize: big ? 38 : 32, lineHeight: 1.3, color: T.ink, opacity: p }}>
      {/* the word being spoken turns blue */}
      {data.words.filter((w) => w.line === li).map((w, k) => <span key={k} style={{ color: t >= w.start && t < w.end ? T.blue : T.ink }}>{w.text} </span>)}
    </div>
  );
};

// ---------- avatar at the desk (one pose, mouth + blinks only) ----------
const DeskAvatar: React.FC<{ data: VideoData }> = ({ data }) => {
  const K = 0.355; // kit canvas 1300x1000; head centre sits at canvas (522, 270)
  const HX = 1675, HY = 755; // head centre, as in the owner's sample
  return (
    <>
      <div style={{ position: "absolute", left: 1665 - 150, top: 845 - 150, width: 300, height: 300, borderRadius: 999,
        background: "radial-gradient(circle at 45% 35%, #3d5bb8 0%, #2a4294 55%, #1f3375 100%)" }} />
      {/* one fixed pose (as in the sample): only the mouth and blinks move */}
      <KitAvatar pose="present" poseAt={-100} loudness={data.loudness} visemes={data.visemes} exprs={data.faces}
        box={{ left: HX - 522 * K, top: HY - 270 * K, w: 1300 * K, h: 1000 * K }} />
      {/* flat laptop (back of the lid) with the </> logo */}
      <div style={{ position: "absolute", left: 1525, top: 873, width: 162, height: 100, boxSizing: "border-box", borderRadius: 12, background: "linear-gradient(180deg, #33405a, #252f45)",
        border: "3px solid #5a6784", display: "grid", placeItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 38, color: "#9cc0ff" }}>&lt;/&gt;</div>
      {/* desk: wood top + grey plate below */}
      <div style={{ position: "absolute", left: 1497, top: 1000, width: 316, height: 18, borderRadius: 4, background: "#5d6a86" }} />
      <div style={{ position: "absolute", left: 1475, top: 972, width: 360, height: 28, borderRadius: 7, background: "linear-gradient(180deg, #c58a62, #a56d4b)" }} />
      {/* mug */}
      <div style={{ position: "absolute", left: 1763, top: 942, width: 27, height: 30, borderRadius: "3px 3px 6px 6px", background: "#f0b08e" }}>
        <div style={{ position: "absolute", right: -11, top: 7, width: 13, height: 14, borderRadius: 7, border: "3.5px solid #f0b08e", borderLeft: "none", boxSizing: "border-box" }} />
      </div>
    </>
  );
};

// ---------- content: paper cards like the reference ----------
// A white card with a navy outline, slightly tilted, soft shadow; a small mono label at the top ("VS CODE · .ENV");
// an app badge tile overlapping the top-right corner. Apps become icon cards; the named one gets a hand-drawn
// orange outline. Boards sit on the same white card (light board palette).
const NAVY = "#1d2b4f";
const APP_ICON: Record<string, { label: string; icon?: string; text?: string }> = {
  claude: { label: "Claude", icon: "claude.png" }, chatgpt: { label: "ChatGPT", icon: "chatgpt.png" }, vscode: { label: "VS Code", icon: "visual-studio-code.png" },
  chrome: { label: "Chrome", icon: "google-chrome.png" }, obs: { label: "OBS", icon: "obs.png" }, sarvam: { label: "Sarvam AI", text: "sarvam" },
  rhubarb: { label: "Rhubarb", text: "lip-sync" }, remotion: { label: "Remotion", text: "remotion" },
};

// apps without a real icon get a clean line icon (like the reference's icon cards) until the owner sends logos
const LINE_ICON: Record<string, LucideIcon> = { sarvam: Mic, rhubarb: AudioLines, remotion: Clapperboard };
const AppIcon: React.FC<{ app: string; size: number }> = ({ app, size }) => {
  const a = APP_ICON[app] ?? { label: app, text: app };
  if (a.icon) return <Img src={staticFile(`apps/${a.icon}`)} style={{ width: size, height: size, objectFit: "contain" }} />;
  const L = LINE_ICON[app] ?? Mic;
  return (
    <div style={{ width: size * 0.86, height: size * 0.86, margin: size * 0.07, borderRadius: size * 0.24, background: "#eef1f8", border: `2.5px solid ${NAVY}`, boxSizing: "border-box", display: "grid", placeItems: "center" }}>
      <L size={size * 0.46} color={NAVY} strokeWidth={2.2} />
    </div>
  );
};

// what each recording is: card label + badge app
const SRC_INFO: [string, string, string | undefined][] = [
  ["claude-download", "CLAUDE.COM · DOWNLOAD", "claude"], ["chatgpt-avatar", "CHATGPT · AVATAR PROMPT", "chatgpt"], ["chatgpt-studio", "CHATGPT · STUDIO PROMPT", "chatgpt"],
  ["sarvam-home", "SARVAM AI · DASHBOARD", "sarvam"], ["sarvam-voices", "SARVAM AI · VOICES", "sarvam"], ["vscode-env", "VS CODE · .ENV", "vscode"],
  ["vscode-skill", "VS CODE · SKILL.MD", "vscode"], ["vscode-script", "VS CODE · SCRIPT.JSON", "vscode"], ["vscode-project", "VS CODE · PROJECT", "vscode"],
  ["one-command", "TERMINAL · ONE COMMAND", undefined], ["final-video", "RESULT · FINAL VIDEO", undefined],
];
const infoFor = (src: string) => SRC_INFO.find(([k]) => src.startsWith(k)) ?? [src, src.toUpperCase(), undefined];

const LABEL_H = 50, PAD = 16;
// a paper card holding a w x h thing, as big as the content area allows
const PaperCard: React.FC<{ w: number; h: number; label: string; badge?: string; tilt: number; children: React.ReactNode }> = ({ w, h, label, badge, tilt, children }) => {
  const maxW = CARD.w - 120, maxH = CARD.h - 30;
  const s = Math.min((maxW - PAD * 2) / w, (maxH - LABEL_H - PAD) / h);
  const iw = w * s, ih = h * s, pw = iw + PAD * 2, ph = ih + LABEL_H + PAD;
  return (
    <div style={{ position: "absolute", left: (CARD.w - pw) / 2 - 40, top: (CARD.h - ph) / 2, width: pw, height: ph, boxSizing: "border-box", borderRadius: 20,
      background: "#fff", border: `2.5px solid ${NAVY}`, boxShadow: SHADOW, transform: `rotate(${tilt}deg)` }}>
      <div style={{ position: "absolute", left: PAD + 4, top: 14, fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: "#5a6485" }}>{label}</div>
      <div style={{ position: "absolute", left: PAD - 2.5, top: LABEL_H - 2.5, width: iw, height: ih, borderRadius: 10, overflow: "hidden", boxShadow: "0 0 0 1.5px rgba(29,43,79,.25)" }}>
        <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0" }}>{children}</div>
      </div>
      {badge && (
        <div style={{ position: "absolute", right: -64, top: -48, width: 128, height: 140, boxSizing: "border-box", borderRadius: 18, background: "#fff", border: `2.5px solid ${NAVY}`,
          boxShadow: "0 14px 30px rgba(22,34,77,.22)", transform: `rotate(${6 - tilt}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
          <AppIcon app={badge} size={72} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 19, color: NAVY }}>{APP_ICON[badge]?.label ?? badge}</div>
        </div>
      )}
    </div>
  );
};

// apps as icon cards (3 per row); the one being named lifts and gets a hand-drawn orange outline
const AppCards: React.FC<{ apps: string[]; focus: [number, string][]; at: number }> = ({ apps, focus, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const level = (app: string) => {
    let v = 0;
    focus.forEach(([fa, name], k) => {
      if (name !== app) return;
      const end = k + 1 < focus.length ? focus[k + 1][0] : Infinity;
      const e = (x: number) => interpolate(x, [0, 12], [0, 1], clamp);
      v = Math.max(v, e(frame - (fa - 8)) * (1 - e(frame - (end - 8))));
    });
    return v;
  };
  const rows = apps.length <= 3 ? [apps] : [apps.slice(0, Math.ceil(apps.length / 2)), apps.slice(Math.ceil(apps.length / 2))];
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 46, paddingRight: 60 }}>
      {rows.map((row, r) => (
        <div key={r} style={{ display: "flex", gap: 44 }}>
          {row.map((app) => {
            const i = apps.indexOf(app);
            const p = spring({ frame: frame - at - 6 - i * 5, fps, config: { damping: 14, stiffness: 140 } });
            const f = level(app);
            const tilt = [-1.5, 1, -0.5, 1.5, -1, 0.5][i % 6];
            return (
              <div key={app} style={{ position: "relative", opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 40 - 14 * f}px) rotate(${tilt}deg) scale(${(0.7 + 0.3 * p) * (1 + 0.06 * f)})` }}>
                <div style={{ width: 330, height: 128, boxSizing: "border-box", borderRadius: 18, background: "#fff", border: `2.5px solid ${NAVY}`,
                  boxShadow: `0 ${14 + 10 * f}px ${28 + 12 * f}px rgba(22,34,77,${0.16 + 0.1 * f})`, display: "flex", alignItems: "center", gap: 18, padding: "0 22px" }}>
                  <AppIcon app={app} size={78} />
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: NAVY }}>{APP_ICON[app]?.label ?? app}</div>
                </div>
                {/* hand-drawn outline around the named app */}
                <div style={{ position: "absolute", inset: -12, borderRadius: 24, border: `3.5px solid ${T.peach}`, opacity: f, transform: `rotate(${-tilt * 0.6}deg) scale(${0.96 + 0.04 * f})` }} />
              </div>
            );
          })}
        </div>
      ))}
    </AbsoluteFill>
  );
};

const boardLabel = (t: string) => ({ ladder: "3 LEVELS", flow: "KAISE CHALTA HAI", weights: "MODEL WEIGHTS", checks: "MILTA HAI?", cards: "SAMJHO", stat: "NUMBERS", image: "PICTURE", checklist: "DHYAN RAKHO", compare: "COMPARE", code: "CODE", list: "NOTES", title: "TECHONOMICS", subscribe: "TECHONOMICS" } as Record<string, string>)[t] ?? "NOTES";

const CardContent: React.FC<{ data: VideoData; slug: string }> = ({ data, slug }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scenes = data.scenes ?? [];
  const i = scenes.filter((s) => frame >= s.at).length - 1;
  const sc = i >= 0 ? scenes[i] : undefined;
  const until = i + 1 < scenes.length ? scenes[i + 1].at : data.frames;
  // a board belongs to the stretch of talking it started in: never carry one past a recording / app scene
  const lastBoard = data.boards.filter((b) => frame >= b.at).pop();
  const board = lastBoard && (!sc || lastBoard.at >= sc.at) ? lastBoard : undefined;
  const key = sc && sc.kind !== "studio" ? `s${sc.at}` : board ? `b${board.at}` : "none";
  const startAt = sc && sc.kind !== "studio" ? sc.at : board?.at ?? 0;
  const idx = scenes.filter((s) => s.at <= startAt).length + data.boards.filter((b) => b.at <= startAt).length;
  const tilt = idx % 2 ? -0.7 : 0.6; // alternate like cards dropped on a desk
  const p = spring({ frame: frame - startAt, fps, config: { damping: 16, stiffness: 150 } });
  let inner: React.ReactNode = null;
  if (sc?.kind === "screen" && sc.src) {
    const clipFrames = sc.clipFrames ?? until - sc.at;
    const video = <OffthreadVideo src={staticFile(`yt/${slug}/${sc.src}`)} startFrom={Math.round((sc.from ?? 0) * fps)} playbackRate={sc.speed ?? 1} muted style={{ width: "100%", height: "100%", objectFit: "cover", background: "#000" }} />;
    const [, label, badge] = infoFor(sc.src);
    inner = (
      <PaperCard w={1920} h={1080} label={label} badge={badge} tilt={tilt}>
        <Sequence from={sc.at} durationInFrames={Math.max(1, Math.min(clipFrames, until - sc.at))} layout="none">{video}</Sequence>
        {frame - sc.at >= clipFrames && <Freeze frame={Math.max(0, clipFrames - 1)}>{video}</Freeze>}
      </PaperCard>
    );
  } else if (sc?.kind === "claude" && sc.claude) {
    inner = <PaperCard w={1584} h={891} label={`CLAUDE CODE · ${(sc.claude.title ?? "new session").toUpperCase()}`} badge="claude" tilt={tilt}><ClaudeApp data={sc.claude} /></PaperCard>;
  } else if (sc?.kind === "popout") {
    inner = <AppCards apps={sc.apps ?? []} focus={sc.focus ?? []} at={sc.at} />;
  } else if (board) {
    inner = <PaperCard w={1220} h={630} label={boardLabel(board.type)} tilt={tilt}><div style={{ width: 1220, height: 630, position: "relative", background: "#fff", fontFamily: SANS }}><BoardScene b={board} slug={slug} /></div></PaperCard>;
  }
  return (
    <div style={{ position: "absolute", left: CARD.left, top: CARD.top, width: CARD.w, height: CARD.h }}>
      <div key={key} style={{ position: "absolute", inset: 0, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 22}px)` }}>{inner}</div>
    </div>
  );
};

export const YtExplainer: React.FC<YtVideoProps> = ({ slug, data }) => {
  setBoardTheme("light");
  const frame = useCurrentFrame();
  const Stage = STAGES[slug];
  if (!data) return null;
  const at = (data.lines ?? []).filter((l) => frame >= Math.round(l.start * data.fps) - 6).length - 1, avatar = AVATAR_ON[slug]?.(Math.max(0, at)) ?? true;
  return (
    <AbsoluteFill style={{ fontFamily: SANS, color: T.ink }}>
      {!FULL_SCREEN.has(slug) && <><Background /><Header data={data} /></>}
      {Stage ? <Stage f={frame} end={data.frames} {...makeCues(data)} /> : <CardContent data={data} slug={slug} />}
      <Caption data={data} big={BIG_CAPTION.has(slug) ? (avatar ? "left" : "centre") : undefined} />
      {avatar && <DeskAvatar data={data} />}
      {data.audio && <Audio src={staticFile(`yt/${slug}/voice.wav`)} />}
    </AbsoluteFill>
  );
};
