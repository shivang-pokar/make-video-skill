import React from "react";
import { AppTile, At, bob, Bubble, Draw, E, HAND, K, LaptopArt, LevelBox, mix, Model, MONO, Note, onCurve, P, Padlock, SANS, SERIF, shake, SW, Txt } from "../draw";
import { StageProps } from "./index";
import { SecondHalf } from "./OpenWeights2";

// EP003 "Open weights vs open source": one drawn world. The recurring picture is three boxes, sealed to fully open.
// cue(line, "word") = the frame that word is spoken, so every move lands on its word. Lines are script.json indexes.

export const LEVELS = [{ n: "API access", x: 350, h: 120 }, { n: "Open weights", x: 780, h: 190 }, { n: "Open source", x: 1210, h: 260 }];
const FLOOR = 884;

// ---------- shot 1: the launch card and the OPEN stamp ----------
const Hook: React.FC<StageProps> = ({ f, cue, line }) => {
  const model = cue(0, "model"), all = cue(0, "sab"), open = cue(0, "open"), full = cue(1, "poora"), half = cue(1, "aadha"), out = line(2) - 8;
  const card = P(f, 6, 16, E.back), leave = P(f, line(1) - 4, 16, E.in), stamp = P(f, open, 7, E.in);
  const word = P(f, line(1) + 7, 14, E.back), gone = P(f, out, 12, E.in);
  const level = mix(P(f, full - 4, 22, E.inOut), 0.5, P(f, half - 2, 20, E.inOut));
  const x0 = 330, W = 900, top = 372, H = 345;
  const wave = (ph: number) => {
    const y = top + H * (1 - level);
    let d = `M${x0 - 60} ${y}`;
    for (let x = 0; x <= W + 120; x += 20) d += `L${x0 - 60 + x} ${y + Math.sin(x / 62 + f / 6 + ph) * 9 * (level > 0.02 ? 1 : 0)}`;
    return `${d}V${top + H + 80}H${x0 - 60}Z`;
  };
  return (
    <g opacity={1 - gone} transform={`translate(0 ${-60 * gone})`}>
      <At x={780 + shake(f, open + 6, 12) - 1400 * leave} y={mix(620, 556, card)} r={mix(-9, -2, card) - 14 * leave} s={mix(0.6, 1, card)} o={Math.min(1, card) * (1 - P(f, line(1) + 8, 5))}>
        <rect x={-404} y={-262} width={820} height={540} rx={26} fill={K.ink} opacity={0.1} />
        <rect x={-410} y={-274} width={820} height={540} rx={26} fill={K.white} stroke={K.ink} strokeWidth={SW} />
        <Txt x={-370} y={-218} size={24} font={MONO} w={500} c={K.mute} a="start" ls={4}>NEW LAUNCH</Txt>
        <circle cx={364} cy={-227} r={9} fill={K.red} opacity={0.5 + 0.5 * Math.sin(f / 5)} />
        <path d="M-370 -190H370" stroke={K.ink} strokeOpacity={0.15} strokeWidth={3} />
        {/* light rays + the new model pops out */}
        <g opacity={0.5 * P(f, model, 16)} transform={`translate(-170 30) rotate(${f * 0.5})`}>{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M-9 -118L0 -168L9 -118Z" fill={K.yellow} />)}</g>
        <At x={-170} y={30 + bob(f, 6, 14)} s={1.25 * P(f, model - 2, 14, E.back)}><Model f={f} happy={1} glow={1} look={P(f, all, 10)} /></At>
        <Txt x={40} y={-60} size={58} font={SERIF} a="start">Naya AI</Txt><Txt x={40} y={8} size={58} font={SERIF} a="start">model!</Txt>
        <rect x={40} y={44} width={300 * P(f, model + 6, 20)} height={14} rx={7} fill={K.sky} /><rect x={40} y={74} width={230 * P(f, model + 12, 20)} height={14} rx={7} fill={K.sky} />
        {/* the stamp */}
        {stamp > 0 && <At x={176} y={164} r={-9} s={mix(3, 1, stamp)} o={stamp}><rect x={-150} y={-58} width={300} height={112} rx={18} fill={K.white} fillOpacity={0.9} stroke={K.green} strokeWidth={10} /><Txt y={26} size={78} c={K.green} ls={6}>OPEN</Txt></At>}
      </At>
      {/* everyone repeats it */}
      {([["Open hai!", 252, 366, 210], ["Open!!", 1330, 440, 170], ["Bilkul open", 1300, 700, 230]] as [string, number, number, number][]).map(([t, x, y, w], i) => (
        <At key={i} x={x + (i ? 340 : -340) * leave} y={y + bob(f, 6, 17, i * 2)} s={P(f, all + i * 5, 12, E.back)} r={[-6, 5, -3][i]} o={1 - leave}><Bubble w={w} fill={[K.sky, K.peachSoft, K.sky][i]} tail={i ? "l" : "r"}>{t}</Bubble></At>
      ))}
      {/* "Open" fills like a tank: full, then only half */}
      {word > 0 && (
        <g opacity={Math.min(1, word)} transform={`translate(${780 * (1 - word) * 0.1} ${40 * (1 - word)}) scale(${mix(0.9, 1, word)})`}>
          <clipPath id="openWord"><text x={780} y={630} fontSize={350} fontFamily={SERIF} fontWeight={800} textAnchor="middle">Open</text></clipPath>
          <text x={780} y={630} fontSize={350} fontFamily={SERIF} fontWeight={800} textAnchor="middle" fill={K.white} stroke={K.ink} strokeWidth={13} strokeLinejoin="round" paintOrder="stroke">Open</text>
          <g clipPath="url(#openWord)"><path d={wave(1.4)} fill={K.blue} opacity={0.45} /><path d={wave(0)} fill={K.blue} /></g>
          <path d={`M1246 ${top}V${top + H}`} stroke={K.ink} strokeWidth={SW} strokeLinecap="round" />
          {[0, 0.5, 1].map((v) => <path key={v} d={`M1246 ${top + H * (1 - v)}h20`} stroke={K.ink} strokeWidth={SW} strokeLinecap="round" />)}
          <At x={1272} y={top + H * (1 - level)}><path d="M4 0L24 -12V12Z" fill={K.peach} /><Txt x={36} y={18} size={50} font={MONO} w={500} c={K.peach} a="start">{Math.round(level * 100)}%</Txt></At>
          <Note id="n-half" x={560} y={808} p={P(f, half + 6, 16)} w={470} size={74}>sirf aadha open?</Note>
        </g>
      )}
    </g>
  );
};

// ---------- the three boxes ----------
const Eyes: React.FC<{ f: number; dx?: number }> = ({ f, dx = 0 }) => <><ellipse cx={-20 + dx} cy={-94} rx={8} ry={f % 96 < 4 ? 1 : 6} /><ellipse cx={20 + dx} cy={-94} rx={8} ry={f % 96 < 4 ? 1 : 6} /></>;

export const Trio: React.FC<StageProps & { appear: number[]; base?: number; lit?: number; litP?: number; hide?: number; hop?: number }> = ({ f, appear, base, lit, litP = 0, hide = 0, hop }) => (
  <g>
    {LEVELS.map((L, i) => {
      const rise = P(f, base !== undefined ? base + i * 5 : appear[i] - 8, 16, E.back), drop = P(f, appear[i], 12, E.in), open = P(f, appear[i] + 12, 18, E.back), y = FLOOR - L.h * rise;
      const on = lit === i ? litP : 0, dim = lit !== undefined && lit !== i ? mix(litP * 0.6, 1, hide) : 0, jolt = shake(f, appear[i] + 12, 5);
      return (
        <g key={i} opacity={Math.min(1, rise * 2) * (1 - dim)}>
          <rect x={L.x - 170} y={y} width={340} height={Math.max(0, L.h * rise)} rx={14} fill={on > 0.5 ? K.blue : K.white} stroke={K.ink} strokeWidth={SW} />
          {base !== undefined && <At x={L.x} y={y - 24} o={P(f, base + 8 + i * 5, 8) * (1 - P(f, appear[i] - 2, 8))}><Txt y={bob(f, 5, 9, i)} size={92} font={HAND} w={700} c={K.peach}>?</Txt></At>}
          <g opacity={P(f, appear[i] + 2, 10)} transform={`translate(0 ${(L.h - 120) / 2})`}>
            <Txt x={L.x} y={y + 42} size={20} font={MONO} w={500} c={on > 0.5 ? "#cfdcfb" : K.mute} ls={4}>{`LEVEL ${i + 1}`}</Txt>
            <Txt x={L.x} y={y + 86} size={40} c={on > 0.5 ? K.white : K.ink}>{L.n}</Txt>
          </g>
          <At x={L.x + jolt} y={y - (1 - drop) * 190 - 2} o={Math.min(1, drop * 4)} s={1 + 0.06 * on}>
            {i === 0 && <LevelBox slot={1} front={<g opacity={Math.min(1, open)}><g fill={K.white}><Eyes f={f} /></g><At x={0} y={-42} s={0.62 * open}><Padlock /></At></g>} />}
            {i === 1 && <LevelBox lid={open} inside={<At x={0} y={mix(-90, -222, open) + bob(f, 5, 18)} s={0.95}><Model f={f} /></At>} />}
            {i === 2 && <LevelBox lid={open} clear={Math.min(1, open)} inside={<g>
              <At x={0} y={-88} s={0.95}><Model f={f} happy={1} /></At>
              {([["DATA", -92, K.peachSoft], ["CODE", 0, K.sky], ["WEIGHTS", 92, "#dff3e8"]] as [string, number, string][]).map(([t, x, c], j) => (
                <At key={j} x={x * 1.18 * open} y={mix(-110, -268 - (j === 1 ? 34 : 0), P(f, appear[i] + 16 + j * 4, 16, E.back)) + bob(f, 5, 15, j)} s={P(f, appear[i] + 14 + j * 4, 12)} r={(j - 1) * 7}>
                  <rect x={-52} y={-32} width={104} height={64} rx={12} fill={c} stroke={K.ink} strokeWidth={SW} /><Txt y={7} size={20} font={MONO} w={500}>{t}</Txt>
                </At>))}
            </g>} />}
          </At>
        </g>
      );
    })}
    {/* "tum" hops from box to box, undecided */}
    {hop !== undefined && f >= hop && (() => {
      const t = Math.min(2.999, Math.max(0, (f - hop) / 20)), i = Math.floor(t), u = E.inOut(Math.min(1, (t - i) * 1.35));
      const px = (k: number) => LEVELS[k].x, py = (k: number) => FLOOR - LEVELS[k].h - (k <= 0 ? 224 : 356);
      const x = i === 0 ? px(0) : mix(px(i - 1), px(i), u), y = i === 0 ? mix(250, py(0), P(f, hop, 12, E.in)) : mix(py(i - 1), py(i), u) - Math.sin(u * Math.PI) * 60;
      return <At x={x} y={y + bob(f, 3, 6)} o={P(f, hop, 6)}><path d="M0 0L-15 -24H15Z" fill={K.peach} /><rect x={-66} y={-78} width={132} height={58} rx={20} fill={K.peach} /><Txt y={-38} size={32} c={K.white}>Tum ?</Txt></At>;
    })()}
  </g>
);

// ---------- shot 3: weights ----------
const COLS = 9, ROWS = 6, CW = 82, CH = 64, GX = 640, GY = 330;
const rnd = (n: number) => { const x = Math.sin(n * 91.17) * 43758.5453; return x - Math.floor(x); };
const WeightsShot: React.FC<StageProps> = ({ f, cue, line }) => {
  const inn = line(4) - 6, zoom = cue(4, "andar"), count = cue(4, "arabon"), name = cue(4, "weights"), train = cue(5, "Training"), end = cue(5, "khatam"), brain = cue(5, "dimaag");
  const pack = cue(6, "file") - 6, comp = cue(6, "computer") - 8, run = cue(6, "chala"), out = line(7) - 10;
  const a = P(f, inn, 14, E.back), z = P(f, zoom - 6, 18, E.inOut), learn = P(f, train + 4, Math.max(20, end - train - 8), (t) => t), done = P(f, end, 14), pk = P(f, pack, 20, E.inOut), fly = P(f, comp, 22, E.inOut), gone = P(f, out, 12, E.in);
  const blue = P(f, brain - 4, 20), W = COLS * CW, H = ROWS * CH, hx = GX + 6 * CW;
  const [fx, fy] = onCurve([400, 640], [720, 250], [1060, 640], fly);
  return (
    <g opacity={1 - gone} transform={`translate(${-80 * gone} 0)`}>
      {/* the model, and lines that zoom into its head */}
      <At x={mix(780, 330, z)} y={mix(560, 520, z) + bob(f, 6, 20)} s={mix(2.4, 1.75, z) * a * (1 - 0.35 * pk)} o={1 - pk}><Model f={f} look={z} happy={mix(0.4, 1, done)} glow={blue} talk={f > line(4) && f < zoom} /></At>
      {z > 0 && pk < 1 && <g opacity={Math.min(1, z * 1.5) * (1 - pk)}>
        <path d={`M452 450L${GX - 26} ${GY - 20}M452 590L${GX - 26} ${GY + H + 20}`} stroke={K.ink} strokeWidth={3} strokeDasharray="10 10" opacity={0.5 * z * (1 - pk)} />
        <g transform={`translate(${mix(330, mix(GX + W / 2, 400, pk), z)} ${mix(500, mix(GY + H / 2, 640, pk), z)}) scale(${mix(0.12, 1, z) * mix(1, 0.2, pk)}) translate(${-W / 2} ${-H / 2})`}>
          <rect x={-20} y={-12} width={W + 40} height={H + 44} rx={26} fill={K.ink} opacity={0.1} />
          <rect x={-26} y={-26} width={W + 52} height={H + 52} rx={26} fill={K.white} stroke={K.ink} strokeWidth={SW} />
          {Array.from({ length: COLS * ROWS }, (_, i) => {
            const c = i % COLS, r = Math.floor(i / COLS), settle = end - 26 + rnd(i) * 26, tick = f < train ? 0 : Math.floor((Math.min(f, settle) - train) / 4), v = (rnd(i + tick * 57 + 3) * 2 - 1).toFixed(2);
            const hit = f > train && f < settle && rnd(i * 3 + tick) > 0.72, wave = f > end ? Math.max(0, 1 - Math.abs(c + r - (f - end) / 1.6) / 2.5) : 0;
            const fill = hit ? K.yellow : wave > 0.3 ? K.blue : blue > (c + r + 1) / 16 ? "#c9d9fb" : v.startsWith("-") ? K.peachSoft : K.sky;
            return <g key={i} opacity={P(f, zoom + 4 + (c + r) * 1.2, 8)} transform={`translate(${c * CW + 4} ${r * CH + 4})`}><rect width={CW - 8} height={CH - 8} rx={11} fill={fill} /><Txt x={(CW - 8) / 2} y={37} size={23} font={MONO} w={500} c={wave > 0.3 ? K.white : K.ink}>{v}</Txt></g>;
          })}
        </g>
        {/* counter: an 8B model = 8 arab weights */}
        <g opacity={P(f, count - 8, 10) * (1 - P(f, train - 4, 10))}>
          <Txt x={GX - 24} y={GY + H + 86} size={50} font={MONO} w={500} c={K.blue} a="start">{Math.round(8e9 * P(f, count - 8, 34)).toLocaleString("en-IN")}</Txt>
          <Txt x={GX + W + 22} y={GY + H + 84} size={24} font={MONO} w={500} c={K.mute} a="end" ls={2}>8B MODEL</Txt>
        </g>
        {/* one weight circled by hand */}
        <g opacity={1 - P(f, train - 4, 10)}>
          <Draw p={P(f, name - 2, 12)} c={K.peach} sw={6} d={`M${hx + 78} ${GY + 2}C${hx + 40} ${GY - 18} ${hx - 18} ${GY - 6} ${hx - 8} ${GY + 38}C${hx + 4} ${GY + 82} ${hx + 102} ${GY + 78} ${hx + 94} ${GY + 30}C${hx + 88} ${GY + 2} ${hx + 50} ${GY - 10} ${hx + 16} ${GY - 4}`} />
          <Note id="n-w" x={hx + 70} y={GY - 44} p={P(f, name + 6, 12)} w={260} size={64}>1 weight</Note>
        </g>
        {/* training bar */}
        <g opacity={P(f, train, 10)}>
          <rect x={GX - 24} y={GY + H + 44} width={W + 48} height={26} rx={13} fill={K.white} stroke={K.ink} strokeWidth={SW} />
          <rect x={GX - 20} y={GY + H + 48} width={(W + 40) * Math.max(0.02, learn)} height={18} rx={9} fill={done > 0.5 ? K.green : K.peach} />
          <Txt x={GX - 22} y={GY + H + 106} size={24} font={MONO} w={500} c={done > 0.5 ? K.green : K.peach} a="start" ls={3}>{done > 0.5 ? "TRAINING KHATAM" : `TRAINING ${Math.round(learn * 100)}%`}</Txt>
        </g>
      </g>}
      {/* pages it reads while training */}
      {f > train && f < end + 24 && Array.from({ length: 9 }, (_, i) => {
        const t = P(f, train + 2 + i * ((end - train - 26) / 9), 26, E.inOut);
        if (t <= 0 || t >= 1) return null;
        const [x, y] = onCurve([90, 340 + (i % 3) * 170], [360, 220 + (i % 2) * 520], [GX + 40, GY + 60 + (i % 4) * 90], t);
        return <At key={i} x={x} y={y} r={mix(-18, 24, t)} s={mix(1, 0.45, t)}><rect x={-36} y={-46} width={72} height={92} rx={9} fill={K.white} stroke={K.ink} strokeWidth={SW} />{[-24, -8, 8, 24].map((v) => <path key={v} d={`M-20 ${v}H${v === 24 ? 4 : 20}`} stroke={K.mute} strokeWidth={5} strokeLinecap="round" />)}</At>;
      })}
      {/* weights become one file, the file goes into your laptop, the model runs there */}
      {pk > 0.5 && <g>
        <At x={1060} y={870} s={1.5 * P(f, pack + 8, 16, E.back)}><LaptopArt id="lap-w" open={P(f, comp - 10, 16, E.back)}>
          <rect width={300} height={188} fill={fly > 0.95 ? K.sky : "#eef1f8"} />
          <At x={92} y={108} s={0.92 * P(f, comp + 20, 14, E.back)}><Model f={f} happy={1} talk={f > run + 4} /></At>
          <At x={222} y={60} s={P(f, run + 2, 12, E.back)}><Bubble w={134} h={50} size={24} tail="l">Namaste!</Bubble></At>
        </LaptopArt></At>
        <At x={fx} y={fy + bob(f, 5, 14) * (1 - fly)} r={mix(-5, 12, fly)} s={P(f, pack + 10, 12, E.back) * mix(1, 0.25, P(f, comp + 14, 8))} o={1 - P(f, comp + 18, 5)}>
          <path d="M-96 -124H52L96 -80V124H-96Z" fill={K.white} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /><path d="M52 -124V-80H96" fill={K.sky} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-68 + (i % 4) * 35} y={-54 + Math.floor(i / 4) * 32} width={29} height={25} rx={6} fill={i % 3 ? K.sky : K.peachSoft} />)}
          <Txt y={82} size={32} font={MONO} w={500}>weights</Txt>
        </At>
        <Note id="n-mine" x={560} y={560} p={P(f, run + 6, 14)} w={240} size={70} r={-6}>tumhara!</Note>
      </g>}
    </g>
  );
};

// ---------- shot 4: API access ----------
const ApiShot: React.FC<StageProps> = ({ f, cue, line }) => {
  const inn = line(8) - 8, ask = cue(8, "sawaal"), ans = cue(8, "jawab"), srv = cue(8, "server"), wt = cue(9, "Weights"), no = cue(9, "nahi"), inside = cue(9, "Andar"), black = cue(9, "black");
  const paid = cue(10, "free"), pay = cue(10, "pay"), tok = cue(10, "tokens"), easy = cue(11, "Easy"), pow = cue(11, "powerful"), pull = [cue(11, "price"), cue(11, "rules"), cue(11, "data")];
  const a = P(f, inn, 16, E.back), dark = P(f, black - 4, 10), lock = P(f, black + 2, 8, E.in), srvOn = P(f, srv - 4, 10) > 0.5, L: [number, number] = [330, 640], R: [number, number] = [1090, 560];
  const trip = (at: number, back: boolean) => { const t = P(f, at, 24, E.inOut); return { t, xy: back ? onCurve([R[0] - 90, 660], [710, 800], [L[0] + 120, 690], t) : onCurve([L[0] + 100, 480], [710, 250], [R[0] - 40, 470], t), on: t > 0 && t < 1 }; };
  const q = trip(ask, false), r = trip(ans, true), busy = P(f, ask + 20, 6) * (1 - P(f, ans, 8)), meter = P(f, paid - 4, 14, E.back) * (1 - P(f, easy - 8, 12));
  const words = ["Aaj", "Mumbai", "ka", "mausam", "kaisa", "hai", "?"], widths = [84, 146, 64, 150, 112, 80, 48], lastTok = tok - 24;
  const go = P(f, wt - 2, 16), back = P(f, no, 12), askX = mix(620, 850, go) - 150 * back, mag = P(f, inside - 2, 16, E.inOut);
  return (
    <g opacity={Math.min(1, a * 1.5)}>
      {/* the company's side: a cloud with the box inside */}
      <g opacity={P(f, inn + 6, 14)}>
        <path d="M842 806C772 806 744 716 806 672C772 566 868 478 962 508C1004 398 1184 386 1238 490C1350 466 1430 560 1386 652C1450 706 1416 806 1330 806Z" fill={K.white} fillOpacity={0.75} stroke={srvOn ? K.blue : K.ink} strokeWidth={srvOn ? 7 : SW} strokeLinejoin="round" />
        <Txt x={1100} y={850} size={25} font={MONO} w={500} c={srvOn ? K.blue : K.mute} ls={4}>COMPANY KA SERVER</Txt>
      </g>
      <At x={R[0] + shake(f, ask + 24, 6) + shake(f, black + 9, 9)} y={786} s={1.32 * a}>
        <LevelBox slot={1} dark={dark} front={<g>
          <g fill={busy > 0.5 ? K.yellow : K.white} opacity={1 - dark}><Eyes f={f} dx={bob(f, 4, 13)} /></g>
          {busy > 0 && [0, 1, 2].map((i) => <circle key={i} cx={-26 + i * 26} cy={-44 + Math.sin(f / 3 + i) * 7} r={8} fill={K.blue} opacity={busy} />)}
          <At x={0} y={-52 - (1 - lock) * 160} s={mix(1.6, 0.95, lock)} o={lock}><Padlock shut={P(f, black + 8, 5)} /></At>
        </g>} />
      </At>
      {/* your side */}
      <At x={L[0]} y={820} s={1.12 * a}><LaptopArt id="lap-a">
        <rect width={300} height={188} fill="#eef1f8" />
        <Txt x={18} y={32} size={17} font={MONO} w={500} c={K.mute} a="start" ls={2}>TUMHARI APP</Txt>
        <At x={186} y={72} s={P(f, line(8), 10, E.back)}><rect x={-96} y={-22} width={192} height={44} rx={14} fill={K.blue} /><Txt y={7} size={19} c={K.white}>Mausam kaisa hai?</Txt></At>
        <At x={102} y={134} s={P(f, ans + 20, 10, E.back)}><rect x={-84} y={-22} width={168} height={44} rx={14} fill={K.white} stroke={K.ink} strokeWidth={3} /><Txt y={8} size={21}>Baarish hogi</Txt></At>
      </LaptopArt></At>
      {/* the wire: question over, answer back */}
      <g opacity={1 - 0.7 * P(f, paid - 6, 12)}>
        <Draw p={P(f, inn + 8, 18)} c={K.mute} sw={3} d={`M${L[0] + 100} 480Q710 250 ${R[0] - 40} 470`} /><Draw p={P(f, ans - 8, 14)} c={K.mute} sw={3} d={`M${R[0] - 90} 660Q710 800 ${L[0] + 120} 690`} />
      </g>
      {q.on && <At x={q.xy[0]} y={q.xy[1]} r={mix(-10, 10, q.t)}><Bubble w={150} h={62} fill={K.blue} c={K.white} size={30}>Sawaal</Bubble></At>}
      {r.on && <At x={r.xy[0]} y={r.xy[1]} r={mix(8, -8, r.t)}><Bubble w={140} h={62} size={30}>Jawab</Bubble></At>}
      {/* asking for the weights: refused */}
      {f > wt - 4 && f < paid && <g opacity={1 - P(f, inside - 2, 10)}>
        <At x={askX} y={552} r={-14 * back} s={P(f, wt - 4, 8, E.back)}><rect x={-88} y={-40} width={176} height={80} rx={16} fill={K.white} stroke={K.ink} strokeWidth={SW} /><Txt y={11} size={30} font={MONO} w={500}>weights?</Txt></At>
        <At x={askX} y={552} s={P(f, no, 8, E.back)} r={-8}><path d="M-44 -44L44 44M44 -44L-44 44" stroke={K.red} strokeWidth={16} strokeLinecap="round" /></At>
      </g>}
      {/* a magnifier finds nothing */}
      {f > inside - 4 && f < black + 6 && <At x={mix(1330, R[0] + 6, mag) + bob(f, 16, 7)} y={mix(420, 672, mag)} s={1 - P(f, black - 4, 8)}>
        <path d="M46 46L104 104" stroke={K.ink} strokeWidth={24} strokeLinecap="round" /><circle r={66} fill={K.night} stroke={K.ink} strokeWidth={12} /><circle r={66} fill="none" stroke="#c9d2e6" strokeWidth={5} /><Txt y={32} size={92} font={HAND} w={700} c={K.white}>?</Txt></At>}
      <g opacity={1 - P(f, paid - 6, 10)}><Note id="n-bb" x={1230} y={398} p={P(f, black + 10, 14)} w={250} size={66} r={-5}>black box</Note><Draw p={P(f, black + 18, 10)} c={K.peach} sw={6} d="M1262 418C1262 470 1230 500 1196 512M1196 512l12 -20M1196 512l24 4" /></g>
      {/* the meter: a sentence is cut into tokens, each one counts */}
      <rect x={90} y={230} width={1370} height={670} fill={K.paper} opacity={0.62 * Math.min(1, meter)} />
      <At x={740} y={520} s={mix(0.7, 1.18, meter)} o={Math.min(1, meter)}>
        <rect x={-434} y={-138} width={880} height={336} rx={26} fill={K.ink} opacity={0.1} /><rect x={-440} y={-150} width={880} height={336} rx={26} fill={K.white} stroke={K.ink} strokeWidth={SW} />
        <Txt x={-406} y={-104} size={22} font={MONO} w={500} c={K.mute} a="start" ls={4}>BILL</Txt>
        <At x={330} y={-104} r={-7 * P(f, paid + 6, 10)}><Txt y={8} size={46} font={HAND} w={700} c={K.red}>free</Txt><Draw p={P(f, paid + 10, 8)} c={K.red} sw={7} d="M-50 0C-20 -10 20 6 52 -8" /></At>
        {words.map((w, i) => {
          const x = -406 + widths.slice(0, i).reduce((s, v) => s + v + 10, 0), cut = P(f, lastTok + i * 4, 8, E.back);
          return <g key={i} transform={`translate(${x - (1 - cut) * i * 8} ${-60 - Math.sin(Math.min(1, cut) * Math.PI) * 14})`}><rect width={widths[i]} height={66} rx={14} fill={[K.sky, K.peachSoft, "#dff3e8"][i % 3]} fillOpacity={cut} stroke={K.ink} strokeWidth={SW} strokeOpacity={cut} /><Txt x={widths[i] / 2} y={44} size={32}>{w}</Txt></g>;
        })}
        <path d="M-406 44H406" stroke={K.ink} strokeOpacity={0.15} strokeWidth={3} />
        <Txt x={-406} y={104} size={46} font={MONO} w={500} c={K.blue} a="start">{`${words.filter((_, i) => f >= lastTok + i * 4 + 4).length} tokens`}</Txt><Txt x={-406} y={140} size={19} font={MONO} w={500} c={K.mute} a="start">example</Txt>
        <g opacity={P(f, pay, 12)}><Txt x={406} y={92} size={32} a="end">Claude Haiku 5.5: $0.10</Txt><Txt x={406} y={126} size={23} w={700} c={K.mute} a="end">per 10 lakh input tokens (prompt 100K tak)</Txt><Txt x={406} y={160} size={17} font={MONO} w={500} c={K.mute} a="end">claude.com/platform/api · 23 Dec 2026</Txt></g>
      </At>
      {/* easy + powerful for you, but three strings end up in their hands */}
      {([["Easy", easy, 262, 136], ["Powerful", pow, 448, 200]] as [string, number, number, number][]).map(([t, at, x, w], i) => (
        <At key={t} x={x} y={412 + bob(f, 4, 16, i)} s={P(f, at - 2, 12, E.back)}><rect x={-w / 2} y={-32} width={w} height={64} rx={32} fill="#dff3e8" stroke={K.green} strokeWidth={SW} /><Txt y={11} size={31} c={K.green}>{t}</Txt></At>
      ))}
      {["Price", "Rules", "Tumhara data"].map((t, i) => {
        const at = pull[i], fl = P(f, at + 2, 22, E.inOut), tx = [900, 1100, 1310][i], ty = [372, 322, 372][i], w = [120, 120, 220][i], [x, y] = onCurve([L[0] + 130, 560], [680, 200], [tx, ty], fl);
        return <g key={t}><Draw p={P(f, at + 22, 8)} sw={3} d={`M${tx} ${ty + 32}Q${mix(tx, 1090, 0.5)} ${ty + 90} 1090 530`} /><At x={x} y={y + bob(f, 4, 14, i) * fl + shake(f, cue(11, "haath") - 2, 16, 18)} s={P(f, at - 8, 10, E.back)} r={[-6, 0, 6][i] * fl}><rect x={-w / 2} y={-33} width={w} height={66} rx={16} fill={K.peachSoft} stroke={K.ink} strokeWidth={SW} /><Txt y={11} size={31}>{t}</Txt></At></g>;
      })}
    </g>
  );
};

export const OpenWeights: React.FC<StageProps> = (p) => {
  const { f, cue, line } = p;
  const l3 = [cue(2, "API"), cue(2, "open"), cue(2, "source") - 8];
  const intro7 = line(7) - 6, toApi = P(f, line(8) - 14, 14, E.in);
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fontFamily={SANS}>
      {f < line(2) + 6 && <Hook {...p} />}
      {f >= line(2) - 4 && f < line(4) && <g opacity={1 - P(f, line(4) - 12, 10)}><Trio {...p} appear={l3} base={cue(2, "teen") - 6} hop={cue(3, "tumhare") - 6} /></g>}
      {f >= line(4) - 8 && f < line(7) + 4 && <WeightsShot {...p} />}
      {f >= intro7 && f < line(8) + 2 && (
        <g opacity={P(f, intro7, 8) * (1 - toApi)} transform={`translate(${-260 * toApi} ${-240 * toApi}) scale(${1 + 0.35 * toApi})`}>
          <Trio {...p} appear={[intro7 - 60, intro7 - 60, intro7 - 60]} lit={0} litP={P(f, cue(7, "API") - 8, 12)} hide={P(f, cue(7, "Claude") - 12, 12)} />
          {([["claude.png", cue(7, "Claude"), 800, "Claude"], ["chatgpt.png", cue(7, "ChatGPT"), 1130, "ChatGPT"]] as [string, number, number, string][]).map(([src, at, x, n], i) => (
            <g key={src}><Draw p={P(f, at + 6, 12)} c={K.mute} sw={4} d={i ? "M1130 440C1130 330 520 330 420 560" : "M660 600C590 600 540 610 490 640"} /><At x={x} y={590 + bob(f, 5, 16, i)} s={1.35 * P(f, at - 3, 14, E.back)}><rect x={-92} y={-92} width={184} height={214} rx={30} fill={K.white} stroke={K.ink} strokeWidth={SW} /><At x={0} y={-14}><AppTile src={src} /></At><Txt y={102} size={30}>{n}</Txt></At></g>
          ))}
        </g>
      )}
      {f >= line(8) - 10 && f < line(12) && <g opacity={1 - P(f, line(12) - 12, 10)}><ApiShot {...p} /></g>}
      {f >= line(12) - 10 && <SecondHalf {...p} />}
    </svg>
  );
};
