/* Das Licht um 23:47 – Horrorgeschichte, nativ im Hochformat (1080x1920). */
import React from "react";
import { random } from "remotion";
import { Character, Glow, Head, LightRays, SceneProps, Stage, Stars, ease, lerp } from "./kit";
import { Grad } from "./helpers_portrait";

type P = React.ComponentProps<typeof Character>;
const RED = "#8f1f2c";
const JONAS: Partial<P> = { skin: "light", hair: "#3a2116", hairStyle: "spiky", shirt: RED, pants: "#22325c", stripe: "#f4efe6" };
const FATHER: Partial<P> = { skin: "light", hair: "#5b5048", hairStyle: "short", shirt: "#6f86a3", pants: "#3a3d46", beard: "#8d8278" };
const MOTHER: Partial<P> = { skin: "light", hair: "#7a3f22", hairStyle: "long", shirt: "#7b3f9e", pants: "#1c1c26" };
const NEIGHBOR: Partial<P> = { skin: "light", hair: "#eeeeea", hairStyle: "short", shirt: "#66713a", pants: "#33363c", beard: "#f3f3ef", beardFull: true, glasses: true };
const LOST: Partial<P> = { skin: "light", hair: "#6b4526", hairStyle: "short", shirt: "#f3e6c8", pants: "#4a3a2a", longSleeve: false };
const LAMP = "#ffb03a";
const BLACK = "#05060d";

/* ---------- Kulissen ---------- */
const Tree: React.FC<{ x: number; y: number; s?: number; flip?: boolean; color?: string; f: number }> = ({ x, y, s = 1, flip, color = "#070b1a", f }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${Math.sin(f / 40 + x) * 0.6})`} stroke={color} fill="none" strokeLinecap="round">
    <path d="M0 0 Q-14 -400 10 -900" strokeWidth={46} />
    <path d="M4 -520 Q90 -700 230 -780 M10 -640 Q-80 -800 -190 -860 M10 -860 Q60 -1040 170 -1130 M8 -860 Q-30 -1020 -90 -1150" strokeWidth={20} />
    <path d="M130 -725 Q160 -840 250 -900 M-100 -800 Q-110 -930 -180 -1000 M90 -1050 Q100 -1150 60 -1230 M170 -752 Q240 -740 310 -760" strokeWidth={9} />
  </g>
);

const Fog: React.FC<{ f: number; y: number; o?: number; color?: string }> = ({ f, y, o = 0.22, color = "#9fb8dc" }) => (
  <g filter="url(#blur60)" opacity={o}>
    {[0, 1, 2, 3].map((i) => (
      <ellipse key={i} cx={((i * 420 + f * (1.2 + i * 0.3)) % 1700) - 300} cy={y + (i % 2) * 70} rx={360} ry={60} fill={color} />
    ))}
  </g>
);

/** Ursprung = Boden vor der Haustür. Wand 760 breit, Giebelspitze bei -1190. Fenster oben bei (0,-770). */
const House: React.FC<{ x: number; y: number; s?: number; lit?: number; sepia?: boolean; children?: React.ReactNode }> = ({ x, y, s = 1, lit = 0, sepia, children }) => {
  const wall = sepia ? "#c79a62" : "#3a4560";
  const line = sepia ? "#a87c48" : "#2b344c";
  const dark = sepia ? "#6e4826" : "#141a2c";
  const id = `hw${Math.round(x)}${Math.round(y)}${Math.round(s * 100)}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={id}>
          <rect x={-95} y={-890} width={190} height={240} />
        </clipPath>
      </defs>
      <path d="M-380 0 L-380 -700 L0 -1150 L380 -700 L380 0 Z" fill={wall} />
      {Array.from({ length: 24 }).map((_, i) => {
        const yy = -40 - i * 44;
        const hw = yy > -700 ? 380 : 380 * (1 + (yy + 700) / 450);
        return <line key={i} x1={-hw} x2={hw} y1={yy} y2={yy} stroke={line} strokeWidth={5} />;
      })}
      <path d="M120 0 L380 0 L380 -700 L120 -1008 Z" fill="#000" opacity={0.16} />
      <path d="M-440 -640 L0 -1165 L440 -640" stroke={dark} strokeWidth={54} fill="none" strokeLinejoin="round" />
      {/* Fenster oben */}
      <Glow x={0} y={-770} r={260} color={LAMP} o={0.55 * lit} big />
      <rect x={-113} y={-908} width={226} height={276} fill={dark} />
      <rect x={-95} y={-890} width={190} height={240} fill={sepia ? "#f0dcae" : "#05070f"} />
      <rect x={-95} y={-890} width={190} height={240} fill={LAMP} opacity={lit} />
      <g clipPath={`url(#${id})`}>{children}</g>
      <path d="M0 -890 V-650 M-95 -770 H95" stroke={dark} strokeWidth={9} />
      <rect x={-130} y={-642} width={260} height={22} fill={dark} />
      {/* Fenster unten */}
      {[-240, 240].map((wx) => (
        <g key={wx} transform={`translate(${wx} -290)`}>
          <rect x={-92} y={-110} width={184} height={230} fill={dark} />
          {sepia ? (
            <g>
              <rect x={-78} y={-96} width={156} height={202} fill="#f0dcae" />
              <path d="M0 -96 V106 M-78 5 H78" stroke={dark} strokeWidth={8} />
            </g>
          ) : (
            <g stroke="#6a5a4c" strokeWidth={34}>
              <path d="M-96 -96 L96 106" />
              <path d="M96 -96 L-96 106" stroke="#7a6857" />
              <path d="M-104 5 H104" stroke="#5e4f43" />
            </g>
          )}
        </g>
      ))}
      {/* Tür */}
      <rect x={-92} y={-400} width={184} height={400} fill={dark} />
      <rect x={-76} y={-384} width={152} height={384} fill={sepia ? "#8a5a30" : "#2c2734"} />
      <path d="M-26 -384 V0 M26 -384 V0" stroke={dark} strokeWidth={5} />
      {!sepia && (
        <g>
          <path d="M-84 -250 Q0 -150 84 -250 M-84 -160 Q0 -230 84 -160" stroke="#a2603a" strokeWidth={13} strokeDasharray="20 7" fill="none" />
          <rect x={-24} y={-206} width={48} height={44} rx={6} fill="#b8703f" />
        </g>
      )}
    </g>
  );
};

const NightBG: React.FC<{ f: number; id: string; ground?: number }> = ({ f, id, ground = 1560 }) => (
  <g>
    <Grad id={id} a="#060b22" b="#2c4a78" />
    <Stars f={f} n={60} h={900} seed={id} />
    <Glow x={860} y={260} r={190} color="#cfe0ff" o={0.45} big />
    <circle cx={860} cy={260} r={92} fill="#e9f0ff" />
    <circle cx={832} cy={238} r={17} fill="#c3d0ea" />
    <circle cx={884} cy={290} r={24} fill="#c3d0ea" />
    <rect y={ground} width={1080} height={1920 - ground} fill="#0f1a2c" />
  </g>
);

const Path: React.FC<{ y: number; color?: string }> = ({ y, color = "#33405a" }) => <path d={`M470 ${y} L610 ${y} L840 1960 L240 1960 Z`} fill={color} />;

const Grass: React.FC<{ y: number; f: number; color?: string }> = ({ y, f, color = "#0a1220" }) => (
  <g stroke={color} strokeWidth={10} strokeLinecap="round">
    {Array.from({ length: 46 }).map((_, i) => {
      const x = i * 24;
      const h = 40 + random("g" + i) * 80;
      return <line key={i} x1={x} y1={y} x2={x + Math.sin(f / 22 + i) * 9 + (random("gl" + i) - 0.5) * 36} y2={y - h} />;
    })}
  </g>
);

const Yard: React.FC<{ f: number; id: string; lit: number; children?: React.ReactNode }> = ({ f, id, lit, children }) => (
  <g>
    <NightBG f={f} id={id} />
    <Tree x={80} y={1620} f={f} s={1.15} />
    <Tree x={1010} y={1620} f={f} s={1.05} flip />
    <Path y={1560} />
    <House x={540} y={1570} s={1.08} lit={lit}>
      {children}
    </House>
    <Fog f={f} y={1560} />
    <Grass y={1930} f={f} />
  </g>
);

/** Zimmer mit großem Fenster, draußen das Haus gegenüber */
const Room: React.FC<{ f: number; id: string; lit: number; who?: React.ReactNode }> = ({ f, id, lit, who }) => (
  <g>
    <rect width={1080} height={1920} fill="#101a3c" />
    <rect y={1600} width={1080} height={320} fill="#0b112a" />
    <rect y={1584} width={1080} height={18} fill="#1d2a58" />
    <defs>
      <clipPath id={id + "c"}>
        <rect x={170} y={150} width={740} height={920} />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id}c)`}>
      <g transform="translate(110 130) scale(0.8)">
        <NightBG f={f} id={id} ground={1130} />
        <Tree x={150} y={1180} f={f} s={0.75} />
        <House x={530} y={1150} s={0.74} lit={lit}>
          {who}
        </House>
        <Fog f={f} y={1130} />
      </g>
    </g>
    <rect x={170} y={150} width={740} height={920} fill="none" stroke="#263568" strokeWidth={34} />
    <path d="M540 150 V1070" stroke="#263568" strokeWidth={20} />
    <rect x={120} y={1080} width={840} height={40} rx={8} fill="#30417c" />
    <path d="M60 90 H1020" stroke="#0a1028" strokeWidth={20} />
    <path d="M60 90 Q110 600 70 1240 L210 1240 Q160 600 220 90 Z M1020 90 Q970 600 1010 1240 L870 1240 Q920 600 860 90 Z" fill="#1c2857" />
  </g>
);

const Tint: React.FC<{ o?: number }> = ({ o = 0.3 }) => <rect width={1080} height={1920} fill="#050d30" opacity={o} />;

/** Schattenmann im Fenster (Hauskoordinaten) */
const WinShade: React.FC<{ x?: number; f: number }> = ({ x = 0, f }) => <Character x={x} y={-440} s={0.62} f={f} silhouette={BLACK} hairStyle="spiky" shadow={false} />;

/** Leuchtende Augen passend zu <Character x y s> */
export const GlowEyes: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 1 }) => (
  <g opacity={o}>
    {[-33, 33].map((d) => (
      <g key={d}>
        <Glow x={x + d * s} y={y - 552 * s} r={22 * s} color="#bfe4ff" o={0.7} />
        <ellipse cx={x + d * s} cy={y - 552 * s} rx={10 * s} ry={6 * s} fill="#f2fbff" />
      </g>
    ))}
  </g>
);

/* ---------- Szenen ---------- */

/* 1 – "Im Haus gegenüber wohnt seit Jahren niemand." */
const L01: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.16} portrait>
    <Yard f={f} id="l1" lit={0} />
  </Stage>
);

/* 2 – "Trotzdem geht dort jeden Abend um 23:47 das Licht an."  Wecker springt um, dann geht das Licht an */
const L02: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = Math.round(dur * 0.68);
  if (f >= cut) {
    const g = f - cut;
    const lit = g < 8 ? 0 : g < 11 ? 0.8 : g < 14 ? 0.15 : 1;
    return (
      <Stage f={g} dur={dur - cut} zoom={0.1} portrait>
        <g transform="translate(540 760) scale(1.7) translate(-540 -760)">
          <Yard f={f} id="l2b" lit={lit} />
        </g>
      </Stage>
    );
  }
  const t = f < cut * 0.82 ? "23:46" : "23:47";
  const pop = t === "23:47" ? lerp(f, [cut * 0.82, cut * 0.82 + 8], [1.1, 1]) : 1;
  return (
    <Stage f={f} dur={cut} zoom={0.14} portrait>
      <Grad id="l2" a="#0a1130" b="#182450" />
      <LightRays x={860} y={-60} w={260} len={1700} angle={24} color="#8fb4ff" o={0.16} />
      <rect y={1450} width={1080} height={470} fill="#3a2430" />
      <rect y={1450} width={1080} height={26} fill="#573646" />
      <Glow x={540} y={1200} r={420} color="#ff2a2a" o={0.32} big />
      <ellipse cx={540} cy={1500} rx={400} ry={30} fill="#ff3030" opacity={0.25} filter="url(#blur20)" />
      <rect x={150} y={1070} width={780} height={400} rx={50} fill="#0b0b14" />
      <rect x={150} y={1070} width={780} height={60} rx={30} fill="#1c1c2c" />
      <rect x={196} y={1130} width={688} height={290} rx={26} fill="#1a0408" />
      <g transform={`translate(540 1290) scale(${pop})`}>
        <text y={86} textAnchor="middle" fontFamily="Bebas Neue" fontSize={290} letterSpacing={10} fill="#ff3838">
          {t}
        </text>
      </g>
    </Stage>
  );
};

/* 3 – "Wir waren gerade erst ins Dorf gezogen." */
const Cottage: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-150} width={240} height={150} fill="#b4452f" />
    <path d="M-145 -145 L0 -270 L145 -145 Z" fill="#5a2a2a" />
    <rect x={-80} y={-110} width={50} height={56} fill="#ffe9b0" />
    <rect x={30} y={-110} width={50} height={56} fill="#ffe9b0" />
    <rect x={-22} y={-86} width={44} height={86} fill="#5a2a2a" />
  </g>
);
const Box: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect y={-h} width={w} height={h} fill="#c98f52" />
    <rect x={w * 0.68} y={-h} width={w * 0.32} height={h} fill="#000" opacity={0.12} />
    <rect x={w * 0.4} y={-h} width={w * 0.2} height={h * 0.45} fill="#ecd0a0" />
  </g>
);
const L03: React.FC<SceneProps> = ({ f, dur }) => {
  const car = lerp(f, [0, dur], [-260, 700]);
  return (
    <Stage f={f} dur={dur} zoom={0.05} portrait>
      <Grad id="l3" a="#f58a4a" b="#ffe2a0" />
      <Glow x={760} y={640} r={240} color="#fff0b0" o={0.8} big />
      <circle cx={760} cy={640} r={110} fill="#fff4c8" />
      <Cottage x={140} y={900} s={0.95} />
      <Cottage x={440} y={890} s={0.7} />
      <Cottage x={940} y={900} s={1.05} />
      <rect y={890} width={1080} height={1030} fill="#d8a63c" />
      <rect y={1010} width={1080} height={130} fill="#a87448" />
      <rect y={1300} width={1080} height={620} fill="#8a9a3e" />
      <g transform={`translate(${car} ${1090 + Math.sin(f * 0.9) * 3})`}>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={-190 - i * 60 - ((f * 5) % 60)} cy={-10 - i * 12} r={34 + i * 12} fill="#e8c48a" opacity={0.5 - i * 0.13} />
        ))}
        <rect x={-90} y={-196} width={170} height={44} rx={8} fill="#7a4528" />
        <path d="M-180 -20 L-180 -80 Q-150 -90 -120 -92 L-80 -150 L80 -150 L125 -90 Q180 -84 184 -50 L184 -20 Z" fill="#5f6a7c" />
        <path d="M-96 -92 L-68 -138 L-6 -138 L-6 -92 Z M10 -138 L72 -138 L104 -92 L10 -92 Z" fill="#cfe8ff" />
        <circle cx={-104} cy={-16} r={34} fill="#1a1a24" />
        <circle cx={110} cy={-16} r={34} fill="#1a1a24" />
      </g>
      <Character x={820} y={1800} s={1.12} f={f} expr="happy" {...FATHER} />
      <Character x={530} y={1800} s={1.0} f={f + 20} expr="happy" {...MOTHER} />
      <Character x={230} y={1810} s={1.0} f={f + 9} expr="worried" look={-0.8} {...JONAS} />
      <Box x={330} y={1880} w={230} h={170} />
      <Box x={650} y={1890} w={170} h={130} />
    </Stage>
  );
};

/* 4 – "Also setzte ich mich ans Fenster und wartete." */
const L04: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.1} portrait>
    <Room f={f} id="l4" lit={0} />
    {/* Stuhl von hinten */}
    <Character x={540} y={2130} s={1.35} f={f} back {...JONAS} shadow={false} />
    <g fill="#4a3040">
      <rect x={350} y={1560} width={34} height={400} rx={10} />
      <rect x={696} y={1560} width={34} height={400} rx={10} />
      <rect x={350} y={1590} width={380} height={56} rx={12} />
      <rect x={350} y={1710} width={380} height={56} rx={12} />
    </g>
    <Tint o={0.28} />
  </Stage>
);

/* 5 – "Das Licht ging an und jemand stand da."  Nah am Fenster */
const L05: React.FC<SceneProps> = ({ f, dur }) => {
  const lit = f < 8 ? 0 : f < 11 ? 0.9 : f < 15 ? 0.1 : 1;
  const who = lerp(f, [dur * 0.45, dur * 0.6], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.14} portrait>
      <rect width={1080} height={1920} fill="#2f3a56" />
      {Array.from({ length: 16 }).map((_, i) => (
        <line key={i} x1={0} x2={1080} y1={i * 125} y2={i * 125} stroke="#232c44" strokeWidth={12} />
      ))}
      <Glow x={540} y={860} r={620} color={LAMP} o={0.5 * lit} big />
      <defs>
        <clipPath id="l5c">
          <rect x={190} y={300} width={700} height={1180} />
        </clipPath>
      </defs>
      <rect x={140} y={250} width={800} height={1280} fill="#141a2c" />
      <rect x={190} y={300} width={700} height={1180} fill="#05070f" />
      <g clipPath="url(#l5c)">
        <rect x={190} y={300} width={700} height={1180} fill={LAMP} opacity={lit} />
        <g opacity={who * lit}>
          <Character x={540} y={1990} s={1.9} f={f} silhouette={BLACK} hairStyle="spiky" shadow={false} />
        </g>
        <path d={`M190 300 L400 300 Q${330 + Math.sin(f / 20) * 14} 900 370 1480 L190 1480 Z`} fill="#8a5a2a" opacity={0.25 + 0.55 * lit} />
      </g>
      <path d="M540 300 V1480 M190 760 H890" stroke="#141a2c" strokeWidth={26} />
      <rect x={90} y={1510} width={900} height={64} rx={8} fill="#1a2236" />
    </Stage>
  );
};

/* 6 – "Ich holte meinen Vater, aber das Fenster war wieder leer." */
const L06: React.FC<SceneProps> = ({ f, dur }) => {
  const arrive = ease(lerp(f, [0, dur * 0.4], [0, 1]));
  const walking = arrive < 1;
  const lit = f < dur * 0.45 ? 1 : 0;
  return (
    <Stage f={f} dur={dur} zoom={0.06} portrait>
      <Room f={f} id="l6" lit={lit} who={f < dur * 0.3 ? <WinShade f={f} /> : undefined} />
      <Character x={300} y={1850} s={1.15} f={f} expr={walking ? "shocked" : "worried"} look={1} lookY={-0.6} armR={{ s: walking ? 60 : 150, e: 5 }} {...JONAS} />
      <Character
        x={1300 - arrive * 500}
        y={1870}
        s={1.32}
        f={f}
        pose={walking ? "walk" : "stand"}
        phase={f / 3}
        expr={walking ? "neutral" : "tired"}
        look={-1}
        lookY={-0.6}
        {...(walking ? {} : { armL: { s: 22, e: 75 }, armR: { s: 22, e: 75 } })}
        {...FATHER}
      />
      <Tint o={0.24} />
    </Stage>
  );
};

/* 7 – "Der alte Nachbar sagte, dort ist früher ein Junge verschwunden." */
const L07: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = Math.round(dur * 0.45);
  if (f < cut)
    return (
      <Stage f={f} dur={cut} zoom={0.07} portrait>
        <Grad id="l7" a="#8f9aa8" b="#d3d3c8" />
        <House x={300} y={1080} s={0.42} />
        <Tree x={90} y={1280} f={f} s={0.9} color="#4b4a50" />
        <Tree x={980} y={1300} f={f} s={1.1} flip color="#4b4a50" />
        <rect y={1180} width={1080} height={740} fill="#a08f58" />
        <Character x={770} y={1880} s={1.28} f={f} expr="talk" look={-1} pose="hold" {...NEIGHBOR}>
          <path d="M0 -330 V330" stroke="#a5703c" strokeWidth={18} strokeLinecap="round" />
        </Character>
        <g fill="#8a6440">
          {Array.from({ length: 7 }).map((_, i) => (
            <path key={i} d={`M${500 + i * 92} 1930 V1660 l33 -40 l33 40 V1900 Z`} />
          ))}
          <rect x={490} y={1710} width={620} height={36} fill="#72512f" />
          <rect x={490} y={1840} width={620} height={36} fill="#72512f" />
        </g>
        <Character x={250} y={1885} s={1.16} f={f + 12} expr="worried" look={1} lookY={-0.3} {...JONAS} />
        {Array.from({ length: 12 }).map((_, i) => (
          <ellipse key={i} cx={(random("lx" + i) * 1200 + f * 3) % 1140} cy={(random("ly" + i) * 1900 + f * 5) % 1920} rx={16} ry={9} fill={i % 2 ? "#b8622a" : "#c98a34"} transform={`rotate(${f * 3 + i * 40} ${(random("lx" + i) * 1200 + f * 3) % 1140} ${(random("ly" + i) * 1900 + f * 5) % 1920})`} />
        ))}
      </Stage>
    );
  const g = f - cut;
  const t = g / (dur - cut);
  const y = 1830 - t * 230;
  const s = 1.0 - t * 0.42;
  return (
    <Stage f={g} dur={dur - cut} zoom={0.1} portrait>
      <Grad id="l7b" a="#8f5f30" b="#f0d090" />
      <rect y={1560} width={1080} height={360} fill="#8a6430" />
      <Tree x={80} y={1620} f={f} s={1.1} color="#6a4522" />
      <Tree x={1010} y={1620} f={f} s={1.0} flip color="#6a4522" />
      <Path y={1560} color="#d0a662" />
      <House x={540} y={1570} s={1.08} sepia />
      <g opacity={lerp(t, [0.62, 0.92], [1, 0])}>
        <Character x={540} y={y} s={s} f={f} back pose="walk" phase={f / 4} {...LOST} />
        <rect x={540 - 58 * s} y={y - 430 * s} width={116 * s} height={170 * s} rx={26 * s} fill="#7a4a26" />
        <rect x={540 - 40 * s} y={y - 340 * s} width={80 * s} height={62 * s} rx={12 * s} fill="#93602f" />
      </g>
      <Fog f={f} y={1560} o={0.35} color="#ffe8b8" />
    </Stage>
  );
};

/* 8 – "Er war so alt wie ich."  Vermisst-Zettel, Jonas davor */
const L08: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.1} portrait>
    <Grad id="l8" a="#5c6675" b="#8b8f92" />
    <rect x={150} y={70} width={780} height={1000} fill="#5b4030" />
    {[0, 1, 2, 3].map((i) => (
      <line key={i} x1={150 + i * 195} x2={150 + i * 195} y1={70} y2={1070} stroke="#47301f" strokeWidth={8} />
    ))}
    <g transform={`translate(540 500) rotate(${-2 + Math.sin(f / 20) * 0.7})`}>
      <rect x={-290} y={-380} width={580} height={780} fill="#000" opacity={0.25} transform="translate(12 16)" />
      <rect x={-290} y={-380} width={580} height={780} fill="#efe2c2" />
      <text y={-240} textAnchor="middle" fontFamily="Bebas Neue" fontSize={150} fill="#8a1c1c" letterSpacing={8}>
        VERMISST
      </text>
      <rect x={-200} y={-205} width={400} height={400} fill="#c8a670" />
      <g transform="translate(0 20) scale(1.75)">
        <Head {...{ skin: "light", hair: "#6b4526", hairStyle: "short" }} expr="neutral" f={1} />
      </g>
      <rect x={-200} y={-205} width={400} height={400} fill="#a8752e" opacity={0.3} />
      <text y={305} textAnchor="middle" fontFamily="Bebas Neue" fontSize={104} fill="#3a2a20">
        16 JAHRE
      </text>
      <circle cy={-355} r={16} fill="#b03030" />
    </g>
    <Character x={540} y={2130} s={1.35} f={f} back {...JONAS} shadow={false} />
    <Tint o={0.12} />
  </Stage>
);

/* 9 – "In der nächsten Nacht stand die Gestalt im Garten." */
const L09: React.FC<SceneProps> = ({ f, dur }) => {
  const e = lerp(f, [dur * 0.55, dur * 0.7], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.2} portrait>
      <Yard f={f} id="l9" lit={1} />
      <Glow x={540} y={1500} r={260} color="#4a6aa8" o={0.35} big />
      <Character x={540} y={1760} s={0.92} f={f} silhouette={BLACK} hairStyle="spiky" />
      <GlowEyes x={540} y={1760} s={0.92} o={e} />
      <Fog f={f + 90} y={1740} o={0.28} />
    </Stage>
  );
};

/* 10 – "Sie trug meinen Pullover und hatte mein Gesicht." */
const L10: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = Math.round(dur * 0.55);
  if (f < cut)
    return (
      <Stage f={f} dur={cut} zoom={0.12} portrait>
        <NightBG f={f} id="l10" ground={1700} />
        <Tree x={70} y={1800} f={f} s={1.2} />
        <Glow x={540} y={1100} r={520} color="#4a6aa8" o={0.4} big />
        <Character x={540} y={1900} s={2.3} f={f} {...JONAS} shadow={false} />
        <Tint o={0.32} />
        <defs>
          <clipPath id="l10c">
            <rect width={1080} height={895} />
          </clipPath>
        </defs>
        <g clipPath="url(#l10c)">
          <Character x={540} y={1900} s={2.3} f={f} silhouette={BLACK} hairStyle="spiky" shadow={false} />
        </g>
        <GlowEyes x={540} y={1900} s={2.3} />
        <Fog f={f} y={1800} />
      </Stage>
    );
  const g = f - cut;
  return (
    <Stage f={g} dur={dur - cut} zoom={0.22} portrait>
      <Grad id="l10b" a="#060b22" b="#1d3157" />
      <Glow x={540} y={900} r={640} color="#4a6aa8" o={0.45} big />
      <path d="M40 1920 Q90 1500 540 1440 Q990 1500 1040 1920 Z" fill={RED} />
      <rect x={440} y={1290} width={200} height={230} fill="#d08a6e" />
      <path d="M330 1500 Q540 1660 750 1500 L790 1580 Q540 1760 290 1580 Z" fill="#701621" />
      <g transform="translate(540 900) scale(5.2)">
        <Head skin="light" hair="#3a2116" hairStyle="spiky" expr="neutral" f={1} iris="#1a0f0a" mouthOpen={0} />
      </g>
      <Tint o={0.28} />
      <g opacity={lerp(g, [6, 16], [0, 1])}>
        {[400, 680].map((x) => (
          <g key={x}>
            <Glow x={x} y={858} r={90} color="#bfe4ff" o={0.75} />
            <circle cx={x} cy={858} r={26} fill="#f2fbff" />
          </g>
        ))}
      </g>
    </Stage>
  );
};

/* Handy in der Hand */
export const Phone: React.FC<{ f: number; buzz?: boolean; sleeve?: string; hand?: [string, string]; children?: React.ReactNode }> = ({ f, buzz, sleeve = RED, hand = ["#ffc9a8", "#f0b494"], children }) => {
  const j = buzz && f % 24 < 14 ? Math.sin(f * 2.6) * 9 : 0;
  return (
    <g transform={`translate(${540 + j} 860) rotate(${j * 0.25})`}>
      <Glow x={0} y={0} r={620} color="#6fb6ff" o={0.4} big />
      <path d="M-390 560 Q-400 820 -210 990 L-190 1300 H250 L260 990 Q400 820 390 460 L300 400 V700 H-330 Z" fill={hand[1]} />
      <path d="M-230 1300 L-210 960 L280 960 L320 1300 Z" fill={sleeve} />
      <rect x={-330} y={-640} width={660} height={1330} rx={80} fill="#07080f" />
      <rect x={-300} y={-610} width={600} height={1270} rx={56} fill="#17305e" />
      <rect x={-90} y={-590} width={180} height={34} rx={17} fill="#07080f" />
      {children}
      {[430, 290, 150, 20].map((y, i) => (
        <rect key={i} x={250} y={y} width={150} height={92} rx={46} fill={hand[0]} />
      ))}
      <path d="M-350 700 Q-385 520 -300 330" stroke={hand[0]} strokeWidth={112} strokeLinecap="round" fill="none" />
    </g>
  );
};

/* 11 – "Dann vibrierte mein Handy." */
const L11: React.FC<SceneProps> = ({ f, dur }) => {
  const j = f % 20 < 12 ? Math.sin(f * 2.6) * 10 : 0;
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Grad id="l11" a="#080e28" b="#141f48" />
      <rect y={1120} width={1080} height={800} fill="#3a2430" />
      <rect y={1120} width={1080} height={22} fill="#573646" />
      <Character x={540} y={1440} s={1.35} f={f} expr="shocked" lookY={1} {...JONAS} shadow={false} />
      <rect y={1120} width={1080} height={800} fill="#3a2430" />
      <rect y={1120} width={1080} height={24} fill="#573646" />
      <Glow x={540} y={1560} r={420} color="#6fb6ff" o={0.5} big />
      <g transform={`translate(${540 + j} 1560) rotate(${j * 0.4})`}>
        <path d="M-250 120 L-190 -130 Q-184 -150 -160 -150 L160 -150 Q184 -150 190 -130 L250 120 Q254 150 220 150 L-220 150 Q-254 150 -250 120 Z" fill="#07080f" />
        <path d="M-222 108 L-170 -122 L170 -122 L222 108 Z" fill="#a8dcff" />
      </g>
      {[-1, 1].map((d) =>
        [0, 1, 2].map((i) => (
          <path key={d + "-" + i} d={`M${540 + d * (300 + i * 55)} ${1480 - i * 20} q${d * 40} ${80 + i * 20} 0 ${160 + i * 40}`} stroke="#a8dcff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={j ? 0.8 - i * 0.22 : 0.1} />
        )),
      )}
      <Tint o={0.18} />
    </Stage>
  );
};

/* 12 – "Jemand schrieb mir, dass unsere Haustür offen ist." */
const L12: React.FC<SceneProps> = ({ f, dur }) => {
  const a = ease(lerp(f, [4, 16], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.08} portrait>
      <Grad id="l12" a="#060a1e" b="#101a3c" />
      <Phone f={f} buzz={f < 24}>
        <text y={-430} textAnchor="middle" fontFamily="Bebas Neue" fontSize={130} fill="#eaf4ff">
          23:47
        </text>
        <g transform={`translate(0 ${-370 - (1 - a) * 60})`} opacity={a}>
          <rect x={-270} width={540} height={300} rx={36} fill="#eaf4ff" />
          <text x={-236} y={66} fontFamily="Bebas Neue" fontSize={50} fill="#6a7a98">
            UNBEKANNT
          </text>
          <text x={-236} y={158} fontFamily="Bebas Neue" fontSize={88} fill="#141a30">
            EURE HAUSTÜR
          </text>
          <text x={-236} y={252} fontFamily="Bebas Neue" fontSize={88} fill="#b3202c">
            IST OFFEN.
          </text>
        </g>
      </Phone>
    </Stage>
  );
};

/* 13 – "Ich schlich zur Treppe und hielt die Luft an." */
const L13: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [0, dur * 0.6], [0, 1]));
  const x = 40 + t * 250;
  const moving = t < 1;
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Grad id="l13" a="#070b1e" b="#16244c" />
      {/* Licht von unten */}
      <Glow x={1000} y={1760} r={520} color="#6fa0ff" o={0.45} big />
      <rect x={120} y={260} width={230} height={290} fill="#26335f" />
      <rect x={144} y={284} width={182} height={242} fill="#0d1533" />
      <Character x={x} y={1250} s={1.2} f={f} pose={moving ? "walk" : "stand"} phase={f / 5} expr="shocked" look={1} lookY={0.7} {...JONAS} armR={{ s: 62, e: -20 }} />
      <path d="M-40 1250 H440 V1370 H570 V1490 H700 V1610 H830 V1730 H960 V1850 H1120 V1980 H-40 Z" fill="#2b2140" />
      <path d="M-40 1250 H440 M440 1370 H570 M570 1490 H700 M700 1610 H830 M830 1730 H960 M960 1850 H1120" stroke="#5a4a80" strokeWidth={14} />
      <g stroke="#120d22" strokeWidth={22} strokeLinecap="round">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={470 + i * 130} x2={470 + i * 130} y1={1000 + i * 120} y2={1370 + i * 120} />
        ))}
        <path d="M440 975 L1120 1602" strokeWidth={36} />
      </g>
      <Tint o={0.28} />
    </Stage>
  );
};

/* 14 – "Unten rief jemand mit meiner Stimme, Papa, ich bin zu Hause." */
const L14: React.FC<SceneProps> = ({ f, dur }) => {
  const open = ease(lerp(f, [0, dur * 0.3], [0.15, 1]));
  const step = ease(lerp(f, [dur * 0.3, dur * 0.85], [0, 1]));
  const s = 1.0 + step * 1.15;
  const y = 1535 + step * 325;
  const eyes = lerp(f, [dur * 0.42, dur * 0.52], [0, 1]);
  const fade = lerp(f, [dur - 12, dur - 1], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.08} portrait>
      <rect width={1080} height={1920} fill="#0a1024" />
      <path d="M0 0 L250 330 L250 1520 L0 1920 Z" fill="#111a38" />
      <path d="M1080 0 L830 330 L830 1520 L1080 1920 Z" fill="#0d1530" />
      <path d="M250 1520 H830 L1080 1920 H0 Z" fill="#191428" />
      <rect x={270} y={400} width={540} height={1130} fill="#1c1626" />
      <defs>
        <clipPath id="l14c">
          <rect x={300} y={430} width={480} height={1100} />
        </clipPath>
      </defs>
      <g clipPath="url(#l14c)">
        <rect x={300} y={430} width={480} height={1100} fill="#4f7fc0" />
        <circle cx={540} cy={760} r={190} fill="#dcebff" />
        <Fog f={f} y={1440} o={0.5} />
        <rect x={300} y={1470} width={480} height={60} fill="#1b2c4a" />
      </g>
      <path d="M300 1530 H780 L980 1920 H100 Z" fill="#6f9fe0" opacity={0.28 * open} />
      <path d={`M300 430 H${300 + 480 * (1 - open)} V1530 H300 Z`} fill="#2c2430" />
      {open > 0.6 && (
        <g opacity={lerp(open, [0.6, 0.95], [0, 1])}>
          <Character x={540} y={y} s={s} f={f} pose={step > 0 && step < 1 ? "walk" : "stand"} phase={f / 6} silhouette={BLACK} hairStyle="spiky" shadow={false} />
          <GlowEyes x={540} y={y + Math.sin(f / 14) * 1.2 * s} s={s} o={eyes} />
        </g>
      )}
      <rect width={1080} height={1920} fill="#000" opacity={fade} />
    </Stage>
  );
};

export const SCENES = [L01, L02, L03, L04, L05, L06, L07, L08, L09, L10, L11, L12, L13, L14];

