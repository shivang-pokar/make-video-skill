import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Check } from "lucide-react";

// Step tracker (owner: "show all steps somewhere: this many steps, these are done").
//   script.json: "step": "Avatar" on the line where a step starts; "steps_done": true on the line after the last step.
//   - StepIntro: when a step starts, a roadmap card for ~2.3 s: every step, done ones ticked, the current one glowing.
//   - StepBadge: always top-right once the steps begin: "Step 3/8 · Studio" + dots.
//   - StepList: in screen scenes, the full list in the free column right of the recording (above the avatar cam).

export type StepData = { steps: { at: number; title: string }[]; doneAt?: number };

const BLUE = "#4f8cff", GREEN = "#3ecf8e", INK = "#eef2ff", MUTE = "#7f8bb3", CARD = "rgba(14,20,48,.92)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INTRO = 70; // frames the roadmap card stays

const stateAt = (frame: number, d: StepData) => {
  const cur = d.steps.filter((s) => frame >= s.at).length - 1; // -1 = not started
  const allDone = d.doneAt !== undefined && frame >= d.doneAt;
  return { cur: allDone ? d.steps.length : cur, allDone };
};

const Dot: React.FC<{ n: number; state: "done" | "cur" | "todo"; size: number; pulse?: number }> = ({ n, state, size, pulse = 0 }) => (
  <div style={{ width: size, height: size, borderRadius: size, flexShrink: 0, display: "grid", placeItems: "center", fontSize: size * 0.48, fontWeight: 900,
    background: state === "done" ? GREEN : state === "cur" ? BLUE : "rgba(255,255,255,.08)", color: state === "todo" ? MUTE : "#fff",
    border: state === "todo" ? "2px solid rgba(255,255,255,.18)" : "none",
    boxShadow: state === "cur" ? `0 0 ${14 + 10 * pulse}px rgba(79,140,255,.8)` : "none" }}>
    {state === "done" ? <Check size={size * 0.58} strokeWidth={3.6} /> : n}
  </div>
);

export const StepIntro: React.FC<{ d: StepData }> = ({ d }) => {
  const frame = useCurrentFrame();
  const events = [...d.steps.map((s, i) => ({ at: s.at, i })), ...(d.doneAt !== undefined ? [{ at: d.doneAt, i: d.steps.length }] : [])];
  const ev = events.filter((e) => frame >= e.at && frame < e.at + INTRO).pop();
  if (!ev) return null;
  const t = frame - ev.at;
  const p = interpolate(t, [0, 10, INTRO - 10, INTRO], [0, 1, 1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const tick = interpolate(t, [8, 22], [0, 1], clamp); // the previous step turns green during the card
  const n = d.steps.length;
  const all = ev.i >= n;
  return (
    <AbsoluteFill style={{ background: `rgba(4,7,20,${0.55 * p})`, zIndex: 50 }}>
      <div style={{ position: "absolute", left: 160, right: 160, top: 300, height: 400, borderRadius: 32, background: CARD, border: "2px solid rgba(79,140,255,.45)",
        boxShadow: "0 30px 80px rgba(0,0,0,.6)", opacity: p, transform: `scale(${0.94 + 0.06 * p})`, padding: "44px 60px", boxSizing: "border-box" }}>
        <div style={{ textAlign: "center", fontSize: 30, fontWeight: 900, letterSpacing: 4, color: all ? GREEN : BLUE }}>{all ? "SAB STEPS DONE" : `STEP ${ev.i + 1} / ${n}`}</div>
        <div style={{ textAlign: "center", fontSize: 64, fontWeight: 900, color: INK, marginTop: 6 }}>{all ? `${n} steps, ek video ✓` : d.steps[ev.i].title}</div>
        {/* roadmap */}
        <div style={{ position: "absolute", left: 70, right: 70, top: 230, display: "flex", justifyContent: "space-between" }}>
          <div style={{ position: "absolute", left: 40, right: 40, top: 38, height: 6, borderRadius: 6, background: "rgba(255,255,255,.12)" }} />
          <div style={{ position: "absolute", left: 40, top: 38, height: 6, borderRadius: 6, background: GREEN,
            width: `calc((100% - 80px) * ${Math.min(1, Math.max(0, (ev.i - 1 + tick) / (n - 1)))})` }} />
          {d.steps.map((s, i) => {
            const st = i < ev.i - 1 || (i === ev.i - 1 && tick >= 1) || all ? "done" : i === ev.i ? "cur" : i === ev.i - 1 ? "cur" : "todo";
            return (
              <div key={i} style={{ position: "relative", width: 150, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <Dot n={i + 1} state={st} size={82} pulse={Math.sin(frame / 5) * 0.5 + 0.5} />
                <div style={{ fontSize: 24, fontWeight: 800, color: st === "todo" ? MUTE : INK, whiteSpace: "nowrap" }}>{s.title}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const StepBadge: React.FC<{ d: StepData }> = ({ d }) => {
  const frame = useCurrentFrame();
  const { cur, allDone } = stateAt(frame, d);
  if (cur < 0) return null;
  const n = d.steps.length;
  const p = interpolate(frame - d.steps[0].at, [0, 12], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", right: 24, top: 24, width: 272, boxSizing: "border-box", padding: "12px 16px", borderRadius: 18, background: CARD,
      border: "1.5px solid rgba(79,140,255,.45)", boxShadow: "0 10px 30px rgba(0,0,0,.45)", opacity: p, zIndex: 40 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 20, fontWeight: 900, color: INK }}>
        <span style={{ color: allDone ? GREEN : BLUE }}>{allDone ? "Done ✓" : `Step ${cur + 1}/${n}`}</span>
        <span style={{ fontSize: 19, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 150 }}>{allDone ? `${n}/${n} steps` : d.steps[cur].title}</span>
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
        {d.steps.map((_, i) => <div key={i} style={{ flex: 1, height: 7, borderRadius: 7, background: i < cur || allDone ? GREEN : i === cur ? BLUE : "rgba(255,255,255,.14)" }} />)}
      </div>
    </div>
  );
};

// full roadmap for screen scenes: ONE panel in the free column right of the recording (x 1616..1896), from the top
// down to the avatar cam: header "Step 3 / 8" + progress, then a vertical timeline (dots joined by a line).
export const StepList: React.FC<{ d: StepData }> = ({ d }) => {
  const frame = useCurrentFrame();
  const { cur, allDone } = stateAt(frame, d);
  if (cur < 0) return null;
  const n = d.steps.length;
  const ROW = 64;
  const pulse = Math.sin(frame / 6) * 0.5 + 0.5;
  return (
    <div style={{ position: "absolute", right: 24, top: 28, width: 256, height: 666, boxSizing: "border-box", padding: "20px 18px", borderRadius: 22,
      background: "linear-gradient(180deg, rgba(20,28,66,.96), rgba(12,17,44,.96))", border: "1.5px solid rgba(79,140,255,.35)",
      boxShadow: "0 16px 40px rgba(0,0,0,.5)", zIndex: 41 }}>
      <div style={{ fontSize: 15, fontWeight: 900, letterSpacing: 3, color: MUTE }}>{allDone ? "ROADMAP" : "STEP"}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 2 }}>
        <span style={{ fontSize: 40, fontWeight: 900, color: allDone ? GREEN : INK }}>{allDone ? n : cur + 1}</span>
        <span style={{ fontSize: 22, fontWeight: 800, color: MUTE }}>/ {n}{allDone ? " done" : ""}</span>
      </div>
      <div style={{ height: 6, borderRadius: 6, background: "rgba(255,255,255,.1)", marginTop: 10, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${((allDone ? n : cur + 0.5) / n) * 100}%`, borderRadius: 6, background: `linear-gradient(90deg, ${GREEN}, ${BLUE})` }} />
      </div>
      <div style={{ position: "relative", marginTop: 22 }}>
        {/* timeline line: green up to the current step */}
        <div style={{ position: "absolute", left: 15, top: 16, width: 3, height: (n - 1) * ROW, background: "rgba(255,255,255,.12)", borderRadius: 3 }} />
        <div style={{ position: "absolute", left: 15, top: 16, width: 3, height: Math.max(0, Math.min(n - 1, allDone ? n - 1 : cur)) * ROW, background: GREEN, borderRadius: 3 }} />
        {d.steps.map((s, i) => {
          const st = i < cur || allDone ? "done" : i === cur ? "cur" : "todo";
          return (
            <div key={i} style={{ position: "relative", height: ROW, display: "flex", alignItems: "flex-start", gap: 14 }}>
              <Dot n={i + 1} state={st} size={33} pulse={pulse} />
              <div style={{ paddingTop: 3, fontSize: st === "cur" ? 23 : 20, fontWeight: st === "cur" ? 900 : 700, color: st === "todo" ? MUTE : st === "cur" ? "#fff" : "#c9d3f2", whiteSpace: "nowrap" }}>
                {s.title}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
