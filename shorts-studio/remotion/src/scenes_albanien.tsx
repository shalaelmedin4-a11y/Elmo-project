/* Wo wirst du diesmal geboren? – Albanien, die Legende von Rozafa. "du" ist die eingemauerte Mutter:
   man sieht immer mit ihren Augen, von ihr selbst nur Hände und Fuß. */
import React from "react";
import { random } from "remotion";
import { Glow, LightRays, SceneProps, ease, lerp } from "./kit";
import { Dark } from "./scenes_klassenfoto";
import { Arm, Basket, Bust, Castle, Clay, Cradle, Hand, Hills, Ink, K, Stones } from "./ink";
import { Z, intro, land, search } from "./ink_series";

const SK = "#cca684", SH = "#987056", DU = "#7a2c2a", WHITE = "#e0d8c4";
const NIGHT = { sky: "#0c1024", sky2: "#26304a", far: "#1c2436", near: "#161c2a", ground: "#1e2028" };
const GREY = { sky: "#4e565c", sky2: "#969a90", far: "#4c5a58", near: "#3c4a42", ground: "#55523c" };
const Fog: React.FC<{ f: number; y?: number; o?: number }> = ({ f, y = 1100, o = 0.3 }) => (
  <g filter="url(#blur30)" opacity={o}>
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={((i * 380 + f * (1.4 + i * 0.3)) % 1600) - 260} cy={y + i * 60} rx={360} ry={70} fill="#dfe4e0" />)}
  </g>
);

/* 3 Dein Mann, dein Baby */
const S03: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.1}>
    <Clay c="#75604a" />
    <Glow x={860} y={420} r={620} color="#ffb860" o={0.42} big />
    <Bust who="mann" x={540} y={560} s={1.25} f={f} mouth="lächeln" lookY={f > dur * 0.45 ? 0.9 : 0} />
    <Cradle x={540} y={1430} s={1.15} f={f} rot={Math.sin(f / 13) * 4} mouth="lächeln" />
  </Z>
);
/* 4 Drei Brüder */
const S04: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.1}>
    <Hills />
    <Stones x={-60} y={1240} w={1200} rows={7} rh={96} />
    <Bust who="br1" x={190} y={650} s={1.0} f={f + 10} look={0.4} />
    <Bust who="br2" x={890} y={650} s={1.0} f={f + 34} look={-0.4} />
    <Bust who="mann" x={540} y={600} s={1.16} f={f} mouth="lächeln" />
  </Z>
);
/* 5 Mauern bis zum Abend: Reihe um Reihe, Sonne sinkt */
const S05: React.FC<SceneProps> = ({ f, dur }) => {
  const t = f / dur, rows = 1.4 + 8 * lerp(f, [0, dur * 0.9], [0, 1]);
  const hit = (f % 12) / 12;
  return (
    <Z f={f} dur={dur} z={0.05}>
      <Hills sky={t < 0.5 ? "#7d8a88" : "#8a5a48"} sky2={t < 0.5 ? "#b9bda8" : "#e0a060"} />
      <circle cx={820} cy={260 + 420 * t} r={90} fill={t < 0.5 ? "#ffe08a" : "#f08a3a"} stroke={K} strokeWidth={9} />
      <Stones x={120} y={1560} w={840} rows={rows} rh={110} />
      <g transform={`translate(${-160 + 230 * Math.sin(f / 9)} ${1560 - rows * 110 - 90 - 40 * hit})`}>
        <Arm d="M1160 640 Q960 420 700 60" c={WHITE} w={100} />
        <Ink w={9}>
          <path d="M520 -50 H720 L734 50 H510 Z" fill="#aaa391" />
        </Ink>
        <Hand x={700} y={60} rot={-40} mode="griff" s={1.35} c="#c8a07c" sh="#956c50" />
      </g>
      <Dark o={0.34 * Math.max(0, t - 0.4)} />
    </Z>
  );
};
/* 6 Nachts stürzt alles ein */
const S06: React.FC<SceneProps> = ({ f, dur }) => {
  const at = dur * 0.34, k = Math.max(0, f - at) / 30;
  const q = k > 0 && k < 1.2 ? (1.2 - k) * 22 : 0;
  return (
    <Z f={f} dur={dur} z={0.06}>
      <g transform={`translate(${Math.sin(f * 2.3) * q} ${Math.cos(f * 1.9) * q * 0.7})`}>
        <Hills {...NIGHT} />
        <circle cx={230} cy={270} r={80} fill="#dfe4d8" stroke={K} strokeWidth={8} />
        <Stones x={120} y={1560} w={840} rows={9.4} rh={110} move={(r, i) => {
          const d = Math.max(0, k - (9 - r) * 0.045 - random(`d${r}${i}`) * 0.12);
          const floor = r * 110 - random(`l${r}${i}`) * 150;
          return [(random(`x${r}${i}`) - 0.5) * 900 * Math.min(d, 0.9), Math.min(1500 * d * d, Math.max(0, floor)), (random(`w${r}${i}`) - 0.5) * 260 * Math.min(d, 0.8)];
        }} />
        {k > 0 && <g filter="url(#blur30)" opacity={0.75 * Math.min(1, k * 1.4)}>{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={90 + i * 180} cy={1560 - k * 60 - (i % 3) * 70} r={120 + 90 * Math.min(1, k)} fill="#787a80" />)}</g>}
      </g>
      <Dark o={0.12} />
    </Z>
  );
};
/* 7 Der alte Mann kommt aus dem Nebel */
const S07: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [0, dur], [0, 1])), s = 0.4 + 0.75 * t;
  return (
    <Z f={f} dur={dur} z={0.04}>
      <Hills {...GREY} />
      <Fog f={f} y={760} o={0.5} />
      <g transform={`translate(0 ${Math.abs(Math.sin(f / 7)) * -14})`}>
        <Ink w={8}>
          <path d={`M${540 + 300 * s} ${900 - 320 * s} V1960`} strokeWidth={46 * s} />
          <path d={`M${540 + 300 * s} ${900 - 320 * s} V1960`} stroke="#6a4a2c" strokeWidth={28 * s} />
        </Ink>
        <Bust who="greis" x={540} y={1010 - 330 * t} s={s} f={f} lid={0.4} still />
        <Hand x={540 + 292 * s} y={1010 - 330 * t + 560 * s} mode="griff" s={1.2 * s} c="#b49a80" sh="#7a6450" />
      </g>
      <Fog f={f + 60} y={1250} o={0.55 - 0.2 * t} />
      <Dark o={0.18} />
    </Z>
  );
};
/* 8 "Diese Burg will einen Menschen" */
const S08: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.2}>
    <rect x={-60} y={-60} width={1200} height={2040} fill="#1a1a20" />
    <Glow x={540} y={1500} r={760} color="#e0702c" o={0.5} big />
    <Bust who="greis" x={540} y={560} s={1.65} f={f} lid={f > dur * 0.42 ? 0 : 0.45} brow={0.6} mouth={f > dur * 0.2 && f < dur * 0.86 ? "reden" : "zu"} still />
    {Array.from({ length: 16 }).map((_, i) => {
      const y = 1900 - ((f * (5 + (i % 4)) + i * 150) % 1900);
      return <circle key={i} cx={80 + random("gl" + i) * 920 + Math.sin(f / 9 + i) * 30} cy={y} r={4 + (i % 3) * 2} fill="#ff9a40" opacity={0.8} />;
    })}
    <Dark o={0.2} />
  </Z>
);
/* 9 Der Korb – und die Mauer schließt sich um ihn */
const S09: React.FC<SceneProps> = ({ f, dur }) => {
  const t = lerp(f, [dur * 0.5, dur * 0.95], [0, 1]), n = Math.floor(t * 9.99);
  return (
    <Z f={f} dur={dur} z={0.14}>
      <Hills {...GREY} />
      <Glow x={540} y={820} r={420} color="#ffd890" o={0.5} big />
      <Ink w={10}>
        <path d="M60 1290 H1020 L1080 1380 H0 Z" fill="#86806f" />
      </Ink>
      <Basket x={540} y={1300} s={1.35} />
      {n > 0 && <Stones x={-60} y={1960} w={1200} rows={Math.min(n, 9) + 2} rh={128} seed="k" />}
      <Dark o={0.12 + 0.3 * t} />
    </Z>
  );
};
/* 10 Der Schwur: drei Hände auf einem Stein */
const S10: React.FC<SceneProps> = ({ f, dur }) => {
  const h = (i: number) => ease(lerp(f, [dur * 0.12 * i, dur * 0.12 * i + 9], [1, 0]));
  return (
    <Z f={f} dur={dur} z={0.12}>
      <rect x={-60} y={-60} width={1200} height={2040} fill="#2a2420" />
      <Glow x={540} y={760} r={700} color="#ffa040" o={0.45} big />
      <Ink w={11}>
        <path d="M170 1010 L260 900 H830 L930 1010 L900 1960 H190 Z" fill="#86806f" />
        <path d="M170 1010 H930 M330 1010 L350 1300 M700 1010 L660 1220 L700 1500" fill="none" strokeWidth={7} opacity={0.6} />
      </Ink>
      <g transform={`translate(${-700 * h(0)} 0)`}><Arm d="M-100 1420 Q120 1240 400 940" c="#d8cfb8" w={130} /><Hand x={430} y={920} rot={62} s={1.9} c="#bd9270" sh="#896248" /></g>
      <g transform={`translate(${700 * h(1)} 0)`}><Arm d="M1180 1420 Q960 1200 690 900" c="#d8cfb8" w={130} /><Hand x={660} y={870} rot={-62} s={1.9} flip c="#c49a78" sh="#8e684c" /></g>
      <g transform={`translate(0 ${-900 * h(2.6)})`}><Arm d="M540 -80 Q560 300 548 650" c={WHITE} w={130} /><Hand x={545} y={690} rot={178} s={1.9} c="#c8a07c" sh="#956c50" /></g>
      <Dark o={0.14} />
    </Z>
  );
};
/* 11 Zwei brechen den Schwur */
const S11: React.FC<SceneProps> = ({ f, dur }) => {
  const b = ease(lerp(f, [dur * 0.22, dur * 0.22 + 7], [1, 0]));
  const P = (m: "br1" | "br2", w: "frau1" | "frau2", c: string, on: boolean) => (
    <g>
      <rect x={-60} y={-60} width={1200} height={1080} fill={c} />
      <Glow x={540} y={260} r={520} color="#ffb060" o={0.4} big />
      <Bust who={w} x={760} y={520} s={1.12} f={f} look={-0.8} lid={on && f % 60 > 22 ? 0 : 0.2} mouth={on && f % 60 > 22 ? "offen" : "zu"} />
      <Bust who={m} x={350} y={480} s={1.12} f={f + 20} look={0.9} rot={9} mouth="reden" brow={-0.5} />
      <Dark o={0.12} />
    </g>
  );
  return (
    <Z f={f} dur={dur} z={0.04}>
      <defs>
        <clipPath id="o11"><rect x={-60} y={-60} width={1200} height={1020} /></clipPath>
        <clipPath id="u11"><rect x={-60} y={-60} width={1200} height={1080} /></clipPath>
      </defs>
      <rect x={-60} y={-60} width={1200} height={2040} fill={K} />
      <g clipPath="url(#o11)">{P("br1", "frau1", "#5a4636", true)}</g>
      <g transform={`translate(${1200 * b} 980)`} clipPath="url(#u11)">{P("br2", "frau2", "#3e4656", b < 0.1)}</g>
      <rect x={-60} y={952} width={1200} height={28} fill={K} />
    </Z>
  );
};
/* 12 Dein Mann schweigt */
const S12: React.FC<SceneProps> = ({ f, dur }) => {
  const see = f > dur * 0.3 && f < dur * 0.6;
  return (
    <Z f={f} dur={dur} z={0.24}>
      <Clay c="#363650" y={2200} />
      <LightRays x={860} y={-60} w={280} len={1900} angle={20} color="#9fc0ff" o={0.24} />
      <Bust who="mann" x={540} y={600} s={1.65} f={f} look={see ? 0 : -0.95} lookY={see ? 0 : 0.7} brow={-1} lid={see ? 0.15 : 0.45} mouth="traurig" />
      <path d={`M770 ${360 + (f * 3) % 330} q-20 34 0 46 q20 -12 0 -46 Z`} fill="#a8c8dc" stroke={K} strokeWidth={5} />
      <Dark o={0.3} />
    </Z>
  );
};
/* 13 Keine Zeit */
const S13: React.FC<SceneProps> = ({ f, dur }) => {
  const c = f > dur * 0.55;
  return (
    <Z f={f} dur={dur} z={0.12}>
      <Hills />
      <Ink w={10}>
        <path d="M-60 330 H1140 V1300 H-60 Z" fill="#a89a80" />
        <path d="M-90 340 L60 90 H1020 L1170 340 Z" fill="#8a4a34" />
        <rect x={400} y={540} width={280} height={760} fill="#3a281c" />
      </Ink>
      <Bust who="frau1" x={300} y={660} s={1.2} f={f} look={c ? 0.95 : -0.8} lookY={c ? 0 : 0.5} brow={-0.6} mouth={c ? "zu" : "reden"} rot={-4} />
      <Bust who="frau2" x={790} y={680} s={1.2} f={f + 25} look={c ? -0.95 : 0.8} lookY={c ? 0 : 0.5} brow={-0.6} mouth={c ? "zu" : "traurig"} rot={4} />
    </Z>
  );
};
/* 14 Mit dem Korb hinauf (deine Hände) */
const S14: React.FC<SceneProps> = ({ f, dur }) => {
  const t = f / dur, b = Math.abs(Math.sin(f / 7)) * 24;
  return (
    <Z f={f} dur={dur} z={0.05}>
      <Hills {...GREY} y={900} />
      <g transform={`translate(540 760) scale(${0.62 + 0.5 * t}) translate(-540 -760)`}>
        <Ink w={10}>
          <path d="M-300 1500 Q100 700 420 660 H680 Q1000 700 1400 1500 Z" fill="#55523c" />
          <path d="M420 1960 Q480 1100 520 664 H576 Q660 1100 900 1960 Z" fill="#a89a78" />
        </Ink>
        <Stones x={330} y={680} w={420} rows={4.5} rh={52} seed="h" />
      </g>
      {[0, 1, 2].map((i) => <path key={i} d={`M${200 + i * 210 + f * 1.6} ${250 + (i % 2) * 90} q24 ${-26 + 16 * Math.sin(f / 3 + i)} 44 0 q20 ${-26 + 16 * Math.sin(f / 3 + i)} 44 0`} stroke={K} strokeWidth={9} fill="none" strokeLinecap="round" />)}
      <g transform={`translate(${Math.sin(f / 14) * 12} ${b})`}>
        <Basket x={540} y={1800} s={1.3} />
        <Arm d="M40 1980 Q120 1760 330 1560" c={DU} w={130} />
        <Arm d="M1040 1980 Q960 1760 750 1560" c={DU} w={130} />
        <Hand x={345} y={1550} rot={42} mode="griff" s={1.8} c={SK} sh={SH} />
        <Hand x={735} y={1550} rot={-42} mode="griff" s={1.8} flip c={SK} sh={SH} />
      </g>
      <Dark o={0.1 + 0.16 * t} />
    </Z>
  );
};
/* 15 Keiner sieht dich an, dein Mann weint */
const S15: React.FC<SceneProps> = ({ f, dur }) => {
  const c = f > dur * 0.52;
  const X = c ? 1.55 : 1;
  return (
    <Z f={f} dur={dur} z={0.08}>
      <Hills {...GREY} />
      <Stones x={-60} y={1240} w={1200} rows={5} rh={110} />
      <g transform={`translate(540 640) scale(${X}) translate(-540 -640)`}>
        <Bust who="br1" x={180} y={680} s={1.0} f={f} look={-0.95} lookY={0.8} lid={0.5} rot={-10} />
        <Bust who="br2" x={900} y={680} s={1.0} f={f + 30} look={0.95} lookY={0.8} lid={0.5} rot={10} />
        <Bust who="mann" x={540} y={620} s={1.12} f={f} look={0} lookY={c ? 0 : 1} lid={c ? 0.2 : 0.62} brow={-1} mouth="traurig" />
        {c && [-1, 1].map((d) => {
          const p = ((f + (d > 0 ? 9 : 0)) % 22) / 22;
          return <g key={d}><path d={`M${540 + d * 62} 640 q${d * 8} 60 ${d * 2} 130`} stroke="#b8dcec" strokeWidth={12} fill="none" opacity={0.7} /><path d={`M${540 + d * 64} ${640 + 160 * p} q-13 24 0 33 q13 -9 0 -33 Z`} fill="#b8dcec" stroke={K} strokeWidth={4} /></g>;
        })}
      </g>
      <Dark o={0.2} />
    </Z>
  );
};
/* 16 Stein für Stein (mit deinen Augen) */
const S16: React.FC<SceneProps> = ({ f, dur }) => {
  const rows = 2 + 8.2 * lerp(f, [0, dur * 0.95], [0, 1]);
  return (
    <Z f={f} dur={dur} z={0.05}>
      <Hills {...GREY} />
      <Bust who="br1" x={230} y={620} s={1.08} f={f} look={0.3} lookY={0.9} lid={0.5} />
      <Bust who="br2" x={850} y={620} s={1.08} f={f + 30} look={-0.3} lookY={0.9} lid={0.5} />
      <Dark o={0.1 + (0.26 * f) / dur} />
      <Stones x={-60} y={1980} w={1200} rows={rows} rh={128} seed="v" />
      <rect x={-60} y={-60} width={1200} height={2040} fill="#05060c" opacity={(0.34 * f) / dur} />
    </Z>
  );
};
const Loch: React.FC<{ id: string; children: React.ReactNode; d: string; o?: number }> = ({ id, children, d, o = 0.62 }) => (
  <g>
    <defs>
      <clipPath id={id}><path d={d} /></clipPath>
    </defs>
    <Stones x={-60} y={1980} w={1200} rows={16} rh={128} seed="v" />
    <rect x={-60} y={-60} width={1200} height={2040} fill="#05060c" opacity={o} />
    <g clipPath={`url(#${id})`}>{children}</g>
    <path d={d} fill="none" stroke={K} strokeWidth={34} strokeLinejoin="round" />
    <path d={d} fill="none" stroke="#5a5648" strokeWidth={14} strokeLinejoin="round" />
  </g>
);
/* 17 Ein Loch für mein Baby */
const S17: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.16}>
    <Loch id="l17" d="M230 420 L420 290 L700 310 L870 450 L880 860 L760 1040 L330 1050 L210 880 Z">
      <Hills />
      <Glow x={540} y={620} r={420} color="#ffe0a0" o={0.5} big />
      <Cradle x={540} y={780} s={1.0} f={f} rot={Math.sin(f / 15) * 3} mouth={f > dur * 0.5 ? "offen" : "traurig"} />
    </Loch>
    <g transform={`translate(0 ${lerp(f, [dur * 0.5, dur * 0.8], [420, 0])})`}>
      <Arm d="M300 2000 Q330 1700 470 1480" c={DU} w={130} />
      <Hand x={480} y={1460} rot={18} s={1.9} c={SK} sh={SH} />
    </g>
  </Z>
);
/* 18 Eine Hand, ein Fuß (von außen) */
const S18: React.FC<SceneProps> = ({ f, dur }) => {
  const foot = f > dur * 0.48, w = Math.sin(f / 9), push = Math.sin(f / 9);
  const hole = (d: string) => <g><path d={d} fill="#0c0a0a" stroke={K} strokeWidth={26} strokeLinejoin="round" /><path d={d} fill="none" stroke="#5a5648" strokeWidth={10} strokeLinejoin="round" /></g>;
  return (
    <Z f={f} dur={dur} z={0.06}>
      <g transform={foot ? "translate(540 1375) scale(1.12) translate(-500 -1530)" : "translate(540 550) scale(1.12) translate(-540 -790)"}>
        <Stones x={-160} y={1720} w={1400} rows={19} rh={128} seed="v" />
        <rect x={-200} y={1700} width={1500} height={600} fill="#55523c" stroke={K} strokeWidth={10} />
        {hole("M90 560 L260 510 L330 640 L270 780 L100 760 L50 660 Z")}
        {hole("M60 1420 L240 1390 L300 1500 L240 1620 L70 1610 L20 1520 Z")}
        <Cradle x={690} y={1230} s={1.12} rot={foot ? push * 9 : w * 2} f={f} sleep={foot} mouth="lächeln" />
        <Arm d={`M180 640 Q420 ${660 + w * 14} ${500 + w * 30} ${815 + w * 10}`} c={DU} w={96} />
        <Hand x={510 + w * 30} y={840 + w * 10} rot={135 + w * 7} s={1.45} c={SK} sh={SH} />
        <g transform={`translate(${push * 24} 0)`}>
          <Arm d="M150 1510 Q230 1530 330 1600" c={SK} w={84} />
          <Ink w={9}>
            <path d="M292 1560 Q360 1540 400 1590 Q470 1600 508 1640 Q520 1680 470 1684 H320 Q280 1650 292 1560 Z" fill={SK} />
            <path d="M500 1636 q-20 4 -24 22 M476 1622 q-18 6 -20 22" fill="none" strokeWidth={5} />
          </Ink>
        </g>
      </g>
      <Dark o={0.22} />
    </Z>
  );
};
/* 19 Der letzte Stein */
const S19: React.FC<SceneProps> = ({ f, dur }) => {
  const at = dur * 0.62, t = ease(lerp(f, [dur * 0.25, at], [0, 1]));
  const d = "M330 520 L740 500 L770 860 L340 880 Z";
  return (
    <Z f={f} dur={dur} z={0.1}>
      <Loch id="l19" d={d} o={0.76}>
        <Hills {...GREY} />
        <Bust who="mann" x={550} y={690} s={0.95} f={f} brow={-1} lid={0.2} mouth="traurig" />
        <g transform={`translate(${(1 - t) * 520} 0)`}>
          <Ink w={12}>
            <path d="M322 510 L748 492 L780 868 L332 890 Z" fill="#86806f" />
            <path d="M380 570 H600 M420 800 L520 760 L640 810" fill="none" strokeWidth={8} opacity={0.5} />
          </Ink>
        </g>
      </Loch>
      <LightRays x={540} y={640} w={300} len={1300} angle={0} color="#ffe8c0" o={0.22 * (1 - t)} />
      {f >= at && <rect x={-60} y={-60} width={1200} height={2040} fill="#000" />}
    </Z>
  );
};
/* 20 Jahrhunderte ziehen vorbei, die Burg bleibt */
const S20: React.FC<SceneProps> = ({ f, dur }) => {
  const n = (f / 17) % 2, night = n > 1;
  return (
    <Z f={f} dur={dur} z={0.12}>
      <Hills {...(night ? NIGHT : { sky: "#7a6a70", sky2: "#e0b080" })} y={1300} />
      <circle cx={-60 + 1200 * (n % 1)} cy={420 - 200 * Math.sin(Math.PI * (n % 1))} r={76} fill={night ? "#dfe4d8" : "#ffd070"} stroke={K} strokeWidth={8} />
      <g filter="url(#blur30)" opacity={0.4}>{[0, 1, 2].map((i) => <ellipse key={i} cx={(i * 520 + f * 34) % 1700 - 300} cy={340 + i * 130} rx={250} ry={50} fill="#fff" />)}</g>
      <Castle x={540} y={1330} s={1.08} dark={night ? 0.5 : 0} />
      <Ink w={9}>
        <path d="M-60 1330 Q300 1290 620 1360 T1140 1330 V1980 H-60 Z" fill={night ? "#1c3040" : "#5a8290"} />
        <path d="M-60 1450 q100 -24 200 0 t200 0 t200 0 M300 1580 q100 -24 200 0 t200 0 t200 0 M-60 1720 q100 -24 200 0 t200 0 t200 0" fill="none" stroke="#dfe8e4" strokeWidth={6} opacity={0.5} />
      </Ink>
    </Z>
  );
};
/* 21 Das Tor mit weißem Kalk */
const S21: React.FC<SceneProps> = ({ f, dur }) => {
  const drip = [[330, 620], [430, 540], [520, 510], [610, 516], [700, 566], [770, 650]];
  const close = f > dur * 0.55;
  return (
    <Z f={f} dur={dur} z={0.14}>
      <g transform={close ? "translate(540 700) scale(1.5) translate(-540 -640)" : undefined}>
        <Stones x={-60} y={1980} w={1200} rows={16} rh={128} seed="t" />
        <path d="M230 1700 V760 Q240 480 540 470 Q840 480 850 760 V1700 Z" fill="#14161c" stroke={K} strokeWidth={16} />
        <Glow x={540} y={1500} r={420} color="#e8d8a8" o={0.4} big />
        <path d="M390 1700 V1180 Q400 1040 540 1036 Q680 1040 690 1180 V1700 Z" fill="#c8c4a0" stroke={K} strokeWidth={9} opacity={0.8} />
        <Ink w={12}>
          {Array.from({ length: 9 }).map((_, i) => {
            const a = Math.PI * (1 - i / 8);
            return <path key={i} d="M-58 -62 H58 L46 62 H-46 Z" fill={["#aaa391", "#9a9484"][i % 2]} transform={`translate(${540 + 340 * Math.cos(a)} ${770 - 330 * Math.sin(a)}) rotate(${90 - (a * 180) / Math.PI})`} />;
          })}
        </Ink>
        {drip.map(([x, y], i) => (
          <g key={x}>
            <path d={`M${x - 34} ${y - 40} Q${x - 14} ${y + 60} ${x} ${y + 150 + (i % 3) * 60} Q${x + 14} ${y + 60} ${x + 36} ${y - 40} Z`} fill="#f4f0e4" stroke={K} strokeWidth={6} />
            {(() => { const p = ((f + i * 13) % 40) / 40; return <ellipse cx={x} cy={y + 160 + (i % 3) * 60 + 900 * p * p} rx={8} ry={14} fill="#fff" opacity={1 - p * 0.6} />; })()}
          </g>
        ))}
      </g>
      <Dark o={0.12} />
    </Z>
  );
};
const S22 = search("Burg Rozafa", [
  <React.Fragment key={0}><Hills y={1100} /><Castle x={540} y={1130} s={1.0} /></React.Fragment>,
  <React.Fragment key={1}><Stones x={0} y={1280} w={1080} rows={10} rh={130} seed="p" /><path d="M300 1210 V600 Q320 300 540 300 Q760 300 780 600 V1210 Z" fill="#14161c" stroke={K} strokeWidth={16} /><path d="M400 370 L440 640 L490 330 L540 740 L590 330 L640 600 L690 380 Z" fill="#f4f0e4" stroke={K} strokeWidth={8} /></React.Fragment>,
  <React.Fragment key={2}><Clay /><Cradle x={540} y={620} s={1.6} sleep mouth="lächeln" /></React.Fragment>,
  <React.Fragment key={3}><Hills {...GREY} /><Bust who="greis" x={540} y={560} s={1.7} still /></React.Fragment>,
], DU, [SK, SH]);

export const SCENES = [intro(20, 41), land("ALBANIEN", "Hoch über der Stadt Shkodra", "008", 20, 41, 1500), S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22];
