import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { At, K, SANS, SW, Txt } from "../draw";
import { Mistri } from "./house";

// EP004 thumbnail (1280x720), same look as EP003's cover (owner's preferred style): deep blue, white headline,
// yellow strip, rays, two big objects side by side, our avatar shrugging on the right.
export const BmadGsdThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 80% at 45% 70%, #2f5fd0 0%, #17307a 48%, #0b1435 100%)", fontFamily: SANS }}>
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <g transform="translate(395 500)" opacity={0.55}>{Array.from({ length: 16 }, (_, i) => <path key={i} transform={`rotate(${i * 22.5})`} d="M-16 -150L0 -470L16 -150Z" fill={K.yellow} opacity={0.35} />)}</g>
      <g transform="rotate(-2.5 40 110)">
        <text x={42} y={132} fontSize={124} fontWeight={800} fill={K.white} stroke="#0b1435" strokeWidth={18} paintOrder="stroke" strokeLinejoin="round" letterSpacing={-3}>BMAD vs GSD</text>
        <path d="M40 166L604 154L612 258L52 272Z" fill={K.yellow} /><Txt x={326} y={244} size={82} c="#0b1435" ls={-2}>Kaunsa sahi?</Txt>
      </g>
      <At x={190} y={682} s={1.42}><Mistri f={20} id="t0" c="#4f7cff" fill={0.3} hold="scroll" happy={1} look={1} /></At>
      <At x={590} y={682} s={1.42}><Mistri f={20} id="t1" c={K.green} fill={0.3} hold="trowel" happy={1} look={-1} /></At>
      <At x={398} y={540} r={-6}><circle r={62} fill={K.peach} stroke={K.white} strokeWidth={8} /><Txt y={21} size={58} c={K.white}>VS</Txt></At>
      {([["BMAD", 190, -4, "#4f7cff"], ["GSD", 590, 4, K.green]] as [string, number, number, string][]).map(([t, x, r, c]) => <At key={t} x={x} y={664} r={r}><rect x={-112} y={-42} width={224} height={84} rx={18} fill={K.white} stroke={c} strokeWidth={SW + 6} /><Txt y={21} size={58} c="#0b1435">{t}</Txt></At>)}
    </svg>
    <div style={{ position: "absolute", left: 650, top: -14, width: 1300 * 0.76, height: 1000 * 0.76, filter: "drop-shadow(0 0 34px rgba(150,185,255,.55))" }}>
      {["pose-shrug", "head"].map((n) => <Img key={n} src={staticFile(`kit-front/${n}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />)}
    </div>
  </AbsoluteFill>
);
