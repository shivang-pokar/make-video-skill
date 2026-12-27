import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Nunito";
import { Creator, Pose } from "./Stage";
import wordsJ from "../public/ytdesk1/words.json";
import linesJ from "../public/ytdesk1/lines.json";
import loudJ from "../public/ytdesk1/loudness.json";

// YouTube desk look (16:9), sample 1 · "Startup ki 3 galtiyan".
// The user's avatar sits at a desk (laptop, mic, mug) on the left, a white lesson card on the right,
// captions under the card. Colours, background and name tag come from the OBS live setup
// (YT/OBS/overlays/style.css): navy #070c1f, hoodie blue #3355c4, peach #f0a07e, tilak red #e5383b.
// Voice: local Chatterbox, g-voice. Timings: YT/Videos/desk-sample/build_timing.py (no paid APIs).

const { fontFamily } = loadFont("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
const C = { bg: "#070c1f", blue: "#3355c4", deep: "#1f3478", peach: "#f0a07e", red: "#e5383b", green: "#2fbf71", ink: "#14204a", mute: "#8a94b8" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Word = { text: string; start: number; end: number; line: number };
const WORDS = wordsJ as Word[];
const LINES = linesJ as { start: number; end: number }[];
const LOUD = loudJ as number[];
export const YTDESK1_FRAMES = LOUD.length;
const L = (i: number) => Math.round(LINES[i].start * 30);
const W = (line: number, k: number) => Math.round(WORDS.filter((w) => w.line === line)[k].start * 30);

const usePop = (at: number, stiffness = 200) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping: 14, stiffness } });
};

// ---------- background: the OBS "background.html" (navy, drifting blobs, faint grid), frame-driven ----------
export const Bg: React.FC = () => {
  const f = useCurrentFrame();
  const swing = (sec: number) => (1 - Math.cos((f / (sec * 30)) * Math.PI)) / 2;
  const blob = (color: string, size: number, opacity: number, style: React.CSSProperties) => (
    <div style={{ position: "absolute", width: size, height: size, borderRadius: "50%", background: color, opacity, filter: "blur(150px)", ...style }} />
  );
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      {blob(C.blue, 900, 0.75, { top: -280, left: -220, transform: `translate(${520 * swing(22)}px, ${260 * swing(22)}px) scale(${1 + 0.15 * swing(22)})` })}
      {blob(C.deep, 900, 0.9, { bottom: -320, right: -160, transform: `translate(${-460 * swing(26)}px, ${-220 * swing(26)}px)` })}
      {blob(C.peach, 560, 0.28, { top: "35%", left: "45%", transform: `translate(${-380 * swing(30)}px, ${140 * swing(30)}px) scale(${1 - 0.15 * swing(30)})` })}
      <AbsoluteFill style={{
        backgroundImage: "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
        backgroundSize: "80px 80px",
        WebkitMaskImage: "radial-gradient(ellipse at center, #000 30%, transparent 80%)",
      }} />
    </AbsoluteFill>
  );
};

// ---------- OBS name tag (lowerthird.html), here top-left so it never meets the desk ----------
const NameTag: React.FC = () => {
  const p = usePop(6, 160);
  return (
    <div style={{ position: "absolute", left: 40, top: 36, display: "flex", alignItems: "center", gap: 16, padding: "10px 30px 10px 10px", borderRadius: 999, background: "rgba(7,12,31,0.82)", border: `3px solid ${C.blue}`, boxShadow: "0 12px 30px rgba(0,0,0,.45)", opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
      <div style={{ width: 62, height: 62, borderRadius: 999, overflow: "hidden", boxShadow: `0 0 0 3px ${C.peach}`, background: "#fff" }}>
        <Img src={staticFile("avatar.png")} style={{ width: 150, marginLeft: -44, marginTop: -16 }} />
      </div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 900, color: "#fff" }}>@techonomics_in</div>
      </div>
    </div>
  );
};

// ---------- the desk: drawn in code, sits in front of the avatar's lower body ----------
// Which forearms rest on the desk: the arm that isn't gesturing lies on the desk, hands on the keyboard.
export type Arms = "both" | "left" | "right" | "none";
const ARMS: Record<string, Arms> = { "seated-type": "none", "seated-point": "none", point: "left", shrug: "none", wave: "right", ok: "right", thumbs: "right", count: "right" };
export const armsFor = (poses: Pose[], frame: number): Arms => {
  const name = poses.filter(([at]) => frame >= at).pop()?.[1] ?? "";
  return name.startsWith("seated-") ? "none" : ARMS[name] ?? "both"; // seated poses have their own arms
};

const Forearm: React.FC<{ flip?: boolean }> = ({ flip }) => {
  const OL = "#141a33", SLEEVE = "#3557a8";
  return (
    <g transform={flip ? "translate(801 0) scale(-1 1)" : undefined}>
      {/* sleeve lying on the desk, running in behind the laptop lid (hands on the keyboard) */}
      <path d="M 132 770 Q 204 770 300 790 L 300 848 L 120 848 Q 100 804 132 770 Z" fill={SLEEVE} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 168 796 Q 200 796 232 800" stroke={OL} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
      <path d="M 164 818 Q 198 818 232 820" stroke={OL} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
      <path d="M 132 778 Q 114 810 124 844" stroke="#5a7bd0" strokeWidth={6} fill="none" opacity={0.6} />
    </g>
  );
};

export const Desk: React.FC<{ arms?: Arms }> = ({ arms = "both" }) => {
  const f = useCurrentFrame();
  const steam = (k: number) => Math.sin(f / 9 + k) * 6;
  const OL = "#141a33"; // outline, matches the avatar's line art
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a3a78" /><stop offset="1" stopColor="#18234f" /></linearGradient>
        <linearGradient id="front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141d44" /><stop offset="1" stopColor="#0b112b" /></linearGradient>
        <linearGradient id="alu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#eef0f4" /><stop offset="0.55" stopColor="#d3d7df" /><stop offset="1" stopColor="#b4bac6" /></linearGradient>
        <linearGradient id="micbody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3b4154" /><stop offset="0.45" stopColor="#262b3a" /><stop offset="1" stopColor="#171a24" /></linearGradient>
      </defs>
      {/* desk */}
      <rect x={-1200} y={846} width={4400} height={56} fill="url(#top)" />
      <rect x={-1200} y={846} width={4400} height={4} fill={C.peach} opacity={0.55} />
      <rect x={-1200} y={902} width={4400} height={220} fill="url(#front)" />

      {(arms === "both" || arms === "left") && <Forearm />}
      {(arms === "both" || arms === "right") && <Forearm flip />}

      {/* MacBook Air, lid open towards the avatar: we see the aluminium back of the lid */}
      <g transform="translate(225 676)">
        <ellipse cx={175} cy={174} rx={200} ry={9} fill="#000" opacity={0.35} />
        {/* hands on the keyboard, peeking out at the sides of the lid (only on resting arms) */}
        {(arms === "both" || arms === "left") && <path d="M -6 132 Q -30 136 -34 152 Q -32 166 -10 166 L 12 166 L 12 134 Z" fill="#E9A987" stroke={OL} strokeWidth={4} strokeLinejoin="round" />}
        {(arms === "both" || arms === "right") && <path d="M 356 132 Q 380 136 384 152 Q 382 166 360 166 L 338 166 L 338 134 Z" fill="#E9A987" stroke={OL} strokeWidth={4} strokeLinejoin="round" />}
        {/* lid */}
        <rect x={0} y={0} width={350} height={162} rx={15} fill="url(#alu)" stroke={OL} strokeWidth={5} />
        <rect x={12} y={9} width={326} height={7} rx={3} fill="#fff" opacity={0.55} />
        {/* hinge + thin wedge base */}
        <rect x={7} y={153} width={336} height={9} fill="#9aa1b0" />
        <path d="M -18 162 L 368 162 Q 375 162 373 169 L 368 174 L -18 174 L -13 169 Q -20 162 -18 162 Z" fill="#c9ced8" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
        {/* small brand sticker */}
        <circle cx={175} cy={78} r={28} fill={C.blue} stroke={OL} strokeWidth={4} />
        <text x={175} y={90} textAnchor="middle" fontSize={32} fontWeight={900} fill="#fff" fontFamily={fontFamily}>T</text>
      </g>

      {/* podcast mic on an overhead boom arm, coming down from above, at mouth height (gestures pass below it) */}
      <g>
        <path d="M 820 -40 L 812 330 L 712 470" stroke="#2b3042" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M 820 -40 L 812 330 L 712 470" stroke="#4a5068" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx={812} cy={330} r={11} fill="#1d2130" stroke={OL} strokeWidth={4} />
        <g transform="translate(640 478) rotate(-78)">
          {/* shock mount ring */}
          <ellipse cx={0} cy={40} rx={46} ry={14} fill="none" stroke="#2b3042" strokeWidth={7} />
          {/* body */}
          <rect x={-34} y={-70} width={68} height={150} rx={34} fill="url(#micbody)" stroke={OL} strokeWidth={5} />
          {/* grille */}
          {[-50, -38, -26, -14, -2].map((y) => <line key={y} x1={-24} y1={y} x2={24} y2={y} stroke="#5a6180" strokeWidth={4} strokeLinecap="round" />)}
          <rect x={-34} y={12} width={68} height={9} fill={C.peach} />
          <rect x={-22} y={-58} width={8} height={50} rx={4} fill="#fff" opacity={0.18} />
        </g>
      </g>

      {/* mug */}
      <g transform="translate(20 734) scale(1.3)">
        <ellipse cx={34} cy={90} rx={50} ry={7} fill="#000" opacity={0.35} />
        <path d="M 64 18 Q 96 20 92 46 Q 88 66 62 64" stroke={OL} strokeWidth={18} fill="none" />
        <path d="M 64 18 Q 96 20 92 46 Q 88 66 62 64" stroke={C.peach} strokeWidth={9} fill="none" />
        <path d="M 0 0 L 70 0 L 66 82 Q 65 88 58 88 L 12 88 Q 5 88 4 82 Z" fill={C.peach} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={35} cy={4} rx={31} ry={6} fill="#5a3324" />
        <circle cx={35} cy={48} r={17} fill="#fff" stroke={OL} strokeWidth={3} />
        <text x={35} y={57} textAnchor="middle" fontSize={24} fontWeight={900} fill={C.blue} fontFamily={fontFamily}>T</text>
        {[18, 35, 52].map((x, k) => (
          <path key={x} d={`M ${x} -10 q ${steam(k)} -16 0 -30 q ${-steam(k)} -14 0 -28`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.25} strokeLinecap="round" />
        ))}
      </g>
    </svg>
  );
};

// ---------- the lesson card ----------
const CARD = { x: 900, y: 120, w: 940, h: 700 };

const Row: React.FC<{ n: number; title: string; fix: string; at: number; fixAt: number; active: boolean }> = ({ n, title, fix, at, fixAt, active }) => {
  const frame = useCurrentFrame();
  const p = usePop(at);
  const q = usePop(fixAt, 240);
  if (frame < at) return <div style={{ height: 150, borderRadius: 22, border: "3px dashed #d5dbea" }} />;
  return (
    <div style={{ height: 150, borderRadius: 22, padding: "18px 26px", background: active ? "#f2f5ff" : "#fff", border: `3px solid ${active ? C.blue : "#e3e7f2"}`, boxShadow: active ? `0 10px 30px ${C.blue}33` : "none", opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * 40}px)`, display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ background: C.red, color: "#fff", fontSize: 22, fontWeight: 900, borderRadius: 10, padding: "4px 14px", letterSpacing: 1 }}>GALTI {n}</div>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.ink, textDecoration: frame >= fixAt ? "line-through" : "none", textDecorationColor: C.red, textDecorationThickness: 4 }}>{title}</div>
        <div style={{ marginLeft: "auto", width: 44, height: 44, borderRadius: 99, background: frame >= fixAt ? C.green : C.red, color: "#fff", fontSize: 30, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{frame >= fixAt ? "✓" : "✕"}</div>
      </div>
      {frame >= fixAt && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 32, fontWeight: 800, color: C.green, opacity: q, transform: `translateY(${(1 - q) * 12}px)` }}>
          <span style={{ width: 34, height: 34, borderRadius: 99, background: C.green, color: "#fff", fontSize: 22, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>✓</span>
          {fix}
        </div>
      )}
    </div>
  );
};

export const Lesson: React.FC = () => {
  const frame = useCurrentFrame();
  const rows = [
    { title: "Pehle din se paid tools", fix: "Free plan se shuru karo", at: L(1), fixAt: L(2) },
    { title: "Sab kuch khud banana", fix: "Login, payment: sab ready milta hai", at: L(3), fixAt: L(4) },
    { title: "Launch taalte rehna", fix: "Aadha ready? Launch karo", at: L(5), fixAt: L(6) },
  ];
  const cur = rows.filter((r) => frame >= r.at).length - 1;
  const done = rows.filter((r) => frame >= r.fixAt).length;
  return (
    <div style={{ padding: "40px 48px", display: "flex", flexDirection: "column", gap: 22, height: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 6 }}>
        <div style={{ fontSize: 54, fontWeight: 900, color: C.ink, letterSpacing: -1 }}>Startup ki <span style={{ color: C.red }}>3 galtiyan</span></div>
        <div style={{ marginLeft: "auto", fontSize: 30, fontWeight: 900, color: C.blue, fontVariantNumeric: "tabular-nums" }}>{done}/3 fixed</div>
      </div>
      <div style={{ height: 10, borderRadius: 6, background: "#e3e7f2", overflow: "hidden" }}>
        <div style={{ width: `${interpolate(frame, [0, ...rows.map((r) => r.fixAt)], [0, 33.3, 66.6, 100], clamp)}%`, height: "100%", background: `linear-gradient(90deg, ${C.blue}, ${C.peach})` }} />
      </div>
      {rows.map((r, i) => <Row key={i} n={i + 1} {...r} active={i === cur && frame < L(7)} />)}
    </div>
  );
};

export const Subscribe: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const p = usePop(at, 160);
  const pulse = 1 + Math.max(0, Math.sin((frame - at) / 6)) * 0.05;
  return (
    <AbsoluteFill style={{ background: "#fff", alignItems: "center", justifyContent: "center", gap: 28, opacity: p, transform: `scale(${0.94 + 0.06 * p})` }}>
      <div style={{ width: 170, height: 170, borderRadius: 999, overflow: "hidden", background: "#eef1fb", boxShadow: `0 0 0 8px ${C.blue}, 0 0 0 14px ${C.peach}88` }}>
        <Img src={staticFile("avatar.png")} style={{ width: 380, marginLeft: -105, marginTop: -40 }} />
      </div>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.ink, letterSpacing: -1 }}>Aise aur tips chahiye?</div>
      <div style={{ background: C.red, color: "#fff", fontSize: 50, fontWeight: 900, borderRadius: 18, padding: "16px 56px", transform: `scale(${pulse})`, boxShadow: `0 14px 40px ${C.red}66` }}>▶ Subscribe</div>
      <div style={{ fontSize: 30, fontWeight: 800, color: C.mute }}>@techonomics_in</div>
    </AbsoluteFill>
  );
};

const Card: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePop(8, 140);
  const end = L(7);
  return (
    <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 34, background: "#fff", overflow: "hidden", boxShadow: `0 30px 80px rgba(0,0,0,.55), 0 0 0 6px ${C.blue}55`, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <Lesson />
      {frame >= end && <Subscribe at={end} />}
    </div>
  );
};

// ---------- captions: 3-4 words, current word in peach ----------
const groups = (() => {
  const g: number[][] = [];
  let cur: number[] = [];
  WORDS.forEach((w, i) => {
    if (cur.length && WORDS[cur[0]].line !== w.line) { g.push(cur); cur = []; }
    cur.push(i);
    if (cur.length >= 4 || /[.,:?!]$/.test(w.text)) { g.push(cur); cur = []; }
  });
  if (cur.length) g.push(cur);
  return g;
})();

export const Captions: React.FC<{ box?: { left: number; width: number; top: number } }> = ({ box = { left: CARD.x, width: CARD.w, top: 880 } }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const gi = groups.findIndex((g, k) => t >= WORDS[g[0]].start - 0.05 && t < (k + 1 < groups.length ? WORDS[groups[k + 1][0]].start - 0.05 : WORDS[g[g.length - 1]].end + 0.4) && t < WORDS[g[g.length - 1]].end + 0.6);
  if (gi < 0) return null;
  const g = groups[gi];
  const p = usePop(Math.round((WORDS[g[0]].start - 0.05) * 30), 300);
  return (
    <div style={{ position: "absolute", left: box.left, width: box.width, top: box.top, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 14, padding: "12px 30px", borderRadius: 20, background: "rgba(7,12,31,0.85)", border: `3px solid ${C.blue}`, fontSize: 46, fontWeight: 900, transform: `scale(${0.92 + 0.08 * p})` }}>
        {g.map((i) => {
          const w = WORDS[i];
          const on = t >= w.start && t < w.end + 0.05;
          return <span key={i} style={{ color: on ? C.peach : t >= w.start ? "#fff" : "rgba(255,255,255,.5)" }}>{w.text.replace(/[.,:]$/, "")}</span>;
        })}
      </div>
    </div>
  );
};

// ---------- the film ----------
export const lessonPoses = (): Pose[] => [
    [0, "seated-wave"],
    [W(0, 2), "seated-type"],
    [W(0, 5), "seated-count"], // "teen"
    [L(1), "seated-point"],
    [L(2), "seated-ok"],
    [L(3), "seated-point"],
    [L(4), "seated-thumbs"],
    [L(5), "seated-point"],
    [W(5, 4), "seated-shrug"], // "taalte rehna"
    [L(6), "seated-ok"],
    [L(7), "seated-point"],
    [W(7, 5), "seated-thumbs"], // "subscribe"
];

export const YtDesk1: React.FC = () => {
  const frame = useCurrentFrame();
  const poses = lessonPoses();
  return (
    <AbsoluteFill style={{ fontFamily, color: "#fff" }}>
      <Bg />
      {/* soft spotlight behind the avatar */}
      <div style={{ position: "absolute", left: 70, top: 170, width: 660, height: 660, borderRadius: 999, background: `radial-gradient(circle, ${C.peach}40, transparent 65%)` }} />
      <Creator loudness={LOUD} poses={poses} width={600} style={{ left: 100, top: 158, WebkitMaskImage: "none" }} />
      <Desk arms={armsFor(poses, frame)} />
      <NameTag />
      <Card />
      <Captions />
      {/* audio off for the look preview: <Audio src={staticFile("ytdesk1/voice.wav")} /> */}
    </AbsoluteFill>
  );
};

// ---------- desk cam: the avatar at the desk as a 16:9 "webcam" for OBS's facecam box ----------
// Same desk and avatar as above, centred and zoomed for a 480×270 box. Mouth follows the voice loudness.
export const DeskCam: React.FC<{ loudness?: number[]; poses?: Pose[] }> = ({ loudness = LOUD, poses = [[0, "seated-type"]] }) => {
  const frame = useCurrentFrame();
  return (
  <AbsoluteFill style={{ fontFamily }}>
    <Bg />
    <div style={{ position: "absolute", inset: 0, transform: "translate(560px, 154px) scale(1.5)", transformOrigin: "400px 846px" }}>
      <div style={{ position: "absolute", left: 70, top: 170, width: 660, height: 660, borderRadius: 999, background: `radial-gradient(circle, ${C.peach}40, transparent 65%)` }} />
      <Creator loudness={loudness} poses={poses} width={600} style={{ left: 100, top: 158, WebkitMaskImage: "none" }} />
      <Desk arms={armsFor(poses, frame)} />
    </div>
  </AbsoluteFill>
);
};

export { L as lineStart, LOUD as loudness1 };
