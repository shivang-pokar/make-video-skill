import React from "react";
import { VideoData } from "../YtVideo";
import { BmadGsd } from "./BmadGsd";
import { OpenWeights } from "./OpenWeights";

// Hand-drawn "stage" videos: a slug listed here gets one continuous animated scene instead of board cards.
export type StageProps = { f: number; cue: (line: number, word: string) => number; line: (i: number) => number; end: number };
export const STAGES: Record<string, React.FC<StageProps>> = { "open-weight-vs-open-source": OpenWeights, "bmad-vs-gsd": BmadGsd };
/** full-width drawings: the desk avatar only shows on these caption lines (no entry = always there) */
export const AVATAR_ON: Record<string, (line: number) => boolean> = {};

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
/** cue(line, word): the frame a caption word is spoken (exact word first, then prefix). Unknown words throw, so a script edit can't silently break a move. */
export const makeCues = (data: VideoData) => {
  const line = (i: number) => Math.round((data.lines?.[i]?.start ?? data.frames / data.fps) * data.fps);
  const cue = (i: number, spec: string) => {
    const [word, nth] = spec.split("#"); // "definition#1" = the second time it is said
    const ws = data.words.filter((w) => w.line === i), n = norm(word);
    if (!ws.length) return data.frames + 999; // line not voiced yet (sample)
    const w = ws.filter((x) => norm(x.text) === n)[Number(nth ?? 0)] ?? ws.find((x) => norm(x.text).startsWith(n));
    if (!w) throw new Error(`stage cue: "${word}" is not in line ${i}`);
    return Math.round(w.start * data.fps);
  };
  return { line, cue };
};
/** these videos use larger captions, centred when the avatar is off screen */
export const BIG_CAPTION = new Set<string>([])
/** full-screen scenes: no notebook page, no title */
export const FULL_SCREEN = new Set<string>([]);
