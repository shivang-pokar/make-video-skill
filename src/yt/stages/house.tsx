import React from "react";
import { At, bob, E, K, mix, MONO, P, SW, Txt } from "../draw";

// Props for EP004 "BMAD vs GSD": the mistri (AI agent with a see-through head = context window) and the house he builds.
export const MUD = "#8a6a45";
const hex = (a: string, b: string, t: number) => { const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], Math.min(1, Math.max(0, t))))).join(",")})`; };

/** glass jar = the context window; base centre on 0,0, about 116 wide and 92 high. fill 0..1, mud 0..1 */
export const Jar: React.FC<{ f: number; fill: number; mud?: number; id: string; bits?: number }> = ({ f, fill, mud = 0, id, bits = 0 }) => {
  const h = 84 * Math.min(1, fill), c = hex("#7fb0ff", MUD, mud), w = (ph: number) => { let d = `M-60 ${-h}`; for (let x = -60; x <= 60; x += 10) d += `L${x} ${-h + Math.sin(x / 15 + f / 6 + ph) * (fill > 0.02 && fill < 0.98 ? 3 : 0)}`; return `${d}V4H-60Z`; };
  return (
    <g>
      <clipPath id={id}><path d="M-52 0V-46Q-52 -88 0 -88Q52 -88 52 -46V0Z" /></clipPath>
      <path d="M-52 0V-46Q-52 -88 0 -88Q52 -88 52 -46V0Z" fill={K.white} fillOpacity={0.75} />
      <g clipPath={`url(#${id})`}>{fill > 0.01 && <><path d={w(1.5)} fill={c} opacity={0.5} /><path d={w(0)} fill={c} opacity={0.9} /></>}
        {Array.from({ length: Math.round(bits) }, (_, i) => <rect key={i} x={-44 + ((i * 37) % 80)} y={-10 - ((i * 23) % Math.max(12, h - 14)) + Math.sin(f / 12 + i) * 2} width={14} height={9} rx={2} fill={["#fff", K.peachSoft, "#ffd0cd"][i % 3]} transform={`rotate(${(i * 47) % 60 - 30} ${-37 + ((i * 37) % 80)} ${-8 - ((i * 23) % Math.max(12, h - 14))})`} />)}</g>
      <path d="M-52 0V-46Q-52 -88 0 -88Q52 -88 52 -46V0Z" fill="none" stroke={K.ink} strokeWidth={SW} /><path d="M-36 -44Q-34 -68 -16 -74" fill="none" stroke={K.white} strokeWidth={6} strokeLinecap="round" opacity={0.9} />
    </g>
  );
};

type Hold = "trowel" | "scroll" | "bubble" | "ruler" | "brush" | "scissors" | "brick" | "chai" | "none";
/** the agent, feet on 0,0, about 190 high with the jar. */
export const Mistri: React.FC<{ f: number; id: string; c?: string; fill?: number; mud?: number; bits?: number; hold?: Hold; happy?: number; look?: number; talk?: boolean; work?: boolean; name?: string; on?: number; sleep?: boolean }> =
  ({ f, id, c = K.blue, fill = 0.12, mud = 0, bits = 0, hold = "trowel", happy = 0.8, look = 0, talk, work, name, on = 0, sleep }) => {
    const blink = sleep || f % 90 < 4 ? 0.12 : 1, arm = work ? Math.sin(f / 3.2) * 20 : Math.sin(f / 16) * 3, hop = work ? Math.abs(Math.sin(f / 6.4)) * 3 : 0;
    return (
      <g transform={`translate(0 ${-hop})`}>
        <ellipse cy={3 + hop} rx={62} ry={8} fill={K.ink} opacity={0.12} />
        <path d="M-26 -8V-34M26 -8V-34" stroke={K.ink} strokeWidth={15} strokeLinecap="round" /><path d="M-36 -3H-16M16 -3H36" stroke={K.ink} strokeWidth={13} strokeLinecap="round" />
        <path d="M-44 -30V-84Q-44 -100 -28 -100H28Q44 -100 44 -84V-30Q44 -22 36 -22H-36Q-44 -22 -44 -30Z" fill={c} stroke={K.ink} strokeWidth={SW} /><path d="M-18 -62H18V-40Q18 -34 12 -34H-12Q-18 -34 -18 -40Z" fill={K.white} fillOpacity={0.35} stroke={K.ink} strokeWidth={3} />
        <path d="M-42 -82Q-66 -72 -62 -46" fill="none" stroke={K.ink} strokeWidth={13} strokeLinecap="round" />
        <g transform={`rotate(${arm} 42 -80)`}><path d="M42 -82Q68 -80 76 -100" fill="none" stroke={K.ink} strokeWidth={13} strokeLinecap="round" />
          <g transform="translate(80 -106)">
            {hold === "trowel" && <><path d="M0 6V-14" stroke="#a5673f" strokeWidth={10} strokeLinecap="round" /><path d="M-17 -16H17L0 -54Z" fill="#c9d2e6" stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /></>}
            {hold === "brick" && <rect x={-24} y={-26} width={52} height={26} rx={4} fill={K.peach} stroke={K.ink} strokeWidth={SW} />}
            {hold === "scroll" && <><rect x={-16} y={-52} width={44} height={56} rx={5} fill={K.white} stroke={K.ink} strokeWidth={SW} /><path d="M-6 -38H18M-6 -26H18M-6 -14H8" stroke={K.blue} strokeWidth={4} strokeLinecap="round" /></>}
            {hold === "ruler" && <g transform="rotate(20)"><rect x={-9} y={-62} width={20} height={70} rx={4} fill={K.yellow} stroke={K.ink} strokeWidth={SW} /><path d="M-9 -48H0M-9 -34H0M-9 -20H0" stroke={K.ink} strokeWidth={3} /></g>}
            {hold === "brush" && <><path d="M0 8V-20" stroke="#a5673f" strokeWidth={9} strokeLinecap="round" /><path d="M-13 -20H13V-34H-13ZM-11 -34L-8 -56H8L11 -34Z" fill="#e58ab0" stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /></>}
            {hold === "scissors" && <g transform={`rotate(${10 + Math.sin(f / 4) * 6})`}><path d="M-10 -56L8 -4M12 -56L-6 -4" stroke="#8d97ad" strokeWidth={8} strokeLinecap="round" /><circle cx={12} cy={4} r={9} fill="none" stroke={K.ink} strokeWidth={5} /><circle cx={-9} cy={4} r={9} fill="none" stroke={K.ink} strokeWidth={5} /></g>}
            {hold === "bubble" && <><circle cx={8} cy={-32} r={20} fill={K.yellow} stroke={K.ink} strokeWidth={SW} /><path d="M2 -8H14" stroke={K.ink} strokeWidth={7} strokeLinecap="round" /><path d="M1 -34L8 -26L15 -34" fill="none" stroke={K.ink} strokeWidth={3} /></>}
            {hold === "chai" && <><path d="M-18 -30H18L12 6H-12Z" fill={K.peach} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" />{[-6, 6].map((x, i) => <path key={x} d={`M${x} -38q-8 -9 0 -18t0 -16`} fill="none" stroke={K.mute} strokeWidth={4} strokeLinecap="round" opacity={0.5 + 0.3 * Math.sin(f / 7 + i * 2)} />)}</>}
          </g></g>
        {/* chip face + glass head */}
        <g transform="translate(0 -138)">{[-20, 0, 20].map((v) => <path key={v} d={`M-50 ${v}H-60M50 ${v}H60`} stroke={K.ink} strokeWidth={5} strokeLinecap="round" />)}
          <rect x={-50} y={-38} width={100} height={78} rx={20} fill={c} stroke={K.ink} strokeWidth={SW} /><rect x={-38} y={-27} width={76} height={55} rx={14} fill={K.white} stroke={K.ink} strokeWidth={3} />
          <g transform={`translate(${look * 7} 0)`} fill={K.ink}><ellipse cx={-15} cy={-6} rx={5.5} ry={8 * blink} /><ellipse cx={15} cy={-6} rx={5.5} ry={8 * blink} />{talk ? <ellipse cy={13} rx={9} ry={3 + Math.abs(Math.sin(f / 2.3)) * 7} /> : <path d={`M-11 11Q0 ${11 + 12 * happy} 11 11`} fill="none" stroke={K.ink} strokeWidth={SW} strokeLinecap="round" />}</g>
          <g transform="translate(0 -44)"><Jar f={f} fill={fill} mud={mud} id={`jar-${id}`} bits={bits} /></g>
          <path d="M-66 -40Q0 -56 66 -40L62 -28Q0 -44 -62 -28Z" fill={K.yellow} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" />
          {sleep && [0, 1, 2].map((i) => { const t = ((f / 40 + i / 3) % 1); return <text key={i} x={56 + t * 34} y={-50 - t * 60} fontSize={22 + 14 * t} fontWeight={800} fill={K.mute} opacity={1 - t}>z</text>; })}</g>
        {name && <g transform="translate(0 38)"><rect x={-62} y={-20} width={124} height={42} rx={12} fill={on > 0.5 ? c : K.white} stroke={K.ink} strokeWidth={SW} /><Txt y={11} size={28} c={on > 0.5 ? K.white : K.ink}>{name}</Txt></g>}
      </g>
    );
  };

const Door: React.FC = () => <g><rect x={-38} y={-118} width={76} height={118} rx={5} fill="#a5673f" stroke={K.ink} strokeWidth={SW} /><path d="M-22 -100H22V-64H-22ZM-22 -50H22V-14H-22Z" fill="none" stroke={K.ink} strokeOpacity={0.4} strokeWidth={3} /><circle cx={25} cy={-56} r={5} fill={K.yellow} stroke={K.ink} strokeWidth={2} /></g>;
const Win: React.FC<{ lit?: number }> = ({ lit = 0 }) => <g><rect x={-42} y={-37} width={84} height={74} rx={5} fill={lit > 0 ? hex("#dfe8fb", "#ffd96b", lit) : K.sky} stroke={K.ink} strokeWidth={SW} /><path d="M0 -37V37M-42 0H42" stroke={K.ink} strokeWidth={3} /></g>;

/** the house, base centre on 0,0; 460 wide, 450 high. Each part 0..1; `bad` moves the door to the roof and sinks a window. */
export const House: React.FC<{ f: number; g?: number; up?: number; roof?: number; door?: number; win?: number; lean?: number; badDoor?: number; badWin?: number; c?: string; rc?: string; lit?: number; ghost?: boolean }> =
  ({ f, g = 1, up = 1, roof = 1, door = 1, win = 1, lean = 0, badDoor = 0, badWin = 0, c = "#f6e3c5", rc = K.peach, lit = 0, ghost }) => {
    const sway = lean ? lean + Math.sin(f / 5) * lean * 0.18 : 0;
    if (ghost) return <path d="M-190 0V-320H-230L0 -450L230 -320H190V0ZM-190 -170H190M-118 0V-118H-42V0" fill="none" stroke={K.blue} strokeWidth={5} strokeDasharray="14 12" strokeLinejoin="round" />;
    const bricks = (y: number, h: number, id: number) => Array.from({ length: Math.floor(h / 34) }, (_, r) => <path key={`${id}${r}`} d={`M-190 ${y - r * 34}H190`} stroke={K.ink} strokeOpacity={0.09} strokeWidth={3} />);
    return (
      <g>
        <ellipse cy={4} rx={250} ry={13} fill={K.ink} opacity={0.12 * Math.min(1, g)} />
        <g transform={`skewX(${-sway})`}>
          {g > 0 && <><rect x={-190} y={-170 * g} width={380} height={170 * g} fill={c} stroke={K.ink} strokeWidth={SW} />{bricks(-34, 170 * g - 30, 1)}</>}
          {up > 0 && <g transform={`translate(0 ${-170}) skewX(${-sway * 0.8})`}><rect x={-190} y={-150 * up} width={380} height={150 * up} fill={c} stroke={K.ink} strokeWidth={SW} />{bricks(-34, 150 * up - 30, 2)}
            {[-90, 90].map((x) => <At key={x} x={x} y={-75} s={win * (up >= 1 ? 1 : 0)}><Win lit={lit} /></At>)}
            {roof > 0 && <g transform={`translate(0 ${-150 - (1 - roof) * 160}) skewX(${-sway * 0.8}) rotate(${sway * 0.7})`} opacity={Math.min(1, roof * 2)}><rect x={96} y={-118} width={44} height={76} fill="#a5673f" stroke={K.ink} strokeWidth={SW} /><path d="M-230 0L0 -130L230 0Z" fill={rc} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /><path d="M-150 -22H150M-96 -52H96M-44 -82H44" stroke={K.ink} strokeOpacity={0.18} strokeWidth={4} />
              {badDoor > 0 && <At x={-92} y={mix(-330, -74, E.in(badDoor))} r={-29}><Door /></At>}</g>}</g>}
          {door > 0 && badDoor <= 0 && <At x={-80} y={0} s={door}><Door /></At>}
          {win > 0 && <At x={88} y={mix(-92, 14, badWin)} s={win} r={16 * badWin}><Win lit={lit} /></At>}
        </g>
        {badWin > 0 && <path d="M22 4Q52 -20 88 -8Q126 -20 160 4Z" fill="#c9a877" stroke={K.ink} strokeWidth={SW} opacity={Math.min(1, badWin * 2)} />}
      </g>
    );
  };

export const Hut: React.FC<{ p: number }> = ({ p }) => <g><ellipse cy={3} rx={110} ry={9} fill={K.ink} opacity={0.12 * Math.min(1, p)} /><g transform={`scale(1 ${Math.max(0.001, p)})`}><rect x={-80} y={-96} width={160} height={96} fill="#f6e3c5" stroke={K.ink} strokeWidth={SW} /><rect x={-54} y={-66} width={40} height={66} fill="#a5673f" stroke={K.ink} strokeWidth={SW} /><rect x={14} y={-66} width={42} height={36} fill={K.sky} stroke={K.ink} strokeWidth={SW} /><path d="M-104 -94L0 -162L104 -94Z" fill={K.peach} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /></g></g>;

export const Naksha: React.FC<{ p: number; w?: number; h?: number; id: string; children?: React.ReactNode }> = ({ p, w = 760, h = 400, id, children }) => p <= 0 ? null : (
  <g><clipPath id={id}><rect x={-w / 2} y={-h / 2} width={w * p} height={h} /></clipPath><rect x={-w / 2 + 8} y={-h / 2 + 12} width={w * p} height={h} fill={K.ink} opacity={0.12} />
    <g clipPath={`url(#${id})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#2b56bf" />{Array.from({ length: Math.ceil(w / 40) }, (_, i) => <path key={i} d={`M${-w / 2 + i * 40} ${-h / 2}V${h / 2}`} stroke={K.white} strokeOpacity={0.13} strokeWidth={2} />)}{Array.from({ length: Math.ceil(h / 40) }, (_, i) => <path key={i} d={`M${-w / 2} ${-h / 2 + i * 40}H${w / 2}`} stroke={K.white} strokeOpacity={0.13} strokeWidth={2} />)}{children}</g>
    <rect x={-w / 2} y={-h / 2} width={w * p} height={h} fill="none" stroke={K.ink} strokeWidth={SW} />{[-w / 2, -w / 2 + w * p].map((x, i) => <rect key={i} x={x - 13} y={-h / 2 - 12} width={26} height={h + 24} rx={13} fill="#dfe8fb" stroke={K.ink} strokeWidth={SW} />)}</g>
);

export const Slip: React.FC<{ w?: number; h?: number; t?: string; c?: string }> = ({ w = 96, h = 60, t, c = "#fff7dc" }) => <g><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={7} fill={c} stroke={K.ink} strokeWidth={SW} />{t ? <Txt y={9} size={26}>{t}</Txt> : <path d={`M${-w / 2 + 14} -10H${w / 2 - 14}M${-w / 2 + 14} 8H${w / 2 - 32}`} stroke={K.mute} strokeWidth={5} strokeLinecap="round" />}</g>;
export const Sign: React.FC<{ t: string; c: string; w?: number }> = ({ t, c, w = 330 }) => <g><path d={`M${-w / 2 + 50} -190V-60M${w / 2 - 50} -190V-60`} stroke={K.ink} strokeWidth={6} /><rect x={-w / 2} y={-66} width={w} height={136} rx={22} fill={c} stroke={K.ink} strokeWidth={SW + 1} /><Txt y={32} size={88} c={K.white}>{t}</Txt></g>;
export const Ground: React.FC<{ y?: number; o?: number }> = ({ y = 862, o = 1 }) => <g opacity={o}><path d={`M116 ${y}H1450`} stroke={K.ink} strokeWidth={SW + 1} strokeLinecap="round" />{[170, 420, 690, 980, 1240, 1400].map((x, i) => <path key={x} d={`M${x} ${y}q-5 -13 -10 -15M${x + 6} ${y}v-18M${x + 12} ${y}q5 -11 10 -13`} stroke={i % 2 ? K.green : "#5fae84"} strokeWidth={4} strokeLinecap="round" fill="none" />)}</g>;
export const Dust: React.FC<{ f: number; at: number; x: number; y: number }> = ({ f, at, x, y }) => { const t = (f - at) / 18; return t < 0 || t > 1 ? null : <g opacity={1 - t}>{[-1, -0.5, 0.5, 1].map((d) => <circle key={d} cx={x + d * (60 + 130 * t)} cy={y - 14 - 26 * t * (1 - Math.abs(d) / 2)} r={16 + 16 * t} fill="#e4d9c4" />)}</g>; };
export const Sparkle: React.FC<{ f: number; at: number; x: number; y: number; r?: number }> = ({ f, at, x, y, r = 130 }) => { const t = (f - at) / 20; return t < 0 || t > 1 ? null : <g>{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283; return <path key={i} transform={`translate(${x + Math.cos(a) * r * E.out(t)} ${y + Math.sin(a) * r * 0.8 * E.out(t)}) scale(${1.5 * (1 - t)})`} d="M0 -14L4 -4L14 0L4 4L0 14L-4 4L-14 0L-4 -4Z" fill={K.yellow} stroke={K.ink} strokeWidth={2} />; })}</g>; };
export const Term: React.FC<{ w: number; h: number; title: string; children?: React.ReactNode }> = ({ w, h, title, children }) => <g><rect x={-w / 2 + 6} y={-h / 2 + 14} width={w} height={h} rx={16} fill={K.ink} opacity={0.14} /><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill="#1f2430" stroke={K.ink} strokeWidth={SW} /><path d={`M${-w / 2} ${-h / 2 + 50}H${w / 2}`} stroke="#3a4152" strokeWidth={3} />{["#ff5f57", "#febc2e", "#28c840"].map((c, i) => <circle key={c} cx={-w / 2 + 30 + i * 26} cy={-h / 2 + 26} r={8} fill={c} />)}<Txt y={-h / 2 + 34} size={22} font={MONO} w={500} c="#aeb6c8">{title}</Txt>{children}</g>;
export { P, bob };
