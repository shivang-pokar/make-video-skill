import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { KitAvatar, POSE, Cue, Expr } from "../YtStudio2";

// POP-OUT scene (owner's reference: person in the centre, real app icons around him).
// Used when the video MENTIONS apps (not when it uses them — then it shows the real app recording).
//   script.json line:  "popout": { "apps": ["claude", "chatgpt", "vscode", "sarvam"], "focus": ["claude@claude", "sarvam@awaaz"],
//                                  "headline": "Ye 4 tools chahiye", "highlight": "4 tools" }
// Icons pop out of the avatar one by one and float. When the voice names an app, its icon glides a little
// toward the avatar and grows, the others dim, and the avatar gestures to that side. Every change eases in
// and out (no sudden jumps).

export type PopData = { at: number; apps: string[]; focus?: [number, string][]; headline?: string; highlight?: string };

// Real app icons from the installed apps (public/apps/*.png, 512 px). Apps without one get a clean dark tile.
const APPS: Record<string, { label: string; icon?: string; text?: string }> = {
  claude: { label: "Claude", icon: "claude.png" },
  "claude-code": { label: "Claude Code", icon: "claude.png" },
  chatgpt: { label: "ChatGPT", icon: "chatgpt.png" },
  vscode: { label: "VS Code", icon: "visual-studio-code.png" },
  chrome: { label: "Chrome", icon: "google-chrome.png" },
  obs: { label: "OBS", icon: "obs.png" },
  sarvam: { label: "Sarvam AI", text: "sarvam" },
  rhubarb: { label: "Rhubarb", text: "lip-sync" },
  remotion: { label: "Remotion", text: "remotion" },
};

// blue background + blue focus glow: the Techonomics theme (the hoodie blue)
// balanced fan for any number of apps: alternately left / right of the avatar, evenly spaced on each side and
// following the body outline (lower icons sit a little further out). 5 apps = 3 left, 2 right, centred.
type Slot = { x: number; y: number; s: number };
const layout = (n: number): Slot[] => {
  const nL = Math.ceil(n / 2), nR = Math.floor(n / 2);
  const GAP = 225, CY = 480;
  const side = (j: number, m: number, dir: -1 | 1): Slot => {
    const t = m > 1 ? j / (m - 1) : 0.5;
    return { x: 960 + dir * (470 + 110 * t), y: CY + (j - (m - 1) / 2) * GAP, s: 1 };
  };
  return Array.from({ length: n }, (_, i) => (i % 2 === 0 ? side(i / 2, nL, -1) : side((i - 1) / 2, nR, 1)));
};
const BASE = 190; // icon size, px
const LEAD = 8; // focus starts this many frames before the word, so the icon is big when it's said
const EASE = 14; // frames for every focus change
const GESTURES = ["present", "point"]; // alternated per named app, mirrored for apps on the left

const ease = (t: number) => interpolate(t, [0, EASE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

// 0..1 for how focused this app is right now: eases in when named, eases out when the next app is named
const focusLevel = (frame: number, focus: [number, string][], app: string) => {
  let v = 0;
  focus.forEach(([at, name], k) => {
    if (name !== app) return;
    const end = k + 1 < focus.length ? focus[k + 1][0] : Infinity;
    v = Math.max(v, ease(frame - (at - LEAD)) * (1 - ease(frame - (end - LEAD))));
  });
  return v;
};

const Icon: React.FC<{ app: string; size: number }> = ({ app, size }) => {
  const a = APPS[app] ?? { label: app, text: app };
  if (a.icon) return <Img src={staticFile(`apps/${a.icon}`)} style={{ width: size, height: size, objectFit: "contain" }} />;
  // macOS-style squircle for apps we have no icon for yet
  const inner = size * 0.82;
  return (
    <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: inner, height: inner, borderRadius: inner * 0.23, background: "linear-gradient(160deg, #f4f6fb, #d9dfec)",
        border: "1.5px solid rgba(255,255,255,.6)", display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: inner * 0.21, fontWeight: 900, color: "#1b2a5c", letterSpacing: -0.5 }}>{a.text}</div>
    </div>
  );
};

const Tile: React.FC<{ app: string; slot: Slot; at: number; focus: number; dim: number; seed: number }> = ({ app, slot, at, focus, dim, seed }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 15, stiffness: 120 } });
  const float = Math.sin((frame + seed * 37) / 30) * 7 * (1 - focus);
  // pops out from the avatar's chest to its slot; when focused glides 22% of the way toward the avatar
  const sx = interpolate(p, [0, 1], [960, slot.x]);
  const sy = interpolate(p, [0, 1], [620, slot.y]);
  const x = sx + (960 - sx) * 0.1 * focus;
  const y = sy + float;
  const scale = (0.3 + 0.7 * p) * slot.s * (1 + 0.32 * focus) * (1 - 0.08 * dim);
  const size = BASE;
  const label = APPS[app]?.label ?? app;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: Math.min(1, p * 1.5) * (1 - 0.3 * dim),
      transform: `scale(${scale})`, zIndex: focus > 0.01 ? 5 : 1,
      filter: `drop-shadow(0 ${14 + 14 * focus}px ${22 + 16 * focus}px rgba(0,0,0,.55))${focus > 0.01 ? ` drop-shadow(0 0 ${26 * focus}px rgba(120,170,255,${0.5 * focus}))` : ""}` }}>
      <Icon app={app} size={size} />
      <div style={{ position: "absolute", top: "50%", ...(slot.x < 960 ? { right: size + 14 } : { left: size + 14 }),
        transform: `translateY(-50%) translateX(${(1 - focus) * (slot.x < 960 ? 12 : -12)}px)`, opacity: focus, whiteSpace: "nowrap",
        fontSize: 26, fontWeight: 800, color: "#fff", background: "rgba(10,12,24,.82)", padding: "4px 14px", borderRadius: 10, border: "1.5px solid rgba(120,170,255,.6)" }}>
        {label}
      </div>
    </div>
  );
};

// yellow brush stroke behind the highlighted words (like the reference thumbnails)
const Headline: React.FC<{ text: string; highlight?: string; at: number }> = ({ text, highlight, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at - 4, fps, config: { damping: 16, stiffness: 120 } });
  const brush = interpolate(frame, [at + 12, at + 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const parts = highlight && text.includes(highlight) ? text.split(highlight) : [text];
  return (
    <div style={{ position: "absolute", top: 54, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * -24}px)` }}>
      <div style={{ fontSize: 76, fontWeight: 900, color: "#fff", letterSpacing: -1.5, textShadow: "0 6px 24px rgba(0,0,0,.5)" }}>
        {parts[0]}
        {parts.length > 1 && (
          <span style={{ position: "relative", display: "inline-block", padding: "0 18px", color: "#14161f" }}>
            <svg viewBox="0 0 400 100" preserveAspectRatio="none" style={{ position: "absolute", left: -6, right: -6, top: 4, bottom: -2, width: "calc(100% + 12px)", height: "100%", zIndex: -1, clipPath: `inset(0 ${100 - brush * 100}% 0 0)` }}>
              <path d="M6 30 C 80 12, 300 8, 394 22 L 390 78 C 300 92, 120 96, 10 84 Z" fill="#f5c542" />
              <path d="M20 18 C 120 6, 260 10, 380 14" stroke="#f5c542" strokeWidth="10" fill="none" opacity=".7" />
            </svg>
            {highlight}
          </span>
        )}
        {parts[1]}
      </div>
    </div>
  );
};

type PoseEv = { at: number; pose: string; mirror?: boolean };

export const PopOutScene: React.FC<{ pop: PopData; poses: [number, string][]; loudness: number[]; visemes?: Cue[]; exprs?: Expr[] }> = ({ pop, poses, loudness, visemes, exprs }) => {
  const frame = useCurrentFrame();
  const apps = pop.apps.slice(0, 6);
  const focus = pop.focus ?? [];
  const slots = layout(apps.length);
  const slotOf = (app: string) => slots[Math.max(0, apps.indexOf(app))];

  // gestures: the script's poses until the first app is named, then he presents / points toward each named app
  const firstFocus = focus.length ? focus[0][0] - LEAD : Infinity;
  const evs: PoseEv[] = [
    ...poses.filter(([at]) => at < firstFocus).map(([at, p]) => ({ at, pose: POSE[p] ?? p })),
    ...focus.map(([at, app], k) => ({ at: at - LEAD, pose: GESTURES[k % GESTURES.length], mirror: slotOf(app).x < 960 })),
  ].sort((a, b) => a.at - b.at);
  const past = evs.filter((e) => frame >= e.at);
  const cur = past[past.length - 1] ?? { at: 0, pose: "type" };
  const before = past[past.length - 2];

  const levels = apps.map((app) => focusLevel(frame, focus, app));
  const anyFocus = Math.max(0, ...levels);
  const K = 0.98; // avatar canvas 1300x1000 → centred, large
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 55% at 50% 62%, #1f3a8a 0%, #13204f 45%, #0a0f22 100%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)", backgroundSize: "64px 64px", WebkitMaskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)" }} />
      {apps.map((app, i) => (
        <Tile key={app} app={app} slot={slotOf(app)} at={pop.at + 8 + i * 6} focus={levels[i]} dim={Math.max(0, anyFocus - levels[i])} seed={i} />
      ))}
      <KitAvatar pose={cur.pose} poseAt={cur.at} mirror={cur.mirror} prev={before && { pose: before.pose, mirror: before.mirror }}
        loudness={loudness} visemes={visemes} exprs={exprs}
        box={{ left: 960 - 519 * K, top: 1080 - 1000 * K + 70, w: 1300 * K, h: 1000 * K }} />
      {pop.headline && <Headline text={pop.headline} highlight={pop.highlight} at={pop.at} />}
    </AbsoluteFill>
  );
};
