/* Das Puppenhaus – Horrorgeschichte aus Sicht eines Mädchens, nativ im Hochformat (1080x1920). */
import React from "react";
import { random } from "remotion";
import { Character, Glow, LightRays, SceneProps, Stage, Stars, ease, lerp } from "./kit";
import { Grad } from "./helpers_portrait";
import { Dark } from "./scenes_klassenfoto";
import { GlowEyes } from "./scenes_licht_2347";

type P = React.ComponentProps<typeof Character>;
const LINA: Partial<P> = { skin: "light", hair: "#c8502a", hairStyle: "long", shirt: "#f0c04a", pants: "#7a5ac0" };
const PAPA: Partial<P> = { skin: "light", hair: "#4a2a1c", hairStyle: "short", shirt: "#3a7ab0", pants: "#3a3f5a" };
const BLACK = "#05060d";
const RED = "#ff4038";

/** Lina von hinten */
const LinaBack: React.FC<Partial<P> & { x: number; y: number; s: number }> = ({ x, y, s, ...p }) => (
  <g>
    <Character x={x} y={y} s={s} back shadow={false} {...LINA} {...p} />
    <g transform={`translate(${x} ${y - 540 * s}) scale(${s})`}>
      <path d="M-104 -10 Q-104 -112 0 -112 Q104 -112 104 -10 L112 170 Q60 196 0 188 Q-60 196 -112 170 Z" fill="#c8502a" />
      <path d="M-50 40 Q-58 110 -52 178 M0 60 V184 M50 40 Q58 110 52 178" stroke="#93361a" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.6} />
    </g>
  </g>
);

/* ---------- Puppen: Holzkegel mit Knopfaugen, Ursprung = Füße, 160 hoch ---------- */
type Who = "mama" | "papa" | "ich" | "x";
const Doll: React.FC<{ who: Who; x?: number; y?: number; s?: number; rot?: number; up?: number }> = ({ who, x = 0, y = 0, s = 1, rot = 0, up = 0 }) => {
  const c = { mama: ["#c8405a", "#8a3a22"], papa: ["#3a7ab0", "#4a2a1c"], ich: ["#f0c04a", "#c8502a"], x: [BLACK, BLACK] }[who];
  const k = who === "ich" ? 0.8 : who === "x" ? 1.12 : 1;
  if (who === "x")
    return (
      <g transform={`translate(${x} ${y}) scale(${s * k}) rotate(${rot})`}>
        <path d="M-30 0 L-22 -96 H22 L30 0 Z" fill={BLACK} />
        <path d="M-22 -90 Q-52 -50 -44 6 M22 -90 Q52 -50 44 6" stroke={BLACK} strokeWidth={10} strokeLinecap="round" fill="none" />
        <circle cy={-122} r={34} fill={BLACK} />
        {[-12, 12].map((d) => (
          <circle key={d} cx={d} cy={-124} r={6} fill="#fff" />
        ))}
        <path d="M-15 -108 Q0 -96 15 -108" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
    );
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k}) rotate(${rot})`}>
      {who !== "papa" && <path d="M-38 -128 Q-50 -80 -40 -62 H40 Q50 -80 38 -128 Z" fill={c[1]} />}
      <path d={who === "papa" ? "M-32 0 L-28 -88 H28 L32 0 Z" : "M-42 0 L-20 -88 H20 L42 0 Z"} fill={c[0]} />
      <path d="M8 -88 H20 L42 0 H16 Z" fill="#000" opacity={0.14} />
      <circle cy={-120} r={36} fill="#f0c89a" />
      <path d="M-37 -122 Q-36 -162 0 -162 Q36 -162 37 -122 Q14 -146 -37 -122 Z" fill={c[1]} />
      {[-13, 13].map((d) => (
        <g key={d}>
          <circle cx={d} cy={-116 - 9 * up} r={7.5} fill="#1a1420" />
          <circle cx={d + 2} cy={-118 - 11 * up} r={2} fill="#fff" />
        </g>
      ))}
      {[-24, 24].map((d) => (
        <circle key={d} cx={d} cy={-103} r={6} fill="#e87a6a" opacity={0.6} />
      ))}
      {up > 0.5 ? <ellipse cy={-97} rx={6} ry={8} fill="#7a2420" /> : <path d="M-9 -100 Q0 -92 9 -100" stroke="#7a2420" strokeWidth={4} fill="none" strokeLinecap="round" />}
    </g>
  );
};

/* ---------- Puppenhaus offen. Ursprung = Boden Mitte.
   Zimmer: oben links Lina (-390..-10, -800..-420), oben rechts Eltern, unten links Wohnzimmer, unten rechts Küche ---------- */
const Box: React.FC<{ x: number; y: number; c: string; d: string; children?: React.ReactNode }> = ({ x, y, c, d, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={380} height={380} fill={c} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <rect key={i} x={i * 50 + 8} width={16} height={350} fill="#fff" opacity={0.07} />
    ))}
    <rect y={346} width={380} height={34} fill={d} />
    {children}
  </g>
);
const DollHouse: React.FC<{ x: number; y: number; s: number; bow?: boolean; closet?: number; inCloset?: boolean; children?: React.ReactNode; night?: number; glow?: boolean }> = ({ x, y, s, bow, closet = 0, inCloset, children, night = 0, glow }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cy={6} rx={450} ry={34} fill="#000" opacity={0.25} />
    <path d="M-460 -800 L0 -1130 L460 -800 Z" fill="#a8383e" />
    {[0, 1, 2, 3].map((r) => (
      <path key={r} d={`M${-400 + r * 100} ${-840 - r * 72} H${400 - r * 100}`} stroke="#7a2430" strokeWidth={8} opacity={0.6} />
    ))}
    <circle cy={-930} r={52} fill="#ffe08a" stroke="#f4e6d0" strokeWidth={14} />
    <rect x={-410} y={-820} width={820} height={820} fill="#f4e6d0" />
    <Box x={-390} y={-800} c="#8a6ad0" d="#6a4a3a">
      {/* Linas Zimmer: Bett links, winziges Puppenhaus, Schrank rechts */}
      <rect x={14} y={240} width={12} height={110} fill="#f4e6d0" />
      <rect x={14} y={296} width={140} height={34} rx={8} fill="#f4e6d0" />
      <rect x={24} y={274} width={46} height={26} rx={12} fill="#fff" />
      <path d="M60 300 Q100 268 154 298 V318 H60 Z" fill="#ff9ac0" />
      <rect x={50} y={60} width={84} height={92} fill="#1a2656" stroke="#f4e6d0" strokeWidth={8} />
      <path d="M92 60 V152 M50 106 H134" stroke="#f4e6d0" strokeWidth={5} />
      <g transform="translate(200 348)">
        <path d="M-26 -34 L0 -56 L26 -34 Z" fill="#a8383e" />
        <rect x={-22} y={-34} width={44} height={34} fill="#f4e6d0" />
        <path d="M-18 -30 H-2 V-18 H-18 Z M2 -30 H18 V-18 H2 Z M-18 -14 H-2 V-2 H-18 Z M2 -14 H18 V-2 H2 Z" fill="#8a6ad0" />
      </g>
      <rect x={240} y={70} width={120} height={280} fill="#5a3420" />
      <rect x={250} y={82} width={100} height={258} fill="#120a10" />
      {inCloset && (
        <g>
          <defs>
            <clipPath id="dhc">
              <rect x={250} y={82} width={100} height={258} />
            </clipPath>
          </defs>
          <g clipPath="url(#dhc)">
            <Doll who="x" x={300} y={338} s={1.25} />
          </g>
        </g>
      )}
      <g transform={`translate(250 0) scale(${1 - closet * 0.8} 1)`}>
        <rect y={82} width={100} height={258} fill="#b87848" />
        <rect x={14} y={100} width={72} height={100} fill="#a0643a" />
        <rect x={14} y={220} width={72} height={104} fill="#a0643a" />
        <circle cx={90} cy={212} r={6} fill="#f0c04a" />
      </g>
    </Box>
    <Box x={10} y={-800} c="#d87a8a" d="#6a4a3a">
      <rect x={30} y={250} width={180} height={90} rx={12} fill="#f4e6d0" />
      <rect x={22} y={200} width={14} height={148} fill="#8a5434" />
      <path d="M80 268 Q150 236 214 270 V336 H80 Z" fill="#5a8ad0" />
      <rect x={150} y={60} width={100} height={76} fill="#f4e6d0" />
      <path d="M160 126 l26 -40 l20 24 l12 -14 l22 30 Z" fill="#5ab0a0" />
    </Box>
    <Box x={-390} y={-400} c="#e0a860" d="#7a4a34">
      <rect x={24} y={226} width={190} height={90} rx={30} fill="#3f9a8a" />
      <rect x={14} y={270} width={210} height={74} rx={22} fill="#58b8a6" />
      <path d="M330 350 V170" stroke="#5a3420" strokeWidth={8} />
      <path d="M296 170 L312 110 H348 L364 170 Z" fill="#fff0b0" />
    </Box>
    <Box x={10} y={-400} c="#7ac0c8" d="#d8d8e0">
      <rect x={20} y={230} width={170} height={120} fill="#f4e6d0" />
      <rect x={14} y={220} width={182} height={16} fill="#8a5434" />
      <path d="M40 220 v-26 h44 v26 M130 220 v-34 h20 v34" fill="#c8405a" />
      <rect x={270} y={120} width={96} height={230} rx={10} fill="#eef2f8" />
      <path d="M270 200 H366" stroke="#b8c0d0" strokeWidth={6} />
      <path d="M284 150 V184 M284 216 V270" stroke="#8a94a8" strokeWidth={8} strokeLinecap="round" />
    </Box>
    <g>{children}</g>
    <path d="M0 -820 V0 M-410 -410 H410" stroke="#f4e6d0" strokeWidth={20} />
    <rect x={-410} y={-820} width={820} height={820} fill="none" stroke="#d8c0a0" strokeWidth={12} />
    {night > 0 && <path d="M-460 -800 L0 -1130 L460 -800 L410 -800 V0 H-410 V-800 Z" fill="#0a0a2a" opacity={night} />}
    {glow && <Glow x={0} y={-400} r={620} color="#ffe08a" o={0.22} big />}
    {bow && (
      <g>
        <rect x={-430} y={-450} width={860} height={56} fill="#ff5a8a" />
        <path d="M0 -424 L-120 -500 V-350 Z M0 -424 L120 -500 V-350 Z" fill="#ff7aa4" />
        <circle cy={-424} r={34} fill="#e0407a" />
      </g>
    )}
  </g>
);

/** Haus von außen, Ursprung = Boden Mitte */
const Facade: React.FC<{ x: number; y: number; s: number; toy?: boolean; lit?: boolean }> = ({ x, y, s, toy, lit = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-460 -800 L0 -1130 L460 -800 Z" fill="#a8383e" />
    {[0, 1, 2, 3].map((r) => (
      <path key={r} d={`M${-400 + r * 100} ${-840 - r * 72} H${400 - r * 100}`} stroke="#7a2430" strokeWidth={8} opacity={0.6} />
    ))}
    <circle cy={-930} r={52} fill="#ffe08a" stroke="#f4e6d0" strokeWidth={14} />
    <rect x={-410} y={-800} width={820} height={800} fill="#f4e6d0" />
    <rect x={250} y={-800} width={160} height={800} fill="#000" opacity={0.08} />
    {[[-230, -640], [230, -640], [-230, -240], [230, -240]].map(([a, b]) => (
      <g key={`${a}${b}`}>
        <rect x={a - 95} y={b - 110} width={190} height={220} fill={lit ? "#ffd880" : "#26305e"} stroke="#8a5434" strokeWidth={16} />
        <path d={`M${a} ${b - 110} V${b + 110} M${a - 95} ${b} H${a + 95}`} stroke="#8a5434" strokeWidth={10} />
        <rect x={a - 140} y={b - 116} width={34} height={232} fill="#3f9a8a" />
        <rect x={a + 106} y={b - 116} width={34} height={232} fill="#3f9a8a" />
      </g>
    ))}
    <rect x={-70} y={-280} width={140} height={280} fill="#8a3a42" stroke="#5a2430" strokeWidth={12} />
    <circle cx={42} cy={-134} r={11} fill="#f0c04a" />
    {toy && (
      <g>
        <rect x={-430} y={-450} width={860} height={50} fill="#ff5a8a" />
        <path d="M0 -424 L-120 -500 V-350 Z M0 -424 L120 -500 V-350 Z" fill="#ff7aa4" />
        <circle cy={-424} r={34} fill="#e0407a" />
      </g>
    )}
  </g>
);

/* ---------- Linas echtes Zimmer: gleiche Farben wie im Puppenhaus ---------- */
const Room: React.FC<{ id: string; day?: boolean; children?: React.ReactNode }> = ({ id, day, children }) => (
  <g>
    <Grad id={id} a={day ? "#a88ae8" : "#3a2a72"} b={day ? "#8a6ad0" : "#4a3688"} />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 130 + 20} width={42} height={1500} fill="#fff" opacity={day ? 0.08 : 0.04} />
    ))}
    <rect y={1500} width={1080} height={420} fill={day ? "#8a5f48" : "#3a2838"} />
    <rect y={1482} width={1080} height={22} fill={day ? "#f4e6d0" : "#6a5a90"} />
    {children}
  </g>
);
/** echter Kleiderschrank, Ursprung = Boden Mitte, 460 x 1130 */
const Closet: React.FC<{ x: number; y: number; s?: number; open?: number; id: string; children?: React.ReactNode }> = ({ x, y, s = 1, open = 0, id, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-240} y={-1140} width={480} height={1140} rx={12} fill="#5a3420" />
    <defs>
      <clipPath id={id}>
        <rect x={-206} y={-1100} width={412} height={1070} />
      </clipPath>
    </defs>
    <rect x={-206} y={-1100} width={412} height={1070} fill="#0a060c" />
    <g clipPath={`url(#${id})`}>{children}</g>
    <g transform={`translate(-206 0) scale(${1 - open} 1)`}>
      <rect y={-1100} width={412} height={1070} fill="#b87848" />
      <rect x={52} y={-1040} width={308} height={420} fill="#a0643a" />
      <rect x={52} y={-540} width={308} height={450} fill="#a0643a" />
      <circle cx={376} cy={-580} r={22} fill="#f0c04a" />
    </g>
  </g>
);

/* ---------- Szenen ---------- */

/* 1 – "Zum Geburtstag bekam ich ein altes Puppenhaus." */
const D01: React.FC<SceneProps> = ({ f, dur }) => {
  const p = ease(lerp(f, [2, 16], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.1} portrait>
      <Room id="d1" day />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${i * 190 - 10} 90 h150 l-75 130 Z`} fill={["#ff5a8a", "#ffe08a", "#5ac0f0"][i % 3]} />
      ))}
      <path d="M-20 86 Q540 150 1100 86" stroke="#fff" strokeWidth={8} fill="none" />
      <DollHouse x={720} y={1700} s={0.6 + 0.12 * p} bow glow />
      <Character x={270} y={1610} s={1.75} f={f} expr="happy" look={0.8} {...LINA} armR={{ s: 70 + 8 * Math.sin(f / 5), e: 20 }} />
      {Array.from({ length: 44 }).map((_, i) => {
        const y = (random("cy" + i) * 1900 + f * (6 + random("cv" + i) * 7)) % 1960;
        return <rect key={i} x={random("cx" + i) * 1080 + Math.sin(f / 9 + i) * 20} y={y} width={18} height={28} fill={["#ff5a8a", "#ffe08a", "#5ac0f0", "#7ae08a"][i % 4]} transform={`rotate(${f * 6 + i * 40} ${random("cx" + i) * 1080} ${y})`} />;
      })}
    </Stage>
  );
};

/* 2 – "Es sah genauso aus wie unser echtes Haus."  Oben echt, unten Spielzeug */
const D02: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.3, dur * 0.55], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.05} portrait>
      <Grad id="d2" a="#5ab4f0" b="#c8ecff" />
      <circle cx={900} cy={170} r={80} fill="#ffe08a" />
      {[[180, 220], [760, 330]].map(([x, y], i) => (
        <path key={i} d={`M${x + f * 0.5} ${y} q20 -60 80 -50 q50 -60 110 -10 q70 -10 70 60 Z`} fill="#fff" opacity={0.85} />
      ))}
      <rect y={800} width={1080} height={1140} fill="#6ac06a" />
      <path d="M470 840 H610 L760 1920 H320 Z" fill="#e8d8b0" />
      <Facade x={540} y={850} s={0.64} />
      <g transform={`translate(0 ${(1 - t) * 1000})`}>
        <rect y={1010} width={1080} height={920} fill="#8a6ad0" />
        <rect y={1010} width={1080} height={16} fill="#f4e6d0" />
        <rect y={1800} width={1080} height={130} fill="#b87848" />
        <Facade x={540} y={1815} s={0.64} toy />
      </g>
    </Stage>
  );
};

/* 3 – "Darin lagen drei Puppen: Mama, Papa und ich." */
const D03: React.FC<SceneProps> = ({ f, dur }) => {
  const pop = (k: number) => {
    const t = lerp(f, [dur * (0.42 + k * 0.15), dur * (0.42 + k * 0.15) + 8], [0, 1]);
    return t <= 0 ? 0 : 1 + 0.35 * Math.sin(t * Math.PI) - (1 - t);
  };
  return (
    <Stage f={f} dur={dur} zoom={0.07} portrait>
      <Room id="d3" day />
      <DollHouse x={1000} y={1820} s={2.3}>
        {(["mama", "papa", "ich"] as Who[]).map((w, i) => (
          <Doll key={w} who={w} x={-310 + i * 108} y={-34} s={1.35 * Math.max(0, pop(i))} />
        ))}
      </DollHouse>
      <Glow x={540} y={1350} r={520} color="#ffe08a" o={0.22} big />
    </Stage>
  );
};

/* 4 – "Nachts lief die Papa-Puppe plötzlich in die Küche." */
const D04: React.FC<SceneProps> = ({ f, dur }) => {
  const t = lerp(f, [dur * 0.22, dur * 0.88], [0, 1]);
  const seg = [[250, -450], [60, -450], [60, -50], [215, -50]];
  const u = Math.min(2.999, t * 3);
  const i = Math.floor(u);
  const k = u - i;
  const px = seg[i][0] + (seg[i + 1][0] - seg[i][0]) * k;
  const py = seg[i][1] + (seg[i + 1][1] - seg[i][1]) * k - (i === 1 ? 0 : Math.abs(Math.sin(t * 28)) * 22);
  const moving = t > 0 && t < 1;
  return (
    <Stage f={f} dur={dur} zoom={0.08} portrait>
      <Room id="d4" />
      <LightRays x={200} y={-60} w={260} len={1900} angle={-20} color="#9fc0ff" o={0.16} />
      <DollHouse x={540} y={1530} s={1.16} night={0}>
        <rect x={-390} y={-800} width={780} height={780} fill="#0a0a2a" opacity={0.45} />
        <Doll who="mama" x={150} y={-520} s={0.9} rot={-90} />
        <Doll who="ich" x={-190} y={-450} s={1.1} />
        <Glow x={px} y={py - 80} r={130} color="#ffe08a" o={0.55} />
        <Doll who="papa" x={px} y={py} s={1.15} rot={moving ? Math.sin(t * 28) * 12 : 0} />
      </DollHouse>
      <LinaBack x={250} y={2370} s={1.5} f={f} />
      <Dark o={0.16} />
    </Stage>
  );
};

/* 5 – "Sekunden später hörte ich Papa unten am Kühlschrank." */
const D05: React.FC<SceneProps> = ({ f, dur }) => {
  const o = ease(lerp(f, [dur * 0.4, dur * 0.62], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.1} portrait>
      <Grad id="d5" a="#2a4a5a" b="#3a6470" />
      {Array.from({ length: 40 }).map((_, i) => (
        <rect key={i} x={(i % 5) * 220 + 4} y={Math.floor(i / 5) * 190 + 4} width={212} height={182} rx={8} fill="#fff" opacity={0.04} />
      ))}
      <rect y={1540} width={1080} height={380} fill="#2a3040" />
      <rect x={620} y={360} width={420} height={1190} rx={30} fill="#c8d0e0" />
      <rect x={650} y={760} width={360} height={760} fill={o > 0 ? "#fff8dc" : "#c8d0e0"} />
      {o > 0 && (
        <g>
          {[960, 1160, 1350].map((y) => (
            <rect key={y} x={650} y={y} width={360} height={12} fill="#a8b4c8" />
          ))}
          <rect x={680} y={860} width={60} height={100} rx={10} fill="#e8f4ff" />
          <rect x={770} y={890} width={110} height={70} fill="#f0c04a" />
          <circle cx={940} cy={920} r={38} fill="#d8433f" />
          <rect x={700} y={1080} width={130} height={80} rx={12} fill="#e88a5a" />
          <path d="M880 1160 v-90 q30 -40 60 0 v90 Z" fill="#5ac07a" />
        </g>
      )}
      <g transform={`translate(1020 0) scale(${-(1 - o * 1.25)} 1)`}>
        <rect y={740} width={380} height={800} rx={20} fill="#eef2f8" />
        <path d="M340 860 V1060" stroke="#8a94a8" strokeWidth={22} strokeLinecap="round" />
      </g>
      <rect x={640} y={380} width={380} height={340} rx={20} fill="#eef2f8" />
      <path d="M680 520 V660" stroke="#8a94a8" strokeWidth={22} strokeLinecap="round" />
      <Glow x={780} y={1100} r={640} color="#fff4c0" o={0.55 * o} big />
      <Character x={370} y={1740} s={1.85} f={f} expr={o > 0.5 ? "happy" : "tired"} look={0.9} lookY={0.4} {...PAPA} armR={{ s: 66, e: 10 }} />
      <Dark o={0.22 * (1 - o)} />
    </Stage>
  );
};

/* 6 – "Dann entdeckte ich eine vierte Puppe."  Im Puppenzimmer geht der Schrank auf */
const D06: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.12} portrait>
    <Room id="d6" />
    <DollHouse x={1000} y={2560} s={2.3} closet={ease(lerp(f, [dur * 0.4, dur * 0.8], [0, 1]))} inCloset>
      <rect x={-390} y={-800} width={245} height={380} fill="#0a0a2a" opacity={0.3} />
      <Doll who="ich" x={-250} y={-448} s={1.25} />
    </DollHouse>
    <Dark o={0.24} />
    <Glow x={810} y={1330} r={330} color="#c8d4ff" o={0.22} big />
  </Stage>
);

/* 7 – "Sie stand in meinem Kleiderschrank." */
const D07: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.3} portrait>
    <DollHouse x={950} y={4090} s={4.6} closet={0.95} inCloset />
    <Dark o={0.34} />
    <rect x={-10} width={1100} height={1920} fill="#0a0a2a" opacity={0.12 + 0.1 * Math.sin(f / 5)} />
  </Stage>
);

/* 8 – "Langsam drehte ich mich zu meinem echten Schrank um." */
const D08: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.1, dur * 0.75], [-1, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.14} portrait>
      <Room id="d8" />
      <Closet x={790} y={1560} id="d8c" />
      <LightRays x={200} y={-60} w={260} len={1900} angle={-20} color="#9fc0ff" o={0.14} />
      <Character x={330} y={1860} s={2.1} f={f} shadow={false} expr={t > 0.5 ? "shocked" : "worried"} look={t} {...LINA} />
      <Dark o={0.26} />
    </Stage>
  );
};

/* 9 – "Die Tür ging einen Spalt auf." */
const D09: React.FC<SceneProps> = ({ f, dur }) => {
  const o = 0.42 * ease(lerp(f, [dur * 0.12, dur * 0.8], [0, 1]));
  const h = ease(lerp(f, [dur * 0.55, dur * 0.8], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.24} portrait>
      <Room id="d9" />
      <Closet x={540} y={1800} s={1.45} open={o} id="d9c">
        <Character x={125} y={-20} s={1.5} f={f} silhouette="#000" hairStyle="short" shadow={false} />
        <GlowEyes x={125} y={-20} s={1.5} o={lerp(f, [dur * 0.62, dur * 0.76], [0, 1])} />
      </Closet>
      {/* Finger um die Türkante */}
      <g transform={`translate(${241 + 597 * (1 - o) + 40 * (1 - h)} 1130)`} opacity={h}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={-88 + Math.abs(i - 1) * 10} y={i * 52} width={130} height={36} rx={18} fill={BLACK} />
        ))}
      </g>
      <Dark o={0.34} />
    </Stage>
  );
};

/* 10 – "Ich packte die Puppe und warf sie aus dem Fenster." */
const D10: React.FC<SceneProps> = ({ f, dur }) => {
  const t = lerp(f, [dur * 0.45, dur * 0.8], [0, 1]);
  const px = 560 + (150 - 560) * t;
  const py = 1010 - 1500 * t * (1 - t) - 400 * t;
  const thrown = f > dur * 0.45;
  return (
    <Stage f={f} dur={dur} zoom={0.08} portrait>
      <Room id="d10" />
      <rect x={40} y={260} width={470} height={620} fill="#0a1438" />
      <Stars f={f} n={14} h={800} seed="d10" />
      <circle cx={400} cy={390} r={50} fill="#e9f0ff" />
      <rect x={40} y={260} width={470} height={620} fill="none" stroke="#f4e6d0" strokeWidth={26} />
      <path d="M510 270 L640 330 V840 L510 870 Z" fill="#a8c8f0" opacity={0.35} stroke="#f4e6d0" strokeWidth={16} />
      <path d={`M30 230 Q${120 + 40 * Math.sin(f / 8)} 560 ${30 + 60 * Math.sin(f / 8)} 960 H-40 V230 Z`} fill="#ff9ac0" />
      <Character x={740} y={1720} s={1.9} f={f} shadow={false} rot={thrown ? -9 : 6} expr="determined" look={-1} {...LINA} armL={{ s: thrown ? 104 : 150, e: thrown ? 4 : 40 }} />
      <g opacity={t >= 1 ? 0 : 1}>
        {thrown && [1, 2, 3].map((i) => {
          const q = Math.max(0, t - i * 0.07);
          return <circle key={i} cx={560 - 410 * q} cy={930 - 1500 * q * (1 - q) - 400 * q} r={34 - i * 7} fill="#c8d4ff" opacity={0.3 - i * 0.07} />;
        })}
        <Doll who="x" x={px} y={py} s={1.5 - 0.5 * t} rot={thrown ? -t * 620 : Math.sin(f) * 5} />
      </g>
      <Dark o={0.16} />
    </Stage>
  );
};

/* 11 – "Draußen schrie jemand, und mein Schrank war leer." */
const D11: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = Math.round(dur * 0.48);
  if (f >= cut) {
    const g = f - cut;
    return (
      <Stage f={g} dur={dur - cut} zoom={0.1} portrait>
        <Room id="d11b" />
        <Closet x={620} y={1640} s={1.2} open={ease(lerp(g, [0, 8], [0.4, 0.86]))} id="d11c">
          <path d="M-206 -1020 H206" stroke="#8a94a8" strokeWidth={14} />
          {[["#ff9ac0", -110], ["#5ac0f0", 0], ["#f0c04a", 110]].map(([c, x]) => (
            <path key={x} d={`M${(x as number) - 46} -960 L${x} -1010 L${(x as number) + 46} -960 L${(x as number) + 56} -560 H${(x as number) - 56} Z`} fill={c as string} />
          ))}
        </Closet>
        <Character x={200} y={1840} s={1.35} f={f} expr="neutral" look={1} {...LINA} />
        <Dark o={0.12} />
      </Stage>
    );
  }
  const k = Math.min(1, f / 7);
  return (
    <Stage f={f} dur={cut} zoom={0.08} portrait>
      <Grad id="d11" a="#060a24" b="#2a3a78" />
      <Stars f={f} n={40} h={600} seed="d11" />
      <rect y={1320} width={1080} height={600} fill="#1f4a3a" />
      <Facade x={700} y={1380} s={0.92} lit={false} />
      <Glow x={488} y={790} r={170} color="#ffd880" o={0.6} />
      <rect x={401} y={690} width={175} height={202} fill="#ffd880" stroke="#8a5434" strokeWidth={14} />
      <g transform={`translate(${470 - 60 * k} ${900 + 800 * k * k}) rotate(${-200 + 110 * k})`}>
        <Character x={0} y={250} s={0.95} f={f} silhouette={BLACK} hairStyle="short" shadow={false} pose="armsUp" />
      </g>
      {[[110, 1690], [330, 1760], [560, 1700]].map(([x, y]) => (
        <path key={x} d={`M${x - 170} ${y + 60} q-10 -130 100 -120 q50 -80 130 -10 q120 -20 110 130 Z`} fill="#17382c" />
      ))}
      {f > 6 && (
        <text x={330} y={420} textAnchor="middle" fontFamily="Bebas Neue" fontSize={250} fill="#fff" transform={`rotate(${-8 + Math.sin(f * 2.1) * 2} 330 400)`}>
          AAAH!
        </text>
      )}
    </Stage>
  );
};

/* 12 – "Erleichtert schaute ich wieder ins Puppenhaus." */
const D12: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.12} portrait>
    <Room id="d12" />
    <LightRays x={200} y={-60} w={260} len={1900} angle={-20} color="#9fc0ff" o={0.14} />
    <DollHouse x={730} y={1720} s={0.72} glow>
      <Doll who="ich" x={-190} y={-450} s={1.1} />
      <Doll who="papa" x={215} y={-50} s={1.1} />
      <Doll who="mama" x={150} y={-520} s={0.9} rot={-90} />
    </DollHouse>
    <Character x={270} y={1640} s={1.8} f={f} expr="happy" look={0.9} lookY={0.8} {...LINA} />
    <Dark o={0.14} />
  </Stage>
);

/* 13 – "Die kleine Puppe von mir starrte nach oben." */
const D13: React.FC<SceneProps> = ({ f, dur }) => {
  const up = ease(lerp(f, [dur * 0.45, dur * 0.62], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.22} portrait>
      <DollHouse x={1320} y={3420} s={3.6}>
        <rect x={-390} y={-800} width={380} height={380} fill="#0a0a2a" opacity={0.3} />
        <Doll who="ich" x={-216} y={-440} s={1.9} up={up} />
      </DollHouse>
      <Glow x={540} y={300} r={520} color="#fff" o={0.3 * up} big />
      <Dark o={0.2} />
    </Stage>
  );
};

/* 14 – "Da hob jemand das Dach von unserem Haus ab."  Riesige Puppe schaut herein */
const D14: React.FC<SceneProps> = ({ f, dur }) => {
  const end = dur - 42;
  const t = ease(lerp(f, [end * 0.35, end + 6], [0, 1]));
  const eye = lerp(f, [end + 2, end + 10], [0, 1]);
  const hand = ease(lerp(f, [end + 14, dur - 7], [0, 1]));
  const shake = t > 0 && t < 1 ? Math.sin(f * 2.7) * 7 : 0;
  const top = 640 * t;
  return (
    <Stage f={f} dur={dur} zoom={0.06} portrait>
      <g transform={`translate(${shake} ${shake * 0.5})`}>
        {/* Himmel und Riesengesicht über der Wand */}
        <rect x={-40} y={-60} width={1160} height={900} fill="#2a1a4a" />
        <Glow x={540} y={260} r={760} color="#ffcf9a" o={0.6} big />
        <g transform={`translate(540 ${860 - 640 * eye}) rotate(${Math.sin(f / 20) * 2})`}>
          <path d="M-560 120 Q-600 -560 0 -580 Q600 -560 560 120 Q520 640 0 640 Q-520 640 -560 120 Z" fill="#5a2a1c" />
          <path d="M-450 60 Q-450 -420 0 -430 Q450 -420 450 60 Q430 520 0 540 Q-430 520 -450 60 Z" fill="#f4dcc4" />
          <path d="M-460 -20 Q-440 -450 0 -450 Q440 -450 460 -20 Q240 -260 -460 -20 Z" fill="#5a2a1c" />
          {[-190, 190].map((d) => (
            <g key={d}>
              <circle cx={d} cy={90} r={118} fill="#14101c" />
              <circle cx={d} cy={90} r={92} fill="none" stroke="#3a3048" strokeWidth={12} />
              {[[-26, -26], [26, -26], [-26, 26], [26, 26]].map(([a, b]) => (
                <circle key={`${a}${b}`} cx={d + a} cy={90 + b} r={14} fill="#6a5a80" />
              ))}
              <circle cx={d + 44} cy={44} r={16} fill="#fff" />
            </g>
          ))}
          <path d="M120 -330 L70 -210 L130 -150 L90 -60" stroke="#8a6a5a" strokeWidth={9} fill="none" />
          <path d="M-190 300 Q0 440 190 300" stroke="#8a2430" strokeWidth={26} fill="none" strokeLinecap="round" />
          {[-130, -65, 0, 65, 130].map((d) => (
            <path key={d} d={`M${d} ${340 - (d * d) / 420} v64`} stroke="#3a1a24" strokeWidth={9} strokeLinecap="round" transform={`translate(0 ${-10})`} />
          ))}
        </g>
        {/* Zimmerwand, oben offen */}
        <g>
          <rect x={-40} y={top} width={1160} height={1500 - top} fill="#4a3688" />
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={i * 130 + 20} y={top} width={42} height={1500 - top} fill="#fff" opacity={0.05} />
          ))}
          <rect x={-40} y={top - 26} width={1160} height={30} fill="#f4e6d0" />
          <rect x={-40} y={1500} width={1160} height={460} fill="#5a3a40" />
          <rect x={-40} y={1482} width={1160} height={22} fill="#8a7ab8" />
        </g>
        {/* Dach fährt nach oben weg */}
        <g transform={`translate(0 ${-760 * t})`}>
          <rect x={-40} y={-900} width={1160} height={900} fill="#a8383e" />
          <rect x={-40} y={-40} width={1160} height={44} fill="#7a2430" />
        </g>
        <path d={`M100 ${top} H980 L1160 1960 H-80 Z`} fill="#fff4d8" opacity={0.2 * t} />
        <DollHouse x={830} y={1690} s={0.42} />
        <Character x={400} y={1900} s={1.32} f={f} expr={t > 0.1 ? "shocked" : "worried"} lookY={-1} {...LINA} />
        {/* Riesenhand greift herunter */}
        <g transform={`translate(${470 + 60 * (1 - hand)} ${-900 + 1500 * hand})`}>
          <path d="M-60 -900 H260 V120 H-60 Z" fill="#e8c8ac" />
          <rect x={-150} y={60} width={130} height={420} rx={65} fill="#f4dcc4" stroke="#c89c80" strokeWidth={8} transform="rotate(14 -90 60)" />
          <rect x={40} y={100} width={120} height={440} rx={60} fill="#f4dcc4" stroke="#c89c80" strokeWidth={8} />
          <rect x={170} y={70} width={120} height={400} rx={60} fill="#f4dcc4" stroke="#c89c80" strokeWidth={8} transform="rotate(-10 230 70)" />
        </g>
      </g>
      <Dark o={0.1} />
      <rect width={1080} height={1920} fill="#000" opacity={f > dur - 6 ? 1 : 0} />
    </Stage>
  );
};

export const SCENES = [D01, D02, D03, D04, D05, D06, D07, D08, D09, D10, D11, D12, D13, D14];
