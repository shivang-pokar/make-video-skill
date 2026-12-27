import React from "react";
import { Easing, interpolate, staticFile } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadSans } from "@remotion/google-fonts/DMSans";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import { loadFont as loadHand } from "@remotion/google-fonts/Caveat";

// Drawing kit for "stage" videos: one continuous SVG scene (1920x1080, on the notebook page) instead of board cards.
// Everything takes plain numbers (0..1 progress) so a scene can tie each move to a spoken word.

export const { fontFamily: SERIF } = loadSerif("normal", { weights: ["700", "800"], subsets: ["latin"] });
export const { fontFamily: SANS } = loadSans("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });
export const { fontFamily: MONO } = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] });
export const { fontFamily: HAND } = loadHand("normal", { weights: ["600", "700"], subsets: ["latin"] });

export const K = { ink: "#16224d", mute: "#7a84a6", blue: "#2f5fd0", sky: "#dfe8fb", peach: "#e0703f", peachSoft: "#fbe4d8", green: "#2f9e6b", red: "#d9534f",
  white: "#fff", paper: "#f7f5ef", kraft: "#e9d9bd", kraftDark: "#d3bd97", night: "#12172c", yellow: "#f5c542" };
export const SW = 4; // outline width

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const E = { out: Easing.out(Easing.cubic), inOut: Easing.inOut(Easing.cubic), in: Easing.in(Easing.cubic), back: Easing.out(Easing.back(1.7)) };
/** progress 0..1 that starts at frame `at` and lasts `d` frames */
export const P = (f: number, at: number, d = 12, ease: (t: number) => number = E.out) => interpolate(f, [at, at + d], [0, 1], { ...cl, easing: ease });
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** a decaying wobble after an impact at `at` */
export const shake = (f: number, at: number, amp = 8, len = 14) => (f < at || f > at + len ? 0 : Math.sin((f - at) * 1.9) * amp * (1 - (f - at) / len));
export const bob = (f: number, amp = 5, speed = 24, phase = 0) => Math.sin(f / speed + phase) * amp;

type G = { x: number; y: number; s?: number; r?: number; o?: number; children?: React.ReactNode };
export const At: React.FC<G> = ({ x, y, s = 1, r = 0, o = 1, children }) => (o <= 0.001 || s <= 0.001 ? null : <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>{children}</g>);

export const Txt: React.FC<{ x?: number; y?: number; size: number; font?: string; w?: number; c?: string; a?: "start" | "middle" | "end"; ls?: number; children: React.ReactNode }> =
  ({ x = 0, y = 0, size, font = SANS, w = 800, c = K.ink, a = "middle", ls = 0, children }) => (
    <text x={x} y={y} fontSize={size} fontFamily={font} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls}>{children}</text>
  );

/** handwritten note, wiped in left to right as if written */
export const Note: React.FC<{ x: number; y: number; p: number; size?: number; c?: string; r?: number; w: number; id: string; children: string }> = ({ x, y, p, size = 56, c = K.peach, r = -4, w, id, children }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <clipPath id={id}><rect x={-10} y={-size * 1.1} width={(w + 20) * p} height={size * 1.7} /></clipPath>
      <g clipPath={`url(#${id})`}><Txt size={size} font={HAND} w={700} c={c} a="start">{children}</Txt></g>
    </g>
  );

/** a line that draws itself */
export const Draw: React.FC<{ d: string; p: number; c?: string; sw?: number }> = ({ d, p, c = K.ink, sw = SW }) =>
  p <= 0 ? null : <path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${p} 1.2`} />;

/** point on a quadratic curve */
export const onCurve = (a: [number, number], c: [number, number], b: [number, number], t: number): [number, number] =>
  [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];

/** the AI model as a small chip character, centred on 0,0 (about 150 wide) */
export const Model: React.FC<{ f: number; glow?: number; look?: number; happy?: number; talk?: boolean; c?: string }> = ({ f, glow = 0, look = 0, happy = 0.5, talk, c = K.blue }) => {
  const blink = f % 96 < 4 ? 0.12 : 1;
  const mouth = talk ? 5 + Math.abs(Math.sin(f / 2.3)) * 9 : 0;
  return (
    <g>
      {glow > 0 && <circle r={105} fill={K.blue} opacity={0.16 * glow} />}
      {[-36, 0, 36].map((v) => (
        <g key={v} stroke={K.ink} strokeWidth={SW + 2} strokeLinecap="round">
          <path d={`M${v} -60V-74M${v} 60V74M-60 ${v}H-74M60 ${v}H74`} />
        </g>
      ))}
      <rect x={-62} y={-62} width={124} height={124} rx={26} fill={c} stroke={K.ink} strokeWidth={SW} />
      <rect x={-46} y={-44} width={92} height={74} rx={18} fill={K.white} stroke={K.ink} strokeWidth={SW} />
      <g transform={`translate(${look * 9} 0)`} fill={K.ink}>
        <ellipse cx={-19} cy={-13} rx={7} ry={10 * blink} /><ellipse cx={19} cy={-13} rx={7} ry={10 * blink} />
        {mouth > 0 ? <ellipse cx={0} cy={12} rx={11} ry={mouth} /> : <path d={`M-13 9Q0 ${9 + 15 * happy} 13 9`} fill="none" stroke={K.ink} strokeWidth={SW} strokeLinecap="round" />}
      </g>
    </g>
  );
};

/**
 * The level box, base centre on 0,0 (240 wide, 180 high). lid 0 = shut, 1 = open. dark 0..1 turns it into a black box.
 * clear 0..1 makes the front see-through. `inside` is drawn behind the front face and can rise out of the top.
 */
export const LevelBox: React.FC<{ lid?: number; dark?: number; clear?: number; slot?: number; inside?: React.ReactNode; front?: React.ReactNode }> = ({ lid = 0, dark = 0, clear = 0, slot = 0, inside, front }) => {
  const face = dark > 0 ? `rgb(${mix(233, 18, dark)},${mix(217, 23, dark)},${mix(189, 44, dark)})` : K.kraft;
  const top = dark > 0 ? `rgb(${mix(211, 34, dark)},${mix(189, 41, dark)},${mix(151, 68, dark)})` : K.kraftDark;
  return (
    <g strokeLinejoin="round">
      <ellipse cx={0} cy={2} rx={140} ry={12} fill={K.ink} opacity={0.12} />
      <path d="M-120 -180L-92 -212H92L120 -180Z" fill={lid > 0.02 ? "#b89f76" : top} stroke={K.ink} strokeWidth={SW} />
      {/* lid hinges on the back edge */}
      {lid > 0.02 && <path d={`M-92 -212L${-92 - 26 * lid} ${-212 - 62 * lid}H${92 + 26 * lid}L92 -212Z`} fill={top} stroke={K.ink} strokeWidth={SW} />}
      {inside}
      <rect x={-120} y={-180} width={240} height={180} rx={8} fill={face} fillOpacity={1 - 0.86 * clear} stroke={K.ink} strokeWidth={SW} />
      {clear < 0.5 && dark < 0.5 && <path d="M-16 -180V-132H16V-180" fill="#f3e8d2" stroke={K.ink} strokeWidth={SW - 1} opacity={1 - clear * 2} />}
      {slot > 0 && <rect x={-58} y={-104} width={116} height={20} rx={10} fill={K.night} stroke={dark > 0.5 ? "#4d5a8f" : K.ink} strokeWidth={SW - 1} opacity={slot} />}
      {front}
    </g>
  );
};

/** laptop, base centre on 0,0 (380 wide). open 0..1 raises the lid; children are drawn in screen space 0..300 x 0..188 */
export const LaptopArt: React.FC<{ open?: number; id: string; children?: React.ReactNode }> = ({ open = 1, id, children }) => (
  <g>
    <ellipse cx={0} cy={8} rx={215} ry={12} fill={K.ink} opacity={0.12} />
    <g transform={`translate(0 -14) scale(1 ${Math.max(0.03, open)})`}>
      <rect x={-164} y={-216} width={328} height={216} rx={16} fill={K.ink} />
      <rect x={-150} y={-202} width={300} height={188} rx={6} fill={K.white} />
      <clipPath id={id}><rect x={0} y={0} width={300} height={188} rx={6} /></clipPath>
      <g transform="translate(-150 -202)" clipPath={`url(#${id})`}>{children}</g>
    </g>
    <path d="M-196 -14H196L212 4Q212 8 206 8H-206Q-212 8 -212 4Z" fill="#c9d2e6" stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-34 -14H34L30 -5H-30Z" fill={K.ink} opacity={0.35} />
  </g>
);

/** chat bubble centred on 0,0 */
export const Bubble: React.FC<{ w: number; h?: number; fill?: string; c?: string; size?: number; tail?: "l" | "r" | "none"; children: React.ReactNode }> = ({ w, h = 70, fill = K.white, c = K.ink, size = 32, tail = "none", children }) => (
  <g>
    {tail !== "none" && <path d={tail === "l" ? `M${-w / 2 + 24} ${h / 2 - 6}L${-w / 2 + 6} ${h / 2 + 22}L${-w / 2 + 56} ${h / 2 - 6}Z` : `M${w / 2 - 24} ${h / 2 - 6}L${w / 2 - 6} ${h / 2 + 22}L${w / 2 - 56} ${h / 2 - 6}Z`} fill={fill} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" />}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.34} fill={fill} stroke={K.ink} strokeWidth={SW} />
    {tail !== "none" && <rect x={-w / 2 + (tail === "l" ? 22 : w - 58)} y={h / 2 - 9} width={36} height={10} fill={fill} />}
    <Txt y={size * 0.35} size={size} c={c}>{children}</Txt>
  </g>
);

export const Padlock: React.FC<{ shut?: number }> = ({ shut = 1 }) => {
  const d = `M-22 ${-8 - (1 - shut) * 16}V-30A22 22 0 0 1 22 -30V-8`;
  return (
    <g>
      <path d={d} fill="none" stroke={K.ink} strokeWidth={15} /><path d={d} fill="none" stroke="#c9d2e6" strokeWidth={8} />
      <rect x={-36} y={-10} width={72} height={58} rx={12} fill={K.yellow} stroke={K.ink} strokeWidth={SW} /><circle cx={0} cy={14} r={7} fill={K.ink} /><rect x={-3} y={14} width={6} height={17} rx={3} fill={K.ink} />
    </g>
  );
};

/** app icon with a drop shadow, centred on 0,0 */
export const AppTile: React.FC<{ src: string; size?: number }> = ({ src, size = 120 }) => (
  <g><ellipse cx={0} cy={size / 2 + 10} rx={size * 0.4} ry={7} fill={K.ink} opacity={0.14} /><image href={staticFile(`apps/${src}`)} x={-size / 2} y={-size / 2} width={size} height={size} /></g>
);
