import React from "react";
import { AppTile, At, bob, Bubble, Draw, E, HAND, K, LaptopArt, LevelBox, mix, Model, MONO, Note, onCurve, P, Padlock, SANS, SERIF, shake, SW, Txt } from "../draw";
import { LEVELS, Trio } from "./OpenWeights";
import { StageProps } from "./index";

// EP003, second half: level 2, level 3, the dhaaba, security, choosing, ending. Same rules as OpenWeights.tsx.
const GREENS = "#dff3e8";
const LONG_AGO = [-200, -200, -200];

// ---------- small props ----------
export const Tick: React.FC<{ s?: number; bad?: boolean }> = ({ bad }) => (
  <g><circle r={26} fill={bad ? K.red : K.green} stroke={K.ink} strokeWidth={SW} /><path d={bad ? "M-9 -9L9 9M9 -9L-9 9" : "M-11 1L-3 9L12 -8"} fill="none" stroke={K.white} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></g>
);
export const Chip: React.FC<{ w: number; h?: number; fill?: string; c?: string; size?: number; mono?: boolean; stroke?: string; dash?: boolean; children: React.ReactNode }> = ({ w, h = 66, fill = K.white, c = K.ink, size = 31, mono, stroke = K.ink, dash, children }) => (
  <g><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill={fill} stroke={stroke} strokeWidth={SW} strokeDasharray={dash ? "12 10" : undefined} /><Txt y={size * 0.35} size={size} c={c} font={mono ? MONO : SANS} w={mono ? 500 : 800}>{children}</Txt></g>
);
export const FileCard: React.FC<{ label?: string }> = ({ label = "weights" }) => (
  <g><path d="M-76 -98H42L76 -64V98H-76Z" fill={K.white} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /><path d="M42 -98V-64H76" fill={K.sky} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-54 + (i % 4) * 28} y={-42 + Math.floor(i / 4) * 26} width={23} height={20} rx={5} fill={i % 3 ? K.sky : K.peachSoft} />)}<Txt y={66} size={26} font={MONO} w={500}>{label}</Txt></g>
);
export const Page: React.FC<{ q?: boolean }> = ({ q }) => (
  <g><rect x={-36} y={-46} width={72} height={92} rx={9} fill={K.white} stroke={K.ink} strokeWidth={SW} />{q ? <Txt y={22} size={64} font={HAND} w={700} c={K.peach}>?</Txt> : [-24, -8, 8, 24].map((v) => <path key={v} d={`M-20 ${v}H${v === 24 ? 4 : 20}`} stroke={K.mute} strokeWidth={5} strokeLinecap="round" />)}</g>
);
const Server: React.FC<{ f: number }> = ({ f }) => (
  <g><ellipse cx={0} cy={4} rx={86} ry={9} fill={K.ink} opacity={0.12} />{[0, 1, 2].map((i) => <g key={i} transform={`translate(0 ${-34 - i * 64})`}><rect x={-76} y={-30} width={152} height={58} rx={11} fill="#c9d2e6" stroke={K.ink} strokeWidth={SW} /><circle cx={-50} cy={-1} r={7} fill={Math.sin(f / 4 + i * 2) > 0 ? K.green : K.white} /><path d="M-20 -9H54M-20 7H54" stroke={K.ink} strokeOpacity={0.45} strokeWidth={5} strokeLinecap="round" /></g>)}</g>
);
export const Fade: React.FC<{ f: number; from: number; to: number; dx?: number; children: React.ReactNode }> = ({ f, from, to, dx = -70, children }) => {
  if (f < from || f > to + 2) return null;
  const a = P(f, from, 9), z = P(f, to - 9, 10, E.in);
  return <g opacity={a * (1 - z)} transform={`translate(${dx * z} 0)`}>{children}</g>;
};

// ---------- level 2: download, run, keep data at home ----------
const Weights2: React.FC<StageProps> = ({ f, cue, line }) => {
  const start = cue(12, "yahan") - 8, dl = cue(12, "download"), meta = cue(13, "Meta"), file = cue(13, "File"), lap = cue(13, "laptop"), srv = cue(13, "server"), net = cue(14, "Internet"), data = cue(14, "data"), stay = cue(14, "nahi"), tune = cue(14, "fine-tune");
  const c = P(f, start, 16, E.back), rise = P(f, dl - 8, 14, E.back), fly = P(f, file, 26, E.inOut), on = P(f, lap, 14, E.back), solo = P(f, line(14) - 6, 18, E.inOut), t2 = P(f, tune - 4, 14, E.back);
  const lx = mix(1090, 780, solo), ls = mix(1.45, 1.75, solo), [fx, fy] = onCurve([390, 470], [720, 180], [1090, 700], fly);
  return (
    <Fade f={f} from={start} to={line(15) - 4}>
      <g opacity={1 - solo} transform={`translate(${-260 * solo} 0)`}>
        <At x={390 + shake(f, dl, 4)} y={850} s={1.4 * c}><LevelBox lid={1} inside={<At x={0} y={-216 + bob(f, 5, 18)} s={0.95}><Model f={f} look={fly > 0 ? 1 : 0} happy={0.8} /></At>} front={<At x={0} y={-66} s={P(f, meta - 2, 12, E.back)}><rect x={-98} y={-48} width={196} height={96} rx={16} fill={K.white} stroke={K.ink} strokeWidth={SW} /><Txt y={-10} size={18} font={MONO} w={500} c={K.mute} ls={3}>META KA</Txt><Txt y={30} size={40}>Llama</Txt></At>} /></At>
        <Draw p={P(f, dl, 18)} c={K.mute} sw={4} d="M480 420Q720 200 1010 560" />
        <Note id="w2-dl" x={640} y={330} p={P(f, dl + 4, 14)} w={250} size={66}>download</Note>
      </g>
      <At x={lx} y={mix(850, 860, solo)} s={ls * P(f, start + 8, 16, E.back)}><LaptopArt id="w2-lap">
        <rect width={300} height={188} fill={on > 0.5 ? K.sky : "#eef1f8"} />
        <At x={150} y={106} s={1.02 * on}><Model f={f} happy={1} c={t2 > 0.5 ? K.green : K.blue} talk={f > lap + 8 && f < lap + 40} />
          {/* fine-tuned: it learned your job */}
          <At x={0} y={-68 - 60 * (1 - t2)} s={t2}><path d="M0 -36L74 -8L0 20L-74 -8Z" fill={K.ink} /><path d="M-38 6V26Q0 44 38 26V6" fill={K.ink} /><path d="M62 -4V28" stroke={K.yellow} strokeWidth={6} strokeLinecap="round" /></At></At>
      </LaptopArt></At>
      {fly < 1 && <At x={fx} y={fy + (1 - rise) * 160} s={rise * mix(1, 0.4, fly)} r={mix(-4, 14, fly)} o={fly > 0.95 ? (1 - fly) * 20 : 1}><FileCard /></At>}
      <g opacity={1 - solo}><At x={1366} y={850} s={1.05 * P(f, srv - 2, 14, E.back)}><Server f={f} /></At></g>
      {/* offline */}
      <At x={250} y={500} s={P(f, net - 3, 14, E.back)}><circle r={104} fill={K.white} stroke={K.ink} strokeWidth={SW} />{[26, 50, 74].map((r) => <path key={r} d={`M${-r * 0.8} ${30 - r * 0.72}Q0 ${30 - r * 1.35} ${r * 0.8} ${30 - r * 0.72}`} fill="none" stroke={K.blue} strokeWidth={11} strokeLinecap="round" opacity={1 - 0.7 * P(f, net + 12, 8)} />)}<circle cy={36} r={10} fill={K.blue} /><Draw p={P(f, net + 10, 10)} c={K.red} sw={13} d="M-66 -66L66 66" /></At>
      <g opacity={P(f, net + 6, 10)}><Txt x={250} y={652} size={34}>Bina internet</Txt></g>
      {/* data tries to leave, bounces off the wall */}
      <Draw p={P(f, data - 6, 18)} c={K.green} sw={8} d="M410 884V560Q410 330 780 330Q1150 330 1150 560V884" />
      {f > data - 2 && [0, 1, 2, 3].map((i) => { const t = (f - data - i * 9) / 34, u = t < 0 ? 0 : Math.abs(((t + 1) % 2) - 1) < 0 ? 0 : 1 - Math.abs((t % 2) - 1), dir = i % 2 ? 1 : -1; return <At key={i} x={780 + dir * (190 + 118 * E.out(Math.max(0, u)))} y={500 + i * 62} s={P(f, data + i * 5, 8, E.back)}><Chip w={82} h={44} size={21} mono fill={K.peachSoft}>data</Chip></At>; })}
      <At x={1246} y={470} s={P(f, stay, 12, E.back)}><Padlock /></At><g opacity={P(f, stay + 4, 10)}><Txt x={1300} y={590} size={34}>Data ghar pe</Txt></g>
      <Note id="w2-ft" x={1010} y={300} p={P(f, tune + 6, 16)} w={480} size={64} r={3}>tumhare kaam ka!</Note>
    </Fade>
  );
};

// ---------- the licence, and what is still hidden ----------
const License: React.FC<StageProps> = ({ f, cue, line }) => {
  const inn = line(15) - 6, lic = cue(15, "license"), num = cue(16, "sattar"), over = cue(16, "zyada"), alag = cue(16, "alag"), pol = cue(17, "policy"), share = cue(17, "share"), built = cue(17, "Built"), hide = line(18) - 8;
  const roll = P(f, cue(15, "Weights") - 6, 24, E.inOut), side = P(f, line(16) - 4, 18, E.inOut), h = 40 + 560 * roll, ag = cue(16, "agar") - 4, crowd = P(f, ag, over - ag, E.inOut), users = Math.round(7e8 * crowd), hot = P(f, over, 8);
  const users2 = P(f, line(17) - 6, 10), x = mix(780, 400, side);
  const row = (y: number, at: number, t1: string, t2: string) => <g opacity={P(f, line(15) + 40, 10)}><rect x={-206} y={y - 34} width={412 * P(f, at, 14)} height={78} rx={10} fill={K.yellow} opacity={0.55} /><Txt x={-190} y={y} size={26} a="start">{t1}</Txt><Txt x={-190} y={y + 32} size={21} w={700} c={K.mute} a="start">{t2}</Txt></g>;
  return (
    <Fade f={f} from={inn} to={hide + 6}>
      <At x={x} y={250} r={mix(0, -1.5, side)} s={P(f, inn, 14, E.back)}>
        <rect x={-244} y={14} width={500} height={h} rx={14} fill={K.ink} opacity={0.1} /><rect x={-250} y={0} width={500} height={h} rx={14} fill={K.white} stroke={K.ink} strokeWidth={SW} />
        <clipPath id="lic"><rect x={-246} y={4} width={492} height={Math.max(0, h - 8)} /></clipPath>
        <g clipPath="url(#lic)"><Txt y={78} size={50} font={SERIF}>License</Txt><Txt y={112} size={18} font={MONO} w={500} c={K.mute} ls={3}>LLAMA 3.1 COMMUNITY</Txt><path d="M-206 138H206" stroke={K.ink} strokeOpacity={0.2} strokeWidth={3} />
          {row(196, num, "70 crore+ monthly users?", "Meta se alag license lo")}{row(306, pol - 4, "Use policy", "follow karni padegi")}{row(416, built - 8, "Aage share kiya?", "\"Built with Llama\" likho")}
          <At x={150} y={530} r={-12} s={P(f, lic + 14, 9, E.back)}><circle r={46} fill={K.peach} stroke={K.ink} strokeWidth={SW} /><path d="M-18 2L-5 15L20 -13" fill="none" stroke={K.white} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></At></g>
      </At>
      <Note id="lic-dh" x={1080} y={400} p={P(f, cue(15, "dhyan"), 14) * (1 - side)} w={260} size={76}>dhyan do!</Note>
      {/* the crowd counter */}
      <g opacity={P(f, line(16) + 4, 12) * (1 - users2)} transform={`translate(${60 * users2} 0)`}>
        {Array.from({ length: 84 }, (_, i) => { const cx = 716 + (i % 14) * 50, cy = 440 + Math.floor(i / 14) * 56, p = P(f, ag + i * ((over - ag) / 90), 6, E.back); return <At key={i} x={cx} y={cy} s={p}><circle cy={-9} r={9} fill={hot > 0.5 ? K.red : K.blue} /><path d="M-15 19Q-15 2 0 2Q15 2 15 19Z" fill={hot > 0.5 ? K.red : K.blue} /></At>; })}
        <Txt x={1041} y={368} size={74} font={MONO} w={500} c={hot > 0.5 ? K.red : K.blue}>{users.toLocaleString("en-IN")}{hot > 0.5 ? "+" : ""}</Txt>
        <At x={1041 + shake(f, alag + 6, 9)} y={832} s={P(f, alag - 3, 10, E.back)}><Chip w={500} h={84} size={38} fill={K.red} c={K.white}>Meta se alag license</Chip></At>
      </g>
      {/* sharing your app: the sticker */}
      <g opacity={users2}>
        <At x={1050} y={820} s={1.7 * P(f, line(17) - 2, 14, E.back)}><LaptopArt id="lic-lap"><rect width={300} height={188} fill={K.sky} /><Txt x={20} y={38} size={24} a="start">Tumhari app</Txt><rect x={20} y={56} width={150} height={12} rx={6} fill={K.white} /><rect x={20} y={78} width={110} height={12} rx={6} fill={K.white} /><At x={232} y={62} s={0.6}><Model f={f} happy={1} /></At></LaptopArt></At>
        {f > built - 6 && <At x={1000 + shake(f, built + 6, 8)} y={740} r={-5} s={mix(2.4, 1, P(f, built - 2, 8, E.in))} o={P(f, built - 2, 6)}><Chip w={400} h={84} size={38} fill={K.yellow}>Built with Llama</Chip></At>}
        <At x={mix(1200, 1390, P(f, share, 18))} y={mix(420, 330, P(f, share, 18))} s={P(f, share - 4, 10, E.back)} r={bob(f, 5, 9)}><path d="M-44 0L46 -40L16 40L0 10Z" fill={K.white} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /><path d="M0 10L46 -40" stroke={K.ink} strokeWidth={SW} /></At>
      </g>
    </Fade>
  );
};

const Hidden: React.FC<StageProps> = ({ f, cue, line }) => {
  const inn = line(18) - 6, d = cue(18, "data"), c = cue(18, "code"), no = cue(18, "nahi"), read = cue(18, "Model"), chk = cue(18, "check");
  const gone = P(f, no - 4, 12), look = P(f, chk - 26, 18, E.inOut);
  return (
    <Fade f={f} from={inn} to={line(19) - 4}>
      <At x={780} y={856} s={1.5 * P(f, inn, 16, E.back)}><LevelBox lid={1} inside={<At x={0} y={-214 + bob(f, 4, 18)} s={0.95}><Model f={f} happy={f > read ? -0.35 : 0.5} look={Math.sin(f / 14)} /></At>} /></At>
      {([["WEIGHTS", 300, 470, inn + 8, false], ["TRAINING DATA", 1240, 400, d - 6, true], ["TRAINING CODE", 1260, 610, c - 6, true]] as [string, number, number, number, boolean][]).map(([t, x, y, at, miss], i) => {
        const g = miss ? gone : 0;
        return <At key={t} x={x} y={y + bob(f, 5, 17, i)} s={P(f, at, 13, E.back)}><g opacity={1 - 0.45 * g}><Chip w={i ? 330 : 260} h={110} size={29} mono fill={g > 0.5 ? K.paper : i ? K.peachSoft : GREENS} dash={g > 0.5} c={g > 0.5 ? K.mute : K.ink}>{t}</Chip></g><At x={i ? 150 : 116} y={-50} s={P(f, miss ? no : at + 8, 10, E.back)}><Tick bad={miss} /></At></At>;
      })}
      <Note id="hd-ak" x={1090} y={760} p={P(f, no + 8, 14)} w={300} size={64}>aksar gayab</Note>
      <At x={mix(250, 470, look) + bob(f, 18, 9) * look} y={mix(760, 700, look)} s={1.2 * P(f, chk - 28, 12, E.back)}><path d="M-44 44L-98 98" stroke={K.ink} strokeWidth={22} strokeLinecap="round" /><circle r={62} fill={K.white} stroke={K.ink} strokeWidth={12} /><Txt y={30} size={88} font={HAND} w={700} c={K.peach}>?</Txt></At>
    </Fade>
  );
};

// ---------- level 3 ----------
const IconArt: React.FC<{ k: number; f: number; p: number }> = ({ k, f, p }) => {
  const st = { fill: "none", stroke: K.ink, strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  if (k === 0) return <g><circle r={42} fill={K.blue} stroke={K.ink} strokeWidth={SW} /><path d="M-12 -20L24 0L-12 20Z" fill={K.white} transform={`scale(${1 + 0.12 * Math.sin(f / 5)})`} /></g>;
  if (k === 1) return <g transform={`rotate(${f * 1.2})`}><path {...st} fill={K.yellow} d={Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2, r = i % 4 < 2 ? 44 : 32; return `${i ? "L" : "M"}${Math.cos(a) * r} ${Math.sin(a) * r}`; }).join("") + "Z"} /><circle r={13} fill={K.white} stroke={K.ink} strokeWidth={SW} /></g>;
  if (k === 2) return <g transform={`rotate(${Math.sin(f / 4) * 9 * p})`}><path d="M-34 38L-26 10L22 -38L38 -22L-10 26Z" fill={K.peach} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /><path d="M-34 38L-26 10L-10 26Z" fill={K.white} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /></g>;
  return <g>{[[30, -30], [30, 30]].map(([x, y], i) => <g key={i}><path {...st} d={`M-28 0L${x} ${y}`} pathLength={1} strokeDasharray={`${p} 2`} /><circle cx={x} cy={y} r={14 * p} fill={K.green} stroke={K.ink} strokeWidth={SW} /></g>)}<circle cx={-28} r={16} fill={K.green} stroke={K.ink} strokeWidth={SW} /></g>;
};
const Definition: React.FC<StageProps> = ({ f, cue, line }) => {
  const inn = line(20) - 6, ver = cue(20, "1.0"), up = P(f, line(21) - 6, 18, E.inOut), at = [cue(21, "use"), cue(21, "samjho"), cue(21, "badlo"), cue(21, "share")], first = P(f, inn, 16, E.back);
  const named = P(f, cue(20, "definition") - 4, 14, E.inOut);
  return (
    <Fade f={f} from={inn} to={line(22) - 4}>
      <At x={780} y={mix(560, 350, up)} s={mix(1, 0.56, up) * first} r={mix(-1.5, 0, up)}>
        <rect x={-464} y={-196} width={940} height={410} rx={28} fill={K.ink} opacity={0.1} /><rect x={-470} y={-210} width={940} height={410} rx={28} fill={K.white} stroke={K.ink} strokeWidth={SW} /><rect x={-448} y={-188} width={896} height={366} rx={18} fill="none" stroke={K.green} strokeWidth={5} />
        <Txt y={-112} size={34} font={MONO} w={500} c={K.green} ls={3}>OPEN SOURCE INITIATIVE</Txt>
        <g opacity={named}><Txt y={-10} size={80} font={SERIF}>Open Source AI</Txt><Txt y={76} size={80} font={SERIF}>Definition</Txt></g>
        <At x={352} y={104} r={-10} s={mix(2.6, 1, P(f, ver, 8, E.in))} o={P(f, ver, 6)}><circle r={74} fill={K.green} stroke={K.ink} strokeWidth={SW} /><Txt y={22} size={60} c={K.white}>1.0</Txt></At>
      </At>
      <Note id="df-4" x={1110} y={330} p={P(f, cue(21, "Chaar"), 14)} w={260} size={70}>4 azaadi</Note>
      {["Use karo", "Samjho", "Badlo", "Share karo"].map((t, i) => { const p = P(f, at[i] - 4, 14, E.back), x = 270 + i * 340; return (
        <g key={t}><rect x={x - 145} y={540} width={290} height={300} rx={26} fill="none" stroke={K.mute} strokeWidth={3} strokeDasharray="12 12" opacity={0.6 * up * (1 - Math.min(1, p))} />
          <At x={x} y={690 - 40 * (1 - p)} s={p} r={[-2, 1.4, -1, 2][i] * p}><rect x={-145} y={-150} width={290} height={300} rx={26} fill={[K.sky, "#fdf1cf", K.peachSoft, GREENS][i]} stroke={K.ink} strokeWidth={SW} /><At x={0} y={-36} s={1.5}><IconArt k={i} f={f} p={P(f, at[i] + 4, 12)} /></At><Txt y={102} size={44}>{t}</Txt></At></g>); })}
    </Fade>
  );
};
const ThreeThings: React.FC<StageProps> = ({ f, cue, line }) => {
  const inn = line(22) - 6, at = [cue(22, "weights"), cue(22, "code") - 10, cue(22, "data")], zoom = P(f, line(23) - 8, 18, E.inOut), again = cue(23, "waisa"), man = cue(23, "skilled"), olmo = P(f, line(24) - 6, 16, E.inOut);
  const tick = [cue(24, "data"), cue(24, "code"), cue(24, "weights")], pub = cue(24, "public"), boxX = mix(780, 330, zoom) + (780 - 330) * olmo;
  const names: [string, string][] = [["WEIGHTS", GREENS], ["CODE", K.sky], ["DATA KI DETAIL", K.peachSoft]];
  return (
    <Fade f={f} from={inn} to={line(25) - 4}>
      <At x={boxX} y={866} s={mix(1.55, 1.25, zoom) + 0.4 * olmo}><LevelBox lid={1} clear={1} inside={<g>
        <At x={0} y={-88}><Model f={f} happy={1} glow={olmo} talk={f > line(24) && f < line(24) + 30} /></At>
      </g>} front={<At x={0} y={-6} s={P(f, cue(24, "OLMo") - 3, 12, E.back)}><rect x={-108} y={-42} width={216} height={64} rx={14} fill={K.blue} stroke={K.ink} strokeWidth={SW} /><Txt y={2} size={34} c={K.white}>Ai2 OLMo</Txt></At>} /></At>
      {/* three things drop in */}
      {names.map(([t, c], i) => { const p = P(f, at[i] - 6, 12, E.back), d = P(f, at[i] + 12, 18, E.in); const x = mix([330, 780, 1230][i], 780, d), y = mix(430, 640, d); return d < 1 ? <At key={t} x={x} y={y + bob(f, 4, 15, i) * (1 - d)} s={p * mix(1, 0.4, d)} r={[-4, 0, 4][i]}><Chip w={i === 2 ? 330 : 250} h={104} size={31} mono fill={c}>{t}</Chip></At> : null; })}
      {names.map(([t], i) => <g key={`g${t}`} opacity={0.8 * P(f, inn + 8 + i * 5, 8) * (1 - P(f, at[i] - 6, 6))}><At x={[330, 780, 1230][i]} y={430}><Chip w={i === 2 ? 330 : 250} h={104} size={52} fill="none" dash stroke={K.mute} c={K.mute}>?</Chip></At></g>)}
      <Note id="tt-3" x={660} y={300} p={P(f, cue(22, "teen"), 12) * (1 - zoom)} w={300} size={72}>3 cheezein</Note>
      <g opacity={1 - zoom}>{[0, 1, 2].map((i) => <At key={i} x={690 + i * 90} y={836} s={P(f, at[i] + 28, 9, E.back)}><Tick /></At>)}</g>
      {/* the data card opens up: enough detail to rebuild it */}
      <g opacity={zoom * (1 - olmo)}>
        <At x={mix(500, 760, zoom)} y={mix(760, 520, zoom)} s={zoom} r={-1.5}><rect x={-204} y={-226} width={420} height={470} rx={22} fill={K.ink} opacity={0.1} /><rect x={-210} y={-236} width={420} height={470} rx={22} fill={K.white} stroke={K.ink} strokeWidth={SW} /><Txt x={-176} y={-178} size={24} font={MONO} w={500} c={K.peach} a="start" ls={3}>DATA KI DETAIL</Txt>
          {["Kahan se aaya", "Kaise chuna", "Kaise label kiya", "Kaise saaf kiya"].map((t, i) => { const p = P(f, line(23) + 4 + i * 8, 10); return <g key={t} opacity={p} transform={`translate(${-20 * (1 - p)} 0)`}><At x={-150} y={-100 + i * 84} s={0.75}><Tick /></At><Txt x={-108} y={-88 + i * 84} size={34} a="start">{t}</Txt></g>; })}</At>
        <Draw p={P(f, man, 12)} sw={6} c={K.peach} d="M1000 560C1050 540 1080 545 1112 566M1112 566l-24 -4M1112 566l-8 -24" />
        <At x={1240} y={700} s={1.35 * P(f, again - 2, 16, E.back)}><Model f={f + 40} happy={1} c={K.green} /></At>
        <At x={1190} y={420} s={P(f, man - 2, 12, E.back)}><Bubble w={330} size={32} tail="l">Main bana lunga!</Bubble></At>
        <Note id="tt-d" x={1140} y={876} p={P(f, cue(23, "dobara"), 12)} w={250} size={60} r={-2}>dobara!</Note>
      </g>
      {/* OLMo: all three public */}
      {(["DATA", "CODE", "WEIGHTS"]).map((t, i) => <At key={t} x={[330, 780, 1230][i]} y={[520, 330, 520][i] + bob(f, 6, 16, i)} s={P(f, tick[i] - 4, 12, E.back)} r={[-4, 0, 4][i]}><Chip w={250} h={104} size={32} mono fill={[K.peachSoft, K.sky, GREENS][i]}>{t}</Chip><At x={112} y={-46} s={P(f, tick[i] + 5, 9, E.back)}><Tick /></At></At>)}
      <Note id="tt-p" x={1080} y={740} p={P(f, pub, 14)} w={300} size={80} c={K.green}>sab public</Note>
    </Fade>
  );
};

// ---------- the dhaaba ----------
export const Thali: React.FC<{ f: number; spice?: number }> = ({ f, spice = 0 }) => (
  <g><ellipse cy={10} rx={98} ry={24} fill={K.ink} opacity={0.12} /><ellipse rx={94} ry={32} fill="#c9d2e6" stroke={K.ink} strokeWidth={SW} /><ellipse cy={-6} rx={74} ry={21} fill={K.white} stroke={K.ink} strokeWidth={3} />
    <path d="M-58 -12Q-34 -46 -8 -12Z" fill={K.white} stroke={K.ink} strokeWidth={SW} /><path d="M4 -16H60Q58 6 32 6Q6 6 4 -16Z" fill={spice > 0.5 ? K.red : K.yellow} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /><ellipse cx={32} cy={-16} rx={28} ry={8} fill={spice > 0.5 ? K.peach : "#f8d978"} stroke={K.ink} strokeWidth={3} />
    {[0, 1].map((i) => <path key={i} d={`M${20 + i * 24} -36q-9 -12 0 -24t0 -24`} fill="none" stroke={K.mute} strokeWidth={5} strokeLinecap="round" opacity={0.35 + 0.3 * Math.sin(f / 7 + i * 2)} />)}</g>
);
export const Person: React.FC<{ f: number; hat?: boolean; happy?: number }> = ({ f, hat, happy = 1 }) => (
  <g><path d="M-62 150V70Q-62 14 0 14Q62 14 62 70V150Z" fill={hat ? K.white : K.blue} stroke={K.ink} strokeWidth={SW} /><circle cy={-32} r={46} fill="#e9b48a" stroke={K.ink} strokeWidth={SW} />
    {hat ? <path d="M-44 -58Q-66 -104 -26 -104Q0 -130 26 -104Q66 -104 44 -58Z" fill={K.white} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /> : <path d="M-46 -34Q-50 -84 0 -82Q50 -84 46 -34Q30 -58 -10 -56Q-34 -56 -46 -34Z" fill={K.ink} />}
    <circle cx={-15} cy={-30} r={5} fill={K.ink} /><circle cx={17} cy={-30} r={5} fill={K.ink} /><path d={`M-14 -11Q1 ${-11 + 14 * happy} 16 -11`} fill="none" stroke={K.ink} strokeWidth={SW} strokeLinecap="round" />
    {hat && <path d={`M58 84L${104 + Math.sin(f / 4) * 8} ${58 + Math.cos(f / 4) * 8}`} stroke={K.ink} strokeWidth={9} strokeLinecap="round" />}</g>
);
const Dhaaba: React.FC<StageProps> = ({ f, cue, line }) => {
  const inn = line(25) - 6, build = inn + 4, order = cue(26, "order"), kit = cue(26, "Kitchen") - 4, menu = cue(26, "Menu"), ow = line(27) - 8, pack = cue(27, "pack"), home = cue(27, "ghar"), tad = cue(27, "tadka"), rec = cue(27, "recipe"), os = line(28) - 8;
  const parts = [cue(28, "recipe"), cue(28, "ingredients"), cue(28, "tareeka")], self = cue(28, "Khud"), chk = cue(28, "check");
  const b = (d: number) => P(f, build + d, 14, E.back), mv = P(f, ow, 20, E.inOut), bye = P(f, os, 16, E.inOut), shut = P(f, kit, 14, E.inOut), go = P(f, home - 4, 30, E.inOut), fire = P(f, tad, 6) * (1 - P(f, tad + 30, 14)), cook = P(f, self, 14);
  const lab = f >= os + 6 ? 2 : f >= ow + 4 ? 1 : f >= line(26) - 4 ? 0 : -1, labAt = [line(26) - 4, ow + 4, os + 6][Math.max(0, lab)];
  return (
    <Fade f={f} from={inn} to={line(29) - 4}>
      {/* which level this stands for */}
      {lab >= 0 && <At x={1240} y={296} s={P(f, labAt, 12, E.back)}><Chip w={360} h={76} size={36} fill={K.blue} c={K.white}>{`= ${LEVELS[lab].n}`}</Chip></At>}
      {/* the dhaaba */}
      <g opacity={1 - bye} transform={`translate(${-320 * mv - 300 * bye} 0)`}>
        <At x={720} y={884} s={mix(1, 0.72, mv)}>
          <g opacity={b(0)}><ellipse rx={420} ry={16} fill={K.ink} opacity={0.12} /></g>
          <g transform={`translate(0 ${80 * (1 - b(0))})`} opacity={Math.min(1, b(0))}><rect x={-370} y={-400} width={740} height={400} rx={10} fill="#f6e3c5" stroke={K.ink} strokeWidth={SW} />
            <rect x={-310} y={-300} width={390} height={180} rx={8} fill="#7c4a2d" stroke={K.ink} strokeWidth={SW} />
            <clipPath id="dh-win"><rect x={-308} y={-298} width={386} height={176} /></clipPath>
            <g clipPath="url(#dh-win)"><circle cx={-20} cy={-190} r={110} fill={K.yellow} opacity={0.25 + 0.08 * Math.sin(f / 4)} /><At x={-190} y={-170} s={0.95}><Person f={f} hat /></At><path d="M-70 -150H40L24 -122H-54Z" fill={K.ink} />{[0, 1, 2].map((i) => <path key={i} d={`M${-50 + i * 34} -164q-12 -18 0 -34t0 -34`} fill="none" stroke={K.white} strokeWidth={7} strokeLinecap="round" opacity={0.4 + 0.3 * Math.sin(f / 6 + i * 2)} />)}
              <g transform={`translate(0 ${-184 * (1 - shut)})`}><rect x={-312} y={-302} width={394} height={186} fill="#8d97ad" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M-312 ${-286 + i * 22}H84`} stroke={K.ink} strokeOpacity={0.35} strokeWidth={4} />)}<At x={-115} y={-200} s={1.1}><Padlock /></At></g></g>
            <rect x={-340} y={-122} width={450} height={30} rx={8} fill="#a5673f" stroke={K.ink} strokeWidth={SW} /><rect x={-322} y={-92} width={414} height={92} fill="#c98a5c" stroke={K.ink} strokeWidth={SW} />
            <rect x={150} y={-280} width={170} height={280} rx={8} fill="#a5673f" stroke={K.ink} strokeWidth={SW} /><circle cx={176} cy={-140} r={8} fill={K.yellow} /></g>
          {/* awning + sign */}
          <g transform={`translate(0 ${-120 * (1 - b(6))})`} opacity={Math.min(1, b(6))}>{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${-400 + i * 80} -410H${-320 + i * 80}V-352A40 40 0 0 1 ${-400 + i * 80} -352Z`} fill={i % 2 ? K.white : K.peach} stroke={K.ink} strokeWidth={SW} />)}</g>
          <At x={0} y={-478} s={b(12)} r={bob(f, 0.8, 16)}><rect x={-230} y={-56} width={460} height={104} rx={18} fill={K.yellow} stroke={K.ink} strokeWidth={SW} /><Txt y={26} size={72} font={SERIF}>Dhaaba</Txt></At>
          {[-340, -300, 300, 340].map((x, i) => <circle key={x} cx={x} cy={-436} r={9 * b(14)} fill={Math.sin(f / 6 + i * 1.6) > 0 ? K.yellow : K.peach} stroke={K.ink} strokeWidth={3} />)}
          {/* order: a plate comes out, that's all you get */}
          <At x={mix(-110, 20, P(f, order + 4, 14, E.back))} y={-140} s={P(f, order + 4, 12, E.back) * (1 - mv)}><Thali f={f} /></At>
          <At x={235} y={-190} s={P(f, menu - 3, 12, E.back)} r={-3}><rect x={-104} y={-120} width={208} height={220} rx={12} fill={K.ink} stroke={K.ink} strokeWidth={SW} /><Txt y={-72} size={34} c={K.yellow}>MENU</Txt>{["Dal", "Roti", "Paneer"].map((t, i) => <g key={t}><Txt x={-80} y={-24 + i * 44} size={27} c={K.white} a="start">{t}</Txt><Txt x={80} y={-24 + i * 44} size={27} c={K.white} a="end">₹ ?</Txt></g>)}</At>
        </At>
        <At x={1230} y={736} s={P(f, order - 10, 14, E.back) * (1 - mv)}><Person f={f} happy={f > kit ? 0.1 : 1} /></At>
        <At x={1210} y={590} s={P(f, order - 2, 10, E.back) * (1 - P(f, kit - 6, 8))}><Bubble w={250} tail="l">Ek dal roti!</Bubble></At>
      </g>
      {/* take-away: home, own tadka, no recipe */}
      {mv > 0 && <g opacity={mv * (1 - bye)} transform={`translate(${-200 * bye} 0)`}>
        <At x={1100} y={884} s={P(f, ow + 8, 16, E.back)}><ellipse rx={330} ry={14} fill={K.ink} opacity={0.12} /><path d="M-290 0V-300H290V0Z" fill={K.white} stroke={K.ink} strokeWidth={SW} /><path d="M-340 -290L0 -480L340 -290Z" fill={K.blue} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /><Txt y={-330} size={40} c={K.white}>Tumhara ghar</Txt>
          <path d="M-250 -86H250V-60H-250Z" fill="#c98a5c" stroke={K.ink} strokeWidth={SW} /></At>
        {go < 1 && f > pack - 6 && (() => { const [x, y] = onCurve([430, 700], [700, 330], [1040, 770], go); return <At x={x} y={y} s={P(f, pack - 4, 12, E.back)} r={mix(-6, 6, go)}><path d="M-60 -34Q0 -112 60 -34" fill="none" stroke={K.ink} strokeWidth={7} /><path d="M-72 -36H72L60 62H-60Z" fill={K.kraft} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /><Txt y={26} size={30}>Parcel</Txt></At>; })()}
        <At x={1040} y={776} s={1.1 * P(f, home + 24, 10, E.back)}><Thali f={f} spice={P(f, tad + 8, 6)} /></At>
        <At x={1236} y={mix(776, 690, P(f, tad - 2, 10))} r={-18 * P(f, tad - 2, 10)} s={P(f, tad - 12, 10, E.back)}><path d="M44 -10H118" stroke={K.ink} strokeWidth={13} strokeLinecap="round" /><path d="M-46 -22H46Q44 20 0 20Q-44 20 -46 -22Z" fill={K.ink} />{fire > 0 && [-22, 2, 24].map((x, i) => <path key={x} transform={`translate(${x} -24) scale(1 ${fire * (0.8 + 0.35 * Math.sin(f / 2 + i * 2))})`} d="M-14 0Q-16 -34 0 -62Q16 -34 14 0Z" fill={i === 1 ? K.yellow : K.peach} />)}</At>
        <Note id="dh-t" x={850} y={668} p={P(f, tad + 4, 10) * (1 - P(f, rec - 6, 6))} w={220} size={62}>chhann!</Note>
        <At x={1370} y={520} s={P(f, rec - 3, 12, E.back)} r={5}><rect x={-78} y={-96} width={156} height={192} rx={14} fill={K.white} stroke={K.ink} strokeWidth={SW} /><Txt y={-46} size={29}>Recipe</Txt><Txt y={56} size={96} font={HAND} w={700} c={K.peach}>?</Txt><At x={70} y={-90} s={P(f, rec + 10, 9, E.back)}><Tick bad /></At></At>
      </g>}
      {/* open source: the recipe book, the ingredients, the method */}
      {f > os && <g opacity={bye}>
        <At x={470} y={590} s={P(f, parts[0] - 5, 16, E.back)} r={-2}><path d="M-300 -230Q-150 -270 0 -226Q150 -270 300 -230V220Q150 180 0 224Q-150 180 -300 220Z" fill={K.white} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /><path d="M0 -226V224" stroke={K.ink} strokeWidth={SW} />
          <Txt x={-150} y={-168} size={42} font={SERIF}>Recipe</Txt><Txt x={150} y={-168} size={34} font={SERIF} c={K.peach}>Tareeka</Txt>
          {["Dal", "Tamatar", "Jeera", "Ghee"].map((t, i) => <g key={t} opacity={P(f, parts[1] - 6 + i * 4, 8)}><circle cx={-246} cy={-108 + i * 70} r={17} fill={[K.yellow, K.red, "#a5673f", "#f8d978"][i]} stroke={K.ink} strokeWidth={3} /><Txt x={-214} y={-97 + i * 70} size={33} a="start">{t}</Txt></g>)}
          {["1. Dal ubaalo", "2. Tadka lagao", "3. Milao"].map((t, i) => <g key={t} opacity={P(f, parts[2] - 6 + i * 5, 8)}><Txt x={36} y={-86 + i * 76} size={31} a="start">{t}</Txt></g>)}</At>
        <At x={1100} y={690} s={1.15 * P(f, self - 6, 14, E.back)}><Person f={f} hat /></At>
        <At x={1310} y={800} s={1.1 * cook * P(f, self, 10, E.back)}><Thali f={f} spice={1} /></At>
        <At x={mix(1420, 1322, P(f, chk - 4, 14, E.inOut)) + bob(f, 12, 8)} y={mix(520, 760, P(f, chk - 4, 14, E.inOut))} s={P(f, chk - 8, 10, E.back)}><path d="M46 46L92 92" stroke={K.ink} strokeWidth={20} strokeLinecap="round" /><circle r={60} fill={K.white} fillOpacity={0.35} stroke={K.ink} strokeWidth={11} /></At>
        <At x={1330} y={620} s={P(f, chk + 12, 10, E.back)}><Tick /></At><Note id="dh-ok" x={1010} y={450} p={P(f, chk + 14, 14)} w={360} size={62} c={K.green}>sab pata hai!</Note>
      </g>}
    </Fade>
  );
};

// ---------- security ----------
const Security: React.FC<StageProps> = ({ f, cue, line }) => {
  const inn = line(29) - 6, op = cue(29, "Open"), safe = cue(29, "safe"), nah = cue(29, "nahi"), l30 = line(30) - 6, mine = cue(30, "tumhara"), l31 = line(31) - 6, unk = cue(31, "pata"), bad = cue(31, "galat"), l32 = line(32) - 6, test = cue(32, "test"), off = cue(32, "official");
  const tests = P(f, off - 20, 14, E.inOut), dome = P(f, l30 + 10, 24, E.inOut);
  return (
    <g>
      <Fade f={f} from={inn} to={l30 + 4}>
        <Txt x={430} y={620} size={190} font={SERIF} c={K.blue}><tspan opacity={P(f, op - 2, 10)}>Open</tspan></Txt>
        <At x={780 + shake(f, nah + 6, 9)} y={570} s={mix(2, 1, P(f, nah - 2, 8, E.in))} o={P(f, nah - 2, 6)}><path d="M-60 -30H60M-60 24H60M34 -84L-34 78" stroke={K.red} strokeWidth={20} strokeLinecap="round" /></At>
        <Txt x={1110} y={620} size={190} font={SERIF} c={K.green}><tspan opacity={P(f, safe - 2, 10)}>Safe</tspan></Txt>
        <At x={mix(780, 1370, P(f, op - 8, 16, E.inOut))} y={mix(560, 440, P(f, op - 8, 16, E.inOut))} s={mix(3.2, 1.3, P(f, op - 8, 16, E.inOut)) * P(f, inn, 11, E.back)} r={bob(f, 9, 9)}><Padlock shut={1 - P(f, nah + 4, 6)} /></At>
      </Fade>
      <Fade f={f} from={l30} to={l31 + 4}>
        <Draw p={dome} c={K.green} sw={10} d="M330 884V640Q330 290 780 290Q1230 290 1230 640V884" />
        <path d="M330 884V640Q330 290 780 290Q1230 290 1230 640V884Z" fill={K.green} opacity={0.08 * dome} />
        <At x={780} y={860} s={1.6 * P(f, l30, 14, E.back)}><LaptopArt id="sc-lap"><rect width={300} height={188} fill={K.sky} /><At x={150} y={100} s={1.02}><Model f={f} happy={1} /></At></LaptopArt></At>
        {[0, 1, 2, 3, 4, 5].map((i) => { const t = f / 34 + (i * Math.PI) / 3; return <At key={i} x={780 + Math.cos(t) * 370} y={600 + Math.sin(t) * 130} s={P(f, mine - 4 + i * 3, 10, E.back)}><Chip w={104} h={50} size={25} mono fill={K.peachSoft}>data</Chip></At>; })}
        <At x={780} y={292} s={1.2 * P(f, mine + 14, 10, E.back)}><Padlock /></At>
      </Fade>
      <Fade f={f} from={l31} to={l32 + 4}>
        <At x={940} y={560} s={2.4 * P(f, l31, 14, E.back)}><Model f={f} happy={mix(0.6, -0.4, P(f, bad, 10))} look={-1} glow={0.6} c={f > bad + 6 ? "#7f6fd0" : K.blue} /></At>
        {Array.from({ length: 8 }, (_, i) => { const t = P(f, l31 + 6 + i * 15, 34, E.inOut), poison = i % 3 === 1 && f > bad - 30, [x, y] = onCurve([100, 350 + (i % 4) * 130], [400, 250 + (i % 2) * 560], [780, 590], t); return t > 0 && t < 1 ? <At key={i} x={x} y={y} s={mix(1.15, 0.5, t)} r={mix(-14, 14, t)}>{f > unk ? <Page q /> : <Page />}{poison && <circle cx={30} cy={-40} r={16} fill={K.red} stroke={K.ink} strokeWidth={3} />}</At> : null; })}
        <At x={1270} y={400} s={P(f, bad - 2, 12, E.back)}><Bubble w={300} size={34} fill={K.peachSoft} tail="l">Galat info?</Bubble></At><At x={1300} y={560} s={P(f, cue(31, "biased") - 2, 12, E.back)}><Bubble w={250} size={34} fill={K.peachSoft} tail="l">Biased?</Bubble></At>
        <Note id="sc-q" x={150} y={866} p={P(f, unk, 14)} w={600} size={62}>kya padha? pata nahi</Note>
      </Fade>
      <Fade f={f} from={l32} to={line(33) - 2}>
        <g opacity={1 - tests} transform={`translate(${-200 * tests} 0)`}>
          <At x={420} y={610} s={2 * P(f, l32, 14, E.back)}><Model f={f} look={1} talk={f > test - 10 && f < test + 20} /></At>
          <At x={960} y={580} s={P(f, l32 + 8, 14, E.back)} r={1.2}><rect x={-290} y={-240} width={600} height={500} rx={24} fill={K.ink} opacity={0.1} /><rect x={-300} y={-250} width={600} height={500} rx={24} fill={K.white} stroke={K.ink} strokeWidth={SW} /><Txt x={-262} y={-190} size={24} font={MONO} w={500} c={K.peach} a="start" ls={3}>TUMHARA TEST</Txt>
            {["Mera asli email", "Mera asli data", "Mera asli code"].map((t, i) => <g key={t}><Txt x={-262} y={-92 + i * 118} size={42} a="start">{t}</Txt><path d={`M-262 ${-58 + i * 118}H170`} stroke={K.ink} strokeOpacity={0.15} strokeWidth={3} /><At x={234} y={-106 + i * 118} s={1.25 * P(f, test - 16 + i * 9, 9, E.back)}><Tick bad={i === 1} /></At></g>)}</At>
        </g>
        <g opacity={tests}>
          <At x={450} y={580} s={mix(0.8, 1.7, tests)} r={-3}><FileCard /></At><At x={590} y={420} s={1.9 * P(f, off, 11, E.back)}><Tick /></At><Txt x={450} y={820} size={42} c={K.green}>Official source</Txt>
          <At x={1090 + shake(f, off + 20, 8)} y={580} s={mix(0.8, 1.7, tests)} r={5}><g opacity={1 - 0.45 * P(f, off + 14, 8)}><FileCard label="free!!" /></g></At><At x={1230} y={420} s={1.9 * P(f, off + 14, 11, E.back)}><Tick bad /></At><Txt x={1090} y={820} size={42} c={K.red}>Koi bhi random link</Txt>
        </g>
      </Fade>
    </g>
  );
};

// ---------- choosing ----------
const Choose: React.FC<StageProps> = (p) => {
  const { f, cue, line } = p;
  const inn = line(33) - 4, land = [cue(34, "API"), cue(35, "Open"), cue(36, "Open")], from = [line(34) - 4, line(35) - 4, line(36) - 4], out = line(37) - 4, rd = cue(37, "padho"), word = cue(37, "Open"), trust = cue(37, "license#1");
  const k = f >= from[2] ? 2 : f >= from[1] ? 1 : f >= from[0] ? 0 : -1, lp = k >= 0 ? P(f, land[k] - 4, 10) * (k < 2 ? 1 - P(f, from[k + 1] - 2, 6) : 1) : 0;
  const top = (i: number) => 884 - LEVELS[i].h - (i ? 356 : 224), prev = k <= 0 ? 0 : k - 1, go = k >= 0 ? P(f, land[k] - 10, 14, E.inOut) : 0;
  const px = k < 0 ? 780 : mix(k === 0 ? 780 : LEVELS[prev].x, LEVELS[k].x, go), py = k < 0 ? top(1) - 10 : mix(k === 0 ? top(1) - 10 : top(prev), top(k), go) - Math.sin(go * Math.PI) * 50;
  const needs = [["Jaldi shuru", "bina setup"], ["Data ghar pe", "ya offline"], ["Research, audit", "poori transparency"]];
  const t2 = P(f, word - 4, 14, E.back);
  return (
    <g>
      <Fade f={f} from={inn} to={out + 6}>
        <Trio {...p} appear={LONG_AGO} lit={k < 0 ? undefined : k} litP={lp} />
        <At x={px} y={py + bob(f, 4, 8)} s={P(f, inn + 4, 12, E.back)}><path d="M0 0L-15 -24H15Z" fill={K.peach} /><rect x={-66} y={-78} width={132} height={58} rx={20} fill={K.peach} /><Txt y={-38} size={32} c={K.white}>{lp > 0.5 ? "Tum!" : "Tum ?"}</Txt></At>
        {k >= 0 && <At key={k} x={340} y={318} s={P(f, from[k] + 4, 13, E.back)} r={-1.5}><rect x={-206} y={-74} width={412} height={148} rx={24} fill={[K.sky, K.peachSoft, GREENS][k]} stroke={K.ink} strokeWidth={SW} /><Txt y={-10} size={42}>{needs[k][0]}</Txt><Txt y={40} size={31} w={700} c={K.mute}>{needs[k][1]}</Txt></At>}
        {[0, 1, 2].map((i) => <At key={i} x={LEVELS[i].x + 150} y={884 - LEVELS[i].h} s={1.1 * P(f, land[i] + 4, 9, E.back)}><Tick /></At>)}
      </Fade>
      <Fade f={f} from={out} to={line(38) - 4}>
        <At x={980} y={574} s={P(f, out + 2, 14, E.back) * (1 + 0.06 * P(f, trust, 12))} r={1.5}><rect x={-254} y={-296} width={520} height={620} rx={22} fill={K.ink} opacity={0.1} /><rect x={-260} y={-310} width={520} height={620} rx={22} fill={K.white} stroke={f > trust ? K.green : K.ink} strokeWidth={f > trust ? 9 : SW} /><Txt y={-214} size={64} font={SERIF}>License</Txt>
          {Array.from({ length: 7 }, (_, i) => { const y = -140 + i * 56, w = [400, 360, 410, 300, 390, 340, 220][i], hl = P(f, rd - 6 + i * 4, 8); return <g key={i}><rect x={-206} y={y - 16} width={(w + 12) * hl} height={34} rx={8} fill={K.yellow} opacity={0.6} /><rect x={-200} y={y - 7} width={w} height={15} rx={7} fill={K.mute} opacity={0.5} /></g>; })}<At x={196} y={250} s={1.7 * P(f, trust + 2, 10, E.back)}><Tick /></At></At>
        <At x={400 + shake(f, word + 16, 7)} y={570} r={-9} s={t2}><g opacity={1 - 0.5 * P(f, word + 12, 8)}><rect x={-190} y={-74} width={380} height={142} rx={22} fill={K.white} stroke={K.green} strokeWidth={12} /><Txt y={32} size={96} c={K.green} ls={6}>OPEN</Txt></g><Draw p={P(f, word + 10, 9)} c={K.red} sw={15} d="M-214 40C-90 0 60 -10 216 -50" /></At>
        <At x={mix(1260, 1180, P(f, rd, 16)) + bob(f, 22, 9)} y={mix(400, 520, P(f, rd, 30))} s={1.2 * P(f, out + 12, 12, E.back)}><path d="M46 46L104 104" stroke={K.ink} strokeWidth={22} strokeLinecap="round" /><circle r={64} fill={K.sky} fillOpacity={0.45} stroke={K.ink} strokeWidth={12} /></At>
      </Fade>
    </g>
  );
};

// ---------- ending ----------
const Ending: React.FC<StageProps> = (p) => {
  const { f, cue, line } = p;
  const inn = line(38) - 4, l39 = line(39) - 4, l40 = line(40) - 4, l41 = line(41) - 4, com = cue(39, "Comment"), lap = cue(40, "laptop"), show = cue(40, "chala"), sub = cue(41, "subscribe"), press = f > sub + 10 && f < sub + 16 ? 0.93 : 1;
  const typed = "Mera favourite: Llama!".slice(0, Math.max(0, Math.round((f - l39 - 6) * 0.75))), on = f > sub + 12;
  return (
    <g>
      <Fade f={f} from={inn} to={l39 + 4}><Trio {...p} appear={LONG_AGO} />{[0, 1, 2].map((i) => <At key={i} x={LEVELS[i].x + 150} y={884 - LEVELS[i].h} s={1.4 * P(f, cue(38, "teen") - 2 + i * 7, 11, E.back)}><Tick /></At>)}</Fade>
      <Fade f={f} from={l39} to={l40 + 4}>
        {["claude.png", "chatgpt.png"].map((s, i) => <At key={s} x={450 + i * 220} y={420 + bob(f, 6, 14, i)} s={P(f, l39 + i * 4, 12, E.back)}><AppTile src={s} size={140} /></At>)}
        {["Llama", "OLMo"].map((t, i) => <At key={t} x={890 + i * 220} y={420 + bob(f, 6, 14, i + 2)} s={P(f, l39 + 8 + i * 4, 12, E.back)}><rect x={-64} y={-64} width={128} height={128} rx={30} fill={K.white} stroke={K.ink} strokeWidth={SW} /><Txt y={12} size={34}>{t}</Txt></At>)}
        <At x={780} y={700} s={P(f, com - 12, 13, E.back)}><rect x={-444} y={-56} width={900} height={128} rx={64} fill={K.ink} opacity={0.1} /><rect x={-450} y={-64} width={900} height={128} rx={64} fill={K.white} stroke={K.ink} strokeWidth={SW} /><circle cx={-384} r={38} fill={K.peach} stroke={K.ink} strokeWidth={SW} /><Txt x={-324} y={15} size={42} a="start">{typed}{f % 16 < 9 ? "|" : ""}</Txt></At>
      </Fade>
      <Fade f={f} from={l40} to={l41 + 4}>
        <At x={720} y={866} s={2.1 * P(f, l40, 14, E.back)}><LaptopArt id="en-lap" open={P(f, l40 + 6, 16, E.back)}><rect width={300} height={188} fill={f > show ? K.sky : "#eef1f8"} />
          <At x={150} y={106} s={1.02 * P(f, lap - 4, 14, E.back)}><Model f={f} happy={1} talk={f > show} /></At>
          <At x={246} y={48} s={P(f, show, 10, E.back)}><Bubble w={92} h={46} size={25} tail="l">Hi!</Bubble></At></LaptopArt></At>
        <Note id="en-av" x={1130} y={420} p={P(f, cue(40, "agli"), 14)} w={330} size={80}>agli video?</Note>
        <Draw p={P(f, cue(40, "agli") + 14, 12)} c={K.peach} sw={7} d="M1240 450C1240 520 1190 560 1120 580M1120 580l22 -22M1120 580l30 8" />
      </Fade>
      <Fade f={f} from={l41} to={p.end + 60}>
        <At x={780} y={350} s={1.3 * P(f, l41, 14, E.back)}><Model f={f} happy={1} glow={1} talk={f < sub + 20} /></At>
        <At x={780} y={610} s={P(f, l41 + 5, 13, E.back) * press}><rect x={-290} y={-70} width={600} height={156} rx={40} fill={K.ink} opacity={0.14} /><rect x={-300} y={-78} width={600} height={156} rx={40} fill={on ? K.green : K.red} stroke={K.ink} strokeWidth={SW} /><Txt y={26} size={76} c={K.white}>{on ? "Subscribed ✓" : "Subscribe"}</Txt></At>
        <At x={mix(1240, 990, P(f, sub - 2, 14, E.inOut))} y={mix(820, 650, P(f, sub - 2, 14, E.inOut))} s={2.4 * P(f, sub - 6, 8)}><path d="M0 0V38L10 29L17 45L25 41L18 26H31Z" fill={K.white} stroke={K.ink} strokeWidth={3} strokeLinejoin="round" /></At>
        {on && Array.from({ length: 26 }, (_, i) => { const t = (f - sub - 12) / 34, a = (i / 26) * Math.PI * 2, v = 280 + ((i * 53) % 150); return t < 1 ? <rect key={i} x={780 + Math.cos(a) * v * E.out(t) * 1.4} y={610 + Math.sin(a) * v * E.out(t) + 200 * t * t} width={18} height={12} rx={3} fill={[K.peach, K.blue, K.yellow, K.green][i % 4]} opacity={1 - t} transform={`rotate(${i * 40 + f * 6} ${780 + Math.cos(a) * v * E.out(t) * 1.4} ${610 + Math.sin(a) * v * E.out(t) + 200 * t * t})`} /> : null; })}
        <Txt x={780} y={790} size={36} w={700} c={K.mute}>@techonomics_in</Txt>
      </Fade>
    </g>
  );
};

export const SecondHalf: React.FC<StageProps> = (p) => {
  const { f, cue, line } = p;
  const lvl = (i: number, l: number, out: number) => <Fade f={f} from={line(l) - 6} to={out}><Trio {...p} appear={LONG_AGO} lit={i} litP={P(f, cue(l, "open") - 8, 12)} />{Array.from({ length: i }, (_, k) => <At key={k} x={LEVELS[k].x + 150} y={884 - LEVELS[k].h} s={1.1 * P(f, line(l) + 4, 10, E.back)}><Tick /></At>)}</Fade>;
  return (
    <g>
      {lvl(1, 12, cue(12, "yahan") + 2)}
      <Weights2 {...p} /><License {...p} /><Hidden {...p} />
      {lvl(2, 19, line(20) - 2)}
      <Definition {...p} /><ThreeThings {...p} /><Dhaaba {...p} /><Security {...p} /><Choose {...p} /><Ending {...p} />
    </g>
  );
};
