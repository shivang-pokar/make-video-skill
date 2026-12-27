import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Nunito";
import { Creator, Pose } from "./Stage";
import { Lesson, Subscribe, Captions, lessonPoses, lineStart, loudness1 } from "./YtDesk1";

// YouTube STUDIO look (16:9), built in layers:
//   1. public/studio/bg-room.png   — empty studio from ChatGPT (shelf, robot, "T" frame, lamp, chair, big board, desk)
//   2. the avatar                  — seated-* poses (public/avatar-poses), talking mouth, pose changes
//   3. public/studio/prop-*.png    — laptop, boom mic, mug (ChatGPT, cut out with scripts/cutout.swift)
//   4. code                        — the lesson inside the board, captions on the desk
// The avatar sits in the narrow left zone (~28%); the board gets the rest.

const { fontFamily } = loadFont("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });

const AV = { left: 70, top: 335, width: 470 }; // avatar box; hands land on the desk (~y 990)
const BOARD = { left: 590, top: 165, width: 1220, height: 630 }; // inside the board's light area, under its title bar

const Prop: React.FC<{ src: string; left: number; top: number; width: number; flip?: boolean }> = ({ src, left, top, width, flip }) => (
  <Img src={staticFile(`studio/${src}`)} style={{ position: "absolute", left, top, width, transform: flip ? "scaleX(-1)" : undefined }} />
);

// Steam-free props; a tiny bob on the mug steam is not worth it. Laptop, mic and mug sit in front of the avatar.
const Room: React.FC<{ poses: Pose[]; loudness: number[] }> = ({ poses, loudness }) => (
  <>
    <Img src={staticFile("studio/bg-room.png")} style={{ position: "absolute", inset: 0, width: 1920, height: 1080 }} />
    {/* soft warm light behind the avatar so he sits in the room, not on top of it */}
    <div style={{ position: "absolute", left: 20, top: 330, width: 580, height: 580, borderRadius: 999, background: "radial-gradient(circle, rgba(240,160,126,.28), transparent 65%)" }} />
    {/* boom mic behind the avatar, beside his face at mouth height: gestures always pass in front of it */}
    <Prop src="prop-mic.png" left={-62} top={528} width={320} />
    <Creator loudness={loudness} poses={poses} width={AV.width} style={{ left: AV.left, top: AV.top, WebkitMaskImage: "none" }} />
    <Prop src="prop-laptop.png" left={140} top={807} width={330} />
    <Prop src="prop-mug.png" left={540} top={872} width={118} />
  </>
);

export const Board: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 140 } });
  const end = lineStart(7);
  return (
    <div style={{ position: "absolute", ...BOARD, borderRadius: 26, overflow: "hidden", opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      {/* the lesson is laid out for a 700 px tall card; scale it to fit the board */}
      <div style={{ width: BOARD.width / 0.9, height: BOARD.height / 0.9, transform: "scale(0.9)", transformOrigin: "0 0", position: "relative" }}>
        <Lesson />
      </div>
      {frame >= end && <Subscribe at={end} />}
    </div>
  );
};

export const YtStudio1: React.FC = () => {
  const poses = lessonPoses();
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Room poses={poses} loudness={loudness1} />
      <Board />
      <Captions box={{ left: 600, width: 1200, top: 958 }} />
      {/* audio off for the look preview */}
    </AbsoluteFill>
  );
};

// OBS facecam version: the same room, zoomed on the avatar at the desk (16:9).
export const StudioCam: React.FC<{ loudness?: number[]; poses?: Pose[] }> = ({ loudness = loudness1, poses = [[0, "seated-type"]] }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: "#0b0f2a" }}>
    <div style={{ position: "absolute", inset: 0, transformOrigin: "533px 670px", transform: "translate(427px, -130px) scale(1.8)" }}>
      <Room poses={poses} loudness={loudness} />
    </div>
  </AbsoluteFill>
);
