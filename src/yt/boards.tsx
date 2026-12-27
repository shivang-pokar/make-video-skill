import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DIAGRAMS } from "./diagrams";

// Board scenes for the YouTube studio: what shows inside the big "Let's Understand Together" board.
// Every scene fills 1220×630. Types (script.json "board": {...}): title · checklist · list · stat · compare · code · image · subscribe.
// Item timings arrive as frames from scripts/yt-make.py (atFrame / fixFrame).

// Dark theme (easy on the eyes): slate card, warm off-white text, muted accents.
export const C = { blue: "#6f8fe8", deep: "#1f3478", peach: "#e9a27f", red: "#e0605c", green: "#5cc48f", ink: "#ece7de", mute: "#98a0b8", line: "rgba(255,255,255,.12)",
  row: "rgba(255,255,255,.05)", rowActive: "rgba(111,143,232,.16)", good: "rgba(92,196,143,.12)", bad: "rgba(224,96,92,.12)" };
// The explainer layout puts boards on white paper cards: same components, light palette (set per composition).
const DARK = { ...C };
const LIGHT = { blue: "#2f5fd0", deep: "#1f3478", peach: "#e0703f", red: "#d9534f", green: "#2f9e6b", ink: "#16224d", mute: "#6b7598", line: "rgba(22,34,77,.14)",
  row: "rgba(22,34,77,.045)", rowActive: "rgba(47,95,208,.10)", good: "rgba(47,158,107,.10)", bad: "rgba(217,83,79,.10)" };
export const setBoardTheme = (t: "dark" | "light") => { Object.assign(C, t === "light" ? LIGHT : DARK); };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Item = { text?: string; title?: string; fix?: string; atFrame: number; fixFrame?: number };
export type BoardData = {
  type: string; at: number; title?: string; subtitle?: string; kicker?: string; label?: string;
  items?: Item[]; value?: string; note?: string; left?: { label: string; points: string[] }; right?: { label: string; points: string[] };
  code?: string; src?: string; caption?: string; handle?: string;
};

const usePop = (at: number, stiffness = 200) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping: 14, stiffness } });
};

const Pop: React.FC<{ at: number; children: React.ReactNode; y?: number; style?: React.CSSProperties }> = ({ at, children, y = 24, style }) => {
  const p = usePop(at);
  return <div style={{ opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * y}px)`, ...style }}>{children}</div>;
};

const Heading: React.FC<{ b: BoardData; right?: React.ReactNode }> = ({ b, right }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 18 }}>
    <div style={{ fontSize: 52, fontWeight: 900, color: C.ink, letterSpacing: -1 }}>{b.title}</div>
    {right && <div style={{ marginLeft: "auto" }}>{right}</div>}
  </div>
);

const Title: React.FC<{ b: BoardData }> = ({ b }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", padding: 60, gap: 18 }}>
    {b.kicker && <Pop at={b.at}><div style={{ fontSize: 28, fontWeight: 900, letterSpacing: 6, color: C.peach, textTransform: "uppercase" }}>{b.kicker}</div></Pop>}
    <Pop at={b.at + 4}><div style={{ fontSize: 84, fontWeight: 900, color: C.ink, letterSpacing: -2, lineHeight: 1.02 }}>{b.title}</div></Pop>
    {b.subtitle && <Pop at={b.at + 10}><div style={{ fontSize: 36, fontWeight: 800, color: C.mute }}>{b.subtitle}</div></Pop>}
  </AbsoluteFill>
);

const Checklist: React.FC<{ b: BoardData }> = ({ b }) => {
  const frame = useCurrentFrame();
  const items = b.items ?? [];
  const shown = items.filter((it) => frame >= it.atFrame);
  const fixed = items.filter((it) => it.fixFrame !== undefined && frame >= it.fixFrame).length;
  const cur = shown.length - 1;
  const rowH = Math.min(150, (630 - 150 - 16 * items.length) / Math.max(1, items.length));
  return (
    <div style={{ padding: "34px 44px" }}>
      <Heading b={b} right={<div style={{ fontSize: 28, fontWeight: 900, color: C.blue }}>{fixed}/{items.length} fixed</div>} />
      <div style={{ height: 10, borderRadius: 6, background: C.line, overflow: "hidden", marginBottom: 18 }}>
        <div style={{ width: `${(100 * fixed) / Math.max(1, items.length)}%`, height: "100%", background: `linear-gradient(90deg, ${C.blue}, ${C.peach})` }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {items.map((it, i) => {
          if (frame < it.atFrame) return <div key={i} style={{ height: rowH, borderRadius: 20, border: `3px dashed ${C.line}` }} />;
          const done = it.fixFrame !== undefined && frame >= it.fixFrame;
          const active = i === cur && !done;
          return (
            <Pop key={i} at={it.atFrame} y={0} style={{ height: rowH, borderRadius: 20, padding: "0 26px", background: active ? C.rowActive : C.row, border: `3px solid ${active ? C.blue : C.line}`, display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ background: C.red, color: "#fff", fontSize: 20, fontWeight: 900, borderRadius: 10, padding: "4px 12px", letterSpacing: 1 }}>{(b.label ?? "GALTI").toUpperCase()} {i + 1}</div>
                <div style={{ fontSize: 36, fontWeight: 900, color: C.ink, textDecoration: done ? "line-through" : "none", textDecorationColor: C.red, textDecorationThickness: 4 }}>{it.title ?? it.text}</div>
                <div style={{ marginLeft: "auto", width: 42, height: 42, borderRadius: 99, background: done ? C.green : C.red, color: "#fff", fontSize: 26, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{done ? "✓" : "✕"}</div>
              </div>
              {done && it.fix && <Pop at={it.fixFrame!} y={10}><div style={{ fontSize: 28, fontWeight: 800, color: C.green }}>✓ {it.fix}</div></Pop>}
            </Pop>
          );
        })}
      </div>
    </div>
  );
};

const List: React.FC<{ b: BoardData }> = ({ b }) => {
  const frame = useCurrentFrame();
  const items = b.items ?? [];
  const cur = items.filter((it) => frame >= it.atFrame).length - 1;
  return (
    <div style={{ padding: "34px 44px" }}>
      <Heading b={b} />
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {items.map((it, i) => frame < it.atFrame ? null : (
          <Pop key={i} at={it.atFrame} style={{ display: "flex", alignItems: "center", gap: 20, padding: "14px 22px", borderRadius: 18, background: i === cur ? C.rowActive : "transparent", border: `3px solid ${i === cur ? C.blue : "transparent"}` }}>
            <div style={{ width: 54, height: 54, flex: "none", borderRadius: 99, background: C.blue, color: "#fff", fontSize: 28, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
            <div style={{ fontSize: 38, fontWeight: 800, color: C.ink }}>{it.text ?? it.title}</div>
          </Pop>
        ))}
      </div>
    </div>
  );
};

// big number; counts up when the value starts with digits ("50,000", "₹99", "3x")
const Stat: React.FC<{ b: BoardData }> = ({ b }) => {
  const frame = useCurrentFrame();
  const m = (b.value ?? "").match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);
  let shown = b.value ?? "";
  if (m) {
    const target = parseFloat(m[2].replace(/,/g, ""));
    const v = interpolate(frame, [b.at + 4, b.at + 34], [0, target], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
    const dec = (m[2].split(".")[1] ?? "").length;
    shown = m[1] + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-IN")) + m[3];
  }
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", gap: 10, padding: 50 }}>
      {b.title && <Pop at={b.at}><div style={{ fontSize: 40, fontWeight: 900, color: C.mute }}>{b.title}</div></Pop>}
      <Pop at={b.at + 2}><div style={{ fontSize: 170, fontWeight: 900, color: C.blue, letterSpacing: -4, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{shown}</div></Pop>
      {b.subtitle && <Pop at={b.at + 12}><div style={{ fontSize: 44, fontWeight: 900, color: C.ink }}>{b.subtitle}</div></Pop>}
      {b.note && <Pop at={b.at + 22}><div style={{ marginTop: 10, fontSize: 30, fontWeight: 800, color: "#fff", background: C.red, borderRadius: 14, padding: "8px 22px" }}>{b.note}</div></Pop>}
    </AbsoluteFill>
  );
};

const Compare: React.FC<{ b: BoardData }> = ({ b }) => {
  const side = (s: { label: string; points: string[] } | undefined, good: boolean, at: number) => (
    <Pop at={at} style={{ flex: 1, borderRadius: 22, border: `3px solid ${good ? C.green : C.red}`, background: good ? C.good : C.bad, padding: "22px 26px", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: good ? C.green : C.red }}>{good ? "✓" : "✕"} {s?.label}</div>
      {(s?.points ?? []).map((p, i) => <div key={i} style={{ fontSize: 36, fontWeight: 800, color: C.ink }}>• {p}</div>)}
    </Pop>
  );
  return (
    <div style={{ padding: "34px 44px", height: "100%", display: "flex", flexDirection: "column" }}>
      <Heading b={b} />
      <div style={{ display: "flex", gap: 26, flex: 1, paddingBottom: 10 }}>
        {side(b.left, false, b.at + 4)}
        {side(b.right, true, b.at + 16)}
      </div>
    </div>
  );
};

const Code: React.FC<{ b: BoardData }> = ({ b }) => {
  const frame = useCurrentFrame();
  const code = b.code ?? "";
  const n = Math.round(interpolate(frame, [b.at + 6, b.at + 6 + code.length * 0.9], [0, code.length], clamp));
  return (
    <div style={{ padding: "30px 40px", height: "100%", display: "flex", flexDirection: "column" }}>
      <Heading b={b} />
      <div style={{ flex: 1, borderRadius: 20, background: "#14161f", padding: "26px 32px", fontFamily: "Menlo, monospace", fontSize: 32, lineHeight: 1.6, color: "#d6deeb", whiteSpace: "pre-wrap", overflow: "hidden", boxShadow: "inset 0 0 0 2px #2c2e40" }}>
        {code.slice(0, n)}<span style={{ opacity: frame % 30 < 15 ? 1 : 0, color: C.peach }}>▍</span>
      </div>
    </div>
  );
};

const Picture: React.FC<{ b: BoardData; slug: string }> = ({ b, slug }) => (
  <div style={{ padding: "30px 40px", height: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
    {b.title && <Heading b={b} />}
    <Pop at={b.at} style={{ flex: 1, width: "100%", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 0 }}>
      <Img src={staticFile(`yt/${slug}/${b.src}`)} style={{ maxWidth: "100%", maxHeight: b.caption ? 420 : 500, borderRadius: 18, boxShadow: "0 12px 40px rgba(20,32,74,.25)" }} />
    </Pop>
    {b.caption && <div style={{ fontSize: 30, fontWeight: 800, color: C.mute, marginTop: 12 }}>{b.caption}</div>}
  </div>
);

const Subscribe: React.FC<{ b: BoardData }> = ({ b }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.max(0, Math.sin((frame - b.at) / 6)) * 0.05;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 24 }}>
      <Pop at={b.at}><Img src={staticFile("kit-front/cut/face-open.png")} style={{ height: 210 }} /></Pop>
      <Pop at={b.at + 6}><div style={{ fontSize: 58, fontWeight: 900, color: C.ink, letterSpacing: -1, textAlign: "center" }}>{b.title ?? "Aise aur videos chahiye?"}</div></Pop>
      <Pop at={b.at + 12}><div style={{ background: C.red, color: "#fff", fontSize: 50, fontWeight: 900, borderRadius: 18, padding: "14px 54px", transform: `scale(${pulse})`, boxShadow: `0 14px 40px ${C.red}66` }}>▶ Subscribe</div></Pop>
      <div style={{ fontSize: 30, fontWeight: 800, color: C.mute }}>{b.handle ?? "@techonomics_in"}</div>
    </AbsoluteFill>
  );
};

export const BoardScene: React.FC<{ b: BoardData; slug: string }> = ({ b, slug }) => {
  switch (b.type) {
    case "title": return <Title b={b} />;
    case "checklist": return <Checklist b={b} />;
    case "list": return <List b={b} />;
    case "stat": return <Stat b={b} />;
    case "compare": return <Compare b={b} />;
    case "code": return <Code b={b} />;
    case "image": return <Picture b={b} slug={slug} />;
    case "subscribe": return <Subscribe b={b} />;
    case "ladder": case "flow": case "weights": case "checks": case "cards": { const D = DIAGRAMS[b.type]; return <D b={b} />; }
    default: return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontSize: 40, color: C.red }}>unknown board type "{b.type}"</AbsoluteFill>;
  }
};
