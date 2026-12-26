/* Mein Spiegelbild – Horrorgeschichte, nativ im Hochformat (1080x1920). */
import React from "react";
import { Character, Glow, Head, LightRays, SceneProps, Stage, ease, lerp } from "./kit";
import { Grad } from "./helpers_portrait";
import { Dark, DayTag } from "./scenes_klassenfoto";
import { GlowEyes } from "./scenes_licht_2347";

type P = React.ComponentProps<typeof Character>;
const ME: Partial<P> = { skin: "tan", hair: "#1d1220", hairStyle: "curly", shirt: "#f2b134", pants: "#2a3560" };
const SIS: Partial<P> = { skin: "tan", hair: "#1d1220", hairStyle: "bun", shirt: "#e0609a", pants: "#4a3a7a" };
const BLACK = "#05060d";
const DOWN = { s: 8, e: 10 };
const UP = { s: 150, e: 12 };
const mix = (t: number) => ({ s: DOWN.s + (UP.s - DOWN.s) * t, e: DOWN.e + (UP.e - DOWN.e) * t });
const MX = 170, MY = 120, MW = 740, MH = 960;

/* ---------- Bad ---------- */
const Tiles: React.FC<{ id: string; night?: boolean }> = ({ id, night }) => (
  <g>
    <Grad id={id} a={night ? "#0e1a38" : "#5fb0b4"} b={night ? "#16284a" : "#3a8088"} />
    <g stroke={night ? "#22386a" : "#86cccc"} strokeWidth={5} opacity={0.6}>
      {Array.from({ length: 8 }).map((_, i) => (
        <path key={i} d={`M${i * 150 + 15} 0 V1920`} />
      ))}
      {Array.from({ length: 13 }).map((_, i) => (
        <path key={i} d={`M0 ${i * 150 + 40} H1080`} />
      ))}
    </g>
  </g>
);

/** Raum, wie er im Spiegel zu sehen ist: Rückwand mit Tür */
const BackRoom: React.FC<{ night?: boolean; open?: number }> = ({ night, open = 0 }) => (
  <g>
    <rect width={1080} height={1920} fill={night ? "#1a2c54" : "#a9dcd8"} />
    <rect y={1040} width={1080} height={900} fill={night ? "#101c3a" : "#7ab4b4"} />
    <rect x={690} y={330} width={250} height={730} fill={night ? "#0c1430" : "#e8dcc0"} />
    <rect x={710} y={350} width={210} height={710} fill={open > 0 ? "#04060f" : night ? "#24305a" : "#c8a878"} />
    <rect x={710} y={350} width={210 * (1 - open * 0.8)} height={710} fill={night ? "#2c3a68" : "#c8a878"} />
    <circle cx={735} cy={720} r={12} fill={night ? "#8a90a8" : "#8a6a3a"} />
    <path d="M200 420 H420" stroke={night ? "#3a4a7a" : "#6a8a90"} strokeWidth={14} strokeLinecap="round" />
    <path d="M225 420 V760 H395 V420 Z" fill={night ? "#3a3f78" : "#f08a6a"} />
  </g>
);

const Mirror: React.FC<{ id: string; night?: boolean; lamp?: number; children?: React.ReactNode; over?: React.ReactNode }> = ({ id, night, lamp = 1, children, over }) => (
  <g>
    {/* Lampe über dem Spiegel */}
    <Glow x={540} y={110} r={420} color="#fff2c0" o={0.4 * lamp} big />
    <rect x={MX - 34} y={MY - 34} width={MW + 68} height={MH + 68} rx={40} fill={night ? "#3a2c40" : "#f4ead4"} />
    <rect x={MX - 14} y={MY - 14} width={MW + 28} height={MH + 28} rx={26} fill={night ? "#1e1828" : "#c8b48a"} />
    <defs>
      <clipPath id={"mi" + id}>
        <rect x={MX} y={MY} width={MW} height={MH} rx={16} />
      </clipPath>
    </defs>
    <g clipPath={`url(#mi${id})`}>
      <BackRoom night={night} />
      {children}
      <path d="M170 520 L560 120 H700 L170 680 Z M170 800 L850 120 H890 L170 850 Z" fill="#fff" opacity={night ? 0.05 : 0.13} />
      {over}
    </g>
  </g>
);

const Sink: React.FC<{ night?: boolean }> = ({ night }) => {
  const c = night ? "#7d8cb0" : "#f6f8f8";
  return (
    <g>
      <rect y={1230} width={1080} height={50} fill={night ? "#2a2440" : "#8a5a3a"} />
      <rect y={1280} width={1080} height={640} fill={night ? "#1d1a32" : "#6e4630"} />
      <path d="M200 1215 H880 Q860 1420 700 1420 H380 Q220 1420 200 1215 Z" fill={c} />
      <rect x={186} y={1196} width={708} height={36} rx={18} fill={c} />
      <path d="M540 1200 V1130 Q540 1100 570 1100 H600" stroke="#9aa6b4" strokeWidth={26} fill="none" strokeLinecap="round" />
      {/* Zahnputzbecher */}
      <path d="M936 1230 L926 1110 H1016 L1006 1230 Z" fill={night ? "#4a5a94" : "#5ac0e0"} />
      <path d="M956 1112 L940 1010 M988 1112 L1004 1000" stroke="#f05a6a" strokeWidth={12} strokeLinecap="round" />
      <path d="M936 1012 l12 -4 M1000 1002 l12 2" stroke="#fff" strokeWidth={20} />
    </g>
  );
};

/** Ich von hinten vor dem Spiegel */
const Back: React.FC<Partial<P>> = (p) => <Character x={540} y={2130} s={1.45} back shadow={false} {...ME} {...p} />;
/** Mein Spiegelbild; smile 0..1, evil = schwarze Augen */
const Refl: React.FC<Partial<P> & { smile?: number; evil?: number }> = ({ smile = 0, evil = 0, x = 540, y = 1190, s = 1.16, ...p }) => (
  <g>
    <Character x={x} y={y} s={s} shadow={false} {...ME} {...p} />
    <g transform={`translate(${x} ${y - 540 * s}) scale(${s * 1.22})`}>
      {evil > 0 &&
        [-27, 27].map((d) => (
          <g key={d} opacity={evil}>
            <ellipse cx={d} cy={-10} rx={17} ry={20} fill={BLACK} />
            <circle cx={d + 3} cy={-13} r={2.6} fill="#fff" />
          </g>
        ))}
      {smile > 0.02 && (
        <path d={`M${-14 - 28 * smile} ${32 - 14 * smile} Q0 ${40 + 38 * smile} ${14 + 28 * smile} ${32 - 14 * smile} Q0 ${38 + 6 * smile} ${-14 - 28 * smile} ${32 - 14 * smile} Z`} fill="#fff" stroke="#5a1020" strokeWidth={5} strokeLinejoin="round" />
      )}
    </g>
  </g>
);

const Tag: React.FC<{ t: string; f: number }> = ({ t, f }) => (
  <g transform="translate(545 690) scale(0.56)">
    <DayTag t={t} f={f} />
  </g>
);

const Brush: React.FC = () => (
  <g>
    <path d="M10 6 L-62 -8" stroke="#4ab0f0" strokeWidth={13} strokeLinecap="round" />
    <rect x={-84} y={-26} width={30} height={18} rx={4} fill="#fff" />
  </g>
);

/** Tuch über dem Spiegel, top = Oberkante */
const Cloth: React.FC<{ f: number; top: number; night?: boolean; wob?: number; len?: number; children?: React.ReactNode }> = ({ f, top, night, wob = 6, len = 1100, children }) => {
  const w = (i: number) => Math.sin(f / 9 + i * 1.3) * wob;
  const c = night ? "#4a5488" : "#d8d2ea";
  const d = night ? "#363f6e" : "#b4aad0";
  return (
    <g transform={`translate(0 ${top})`}>
      <path d={`M110 0 Q540 -40 970 0 L${1000 + w(1)} ${len} Q${900 + w(2)} ${len - 70} ${790 + w(3)} ${len + 10} Q${650 + w(4)} ${len - 60} 540 ${len + 20 + w(2)} Q${400 + w(5)} ${len - 60} ${290 + w(1)} ${len + 10} Q${180 + w(3)} ${len - 70} ${80 + w(4)} ${len} Z`} fill={c} />
      {[230, 420, 640, 830].map((x, i) => (
        <path key={x} d={`M${x} 10 Q${x + 30 + w(i)} ${len / 2} ${x - 14 + w(i + 2)} ${len - 40}`} stroke={d} strokeWidth={26} fill="none" opacity={0.6} strokeLinecap="round" />
      ))}
      {children}
    </g>
  );
};

/** Handfläche an der Scheibe */
const Palm: React.FC<{ x: number; y: number; s: number; flip?: boolean; color: string }> = ({ x, y, s, flip, color }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={color} strokeLinecap="round" fill={color}>
    <ellipse rx={46} ry={52} stroke="none" />
    {[[-34, -36, -48, -104], [-12, -46, -16, -130], [12, -46, 18, -128], [32, -34, 48, -100]].map(([a, b, c, d], i) => (
      <path key={i} d={`M${a} ${b} L${c} ${d}`} strokeWidth={24} />
    ))}
    <path d="M38 12 L82 -22" strokeWidth={25} />
  </g>
);

/* ---------- Szenen ---------- */
const DELAY = 30; // eine Sekunde

/* 1 – "Mein Spiegelbild ist eine Sekunde zu langsam."  Ich gehe zur Seite, es folgt später */
const S01: React.FC<SceneProps> = ({ f, dur }) => {
  const pos = (g: number) => 540 - 190 * ease(lerp(g, [14, 30], [0, 1])) + 190 * ease(lerp(g, [dur * 0.68, dur * 0.68 + 16], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.06} portrait>
      <Tiles id="s1" />
      <Mirror id="s1">
        <Refl x={pos(f - DELAY)} f={f} expr="neutral" />
      </Mirror>
      <Sink />
      <Back x={pos(f)} f={f} />
    </Stage>
  );
};

/* 2 – "Am Montag hob ich die Hand, und es hob sie erst danach." */
const S02: React.FC<SceneProps> = ({ f, dur }) => {
  const a = dur * 0.22;
  const up = (g: number) => ease(lerp(g, [a, a + 8], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.07} portrait>
      <Tiles id="s2" />
      <Mirror id="s2">
        <Refl f={f} expr="neutral" armR={mix(up(f - Math.max(DELAY, dur * 0.42)))} />
      </Mirror>
      <Sink />
      <Back f={f} armR={mix(up(f))} />
      <Tag t="MONTAG" f={f} />
    </Stage>
  );
};

/* 3 – "Ich dachte, ich bin einfach nur müde." */
const S03: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.1} portrait>
    <Tiles id="s3" />
    <path d="M90 1920 Q120 1090 540 1030 Q960 1090 990 1920 Z" fill="#f2b134" />
    <rect x={462} y={900} width={156} height={180} rx={20} fill="#c97f52" />
    <path d="M430 1062 Q540 1170 650 1062 L690 1100 Q540 1250 390 1100 Z" fill="#cf9020" />
    <g transform={`translate(540 ${550 + Math.sin(f / 16) * 8}) rotate(${Math.sin(f / 24) * 3}) scale(4)`}>
      <Head skin="tan" hair="#1d1220" hairStyle="curly" expr={f % 50 > 40 ? "sleep" : "tired"} f={f} />
    </g>
    <Dark o={0.12} />
  </Stage>
);

/* 4 – "Am Dienstag waren es schon drei Sekunden."  Ich bin längst fertig, es hebt erst jetzt die Hand */
const S04: React.FC<SceneProps> = ({ f, dur }) => {
  const up = lerp(f, [4, 12], [0, 1]) - lerp(f, [dur * 0.38, dur * 0.38 + 8], [0, 1]);
  const late = ease(lerp(f, [dur * 0.78, dur * 0.78 + 8], [0, 1]));
  const sec = lerp(f, [6, dur * 0.78], [0, 3]);
  return (
    <Stage f={f} dur={dur} zoom={0.07} portrait>
      <Tiles id="s4" />
      <Mirror id="s4">
        <Refl f={f} expr="neutral" armR={mix(late)} />
      </Mirror>
      <Sink />
      <Back f={f} armR={mix(ease(up))} />
      <Tag t="DIENSTAG" f={f} />
      <g transform="translate(200 1640)">
        <rect x={-150} y={-110} width={300} height={190} rx={34} fill={BLACK} opacity={0.88} />
        <text y={40} textAnchor="middle" fontFamily="Bebas Neue" fontSize={150} fill="#ff4a44">
          {sec.toFixed(1).replace(".", ",")}
        </text>
      </g>
      <Dark o={0.1} />
    </Stage>
  );
};

/* 5 – "Am Mittwoch lächelte es, obwohl ich gar nicht lachte." */
const S05: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.08} portrait>
    <Tiles id="s5" />
    <Mirror id="s5" lamp={0.6}>
      <Refl y={1700 + 90 * lerp(f, [0, dur], [0, 1])} s={2.15 + 0.25 * lerp(f, [0, dur], [0, 1])} f={1} expr="neutral" smile={ease(lerp(f, [dur * 0.18, dur * 0.5], [0, 1]))} />
    </Mirror>
    <Sink />
    <Back f={f} />
    <Tag t="MITTWOCH" f={f} />
    <Dark o={0.24} />
  </Stage>
);

/* 6 – "Meine kleine Schwester stellte sich neben mich." */
const S06: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [4, dur * 0.6], [0, 1]));
  const x = 1260 - t * 440;
  const walk = t < 1;
  return (
    <Stage f={f} dur={dur} zoom={0.05} portrait>
      <Tiles id="s6" />
      <Mirror id="s6">
        <Refl x={400} f={f} expr="neutral" />
        <Character x={x - 100} y={1190} s={0.92} f={f} shadow={false} pose={walk ? "walk" : "stand"} phase={f / 3} expr="happy" {...SIS} />
      </Mirror>
      <Sink />
      <Back x={330} f={f} />
      <Character x={x} y={2060} s={1.12} f={f} back shadow={false} pose={walk ? "walk" : "stand"} phase={f / 3} {...SIS} />
    </Stage>
  );
};

/* 7 – "Bei ihr war alles ganz normal."  Sie winkt, ihr Bild winkt mit, meins starrt sie an */
const S07: React.FC<SceneProps> = ({ f, dur }) => {
  const wave = { s: 142 + Math.sin(f / 3) * 16, e: 14 };
  const stare = lerp(f, [dur * 0.45, dur * 0.6], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Tiles id="s7" />
      <Mirror id="s7">
        <Refl x={400} f={1} expr="neutral" look={stare} lookY={stare * 0.6} smile={stare * 0.35} />
        <Character x={720} y={1190} s={0.92} f={f} shadow={false} expr="happy" armR={wave} {...SIS} />
      </Mirror>
      <Sink />
      <Back x={330} f={f} />
      <Character x={820} y={2060} s={1.12} f={f} back shadow={false} armR={wave} {...SIS} />
      <Dark o={0.12} />
    </Stage>
  );
};

/* 8 – "Also hängte ich ein Tuch über den Spiegel." */
const S08: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.2, dur * 0.6], [0, 1]));
  const arm = lerp(f, [dur * 0.66, dur * 0.82], [1, 0]);
  return (
    <Stage f={f} dur={dur} zoom={0.06} portrait>
      <Tiles id="s8" />
      <Mirror id="s8" lamp={0.7}>
        <Refl f={1} expr="neutral" look={0} evil={0} />
      </Mirror>
      <Sink />
      <Cloth f={f} top={-1180 + t * 1240} wob={6 + 18 * (1 - t)} />
      <Back f={f} armL={mix(arm)} armR={mix(arm)} />
      <Dark o={0.14} />
    </Stage>
  );
};

/* 9 – "In der Nacht klopfte es von innen gegen das Glas." */
const S09: React.FC<SceneProps> = ({ f, dur }) => {
  const n = f % 22;
  const hit = f > dur * 0.18 ? Math.exp(-n / 4) : 0;
  const side = Math.floor(f / 22) % 2 ? 690 : 400;
  return (
    <Stage f={f} dur={dur} zoom={0.16} portrait>
      <Tiles id="s9" night />
      <Mirror id="s9" night lamp={0} />
      <Sink night />
      <LightRays x={-40} y={-60} w={260} len={1700} angle={-28} color="#9fc0ff" o={0.2} />
      <g transform={`translate(${Math.sin(f * 2.3) * 6 * hit} 0)`}>
        <Cloth f={f} top={60} night wob={4 + 26 * hit}>
          <g opacity={0.25 + 0.75 * hit}>
            <g transform="translate(8 12)">
              <Palm x={side} y={620} s={1.7 + hit * 0.2} flip={side > 540} color="#2c3560" />
            </g>
            <Palm x={side} y={620} s={1.7 + hit * 0.2} flip={side > 540} color="#6a76b0" />
          </g>
        </Cloth>
      </g>
      {[1, 2, 3].map((i) => (
        <circle key={i} cx={side} cy={660} r={150 + i * 60 + n * 9} fill="none" stroke="#cfe0ff" strokeWidth={9} opacity={hit * (0.6 - i * 0.14)} />
      ))}
      <Dark o={0.3} />
    </Stage>
  );
};

/* 10 – "Ich zog das Tuch weg und der Spiegel war leer." */
const S10: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.12, dur * 0.42], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.1} portrait>
      <Tiles id="s10" night />
      <Mirror id="s10" night lamp={0.35} />
      <Sink night />
      <Cloth f={f} top={60 + t * 1500} night wob={6 + 30 * t * (1 - t) * 4} />
      <Back f={f} pose={t < 1 ? "stand" : "shake"} {...(t < 1 ? { armR: mix(1 - t) } : {})} />
      <Dark o={0.22} />
    </Stage>
  );
};

/* 11 – "Dann ging hinter mir das Licht aus."  Blick vom Spiegel auf mich, hinten steht es */
const S11: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = dur * 0.55;
  const on = f < cut * 0.75 ? 1 : f < cut * 0.82 ? 0.2 : f < cut ? 0.9 : 0;
  const eyes = lerp(f, [cut + 5, cut + 14], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <g transform="translate(-330 -190) scale(1.45)">
        <BackRoom night open={1} />
      </g>
      <Glow x={540} y={200} r={620} color="#ffe2a0" o={0.55 * on} big />
      <Character x={850} y={1290} s={0.98} f={f} silhouette={BLACK} hairStyle="curly" shadow={false} />
      <Character x={400} y={1760} s={1.95} f={f} shadow={false} pose="shake" expr={on > 0.5 ? "worried" : "shocked"} look={on > 0.5 ? 0 : 1} {...ME} />
      <Dark o={on > 0.5 ? 0.12 : 0.72} />
      <GlowEyes x={850} y={1290} s={0.98} o={eyes} />
    </Stage>
  );
};

/* 12 – "Am Morgen steht meine Schwester wieder vor dem Spiegel." */
const S12: React.FC<SceneProps> = ({ f, dur }) => {
  const b = { s: 90 + Math.sin(f / 2) * 4, e: -225 };
  return (
    <Stage f={f} dur={dur} zoom={0.08} portrait>
      <Tiles id="s12" />
      <Mirror id="s12">
        <Character x={540} y={1210} s={1.02} f={f} shadow={false} expr="neutral" armR={b} {...SIS}>
          <Brush />
        </Character>
      </Mirror>
      <Sink />
      <LightRays x={60} y={-80} w={320} len={1800} angle={-26} color="#fff0c0" o={0.35} />
      <Character x={540} y={2070} s={1.2} f={f} back shadow={false} armR={b} {...SIS} />
    </Stage>
  );
};

/* 13 – "Ich schreie und klopfe gegen das Glas."  Hinter der Scheibe, im Dunkeln */
const S13: React.FC<SceneProps> = ({ f, dur }) => {
  const k = (o: number) => Math.exp(-((f + o) % 16) / 4);
  const a = k(0);
  const b = k(8);
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Grad id="s13" a="#050816" b="#101c3c" />
      <Glow x={540} y={760} r={560} color="#3a5aa0" o={0.4} big />
      <g transform={`translate(${Math.sin(f * 2.1) * 5} 0)`}>
        <Character x={540} y={1690} s={2.05} f={f} shadow={false} expr="shocked" {...ME} armL={{ s: 62, e: 70 }} armR={{ s: 62, e: 70 }} />
      </g>
      <Dark o={0.28} />
      <Palm x={215} y={760 - a * 10} s={1.5 + a * 0.28} color="#d8946a" />
      <Palm x={865} y={760 - b * 10} s={1.5 + b * 0.28} flip color="#d8946a" />
      {[[215, a], [865, b]].map(([x, h]) => (
        <circle key={x} cx={x} cy={730} r={170 + (1 - h) * 90} fill="none" stroke="#cfe0ff" strokeWidth={8} opacity={h * 0.6} />
      ))}
      <path d="M-100 620 L520 -60 H700 L-100 860 Z M300 1960 L1180 960 V1130 L450 1960 Z" fill="#bcd8ff" opacity={0.08} />
      <rect x={14} y={14} width={1052} height={1892} rx={40} fill="none" stroke="#c8b48a" strokeWidth={44} />
    </Stage>
  );
};

/* 14 – "Aber neben ihr steht schon jemand mit meinem Gesicht."  Blick aus dem Spiegel hinaus */
const S14: React.FC<SceneProps> = ({ f, dur }) => {
  const b = { s: 90 + Math.sin(f / 2) * 4, e: -225 };
  const turn = ease(lerp(f, [dur * 0.4, dur * 0.7], [0, 1]));
  const fade = lerp(f, [dur - 10, dur - 1], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <g transform="translate(-160 -60) scale(1.25)">
        <BackRoom />
      </g>
      <Character x={790} y={1850} s={1.3} f={f} shadow={false} expr="neutral" armR={b} {...SIS}>
        <Brush />
      </Character>
      <Refl x={340} y={1690} s={1.9} f={1} expr="neutral" look={1 - turn} smile={turn} evil={lerp(f, [dur * 0.62, dur * 0.78], [0, 1])} />
      <Dark o={0.1 + 0.25 * turn} />
      <g opacity={0.9}>
        <Palm x={190} y={1700} s={2.1} color={BLACK} />
        <Palm x={890} y={1700} s={2.1} flip color={BLACK} />
      </g>
      <path d="M-100 620 L520 -60 H700 L-100 860 Z" fill="#fff" opacity={0.08} />
      <rect x={14} y={14} width={1052} height={1892} rx={40} fill="none" stroke="#241c2c" strokeWidth={52} />
      <rect width={1080} height={1920} fill="#000" opacity={fade} />
    </Stage>
  );
};

export const SCENES = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14];
