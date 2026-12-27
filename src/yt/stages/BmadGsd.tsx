import React from "react";
import { AppTile, At, bob, Bubble, Draw, E, HAND, K, mix, MONO, Note, P, Padlock, SANS, SERIF, shake, SW, Txt } from "../draw";
import { Chip, Fade, Page, Tick } from "./OpenWeights2";
import { Dust, Ground, House, Hut, Jar, Mistri, Naksha, Sign, Slip, Sparkle, Term } from "./house";
import { StageProps } from "./index";

// EP004 "BMAD vs GSD": one house from first line to last. BMAD = blue + naksha, GSD = green + a fresh mistri per room.
const GRD = 860, BM = K.blue, GS = K.green;
const TEAM = [["Mary", "#e58ab0", "bubble"], ["John", K.blue, "scroll"], ["Sally", K.peach, "brush"], ["Winston", "#7f6fd0", "ruler"], ["Sofia", "#2f9e9e", "scissors"], ["Amelia", K.green, "brick"]] as const;
const Pin: React.FC<{ t: string }> = ({ t }) => <g><path d="M0 0L-15 -24H15Z" fill={K.peach} /><rect x={-66} y={-78} width={132} height={58} rx={20} fill={K.peach} /><Txt y={-38} size={32} c={K.white}>{t}</Txt></g>;
const Hand: React.FC = () => <g><path d="M-26 0V70H26V0Z" fill={K.blue} stroke={K.ink} strokeWidth={SW} /><path d="M-24 4Q-40 -22 -22 -34H22Q40 -22 24 4Z" fill="#e9b48a" stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /></g>;

// ---------- hook ----------
const Hook: React.FC<StageProps> = ({ f, cue, line }) => {
  const l1 = line(1) - 5, bad = cue(1, "gadbad"), door = cue(2, "Darwaza"), win = cue(2, "khidki"), l3 = line(3) - 3, b = cue(3, "BMAD"), g = cue(3, "GSD"), l4 = line(4) - 5, no = cue(4, "nahi"), arch = cue(4, "architecture"), aaj = cue(4, "Aaj");
  const away = P(f, l1, 14, E.inOut), rise = (d: number, n = 16) => P(f, l1 + d, n, E.back), lift = P(f, l3 + 8, 26, E.in), hook = P(f, l3 - 4, 12);
  return (
    <g>
      <Fade f={f} from={0} to={l4 + 4}><Ground /></Fade>
      <Fade f={f} from={0} to={l3 + 34} dx={0}>
        {/* small app: perfect */}
        <g opacity={1 - away} transform={`translate(${-420 * away} 0)`}><At x={840} y={GRD} s={2.1}><Hut p={P(f, 12, 22, E.back)} /></At><Sparkle f={f} at={36} x={840} y={640} r={270} /><Note id="hk-k" x={1090} y={420} p={P(f, cue(0, "kamaal") - 2, 12)} w={330} size={92} c={K.green}>kamaal!</Note></g>
        {/* big project: starts well, then goes wrong */}
        <g transform={`translate(0 ${-900 * lift})`}>
          {f > l1 && <At x={880 + shake(f, door + 12, 10) + shake(f, win + 12, 10)} y={GRD}><House f={f} g={rise(4)} up={rise(16)} roof={rise(28)} door={rise(36, 10)} win={rise(38, 10)} lean={7 * P(f, bad - 4, 30) + 3 * P(f, win, 12)} badDoor={P(f, door + 4, 12)} badWin={P(f, win + 2, 14, E.in)} /></At>}
          <At x={880} y={mix(-60, 330, hook)} o={hook}><path d="M0 -500V0" stroke={K.ink} strokeWidth={8} /><path d="M0 0V26Q0 52 24 52Q46 52 46 30" fill="none" stroke={K.ink} strokeWidth={14} strokeLinecap="round" /><circle r={15} fill={K.yellow} stroke={K.ink} strokeWidth={SW} /></At>
        </g>
        <Dust f={f} at={door + 15} x={800} y={430} /><Dust f={f} at={win + 15} x={970} y={GRD} />
        <At x={mix(330, 360, away)} y={GRD} s={1.45}><Mistri f={f} id="hk" fill={mix(0.14, 0.92, P(f, l1, 110, E.inOut))} mud={P(f, bad, 60)} bits={12 * P(f, l1, 90)} look={1} work={(f > 12 && f < 40) || (f > l1 && f < door)} happy={1} talk={f > win + 20 && f < l3} /></At>
        <At x={530} y={350} s={1.15 * P(f, win + 18, 10, E.back) * (1 - P(f, l3 - 4, 8))}><Bubble w={230} h={84} size={44} tail="l">Ho gaya!</Bubble></At>
      </Fade>
      <Fade f={f} from={l3 + 10} to={l4 + 10} dx={0}>{([["BMAD", BM, b, 620], ["GSD", GS, g, 1040]] as [string, string, number, number][]).map(([t, c, at, x]) => { const dn = cue(3, "do") + (t === "GSD" ? 6 : 0), p = P(f, dn, 16, E.back), named = f >= at - 3; return <At key={t} x={x} y={mix(-160, 520, p)} r={Math.sin((f - dn) / 5) * 9 * Math.max(0, 1 - (f - dn) / 60)} s={1.12 + 0.12 * P(f, at - 3, 5) - 0.12 * P(f, at + 2, 9)}><Sign t={named ? t : "?"} c={named ? c : "#9aa3bd"} w={t === "GSD" ? 300 : 360} /></At>; })}</Fade>
      <Fade f={f} from={l4} to={line(5) - 3}>
        <g opacity={1 - P(f, arch - 16, 10)}><At x={780} y={550} s={1.6 * P(f, l4 + 2, 13, E.back)} r={-2}><rect x={-190} y={-110} width={380} height={220} rx={24} fill={K.white} stroke={K.ink} strokeWidth={SW} /><Txt y={-10} size={54} font={SERIF}>Naya AI</Txt><Txt y={52} size={54} font={SERIF}>model?</Txt></At><Draw p={P(f, no - 2, 8)} c={K.red} sw={22} d="M560 420L1000 690" /><Draw p={P(f, no + 5, 8)} c={K.red} sw={22} d="M1000 420L560 690" /></g>
        <At x={mix(780, 460, P(f, aaj - 6, 18, E.inOut))} y={mix(560, 470, P(f, aaj - 6, 18, E.inOut))} s={mix(1.25, 0.72, P(f, aaj - 6, 18, E.inOut))}><Naksha id="nk0" p={P(f, arch - 12, 20, E.inOut)}><Txt y={-60} size={74} font={SERIF} c={K.white}>Architecture</Txt><Txt y={20} size={36} c="#cfdcfb">AI se kaam karwane ka tareeka</Txt><g transform="translate(0 176) scale(.3)"><path d="M-190 0V-320H-230L0 -450L230 -320H190V0Z" fill="none" stroke={K.white} strokeWidth={14} /></g></Naksha></At>
        <g opacity={P(f, aaj - 4, 12)}><Ground /><At x={1080} y={GRD}><g opacity={P(f, cue(4, "ghar") - 4, 12)}><House f={f} ghost /></g></At>{([[BM, 330], [GS, 560]] as [string, number][]).map(([c, x], i) => <At key={c} x={x} y={GRD} s={1.05 * P(f, cue(4, "dono") - 4 + i * 5, 12, E.back)}><Mistri f={f + i * 20} id={`hs${i}`} c={c} look={1} hold={i ? "trowel" : "scroll"} /></At>)}</g>
      </Fade>
    </g>
  );
};

// ---------- context rot ----------
const Rot: React.FC<StageProps> = ({ f, cue, line }) => {
  const a = line(5) - 4, zoom = P(f, cue(5, "dimaag") - 8, 20, E.inOut), ctx = cue(5, "context"), l6 = line(6), l7 = line(7), rot = cue(7, "context"), l8 = line(8) - 4, eve = cue(8, "Shaam"), first = cue(8, "pehli"), forgot = cue(8, "bhool");
  const drops: [string, number, string][] = [["message", l6 + 2, K.sky], ["file", l6 + 16, "#fff7dc"], ["error", l6 + 32, "#ffd0cd"], ["message", l6 + 46, K.sky], ["error", l6 + 56, "#ffd0cd"], ["file", l6 + 66, "#fff7dc"], ["message", l6 + 76, K.sky]];
  const fill = 0.12 + 0.62 * P(f, l6 + 18, 80, (t) => t) + 0.2 * P(f, l7, 50), mud = P(f, l7, 70), q = 1 - 0.78 * P(f, cue(7, "quality") - 10, 40, E.inOut);
  const day = P(f, l8 + 4, eve - l8 + 6, (t) => t), n = Math.round(26 * P(f, cue(8, "subah"), eve - cue(8, "subah"), (t) => t)), fall = P(f, first, 40, E.inOut), night = P(f, eve - 6, 20);
  return (
    <g>
      <Fade f={f} from={a} to={l8 + 4}>
        <Ground />
        <clipPath id="rt-clip"><rect x={0} y={200} width={1460} height={661} /></clipPath><g clipPath="url(#rt-clip)"><At x={mix(780, 470, zoom)} y={mix(GRD, 1024, zoom)} s={mix(1.9, 2.9, zoom) * P(f, a, 14, E.back)}><Mistri f={f} id="rt" fill={fill} mud={mud} bits={16 * P(f, l6 + 14, 80)} look={0.6} happy={mix(0.8, -0.5, mud)} talk={f < a + 34} /></At></g>
        <g opacity={1 - P(f, l6 - 4, 8)}><Note id="rt-c" x={840} y={440} p={P(f, ctx - 2, 16)} w={520} size={88}>context window</Note><Draw p={P(f, ctx + 12, 12)} c={K.peach} sw={7} d="M830 430C760 400 700 400 644 424M644 424l28 -22M644 424l32 12" /></g>
        {drops.map(([t, at, c], i) => { const p = P(f, at, 22, E.in); return p > 0 && p < 1 ? <At key={i} x={mix([820, 960, 880][i % 3], 470, p)} y={mix([300, 420, 250][i % 3], 400, p) - Math.sin(p * Math.PI) * 60} s={mix(1.25, 0.5, p)} r={mix(-16, 20, p) * (i % 2 ? 1 : -1)}><Slip w={t.length * 21 + 34} h={62} t={t} c={c} /></At> : null; })}
        {/* the wall he lays gets worse as the jar fills */}
        <g opacity={P(f, l6 - 2, 12)}>{Array.from({ length: 30 }, (_, i) => { const r = Math.floor(i / 5), c = i % 5, at = l6 + 6 + i * 6.2, p = P(f, at, 8, E.back), k = Math.max(0, (i - 11) / 18); return <At key={i} x={850 + c * 112 + (r % 2) * 40 + Math.sin(i * 7) * 46 * k} y={835 - r * 56 - Math.abs(Math.sin(i * 3)) * 14 * k} s={p} r={Math.sin(i * 5) * 42 * k}><rect x={-52} y={-24} width={104} height={48} rx={6} fill={k > 0.35 ? "#c98a5c" : K.peach} stroke={K.ink} strokeWidth={SW} /></At>; })}</g>
        <g opacity={P(f, l7 + 6, 10) * (1 - P(f, rot - 6, 8))}><Txt x={860} y={318} size={34} a="start">Kaam ki quality</Txt><rect x={860} y={340} width={560} height={40} rx={20} fill={K.white} stroke={K.ink} strokeWidth={SW} /><rect x={866} y={346} width={548 * q} height={28} rx={14} fill={q > 0.6 ? K.green : q > 0.35 ? K.yellow : K.red} /></g>
        {f > rot - 6 && <At x={1110 + shake(f, rot + 6, 12)} y={340} r={-5} s={mix(2.6, 1, P(f, rot - 2, 8, E.in))} o={P(f, rot - 2, 6)}><rect x={-300} y={-72} width={600} height={138} rx={20} fill={K.white} stroke={K.red} strokeWidth={12} /><Txt y={26} size={80} c={K.red} ls={2}>CONTEXT ROT</Txt></At>}
      </Fade>
      <Fade f={f} from={l8} to={line(9) - 3}>
        <rect x={116} y={226} width={1334} height={636} rx={34} fill="#1c2a5a" opacity={0.2 * night} />
        {(() => { const t = Math.min(1, day), ang = Math.PI * (1 - t), x = 780 + Math.cos(ang) * 560, y = 640 - Math.sin(ang) * 340; return <><At x={x} y={y} o={1 - night}><circle r={52} fill={K.yellow} stroke={K.ink} strokeWidth={SW} />{Array.from({ length: 8 }, (_, i) => <path key={i} transform={`rotate(${i * 45 + f})`} d="M0 -66V-84" stroke={K.yellow} strokeWidth={9} strokeLinecap="round" />)}</At><At x={1290} y={330} s={P(f, eve - 4, 14, E.back)}><path d="M20 -56A58 58 0 1 0 50 34A46 46 0 1 1 20 -56Z" fill="#f3ecd2" stroke={K.ink} strokeWidth={SW} /></At></>; })()}
        <Ground />
        <At x={620} y={GRD} s={2.05 * P(f, l8 + 2, 13, E.back)}><Mistri f={f} id="rs" fill={0.2 + 0.78 * day} mud={day} bits={18 * day} happy={mix(0.9, -0.5, night)} hold="none" look={f > first ? 1 : 0} /></At>
        {Array.from({ length: n }, (_, i) => { const L = i % 2 ? 1 : -1; return <At key={i} x={620 + L * (190 + ((i * 13) % 70))} y={835 - Math.floor(i / 2) * 26} r={((i * 37) % 26) - 13} s={P(f, cue(8, "subah") + (i / 26) * (eve - cue(8, "subah")), 7, E.back)}><Slip w={130} h={44} c={["#fff7dc", K.sky, "#ffd0cd"][i % 3]} /></At>; })}
        {f > first - 4 && <At x={mix(700, 1150, fall) + Math.sin(fall * 12) * 60} y={mix(380, 780, fall)} r={Math.sin(fall * 11) * 26} s={1.35 * P(f, first - 3, 9, E.back)}><Slip w={290} h={84} t="1. Darwaza neeche" c={K.white} /></At>}
        <At x={860} y={360} s={P(f, forgot, 11, E.back)}><Bubble w={190} h={88} size={52} tail="l">Hain??</Bubble></At>
      </Fade>
    </g>
  );
};

// ---------- BMAD ----------
const Bmad: React.FC<StageProps> = ({ f, cue, line }) => {
  const a = line(9) - 4, nk = cue(9, "naksha"), br = cue(9, "eent"), l10 = line(10) - 4, team = cue(10, "poori"), names = [cue(11, "Mary"), cue(11, "John"), cue(11, "Sally"), cue(11, "Winston"), cue(12, "Sofia"), cue(12, "Amelia")], l11 = line(11), l12 = line(12), l13 = line(13), l14 = line(14) - 4, l15 = line(15) - 4;
  const cut = P(f, cue(12, "tukde") - 4, 16, E.back), build = P(f, cue(12, "code"), 60, (t) => t), pass = P(f, l13 + 6, 112, (t) => t), tidy = P(f, cue(11, "saaf"), 14, E.inOut), stamp = cue(14, "haath"), skip = cue(15, "skip"), go = cue(15, "Seedha");
  const on = (i: number) => { if (f >= l13 - 4) return f < l14 ? Math.max(0, 1 - Math.abs(pass * 5 - i) * 1.3) : 0; const nx = names[i + 1] ?? l13; return f >= names[i] - 4 && f < nx + (i === 1 || i === 2 ? 26 : 0) ? 1 : 0; };
  return (
    <g>
      <Fade f={f} from={a} to={l10 + 4}>
        <Ground /><At x={330} y={GRD} s={1.7 * P(f, a, 13, E.back)}><Mistri f={f} id="b0" c={BM} hold="scroll" look={1} /></At>
        <At x={970} y={520} s={1.02}><Naksha id="nk1" p={P(f, nk - 10, 18, E.inOut)}><g transform="translate(0 164) scale(.72)"><path d="M-190 0V-320H-230L0 -450L230 -320H190V0ZM-190 -170H190M-118 0V-118H-42V0M46 -130H130V-56H46Z" fill="none" stroke={K.white} strokeWidth={6} pathLength={1} strokeDasharray={`${P(f, nk, 26)} 1.2`} strokeLinejoin="round" /></g></Naksha></At>
        {[0, 1, 2, 3].map((i) => <At key={i} x={760 + i * 104} y={mix(300, 836, P(f, br - 2 + i * 3, 11, E.in))} s={P(f, br - 4 + i * 3, 6)}><rect x={-50} y={-22} width={100} height={44} rx={6} fill={K.peach} stroke={K.ink} strokeWidth={SW} /></At>)}
        <At x={330} y={316} s={P(f, a + 5, 13, E.back)}><Chip w={250} h={92} size={60} fill={BM} c={K.white}>BMAD</Chip></At>
      </Fade>
      <Fade f={f} from={l10} to={l14 + 4}>
        <Ground y={834} />
        {TEAM.map(([n, c, h], i) => { const sp = P(f, team - 6 + i * 2, 20, E.back), o = on(i), named = f > cue(10, "Har") ; return <At key={n} x={mix(780, 226 + i * 222, sp)} y={834 - 12 * o} s={(i ? sp : P(f, l10, 12, E.back)) * mix(0.98, 1.14, o)} o={f > l11 && f < l14 && !o ? 0.55 : 1}><Mistri f={f + i * 17} id={`t${i}`} c={c} hold={h} name={named ? n : undefined} on={o} work={o > 0.5} talk={o > 0.5 && f < l13} /></At>; })}
        {/* the shared blueprint fills up name by name */}
        <g opacity={(1 - P(f, l13 - 4, 10)) * (1 - 0.6 * P(f, cue(12, "code") - 6, 12))}><At x={780} y={372} s={0.86}><Naksha id="nk2" w={840} h={320} p={P(f, l11 - 14, 18, E.inOut)}>
          <g opacity={P(f, names[0], 10)}>{[0, 1, 2, 3, 4].map((i) => <At key={i} x={mix(-330 + ((i * 61) % 130), -345, tidy)} y={mix(-90 + ((i * 83) % 170), -100 + i * 46, tidy)} r={mix((i * 47) % 70 - 35, 0, tidy)}><circle r={9} fill={K.yellow} /><path d="M22 0H140" stroke={K.white} strokeWidth={8} strokeLinecap="round" /></At>)}<Txt x={-280} y={-126} size={22} font={MONO} w={500} c="#cfdcfb">IDEA</Txt></g>
          <g opacity={P(f, names[1], 10)}><Txt x={-90} y={-126} size={22} font={MONO} w={500} c="#cfdcfb">PLAN</Txt>{[0, 1, 2, 3].map((i) => <g key={i} opacity={P(f, names[1] + i * 3, 6)}><rect x={-160} y={-104 + i * 52} width={28} height={28} rx={6} fill="none" stroke={K.white} strokeWidth={5} /><path d={`M-118 ${-90 + i * 52}H${-30 - (i % 2) * 24}`} stroke={K.white} strokeWidth={8} strokeLinecap="round" /></g>)}</g>
          <g opacity={P(f, names[2], 10)}><Txt x={90} y={-126} size={22} font={MONO} w={500} c="#cfdcfb">DESIGN</Txt>{[K.peach, K.yellow, "#e58ab0", K.green].map((c, i) => <circle key={c} cx={60 + (i % 2) * 66} cy={-66 + Math.floor(i / 2) * 78} r={28 * P(f, names[2] + i * 3, 8, E.back)} fill={c} stroke={K.white} strokeWidth={4} />)}</g>
          <g transform="translate(292 118) scale(.4)">{cut > 0 ? [[-190, -170, 190, 170], [0, -170, 190, 170], [-190, -320, 380, 150]].map(([x, y, w, h], i) => <rect key={i} x={x + [-34, 34, 0][i] * cut} y={y + [18, 18, -34][i] * cut} width={w} height={h} fill={[K.peach, K.yellow, K.green][i]} fillOpacity={0.75 * cut} stroke={K.white} strokeWidth={10} />) : null}<path d="M-190 0V-320H-230L0 -450L230 -320H190V0ZM-190 -170H190M0 0V-170" fill="none" stroke={K.white} strokeWidth={9} pathLength={1} strokeDasharray={`${P(f, names[3], 24)} 1.2`} opacity={1 - 0.7 * cut} /></g></Naksha></At></g>
        {/* Amelia's house rises */}
        {f > cue(12, "code") - 4 && f < l13 + 6 && <g opacity={1 - P(f, l13 - 4, 10)}><At x={1140} y={560} s={0.68}><House f={f} g={P(build, 0.05, 0.25)} up={P(build, 0.3, 0.25)} roof={P(build, 0.55, 0.2)} door={P(build, 0.75, 0.1)} win={P(build, 0.75, 0.1)} /></At><At x={1290} y={330} s={1.3 * P(f, cue(12, "check"), 10, E.back)}><Tick /></At></g>}
        {/* the decision file walks down the line */}
        {f > l13 - 6 && <g opacity={P(f, l13 - 4, 10)}>{(() => { const x = 226 + pass * 1110, hop = Math.abs(Math.sin(pass * Math.PI * 5)); return <At x={x} y={470 - hop * 70} r={Math.sin(pass * 16) * 7}><rect x={-92} y={-112} width={184} height={210} rx={14} fill={K.white} stroke={K.ink} strokeWidth={SW} /><Txt y={-68} size={25} font={MONO} w={500} c={BM}>FAISLE.md</Txt>{[0, 1, 2, 3].map((i) => <path key={i} d={`M-66 ${-34 + i * 32}H${pass * 5 > i ? [60, 40, 62, 24][i] : -66}`} stroke={i % 2 ? K.mute : K.ink} strokeWidth={7} strokeLinecap="round" />)}</At>; })()}
          <At x={450} y={300} s={P(f, cue(13, "andaza") - 4, 11, E.back)}><Bubble w={250} size={36} fill="#ffd0cd">Andaza?</Bubble></At><Draw p={P(f, cue(13, "nahi"), 8)} c={K.red} sw={12} d="M330 330L572 268" /><At x={1090} y={300} s={P(f, cue(13, "padh"), 11, E.back)}><Bubble w={270} size={36} fill="#dff3e8">Padh liya ✓</Bubble></At></g>}
      </Fade>
      <Fade f={f} from={l14} to={l15 + 4}>
        <At x={780} y={560} s={P(f, l14, 13, E.back)} r={-1.5}><rect x={-272} y={-270} width={560} height={580} rx={22} fill={K.ink} opacity={0.1} /><rect x={-280} y={-284} width={560} height={580} rx={22} fill={K.white} stroke={K.ink} strokeWidth={SW} /><Txt y={-206} size={48} font={SERIF}>Bada faisla</Txt>{[0, 1, 2, 3].map((i) => <path key={i} d={`M-210 ${-140 + i * 48}H${[200, 150, 190, 80][i]}`} stroke={K.mute} strokeOpacity={0.5} strokeWidth={13} strokeLinecap="round" />)}
          {f > stamp && <g transform="translate(20 150) rotate(-9)"><rect x={-200} y={-58} width={400} height={112} rx={16} fill="none" stroke={K.green} strokeWidth={11} /><Txt y={24} size={64} c={K.green} ls={3}>APPROVED</Txt></g>}</At>
        <At x={mix(1220, 815, P(f, stamp - 10, 10, E.in)) + 400 * P(f, stamp + 6, 14)} y={mix(600, 730, P(f, stamp - 10, 10, E.in)) - 110 * P(f, stamp + 6, 14)} r={9} s={1.7 * P(f, l14 + 6, 11, E.back)}><rect x={-13} y={-72} width={26} height={56} fill="#a5673f" stroke={K.ink} strokeWidth={SW} /><At x={0} y={-74} r={180}><Hand /></At><rect x={-74} y={-24} width={148} height={24} rx={8} fill={K.green} stroke={K.ink} strokeWidth={SW} /></At>
        <At x={1220} y={820} s={1.2 * P(f, stamp + 6, 11, E.back)}><Pin t="Tum" /></At>
      </Fade>
      <Fade f={f} from={l15} to={line(16) - 3}>
        <Ground /><g opacity={P(f, l15 + 4, 10)}>{TEAM.slice(0, 5).map(([n, c, h], i) => <At key={n} x={210 + i * 160} y={560} s={0.86} o={1 - 0.45 * P(f, skip - 6, 12)}><Mistri f={f + i * 13} id={`z${i}`} c={c} hold={h} sleep={f > skip - 4 + i * 2} name={n} /></At>)}</g>
        <path d="M190 760H1180" stroke={K.ink} strokeOpacity={0.15} strokeWidth={86} strokeLinecap="round" /><path d="M200 760H1160" stroke={K.white} strokeWidth={6} strokeDasharray="40 34" strokeDashoffset={-f * 6} />
        <At x={1290} y={GRD} s={1.75 * P(f, l15 + 6, 13, E.back)}><Mistri f={f} id="am" c={GS} hold={f > go + 24 ? "brush" : "brick"} look={-1} work={f > go + 24} happy={1} /></At>
        {(() => { const p = P(f, go - 6, 26, E.inOut); return <At x={mix(250, 1110, p)} y={752} r={-6 * Math.sin(p * 9)} s={P(f, cue(15, "chhota") - 4, 11, E.back)}><path d="M-48 -52H48L38 40H-38Z" fill="#c9d2e6" stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /><ellipse cy={-52} rx={48} ry={13} fill="#e58ab0" stroke={K.ink} strokeWidth={SW} /><path d="M-48 -52Q0 -130 48 -52" fill="none" stroke={K.ink} strokeWidth={5} /></At>; })()}
        <Note id="bm-fl" x={560} y={690} p={P(f, go, 14)} w={320} size={66}>fast lane!</Note>
      </Fade>
    </g>
  );
};

// ---------- GSD ----------
const ROOMS: [string, number, number, string][] = [["Kitchen", -190, -170, "#fdf1cf"], ["Bedroom", 0, -170, K.sky], ["Hall", -190, -320, "#fbe4d8"]];
const Cutaway: React.FC<{ f: number; p: number[]; roof?: number }> = ({ f, p, roof = 1 }) => (
  <g><ellipse cy={4} rx={250} ry={13} fill={K.ink} opacity={0.12} />{ROOMS.map(([n, x, y, c], i) => { const w = i === 2 ? 380 : 190, h = i === 2 ? 150 : 170; return <g key={n}><rect x={x} y={y} width={w} height={h} fill={K.white} stroke={K.ink} strokeWidth={SW} /><rect x={x + 2} y={y + h - (h - 2) * p[i]} width={w - 4} height={(h - 4) * p[i]} fill={c} /><Txt x={x + 14} y={y + 26} size={19} font={MONO} w={500} a="start" c={K.mute}>{n}</Txt></g>; })}
    {p[0] > 0.6 && <g opacity={P(p[0], 0.6, 0.3)}><rect x={-180} y={-62} width={78} height={58} fill="#c98a5c" stroke={K.ink} strokeWidth={3} /><path d={`M-150 -72q-7 -10 0 -18t0 -16`} fill="none" stroke={K.mute} strokeWidth={4} opacity={0.5 + 0.3 * Math.sin(f / 6)} /></g>}{p[1] > 0.6 && <g opacity={P(p[1], 0.6, 0.3)}><path d="M96 -8V-52H180V-8M96 -32H180" fill={K.blue} stroke={K.ink} strokeWidth={3} /></g>}{p[2] > 0.6 && <g opacity={P(p[2], 0.6, 0.3)}><path d="M86 -178V-216H170V-178Z" fill={K.peach} stroke={K.ink} strokeWidth={3} /></g>}
    <g transform={`translate(0 ${-320 - 120 * (1 - roof)})`} opacity={roof}><path d="M-230 0L0 -130L230 0Z" fill={K.green} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /></g></g>
);
const Gsd: React.FC<StageProps> = ({ f, cue, line }) => {
  const a = line(16) - 4, taaza = cue(16, "taaza"), dm = cue(16, "dimaag"), l17 = line(17) - 4, mat = cue(17, "mat"), har = cue(17, "Har"), naya = cue(17, "naya"), l18 = line(18) - 4, khaali = cue(18, "khaali"), parchi = cue(18, "parchi"), l19 = line(19) - 4, bh = cue(19, "Bhaari"), l20 = line(20) - 4, l21 = line(21) + 12, l22 = line(22) - 4;
  const st = ["discuss", "plan", "execute", "verify", "ship"], at = st.map((s) => cue(20, s)), sw = P(f, dm, 16, E.inOut), cl = P(f, taaza - 8, 14, E.back), rooms = P(f, har - 6, 14, E.inOut);
  const loop = f < at[0] ? ((f - l20) / 60) * 5 : at.reduce((v, t, i) => (i ? v + P(f, t - 6, 10, E.inOut) : v), 10), ang = (i: number) => -Math.PI / 2 + (i / 5) * Math.PI * 2, lx = (i: number) => 780 + Math.cos(ang(i)) * 430, ly = (i: number) => 585 + Math.sin(ang(i)) * 236;
  const leave = P(f, cue(21, "dimaag") - 4, 34, E.in), band = cue(22, "band"), nayaG = cue(22, "Naya"), core = cue(22, "Core");
  return (
    <g>
      <Fade f={f} from={a} to={l17 + 4}>
        <At x={360} y={360} s={P(f, a + 5, 13, E.back)}><Chip w={220} h={92} size={60} fill={GS} c={K.white}>GSD</Chip></At>
        <At x={mix(780, 350, sw)} y={mix(790, 830, sw)} s={mix(3.9, 2.3, sw) * P(f, a, 13, E.back)} o={1 - 0.45 * sw} r={-14 * sw}><Jar f={f} id="gj0" fill={0.95} mud={1} bits={18} /></At>
        <At x={870} y={mix(120, 790, cl)} s={4.4} o={Math.min(1, cl * 2)}><Jar f={f} id="gj1" fill={0.1} /></At><Sparkle f={f} at={taaza + 6} x={870} y={600} r={330} />
        <Note id="gs-t" x={1150} y={440} p={P(f, taaza + 4, 12)} w={260} size={96} c={K.green}>taaza!</Note>
      </Fade>
      <Fade f={f} from={l17} to={l18 + 4}>
        <Ground />
        <g opacity={1 - rooms} transform={`translate(${-300 * rooms} 0)`}><At x={960} y={GRD}><House f={f} g={P(f, l17 + 4, 10)} up={P(f, l17 + 14, 10)} roof={P(f, l17 + 22, 10)} door={0} win={0} lean={5} /></At><At x={480} y={GRD} s={1.75 * P(f, l17, 12, E.back)}><Mistri f={f} id="gl" c={K.mute} fill={0.97} mud={1} bits={18} happy={-0.7} work /></At><Draw p={P(f, mat - 4, 9)} c={K.red} sw={24} d="M390 330L1190 830" /><Draw p={P(f, mat + 4, 9)} c={K.red} sw={24} d="M1190 330L390 830" /></g>
        {rooms > 0 && <g opacity={rooms}><At x={780} y={GRD} s={1.3}><Cutaway f={f} p={[0, 1, 2].map((i) => P(f, naya + 6 + i * 7, 44, (t) => t))} roof={P(f, naya + 40, 14, E.back)} />
          {([[-64, 0], [44, 0], [-20, -170]] as [number, number][]).map(([x, y], i) => { const p = P(f, naya - 6 + i * 7, 14, E.back); return <At key={i} x={x} y={y - 260 * (1 - p)} s={0.53} o={Math.min(1, p * 2)}><Mistri f={f + i * 11} id={`gr${i}`} c={GS} fill={0.1} work happy={1} hold={(["trowel", "brush", "brick"] as const)[i]} /></At>; })}</At></g>}
      </Fade>
      <Fade f={f} from={l18} to={l19 + 4}>
        <Ground /><At x={620} y={GRD} s={2.2 * P(f, l18, 13, E.back)}><Mistri f={f} id="gn" c={GS} fill={0.04 + 0.08 * P(f, parchi + 10, 10)} bits={P(f, parchi + 10, 6)} happy={1} look={f > parchi - 14 ? 1 : 0} hold="none" /></At>
        <Note id="gn-k" x={850} y={400} p={P(f, khaali, 14)} w={330} size={84} c={K.green}>khaali!</Note><Draw p={P(f, khaali + 10, 10)} c={K.green} sw={7} d="M838 392C810 384 780 384 746 394M746 394l24 -20M746 394l30 12" />
        <At o={P(f, parchi - 16, 8)} x={mix(1380, 1080, P(f, parchi - 16, 18, E.out))} y={mix(300, 640, P(f, parchi - 16, 18, E.out)) + bob(f, 5, 14)} r={mix(30, -4, P(f, parchi - 16, 18, E.out))}><rect x={-168} y={-96} width={350} height={210} rx={14} fill={K.ink} opacity={0.1} /><rect x={-175} y={-105} width={350} height={210} rx={14} fill="#fff7dc" stroke={K.ink} strokeWidth={SW} /><Txt y={-54} size={24} font={MONO} w={500} c={K.peach} ls={3}>PARCHI</Txt><Txt y={8} size={46}>Sirf kitchen</Txt><Txt y={62} size={28} w={700} c={K.mute}>baaki sab bhool jao</Txt></At>
      </Fade>
      <Fade f={f} from={l19} to={l20 + 4}>
        <Ground /><At x={330} y={GRD} s={2 * P(f, l19, 13, E.back)}><Mistri f={f} id="mg" c={BM} fill={0.14} hold="chai" happy={1} look={f > bh ? 1 : 0} /></At><g opacity={P(f, l19 + 6, 10)}><Txt x={330} y={296} size={38}>Main session</Txt></g>
        {[0, 1, 2].map((i) => { const t = bh - 4 + i * 6, x = 720 + i * 290; return <g key={i}><Draw p={P(f, t, 12)} c={K.mute} sw={4} d={`M430 620Q${mix(430, x, 0.5)} ${360 - i * 20} ${x} 520`} /><At x={x + 26} y={GRD} s={0.62 * P(f, t, 10)}><g transform="translate(60 0)"><rect x={-130} y={-260 * P(f, t + 10, 50, (v) => v)} width={260} height={260 * P(f, t + 10, 50, (v) => v)} fill={ROOMS[i][3]} stroke={K.ink} strokeWidth={6} /></g></At><At x={x - 40} y={GRD} s={1.02 * P(f, t + 4, 12, E.back)}><Mistri f={f + i * 9} id={`sb${i}`} c={GS} fill={0.12} work hold={(["trowel", "brick", "brush"] as const)[i]} /></At></g>; })}
        <g opacity={P(f, cue(19, "subagents") - 6, 10)}><Txt x={1010} y={330} size={42} c={GS}>Naye subagents</Txt></g>
      </Fade>
      <Fade f={f} from={l20} to={l21 + 4}>
        <ellipse cx={780} cy={585} rx={430} ry={236} fill="none" stroke={K.ink} strokeOpacity={0.2} strokeWidth={26} strokeDasharray="4 34" strokeDashoffset={-f * 2.2} strokeLinecap="round" /><ellipse cx={780} cy={585} rx={430} ry={236} fill="none" stroke={GS} strokeWidth={5} opacity={P(f, l20, 14)} />
        {st.map((s, i) => { const on = f >= at[i] - 4 ? 1 : 0, now = on && f < (at[i + 1] ?? 9e9) - 4 ? 1 : 0; return <At key={s} x={lx(i)} y={ly(i)} s={P(f, l20 + 2 + i * 3, 12, E.back) * (1 + 0.16 * now * P(f, at[i] - 4, 8, E.back))}><Chip w={224} h={86} size={38} fill={now ? GS : on ? "#dff3e8" : K.white} c={now ? K.white : K.ink}>{s[0].toUpperCase() + s.slice(1)}</Chip></At>; })}
        {(() => { const t = (loop % 5) / 5, w = -Math.PI / 2 + t * Math.PI * 2, r = 0.72; return <At x={780 + Math.cos(w) * 430 * r} y={620 + Math.sin(w) * 236 * r} s={0.62}><Hut p={1} /></At>; })()}
        <At x={780} y={592} s={P(f, at[4] + 4, 12, E.back) * 1.7}><Tick /></At>
      </Fade>
      <Fade f={f} from={l21} to={l22 + 4}>
        <Ground /><At x={820} y={490} s={P(f, cue(21, "Woh") - 6, 14, E.back)}><Term w={860} h={470} title="STATE.md  ·  VS Code"><rect x={-430} y={-184} width={170} height={418} fill="#181c26" /><Txt x={-410} y={-146} size={20} font={MONO} w={500} c="#aeb6c8" a="start">PROJECT.md</Txt><rect x={-424} y={-130} width={158} height={34} rx={6} fill="#2f5fd0" /><Txt x={-410} y={-106} size={20} font={MONO} w={500} c={K.white} a="start">STATE.md</Txt><Txt x={-410} y={-66} size={20} font={MONO} w={500} c="#aeb6c8" a="start">CONTEXT.md</Txt>
          {[["# Ghar ka haal", "#8fb0ff"], ["- [x] Kitchen: ho gaya", "#8fd9b0"], ["- [x] Bedroom: ho gaya", "#8fd9b0"], ["- [ ] Hall: chal raha hai", "#f5c542"], ["Faisla: darwaza NEECHE", "#f0a37e"]].map(([t, c], i) => <Txt key={t} x={-230} y={-120 + i * 68} size={34} font={MONO} w={500} c={c} a="start">{t.slice(0, Math.max(0, Math.round((f - cue(21, "Woh") - 6 - i * 9) * 1.5)))}</Txt>)}</Term></At>
        {[0, 1].map((i) => <At key={i} o={1 - P(leave, 0.35, 0.5)} x={mix(250 + i * 1090, i ? 1430 : 130, leave)} y={GRD} s={1.15 * P(f, l21 + 2 + i * 4, 12, E.back)}><Mistri f={f + i * 20} id={`lv${i}`} c={GS} fill={0.3 * (1 - leave)} work={leave > 0} look={i ? 1 : -1} happy={1} /></At>)}
        <Note id="st-r" x={640} y={810} p={P(f, cue(21, "dimaag") + 14, 14)} w={460} size={70}>file yahin rehti hai</Note>
      </Fade>
      <Fade f={f} from={l22} to={line(23) - 3}>
        <Ground />
        <At x={430} y={GRD} s={1.05 * P(f, l22, 13, E.back)} o={1 - 0.35 * P(f, nayaG, 14)}><House f={f} c="#d9d5cc" rc="#9a9fb0" /></At><At x={430} y={330} s={P(f, cue(22, "purana") - 4, 12, E.back)}><Chip w={400} h={80} size={34}>Purana GSD repo</Chip></At>
        <At x={430} y={mix(420, 650, P(f, band - 4, 9, E.in))} s={2.6 * P(f, band - 6, 6)}><Padlock /></At>
        <Draw p={P(f, nayaG - 4, 18, E.inOut)} c={K.peach} sw={12} d="M700 600C780 540 830 540 900 590M900 590l-36 -4M900 590l-10 -36" />
        <At x={1140} y={GRD} s={P(f, nayaG, 15, E.back)}><House f={f} rc={GS} lit={P(f, core, 14)} /></At><At x={1140 + shake(f, core + 6, 6)} y={340} s={1.15 * P(f, core - 8, 12, E.back)}><Chip w={330} h={96} size={52} fill={GS} c={K.white}>GSD Core</Chip></At><Sparkle f={f} at={core + 4} x={1140} y={600} r={300} />
      </Fade>
    </g>
  );
};

// ---------- the difference, and which one ----------
const Pair: React.FC<{ f: number; b?: number; g?: number; y?: number; s?: number }> = ({ f, b = 1, g = 1, y = GRD, s = 1 }) => <><At x={430} y={y} s={s} o={0.4 + 0.6 * b}><House f={f} rc={BM} lit={b > 0.9 ? 0.8 : 0} /></At><At x={1130} y={y} s={s} o={0.4 + 0.6 * g}><Cutaway f={f} p={[1, 1, 1]} /></At></>;
const Farak: React.FC<StageProps> = ({ f, cue, line }) => {
  const a = line(23) - 4, l24 = line(24) - 4, l25 = line(25) - 4, l26 = line(26) - 4, l27 = line(27) - 4, focus = f < l24 ? 0 : f < l25 ? 1 : f < l26 ? 2 : 0, plan = cue(26, "planning"), ex = cue(26, "execution"), lk = cue(27, "likho"), bn = cue(27, "banao"), up = P(f, cue(27, "same") - 6, 20, E.inOut);
  const tilt = -13 * P(f, plan - 6, 14, E.back) + 13 * P(f, ex - 6, 16, E.back);
  return (
    <g>
      <Fade f={f} from={a} to={l26 + 4}>
        <Ground /><At x={0} y={0} s={P(f, a, 12)}><Pair f={f} b={focus === 2 ? 0.25 : 1} g={focus === 1 ? 0.25 : 1} /></At>
        {([["BMAD", BM, 430], ["GSD", GS, 1130]] as [string, string, number][]).map(([t, c, x], i) => <At key={t} x={x} y={356} s={P(f, a + 6 + i * 5, 11, E.back)}><Chip w={190} h={72} size={44} fill={c} c={K.white}>{t}</Chip></At>)}
        <At x={780} y={600} s={P(f, a + 4, 12, E.back) * (1 - P(f, l24, 8))}><Txt y={40} size={170} font={HAND} w={700} c={K.peach}>?</Txt></At>
        {focus === 1 && <><At x={780} y={330} s={P(f, cue(24, "kya") - 2, 11, E.back)}><Bubble w={390} h={90} size={44} fill={K.sky} tail="l">Kya banana hai?</Bubble></At><At x={810} y={470} s={P(f, cue(24, "kyun") - 2, 11, E.back)}><Bubble w={220} h={90} size={48} fill={K.sky} tail="l">Kyun?</Bubble></At></>}
        {focus === 2 && <><At x={760} y={330} s={P(f, cue(25, "bina") - 2, 11, E.back)}><Bubble w={330} h={90} size={44} fill="#dff3e8" tail="r">Bina bhatke…</Bubble></At><At x={750} y={470} s={P(f, cue(25, "khatam") - 2, 11, E.back)}><Bubble w={350} h={90} size={44} fill="#dff3e8" tail="r">Khatam kaise?</Bubble></At></>}
      </Fade>
      <Fade f={f} from={l26} to={l27 + 4}>
        <Ground /><At x={780} y={GRD} s={P(f, l26, 13, E.back)}><path d="M-90 0H90L26 -40V-430H-26V-40Z" fill="#a5673f" stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /><g transform={`translate(0 -440) rotate(${tilt})`}><rect x={-440} y={-13} width={880} height={26} rx={13} fill={K.yellow} stroke={K.ink} strokeWidth={SW} /><circle r={24} fill={K.ink} />{([[-400, BM, "Planning", "BMAD"], [400, GS, "Execution", "GSD"]] as [number, string, string, string][]).map(([x, c, t, n], i) => <g key={t} transform={`translate(${x} 0) rotate(${-tilt})`}><path d="M0 0L-130 180M0 0L130 180" stroke={K.ink} strokeWidth={5} /><path d="M-160 180H160Q140 250 0 250Q-140 250 -160 180Z" fill="#c9d2e6" stroke={K.ink} strokeWidth={SW} /><At x={0} y={132} s={P(f, (i ? ex : plan) - 6, 11, E.back)}><Chip w={250} h={92} size={44} fill={c} c={K.white}>{t}</Chip></At><Txt y={300} size={34} c={c}>{n}</Txt></g>)}</g></At>
      </Fade>
      <Fade f={f} from={l27} to={line(28) - 3}>
        <Ground /><At x={0} y={0} s={P(f, l27, 10)}><Pair f={f} y={mix(GRD, 730, up)} s={0.86} /></At>
        <At x={780} y={mix(960, 794, up)} o={up}><rect x={-630} y={-62} width={1260} height={128} rx={16} fill={K.white} stroke={K.ink} strokeWidth={SW + 1} /><Txt x={-250} y={22} size={58} c={f > lk ? BM : K.mute}>1. Likho</Txt><Txt x={250} y={22} size={58} c={f > bn ? GS : K.mute}>2. Banao</Txt><Draw p={P(f, lk + 4, 14)} c={K.mute} sw={6} d="M-70 0H60M60 0l-20 -14M60 0l-20 14" /><At x={-430} y={-4} s={0.9 * P(f, lk - 4, 9, E.back)}><Page /></At><At x={450} y={48} s={0.6 * P(f, bn - 4, 9, E.back)}><Hut p={1} /></At></At>
        <Note id="fk-s" x={690} y={400} p={P(f, cue(27, "same"), 12)} w={220} size={92}>same!</Note>
      </Fade>
    </g>
  );
};
const Kaunsa: React.FC<StageProps> = ({ f, cue, line }) => {
  const a = line(28) - 4, b = cue(28, "BMAD") - 4, l29 = line(29) - 4, g = cue(29, "GSD") - 4, l30 = line(30) - 4, dono = cue(30, "Dono"), cc = cue(30, "seedha"), l31 = line(31) - 4, br = cue(31, "aur"), toG = P(f, g - 10, 16, E.inOut), toB = P(f, b - 10, 16, E.inOut);
  const px = f < l29 ? mix(780, 430, toB) : mix(430, 1130, toG), py = f < l29 ? mix(560, 395, toB) : 395 - Math.sin(toG * Math.PI) * 60, come = P(f, l30 + 8, 26, E.out), go = P(f, dono, 24, E.in), done = P(f, cc + 14, 8);
  return (
    <g>
      <Fade f={f} from={a} to={l30 + 4}>
        <Ground /><At x={0} y={0} s={P(f, a, 10)}><Pair f={f} b={f < l29 ? (f > b ? 1 : 0.5) : 0.3} g={f >= l29 ? (f > g ? 1 : 0.5) : 0.3} /></At>
        {f < l29 ? <><At x={780} y={300} s={P(f, a + 4, 12, E.back)} r={-1.5}><Chip w={430} h={84} size={38} fill={K.sky}>Idea clear nahi?</Chip></At><At x={780} y={400} s={P(f, cue(28, "team") - 6, 12, E.back)} r={1}><Chip w={430} h={84} size={38} fill={K.sky}>Team saath mein?</Chip></At></> : <><At x={780} y={300} s={P(f, l29 + 4, 12, E.back)} r={-1.5}><Chip w={500} h={84} size={36} fill="#dff3e8">Kya banana hai: pata hai</Chip></At><At x={780} y={400} s={P(f, cue(29, "kaam") - 4, 12, E.back)} r={1}><Chip w={430} h={84} size={38} fill="#dff3e8">Bas kaam lamba hai</Chip></At></>}
        <At x={px} y={py + bob(f, 5, 8)} s={1.25 * P(f, a + 2, 11, E.back)}><Pin t={(f < l29 ? f > b + 6 : f > g + 6) ? "Tum!" : "Tum ?"} /></At>
        {([[430, b], [1130, g]] as [number, number][]).map(([x, t]) => <At key={x} x={x + 170} y={820} s={1.5 * P(f, t + 6, 10, E.back)}><Tick /></At>)}
      </Fade>
      {/* a whole crew arrives for one button */}
      <Fade f={f} from={l30} to={l31 + 4}>
        <Ground />
        <g transform={`translate(${1000 * (1 - come) + 1100 * go} 0)`}><At x={1270} y={GRD} r={0}><path d="M-60 0V-520H-20V0M-60 -520L-520 -520L-60 -586L90 -520V-478H-20" fill={K.yellow} stroke={K.ink} strokeWidth={SW} strokeLinejoin="round" /><path d="M-440 -520V-430" stroke={K.ink} strokeWidth={6} /></At>{TEAM.map(([n, c, h], i) => <At key={n} x={820 + i * 104} y={GRD} s={0.92}><Mistri f={f + i * 7} id={`cr${i}`} c={c} hold={h} work look={-1} /></At>)}<At x={1100} y={420} s={0.5} r={4}><Naksha id="nk9" p={1}><Txt y={24} size={76} font={SERIF} c={K.white}>Button Plan v7</Txt></Naksha></At></g>
        <At x={430} y={620} s={P(f, l30 + 2, 13, E.back) * (1 + 0.1 * P(f, cc + 14, 10, E.back))}><rect x={-160} y={-52} width={330} height={120} rx={34} fill={K.ink} opacity={0.12} /><rect x={-165} y={-60} width={330} height={120} rx={34} fill={done > 0.5 ? K.green : K.red} stroke={K.ink} strokeWidth={SW} /><Txt y={18} size={52} c={K.white}>Button</Txt></At><Sparkle f={f} at={cc + 16} x={430} y={620} r={220} />
        <g opacity={P(f, cc - 8, 8)}><At x={1010} y={560} s={P(f, cc - 8, 12, E.back)}><rect x={-330} y={-80} width={680} height={170} rx={30} fill={K.ink} opacity={0.1} /><rect x={-340} y={-90} width={680} height={170} rx={30} fill={K.white} stroke={K.ink} strokeWidth={SW} /><At x={-254} y={-6}><AppTile src="claude.png" size={108} /></At><Txt x={-176} y={12} size={40} a="start">{"Button hara kar do".slice(0, Math.max(0, Math.round((f - cc + 4) * 1.6)))}</Txt></At></g>
      </Fade>
      <Fade f={f} from={l31} to={line(32) - 3}>
        <At x={420} y={560} s={P(f, l31, 13, E.back)}><circle r={186} fill={K.white} stroke={K.ink} strokeWidth={9} />{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 -164V-144" stroke={K.ink} strokeWidth={8} strokeLinecap="round" />)}<path transform={`rotate(${f * 9})`} d="M0 14V-136" stroke={K.ink} strokeWidth={10} strokeLinecap="round" /><path transform={`rotate(${f * 0.75})`} d="M0 10V-88" stroke={K.peach} strokeWidth={14} strokeLinecap="round" /><circle r={13} fill={K.ink} /></At>
        <At x={1020} y={810} s={4.3 * P(f, br - 6, 13, E.back)}><Jar f={f} id="kj" fill={0.12 + 0.7 * P(f, br + 4, 50, E.inOut)} mud={P(f, br + 20, 40)} bits={16 * P(f, br + 4, 44)} /></At>
        {[0, 1, 2, 3].map((i) => { const p = P(f, br + 2 + i * 11, 18, E.in); return p > 0 && p < 1 ? <At key={i} x={1020 + (i % 2 ? 60 : -60) * (1 - p)} y={mix(240, 540, p)} r={p * 40 * (i % 2 ? 1 : -1)}><Slip w={190} t="extra step" /></At> : null; })}
      </Fade>
    </g>
  );
};

// ---------- start + ending ----------
const Start: React.FC<StageProps> = ({ f, cue, line }) => {
  const a = line(32) - 4, inn = cue(32, "Claude"), l33 = line(33) - 4, ek = cue(33, "ek"), dono = cue(33, "Dono"), l34 = line(34) - 4, no = cue(34, "seedha"), nahi = cue(34, "nahi"), slot = P(f, inn - 6, 18, E.inOut);
  const typ = (t: string, at: number) => t.slice(0, Math.max(0, Math.round((f - at) * 1.3)));
  return (
    <g>
      <Fade f={f} from={a} to={l33 + 4}>
        <At x={780} y={600} s={P(f, inn - 14, 15, E.back)}><Term w={980} h={500} title="Claude Code"><At x={0} y={-118} s={1}><AppTile src="claude.png" size={118} /></At><rect x={-430} y={10} width={400} height={190} rx={20} fill="none" stroke="#5a6480" strokeWidth={5} strokeDasharray="14 12" /><rect x={30} y={10} width={400} height={190} rx={20} fill="none" stroke="#5a6480" strokeWidth={5} strokeDasharray="14 12" /></Term></At>
        {([["BMAD", BM, -230], ["GSD", GS, 230]] as [string, string, number][]).map(([t, c, x], i) => <At key={t} x={mix(780 + x * 1.35, 780 + x, slot)} y={mix(470, 705, slot)} s={mix(1.15, 1, slot) * P(f, a + i * 5, 12, E.back)}><rect x={-185} y={-80} width={370} height={160} rx={20} fill={c} stroke={K.ink} strokeWidth={SW + 1} /><Txt y={8} size={72} c={K.white}>{t}</Txt><Txt y={52} size={27} c="#e6eefc">open source</Txt></At>)}
      </Fade>
      <Fade f={f} from={l33} to={l34 + 4}>
        <At x={780} y={550} s={P(f, l33, 13, E.back)}><Term w={1180} h={520} title="TERMINAL  ·  VS Code"><Txt x={-540} y={-130} size={27} font={MONO} w={500} c="#7f8aa3" a="start"># BMAD</Txt><Txt x={-540} y={-70} size={46} font={MONO} w={500} c="#8fd9b0" a="start">{`$ ${typ("npx bmad-method", ek - 4)}`}</Txt><Txt x={-540} y={50} size={27} font={MONO} w={500} c="#7f8aa3" a="start"># GSD Core</Txt><Txt x={-540} y={110} size={46} font={MONO} w={500} c="#8fd9b0" a="start">{`$ ${typ("npx @opengsd/gsd-core@latest", dono - 14)}${f % 16 < 9 ? "▌" : ""}`}</Txt></Term></At>
        <Note id="sr-d" x={880} y={864} p={P(f, cue(33, "description"), 14)} w={460} size={72}>description mein ↓</Note>
      </Fade>
      <Fade f={f} from={l34} to={line(35) - 3}>
        <Ground /><At x={420} y={GRD} s={1.9 * P(f, l34 + 2, 13, E.back)}><Hut p={1} /></At><At x={420} y={470} s={P(f, cue(34, "chhote") - 4, 11, E.back)}><Chip w={330} h={80} size={38} fill="#dff3e8">Chhota project</Chip></At><At x={620} y={560} s={2 * P(f, cue(34, "try"), 10, E.back)}><Tick /></At>
        <At x={1080} y={GRD} s={1.02 * P(f, no - 6, 13, E.back)} o={1 - 0.45 * P(f, nahi, 8)}><House f={f} rc="#7f6fd0" lit={1} /></At><At x={1080} y={330} s={P(f, cue(34, "client") - 4, 11, E.back)}><Chip w={330} h={80} size={38} fill="#ffd0cd">Client ka kaam</Chip></At><At x={1330} y={480} s={2 * P(f, nahi, 10, E.back)}><Tick bad /></At>
      </Fade>
    </g>
  );
};
const Ending: React.FC<StageProps> = ({ f, cue, line, end }) => {
  const a = line(35) - 4, bas = cue(35, "Bas"), l36 = line(36) + 14, cm = cue(36, "Comment"), B = cue(36, "B"), G = cue(36, "G"), l37 = line(37) + 14, l38 = line(38) - 4, sub = cue(38, "subscribe"), on = f > sub + 12, full = P(f, cue(35, "kamzor"), 26, E.inOut), rst = P(f, bas + 12, 14, E.inOut);
  return (
    <g>
      <Fade f={f} from={a} to={l36 + 4}>
        <Ground /><At x={470} y={GRD} s={2.15 * P(f, a, 13, E.back)}><Mistri f={f} id="en" fill={mix(mix(0.12, 0.95, full), 0.1, rst)} mud={full * (1 - rst)} bits={16 * full * (1 - rst)} happy={mix(mix(1, -0.5, full), 1, rst)} talk={f < bas} look={0.5} /></At>
        <At x={1070} y={GRD} s={1.05 * P(f, a + 4, 14, E.back)}><House f={f} lit={rst} /></At><Note id="en-d" x={830} y={330} p={P(f, bas + 20, 12)} w={560} size={76} c={K.green}>is baar darwaza neeche!</Note>
      </Fade>
      <Fade f={f} from={l36} to={l37 + 4}>
        <Ground />{([["B", BM, 500, B], ["G", GS, 1060, G]] as [string, string, number, number][]).map(([t, c, x, at], i) => { const op = P(f, at - 2, 12, E.inOut); return <At key={t} x={x} y={GRD} s={P(f, l36 + 2 + i * 5, 13, E.back)} r={shake(f, cm + i * 12, 2)}><rect x={-180} y={-540} width={360} height={540} rx={16} fill={c} stroke={K.ink} strokeWidth={SW + 2} /><rect x={-150} y={-512} width={300} height={512} fill="#fff3c9" stroke={K.ink} strokeWidth={SW} /><At x={0} y={-10} s={1.45 * op}><Mistri f={f} id={`dr${i}`} c={c} happy={1} talk={op > 0.8} hold="none" /></At><g transform={`translate(-150 0) scale(${1 - 0.86 * op} 1)`}><rect x={0} y={-512} width={300} height={512} fill="#a5673f" stroke={K.ink} strokeWidth={SW} /><Txt x={150} y={-200} size={210} font={SERIF} c={K.white}>{t}</Txt><circle cx={262} cy={-240} r={14} fill={K.yellow} stroke={K.ink} strokeWidth={3} /></g></At>; })}
        <At x={780} y={330} s={P(f, cm - 4, 12, E.back)}><Bubble w={330} h={84} size={40}>Comment karo</Bubble></At>
      </Fade>
      <Fade f={f} from={l37} to={l38 + 4}>
        <Ground /><At x={960} y={GRD}><g opacity={P(f, l37, 12)}><House f={f} ghost /></g></At><At x={960} y={GRD} s={P(f, cue(37, "agli") - 6, 13, E.back)}><path d="M-10 0V-250H10V0Z" fill="#a5673f" stroke={K.ink} strokeWidth={SW} /><rect x={-230} y={-430} width={460} height={200} rx={20} fill={K.yellow} stroke={K.ink} strokeWidth={SW} /><Txt y={-350} size={44}>Agla test:</Txt><Txt y={-272} size={76} font={HAND} w={700} c={K.red}>? ? ?</Txt></At><At x={400} y={GRD} s={1.9 * P(f, l37 + 3, 12, E.back)}><Mistri f={f} id="nx" look={1} happy={1} fill={0.1} talk={f < l38 - 10} /></At>
      </Fade>
      <Fade f={f} from={l38} to={end + 60}>
        <Ground /><At x={370} y={GRD} s={0.98 * P(f, l38, 12, E.back)}><House f={f} lit={1} /></At>{[0, 1].map((i) => <At key={i} x={1180 + i * 180} y={GRD} s={1.35 * P(f, l38 + 3 + i * 4, 12, E.back)}><Mistri f={f + i * 12} id={`by${i}`} c={i ? GS : BM} happy={1} work={on} hold={i ? "trowel" : "scroll"} look={-1} /></At>)}
        <At x={860} y={430} s={P(f, l38 + 5, 13, E.back) * (f > sub + 10 && f < sub + 16 ? 0.93 : 1)}><rect x={-270} y={-62} width={560} height={144} rx={38} fill={K.ink} opacity={0.14} /><rect x={-280} y={-72} width={560} height={144} rx={38} fill={on ? K.green : K.red} stroke={K.ink} strokeWidth={SW} /><Txt y={24} size={70} c={K.white}>{on ? "Subscribed ✓" : "Subscribe"}</Txt></At><Txt x={860} y={562} size={34} w={700} c={K.mute}>@techonomics_in</Txt>
        <At x={mix(1240, 1050, P(f, sub - 2, 14, E.inOut))} y={mix(640, 470, P(f, sub - 2, 14, E.inOut))} s={2.4 * P(f, sub - 6, 8)}><path d="M0 0V38L10 29L17 45L25 41L18 26H31Z" fill={K.white} stroke={K.ink} strokeWidth={3} strokeLinejoin="round" /></At>
        {on && Array.from({ length: 34 }, (_, i) => { const t = (f - sub - 12) / 42, w = (i / 34) * 6.283, v = 300 + ((i * 53) % 190); return t < 1 ? <At key={i} x={860 + Math.cos(w) * v * E.out(t) * 1.5} y={440 + Math.sin(w) * v * E.out(t) + 260 * t * t} r={i * 40 + f * 6} o={1 - t}><rect x={-9} y={-6} width={18} height={12} rx={3} fill={[K.peach, BM, K.yellow, GS][i % 4]} /></At> : null; })}
      </Fade>
    </g>
  );
};

export const BmadGsd: React.FC<StageProps> = (p) => (
  <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fontFamily={SANS}>
    <Hook {...p} /><Rot {...p} /><Bmad {...p} /><Gsd {...p} /><Farak {...p} /><Kaunsa {...p} /><Start {...p} /><Ending {...p} />
  </svg>
);

