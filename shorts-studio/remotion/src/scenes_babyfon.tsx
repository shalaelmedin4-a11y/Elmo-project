/* Das Babyfon – Horrorgeschichte, nativ im Hochformat (1080x1920). */
import React from "react";
import { random } from "remotion";
import { Character, Glow, Head, LightRays, SceneProps, Stage, Stars, ease, lerp } from "./kit";
import { Grad } from "./helpers_portrait";
import { Dark } from "./scenes_klassenfoto";
import { Rail, Stairs, climb } from "./scenes_zwoelf_sekunden";

type P = React.ComponentProps<typeof Character>;
const NORA: Partial<P> = { skin: "tan", hair: "#3a2018", hairStyle: "curly", shirt: "#2fa8a0", pants: "#2f3560" };
const MAMA: Partial<P> = { skin: "tan", hair: "#4a2a1c", hairStyle: "long", shirt: "#c8403a", pants: "#2a2a4a" };
const BABY: Partial<P> = { skin: "tan", hair: "#5a3420", hairStyle: "short", shirt: "#f0c04a", pants: "#f0c04a" };
const BLACK = "#05060d";
const RED = "#ff4038";

const Notes: React.FC<{ f: number; x: number; y: number; n?: number; c?: string; k?: number }> = ({ f, x, y, n = 4, c = "#ffe08a", k = 1 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const t = ((f + (i * 60) / n) % 60) / 60;
      return (
        <g key={i} transform={`translate(${x + (Math.sin(t * 5 + i * 2) * 70 + (i - n / 2) * 60) * k} ${y - t * 330 * k}) scale(${k}) rotate(${Math.sin(t * 6 + i) * 14})`} opacity={Math.sin(Math.PI * t)}>
          <ellipse rx={26} ry={20} fill={c} transform="rotate(-20)" />
          <path d="M22 -6 V-104 Q30 -76 62 -68" stroke={c} strokeWidth={11} fill="none" strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

const Static: React.FC<{ f: number; o: number; x: number; y: number; w: number; h: number }> = ({ f, o, x, y, w, h }) => (
  <g opacity={o}>
    {Array.from({ length: 90 }).map((_, i) => {
      const s = `${i}-${f}`;
      return <rect key={i} x={x + random("a" + s) * w} y={y + random("b" + s) * h} width={10 + random("c" + s) * 70} height={6 + random("d" + s) * 10} fill={random("e" + s) > 0.5 ? "#d8ffe4" : "#0c2a18"} />;
    })}
  </g>
);

/** Gitterbett, Ursprung = Boden Mitte, 620 breit */
const Crib: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode; tint?: boolean }> = ({ x, y, s = 1, children, tint }) => {
  const a = tint ? "#9ce0b0" : "#f4e6d0";
  const b = tint ? "#6ab884" : "#d8c0a0";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-300} y={-430} width={600} height={24} rx={12} fill={b} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={-262 + i * 84} y={-420} width={16} height={260} fill={b} />
      ))}
      <rect x={-290} y={-190} width={580} height={70} rx={20} fill={tint ? "#c8f4d4" : "#a8c8f0"} />
      {children}
      <rect x={-310} y={-400} width={620} height={30} rx={14} fill={a} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={i} x={-292 + i * 81} y={-385} width={17} height={280} fill={a} />
      ))}
      <rect x={-310} y={-130} width={620} height={46} rx={14} fill={a} />
      {[-300, 266].map((q) => (
        <rect key={q} x={q} y={-440} width={34} height={440} rx={14} fill={a} />
      ))}
    </g>
  );
};
/** Baby schläft im Gitterbett (Koordinaten des Betts) */
const Sleeping: React.FC<{ f: number; tint?: boolean }> = ({ f, tint }) => (
  <g>
    <g transform="translate(-160 -236) rotate(-82) scale(0.78)">
      <Head skin="tan" hair="#5a3420" hairStyle="short" expr="sleep" f={1} />
    </g>
    <path d={`M-90 -180 Q60 ${-300 - 8 * Math.sin(f / 14)} 270 -180 Z`} fill={tint ? "#a8e4b8" : "#e88aa8"} />
  </g>
);

const Mobile: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -200 V0 M-150 0 H150" stroke="#f4e6d0" strokeWidth={10} strokeLinecap="round" />
    {[-150, 0, 150].map((q, i) => (
      <g key={q} transform={`rotate(${Math.sin(f / 13 + i * 1.6) * 12} ${q} 0)`}>
        <path d={`M${q} 0 V90`} stroke="#f4e6d0" strokeWidth={5} />
        <path d={`M${q} 80 l12 26 l29 3 l-21 20 l5 29 l-25 -14 l-25 14 l5 -29 l-21 -20 l29 -3 Z`} fill={["#ffe08a", "#8ad0ff", "#ff9ac0"][i]} />
      </g>
    ))}
  </g>
);

const Nursery: React.FC<{ f: number; id: string; children?: React.ReactNode }> = ({ f, id, children }) => (
  <g>
    <Grad id={id} a="#1c1c4a" b="#3a2f66" />
    {Array.from({ length: 30 }).map((_, i) => (
      <path key={i} d={`M${(i % 5) * 240 + (Math.floor(i / 5) % 2) * 120} ${Math.floor(i / 5) * 250 + 90} l7 15 l16 2 l-12 11 l3 16 l-14 -8 l-14 8 l3 -16 l-12 -11 l16 -2 Z`} fill="#8a86d8" opacity={0.3} />
    ))}
    <rect x={90} y={250} width={290} height={380} fill="#0c1640" />
    <circle cx={290} cy={350} r={44} fill="#e9f0ff" />
    <rect x={90} y={250} width={290} height={380} fill="none" stroke="#e8def8" strokeWidth={20} />
    <path d="M235 250 V630 M90 440 H380" stroke="#e8def8" strokeWidth={12} />
    <LightRays x={240} y={440} w={230} len={1300} angle={-22} color="#9fc0ff" o={0.14} />
    <rect y={1500} width={1080} height={420} fill="#241c48" />
    {children}
  </g>
);

/** Babyfon; Bildschirm 560 x 440, Mitte = Bildschirmmitte. led 0..5 */
const Fon: React.FC<{ x?: number; y?: number; s?: number; led: number; f: number; id: string; children?: React.ReactNode }> = ({ x = 540, y = 540, s = 1, led, f, id, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={190} y={-520} width={46} height={260} rx={23} fill="#c8c4d8" />
    <rect x={-360} y={-320} width={720} height={1230} rx={120} fill="#f2eef8" />
    <path d="M240 -320 Q360 -320 360 -200 V790 Q360 910 240 910 Q300 860 300 760 V-220 Q300 -300 240 -320 Z" fill="#cfc8e0" />
    <rect x={-300} y={-240} width={600} height={480} rx={40} fill="#14141e" />
    <defs>
      <clipPath id={"fon" + id}>
        <rect x={-280} y={-220} width={560} height={440} rx={26} />
      </clipPath>
    </defs>
    <g clipPath={`url(#fon${id})`}>
      <rect x={-280} y={-220} width={560} height={440} fill="#123c22" />
      {children}
      {Array.from({ length: 28 }).map((_, i) => (
        <rect key={i} x={-280} y={-220 + i * 16} width={560} height={4} fill="#000" opacity={0.18} />
      ))}
      <circle cx={-238} cy={-182} r={13} fill={RED} opacity={f % 30 < 18 ? 1 : 0.2} />
    </g>
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i}>
        {i < led && <Glow x={-140 + i * 70} y={590} r={50} color={i > 2 ? RED : "#5af08a"} o={0.7} />}
        <circle cx={-140 + i * 70} cy={590} r={20} fill={i < led ? (i > 2 ? RED : "#5af08a") : "#b8b0cc"} />
      </g>
    ))}
    {Array.from({ length: 21 }).map((_, i) => (
      <circle key={i} cx={-150 + (i % 7) * 50} cy={690 + Math.floor(i / 7) * 48} r={13} fill="#8a82a4" />
    ))}
  </g>
);
/** Nachtsicht-Bild auf dem Babyfon */
const Cam: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-280} y={110} width={560} height={120} fill="#0e2e1a" />
    <Crib x={-20} y={200} s={0.62} tint>
      <Sleeping f={f} tint />
    </Crib>
    <rect x={-280} y={-220} width={560} height={440} fill="#1f8a4a" opacity={0.42} />
  </g>
);

const Lounge: React.FC<{ id: string; dark?: number }> = ({ id, dark = 0 }) => (
  <g>
    <Grad id={id} a="#5a4070" b="#a0607a" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 130 + 20} width={46} height={1500} fill="#fff" opacity={0.04} />
    ))}
    <rect x={110} y={250} width={240} height={300} rx={8} fill="#f4e6d0" />
    <path d="M130 530 l70 -130 l50 60 l30 -40 l50 110 Z" fill="#e88a6a" />
    <rect y={1500} width={1080} height={420} fill="#4a2f4a" />
    <path d="M860 1500 V640" stroke="#3a2438" strokeWidth={20} />
    <path d="M760 640 L800 450 H920 L960 640 Z" fill="#fff0b0" />
    <Glow x={860} y={600} r={420} color="#ffe08a" o={0.5} big />
    <rect width={1080} height={1920} fill="#0a0820" opacity={dark} />
  </g>
);
const Sofa: React.FC<{ y: number }> = ({ y }) => (
  <g transform={`translate(0 ${y})`}>
    <rect x={90} width={900} height={420} rx={90} fill="#d8785a" />
    <rect x={150} y={230} width={780} height={200} rx={50} fill="#e88a6a" />
    <rect x={50} y={130} width={150} height={330} rx={70} fill="#c8684c" />
    <rect x={880} y={130} width={150} height={330} rx={70} fill="#c8684c" />
  </g>
);
/** kleines Babyfon in der Hand */
const Mini: React.FC<{ x: number; y: number; s?: number; on?: number }> = ({ x, y, s = 1, on = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={34} y={-120} width={14} height={60} rx={7} fill="#c8c4d8" />
    <rect x={-66} y={-80} width={132} height={200} rx={28} fill="#f2eef8" />
    <rect x={-50} y={-62} width={100} height={78} rx={10} fill="#2a9a56" />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={-26 + i * 26} cy={46} r={8} fill={on > i / 3 ? "#5af08a" : "#b8b0cc"} />
    ))}
    <path d="M-34 74 H34 M-34 92 H34" stroke="#8a82a4" strokeWidth={8} strokeLinecap="round" />
  </g>
);

/** Frau an der Decke: hängt kopfüber, Haare fallen nach unten. Ursprung = Füße an der Decke */
const Hanging: React.FC<{ x: number; y: number; s: number; f: number; eyes: number }> = ({ x, y, s, f, eyes }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform="rotate(180)">
      <Character x={0} y={0} s={1} f={f} silhouette={BLACK} hairStyle="short" shadow={false} pose="armsUp" />
    </g>
    {Array.from({ length: 11 }).map((_, i) => {
      const q = -90 + i * 18;
      return <path key={i} d={`M${q} 560 Q${q * 1.1 + Math.sin(f / 12 + i) * 14} 720 ${q * 1.05 + Math.sin(f / 12 + i * 0.7) * 34} ${880 - Math.abs(q) * 0.7}`} stroke={BLACK} strokeWidth={26} fill="none" strokeLinecap="round" />;
    })}
    <g opacity={eyes}>
      {[-33, 33].map((d) => (
        <g key={d}>
          <Glow x={d} y={552} r={44} color="#dfe8ff" o={0.9} />
          <ellipse cx={d} cy={552} rx={15} ry={9} fill="#fff" />
        </g>
      ))}
      <path d="M-50 505 Q0 455 50 505 Q0 488 -50 505 Z" fill="#fff" />
    </g>
  </g>
);

/* ---------- Szenen ---------- */

/* 1 – "Gestern habe ich auf meine kleine Schwester aufgepasst." */
const N01: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.1} portrait>
    <Lounge id="n1" />
    <ellipse cx={540} cy={1680} rx={470} ry={120} fill="#7a5a9a" />
    <Character x={390} y={1610} s={1.7} f={f} expr="happy" look={0.8} lookY={0.7} {...NORA} />
    <Character x={760} y={1700} s={0.86} f={f} expr="happy" look={-0.6} lookY={-0.6} {...BABY} armR={{ s: 130 + Math.sin(f / 4) * 18, e: 10 }} />
    {[[180, 1740, "#e0609a"], [280, 1790, "#3a7ae0"], [920, 1770, "#5af08a"]].map(([x, y, c]) => (
      <rect key={x} x={x as number} y={y as number} width={84} height={84} rx={14} fill={c as string} />
    ))}
  </Stage>
);

/* 2 – "Sie schlief oben und ich saß unten mit dem Babyfon."  Haus im Schnitt */
const N02: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.05} portrait>
    <Grad id="n2" a="#070b22" b="#1d2650" />
    <Stars f={f} n={30} h={300} seed="n2" />
    <path d="M20 330 L540 60 L1060 330 Z" fill="#7a3a42" />
    <rect x={80} y={320} width={920} height={1450} fill="#3a2438" />
    <rect x={120} y={340} width={840} height={520} fill="#2a2760" />
    <rect x={120} y={1050} width={840} height={680} fill="#a0607a" />
    <Glow x={820} y={1230} r={280} color="#ffe08a" o={0.6} big />
    <Mobile x={620} y={440} f={f} s={0.6} />
    <Crib x={620} y={850} s={0.72}>
      <Sleeping f={f} />
    </Crib>
    <rect x={180} y={420} width={150} height={190} fill="#0c1640" stroke="#e8def8" strokeWidth={12} />
    {[0, 1, 2].map((i) => {
      const t = ((f + i * 16) % 48) / 48;
      return (
        <text key={i} x={420 + t * 60} y={640 - t * 150} fontFamily="Bebas Neue" fontSize={50 + t * 40} fill="#c8d4ff" opacity={Math.sin(Math.PI * t)}>
          Z
        </text>
      );
    })}
    <g transform="translate(150 1395) scale(0.62)">
      <Sofa y={0} />
    </g>
    <Character x={420} y={1730} s={0.94} f={f} shadow={false} expr="neutral" look={0.5} {...NORA} />
    <rect x={640} y={1560} width={250} height={24} rx={10} fill="#5a3420" />
    <path d="M670 1584 V1730 M860 1584 V1730" stroke="#5a3420" strokeWidth={18} />
    <Mini x={765} y={1452} s={0.9} />
  </Stage>
);

/* 3 – "Plötzlich hörte ich daraus ein leises Summen." */
const N03: React.FC<SceneProps> = ({ f, dur }) => {
  const on = f > dur * 0.3;
  return (
    <Stage f={f} dur={dur} zoom={0.14} portrait>
      <Lounge id="n3" dark={0.5} />
      <Fon f={f} id="n3" led={on ? 1 + Math.round(1.4 + 1.4 * Math.sin(f / 5)) : 0}>
        <Cam f={f} />
      </Fon>
      {on && <Notes f={f} x={540} y={1330} n={3} c="#ffd060" />}
    </Stage>
  );
};

/* 4 – "Eine Frau sang ihr ein Schlaflied vor."  Schatten beugt sich über das Bett */
const N04: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.08, dur * 0.5], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.3} portrait>
      <Lounge id="n4" dark={0.6} />
      <Fon f={f} id="n4" y={520} s={1.25} led={2 + Math.round(1 + Math.sin(f / 5))}>
        <Cam f={f} />
        <g transform={`translate(${330 - t * 170} 0) rotate(${-10 * t + Math.sin(f / 16) * 2} 0 200)`}>
          <Character x={0} y={330} s={0.8} f={f} silhouette="#04140a" hairStyle="long" shadow={false} />
        </g>
        <Notes f={f} x={60} y={40} n={3} c="#c8ffd8" k={0.5} />
        <Static f={f} o={0.12} x={-280} y={-220} w={560} h={440} />
      </Fon>
      <Dark o={0.1} />
    </Stage>
  );
};

/* 5 – "Ich dachte, Mama ist schon wieder zu Hause." */
const N05: React.FC<SceneProps> = ({ f, dur }) => {
  const a = ease(lerp(f, [dur * 0.2, dur * 0.4], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.08} portrait>
      <Lounge id="n5" />
      <Sofa y={1230} />
      <Character x={330} y={1840} s={1.35} f={f} shadow={false} expr="happy" look={0.8} lookY={-0.6} {...NORA} armR={{ s: 26, e: -100 }} />
      <Mini x={440} y={1420} s={0.9} />
      <g opacity={a} transform={`translate(660 480) scale(${0.7 + 0.3 * a})`}>
        <circle cx={-190} cy={400} r={22} fill="#fff" />
        <circle cx={-150} cy={335} r={34} fill="#fff" />
        <path d="M-300 60 Q-340 -90 -200 -150 Q-150 -290 10 -260 Q170 -310 240 -170 Q370 -110 320 50 Q340 210 180 240 Q80 320 -50 260 Q-220 290 -300 60 Z" fill="#fff" />
        <g transform="translate(0 -10) scale(1.5)">
          <Head skin="tan" hair="#4a2a1c" hairStyle="long" expr="happy" f={f} />
        </g>
      </g>
    </Stage>
  );
};

const Hall: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <Grad id={id} a="#3a2f5a" b="#5a4070" />
    <rect y={1560} width={1080} height={360} fill="#3a2438" />
    <rect y={1540} width={1080} height={22} fill="#2a1a30" />
    <path d="M60 620 H240" stroke="#2a1a30" strokeWidth={18} strokeLinecap="round" />
    <path d="M90 630 Q70 860 84 960 H200 Q214 860 190 630 Z" fill="#2fa8a0" />
  </g>
);
const FrontDoor: React.FC<{ open: number; id: string; children?: React.ReactNode }> = ({ open, id, children }) => (
  <g>
    <rect x={290} y={240} width={580} height={1322} fill="#2a1a30" />
    <defs>
      <clipPath id={id}>
        <rect x={330} y={280} width={500} height={1280} />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id})`}>
      <rect x={330} y={280} width={500} height={1280} fill="#101a44" />
      <circle cx={710} cy={420} r={50} fill="#e9f0ff" />
      <rect x={330} y={1300} width={500} height={270} fill="#26335e" />
      {children}
    </g>
    <g transform={`translate(330 0) scale(${1 - open * 0.82} 1)`}>
      <rect y={280} width={500} height={1280} fill="#b0603a" />
      <rect x={70} y={350} width={360} height={360} rx={14} fill="#8ab4e0" />
      <path d="M250 350 V710 M70 530 H430" stroke="#b0603a" strokeWidth={18} />
      <rect x={70} y={1100} width={360} height={380} rx={14} fill="#9a5030" />
      <circle cx={446} cy={1080} r={28} fill="#f0c04a" />
    </g>
  </g>
);

/* 6 – "Da ging unten die Haustür auf." */
const N06: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.12} portrait>
    <Hall id="n6" />
    <FrontDoor id="n6d" open={ease(lerp(f, [dur * 0.25, dur * 0.8], [0, 1]))}>
      <Character x={640} y={1570} s={1.65} f={f} silhouette={BLACK} hairStyle="long" shadow={false} />
    </FrontDoor>
    <Character x={190} y={1850} s={1.2} f={f} expr={f > dur * 0.4 ? "shocked" : "worried"} look={1} {...NORA} />
    <Dark o={0.14} />
  </Stage>
);

const Bag: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-40 -190 Q0 -270 40 -190" stroke="#8a5434" strokeWidth={10} fill="none" />
    <path d="M-30 -196 Q-50 -270 -14 -262 M10 -196 V-280 M30 -196 L60 -262" stroke="#5ac07a" strokeWidth={18} strokeLinecap="round" />
    <path d="M-90 -200 H90 L78 0 H-78 Z" fill={c} />
    <path d="M30 -200 H90 L78 0 H40 Z" fill="#000" opacity={0.14} />
  </g>
);

/* 7 – "Mama kam rein und stellte ihre Taschen ab." */
const N07: React.FC<SceneProps> = ({ f, dur }) => {
  const d = ease(lerp(f, [dur * 0.5, dur * 0.72], [0, 1]));
  const down = d >= 1;
  return (
    <Stage f={f} dur={dur} zoom={0.1} portrait>
      <Hall id="n7" />
      <FrontDoor id="n7d" open={0.95} />
      <Glow x={540} y={260} r={460} color="#ffe08a" o={0.4} big />
      <Character x={620} y={1720} s={1.85} f={f} expr="happy" look={-0.8} {...MAMA} />
      <Bag x={410} y={1440 + 300 * d} c="#d8a868" />
      <Bag x={840} y={1440 + 300 * d} c="#c89858" />
      <Character x={170} y={1850} s={1.2} f={f} expr={down ? "shocked" : "worried"} look={1} lookY={-0.4} {...NORA} />
    </Stage>
  );
};

/* 8 – "Das Singen hörte sofort auf." */
const N08: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = dur * 0.42;
  const off = f > cut;
  return (
    <Stage f={f} dur={dur} zoom={0.14} portrait>
      <Lounge id="n8" dark={0.6} />
      <Fon f={f} id="n8" led={off ? 0 : 3}>
        {off ? <rect x={-280} y={-220} width={560} height={440} fill="#04100a" /> : <Cam f={f} />}
        <Static f={f} o={off ? Math.max(0.12, 1 - (f - cut) / 14) : 0.1} x={-280} y={-220} w={560} h={440} />
      </Fon>
      {!off && <Notes f={f} x={540} y={1330} n={3} c="#ffd060" />}
      {off && [0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${380 + i * 160} ${1240 + Math.min(500, (f - cut) ** 2 * (1.6 + i * 0.4))}) rotate(${(f - cut) * 5 * (i - 1)})`}>
          <ellipse rx={26} ry={20} fill="#8a82a4" />
          <path d="M22 -6 V-104 Q30 -76 62 -68" stroke="#8a82a4" strokeWidth={11} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <Dark o={off ? 0.22 : 0.06} />
    </Stage>
  );
};

/* 9 – "Dann flüsterte das Babyfon: Jetzt sind beide unten."  Augen direkt vor der Kamera */
const N09: React.FC<SceneProps> = ({ f, dur }) => {
  const e = lerp(f, [dur * 0.3, dur * 0.42], [0, 1]);
  const talk = f > dur * 0.45;
  return (
    <Stage f={f} dur={dur} zoom={0.26} portrait>
      <Lounge id="n9" dark={0.72} />
      <Glow x={540} y={560} r={520} color="#3af08a" o={0.3} big />
      <Fon f={f} id="n9" s={1.12} led={talk ? 3 + Math.round(1 + Math.sin(f / 2)) : 1}>
        <rect x={-280} y={-220} width={560} height={440} fill="#0a2a16" />
        <g opacity={e} transform={`translate(${Math.sin(f * 1.7) * 3} 0)`}>
          <path d="M-280 230 V-60 Q-250 -230 0 -230 Q250 -230 280 -60 V230 Z" fill="#020a05" />
          <ellipse cx={0} cy={30} rx={190} ry={230} fill="#1c5a34" />
          {[-84, 84].map((d) => (
            <g key={d}>
              <ellipse cx={d} cy={-10} rx={64} ry={48} fill="#e8fff0" />
              <circle cx={d + Math.sin(f / 10) * 6} cy={-8} r={11} fill="#020a05" />
            </g>
          ))}
          <path d={`M-90 134 Q0 ${talk ? 190 + 26 * Math.sin(f / 2) : 160} 90 134 Q0 150 -90 134 Z`} fill="#020a05" />
        </g>
        <Static f={f} o={0.25 + 0.6 * (1 - e)} x={-280} y={-220} w={560} h={440} />
      </Fon>
      <Dark o={0.1} />
    </Stage>
  );
};

/* 10 – "Wir rannten zusammen die Treppe hoch." */
const N10: React.FC<SceneProps> = ({ f, dur }) => {
  const a = climb(3, 9, lerp(f, [0, dur], [0, 1]));
  const b = climb(1, 7, lerp(f, [0, dur], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.07} portrait>
      <Grad id="n10" a="#14183e" b="#3a2f66" />
      <LightRays x={980} y={-60} w={300} len={1900} angle={24} color="#9fc0ff" o={0.2} />
      <Rail />
      <Stairs />
      <Character x={a.x} y={a.y} s={1.12} f={f} pose="run" phase={f / 2.4} expr="shocked" look={1} shadow={false} {...MAMA} />
      <Character x={b.x - 30} y={b.y} s={1.0} f={f} pose="run" phase={f / 2.2 + 1} expr="shocked" look={1} shadow={false} {...NORA} />
      <Dark o={0.12} />
    </Stage>
  );
};

/* 11 – "Meine Schwester saß hellwach in ihrem Bett." */
const N11: React.FC<SceneProps> = ({ f, dur }) => {
  const o = ease(lerp(f, [0, dur * 0.4], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.14} portrait>
      <Nursery f={f} id="n11">
        <Mobile x={760} y={210} f={f * 2} />
        <path d={`M${1080 - 640 * o} 1920 L1080 1300 V1920 Z`} fill="#ffe6a0" opacity={0.25} />
        <Crib x={540} y={1700} s={1.6}>
          <defs>
            <clipPath id="n11s">
              <rect x={-300} y={-1200} width={600} height={1020} />
            </clipPath>
          </defs>
          <g clipPath="url(#n11s)">
            <Character x={0} y={95} s={1.35} f={f} shadow={false} expr="neutral" lookY={-0.9} {...BABY} />
          </g>
          <path d="M-280 -170 Q-250 -290 -60 -270 Q100 -300 280 -170 Z" fill="#e88aa8" />
        </Crib>
      </Nursery>
      <Dark o={0.16 + 0.5 * (1 - o)} />
    </Stage>
  );
};

/* 12 – "Sie lachte und winkte jemandem zu." */
const N12: React.FC<SceneProps> = ({ f, dur }) => {
  const w = Math.sin(f / 3) * 24;
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Nursery f={f} id="n12">
        <Character x={520} y={1690 - Math.abs(Math.sin(f / 5)) * 18} s={1.9} f={f} shadow={false} expr="happy" lookY={-1} {...BABY} armR={{ s: 150 + w, e: 8 }} />
        <rect x={-40} y={1290} width={1160} height={60} rx={26} fill="#f4e6d0" />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={20 + i * 146} y={1330} width={34} height={640} fill="#f4e6d0" />
        ))}
      </Nursery>
      <Dark o={0.12} />
    </Stage>
  );
};

/* 13 – "Aber sie schaute gar nicht zu uns."  Wir stehen hinten in der Tür, sie blickt nach oben */
const N13: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.12} portrait>
    <Nursery f={f} id="n13">
      <rect x={520} y={250} width={460} height={1260} fill="#ffdf98" />
      <rect x={520} y={250} width={460} height={1260} fill="none" stroke="#e8def8" strokeWidth={24} />
      <Character x={650} y={1500} s={1.38} f={f} shadow={false} expr="worried" look={-0.8} lookY={0.4} {...MAMA} />
      <Character x={845} y={1510} s={1.22} f={f} shadow={false} expr="worried" look={-0.8} lookY={0.4} {...NORA} />
      <Character x={290} y={1980} s={1.5} f={f} shadow={false} expr="neutral" look={0.5} lookY={-1} {...BABY} armR={{ s: 150 + Math.sin(f / 3) * 22, e: 8 }} />
      <rect x={-40} y={1560} width={690} height={50} rx={22} fill="#f4e6d0" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={20 + i * 146} y={1600} width={32} height={400} fill="#f4e6d0" />
      ))}
    </Nursery>
    <Dark o={0.14} />
  </Stage>
);

/* 14 – "Sie schaute an die Decke über uns."  Kamera fährt hoch, sie hängt dort */
const N14: React.FC<SceneProps> = ({ f, dur }) => {
  const end = dur - 40;
  const t = ease(lerp(f, [end * 0.4, end], [0, 1]));
  const drop = f > dur - 12 ? ((f - dur + 12) / 7) ** 2 : 0;
  return (
    <Stage f={f} dur={dur} zoom={0.04} portrait>
      <g transform={`translate(0 ${t * 1050})`}>
        <rect y={-1300} width={1080} height={3300} fill="#262256" />
        {Array.from({ length: 13 }).map((_, i) => (
          <rect key={i} x={i * 90} y={-1000} width={36} height={2600} fill="#fff" opacity={0.03} />
        ))}
        <path d="M0 -1300 H1080 V-1040 L860 -960 H220 L0 -1040 Z" fill="#4a4480" />
        <rect y={1440} width={1080} height={520} fill="#241c48" />
        <Glow x={540} y={-560} r={560} color="#6a80e0" o={0.4 * t} big />
        <Hanging x={540} y={-990 + drop * 420} s={1.42 + drop * 0.9} f={f} eyes={lerp(f, [end + 2, end + 9], [0, 1])} />
        <Character x={350} y={1570} s={1.62} f={f} expr={f > end * 0.35 ? "shocked" : "worried"} lookY={-ease(lerp(f, [end * 0.1, end * 0.4], [0, 1]))} {...MAMA} />
        <Character x={770} y={1530} s={1.46} f={f} expr={f > end * 0.35 ? "shocked" : "worried"} lookY={-ease(lerp(f, [end * 0.1, end * 0.4], [0, 1]))} {...NORA} />
      </g>
      <Dark o={0.14} />
      <rect width={1080} height={1920} fill="#000" opacity={f > dur - 5 ? 1 : 0} />
    </Stage>
  );
};

export const SCENES = [N01, N02, N03, N04, N05, N06, N07, N08, N09, N10, N11, N12, N13, N14];
