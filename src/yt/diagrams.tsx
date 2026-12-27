import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArrowRight, Check, LucideIcon, ChefHat, Cloud, Code, Cpu, Database, Download, FileText, Laptop, Lock, Package, Pencil, Play, ScrollText, Search, Share2, Shield, Store, Users, X } from "lucide-react";
import { BoardData, C } from "./boards";

// Diagram boards for explainers (drawn in code, theme colours from C, 1220x630 like every board).
//   ladder  {levels: [..], subs?: [..], active?: n, done?: true, question?: true}   3 rising steps, one lit
//   flow    {items: [{text, icon, dark?}]}            nodes joined by arrows, each appears at its item time
//   weights {title?, caption?}                        a grid of numbers that keeps changing (model weights)
//   checks  {title?, items: [{text, ok}]}             ✓ / ✗ rows
//   cards   {title?, items: [{title, text?, icon}]}   2–4 icon cards popping in one by one
// Item "at" in script.json is a line number (yt-make turns it into atFrame), so parts appear as they are spoken.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MONO = "'DM Mono', Menlo, monospace";
const ICONS: Record<string, LucideIcon> = {
  laptop: Laptop, cloud: Cloud, lock: Lock, file: FileText, download: Download, play: Play, search: Search, pencil: Pencil,
  share: Share2, database: Database, code: Code, cpu: Cpu, store: Store, package: Package, recipe: ScrollText, shield: Shield,
  users: Users, chef: ChefHat, check: Check,
};

type Item = { text?: string; title?: string; icon?: string; ok?: boolean; dark?: boolean; atFrame: number };
const usePop = (at: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 170 } });
};
const Head: React.FC<{ b: BoardData }> = ({ b }) =>
  b.title ? <div style={{ position: "absolute", left: 48, top: 30, fontSize: 46, fontWeight: 800, color: C.ink, letterSpacing: -0.5 }}>{b.title}</div> : null;

// ---- ladder: three rising steps ----
const Ladder: React.FC<{ b: BoardData & { levels?: string[]; subs?: string[]; active?: number; done?: boolean; question?: boolean } }> = ({ b }) => {
  const frame = useCurrentFrame();
  const levels = b.levels ?? [];
  const n = levels.length;
  const W = 330, H = 150, GAP = 40, RISE = 110;
  const x0 = (1220 - (n * W + (n - 1) * GAP)) / 2;
  return (
    <AbsoluteFill>
      <Head b={b} />
      {levels.map((name, i) => {
        const p = usePop(b.at + 4 + i * 6);
        const lit = b.active === i;
        const done = !!b.done;
        const top = 400 - i * RISE;
        return (
          <div key={i} style={{ position: "absolute", left: x0 + i * (W + GAP), top, width: W, height: H, boxSizing: "border-box", borderRadius: 22,
            background: lit ? C.blue : "#fff", border: `3px solid ${lit ? C.blue : C.ink}`, opacity: Math.min(1, p * 1.4),
            transform: `translateY(${(1 - p) * 30}px) scale(${lit ? 1.04 : 1})`, boxShadow: lit ? `0 0 0 8px ${C.rowActive}, 0 20px 40px rgba(22,34,77,.25)` : "0 12px 26px rgba(22,34,77,.14)",
            display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 24px", gap: 6 }}>
            <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: lit ? "rgba(255,255,255,.8)" : C.mute }}>LEVEL {i + 1}</div>
            <div style={{ fontSize: 40, fontWeight: 800, color: lit ? "#fff" : C.ink, whiteSpace: "nowrap" }}>{name}</div>
            {b.subs?.[i] && <div style={{ fontSize: 22, fontWeight: 700, color: lit ? "rgba(255,255,255,.9)" : C.mute }}>{b.subs[i]}</div>}
            {done && (
              <div style={{ position: "absolute", right: -16, top: -16, width: 46, height: 46, borderRadius: 99, background: C.green, display: "grid", placeItems: "center",
                transform: `scale(${interpolate(frame - b.at - 14 - i * 6, [0, 8], [0, 1], clamp)})` }}><Check size={28} color="#fff" strokeWidth={3.5} /></div>
            )}
          </div>
        );
      })}
      {/* the "how open?" arrow under the steps */}
      <div style={{ position: "absolute", left: x0, right: x0, top: 580, display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 22, color: C.mute, letterSpacing: 2 }}>
        <span>KAM OPEN</span><div style={{ flex: 1, height: 3, background: C.line }} /><ArrowRight size={26} color={C.mute} /><span>ZYADA OPEN</span>
      </div>
      {b.question && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontSize: 120, fontWeight: 900, color: C.peach,
          opacity: interpolate(frame - b.at, [10, 20], [0, 1], clamp) }}>?</div>
      )}
    </AbsoluteFill>
  );
};

// ---- flow: nodes joined by arrows ----
const Flow: React.FC<{ b: BoardData }> = ({ b }) => {
  const frame = useCurrentFrame();
  const items = (b.items ?? []) as Item[];
  const n = items.length;
  const W = n > 3 ? 230 : 290, AW = 70;
  const total = n * W + (n - 1) * AW;
  const x0 = (1220 - total) / 2;
  return (
    <AbsoluteFill>
      <Head b={b} />
      {items.map((it, i) => {
        const p = interpolate(frame - it.atFrame, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        const Icon = ICONS[it.icon ?? "file"] ?? FileText;
        const dark = it.dark;
        return (
          <React.Fragment key={i}>
            {i > 0 && (
              <div style={{ position: "absolute", left: x0 + i * (W + AW) - AW + 8, top: 330, width: AW - 16, display: "flex", alignItems: "center", opacity: p }}>
                <div style={{ flex: 1, height: 4, background: C.ink, transformOrigin: "left", transform: `scaleX(${p})` }} /><ArrowRight size={30} color={C.ink} style={{ marginLeft: -8 }} />
              </div>
            )}
            <div style={{ position: "absolute", left: x0 + i * (W + AW), top: 220, width: W, height: 230, boxSizing: "border-box", borderRadius: 24,
              background: dark ? "#15192b" : "#fff", border: `3px solid ${C.ink}`, opacity: p, transform: `translateY(${(1 - p) * 24}px)`,
              boxShadow: "0 14px 30px rgba(22,34,77,.16)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 16 }}>
              <Icon size={74} color={dark ? "#fff" : C.blue} strokeWidth={1.8} />
              <div style={{ fontSize: 30, fontWeight: 800, color: dark ? "#fff" : C.ink, textAlign: "center", lineHeight: 1.15 }}>{it.text}</div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// ---- weights: a grid of changing numbers inside a model box ----
const Weights: React.FC<{ b: BoardData }> = ({ b }) => {
  const frame = useCurrentFrame();
  const cols = 9, rows = 5;
  const p = usePop(b.at);
  const val = (i: number) => {
    const t = Math.floor((frame - b.at) / 5);
    const x = Math.sin(i * 12.9898 + t * 0.7 + i * t * 0.013) * 43758.5453;
    return ((x - Math.floor(x)) * 2 - 1).toFixed(2);
  };
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Head b={b} />
      <div style={{ marginTop: b.title ? 60 : 0, padding: "26px 30px", borderRadius: 26, border: `3px solid ${C.ink}`, background: "#fff", boxShadow: "0 18px 36px rgba(22,34,77,.16)",
        display: "grid", gridTemplateColumns: `repeat(${cols}, 96px)`, gap: 8, opacity: Math.min(1, p * 1.4), transform: `scale(${0.92 + 0.08 * p})` }}>
        {Array.from({ length: cols * rows }, (_, i) => {
          const v = val(i);
          const on = interpolate(frame - b.at - i * 0.6, [0, 6], [0, 1], clamp);
          return <div key={i} style={{ height: 50, borderRadius: 10, display: "grid", placeItems: "center", fontFamily: MONO, fontSize: 22, opacity: on,
            background: v.startsWith("-") ? C.bad : C.rowActive, color: C.ink }}>{v}</div>;
        })}
      </div>
      {b.caption && <div style={{ marginTop: 22, fontSize: 30, fontWeight: 800, color: C.mute }}>{b.caption}</div>}
    </AbsoluteFill>
  );
};

// ---- checks: ✓ / ✗ rows ----
const Checks: React.FC<{ b: BoardData }> = ({ b }) => {
  const frame = useCurrentFrame();
  const items = (b.items ?? []) as Item[];
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Head b={b} />
      <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: b.title ? 70 : 0, width: 760 }}>
        {items.map((it, i) => {
          const p = interpolate(frame - it.atFrame - i * 6, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, padding: "18px 28px", borderRadius: 20, background: "#fff",
              border: `3px solid ${it.ok ? C.green : C.red}`, opacity: Math.min(1, p * 1.3), transform: `translateX(${(1 - p) * -30}px)`, boxShadow: "0 10px 22px rgba(22,34,77,.1)" }}>
              <div style={{ width: 58, height: 58, borderRadius: 99, flex: "none", display: "grid", placeItems: "center", background: it.ok ? C.green : C.red }}>
                {it.ok ? <Check size={34} color="#fff" strokeWidth={3.5} /> : <X size={34} color="#fff" strokeWidth={3.5} />}
              </div>
              <div style={{ fontSize: 42, fontWeight: 800, color: C.ink, textDecoration: it.ok ? "none" : "line-through", textDecorationColor: C.red }}>{it.text}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---- cards: icon cards popping in ----
const Cards: React.FC<{ b: BoardData }> = ({ b }) => {
  const frame = useCurrentFrame();
  const items = (b.items ?? []) as Item[];
  const n = items.length;
  const W = n >= 4 ? 250 : 320;
  const cur = items.filter((it) => frame >= it.atFrame).length - 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Head b={b} />
      <div style={{ display: "flex", gap: 30, marginTop: b.title ? 70 : 0 }}>
        {items.map((it, i) => {
          const p = interpolate(frame - it.atFrame - (n >= 3 && items.every((x) => x.atFrame === items[0].atFrame) ? i * 8 : 0), [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.5)) });
          const Icon = ICONS[it.icon ?? "check"] ?? Check;
          const lit = i === cur && items.some((x) => x.atFrame !== items[0].atFrame);
          return (
            <div key={i} style={{ width: W, minHeight: 300, boxSizing: "border-box", borderRadius: 24, background: lit ? C.blue : "#fff", border: `3px solid ${lit ? C.blue : C.ink}`,
              padding: "28px 22px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, textAlign: "center", opacity: Math.min(1, p * 1.4),
              transform: `translateY(${(1 - p) * 40}px) rotate(${[-1.5, 1, -0.5, 1.5][i % 4]}deg)`, boxShadow: lit ? `0 0 0 8px ${C.rowActive}, 0 18px 34px rgba(22,34,77,.22)` : "0 14px 28px rgba(22,34,77,.14)" }}>
              <div style={{ width: 96, height: 96, borderRadius: 26, display: "grid", placeItems: "center", background: lit ? "rgba(255,255,255,.18)" : C.rowActive }}>
                <Icon size={56} color={lit ? "#fff" : C.blue} strokeWidth={1.8} />
              </div>
              <div style={{ fontSize: 40, fontWeight: 800, color: lit ? "#fff" : C.ink }}>{it.title}</div>
              {it.text && <div style={{ fontSize: 25, fontWeight: 700, color: lit ? "rgba(255,255,255,.9)" : C.mute, lineHeight: 1.3 }}>{it.text}</div>}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const DIAGRAMS: Record<string, React.FC<{ b: BoardData }>> = { ladder: Ladder as React.FC<{ b: BoardData }>, flow: Flow, weights: Weights, checks: Checks, cards: Cards };
