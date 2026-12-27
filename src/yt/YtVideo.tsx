import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Freeze, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Nunito";
import { KitDesk, Cue, Expr } from "../YtStudio2";
import { BoardScene, BoardData, setBoardTheme } from "./boards";
import { PopOutScene } from "./popout";
import { ClaudeApp, ClaudeData } from "./claudeapp";
import { StepBadge, StepData, StepList } from "./steps";

// Reusable YouTube studio video. Everything comes from public/yt/<slug>/video.json, made by
//   python3 scripts/yt-make.py <slug>        (from yt/<slug>/script.json; see .claude/skills/yt-video/SKILL.md)
// Render: npx remotion render src/index.ts YtVideo out/yt/<slug>.mp4 --props='{"slug":"<slug>"}'

const { fontFamily } = loadFont("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
const BOARD = { left: 590, top: 165, width: 1220, height: 630 }; // content area inside the room's board
const CARD = { left: 548, top: 132, width: 1306, height: 690 };  // dark card covering the room's white board
const CAPTIONS = { left: 600, width: 1200, top: 958 };
const SCREEN_CAPTIONS = { left: 40, width: 1260, top: 958 }; // screen scenes: left of the avatar cam
const CAM = { right: 40, bottom: 40, w: 560, h: 315 };         // avatar cam box in screen scenes (16:9)

export type Word = { text: string; start: number; end: number; line: number };
export type VideoData = {
  slug: string; title: string; fps: number; frames: number; audio: boolean;
  words: Word[]; loudness: number[]; visemes: Cue[]; poses: [number, string][]; faces: Expr[]; boards: BoardData[];
  scenes?: Scene[];
  steps?: StepData;
  lines?: { start: number; end: number; caption: string }[];
  titles?: { at: number; text: string }[];
  stepLabel?: string | null; stepTotal?: number | null; doneLabel?: string | null;
};
export type Scene = { at: number; kind: "screen" | "studio" | "popout" | "claude"; claude?: ClaudeData; src?: string; from?: number; speed?: number; clipFrames?: number;
  apps?: string[]; focus?: [number, string][]; headline?: string; highlight?: string };
export type YtVideoProps = { slug: string; data?: VideoData };

export const calcYtVideo: CalculateMetadataFunction<YtVideoProps> = async ({ props }) => {
  const res = await fetch(staticFile(`yt/${props.slug}/video.json`));
  if (!res.ok) throw new Error(`no public/yt/${props.slug}/video.json — run: python3 scripts/yt-make.py ${props.slug}`);
  const data: VideoData = await res.json();
  return { durationInFrames: data.frames, fps: data.fps, props: { ...props, data } };
};

// 3-4 words at a time, the current word in peach; a group never spans two script lines
const Captions: React.FC<{ words: Word[]; box?: typeof CAPTIONS }> = ({ words, box = CAPTIONS }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const groups = React.useMemo(() => {
    const g: number[][] = [];
    let cur: number[] = [];
    words.forEach((w, i) => {
      if (cur.length && words[cur[0]].line !== w.line) { g.push(cur); cur = []; }
      cur.push(i);
      if (cur.length >= 4 || /[.,:?!।]$/.test(w.text)) { g.push(cur); cur = []; }
    });
    if (cur.length) g.push(cur);
    return g;
  }, [words]);
  const gi = groups.findIndex((g, k) => t >= words[g[0]].start - 0.05 && t < (k + 1 < groups.length ? words[groups[k + 1][0]].start - 0.05 : Infinity) && t < words[g[g.length - 1]].end + 0.6);
  if (gi < 0) return null;
  const g = groups[gi];
  const p = spring({ frame: frame - Math.round((words[g[0]].start - 0.05) * fps), fps, config: { damping: 14, stiffness: 300 } });
  return (
    <div style={{ position: "absolute", ...box, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 14, padding: "10px 28px", borderRadius: 20, background: "rgba(7,12,31,0.85)", border: "3px solid #3355c4", fontSize: 44, fontWeight: 900, transform: `scale(${0.92 + 0.08 * p})` }}>
        {g.map((i) => {
          const w = words[i];
          const on = t >= w.start && t < w.end + 0.05;
          return <span key={i} style={{ color: on ? "#f0a07e" : t >= w.start ? "#fff" : "rgba(255,255,255,.5)" }}>{w.text.replace(/[.,:।]$/, "")}</span>;
        })}
      </div>
    </div>
  );
};

// the current board scene, sliding in when it changes
const Board: React.FC<{ boards: BoardData[]; slug: string }> = ({ boards, slug }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cur = boards.filter((b) => frame >= b.at).pop();
  const card = <div style={{ position: "absolute", ...CARD, borderRadius: 30, background: "linear-gradient(180deg, #23283b, #1a1e2d)", boxShadow: "inset 0 0 0 2px rgba(255,255,255,.06)" }} />;
  if (!cur) return card;
  const p = spring({ frame: frame - cur.at, fps, config: { damping: 15, stiffness: 150 } });
  return (
    <>{card}<div style={{ position: "absolute", ...BOARD, borderRadius: 26, overflow: "hidden" }}>
      <div key={cur.at} style={{ position: "absolute", inset: 0, opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 60}px)` }}>
        <BoardScene b={cur} slug={slug} />
      </div>
    </div></>
  );
};

// SCREEN scene: the recording big, the talking avatar in a framed cam box bottom-right (same room, cam framing).
// The clip starts at the scene's start; if the narration runs longer than the clip, its last frame is held.
const ScreenScene: React.FC<{ sc: Scene; slug: string; data: VideoData; until: number }> = ({ sc, slug, data, until }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - sc.at, fps, config: { damping: 16, stiffness: 160 } });
  const clipFrames = sc.clipFrames ?? until - sc.at;
  const video = <OffthreadVideo src={staticFile(`yt/${slug}/${sc.src}`)} startFrom={Math.round((sc.from ?? 0) * fps)} playbackRate={sc.speed ?? 1} muted style={{ width: "100%", height: "100%", objectFit: "contain", background: "#000", filter: "brightness(0.86)" }} />;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 20%, #23275e, #0b0f2a 70%)" }}>
      <div style={{ position: "absolute", left: 40, top: 28, width: 1552, height: 873, borderRadius: 22, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,.6), 0 0 0 3px rgba(80,140,255,.5)", opacity: Math.min(1, p * 1.3), transform: `scale(${0.96 + 0.04 * p})` }}>
        {sc.kind === "claude" && sc.claude ? <div style={{ transform: `scale(${1552 / 1584})`, transformOrigin: "0 0" }}><ClaudeApp data={sc.claude} /></div> : (
          <>
            <Sequence from={sc.at} durationInFrames={Math.max(1, Math.min(clipFrames, until - sc.at))} layout="none">{video}</Sequence>
            {frame - sc.at >= clipFrames && <Freeze frame={Math.max(0, clipFrames - 1)}>{video}</Freeze>}
          </>
        )}
      </div>
      {/* avatar cam: the studio, cam framing, scaled into the box */}
      <div style={{ position: "absolute", right: CAM.right, bottom: CAM.bottom, width: CAM.w, height: CAM.h, borderRadius: 22, overflow: "hidden", boxShadow: "0 16px 40px rgba(0,0,0,.6), 0 0 0 5px #3355c4", transform: `translateY(${(1 - p) * 40}px)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${CAM.w / 1920})`, transformOrigin: "0 0" }}>
          <div style={{ position: "absolute", inset: 0, transformOrigin: "565px 650px", transform: "translate(395px, -110px) scale(1.7)" }}>
            <KitDesk poses={data.poses} loudness={data.loudness} exprs={data.faces} visemes={data.visemes} cam />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const YtVideo: React.FC<YtVideoProps> = ({ slug, data }) => {
  setBoardTheme("dark");
  const frame = useCurrentFrame();
  if (!data) return null;
  const scenes = data.scenes ?? [];
  const i = scenes.filter((s) => frame >= s.at).length - 1;
  const sc = i >= 0 ? scenes[i] : undefined;
  const until = i + 1 < scenes.length ? scenes[i + 1].at : data.frames;
  const screen = sc?.kind === "screen" || sc?.kind === "claude";
  return (
    <AbsoluteFill style={{ fontFamily, color: "#fff" }}>
      {screen ? (
        <ScreenScene sc={sc!} slug={slug} data={data} until={until} />
      ) : sc?.kind === "popout" ? (
        <PopOutScene pop={{ at: sc.at, apps: sc.apps ?? [], focus: sc.focus, headline: sc.headline, highlight: sc.highlight }} poses={data.poses} loudness={data.loudness} visemes={data.visemes} exprs={data.faces} />
      ) : (
        <>
          <KitDesk poses={data.poses} loudness={data.loudness} exprs={data.faces} visemes={data.visemes} />
          <Board boards={data.boards} slug={slug} />
        </>
      )}
      {data.steps && data.steps.steps.length > 0 && (
        <>
          {screen ? <StepList d={data.steps} /> : <StepBadge d={data.steps} />}
        </>
      )}
      <Captions words={data.words} box={screen ? SCREEN_CAPTIONS : CAPTIONS} />
      {data.audio && <Audio src={staticFile(`yt/${slug}/voice.wav`)} />}
    </AbsoluteFill>
  );
};
