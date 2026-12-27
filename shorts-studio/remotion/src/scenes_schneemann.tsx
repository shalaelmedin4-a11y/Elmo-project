/* Der Schneemann – Horrorgeschichte, nativ im Hochformat (1080x1920). */
import React from "react";
import { random } from "remotion";
import { Character, Glow, Head, LightRays, SceneProps, Stage, Stars, ease, lerp } from "./kit";
import { Grad } from "./helpers_portrait";
import { Dark } from "./scenes_klassenfoto";
import { GlowEyes } from "./scenes_licht_2347";

type P = React.ComponentProps<typeof Character>;
const MIA: Partial<P> = { skin: "light", hair: "#e0a840", hairStyle: "long", shirt: "#e0609a", pants: "#5a3a7a" };
const TIM: Partial<P> = { skin: "light", hair: "#5a3420", hairStyle: "short", shirt: "#3f9a6a", pants: "#2a3a5a" };
const MUM: Partial<P> = { skin: "light", hair: "#8a3a22", hairStyle: "long", shirt: "#3a7ab0", pants: "#3a2f4a" };
const SKIN = "#ffc9a8";
const BLACK = "#05060d";
const RED = "#d8332f";

/** Schneemann, Ursprung = Boden, Kopfmitte = y-570*s, Hals = y-480*s */
const Snowman: React.FC<{ x: number; y: number; s: number; evil?: number; tag?: boolean; crack?: number; f?: number; tap?: number }> = ({ x, y, s, evil = 0, tag, crack = 0, f = 0, tap = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cy={-4} rx={200} ry={26} fill="#1a2650" opacity={0.35} />
    <path d="M110 -390 L250 -500 M205 -465 L216 -530 M222 -478 L276 -470" stroke="#4a2c1c" strokeWidth={13} strokeLinecap="round" fill="none" transform={`rotate(${tap} 110 -390)`} />
    <path d="M-110 -390 L-250 -470 M-200 -442 L-226 -500 M-215 -450 L-268 -430" stroke="#4a2c1c" strokeWidth={13} strokeLinecap="round" fill="none" />
    {[[-150, 172], [-375, 128]].map(([cy, r]) => (
      <g key={cy}>
        <circle cy={cy} r={r} fill="#e6eefc" />
        <path d={`M${r * 0.35} ${cy - r * 0.93} A${r} ${r} 0 0 1 ${r * 0.35} ${cy + r * 0.93} A${r * 1.25} ${r * 1.25} 0 0 0 ${r * 0.35} ${cy - r * 0.93} Z`} fill="#a9bce6" />
      </g>
    ))}
    {[-350, -200, -130].map((cy) => (
      <circle key={cy} cx={-6} cy={cy} r={14} fill="#1a1a2a" />
    ))}
    <circle cy={-570} r={96} fill="#f0f5ff" />
    <path d="M34 -660 A96 96 0 0 1 34 -480 A120 120 0 0 0 34 -660 Z" fill="#b4c6ea" />
    {crack > 0 && (
      <g opacity={crack}>
        <path d="M-70 -604 L-48 -630 L-22 -616 L4 -632 L30 -618 L56 -630 L74 -598 L60 -566 L30 -572 L10 -556 L-16 -572 L-46 -560 Z" fill={SKIN} stroke="#8fa4d4" strokeWidth={5} strokeLinejoin="round" />
        {[-34, 34].map((d) => (
          <g key={d}>
            <ellipse cx={d} cy={-594} rx={19} ry={f % 50 < 4 ? 2 : 22} fill="#fff" />
            <circle cx={d + Math.sin(f / 9) * 5} cy={-592} r={f % 50 < 4 ? 0 : 10} fill="#2a1a14" />
          </g>
        ))}
        <path d="M-50 -556 L-66 -520 L-54 -500 M58 -562 L72 -530" stroke="#8fa4d4" strokeWidth={5} fill="none" />
      </g>
    )}
    {crack < 0.5 && [-34, 34].map((d) => (
      <g key={d}>
        <circle cx={d} cy={-592} r={13 + evil * 5} fill={BLACK} />
        {evil > 0 && <circle cx={d + 3} cy={-595} r={3} fill="#fff" opacity={evil} />}
      </g>
    ))}
    <path d="M-6 -580 L-78 -556 L-4 -552 Z" fill="#f08a2a" />
    {[-44, -24, 0, 24, 44].map((d) => (
      <circle key={d} cx={d} cy={-520 - (d * d) / (evil ? 60 : 130)} r={6.5} fill="#1a1a2a" />
    ))}
    {/* Zylinder */}
    <rect x={-96} y={-664} width={192} height={20} rx={9} fill="#1c1a2c" />
    <rect x={-62} y={-776} width={124} height={118} rx={8} fill="#26233a" />
    <rect x={-62} y={-690} width={124} height={24} fill="#6a2a3a" />
    {/* Schal */}
    <path d="M22 -486 L92 -486 L104 -300 L34 -296 Z" fill="#b8282a" />
    {[-340, -400].map((yy) => (
      <path key={yy} d={`M${yy === -340 ? 32 : 28} ${yy} l70 -3`} stroke="#fff4e0" strokeWidth={14} opacity={tag ? 0 : 1} />
    ))}
    {[40, 56, 72, 88].map((xx) => (
      <path key={xx} d={`M${xx} -298 v20`} stroke="#b8282a" strokeWidth={8} />
    ))}
    <path d="M-88 -506 Q0 -456 88 -506 L94 -472 Q0 -418 -94 -472 Z" fill={RED} />
    {tag && (
      <g transform="translate(66 -368) rotate(-3)">
        <rect x={-31} y={-34} width={62} height={56} rx={6} fill="#fff4e0" />
        <text y={14} textAnchor="middle" fontFamily="Bebas Neue" fontSize={48} fill={RED}>
          TIM
        </text>
      </g>
    )}
  </g>
);

const Snow: React.FC<{ f: number; n?: number; k?: number; o?: number }> = ({ f, n = 60, k = 1, o = 0.8 }) => (
  <g fill="#fff">
    {Array.from({ length: n }).map((_, i) => {
      const v = 2 + random("sv" + i) * 4;
      const y = (random("sy" + i) * 2000 + f * v * k) % 2000;
      return <circle key={i} cx={random("sx" + i) * 1160 - 40 + Math.sin(f / 22 + i) * 22} cy={y - 40} r={(3 + random("sr" + i) * 7) * k} opacity={o * (0.4 + 0.6 * random("so" + i))} />;
    })}
  </g>
);

/** Garten: Zaun hinten, Schaukel rechts vorn; t: 0 = Dämmerung, 1 = Nacht */
const Garden: React.FC<{ f: number; id: string; night?: boolean; swing?: boolean }> = ({ f, id, night, swing = true }) => (
  <g>
    <Grad id={id} a={night ? "#060a24" : "#2a3a7a"} b={night ? "#243468" : "#d88a8a"} />
    <Stars f={f} n={night ? 60 : 16} h={500} seed={id} />
    {night && <circle cx={250} cy={210} r={74} fill="#e9f0ff" />}
    {[[80, 1], [930, 1.2], [700, 0.8]].map(([x, k]) => (
      <g key={x} transform={`translate(${x} 690) scale(${k})`} fill={night ? "#101a3c" : "#3a3f6e"}>
        <path d="M-130 0 L0 -210 L130 0 Z M-105 -100 L0 -300 L105 -100 Z M-76 -200 L0 -380 L76 -200 Z" />
        <path d="M-40 -310 L0 -380 L40 -310 Q0 -330 -40 -310 Z" fill={night ? "#7f95d0" : "#dfe6fa"} />
      </g>
    ))}
    {Array.from({ length: 13 }).map((_, i) => (
      <path key={i} d={`M${i * 90 - 20} 740 V580 L${i * 90 + 8} 548 L${i * 90 + 36} 580 V740 Z`} fill={night ? "#3a3050" : "#7a5a5a"} />
    ))}
    <rect y={630} width={1080} height={20} fill={night ? "#2c2442" : "#64484a"} />
    <path d="M0 730 Q270 690 540 726 T1080 716 V1920 H0 Z" fill={night ? "#7288c4" : "#b9c4e8"} />
    <path d="M0 1120 Q360 1040 700 1130 T1080 1110 V1920 H0 Z" fill={night ? "#8ea3da" : "#d3dbf4"} />
    {swing && (
      <g stroke={night ? "#4a2a3a" : "#8a4a3a"} strokeWidth={24} strokeLinecap="round" fill="none">
        <path d="M700 1330 L760 640 L800 1330 M990 1330 L1010 640 L1070 1330 M750 640 H1030" />
        <g transform={`rotate(${Math.sin(f / 15) * 7} 890 640)`} strokeWidth={8}>
          <path d="M840 640 V1140 M940 640 V1140" />
          <path d="M826 1144 H954" strokeWidth={22} />
        </g>
      </g>
    )}
  </g>
);

/** Fensterrahmen von innen + Uhr */
const Pane: React.FC<{ time?: string; cross?: boolean }> = ({ time, cross = true }) => (
  <g>
    <path d="M-40 -40 H1120 V1960 H-40 Z M70 90 V1560 H1010 V90 Z" fillRule="evenodd" fill="#241d44" />
    <path d="M70 90 V1560 H1010 V90 Z" fill="none" stroke="#efe8ff" strokeWidth={30} />
    {cross && <path d="M540 90 V1560" stroke="#efe8ff" strokeWidth={22} />}
    <rect x={20} y={1560} width={1040} height={50} rx={10} fill="#d8cdf0" />
    <path d="M86 106 L300 106 L86 420 Z M994 1544 L800 1544 L994 1240 Z" fill="#fff" opacity={0.12} />
    {time && (
      <g transform="translate(540 1740)">
        <rect x={-190} y={-100} width={380} height={190} rx={30} fill="#0c0a18" stroke="#4a4270" strokeWidth={10} />
        <text y={58} textAnchor="middle" fontFamily="Bebas Neue" fontSize={170} fill="#ff5a48">
          {time}
        </text>
      </g>
    )}
  </g>
);

const Room: React.FC<{ id: string; lit?: boolean }> = ({ id, lit }) => (
  <g>
    <Grad id={id} a={lit ? "#c88a68" : "#141a40"} b={lit ? "#e8b078" : "#2a2a5e"} />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 130 + 20} width={46} height={1560} fill="#fff" opacity={0.04} />
    ))}
    <rect y={1560} width={1080} height={360} fill={lit ? "#7a4a34" : "#17163a"} />
  </g>
);

/** Kleines Fenster in den Garten */
const Look: React.FC<{ x: number; y: number; w: number; h: number; id: string; children?: React.ReactNode }> = ({ x, y, w, h, id, children }) => (
  <g>
    <defs>
      <clipPath id={id + "c"}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id}c)`}>
      <rect x={x} y={y} width={w} height={h} fill="#16224e" />
      <rect x={x} y={y + h * 0.66} width={w} height={h} fill="#8ea3da" />
      {children}
    </g>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#d8cdf0" strokeWidth={22} />
    <rect x={x - 34} y={y + h} width={w + 68} height={28} rx={8} fill="#c4b8e4" />
  </g>
);

/** Mia von hinten mit langen Haaren */
const MiaBack: React.FC<Partial<P> & { x: number; y: number; s: number }> = ({ x, y, s, ...p }) => (
  <g>
    <Character x={x} y={y} s={s} back {...MIA} {...p} />
    <g transform={`translate(${x} ${y - 540 * s}) scale(${s})`}>
      <path d="M-104 -10 Q-104 -112 0 -112 Q104 -112 104 -10 L112 170 Q60 196 0 188 Q-60 196 -112 170 Z" fill="#e0a840" />
      <path d="M-50 40 Q-58 110 -52 178 M0 60 V184 M50 40 Q58 110 52 178" stroke="#b8842a" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.6} />
    </g>
  </g>
);

/* ---------- Szenen ---------- */

/* 1 – "Gestern stand ein Schneemann in unserem Garten." */
const S01: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.12} portrait>
    <Garden f={f} id="s1" swing={false} />
    <Snowman x={540} y={1730} s={1.7} />
    <Snow f={f} />
  </Stage>
);

/* 2 – "Niemand aus meiner Familie hatte ihn gebaut." */
const S02: React.FC<SceneProps> = ({ f, dur }) => {
  const no = Math.sin(f / 4);
  return (
    <Stage f={f} dur={dur} zoom={0.07} portrait>
      <Garden f={f} id="s2" swing={false} />
      <Snowman x={540} y={1130} s={0.98} />
      <Character x={215} y={1790} s={1.02} f={f} expr="worried" look={no} {...TIM} />
      <Character x={865} y={1790} s={1.16} f={f} expr="neutral" look={-no} {...MUM} />
      <Character x={540} y={1850} s={1.06} f={f} expr="worried" look={no} {...MIA} />
      <Snow f={f} />
    </Stage>
  );
};

/* 3 – "Am Abend stand er noch ganz hinten am Zaun." */
const S03: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.05} portrait>
    <Garden f={f} id="s3" night />
    <Glow x={300} y={620} r={210} color="#dfe8ff" o={0.35} big />
    <Snowman x={300} y={810} s={0.5} />
    <Snow f={f} o={0.6} />
    <Pane time="20:00" />
  </Stage>
);

/* 4 – "Um Mitternacht stand er plötzlich neben der Schaukel."  Springt beim Flackern nach vorn */
const S04: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = Math.round(dur * 0.42);
  const near = f >= cut;
  const dark = Math.max(0, 1 - Math.abs(f - cut) / 3);
  return (
    <Stage f={f} dur={dur} zoom={0.08} portrait>
      <Garden f={f} id="s4" night />
      {near ? <Snowman x={385} y={1440} s={1.2} evil={0.6} /> : <Snowman x={300} y={810} s={0.5} />}
      <Snow f={f} o={0.6} />
      <Dark o={dark} c="#000" />
      <Pane time="00:00" />
    </Stage>
  );
};

/* 5 – "Im Schnee gab es keine einzige Spur."  Taschenlampe sucht */
const S05: React.FC<SceneProps> = ({ f, dur }) => {
  const t = lerp(f, [0, dur], [0, 1]);
  const lx = 540 + Math.sin(t * 6) * 300;
  const ly = 1500 - t * 900;
  return (
    <Stage f={f} dur={dur} zoom={0.06} portrait>
      <Grad id="s5" a="#8ea3da" b="#6a80bc" />
      {[[200, 700], [760, 980], [330, 1300], [820, 1560], [560, 420]].map(([x, y], i) => (
        <path key={i} d={`M${x - 170} ${y} Q${x} ${y - 46} ${x + 170} ${y}`} stroke="#a8baea" strokeWidth={14} fill="none" strokeLinecap="round" />
      ))}
      <ellipse cx={770} cy={1590} rx={190} ry={70} fill="#5a70ac" />
      <ellipse cx={770} cy={1602} rx={170} ry={56} fill="#7288c4" />
      <Snowman x={400} y={780} s={0.95} evil={0.6} />
      <defs>
        <mask id="s5m">
          <rect x={-200} y={-200} width={1500} height={2400} fill="#fff" />
          <ellipse cx={lx} cy={ly} rx={330} ry={270} fill="#000" filter="url(#blur20)" />
        </mask>
      </defs>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#070a20" opacity={0.7} mask="url(#s5m)" />
      <ellipse cx={lx} cy={ly} rx={300} ry={240} fill="#fff4c8" opacity={0.28} filter="url(#blur20)" />
      <Snow f={f} o={0.6} />
    </Stage>
  );
};

/* 6 – "Ich machte das Licht aus und schaute noch einmal raus."  Hinter mir: die Stelle ist leer */
const S06: React.FC<SceneProps> = ({ f, dur }) => {
  const lit = f < dur * 0.36;
  const here = f < dur * 0.72;
  return (
    <Stage f={f} dur={dur} zoom={0.1} portrait>
      <Room id={lit ? "s6a" : "s6b"} lit={lit} />
      <Look x={520} y={210} w={470} h={600} id="s6">
        <path d="M850 690 L880 400 L905 690 M960 690 L980 400 M870 400 H1000" stroke="#4a2a3a" strokeWidth={12} fill="none" />
        {here && <Snowman x={690} y={740} s={0.5} evil={0.6} />}
        <Snow f={f} o={0.6} />
      </Look>
      <Character x={330} y={1870} s={2} f={f} shadow={false} expr={here ? "neutral" : "shocked"} look={lit ? 1 : 0.8} lookY={lit ? 0.6 : -0.6} {...MIA} armR={{ s: 62, e: 12 }} />
      <rect x={690} y={1480} width={330} height={440} rx={14} fill={lit ? "#6a4030" : "#1c1a44"} />
      {lit && <Glow x={855} y={1230} r={400} color="#ffe08a" o={0.7} big />}
      <rect x={842} y={1290} width={26} height={190} fill="#8a7050" />
      <path d="M770 1300 L805 1130 H905 L940 1300 Z" fill={lit ? "#fff0b0" : "#3a3466"} />
      <Dark o={lit ? 0 : 0.2} />
    </Stage>
  );
};

/* 7 – "Jetzt stand er direkt vor meinem Fenster." */
const S07: React.FC<SceneProps> = ({ f, dur }) => {
  const k = 1 + 0.14 * Math.exp(-f / 4);
  return (
    <Stage f={f} dur={dur} zoom={0.14} portrait>
      <g transform={`translate(540 600) scale(${k}) translate(-540 -600)`}>
        <Garden f={f} id="s7" night swing={false} />
        <Snowman x={540} y={2560} s={3.4} evil={1} f={f} />
        <Snow f={f} o={0.7} />
        {/* beschlagene Scheibe */}
        <ellipse cx={540} cy={820} rx={200 + 30 * Math.sin(f / 9)} ry={110} fill="#fff" opacity={0.16 + 0.08 * Math.sin(f / 9)} filter="url(#blur20)" />
        <Pane cross={false} />
      </g>
      <Dark o={0.16} />
    </Stage>
  );
};

/* 8 – "Und er trug den Schal von meinem Bruder." */
const S08: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.1, dur * 0.7], [0, 1]));
  const z = 1 + 0.5 * t;
  return (
    <Stage f={f} dur={dur} zoom={0.04} portrait>
      <g transform={`translate(540 ${1000 + 220 * t}) scale(${z}) translate(${-540 - 170 * t} ${-1000 - 100 * t})`}>
        <Garden f={f} id="s8" night swing={false} />
        <Snowman x={540} y={2400} s={3.4} evil={1} tag />
        <Snow f={f} o={0.6} />
      </g>
      <Dark o={0.14} />
    </Stage>
  );
};

/* 9 – "Ich rannte sofort in sein Zimmer." */
const S09: React.FC<SceneProps> = ({ f, dur }) => {
  const z = lerp(f, [0, dur], [1, 1.35]);
  return (
    <Stage f={f} dur={dur} zoom={0.02} portrait>
      <g transform={`translate(540 700) scale(${z}) translate(-540 -700)`}>
        <rect x={-200} y={-200} width={1500} height={2400} fill="#241d4e" />
        <path d="M0 0 H1080 L760 400 H320 Z" fill="#1a1540" />
        <path d="M320 1130 H760 L1080 1920 H0 Z" fill="#3a2f66" />
        <path d="M430 1130 H650 L860 1920 H220 Z" fill="#8a3a5a" />
        <path d="M320 400 V1130 M760 400 V1130" stroke="#15102e" strokeWidth={8} />
        <rect x={320} y={400} width={440} height={730} fill="#2e2660" />
        <rect x={400} y={480} width={280} height={650} fill="#e8d8b8" />
        <rect x={400} y={480} width={280} height={650} fill="none" stroke="#15102e" strokeWidth={16} />
        <rect x={450} y={580} width={180} height={104} rx={14} fill="#3f9a6a" />
        <text x={540} y={666} textAnchor="middle" fontFamily="Bebas Neue" fontSize={96} fill="#fff">
          TIM
        </text>
        <circle cx={648} cy={840} r={14} fill="#c89a3a" />
        {[[90, 420], [900, 420]].map(([x, y]) => (
          <rect key={x} x={x} y={y} width={90} height={150} fill="#4a3f86" />
        ))}
      </g>
      <MiaBack x={540 + Math.sin(f / 2.2) * 10} y={1900} s={1.45} f={f} pose="run" phase={f / 2.2} />
      <Dark o={0.14} />
    </Stage>
  );
};

/** Tims Bett; cover 0..1 = Decke hochgezogen */
const Bed: React.FC<{ cover?: number; eyes?: boolean }> = ({ cover = 0, eyes }) => {
  const x = 520 - 90 * cover;
  return (
    <g>
      <rect x={30} y={1060} width={64} height={680} rx={18} fill="#6a4030" />
      <rect x={60} y={1420} width={960} height={240} rx={36} fill="#7a4a36" />
      <rect x={100} y={1270} width={400} height={180} rx={70} fill="#dfe6ff" />
      <g transform="translate(300 1240) rotate(-80) scale(1.55)">
        <Head skin="light" hair="#5a3420" hairStyle="short" expr={eyes ? "neutral" : "sleep"} f={1} />
      </g>
      <path d={`M${x - 80} 1300 Q760 1180 1040 1310 V1640 H${x - 80} Z`} fill="#3a6ad8" />
      <path d={`M${x - 80} 1300 Q${x - 30} 1470 ${x - 80} 1640`} stroke="#6a94f0" strokeWidth={46} fill="none" />
      {[[640, 1420], [780, 1340], [900, 1480], [740, 1540]].map(([a, b]) => (
        <path key={a} d={`M${a - 24} ${b} h48 M${a} ${b - 24} v48 M${a - 16} ${b - 16} l32 32 M${a + 16} ${b - 16} l-32 32`} stroke="#a8c4ff" strokeWidth={7} strokeLinecap="round" />
      ))}
      <rect x={960} y={1220} width={64} height={520} rx={18} fill="#6a4030" />
    </g>
  );
};

/* 10 – "Mein Bruder lag im Bett und schlief." */
const S10: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.1} portrait>
    <Room id="s10" />
    <rect x={560} y={230} width={420} height={1330} fill="#ffdf98" />
    <rect x={560} y={230} width={420} height={1330} fill="none" stroke="#4a3f86" strokeWidth={24} />
    <Character x={770} y={1500} s={1.5} f={f} shadow={false} expr="worried" look={-1} lookY={0.8} {...MIA} />
    <LightRays x={770} y={1300} w={420} len={900} angle={30} color="#ffe6a0" o={0.25} />
    <Bed />
    {[0, 1, 2].map((i) => {
      const t = ((f + i * 16) % 48) / 48;
      return (
        <text key={i} x={250 + t * 110} y={1010 - t * 300} fontFamily="Bebas Neue" fontSize={70 + t * 70} fill="#c8d4ff" opacity={Math.sin(Math.PI * t)}>
          Z
        </text>
      );
    })}
    <Dark o={0.1} />
  </Stage>
);

/* 11 – "Ich war so froh und deckte ihn zu." */
const S11: React.FC<SceneProps> = ({ f, dur }) => {
  const c = ease(lerp(f, [dur * 0.4, dur * 0.8], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Room id="s11" />
      <Look x={90} y={220} w={330} h={420} id="s11w">
        <Snow f={f} o={0.6} />
      </Look>
      <Character x={690 - 50 * c} y={1500} s={1.5} f={f} rot={-6 * c} shadow={false} expr="happy" look={-1} lookY={1} {...MIA} armL={{ s: 50, e: -20 }} />
      <Glow x={600} y={900} r={500} color="#ffdf98" o={0.25} big />
      <Bed cover={c} />
      <Dark o={0.1} />
    </Stage>
  );
};

/* 12 – "Doch seine Hand war eiskalt und nass."  Hand hängt aus dem Bett und tropft */
const S12: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [0, dur * 0.4], [0, 1]));
  const c = lerp(f, [dur * 0.3, dur * 0.7], [0, 1]);
  const drip = (f % 22) / 22;
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Grad id="s12" a="#1c2250" b="#12122e" />
      <rect y={1520} width={1080} height={400} fill="#1e1a40" />
      <ellipse cx={470} cy={1700} rx={250 + 70 * c} ry={62 + 14 * c} fill="#5a86d8" opacity={0.75} />
      <ellipse cx={470} cy={1700} rx={60 + 160 * drip} ry={14 + 36 * drip} fill="none" stroke="#c8e0ff" strokeWidth={7} opacity={1 - drip} />
      {/* Arm */}
      <path d="M375 300 H565 V880 H375 Z" fill="#3f9a6a" />
      <path d="M505 300 H565 V880 H505 Z" fill="#000" opacity={0.14} />
      <path d="M375 880 H565 V920 H375 Z" fill="#2f7a52" />
      <rect x={405} y={915} width={130} height={180} fill="#a9c8ee" />
      <rect x={375} y={1050} width={190} height={200} rx={64} fill="#a9c8ee" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={378 + i * 47} y={1190} width={42} height={170 - Math.abs(i - 1.4) * 22} rx={21} fill="#a9c8ee" stroke="#86a8d8" strokeWidth={4} />
      ))}
      <rect x={545} y={1080} width={48} height={150} rx={24} fill="#a9c8ee" transform="rotate(-24 569 1090)" />
      <path d="M-20 -20 H1100 V430 Q820 520 540 440 Q260 520 -20 430 Z" fill="#3a6ad8" />
      <path d="M-20 420 Q260 510 540 430 Q820 510 1100 420" stroke="#6a94f0" strokeWidth={40} fill="none" />
      {/* Eiskristalle */}
      <g stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={c}>
        {[[430, 1110], [510, 1160], [440, 990], [505, 1040]].map(([x, y]) => (
          <path key={y} d={`M${x - 22} ${y} h44 M${x} ${y - 22} v44 M${x - 15} ${y - 15} l30 30 M${x + 15} ${y - 15} l-30 30`} />
        ))}
      </g>
      <path d={`M400 ${1350 + 330 * drip * drip} q-18 34 0 50 q18 -16 0 -50 Z M500 ${1350 + 330 * ((drip + 0.5) % 1) ** 2} q-18 34 0 50 q18 -16 0 -50 Z`} fill="#bfe0ff" />
      {/* meine Hand zuckt zurück */}
      <g transform={`translate(${620 + (1 - t) * 400 + (c > 0.3 ? Math.min(90, (c - 0.3) * 260) : 0)} 1230)`}>
        <path d="M250 40 L620 190" stroke="#e0609a" strokeWidth={190} strokeLinecap="round" />
        <rect x={60} y={-70} width={200} height={170} rx={64} fill={SKIN} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={-34 + Math.abs(i - 1) * 16} y={-68 + i * 42} width={150} height={38} rx={19} fill={SKIN} stroke="#f0a07f" strokeWidth={4} />
        ))}
      </g>
      <Dark o={0.12} />
    </Stage>
  );
};

/* 13 – "Da klopfte es leise an die Scheibe." */
const S13: React.FC<SceneProps> = ({ f, dur }) => {
  const k = f % 14 < 4 && f > dur * 0.15 ? 1 : 0;
  return (
    <Stage f={f} dur={dur} zoom={0.14} portrait>
      <Room id="s13" />
      <Look x={200} y={170} w={680} h={680} id="s13w">
        <Snowman x={540} y={1360} s={1.55} evil={1} tap={k * -9} />
        <Snow f={f} o={0.7} />
      </Look>
      <Glow x={540} y={520} r={460} color="#a8c0ff" o={0.22} big />
      {k > 0 && (
        <text x={860} y={330} textAnchor="middle" fontFamily="Bebas Neue" fontSize={150} fill="#ffe08a" transform="rotate(8 860 300)">
          KLOPF
        </text>
      )}
      <MiaBack x={540} y={2110} s={1.65} f={f} shadow={false} />
      <Dark o={0.2} />
    </Stage>
  );
};

/* 14 – "Aus dem Schneemann flüsterte mein Bruder: Lass mich rein."  Dann: wer steht hinter mir? */
const S14: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = dur - 40;
  if (f >= cut) {
    const g = f - cut;
    return (
      <Stage f={g} dur={40} zoom={0.12} portrait>
        <Room id="s14b" />
        <Glow x={730} y={650} r={420} color="#6a90e0" o={0.45} big />
        <Character x={745} y={1790} s={2.05} f={f} silhouette={BLACK} hairStyle="short" shadow={false} />
        <GlowEyes x={745} y={1790} s={2.05} o={lerp(g, [7, 13], [0, 1])} />
        <Character x={320} y={1790} s={2} f={f} shadow={false} pose="shake" expr="shocked" look={0.9} {...MIA} />
        <Dark o={0.1} />
        <rect width={1080} height={1920} fill="#000" opacity={g > 34 ? 1 : 0} />
      </Stage>
    );
  }
  return (
    <Stage f={f} dur={cut} zoom={0.2} portrait>
      <Garden f={f} id="s14" night swing={false} />
      <Snowman x={540} y={3000} s={4.2} evil={1} f={f} crack={lerp(f, [cut * 0.3, cut * 0.42], [0, 1])} />
      <Snow f={f} o={0.7} />
      <Pane cross={false} />
      <Dark o={0.12} />
    </Stage>
  );
};

export const SCENES = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14];
