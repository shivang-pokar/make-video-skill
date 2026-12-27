import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Nunito";
import { Captions, lessonPoses, loudness1 } from "./YtDesk1";
import { Board } from "./YtStudio1";

// YouTube STUDIO look v2: the ChatGPT avatar KIT (docs/assets/avatar-kit.md).
// Layers, back to front: room → pose → shared head → eyes → mouth → boom mic (in front of his chin) → desk mat, laptop, mug, plant.
// All kit gestures are on the viewer's right, so the mic on the left never hides a hand.
// Every kit image shares one 1300×1000 canvas (scripts/align-kit.py), so they simply stack.
//   pose-<name>   body + arms           head.png   face-rest's head, the same on every pose (hair never jumps)
//   eyes-<face>   brows/glasses/eyes    mouth-<face>  mouth + chin, switched for lip-sync
// The shrug keeps its own drawn (tilted, eyebrows-up) face: no head/eyes/mouth on top.

const { fontFamily } = loadFont("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
const K = 0.7; // kit canvas → screen
const KIT = { left: -74, top: 319, w: 1300 * K, h: 1000 * K };
// Avatar kit folder. kit-front = the front-facing kit (made 2026-12-01; poses all line up, shrug included).
const KIT_DIR = "kit-front";
const OWN_FACE = new Set<string>([]);
// faces the front kit has; anything else asked for (e.g. "surprised") falls back to the normal face
const KIT_EYES = new Set(["blink", "half"]);
const KIT_MOUTHS = new Set(["small", "open"]);

// map the lesson's pose names (seated-*) to kit poses
export const POSE: Record<string, string> = {
  "seated-type": "type", "seated-wave": "wave", "seated-count": "count", "seated-point": "point",
  "seated-ok": "ok", "seated-thumbs": "thumbs", "seated-shrug": "shrug", "seated-present": "present",
};

export type Viseme = "rest" | "small" | "ee" | "aa" | "oh" | "mm";
export type Cue = { t: number; s: Viseme }; // lip-sync cue: from t seconds, show mouth s (scripts/yt-make.py, Rhubarb)
// Calm talking, like a hand-made cartoon: only 3 lip shapes (closed smile, closed, slightly open),
// each held at least HOLD frames, with a 1-frame cross-fade. Wide / grin / "oh" are never used for speech
// (they read as twitching); they stay available as deliberate expressions.
const TALK: Record<Viseme, "rest" | "small" | "open"> = { rest: "rest", mm: "rest", small: "small", ee: "small", aa: "open", oh: "small" };
const HOLD = 2;
const LEAD = 1; // show each mouth 1 frame before the sound (animation convention: reads as in sync)
// Mouth from the voice's own loudness (always in sync, works for Hinglish), with hysteresis so it doesn't flicker.
// Rhubarb cues are used only to close the lips on m / b / p ("mm").
const mouthTrack = (frames: number, fps: number, loudness: number[], visemes?: Cue[]): string[] => {
  const raw: string[] = [];
  let ci = 0, open = false, wide = false;
  for (let f = 0; f < frames; f++) {
    const l = loudness[Math.min(loudness.length - 1, f + LEAD)] ?? 0;
    open = open ? l > 0.05 : l > 0.1;
    wide = wide ? l > 0.62 : l > 0.75;
    let s = !open ? "rest" : wide ? "open" : "small";
    if (visemes?.length) {
      const t = (f + LEAD) / fps;
      while (ci + 1 < visemes.length && visemes[ci + 1].t <= t) ci++;
      if (visemes[ci].t <= t && visemes[ci].s === "mm") s = "rest";
    }
    raw.push(s);
  }
  const out: string[] = [];
  let held = 0;
  for (let f = 0; f < frames; f++) {
    const prev = out[f - 1];
    if (f > 0 && raw[f] !== prev && held < HOLD) { out.push(prev); held++; continue; }
    out.push(raw[f]);
    held = f > 0 && raw[f] === prev ? held + 1 : 1;
  }
  return out;
};

// natural blinks: every 2.5–5 s, 5 frames with half-closed in and out (like the reference)
const blinkLevel = (frame: number): number => {
  let t = 40;
  for (let i = 0; t < frame + 10; i++) {
    const d = frame - t;
    if (d >= 0 && d < 5) return d === 0 || d === 4 ? 0.5 : 1;
    t += 75 + Math.floor(random(`blink${i}`) * 75);
  }
  return 0;
};

export type Expr = [number, number, string]; // [from, to, face] e.g. [0, 45, "surprised"]

export type Box = { left: number; top: number; w: number; h: number };
// The head sits at x=519 of the 1300-wide canvas: a pose mirrored around it keeps the head and neck in place,
// so one "point"/"present" drawing gestures to either side (head, eyes and mouth stay unmirrored).
const HEAD_X = 519 / 1300;
export const KitAvatar: React.FC<{ pose: string; poseAt: number; loudness: number[]; exprs?: Expr[]; visemes?: Cue[]; box?: Box;
  mirror?: boolean; prev?: { pose: string; mirror?: boolean } }> = ({ pose, poseAt, loudness, exprs = [], visemes, box = KIT, mirror, prev }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const track = React.useMemo(() => mouthTrack(durationInFrames, fps, loudness, visemes), [durationInFrames, fps, loudness, visemes]);
  const pop = spring({ frame: frame - poseAt, fps, config: { damping: 14, stiffness: 320 } });
  const bob = Math.sin(frame / 22) * 2;
  const expr = exprs.find(([a, b]) => frame >= a && frame < b)?.[2];
  const blink = blinkLevel(frame);
  const spoken = track[frame] ?? "rest";
  const mouth = spoken;
  const prevMouth = frame > 0 ? track[frame - 1] : mouth;
  const layer = (src: string, opacity = 1, flip = false) => <Img src={staticFile(`${KIT_DIR}/${src}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity,
    transform: flip ? "scaleX(-1)" : undefined, transformOrigin: `${HEAD_X * 100}% 50%` }} />;
  // new pose fades in over the old one (no sudden jump between gestures)
  const fadeIn = prev ? interpolate(frame - poseAt, [0, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) }) : 1;
  return (
    <div style={{ position: "absolute", left: box.left, top: box.top, width: box.w, height: box.h, transform: `translateY(${bob}px) scale(${0.985 + 0.015 * pop})`, transformOrigin: "50% 100%", filter: "brightness(0.9) saturate(0.92)" }}>
      {prev && fadeIn < 1 && layer(`pose-${prev.pose}`, 1, !!prev.mirror)}
      {layer(`pose-${pose}`, fadeIn, !!mirror)}
      {!OWN_FACE.has(pose) && (
        <>
          {layer("head")}
          {blink > 0 && layer(blink < 1 ? "eyes-half" : "eyes-blink")}
                    {KIT_MOUTHS.has(mouth) && layer(`mouth-${mouth}`)}  {/* fully opaque: no ghost of the closed smile behind */}
        </>
      )}
    </div>
  );
};

// Space-grey laptop seen from behind (lid + hinge), drawn as SVG: sharp at any size, no image artefacts.
// Soft blue rim light on the top edge and a gently pulsing glowing "</>" logo, outline like the avatar's.
export const Laptop: React.FC<{ left: number; top: number; width: number }> = ({ left, top, width }) => {
  const f = useCurrentFrame();
  const glow = 0.85 + Math.sin(f / 20) * 0.15;
  const W = 600, H = 360; // lid 600 x 330 + hinge
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={width} height={(width * H) / W} style={{ position: "absolute", left, top, overflow: "visible" }}>
      <defs>
        <linearGradient id="lidG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5d6378" /><stop offset="0.55" stopColor="#474c5f" /><stop offset="1" stopColor="#363a4a" />
        </linearGradient>
        <linearGradient id="rimG" gradientUnits="userSpaceOnUse" x1="50" y1="0" x2="550" y2="0">
          <stop offset="0" stopColor="#6f9dff" stopOpacity="0" /><stop offset="0.5" stopColor="#8fb6ff" stopOpacity="0.9" /><stop offset="1" stopColor="#6f9dff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hingeG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b2f3c" /><stop offset="1" stopColor="#1a1d27" />
        </linearGradient>
        <filter id="logoGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {/* soft shadow on the desk */}
      <ellipse cx={W / 2} cy={H - 6} rx={W * 0.48} ry={10} fill="#000" opacity={0.35} />
      {/* hinge */}
      <rect x={40} y={318} width={W - 80} height={30} rx={14} fill="url(#hingeG)" stroke="#11131a" strokeWidth={5} />
      {/* lid */}
      <rect x={6} y={6} width={W - 12} height={322} rx={26} fill="url(#lidG)" stroke="#11131a" strokeWidth={8} />
      <rect x={16} y={14} width={W - 32} height={308} rx={20} fill="none" stroke="#ffffff" strokeOpacity={0.06} strokeWidth={3} />
      <path d={`M 50 21 H ${W - 50}`} stroke="url(#rimG)" strokeWidth={6} strokeLinecap="round" />
      {/* subtle diagonal sheen */}
      <path d={`M 60 14 L 210 14 L 70 318 L 14 318 L 14 80 Z`} fill="#ffffff" opacity={0.035} />
      {/* glowing logo */}
      <g filter="url(#logoGlow)" opacity={glow} stroke="#a9ccff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M 262 140 L 232 168 L 262 196" />
        <path d="M 338 140 L 368 168 L 338 196" />
        <path d="M 312 128 L 288 208" />
      </g>
    </svg>
  );
};

const Prop: React.FC<{ n: string; left: number; top: number; width: number; dir?: string }> = ({ n, left, top, width, dir = "kit" }) => (
  <Img src={staticFile(`${dir}/prop-${n}.png`)} style={{ position: "absolute", left, top, width, filter: "brightness(0.9) saturate(0.92)" }} />
);

// Cam version of the room: the board is covered by a plain wall with a neon sign, so the facecam is just him at his desk.
const CamWall: React.FC = () => (
  <div style={{ position: "absolute", left: 470, top: 0, width: 1450, height: 948, background: "linear-gradient(90deg, #1a1b47, #23255c 40%, #1a1b47)", boxShadow: "inset 30px 0 40px rgba(0,0,0,.35)" }}>
    <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 2px, transparent 2px 120px)" }} />
    <div style={{ position: "absolute", left: 120, top: 440, fontSize: 62, fontWeight: 900, letterSpacing: 1, color: "#fff", textShadow: "0 0 8px #fff, 0 0 22px #f0a07e, 0 0 48px #f0a07e, 0 0 90px #3355c4" }}>
      tech<span style={{ color: "#ffd9c7" }}>onomics</span>
    </div>
    <div style={{ position: "absolute", left: 124, top: 522, fontSize: 19, fontWeight: 800, letterSpacing: 6, color: "#bfe6ff", textShadow: "0 0 10px #3aa0ff, 0 0 26px #3355c4" }}>
      FREE TOOLS · REAL NUMBERS
    </div>
  </div>
);

// steam over the mug (the ChatGPT steam was white and went with the border clean-up)
const Steam: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  return (
    <svg width={80} height={90} style={{ position: "absolute", left: x, top: y }}>
      {[18, 38, 58].map((sx, k) => {
        const w = Math.sin(f / 9 + k * 2) * 6;
        return <path key={sx} d={`M ${sx} 86 q ${w} -18 0 -36 q ${-w} -16 0 -34`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.28 + 0.1 * Math.sin(f / 12 + k)} />;
      })}
    </svg>
  );
};

export const KitDesk: React.FC<{ poses: [number, string][]; loudness: number[]; exprs?: Expr[]; cam?: boolean; visemes?: Cue[] }> = ({ poses, loudness, exprs, cam, visemes }) => {
  const frame = useCurrentFrame();
  const past = poses.filter(([at]) => frame >= at);
  const cur = past[past.length - 1] ?? [0, "seated-type"];
  const before = past[past.length - 2];
  return (
    <>
      <Img src={staticFile("studio/bg-room.png")} style={{ position: "absolute", inset: 0, width: 1920, height: 1080, filter: "brightness(0.62) saturate(0.85)" }} />
      {cam && <CamWall />}
      <div style={{ position: "absolute", left: 20, top: 360, width: 600, height: 600, borderRadius: 999, background: "radial-gradient(circle, rgba(240,160,126,.14), transparent 65%)" }} />
      <KitAvatar pose={POSE[cur[1]] ?? cur[1]} poseAt={cur[0]} loudness={loudness} exprs={exprs} visemes={visemes}
        prev={before && { pose: POSE[before[1]] ?? before[1] }} />
      <Prop n="mic" left={-67} top={576} width={330} />
      <Prop n="mat" left={120} top={940} width={500} />
      <Laptop left={104} top={782} width={370} />  {/* SVG, front-facing like the avatar */}
      <Prop n="mug" left={540} top={892} width={105} />
      <Steam x={548} y={810} />
      <Prop n="plant" left={-10} top={844} width={120} />
    </>
  );
};

const EXPRS: Expr[] = [[0, 40, "surprised"]];

export const YtStudio2: React.FC = () => {
  const poses = lessonPoses().map(([at, n], i) => (i === 3 ? [at, "seated-present"] : [at, n])) as [number, string][];
  const end = poses[poses.length - 1][0];
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <KitDesk poses={poses} loudness={loudness1} exprs={[...EXPRS, [end, end + 60, "happy"]]} />
      <Board />
      <Captions box={{ left: 600, width: 1200, top: 958 }} />
    </AbsoluteFill>
  );
};

// OBS facecam from the same room, zoomed on the avatar.
export const StudioCam2: React.FC = () => (
  <AbsoluteFill style={{ overflow: "hidden", background: "#0b0f2a", fontFamily }}>
    <div style={{ position: "absolute", inset: 0, transformOrigin: "565px 650px", transform: "translate(395px, -110px) scale(1.7)" }}>
      <KitDesk poses={[[0, "seated-type"]]} loudness={loudness1} cam />
    </div>
  </AbsoluteFill>
);
