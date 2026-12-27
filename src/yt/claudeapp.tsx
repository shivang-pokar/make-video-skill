import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { siClaude } from "simple-icons";
import { ArrowUp, Folder, Laptop, MousePointer2, Plus } from "lucide-react";

// Animated Claude desktop app (Code tab), drawn in code instead of screen-recorded (owner's idea, like Reel 11):
// no real sessions, names or usage banners can ever show. Fills the 1584x891 screen frame of a screen scene.
//   script.json line:  "claude": { "prompt": "Mere avatar ... banao", "at": "magic",
//                                  "reply": ["Theek hai, template bana raha hoon."], "tools": [["Write", "src/yt/YtVideo.tsx", 120]],
//                                  "done": "Template ready. npx remotion studio se preview dekho." }
// Consecutive "claude" lines are one session: earlier turns stay in the chat and scroll up.

export type ClaudeTurn = { at: number; prompt: string; reply?: string[]; tools?: [string, string, number?][]; done?: string };
export type ClaudeData = { folder?: string; title?: string; turns: ClaudeTurn[]; setup?: number; pick?: number };
// setup (frame): the first-time steps, animated: click the Code tab, click "Select folder", pick the folder, Open.

const W = 1584, H = 891;
const C = { bg: "#262624", side: "#1f1e1c", panel: "#30302d", line: "#3d3c38", text: "#f2f0e8", mute: "#a6a399", dim: "#7c7a72", orange: `#${siClaude.hex}`, green: "#7bc47f", blue: "#79a7f2" };
const FONT = "-apple-system, 'SF Pro Text', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const MONO = "'SF Mono', Menlo, Monaco, monospace";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SIDE = 270, TOP = 52;
// the avatar cam covers the frame from x=1280, y=697: chat and input stay left of it
const INPUT = { left: SIDE + 60, right: 340, bottom: 34, h: 124 };
const SEND = { x: W - INPUT.right - 44, y: H - INPUT.bottom - 36 };
const FIELD = { x: SIDE + 200, y: H - INPUT.bottom - INPUT.h + 40 };

// per-turn timing (frames from turn.at)
const timing = (t: ClaudeTurn) => {
  const typeFrom = 14;
  const typeTo = typeFrom + Math.min(44, Math.max(18, t.prompt.length * 0.7));
  const send = typeTo + 6;
  const think = send + 4;
  const replyFrom = think + 14;
  const reply = t.reply ?? [];
  const lineStarts: number[] = [];
  let k = replyFrom;
  for (const r of reply) { lineStarts.push(k); k += Math.min(40, Math.max(12, r.length / 2.5)) + 6; }
  const toolStarts = (t.tools ?? []).map((_, j) => k + j * 14);
  const doneAt = k + (t.tools?.length ?? 0) * 14 + 10;
  return { typeFrom, typeTo, send, think, replyFrom, lineStarts, toolStarts, doneAt };
};

const ClaudeMark: React.FC<{ size: number; spin?: number }> = ({ size, spin = 0 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} style={{ transform: `rotate(${spin}deg)`, flexShrink: 0 }}><path d={siClaude.path} fill={C.orange} /></svg>
);

const Caret: React.FC = () => {
  const f = useCurrentFrame();
  return <span style={{ display: "inline-block", width: 2.5, height: 26, marginLeft: 2, verticalAlign: "-5px", background: Math.floor(f / 9) % 2 ? "transparent" : C.text }} />;
};

const typed = (text: string, frame: number, from: number, to: number) => text.slice(0, Math.floor(interpolate(frame, [from, to], [0, text.length], clamp)));

// fades + rises in at `at`
const Rise: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  if (f < at) return null;
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>{children}</div>;
};

const Turn: React.FC<{ t: ClaudeTurn; last: boolean }> = ({ t, last }) => {
  const f = useCurrentFrame() - t.at;
  const T = timing(t);
  if (f < T.send) return null;
  const thinking = last && f >= T.think && f < T.replyFrom;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <Rise at={t.at + T.send}>
        <div style={{ alignSelf: "flex-end", display: "flex", justifyContent: "flex-end" }}>
          <div style={{ maxWidth: 760, background: C.panel, borderRadius: 18, padding: "14px 20px", fontSize: 27, lineHeight: 1.4 }}>{t.prompt}</div>
        </div>
      </Rise>
      {thinking && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 22, color: C.mute }}>
          <ClaudeMark size={26} spin={f * 6} /> <span style={{ opacity: 0.6 + 0.4 * Math.sin(f / 4) }}>Thinking…</span>
        </div>
      )}
      {(t.reply ?? []).map((r, j) => f >= T.lineStarts[j] && (
        <div key={j} style={{ display: "flex", gap: 14, fontSize: 27, lineHeight: 1.45 }}>
          {j === 0 ? <ClaudeMark size={26} /> : <div style={{ width: 26, flexShrink: 0 }} />}
          <div>{typed(r, f, T.lineStarts[j], T.lineStarts[j] + Math.min(40, Math.max(12, r.length / 2.5)))}</div>
        </div>
      ))}
      {(t.tools ?? []).map(([verb, path, n], j) => (
        <Rise key={j} at={t.at + T.toolStarts[j]}>
          <div style={{ marginLeft: 40, display: "flex", alignItems: "center", gap: 12, fontSize: 23, fontFamily: MONO, background: "#2c2c29", border: `1.5px solid ${C.line}`, borderRadius: 12, padding: "9px 16px", width: "fit-content" }}>
            <span style={{ width: 9, height: 9, borderRadius: 9, background: C.green }} />
            <b style={{ color: C.text }}>{verb}</b><span style={{ color: C.blue }}>{path}</span>
            {n ? <span style={{ color: C.green }}>+{n}</span> : null}
          </div>
        </Rise>
      ))}
      {t.done && (
        <Rise at={t.at + T.doneAt}>
          <div style={{ display: "flex", gap: 14, fontSize: 27, lineHeight: 1.45 }}><div style={{ width: 26 }} /><div>{t.done}</div></div>
        </Rise>
      )}
    </div>
  );
};

// setup animation layout + timing (frames from data.setup)
const TAB = { chat: { x: 150, y: 26 }, code: { x: 228, y: 26 } };
const CHIP = { x: INPUT.left + 290, y: H - INPUT.bottom - 32 };
const PICK = { left: 540, top: 200, w: 560, h: 400 };
const ROW = (i: number) => ({ x: PICK.left + 170, y: PICK.top + 95 + i * 54 });
const OPEN = { x: PICK.left + PICK.w - 80, y: PICK.top + PICK.h - 42 };
const S = { codeClick: 18, chipClick: 46, pickOpen: 50, rowClick: 70, openClick: 90, done: 94 };
const PICK_ROWS = ["Desktop", "Documents", "Downloads"];

// cursor path: setup clicks, then for each turn to the input, click; then to send, click
const Cursor: React.FC<{ turns: ClaudeTurn[]; setup?: number; pickOff: number; folderRow: number }> = ({ turns, setup, pickOff, folderRow }) => {
  const frame = useCurrentFrame();
  const t0 = setup ?? (turns[0]?.at ?? 0);
  const keys: [number, number, number][] = [[t0 - 20, W * 0.62, H * 0.45]];
  const clicks: number[] = [];
  if (setup !== undefined) {
    const r = ROW(folderRow);
    keys.push([setup, W * 0.62, H * 0.45], [setup + S.codeClick - 2, TAB.code.x, TAB.code.y], [setup + S.codeClick + 14, W * 0.5, H * 0.55], [setup + pickOff + S.chipClick - 16, W * 0.5, H * 0.55],
      [setup + pickOff + S.chipClick - 2, CHIP.x, CHIP.y], [setup + pickOff + S.rowClick - 2, r.x, r.y], [setup + pickOff + S.openClick - 2, OPEN.x, OPEN.y], [setup + pickOff + S.done + 20, W * 0.58, H * 0.5]);
    clicks.push(setup + S.codeClick, setup + pickOff + S.chipClick, setup + pickOff + S.rowClick, setup + pickOff + S.openClick);
  }
  for (const t of turns) {
    const T = timing(t);
    keys.push([t.at, keys[keys.length - 1][1], keys[keys.length - 1][2]], [t.at + 12, FIELD.x, FIELD.y]);
    keys.push([t.at + T.typeTo, FIELD.x, FIELD.y], [t.at + T.send, SEND.x, SEND.y], [t.at + T.send + 30, W * 0.66, H * 0.62]);
    clicks.push(t.at + 12, t.at + T.send);
  }
  const ts = keys.map((k) => k[0]);
  const x = interpolate(frame, ts, keys.map((k) => k[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const y = interpolate(frame, ts, keys.map((k) => k[2]), { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const c = clicks.find((t) => frame >= t && frame < t + 12);
  const r = c === undefined ? 0 : (frame - c) / 12;
  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: 30 }}>
      {c !== undefined && <div style={{ position: "absolute", left: -30, top: -30, width: 60, height: 60, borderRadius: 99, border: `4px solid ${C.orange}`, opacity: 1 - r, transform: `scale(${0.4 + r})` }} />}
      <MousePointer2 size={40} fill="#fff" color="#111" strokeWidth={2} style={{ transform: `scale(${c !== undefined && r < 0.4 ? 0.85 : 1})` }} />
    </div>
  );
};

export const ClaudeApp: React.FC<{ data: ClaudeData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const folder = data.folder ?? "my-yt-channel";
  const turns = data.turns;
  const cur = turns.filter((t) => frame >= t.at).pop() ?? turns[0];
  const T = cur ? timing(cur) : undefined;
  const f = cur ? frame - cur.at : -1;
  const typing = !!T && f >= T.typeFrom - 4 && f < T.send;
  const inputText = typing && cur && T ? typed(cur.prompt, f, T.typeFrom, T.typeTo) : "";
  const ready = !!T && f >= T.typeTo && f < T.send + 2;
  // setup state
  const su0 = data.setup === undefined ? Infinity : frame - data.setup;
  // folder steps start at data.pick (synced to "folder choose karo"), else right after the Code tab
  const pickOff = data.setup !== undefined && data.pick !== undefined ? Math.max(0, data.pick - data.setup - S.chipClick + 8) : 0;
  const codeTab = su0 >= S.codeClick + 2;
  const su = su0 - pickOff;
  const picker = su >= S.pickOpen && su < S.done;
  const rowOn = su >= S.rowClick;
  const folderSet = su >= S.done;
  const folderRow = PICK_ROWS.length;
  const started = turns.some((t) => frame >= t.at + timing(t).send);
  return (
    <div style={{ position: "absolute", inset: 0, width: W, height: H, background: C.bg, color: C.text, fontFamily: FONT, overflow: "hidden" }}>
      {/* title bar */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: TOP, display: "flex", alignItems: "center", borderBottom: `1.5px solid ${C.line}`, fontSize: 19, color: C.mute }}>
        <div style={{ display: "flex", gap: 9, marginLeft: 20 }}>{["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 9, background: c }} />)}</div>
        <div style={{ position: "absolute", left: 104, display: "flex", gap: 4, padding: 4, borderRadius: 12, background: C.side, fontSize: 17, fontWeight: 600 }}>
          {(["Chat", "Code"] as const).map((t) => {
            const on = t === "Code" ? codeTab : !codeTab;
            return <div key={t} style={{ padding: "5px 16px", borderRadius: 9, background: on ? C.panel : "transparent", color: on ? C.text : C.dim }}>{t}</div>;
          })}
        </div>
        <div style={{ marginLeft: SIDE + 20, color: C.text, fontWeight: 600 }}>{started ? data.title ?? "YouTube video template" : "New session"}</div>
      </div>
      {/* sidebar: only this demo session */}
      <div style={{ position: "absolute", left: 0, top: TOP, bottom: 0, width: SIDE, background: C.side, borderRight: `1.5px solid ${C.line}`, padding: "18px 14px", boxSizing: "border-box", fontSize: 19 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: C.panel, fontWeight: 600 }}><Plus size={20} /> New session</div>
        <div style={{ color: C.dim, fontSize: 16, margin: "22px 12px 10px" }}>{folderSet ? folder : "Recents"}</div>
        <div style={{ padding: "9px 12px", borderRadius: 10, background: started ? "#3a3935" : "transparent", color: started ? C.text : C.dim, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {started ? data.title ?? "YouTube video template" : "New session"}
        </div>
      </div>
      {/* chat */}
      {!started ? (
        <div style={{ position: "absolute", left: SIDE, right: 300, top: 220, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <ClaudeMark size={64} />
          <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 44 }}>{codeTab ? "What should we build?" : "How can I help you today?"}</div>
        </div>
      ) : (
        <div style={{ position: "absolute", left: SIDE + 60, right: 340, top: TOP + 20, bottom: INPUT.bottom + INPUT.h + 24, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 34, overflow: "hidden" }}>
          {turns.map((t, k) => <Turn key={k} t={t} last={t === cur} />)}
        </div>
      )}
      {/* input */}
      <div style={{ position: "absolute", left: INPUT.left, right: INPUT.right, bottom: INPUT.bottom, height: INPUT.h, boxSizing: "border-box", background: C.panel, border: `1.5px solid ${typing ? "#5b5a55" : C.line}`, borderRadius: 20, padding: "18px 22px" }}>
        <div style={{ fontSize: 26, color: inputText ? C.text : C.dim, whiteSpace: "nowrap", overflow: "hidden" }}>
          {inputText || "Describe a task or ask a question"}{typing && <Caret />}
        </div>
        <div style={{ position: "absolute", left: 18, right: 16, bottom: 12, display: "flex", alignItems: "center", gap: 18, fontSize: 17, color: C.mute }}>
          <Plus size={20} />
          <span style={{ display: "flex", alignItems: "center", gap: 7 }}><Laptop size={18} /> This computer</span>
          <span style={{ display: "flex", alignItems: "center", gap: 7, color: folderSet ? C.text : C.mute, padding: "4px 10px", margin: "-4px -10px", borderRadius: 9,
            background: su >= S.chipClick - 4 && su < S.done ? "#45443f" : "transparent" }}><Folder size={18} fill={C.blue} color={C.blue} /> {folderSet ? folder : "Select folder"}</span>
          <div style={{ flex: 1 }} />
          <div style={{ width: 40, height: 40, borderRadius: 12, display: "grid", placeItems: "center", background: ready ? C.orange : "#3a3935" }}><ArrowUp size={22} strokeWidth={3} color={ready ? "#fff" : C.dim} /></div>
        </div>
      </div>
      {picker && (
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.35)", zIndex: 20 }}>
          <div style={{ position: "absolute", left: PICK.left, top: PICK.top, width: PICK.w, height: PICK.h, boxSizing: "border-box", background: "#2f2f2c", border: `1.5px solid ${C.line}`,
            borderRadius: 16, boxShadow: "0 24px 60px rgba(0,0,0,.5)", padding: "20px 24px", opacity: interpolate(su, [S.pickOpen, S.pickOpen + 6], [0, 1], clamp) }}>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 18 }}>Select folder</div>
            {[...PICK_ROWS, folder].map((n, i) => {
              const sel = i === folderRow && rowOn;
              return (
                <div key={n} style={{ display: "flex", alignItems: "center", gap: 12, height: 54, padding: "0 14px", borderRadius: 10, fontSize: 21,
                  background: sel ? "#2f5fb8" : "transparent", color: sel ? "#fff" : C.text, fontWeight: i === folderRow ? 700 : 400 }}>
                  <Folder size={24} fill={C.blue} color={C.blue} /> {n}
                </div>
              );
            })}
            <div style={{ position: "absolute", right: 24, bottom: 20, display: "flex", gap: 12, fontSize: 19, fontWeight: 600 }}>
              <div style={{ padding: "8px 20px", borderRadius: 9, background: "#45443f" }}>Cancel</div>
              <div style={{ padding: "8px 26px", borderRadius: 9, background: rowOn ? "#2f6fe0" : "#45443f", color: rowOn ? "#fff" : C.dim }}>Open</div>
            </div>
          </div>
        </div>
      )}
      <Cursor turns={turns} setup={data.setup} pickOff={pickOff} folderRow={folderRow} />
    </div>
  );
};
