import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { At, K, LevelBox, Model, MONO, Padlock, SANS, SW, Txt } from "../draw";

// EP003 thumbnail (1280x720): a box stamped OPEN that is locked, next to one that is really open.
export const OpenWeightsThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 80% at 45% 70%, #2f5fd0 0%, #17307a 48%, #0b1435 100%)", fontFamily: SANS }}>
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <g transform="translate(620 470)" opacity={0.55}>{Array.from({ length: 16 }, (_, i) => <path key={i} transform={`rotate(${i * 22.5})`} d="M-16 -150L0 -430L16 -150Z" fill={K.yellow} opacity={0.35} />)}</g>
      {/* headline */}
      <g transform="rotate(-2.5 40 110)">
        <text x={42} y={132} fontSize={124} fontWeight={800} fill={K.white} stroke="#0b1435" strokeWidth={18} paintOrder="stroke" strokeLinejoin="round" letterSpacing={-3}>Open Source?</text>
        <path d="M40 166L604 154L612 258L52 272Z" fill={K.yellow} /><Txt x={326} y={246} size={90} c="#0b1435" ls={-2}>Asli ya Nakli</Txt>
      </g>
      {/* locked, but stamped OPEN */}
      <At x={218} y={694} s={1.55}><LevelBox front={<At x={0} y={-78} s={1.55}><Padlock /></At>} /></At>
      <At x={168} y={420} r={-10} s={1}><rect x={-128} y={-50} width={256} height={96} rx={16} fill={K.white} stroke={K.green} strokeWidth={10} /><Txt y={24} size={70} c={K.green} ls={4}>OPEN</Txt></At>
      {/* really open */}
      <At x={628} y={694} s={1.45}><LevelBox lid={1} clear={0.75} inside={<At x={0} y={-92} s={1.15}><Model f={20} happy={1} /></At>} /></At>
      {([["DATA", 486, 366, -10, K.peachSoft], ["CODE", 628, 320, 2, K.sky], ["WEIGHTS", 784, 366, 10, "#dff3e8"]] as [string, number, number, number, string][]).map(([t, x, y, r, c]) => (
        <At key={t} x={x} y={y} r={r}><rect x={-76} y={-37} width={152} height={74} rx={14} fill={c} stroke={K.ink} strokeWidth={SW + 1} /><Txt y={11} size={30} font={MONO} w={500}>{t}</Txt></At>))}
    </svg>
    {/* our avatar, doubtful shrug */}
    <div style={{ position: "absolute", left: 650, top: -14, width: 1300 * 0.76, height: 1000 * 0.76, filter: "drop-shadow(0 0 34px rgba(150,185,255,.55))" }}>
      {["pose-shrug", "head"].map((n) => <Img key={n} src={staticFile(`kit-front/${n}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />)}
    </div>
  </AbsoluteFill>
);
