/* Gym – Geschichte, nativ im Hochformat (1080x1920). */
import React from "react";
import { C, Character, Glow, LightRays, Particles, SceneProps, Skyline, Stage, ease, lerp } from "./kit";
import { Grad } from "./helpers_portrait";

type P = React.ComponentProps<typeof Character>;
const GUY: Partial<P> = { skin: "light", hair: "#4a2a10", hairStyle: "short", shirt: "#8a8fb8", pants: "#2a2a40", longSleeve: true };
const GUY_FIT: Partial<P> = { ...GUY, shirt: C.orange, longSleeve: false, pants: "#241060" };
const NEW: Partial<P> = { skin: "dark", hair: "#120638", hairStyle: "afro", shirt: "#8a8fb8", pants: "#2a2a40", longSleeve: true };
const OTHERS: Partial<P>[] = [
  { skin: "tan", hair: "#2a1450", hairStyle: "spiky", shirt: C.magenta, pants: "#241060", longSleeve: false },
  { skin: "light", hair: "#c08a3a", hairStyle: "long", shirt: C.teal, pants: "#241060", longSleeve: false },
  { skin: "brown", hair: "#140a2a", hairStyle: "bun", shirt: C.yellow, pants: "#241060", longSleeve: false },
];

/* Kopfhörer auf einem Kopf (Character-Koordinaten: Kopf bei y≈-540*s) */
const Headphones: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y - 540 * s}) scale(${s * 1.22})`}>
    <path d="M-86 0 Q-90 -110 0 -112 Q90 -110 86 0" stroke="#1a1a2a" strokeWidth={14} fill="none" />
    <rect x={-104} y={-24} width={36} height={64} rx={14} fill="#1a1a2a" />
    <rect x={68} y={-24} width={36} height={64} rx={14} fill="#1a1a2a" />
  </g>
);

/* Gym-Kulisse */
const GymBG: React.FC<{ f: number; bright?: boolean }> = ({ bright = true }) => (
  <g>
    <rect width={1080} height={1920} fill={bright ? "#5b2bc4" : "#3a1a80"} />
    {/* Spiegelwand */}
    <rect x={40} y={180} width={1000} height={620} rx={10} fill="#8fd8ff" opacity={0.35} />
    {[260, 540, 820].map((x) => (
      <rect key={x} x={x - 6} y={180} width={12} height={620} fill="#4b2596" />
    ))}
    <rect x={0} y={150} width={1080} height={40} fill="#2a1460" />
    {/* Hantelablage */}
    <rect x={60} y={1080} width={960} height={30} rx={10} fill="#2a1460" />
    {Array.from({ length: 8 }).map((_, i) => (
      <g key={i} transform={`translate(${120 + i * 120} 1060)`}>
        <rect x={-36} y={-10} width={72} height={18} rx={6} fill="#9aa0b8" />
        <rect x={-44} y={-26} width={18} height={48} rx={6} fill="#1a1a2a" />
        <rect x={26} y={-26} width={18} height={48} rx={6} fill="#1a1a2a" />
      </g>
    ))}
    <rect y={1680} width={1080} height={240} fill="#2a1460" />
    <rect y={1680} width={1080} height={16} fill="#6a3ac8" />
  </g>
);

const Machine: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-20} y={-700} width={40} height={700} fill="#1a1a2a" />
    <rect x={-220} y={-700} width={440} height={36} rx={14} fill="#1a1a2a" />
    <rect x={-200} y={-664} width={12} height={300} fill="#9aa0b8" />
    <rect x={188} y={-664} width={12} height={300} fill="#9aa0b8" />
    <rect x={-160} y={-320} width={320} height={60} rx={20} fill={C.magenta} />
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={40} y={-260 + i * 30} width={90} height={24} rx={4} fill="#6a6a8a" />
    ))}
  </g>
);

const Door: React.FC<{ open: number; x?: number; glow?: number }> = ({ open, x = 540, glow = 0.4 }) => (
  <g>
    <Glow x={x} y={1100} r={420} color={C.yellow} o={glow * open} big />
    <rect x={x - 260} y={600} width={520} height={1080} rx={10} fill="#1a1a2a" />
    <rect x={x - 240} y={620} width={480} height={1060} fill={open > 0 ? "#ffe9a8" : "#2a2a40"} />
    <g transform={`translate(${x - 240} 620) scale(${1 - open * 0.75} 1)`}>
      <rect width={480} height={1060} fill="#3a3a5a" />
      <rect x={30} y={40} width={420} height={500} rx={8} fill="#8fd8ff" opacity={0.4} />
      <rect x={400} y={560} width={30} height={110} rx={10} fill="#9aa0b8" />
    </g>
    <rect x={x - 200} y={470} width={400} height={110} rx={16} fill={C.magenta} />
    <text x={x} y={555} textAnchor="middle" fontFamily="Bebas Neue" fontSize={96} fill={C.white}>
      GYM
    </text>
  </g>
);

const Street: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <Grad id={id} a="#ff9f6b" b="#ffd9a0" />
    <Skyline y={1000} h={500} color="#9a6ac8" win={C.cream} seed={id} litChance={0.15} />
    <rect y={1680} width={1080} height={240} fill="#5a4a7a" />
    <rect y={1680} width={1080} height={20} fill="#8a7aa8" />
  </g>
);

/* 1 – "Ein Typ ist drei Monate lang jeden Tag am Gym vorbeigelaufen." */
export const W01: React.FC<SceneProps> = ({ f, dur }) => {
  const day = Math.max(1, Math.round(lerp(f, [0, dur * 0.9], [1, 90])));
  const x = 1200 - ((f * 14) % 1500);
  return (
    <Stage f={f} dur={dur} zoom={0.04} bg="#ff9f6b" portrait>
      <Street id="w1" />
      <Door open={0} />
      <Character x={x} y={1740} s={1.0} f={f} pose="walk" phase={f / 3} flip look={0.6} expr="worried" {...GUY} />
      <g transform="translate(540 200)">
        <rect x={-230} y={-90} width={460} height={170} rx={30} fill={C.ink} opacity={0.85} />
        <text x={0} y={45} textAnchor="middle" fontFamily="Bebas Neue" fontSize={130} fill={C.yellow}>
          TAG {day}
        </text>
      </g>
    </Stage>
  );
};

/* 2 – "Er wollte rein. Wirklich." */
export const W02: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.1} bg="#ff9f6b" portrait>
    <Street id="w2" />
    <Door open={0} />
    <Character x={540} y={2000} s={1.6} f={f} back {...GUY} shadow={false} />
  </Stage>
);

/* 3 – "Aber er dachte, alle würden ihn anschauen. Der Dünne, der nicht mal weiß, wie die Geräte funktionieren." */
export const W03: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.05} bg="#2a1460" portrait>
    <GymBG f={f} bright={false} />
    {OTHERS.map((p, i) => (
      <Character key={i} x={180 + i * 360} y={1060} s={0.65} f={f + i * 5} expr="shocked" look={i === 0 ? 1 : i === 2 ? -1 : 0} lookY={0.6} {...p} />
    ))}
    {Array.from({ length: 10 }).map((_, i) => (
      <g key={i} transform={`translate(${100 + (i % 5) * 220} ${260 + Math.floor(i / 5) * 160})`} opacity={lerp(f, [i * 2, i * 2 + 6], [0, 0.9])}>
        <ellipse cx={-24} cy={0} rx={18} ry={22} fill={C.white} />
        <ellipse cx={24} cy={0} rx={18} ry={22} fill={C.white} />
        <circle cx={-24} cy={8} r={9} fill={C.ink} />
        <circle cx={24} cy={8} r={9} fill={C.ink} />
      </g>
    ))}
    <Machine x={720} y={1680} s={0.9} />
    <Character x={420} y={1740} s={1.15} f={f} pose="shake" expr="worried" look={1} {...GUY} />
    {["?", "?"].map((t, i) => (
      <text key={i} x={560 + i * 120} y={1100 - i * 60} fontFamily="Bebas Neue" fontSize={150} fill={C.yellow}>
        {t}
      </text>
    ))}
    <rect width={1080} height={1920} fill="#1a0844" opacity={0.25} />
  </Stage>
);

/* 4 – "Irgendwann ist er doch reingegangen." */
export const W04: React.FC<SceneProps> = ({ f, dur }) => {
  const open = ease(lerp(f, [2, dur * 0.6], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.12} bg="#ff9f6b" portrait>
      <Street id="w4" />
      <Door open={open} glow={0.6} />
      <LightRays x={540} y={700} w={300} len={1200} angle={0} color={C.yellow} o={0.25 * open} />
      <Character x={540} y={2000 - open * 160} s={1.6 - open * 0.3} f={f} back pose="walk" phase={f / 4} {...GUY} shadow={false} />
    </Stage>
  );
};

/* 5 – "Mit Kopfhörern auf und dem Blick auf den Boden." */
export const W05: React.FC<SceneProps> = ({ f, dur }) => {
  const x = lerp(f, [0, dur], [200, 760]);
  return (
    <Stage f={f} dur={dur} zoom={0.08} bg="#5b2bc4" portrait>
      <GymBG f={f} />
      <Character x={x} y={1760} s={1.3} f={f} pose="walk" phase={f / 4} expr="tired" lookY={1} look={0.3} {...GUY} />
      <Headphones x={x} y={1760} s={1.3} />
      {[0, 1, 2].map((i) => (
        <text key={i} x={x + 140 + i * 50} y={900 - ((f * 3 + i * 20) % 80)} fontFamily="Bebas Neue" fontSize={70} fill={C.cream} opacity={0.8}>
          ♪
        </text>
      ))}
    </Stage>
  );
};

/* 6 – "Und weißt du, was passiert ist? Gar nichts." */
export const W06: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.1} bg="#2a1460" portrait>
    <rect width={1080} height={1920} fill="#1a0a40" />
    <Glow x={540} y={900} r={600} color={C.violet} o={0.4} big />
    <Character x={540} y={2050} s={1.9} f={f} expr="shocked" look={-0.5} {...GUY} />
    <Headphones x={540} y={2050} s={1.9} />
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${540 + s * 360} 500)`} opacity={0.6 + 0.4 * Math.sin(f / 5)}>
        <circle r={60} fill="none" stroke={C.cream} strokeWidth={8} />
        <circle r={20} fill={C.cream} />
      </g>
    ))}
  </Stage>
);

/* 7 – "Keiner hat geguckt. Keiner hat gelacht. Die waren alle mit sich selbst beschäftigt." */
export const W07: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.05} bg="#5b2bc4" portrait>
    <GymBG f={f} />
    {/* Spiegel-Selfie */}
    <Character x={220} y={1060} s={0.7} f={f} pose="hold" armR={{ s: 120, e: -40 }} expr="happy" look={-0.6} {...OTHERS[1]}>
      <rect x={-24} y={-60} width={48} height={90} rx={8} fill="#0c0c18" />
    </Character>
    {/* Hantel hoch */}
    <Character x={540} y={1060} s={0.7} f={f + 5} pose="armsUp" armL={{ s: 170 - Math.abs(Math.sin(f / 4)) * 40, e: 0 }} armR={{ s: 170 - Math.abs(Math.sin(f / 4)) * 40, e: 0 }} expr="determined" {...OTHERS[0]} />
    {/* Laufband / läuft */}
    <Character x={860} y={1060} s={0.7} f={f + 9} pose="run" phase={f / 2.6} expr="determined" look={-1} {...OTHERS[2]} />
    <rect x={720} y={1066} width={280} height={30} rx={10} fill="#1a1a2a" />
    {/* Er mittendrin, ganz entspannt */}
    <Character x={540} y={1760} s={1.2} f={f} expr="happy" look={0.4} {...GUY} />
    <Headphones x={540} y={1760} s={1.2} />
  </Stage>
);

/* 8 – "Heute trainiert er da seit zwei Jahren." */
export const W08: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.08} bg="#5b2bc4" portrait>
    <GymBG f={f} />
    <g transform="translate(540 330)">
      <rect x={-280} y={-100} width={560} height={190} rx={34} fill={C.ink} opacity={0.85} />
      <text x={0} y={50} textAnchor="middle" fontFamily="Bebas Neue" fontSize={140} fill={C.teal}>
        2 JAHRE
      </text>
    </g>
    <Glow x={540} y={1300} r={420} color={C.teal} o={0.35} big />
    <Character x={540} y={1760} s={1.4} f={f} pose="armsUp" armL={{ s: 170 - Math.abs(Math.sin(f / 4)) * 50, e: 0 }} armR={{ s: 170 - Math.abs(Math.sin(f / 4)) * 50, e: 0 }} expr="determined" {...GUY_FIT} />
  </Stage>
);

/* 9 – "Und letzte Woche stand ein Neuer vor einer Maschine und wusste nicht, wie sie geht." */
export const W09: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.06} bg="#5b2bc4" portrait>
    <GymBG f={f} />
    <Machine x={720} y={1680} s={1.0} />
    <Character x={380} y={1760} s={1.2} f={f} pose="shake" expr="worried" look={1} lookY={-0.4} {...NEW} />
    <text x={560} y={1000} fontFamily="Bebas Neue" fontSize={180} fill={C.yellow}>
      ?
    </text>
  </Stage>
);

/* 10 – "Er ist hingegangen und hat es ihm gezeigt." */
export const W10: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.06} bg="#5b2bc4" portrait>
    <GymBG f={f} />
    <Machine x={800} y={1680} s={1.0} />
    <Character x={300} y={1760} s={1.1} f={f} expr="happy" look={1} {...NEW} />
    <Character x={600} y={1760} s={1.2} f={f + 4} pose="point" expr="happy" look={-0.4} {...GUY_FIT} />
    <Particles f={f} n={16} color={C.yellow} seed="w10" />
  </Stage>
);

/* 11 – "Die Leute, vor denen du Angst hast, denken viel weniger an dich, als du glaubst." */
export const W11: React.FC<SceneProps> = ({ f, dur }) => {
  const pos: [number, number][] = [
    [270, 760],
    [810, 760],
    [270, 1760],
    [810, 1760],
  ];
  const ppl = [OTHERS[0], OTHERS[1], OTHERS[2], NEW];
  const thoughts = ["ICH", "MEIN SPIEGELBILD", "MEIN TRAINING", "ICH"];
  return (
    <Stage f={f} dur={dur} zoom={0.04} bg={C.violet} portrait>
      <Grad id="w11" a={C.violet} b={C.magenta} />
      {pos.map(([x, y], i) => (
        <g key={i}>
          <Character x={x} y={y} s={0.62} f={f + i * 5} expr="neutral" lookY={-0.6} {...ppl[i]} />
          <g transform={`translate(${x} ${y - 560 + Math.sin(f / 8 + i) * 8})`} opacity={lerp(f, [i * 4, i * 4 + 6], [0, 1])}>
            <ellipse rx={200} ry={70} fill={C.white} />
            <circle cx={-30} cy={90} r={14} fill={C.white} />
            <text x={0} y={18} textAnchor="middle" fontFamily="Bebas Neue" fontSize={i % 3 === 0 ? 60 : 44} fill={C.ink}>
              {thoughts[i]}
            </text>
          </g>
        </g>
      ))}
    </Stage>
  );
};

/* 12 – "Fang einfach an." */
export const W12: React.FC<SceneProps> = ({ f, dur }) => {
  const fade = lerp(f, [dur - 10, dur], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.14} bg="#ff9f6b" portrait>
      <Street id="w12" />
      <Door open={1} glow={0.8} />
      <LightRays x={540} y={700} w={320} len={1300} angle={0} color={C.yellow} o={0.3} />
      <Particles f={f} n={30} color={C.yellow} seed="w12" />
      <rect width={1080} height={1920} fill="#000" opacity={fade} />
    </Stage>
  );
};

export const SCENES = [W01, W02, W03, W04, W05, W06, W07, W08, W09, W10, W11, W12];
