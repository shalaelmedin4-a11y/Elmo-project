/* Der letzte Bus – Horrorgeschichte, nativ im Hochformat (1080x1920). */
import React from "react";
import { random } from "remotion";
import { Character, Glow, Head, SceneProps, Stage, Stars, ease, lerp } from "./kit";
import { Grad } from "./helpers_portrait";
import { Dark } from "./scenes_klassenfoto";
import { GlowEyes } from "./scenes_licht_2347";

type P = React.ComponentProps<typeof Character>;
const LEON: Partial<P> = { skin: "light", hair: "#2a2030", hairStyle: "spiky", shirt: "#e8a830", pants: "#2a3050" };
const OMA: Partial<P> = { skin: "light", hair: "#d6d6e2", hairStyle: "short", shirt: "#7a4a8a", pants: "#3a2f4a", glasses: true };
const BLACK = "#05060d";
const RED = "#d8332f";
const SKIN = "#ffc9a8";

/** Alte Frau mit Dutt und Halstuch */
const Oma: React.FC<Partial<P> & { x: number; y: number; s: number }> = ({ x, y, s, ...p }) => (
  <g>
    <circle cx={x} cy={y - 664 * s} r={46 * s} fill="#c2c2d2" />
    <Character x={x} y={y} s={s} {...OMA} {...p} />
    <path d={`M${x - 58 * s} ${y - 446 * s} Q${x} ${y - 404 * s} ${x + 58 * s} ${y - 446 * s} L${x + 40 * s} ${y - 396 * s} L${x} ${y - 352 * s} L${x - 40 * s} ${y - 396 * s} Z`} fill="#c8505a" />
  </g>
);

const Rain: React.FC<{ f: number; n?: number; o?: number }> = ({ f, n = 50, o = 0.35 }) => (
  <g stroke="#a8c4f0" strokeWidth={4} strokeLinecap="round" opacity={o}>
    {Array.from({ length: n }).map((_, i) => {
      const y = (random("ry" + i) * 2100 + f * (38 + random("rv" + i) * 20)) % 2100;
      const x = random("rx" + i) * 1200 - 60 - y * 0.06;
      return <path key={i} d={`M${x} ${y - 100} l-5 72`} />;
    })}
  </g>
);

/* ---------- Bus innen ---------- */
const Seat: React.FC<{ x: number; y: number; k?: number; front?: boolean }> = ({ x, y, k = 1, front }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-150} width={300} height={900} rx={60} fill={front ? "#1a2350" : "#2f438c"} />
    <rect x={-112} y={40} width={224} height={330} rx={36} fill={front ? "#141b40" : "#26377a"} />
    {!front && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-70 + (i % 3) * 70} cy={120 + Math.floor(i / 3) * 110} r={14} fill="#e8a830" opacity={0.6} />)}
    <rect x={-110} y={-26} width={220} height={44} rx={22} fill={front ? "#28336a" : "#f0c04a"} />
  </g>
);
const Inside: React.FC<{ f: number; id: string; stop?: boolean; children?: React.ReactNode }> = ({ f, id, stop, children }) => {
  const fl = f % 53 < 3 || f % 79 < 2 ? 0.5 : 1;
  return (
    <g>
      <Grad id={id} a="#4a6a78" b="#2a3c4c" />
      <rect width={1080} height={150} fill="#1c2834" />
      <rect x={120} y={60} width={840} height={44} rx={22} fill="#fff6d0" opacity={fl} />
      <Glow x={540} y={90} r={480} color="#fff0b0" o={0.35 * fl} big />
      <defs>
        <clipPath id={id + "w"}>
          <rect x={-60} y={290} width={560} height={520} rx={40} />
          <rect x={580} y={290} width={560} height={520} rx={40} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}w)`}>
        <rect y={280} x={-60} width={1200} height={540} fill="#070b22" />
        {Array.from({ length: 7 }).map((_, i) => {
          const x = ((random("lx" + i) * 1700 - (stop ? 0 : f * 22) - i * 90) % 1700 + 1700) % 1700 - 250;
          return (
            <g key={i}>
              <Glow x={x} y={430 + random("ly" + i) * 200} r={90} color="#ffb84a" o={0.7} />
              <rect x={x - (stop ? 10 : 60)} y={424 + random("ly" + i) * 200} width={stop ? 20 : 120} height={12} rx={6} fill="#ffe6a0" />
            </g>
          );
        })}
        {Array.from({ length: 24 }).map((_, i) => (
          <circle key={i} cx={random("dx" + i) * 1080} cy={300 + ((random("dy" + i) * 500 + f * (0.4 + random("dv" + i))) % 500)} r={5 + random("dr" + i) * 6} fill="#a8c4f0" opacity={0.45} />
        ))}
      </g>
      {[[-60], [580]].map(([x]) => (
        <rect key={x} x={x} y={290} width={560} height={520} rx={40} fill="none" stroke="#1c2834" strokeWidth={24} />
      ))}
      <path d="M-20 210 H1100" stroke="#f0c04a" strokeWidth={22} />
      {[130, 540, 950].map((x, i) => (
        <g key={x} transform={`rotate(${Math.sin(f / 9 + i) * (stop ? 1 : 7)} ${x} 210)`}>
          <path d={`M${x} 210 V320`} stroke="#c8ccd8" strokeWidth={12} />
          <path d={`M${x - 36} 380 L${x} 316 L${x + 36} 380 Z`} fill="none" stroke="#f0c04a" strokeWidth={13} strokeLinejoin="round" />
        </g>
      ))}
      {children}
      <rect width={1080} height={1920} fill="#050a18" opacity={(1 - fl) * 0.4} />
    </g>
  );
};

/* ---------- Straße, Bus von außen, Haltestelle ---------- */
const Street: React.FC<{ f: number; id: string }> = ({ f, id }) => (
  <g>
    <Grad id={id} a="#060a20" b="#23305e" />
    <Stars f={f} n={30} h={500} seed={id} />
    {[[-40, 520, 260], [240, 640, 200], [470, 470, 240], [740, 600, 220], [930, 430, 240]].map(([x, y, w], i) => (
      <g key={i}>
        <rect x={x} y={y} width={w} height={1000} fill="#0d1434" />
        {[0, 1, 2, 3].map((k) => (random(`b${i}${k}`) > 0.6 ? <rect key={k} x={x + 40 + (k % 2) * 90} y={y + 70 + k * 80} width={40} height={54} fill="#ffcf70" opacity={0.5} /> : null))}
      </g>
    ))}
    <rect y={1420} width={1080} height={500} fill="#1a2040" />
    <rect y={1420} width={1080} height={18} fill="#3a4678" />
  </g>
);
const BusSide: React.FC<{ x: number; f: number; open?: number }> = ({ x, f, open = 0 }) => (
  <g transform={`translate(${x} ${Math.sin(f * 1.1) * 1.5})`}>
    <rect width={1500} height={960} y={430} rx={60} fill="#c8403a" />
    <rect width={1500} height={150} y={1120} fill="#f4e6cc" />
    <rect x={390} y={470} width={420} height={90} rx={12} fill="#120c08" />
    <text x={600} y={542} textAnchor="middle" fontFamily="Bebas Neue" fontSize={76} fill="#ffb03a">
      LETZTER BUS
    </text>
    {[390, 760, 1130].map((wx) => (
      <g key={wx}>
        <rect x={wx} y={600} width={330} height={400} rx={30} fill="#ffe6a0" />
        <path d={`M${wx + 40} 990 L${wx + 190} 610 H${wx + 260} L${wx + 110} 990 Z`} fill="#fff" opacity={0.3} />
      </g>
    ))}
    <rect x={60} y={540} width={270} height={840} rx={16} fill="#ffe6a0" />
    {[0, 1].map((r) => (
      <g key={r} transform={`translate(${(r ? 1 : -1) * 108 * open} 0)`}>
        <rect x={60 + r * 135} y={540} width={135} height={840} fill="#5a7a90" stroke="#2a1a20" strokeWidth={10} />
        <rect x={82 + r * 135} y={580} width={91} height={640} rx={12} fill="#a8c8d8" />
      </g>
    ))}
    {[560, 1200].map((wx) => (
      <g key={wx}>
        <circle cx={wx} cy={1390} r={120} fill="#12121e" />
        <circle cx={wx} cy={1390} r={56} fill="#8a90a4" />
      </g>
    ))}
  </g>
);
const Shelter: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={60} y={330} width={960} height={60} rx={14} fill="#2a3560" />
    <rect x={140} y={390} width={800} height={26} rx={10} fill="#fff6d0" opacity={f % 41 < 3 ? 0.4 : 1} />
    <rect x={110} y={416} width={860} height={1170} fill="#86a8e0" opacity={0.13} />
    <path d="M110 390 V1600 M970 390 V1600" stroke="#4a5890" strokeWidth={26} />
    <Glow x={540} y={420} r={620} color="#fff0b0" o={0.18} big />
    <rect x={200} y={1330} width={680} height={36} rx={14} fill="#8a5434" />
    <path d="M270 1366 V1590 M810 1366 V1590" stroke="#4a5890" strokeWidth={20} />
  </g>
);

/* ---------- Suchplakat, Ursprung = Mitte, 640 x 1100 ---------- */
const Poster: React.FC<{ who: "oma" | "ich"; since: string; expr?: P["expr"]; look?: number; glare?: number; f?: number }> = ({ who, since, expr = "neutral", look = 0, glare = 0, f = 0 }) => {
  const old = who === "oma";
  return (
    <g>
      <rect x={-312} y={-540} width={640} height={1100} fill="#000" opacity={0.3} />
      <path d={old ? "M-320 -550 H300 L320 -520 V540 L270 550 H-300 L-320 500 Z" : "M-320 -550 H320 V550 H-320 Z"} fill={old ? "#cdb888" : "#fbfaf4"} />
      {old && (
        <g fill="#a08a58" opacity={0.5}>
          <circle cx={230} cy={420} r={60} />
          <circle cx={-250} cy={-430} r={42} />
          <path d="M-320 60 L320 40 V50 L-320 72 Z M-40 -550 L-30 550 H-22 L-30 -550 Z" />
        </g>
      )}
      <text y={-396} textAnchor="middle" fontFamily="Bebas Neue" fontSize={176} fill={old ? "#7a2420" : RED}>
        VERMISST
      </text>
      <defs>
        <clipPath id={"ph" + who}>
          <rect x={-230} y={-360} width={460} height={440} />
        </clipPath>
      </defs>
      <g clipPath={`url(#ph${who})`}>
        <rect x={-230} y={-360} width={460} height={440} fill={old ? "#9a8a68" : "#9cc4e8"} />
        <path d="M-200 200 Q-190 20 0 10 Q190 20 200 200 Z" fill={old ? "#6a4a6a" : "#e8a830"} />
        {old && <circle cy={-318} r={56} fill="#b4b4be" />}
        <g transform="translate(0 -140) scale(1.5)">
          <Head skin="light" hair={old ? "#d6d6e2" : "#2a2030"} hairStyle={old ? "short" : "spiky"} glasses={old} expr={expr} look={look} f={f} />
        </g>
        {old && <rect x={-230} y={-360} width={460} height={440} fill="#8a6a30" opacity={0.28} />}
        {glare > 0 && <rect x={-230} y={-360} width={460} height={440} fill="#fff" opacity={glare} />}
      </g>
      <rect x={-230} y={-360} width={460} height={440} fill="none" stroke={old ? "#5a4a2a" : "#1a1a2a"} strokeWidth={10} />
      <text y={290} textAnchor="middle" fontFamily="Bebas Neue" fontSize={150} fill={old ? "#3a2a1a" : "#1a1a2a"}>
        {since}
      </text>
      <text y={400} textAnchor="middle" fontFamily="Bebas Neue" fontSize={72} fill={old ? "#3a2a1a" : "#1a1a2a"}>
        ZULETZT GESEHEN:
      </text>
      <text y={490} textAnchor="middle" fontFamily="Bebas Neue" fontSize={84} fill={old ? "#7a2420" : RED}>
        IM LETZTEN BUS
      </text>
      {[[-290, -520], [290, -520]].map(([x, y]) => (
        <rect key={x} x={x - 60} y={y - 24} width={120} height={46} fill={old ? "#b8a878" : "#e8e4c8"} opacity={0.85} transform={`rotate(${x > 0 ? 38 : -38} ${x} ${y})`} />
      ))}
    </g>
  );
};
const Board: React.FC = () => (
  <g>
    <rect x={-600} y={-200} width={2800} height={2400} fill="#26335e" />
    {Array.from({ length: 24 }).map((_, i) => (
      <rect key={i} x={-600 + i * 120} y={-200} width={8} height={2400} fill="#fff" opacity={0.05} />
    ))}
  </g>
);

/* ---------- Szenen ---------- */

/* 1 – "Gestern Nacht saß ich ganz allein im letzten Bus." */
const B01: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.1} portrait>
    <g transform={`translate(0 ${Math.sin(f * 0.9) * 3})`}>
      <Inside f={f} id="b1">
        {[130, 540, 950].map((x) => (
          <Seat key={x} x={x} y={760} k={1.1} />
        ))}
        <Character x={540} y={1395} s={1.4} f={f} shadow={false} expr="tired" look={-0.6} {...LEON} />
        {[130, 540, 950].map((x) => (
          <Seat key={x} x={x} y={1190} k={1.25} front />
        ))}
      </Inside>
    </g>
    <Dark o={0.12} />
  </Stage>
);

/* 2 – "An einer dunklen Haltestelle stieg eine alte Frau ein." */
const B02: React.FC<SceneProps> = ({ f, dur }) => {
  const o = ease(lerp(f, [dur * 0.12, dur * 0.36], [0, 1]));
  const t = lerp(f, [dur * 0.3, dur], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.06} portrait>
      <Street f={f} id="b2" />
      <BusSide x={330} f={f} open={o} />
      <Glow x={520} y={1420} r={330} color="#ffe6a0" o={0.4 * o} big />
      <Oma x={150 + t * 270} y={1720 - t * 60} s={1.12} f={f} pose="walk" phase={f / 7} expr="neutral" look={1} />
      <Rain f={f} />
      <Dark o={0.1} />
    </Stage>
  );
};

/* 3 – "Alles war frei, aber sie setzte sich direkt neben mich." */
const B03: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.3, dur * 0.62], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.1} portrait>
      <Inside f={f} id="b3">
        {[80, 400, 720, 1040].map((x) => (
          <Seat key={x} x={x} y={770} k={1.05} />
        ))}
        <Oma x={1240 - t * 510} y={1570} s={1.6} f={f} shadow={false} expr="neutral" look={-1} />
        <Character x={390 - 20 * t} y={1590} s={1.65} f={f} shadow={false} expr={t > 0.7 ? "worried" : "neutral"} look={1} {...LEON} />
        {[-40, 360, 760, 1160].map((x) => (
          <Seat key={x} x={x} y={1330} k={1.28} front />
        ))}
      </Inside>
      <Dark o={0.12} />
    </Stage>
  );
};

/** faltige Hand mit lila Ärmel, zeigt nach links */
const OldHand: React.FC = () => (
  <g>
    <path d="M200 40 L700 300" stroke="#7a4a8a" strokeWidth={210} strokeLinecap="round" />
    <rect x={20} y={-80} width={240} height={190} rx={76} fill="#f0c4a8" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-110 + Math.abs(i - 1) * 20} y={-82 + i * 46} width={200} height={42} rx={21} fill="#f0c4a8" stroke="#c89478" strokeWidth={5} />
    ))}
    <path d="M130 -40 q20 20 0 40 M170 -30 q20 24 0 60 M210 -20 q20 20 0 50" stroke="#c89478" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

/* 4 – "Dann schob sie mir heimlich einen Zettel zu." */
const B04: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.05, dur * 0.7], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Grad id="b4" a="#2f438c" b="#1a2350" />
      {Array.from({ length: 28 }).map((_, i) => (
        <circle key={i} cx={(i % 5) * 250 + (Math.floor(i / 5) % 2) * 120} cy={Math.floor(i / 5) * 330 + 100} r={26} fill="#e8a830" opacity={0.3} />
      ))}
      {/* Beine */}
      <path d="M30 -40 Q0 900 70 1960 H370 Q400 900 380 -40 Z" fill="#2a3050" />
      <path d="M-330 -40 V1960 H20 Q-20 900 0 -40 Z" fill="#232843" />
      <path d="M700 -40 Q680 900 760 1960 H1120 V-40 Z" fill="#3a2f4a" />
      <path d="M-40 -60 H470 Q480 330 380 420 Q160 470 -40 400 Z" fill="#e8a830" />
      <path d="M690 -60 H1120 V430 Q860 470 710 400 Z" fill="#7a4a8a" />
      <g transform={`translate(${860 - t * 420} ${1330 - t * 30}) rotate(${-8 + 4 * t})`}>
        <rect x={-190} y={-130} width={300} height={250} fill="#fbf4dc" stroke="#d8c8a0" strokeWidth={6} />
        <path d="M-40 -130 V120" stroke="#d8c8a0" strokeWidth={8} />
        <g transform="translate(130 20)">
          <OldHand />
        </g>
      </g>
      <Dark o={0.2} />
    </Stage>
  );
};

/* 5 – "Darauf stand: Steig sofort mit mir aus." */
const B05: React.FC<SceneProps> = ({ f, dur }) => {
  const row = (k: number) => lerp(f, [dur * (0.3 + k * 0.15), dur * (0.35 + k * 0.15)], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Grad id="b5" a="#1a2350" b="#0c1028" />
      <g transform={`translate(${540 + Math.sin(f * 1.9) * 3} 940) rotate(-3)`}>
        <rect x={-390} y={-680} width={780} height={1360} fill="#fbf4dc" />
        <path d="M-390 0 H390" stroke="#d8c8a0" strokeWidth={8} />
        {[["STEIG", -400, 0], ["SOFORT", -150, 1], ["MIT MIR", 340, 2], ["AUS!", 590, 3]].map(([t, y, k]) => (
          <text key={t} x={0} y={y as number} textAnchor="middle" fontFamily="Bebas Neue" fontSize={k === 3 ? 290 : 250} fill={k === 3 ? RED : "#2a2030"} opacity={row(k as number)} transform={`rotate(${((k as number) % 2 ? 1 : -1) * 2} 0 ${y})`}>
            {t}
          </text>
        ))}
        {[-1, 1].map((d) => (
          <g key={d} transform={`translate(${d * 400} 560) scale(${d} 1)`}>
            <path d="M40 60 L260 560" stroke="#e8a830" strokeWidth={220} strokeLinecap="round" />
            <rect x={-20} y={-60} width={190} height={230} rx={80} fill={SKIN} />
            <rect x={-100} y={-70} width={180} height={76} rx={38} fill={SKIN} stroke="#f0a07f" strokeWidth={5} />
          </g>
        ))}
      </g>
      <Dark o={0.1} />
    </Stage>
  );
};

/* 6 – "Ich bekam Angst und stieg mit ihr aus." */
const B06: React.FC<SceneProps> = ({ f, dur }) => {
  const t = lerp(f, [0, dur], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.07} portrait>
      <Street f={f} id="b6" />
      <BusSide x={480} f={f} open={1} />
      <Glow x={670} y={1420} r={330} color="#ffe6a0" o={0.4} big />
      <Character x={720 - t * 130} y={1760 + t * 50} s={1.16} f={f} pose="walk" phase={f / 5} expr="worried" look={-1} {...LEON} />
      <Oma x={400 - t * 180} y={1830} s={1.12} f={f} pose="walk" phase={f / 6} expr="worried" look={-1} />
      <Rain f={f} />
      <Dark o={0.1} />
    </Stage>
  );
};

/* 7 – "Draußen zeigte sie nur stumm auf den Bus." */
const B07: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.15, dur * 0.45], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Street f={f} id="b7" />
      <BusSide x={620} f={f} />
      <Character x={190} y={1640} s={1.35} f={f} expr="worried" look={1} {...LEON} />
      <Oma x={500} y={1830} s={2.05} f={f} shadow={false} expr="shocked" look={1} armR={{ s: 20 + 72 * t, e: 10 - 10 * t }} />
      <Rain f={f} />
      <Dark o={0.14} />
    </Stage>
  );
};

/* 8 – "Am Steuer saß überhaupt niemand."  Lenkrad dreht sich von allein */
const B08: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.2} portrait>
    <Street f={f} id="b8" />
    <rect x={90} y={210} width={900} height={1390} rx={80} fill="#c8403a" />
    <rect x={250} y={250} width={580} height={130} rx={16} fill="#120c08" />
    <text x={540} y={352} textAnchor="middle" fontFamily="Bebas Neue" fontSize={108} fill="#ffb03a">
      LETZTER BUS
    </text>
    <rect x={140} y={420} width={800} height={780} rx={50} fill="#2a3c4c" />
    <Glow x={540} y={500} r={360} color="#fff0b0" o={0.4} big />
    {[330, 540, 750].map((x) => (
      <rect key={x} x={x - 60} y={600} width={120} height={300} rx={30} fill="#1c2a3a" />
    ))}
    {/* leerer Fahrersitz */}
    <rect x={560} y={540} width={270} height={640} rx={60} fill="#2f438c" />
    <rect x={600} y={480} width={190} height={130} rx={40} fill="#3a50a0" />
    <rect x={600} y={650} width={190} height={330} rx={40} fill="#26377a" />
    <g transform={`translate(690 1120) rotate(${Math.sin(f / 11) * 48}) scale(1 0.82)`}>
      <circle r={150} fill="none" stroke="#0a0a14" strokeWidth={34} />
      <path d="M-140 0 H140 M0 0 V140" stroke="#0a0a14" strokeWidth={26} />
      <circle r={36} fill="#0a0a14" />
    </g>
    <path d="M190 1190 L420 430 H560 L330 1190 Z" fill="#fff" opacity={0.1} />
    <rect x={140} y={420} width={800} height={780} rx={50} fill="none" stroke="#2a1a20" strokeWidth={20} />
    <path d={`M540 1200 L${540 + Math.sin(f / 9) * 330} 760`} stroke="#0a0a14" strokeWidth={14} strokeLinecap="round" />
    <rect x={90} y={1290} width={900} height={90} fill="#f4e6cc" />
    {[230, 850].map((x) => (
      <g key={x}>
        <Glow x={x} y={1450} r={280} color="#fff4c8" o={0.75} big />
        <circle cx={x} cy={1450} r={74} fill="#fffbe6" />
      </g>
    ))}
    <rect x={150} y={1590} width={180} height={120} rx={30} fill="#12121e" />
    <rect x={750} y={1590} width={180} height={120} rx={30} fill="#12121e" />
    <Rain f={f} />
    <Dark o={0.12} />
  </Stage>
);

/* 9 – "Der Bus fuhr trotzdem einfach weiter."  In der Heckscheibe sitzen Schatten */
const B09: React.FC<SceneProps> = ({ f, dur }) => {
  const t = lerp(f, [0, dur], [0, 1]);
  const k = 1 - 0.6 * t;
  const eyes = lerp(f, [dur * 0.25, dur * 0.4], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.04} portrait>
      <Grad id="b9" a="#060a20" b="#23305e" />
      <Stars f={f} n={40} h={600} seed="b9" />
      <path d="M0 760 H1080 V1920 H0 Z" fill="#141a36" />
      <path d="M470 760 H610 L1240 1920 H-160 Z" fill="#232a4c" />
      {[0, 1, 2, 3, 4].map((i) => {
        const u = ((i / 5 + f * 0.012) % 1) ** 2;
        return <rect key={i} x={540 - 4 - 14 * u} y={770 + u * 1100} width={8 + 28 * u} height={20 + 130 * u} fill="#f4e6cc" opacity={0.6} />;
      })}
      <g transform={`translate(540 ${1310 - 450 * t}) scale(${k}) translate(0 ${Math.sin(f * 1.1) * 3})`}>
        <rect x={-330} y={-880} width={660} height={860} rx={50} fill="#c8403a" />
        <rect x={-270} y={-780} width={540} height={330} rx={30} fill="#ffe6a0" />
        {[-170, 0, 170].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy={-590 + (i % 2) * 16} r={60} fill={BLACK} />
            <path d={`M${x - 84} -450 Q${x - 74} -530 ${x} -534 Q${x + 74} -530 ${x + 84} -450 Z`} fill={BLACK} />
            {[-21, 21].map((d) => (
              <ellipse key={d} cx={x + d} cy={-592 + (i % 2) * 16} rx={10} ry={7} fill="#fff" opacity={eyes} />
            ))}
          </g>
        ))}
        <rect x={-270} y={-780} width={540} height={330} rx={30} fill="none" stroke="#2a1a20" strokeWidth={16} />
        <rect x={-330} y={-260} width={660} height={70} fill="#f4e6cc" />
        {[-260, 260].map((x) => (
          <g key={x}>
            <Glow x={x} y={-130} r={150} color="#ff3028" o={0.8} />
            <rect x={x - 44} y={-164} width={88} height={64} rx={16} fill="#ff5a48" />
          </g>
        ))}
        <rect x={-270} y={-30} width={130} height={80} rx={20} fill="#0a0a14" />
        <rect x={140} y={-30} width={130} height={80} rx={20} fill="#0a0a14" />
      </g>
      <Character x={300} y={2040} s={1.6} f={f} back shadow={false} {...LEON} />
      <Rain f={f} />
      <Dark o={0.1} />
    </Stage>
  );
};

/* 10 – "Ich wollte mich bedanken, aber die Frau war weg." */
const B10: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = dur * 0.5;
  const there = f < cut;
  const dark = Math.max(0, 1 - Math.abs(f - cut) / 3);
  return (
    <Stage f={f} dur={dur} zoom={0.08} portrait>
      <Street f={f} id="b10" />
      <Shelter f={f} />
      {there && <Oma x={740} y={1790} s={1.25} f={f} expr="neutral" look={0} />}
      {!there && [0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={740 + Math.sin(i * 2.4) * 90} cy={1500 - i * 90 - (f - cut) * 4} r={60 - i * 5} fill="#a8b8e0" opacity={Math.max(0, 0.3 - (f - cut) / 90)} filter="url(#blur20)" />
      ))}
      <Character x={330} y={1810} s={1.3} f={f} expr={there ? "happy" : "shocked"} look={1} {...LEON} />
      <Rain f={f} o={0.25} />
      <Dark o={0.1 + dark * 0.85} c="#000" />
    </Stage>
  );
};

/* 11 – "An der Haltestelle hing ein altes Suchplakat mit ihrem Gesicht." */
const B11: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.1, dur * 0.7], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.04} portrait>
      <Board />
      <Glow x={540} y={300} r={600} color="#fff0b0" o={0.3} big />
      <g transform={`translate(540 ${860 + 40 * t}) rotate(-3) scale(${0.95 + 0.4 * t})`}>
        <Poster who="oma" since="SEIT 1996" f={1} />
      </g>
      <Character x={300} y={2330 + 500 * t} s={1.8} f={f} back shadow={false} {...LEON} />
      <Dark o={0.14} />
    </Stage>
  );
};

/* 12 – "Sie wurde seit dreißig Jahren vermisst."  Das Foto schaut einen an */
const B12: React.FC<SceneProps> = ({ f, dur }) => {
  const m = lerp(f, [dur * 0.55, dur * 0.65], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Board />
      <g transform="translate(540 940) rotate(-3) scale(1.5)">
        <Poster who="oma" since="SEIT 1996" expr={m > 0.5 ? "shocked" : "neutral"} look={m} f={1} />
      </g>
      <ellipse cx={550} cy={1290} rx={400 * lerp(f, [dur * 0.2, dur * 0.4], [0, 1])} ry={112} fill="none" stroke={RED} strokeWidth={18} opacity={f > dur * 0.2 ? 0.85 : 0} transform="rotate(-3 550 1290)" />
      <Dark o={0.18} />
    </Stage>
  );
};

/* 13 – "Daneben hing noch ein ganz neues Plakat."  Foto noch vom Licht überstrahlt */
const B13: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.05, dur * 0.65], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.06} portrait>
      <g transform={`translate(${-t * 860} 0)`}>
        <Board />
        <g transform="translate(540 900) rotate(-3) scale(1.2)">
          <Poster who="oma" since="SEIT 1996" look={1} f={1} />
        </g>
        <g transform="translate(1400 900) rotate(2) scale(1.25)">
          <Poster who="ich" since="SEIT HEUTE" glare={0.97} f={1} />
        </g>
        <Glow x={1400} y={720} r={420} color="#fff" o={0.7} big />
      </g>
      <Dark o={0.12} />
    </Stage>
  );
};

/* 14 – "Auf dem Foto war ich."  Dann leuchten hinter mir die Scheinwerfer */
const B14: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = dur - 44;
  if (f >= cut) {
    const g = f - cut;
    const near = ease(lerp(g, [0, 30], [0, 1]));
    return (
      <Stage f={g} dur={44} zoom={0.08} portrait>
        <Street f={f} id="b14" />
        <g transform={`translate(700 ${1330 + 60 * near}) scale(${0.55 + 0.35 * near})`}>
          <rect x={-400} y={-1180} width={800} height={1200} rx={70} fill="#8a2a2a" />
          <rect x={-250} y={-1140} width={500} height={110} rx={14} fill="#120c08" />
          <text y={-1052} textAnchor="middle" fontFamily="Bebas Neue" fontSize={92} fill="#ffb03a">
            LETZTER BUS
          </text>
          <rect x={-350} y={-990} width={700} height={640} rx={44} fill="#0a1020" />
          <g opacity={lerp(g, [12, 20], [0, 1])}>
            <GlowEyes x={0} y={490} s={2.1} />
          </g>
          {[-280, 280].map((x) => (
            <g key={x}>
              <Glow x={x} y={-130} r={240} color="#fff4c8" o={0.8} big />
              <circle cx={x} cy={-130} r={78} fill="#fffbe6" />
            </g>
          ))}
        </g>
        <Character x={290} y={1800} s={1.9} f={f} shadow={false} pose="shake" expr="shocked" look={0.9} {...LEON} />
        <Rain f={f} />
        <rect width={1080} height={1920} fill="#000" opacity={g > 38 ? 1 : 0} />
      </Stage>
    );
  }
  return (
    <Stage f={f} dur={cut} zoom={0.2} portrait>
      <Board />
      <g transform="translate(540 900) rotate(2) scale(1.35)">
        <Poster who="ich" since="SEIT HEUTE" expr={f > cut * 0.7 ? "shocked" : "happy"} glare={lerp(f, [2, cut * 0.3], [0.97, 0])} f={1} />
      </g>
      <Dark o={0.12} />
    </Stage>
  );
};

export const SCENES = [B01, B02, B03, B04, B05, B06, B07, B08, B09, B10, B11, B12, B13, B14];
