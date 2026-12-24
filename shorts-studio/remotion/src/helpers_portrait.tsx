/* Lock in. Teil 4 – nativ im Hochformat gezeichnet (Raster 1080x1920). */
import React from "react";
import { random } from "remotion";
import { Bokeh, C, Character, Glow, Head, LightRays, Particles, SceneProps, Stage, Stars, ease, lerp } from "./kit";

type P = React.ComponentProps<typeof Character>;
const ME: Partial<P> = { skin: "tan", hair: "#2a1450", hairStyle: "short", shirt: C.teal, pants: "#14385a", longSleeve: false };
const CROWD: Partial<P>[] = [
  { skin: "light", hair: "#ff6f3d", hairStyle: "bun", shirt: C.yellow },
  { skin: "dark", hair: "#120638", hairStyle: "afro", shirt: C.magenta },
  { skin: "brown", hair: "#140a2a", hairStyle: "curly", shirt: C.orange },
  { skin: "light", hair: "#c08a3a", hairStyle: "long", shirt: C.blue },
  { skin: "tan", hair: "#2a1450", hairStyle: "spiky", shirt: C.pink },
];

export const Grad: React.FC<{ id: string; a: string; b: string }> = ({ id, a, b }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={a} />
        <stop offset="1" stopColor={b} />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill={`url(#${id})`} />
  </>
);

export const Rays: React.FC<{ f: number; x: number; y: number; color: string; o?: number }> = ({ f, x, y, color, o = 0.4 }) => (
  <g transform={`translate(${x} ${y}) rotate(${f * 0.5})`}>
    {Array.from({ length: 16 }).map((_, i) => (
      <path key={i} d="M0 0 L1800 -140 L1800 140 Z" fill={color} opacity={o} transform={`rotate(${i * 22.5})`} />
    ))}
  </g>
);

const Eyes: React.FC<SceneProps & { determined?: boolean }> = ({ f, dur, determined }) => {
  const open = ease(lerp(f, [3, 16], [0, 1]));
  const fade = determined ? lerp(f, [dur - 10, dur], [0, 1]) : 0;
  return (
    <Stage f={f} dur={dur} zoom={determined ? 0.18 : 0.1} bg={C.night} portrait>
      <rect width={1080} height={1920} fill={C.night} />
      <Glow x={540} y={900} r={700} color={C.purple} o={0.8} big />
      <Particles f={f} n={50} />
      <path d="M40 1920 Q100 1460 540 1420 Q980 1460 1040 1920 Z" fill="#1a3a5a" />
      <g transform="translate(540 900) scale(5.4)">
        <Head skin="tan" hair="#2a1450" hairStyle="short" expr={determined ? "determined" : open > 0.5 ? "neutral" : "sleep"} f={f} />
      </g>
      <rect width={1080} height={1920} fill="#0a0326" opacity={0.5} />
      <g opacity={open}>
        <Glow x={394} y={846} r={80} color={C.teal} o={0.6} />
        <Glow x={686} y={846} r={80} color={C.teal} o={0.6} />
      </g>
      <rect width={1080} height={1920} fill="#000" opacity={fade} />
    </Stage>
  );
};

/* 1 – "Lock in. Ja, du." */
export const Q01: React.FC<SceneProps> = (p) => <Eyes {...p} />;

/* 2 – "Du, der nicht anfängt, weil er Angst hat, was die anderen denken."  Viele Augen starren */
export const Q02: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.06} bg="#140a44" portrait>
    <rect width={1080} height={1920} fill="#140a44" />
    {Array.from({ length: 18 }).map((_, i) => {
      const x = 120 + (i % 5) * 210 + (Math.floor(i / 5) % 2) * 100;
      const y = 180 + Math.floor(i / 5) * 190;
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={80} fill="#24104e" />
          <ellipse cx={-26} cy={0} rx={16} ry={20} fill="#fff" />
          <ellipse cx={26} cy={0} rx={16} ry={20} fill="#fff" />
          <circle cx={-26 + (540 - x) / 60} cy={8} r={8} fill={C.ink} />
          <circle cx={26 + (540 - x) / 60} cy={8} r={8} fill={C.ink} />
        </g>
      );
    })}
    <rect y={1600} width={1080} height={320} fill="#24104e" />
    <Glow x={540} y={1300} r={300} color={C.yellow} o={0.3} big />
    <rect x={400} y={1060} width={280} height={540} rx={10} fill="#3a1a80" />
    <rect x={416} y={1076} width={248} height={524} fill="#ffe9a8" opacity={0.25} />
    <Character x={540} y={1880} s={1.05} f={f} back pose="shake" {...ME} shadow={false} />
  </Stage>
);

/* 3 – "Weißt du was? Die denken gar nicht an dich."  Alle schauen aufs eigene Handy */
export const Q03: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.06} bg="#140a44" portrait>
    <rect width={1080} height={1920} fill="#1a0c52" />
    {Array.from({ length: 18 }).map((_, i) => {
      const x = 120 + (i % 5) * 210 + (Math.floor(i / 5) % 2) * 100;
      const y = 180 + Math.floor(i / 5) * 190;
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <Glow x={0} y={30} r={70} color="#6fb6ff" o={0.35} />
          <circle r={80} fill="#24104e" />
          <path d="M-42 6 q16 10 32 0 M10 6 q16 10 32 0" stroke="#fff" strokeWidth={6} fill="none" />
          <rect x={-26} y={60} width={52} height={80} rx={10} fill="#0c0c18" />
          <rect x={-20} y={66} width={40} height={68} rx={6} fill="#8fc3ff" />
        </g>
      );
    })}
    <rect y={1600} width={1080} height={320} fill="#24104e" />
    <Character x={540} y={1880} s={1.05} f={f} expr="shocked" look={-0.5} {...ME} />
  </Stage>
);

/* 4 – "Die sind viel zu sehr mit sich selbst beschäftigt."  Jeder denkt nur an sich */
export const Q04: React.FC<SceneProps> = ({ f, dur }) => {
  const bubbles = ["SPIEGEL", "ESSEN", "TERMIN", "HANDY", "ICH"];
  const pos = [
    [270, 760],
    [810, 760],
    [540, 1300],
    [220, 1850],
    [860, 1850],
  ];
  return (
    <Stage f={f} dur={dur} zoom={0.05} bg={C.violet} portrait>
      <Grad id="q4" a={C.violet} b={C.magenta} />
      {pos.map(([x, y], i) => (
        <g key={i}>
          <Character x={x} y={y} s={0.62} f={f + i * 5} expr="neutral" lookY={-0.6} {...CROWD[i]} longSleeve={false} pants="#241060" />
          <g transform={`translate(${x} ${y - 560 + Math.sin(f / 8 + i) * 8})`}>
            <ellipse rx={150} ry={70} fill={C.white} />
            <circle cx={-30} cy={90} r={14} fill={C.white} />
            <text x={0} y={18} textAnchor="middle" fontFamily="Bebas Neue" fontSize={54} fill={C.ink}>
              {bubbles[i]}
            </text>
          </g>
        </g>
      ))}
    </Stage>
  );
};

/* 5 – "Ich sag dir was, das keiner hören will."  Megafon */
export const Q05: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.08} bg="#4a1270" portrait>
    <rect width={1080} height={1920} fill="#4a1270" />
    <Rays f={f} x={540} y={700} color="#5a1680" o={0.9} />
    <Glow x={540} y={700} r={500} color={C.magenta} o={0.35} big />
    {[0, 1, 2, 3].map((i) => {
      const t = ((f + i * 8) % 32) / 32;
      return <path key={i} d={`M${300 - t * 120} ${560 - t * 260} Q540 ${440 - t * 330} ${780 + t * 120} ${560 - t * 260}`} stroke={C.pink} strokeWidth={22} fill="none" strokeLinecap="round" opacity={1 - t} />;
    })}
    <g transform={`translate(540 ${880 + Math.sin(f / 4) * 6})`}>
      <path d="M-70 120 L-220 -240 L220 -240 L70 120 Z" fill={C.magenta} />
      <path d="M0 120 L70 120 L220 -240 L60 -240 Z" fill="#000" opacity={0.15} />
      <rect x={-230} y={-270} width={460} height={60} rx={30} fill={C.pink} />
      <rect x={-70} y={110} width={140} height={90} rx={30} fill="#9c1f69" />
    </g>
    {[
      [180, 300, -20],
      [880, 360, 25],
      [150, 1100, 10],
      [900, 1060, -30],
    ].map(([x, y, r], i) => (
      <path key={i} d="M0 0 l40 -50 l20 40 l40 -60" stroke={C.white} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${r})`} />
    ))}
    <Character x={540} y={1980} s={1.3} f={f} expr="talk" lookY={-1} skin="light" hair="#ff6f3d" hairStyle="bun" shirt={C.yellow} armL={{ s: 150, e: 20 }} armR={{ s: 150, e: 20 }} />
  </Stage>
);

/* 6 – "Die Leute, die heute über dich lachen, fragen dich in einem Jahr, wie du das geschafft hast." */
export const Q06: React.FC<SceneProps> = ({ f, dur }) => {
  const later = f > dur * 0.45;
  return (
    <Stage f={f} dur={dur} zoom={0.03} bg={C.orange} portrait>
      <rect width={1080} height={960} fill={C.orange} />
      <rect y={960} width={1080} height={960} fill={later ? C.teal : "#2a7a70"} />
      <rect y={950} width={1080} height={20} fill={C.white} />
      <text x={60} y={110} fontFamily="Bebas Neue" fontSize={90} fill={C.ink}>
        HEUTE
      </text>
      <text x={60} y={1070} fontFamily="Bebas Neue" fontSize={90} fill={C.ink} opacity={later ? 1 : 0.35}>
        IN 1 JAHR
      </text>
      {[0, 1, 2].map((i) => (
        <Character key={"a" + i} x={230 + i * 300} y={900} s={0.55} f={f + i * 4} pose="point" flip={i > 0} expr="happy" {...CROWD[i]} longSleeve={false} pants="#241060" />
      ))}
      {["HA", "HA", "HA"].map((t, i) => (
        <text key={i} x={180 + i * 300} y={300 - ((f * 3 + i * 20) % 60)} fontFamily="Bebas Neue" fontSize={80} fill={C.white}>
          {t}
        </text>
      ))}
      <g opacity={later ? 1 : 0.25}>
        {[0, 1, 2].map((i) => (
          <Character key={"b" + i} x={230 + i * 300} y={1860} s={0.55} f={f + i * 4} expr="shocked" look={i === 0 ? 1 : -1} {...CROWD[i]} longSleeve={false} pants="#241060" />
        ))}
        {later &&
          [0, 1, 2].map((i) => (
            <text key={i} x={200 + i * 300} y={1300} fontFamily="Bebas Neue" fontSize={110} fill={C.white}>
              ?
            </text>
          ))}
      </g>
    </Stage>
  );
};

/* 7 – "Die Leute, die du bewunderst, wurden auch ausgelacht. Haben sich auch blamiert. Hatten auch Angst." */
export const Q07: React.FC<SceneProps> = ({ f, dur }) => {
  const stumble = f > dur * 0.4 && f < dur * 0.4 + 14 ? Math.sin(((f - dur * 0.4) / 14) * Math.PI) : 0;
  return (
    <Stage f={f} dur={dur} zoom={0.06} bg="#1a0844" portrait>
      <rect width={1080} height={1920} fill="#1a0844" />
      <LightRays x={540} y={-50} w={260} len={1400} angle={0} color={C.cream} o={0.25} />
      <rect y={1100} width={1080} height={60} fill="#6a3ac8" />
      <rect y={1160} width={1080} height={760} fill="#2a0f66" />
      <ellipse cx={540} cy={1110} rx={300} ry={40} fill={C.cream} opacity={0.25} />
      <Character x={540} y={1110} s={0.95} f={f} pose="shake" rot={stumble * 20} expr={stumble > 0.2 ? "shocked" : "worried"} skin="light" hair="#c08a3a" hairStyle="long" shirt={C.blue} longSleeve={false} pants="#241060" />
      {Array.from({ length: 12 }).map((_, i) => (
        <circle key={i} cx={60 + i * 90 + (i % 2) * 30} cy={1600 + (i % 3) * 70} r={70} fill="#120638" />
      ))}
      {["BUH!", "HAHA", "BUH!"].map((t, i) => (
        <g key={i} transform={`translate(${200 + i * 340} ${1420 - ((f * 2 + i * 15) % 40)})`}>
          <ellipse rx={110} ry={60} fill={C.white} />
          <text x={0} y={20} textAnchor="middle" fontFamily="Bebas Neue" fontSize={64} fill="#d0303a">
            {t}
          </text>
        </g>
      ))}
      {[0, 1].map((i) => (
        <path key={i} d="M0 0 q-8 14 0 18 q8 -4 0 -18 Z" fill="#9fe8ff" transform={`translate(${470 + i * 140} ${420 + ((f * 3 + i * 20) % 40)}) scale(2.4)`} />
      ))}
    </Stage>
  );
};

/* 8 – "Der Unterschied?"  Oben/unten zwei gleiche Figuren */
export const Q08: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.02} bg="#2a0f66" portrait>
    <rect width={1080} height={960} fill="#3a3550" />
    <rect y={960} width={1080} height={960} fill={C.violet} />
    <rect y={952} width={1080} height={16} fill={C.teal} />
    <Character x={540} y={900} s={0.65} f={f} expr="worried" {...ME} shirt="#6a5a8a" />
    <Character x={540} y={1860} s={0.65} f={f} expr="determined" {...ME} />
    <text x={900} y={600} textAnchor="middle" fontFamily="Bebas Neue" fontSize={240} fill={C.yellow}>
      ?
    </text>
  </Stage>
);

/* 9 – "Sie haben es trotzdem gemacht."  Rein ins Rampenlicht */
export const Q09: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.1} bg={C.yellow} portrait>
    <Grad id="q9" a="#ff9f6b" b={C.magenta} />
    <Rays f={f} x={540} y={700} color={C.yellow} o={0.35} />
    <Glow x={540} y={900} r={520} color={C.cream} o={0.55} big />
    <rect y={1500} width={1080} height={420} fill="#6a3ac8" />
    <Character x={540} y={1560} s={1.3} f={f} pose="armsUp" expr="happy" skin="light" hair="#c08a3a" hairStyle="long" shirt={C.blue} longSleeve={false} pants="#241060" />
    <Particles f={f} n={30} color={C.cream} seed="q9" />
  </Stage>
);

/* 10 – "Peinlich sein. Weitermachen. Besser werden."  Drei schnelle Bilder */
export const Q10: React.FC<SceneProps> = ({ f, dur }) => {
  const third = dur / 3;
  const p = Math.min(Math.floor(f / third), 2);
  const lf = f - p * third;
  const bg = [C.pink, C.orange, C.teal][p];
  return (
    <Stage f={f} dur={dur} zoom={0.1} bg={bg} portrait>
      <rect width={1080} height={1920} fill={bg} />
      <Glow x={540} y={900} r={520} color={C.cream} o={0.3} big />
      {p === 0 && (
        <g>
          <g transform="translate(540 820) scale(5)">
            <Head skin="tan" hair="#2a1450" hairStyle="short" expr="shocked" f={f} />
          </g>
          <ellipse cx={380} cy={940} rx={90} ry={50} fill="#ff3b5c" opacity={0.55} />
          <ellipse cx={700} cy={940} rx={90} ry={50} fill="#ff3b5c" opacity={0.55} />
          <path d="M40 1920 Q100 1460 540 1420 Q980 1460 1040 1920 Z" fill={C.teal} />
        </g>
      )}
      {p === 1 && (
        <g>
          <rect y={1500} width={1080} height={420} fill="#c85a2a" />
          <Character x={540} y={1560} s={1.2} f={f} rot={lerp(lf, [0, third * 0.7], [-70, 0])} pose="reach" armR={{ s: 60, e: -10 }} expr="determined" {...ME} />
        </g>
      )}
      {p === 2 && (
        <g>
          <rect y={1500} width={1080} height={420} fill="#1fae98" />
          <Character x={540} y={1560} s={1.25} f={f} pose="hips" expr="happy" {...ME} />
        </g>
      )}
    </Stage>
  );
};

/* 11 – "Also poste das Video. Geh ins Gym. Sprich sie an."  Drei schnelle Bilder */
export const Q11: React.FC<SceneProps> = ({ f, dur }) => {
  // Wechsel passend zu "Also poste das Video. | Geh ins Gym. | Sprich sie an."
  const cuts = [0, dur * 0.44, dur * 0.7];
  const p = f >= cuts[2] ? 2 : f >= cuts[1] ? 1 : 0;
  const lf = f - cuts[p];
  const bg = [C.magenta, C.orange, C.violet][p];
  return (
    <Stage f={f} dur={dur} zoom={0.08} bg={bg} portrait>
      <rect width={1080} height={1920} fill={bg} />
      <Glow x={540} y={900} r={520} color={C.cream} o={0.3} big />
      {p === 0 && (
        <g transform="translate(540 960)">
          <rect x={-330} y={-640} width={660} height={1280} rx={80} fill="#0c0c18" />
          <rect x={-300} y={-610} width={600} height={1220} rx={60} fill="#f6f1ff" />
          <rect x={-260} y={-560} width={520} height={520} rx={30} fill={C.violet} />
          <g transform={`scale(${lf > 8 ? 0.94 : 1})`}>
            <rect x={-220} y={280} width={440} height={140} rx={70} fill="#e8203a" />
            <text x={0} y={378} textAnchor="middle" fontFamily="Bebas Neue" fontSize={90} fill={C.white}>
              POSTEN
            </text>
          </g>
          <g transform={`translate(80 ${470 - Math.min(lf, 8) * 8})`}>
            <ellipse rx={70} ry={92} fill="#e8a272" />
            <rect x={-70} y={0} width={140} height={400} rx={60} fill="#e8a272" />
          </g>
        </g>
      )}
      {p === 1 && (
        <g>
          <rect y={1500} width={1080} height={420} fill="#8a3a1a" />
          <Character x={540} y={1560} s={1.25} f={f} pose="armsUp" armL={{ s: 170, e: 0 }} armR={{ s: 170, e: 0 }} expr="determined" {...ME} />
          <g transform={`translate(540 ${360 + Math.abs(Math.sin(lf / 4)) * 40})`}>
            <rect x={-330} y={-18} width={660} height={36} rx={18} fill="#9aa0b8" />
            {[-1, 1].map((s) => (
              <rect key={s} x={s * 280 - 40} y={-120} width={80} height={240} rx={20} fill={C.ink} />
            ))}
          </g>
        </g>
      )}
      {p === 2 && (
        <g>
          <rect y={1500} width={1080} height={420} fill="#3a1470" />
          <Character x={330} y={1560} s={0.95} f={f} pose="stand" armR={{ s: 160 + Math.sin(lf / 3) * 12, e: 10 }} expr="happy" look={1} {...ME} />
          <Character x={790} y={1560} s={0.9} f={f + 4} expr="happy" look={-1} {...CROWD[3]} longSleeve={false} pants="#241060" />
          <path d="M540 500 c-30 -40 -90 -10 -60 40 l60 50 l60 -50 c30 -50 -30 -80 -60 -40 Z" fill={C.pink} />
        </g>
      )}
    </Stage>
  );
};

/* 12 – "Heute."  Kalenderblatt */
export const Q12: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.12} bg={C.yellow} portrait>
    <Grad id="q12" a={C.yellow} b={C.orange} />
    <Rays f={f} x={540} y={960} color={C.cream} o={0.35} />
    <g transform="translate(540 960) rotate(-4)">
      <rect x={-360} y={-440} width={720} height={880} rx={40} fill={C.white} />
      <rect x={-360} y={-440} width={720} height={220} rx={40} fill="#e8203a" />
      <rect x={-360} y={-260} width={720} height={40} fill="#e8203a" />
      <text x={0} y={-290} textAnchor="middle" fontFamily="Bebas Neue" fontSize={150} fill={C.white}>
        HEUTE
      </text>
      <text x={0} y={260} textAnchor="middle" fontFamily="Bebas Neue" fontSize={380} fill={C.ink} opacity={0.15}>
        !
      </text>
    </g>
  </Stage>
);

/* 13 – "Keiner erinnert sich an deine Fehler. Nur daran, ob du aufgegeben hast."  Weg nach oben */
export const Q13: React.FC<SceneProps> = ({ f, dur }) => {
  const t = lerp(f, [0, dur], [0, 1]);
  const cy = 1700 - t * 500;
  return (
    <Stage f={f} dur={dur} zoom={0.04} bg={C.magenta} portrait>
      <Grad id="q13" a="#4a1fa8" b={C.orange} />
      <Stars f={f} n={40} seed="q13" h={700} />
      <Glow x={540} y={260} r={260} color={C.yellow} o={0.7} />
      <circle cx={540} cy={260} r={110} fill={C.yellow} />
      <path d="M380 1920 L500 300 L580 300 L700 1920 Z" fill="#6a3ac8" />
      <path d="M440 1920 L520 300 L560 300 L640 1920 Z" fill="#8a5ae0" />
      {["FEHLER", "PEINLICH", "AUSGELACHT"].map((w, i) => {
        const y = 1700 + i * 80 - t * 200;
        return (
          <g key={i} opacity={1 - t * 0.9} transform={`translate(${i % 2 ? 820 : 230} ${y})`}>
            <ellipse rx={150} ry={60} fill="#6a6a8a" />
            <ellipse cx={-50} cy={-30} rx={80} ry={56} fill="#7a7a9a" />
            <text x={0} y={18} textAnchor="middle" fontFamily="Bebas Neue" fontSize={48} fill={C.cream}>
              {w}
            </text>
          </g>
        );
      })}
      <Character x={540} y={cy} s={0.75 - t * 0.2} f={f} back pose="walk" phase={f / 4} {...ME} shadow={false} />
      <Particles f={f} n={20} color={C.yellow} seed="q13" />
    </Stage>
  );
};

/* 14 – "Lock in." */
export const Q14: React.FC<SceneProps> = (p) => <Eyes {...p} determined />;

void Bokeh;
void random;

export const SCENES = [Q01, Q02, Q03, Q04, Q05, Q06, Q07, Q08, Q09, Q10, Q11, Q12, Q13, Q14];
