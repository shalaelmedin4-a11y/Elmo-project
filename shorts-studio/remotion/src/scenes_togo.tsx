/* Wo wirst du diesmal geboren? – Togo, Zwillingsfiguren (Venavi). Alles aus der Sicht des toten Zwillings,
   deshalb ist "du" bis zum Spiegel (Szene 13) nie im Bild. */
import React from "react";
import { random } from "remotion";
import { Glow, LightRays, SceneProps, ease, lerp } from "./kit";
import { Dark } from "./scenes_klassenfoto";
import { Arm, Bed, Bust, Clay, Coast, Flash, HAND, Hand, House, Ink, K, Palm, Plate, Title, Venavi } from "./ink";
import { Z, intro, land, search } from "./ink_series";

const SK = "#80502f", SH = "#4f2f1e", BLUE = "#2f6a86", ORANGE = "#c8762a";

/* 3 Kofi schaut dich an */
const S03: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.12}>
    <Coast f={f} />
    <Palm x={90} y={1080} s={1.3} f={f} />
    <House x={870} y={1100} s={0.85} />
    <Bust who="kofi" print x={540} y={660} s={1.35} f={f} mouth="lächeln" brow={-0.4} />
  </Z>
);
/* 4 Waschen: Schwamm kommt auf die Kamera zu */
const S04: React.FC<SceneProps> = ({ f, dur }) => {
  const w = Math.sin(f / 5);
  return (
    <Z f={f} dur={dur}>
      <Coast f={f} />
      <Palm x={960} y={1080} s={1.2} f={f} />
      <Bust who="ama" print x={640} y={600} s={1.25} f={f} mouth="lächeln" lookY={0.4} />
      <Bust who="kofi" print x={190} y={850} s={0.85} f={f} look={0.8} mouth="lächeln" />
      <g transform={`translate(${w * 190} ${Math.abs(w) * 70})`}>
        <Arm d="M1010 1960 Q900 1640 650 1520" c={ORANGE} w={130} />
        <Ink w={10}>
          <path d="M360 1330 Q500 1270 640 1330 Q690 1450 630 1530 Q500 1590 370 1530 Q310 1440 360 1330 Z" fill="#d8b45a" />
          {[[430, 1390], [520, 1360], [590, 1420], [480, 1470], [560, 1500], [410, 1480]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={14} fill="#a8842e" strokeWidth={5} />)}
        </Ink>
        <Hand x={650} y={1540} rot={-70} mode="griff" c={SK} sh={SH} s={1.9} />
      </g>
      {Array.from({ length: 16 }).map((_, i) => {
        const y = 1700 - ((f * (3 + (i % 4)) + i * 130) % 1500);
        return <circle key={i} cx={60 + random("bu" + i) * 960 + Math.sin(f / 10 + i) * 20} cy={y} r={16 + (i % 5) * 9} fill="#e8f4f4" fillOpacity={0.22} stroke="#f4fbfb" strokeWidth={5} opacity={0.8} />;
      })}
    </Z>
  );
};
const Tisch: React.FC<{ f: number; mine: number; his: number; look?: number; children?: React.ReactNode }> = ({ f, mine, his, look = 0, children }) => (
  <g>
    <Clay />
    <Glow x={540} y={420} r={600} color="#ffb860" o={0.32} big />
    <Bust who="kofi" print x={540} y={620} s={1.1} f={f} lookY={look} look={0} mouth={his > 0 ? "lächeln" : "zu"} brow={his > 0 ? 0 : -0.7} />
    <Ink w={10}>
      <path d="M100 1220 H980 L1240 1960 H-160 Z" fill="#7a5636" />
      <path d="M340 1220 L220 1960 M740 1220 L860 1960" strokeWidth={6} opacity={0.6} />
    </Ink>
    <Plate x={540} y={1320} s={0.72} full={his} />
    <Plate x={540} y={1660} s={1.7} full={mine} />
    {children}
  </g>
);
/* 5 Bohnen */
const S05: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur}>
    <Tisch f={f} mine={f > dur * 0.55 ? 1 : 0} his={f > dur * 0.3 ? 1 : 0}>
      <g transform={`translate(0 ${-lerp(f, [dur * 0.55, dur * 0.8], [0, 700])})`} opacity={f > dur * 0.42 ? 1 : 0}>
        <Arm d="M1130 1180 Q960 1180 860 1420" c={ORANGE} w={110} />
        <Hand x={850} y={1440} rot={200} mode="griff" c={SK} sh={SH} s={1.7} />
      </g>
    </Tisch>
  </Z>
);
/* 6 Dein Teller bleibt voll */
const S06: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.16}>
    <Tisch f={f} mine={1} his={0} look={0.95}>
      {[0, 1, 2].map((i) => {
        const a = f / 5 + i * 2.1;
        return <circle key={i} cx={540 + Math.cos(a) * (150 + i * 60)} cy={1500 + Math.sin(a * 1.7) * 60} r={8} fill={K} />;
      })}
    </Tisch>
    <Dark o={0.26} />
  </Z>
);
/* 7 Nacht: Kofi schläft neben dir, dann Augen auf */
const S07: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.14}>
    <Clay c="#3a3650" y={2200} />
    <Bed x={540} y={640} s={1.35} who="kofi" cloth />
    <rect x={-60} y={-60} width={1200} height={2040} fill="#0c1230" opacity={0.42} />
    <LightRays x={780} y={-60} w={260} len={1900} angle={18} color="#9fc0ff" o={0.2} />
  </Z>
);
/* 8 Kofi flüstert, wartet */
const S08: React.FC<SceneProps> = ({ f, dur }) => {
  const talk = f < dur * 0.46;
  return (
    <Z f={f} dur={dur} z={0.22}>
      <Clay c="#3a3650" y={2200} />
      <Glow x={150} y={760} r={420} color="#ffb060" o={0.35} big />
      <Bust who="kofi" print x={540} y={640} s={1.75} f={f} mouth={talk ? "reden" : "zu"} lid={talk ? 0.3 : 0.05} brow={talk ? 0 : -0.8} />
      <Dark o={0.24} />
    </Z>
  );
};
/* 9 Er wird älter */
const S09: React.FC<SceneProps> = ({ f, dur }) => {
  const a = Math.round(dur * 0.38), b = Math.round(dur * 0.68);
  const n = f < a ? 0 : f < b ? 1 : 2;
  return (
    <Z f={f} dur={dur} z={0.05}>
      <Coast f={f} />
      <Palm x={930} y={1090} s={1.35} f={f} />
      <House x={200} y={1100} s={0.85} />
      <Title y={270} size={210} c="#e89a2c">{[6, 10, 14][n]}</Title>
      <Bust who={n < 2 ? "kofi" : "kofi2"} print x={540} y={[830, 740, 640][n]} s={[0.95, 1.12, 1.3][n]} f={f} mouth={n < 2 ? "lächeln" : "zu"} />
      {[a, b].map((t) => (f >= t && f < t + 8 ? <Flash key={t} f={f} at={t} len={7} /> : null))}
    </Z>
  );
};
/* 10 Striche an der Wand */
const S10: React.FC<SceneProps> = ({ f, dur }) => {
  const k = Math.floor(lerp(f, [0, dur * 0.55], [1, 6]));
  return (
    <Z f={f} dur={dur} z={0.08}>
      <Clay c="#7a6450" y={1700} />
      <g fontFamily={HAND} fill="#f0e6d0" stroke={K} strokeWidth={12} paintOrder="stroke" textAnchor="middle" fontSize={120}>
        <text x={300} y={260}>KOFI</text>
        <text x={790} y={260} fill="#e8762c">DU</text>
      </g>
      <path d="M545 180 V1690" stroke={K} strokeWidth={8} opacity={0.6} />
      {Array.from({ length: k }).map((_, i) => (
        <g key={i} stroke="#f0e6d0" strokeWidth={13} strokeLinecap="round">
          <path d={`M170 ${1420 - i * 200} H430`} />
          <path d={`M${660 + (i % 3) * 8} ${1420 + (i % 4) * 7 - 10} H${920 - (i % 2) * 12}`} stroke="#e8762c" />
        </g>
      ))}
      <g transform={`translate(${lerp(f, [dur * 0.6, dur * 0.8], [500, 0])} 0)`}>
        <Arm d="M1160 1880 Q1080 1700 960 1560" c={BLUE} w={120} />
        <Hand x={930} y={1540} rot={-32} mode="zeig" c={SK} sh={SH} s={1.5} />
      </g>
      <Dark o={0.16} />
    </Z>
  );
};
/* 11 Markt */
const S11: React.FC<SceneProps> = ({ f, dur }) => {
  const st = f > dur * 0.35;
  return (
    <Z f={f} dur={dur} z={0.2}>
      <rect x={-60} y={-60} width={1200} height={2040} fill="#c0a878" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Ink w={9}>
            <path d={`M${i * 380 - 60} 250 H${i * 380 + 340} L${i * 380 + 310} 400 H${i * 380 - 30} Z`} fill={["#a83426", "#2f6a86", "#c8902a"][i]} />
            <path d={`M${i * 380 - 20} 400 V1300 M${i * 380 + 300} 400 V1300`} strokeWidth={16} />
          </Ink>
          {[0, 1, 2].map((j) => <path key={j} d={`M${i * 380 + 20 + j * 100} 252 L${i * 380 + 26 + j * 94} 398`} stroke="#f0e2c0" strokeWidth={26} opacity={0.7} />)}
        </g>
      ))}
      <rect x={-60} y={1240} width={1200} height={760} fill="#8a6e48" stroke={K} strokeWidth={8} />
      <Bust who="onkel" x={170} y={690} s={0.95} f={f} look={st ? 0.5 : -0.9} lid={st ? 0.03 : 0.4} />
      <Bust who="ama" x={905} y={680} s={0.95} f={f + 20} look={st ? -0.5 : 0.9} lid={st ? 0.03 : 0.4} />
      <Bust who="junge" x={540} y={600} s={1.02} f={f + 45} look={st ? 0 : 0.9} lid={st ? 0.0 : 0.4} mouth={st ? "offen" : "zu"} glasses />
      <Dark o={st ? 0.22 : 0.05} />
    </Z>
  );
};
const Spiegel: React.FC<{ children: React.ReactNode; id: string }> = ({ children, id }) => (
  <g>
    <defs>
      <clipPath id={id}>
        <rect x={210} y={250} width={660} height={1160} rx={330} />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id})`}>
      <rect x={200} y={240} width={680} height={1200} fill="#8fa8a4" />
      {children}
      <path d="M260 700 L560 240 M320 860 L700 260" stroke="#fff" strokeWidth={26} opacity={0.18} />
    </g>
    <rect x={210} y={250} width={660} height={1160} rx={330} fill="none" stroke={K} strokeWidth={62} />
    <rect x={210} y={250} width={660} height={1160} rx={330} fill="none" stroke="#c8902a" strokeWidth={42} />
  </g>
);
/* 12 Am Spiegel vorbei */
const S12: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [0, dur * 0.95], [0, 1]));
  return (
    <Z f={f} dur={dur} z={0.12}>
      <Clay />
      <g transform={`translate(${(1 - t) * 900} ${Math.sin(f / 4) * 9})`}>
        <Spiegel id="g12">
          <Bust who="kofi2" print x={700 - 60 * t} y={600} s={0.95} f={f} look={-0.6} />
          <rect x={200} y={240} width={680} height={1200} fill="#0a0c14" opacity={0.6 * t} />
        </Spiegel>
      </g>
      <Dark o={0.2 + 0.15 * t} />
    </Z>
  );
};
/* 13 Du bist aus Holz */
const S13: React.FC<SceneProps> = ({ f, dur }) => {
  const hit = f >= dur * 0.42;
  return (
    <Z f={f} dur={dur} z={0.45}>
      <Clay />
      <Spiegel id="g13">
        <Bust who="kofi2" print x={690} y={560} s={0.92} f={f} look={-0.7} lookY={0.6} />
        <Venavi x={460} y={1330} s={1.05} />
        <Arm d="M860 1240 Q640 1340 470 1200" c={BLUE} w={80} />
        <Hand x={450} y={1190} rot={-80} mode="griff" c={SK} sh={SH} s={1.1} />
        {!hit && <rect x={200} y={240} width={680} height={1200} fill="#05060c" opacity={0.86} />}
      </Spiegel>
      <Dark o={0.26} />
      {hit && <Flash f={f} at={Math.ceil(dur * 0.42)} len={6} />}
    </Z>
  );
};
/* 14 Zwei Wiegen, eine leer */
const S14: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.08}>
    <Clay c="#4a4250" />
    <LightRays x={740} y={-60} w={320} len={1700} angle={0} color="#dfe8ff" o={0.3} />
    {[290, 790].map((x, i) => (
      <g key={x} transform={`rotate(${i ? 0 : Math.sin(f / 14) * 4} ${x} 1500)`}>
        <Ink w={10}>
          <path d={`M${x - 200} 900 H${x + 200} L${x + 160} 1380 H${x - 160} Z`} fill="#7a5636" />
          <path d={`M${x - 200} 900 Q${x} 860 ${x + 200} 900 Q${x} 1000 ${x - 200} 900 Z`} fill="#e6dfcb" />
          <path d={`M${x - 190} 1400 Q${x} 1500 ${x + 190} 1400`} fill="none" strokeWidth={26} />
        </Ink>
        {i === 0 && (
          <g>
            <Bust who="kofi" x={x} y={800} s={0.62} body={false} lid={1} still />
            <Ink w={9}>
              <path d={`M${x - 170} 900 Q${x} 860 ${x + 170} 900 L${x + 150} 1010 Q${x} 1050 ${x - 150} 1010 Z`} fill={BLUE} />
            </Ink>
          </g>
        )}
      </g>
    ))}
    <Dark o={0.2} />
  </Z>
);
/* 15 Schnitzen */
const S15: React.FC<SceneProps> = ({ f, dur }) => {
  const hit = (f % 14) / 14;
  const done = f > dur * 0.5;
  return (
    <Z f={f} dur={dur} z={0.1}>
      <Clay c="#5a4838" y={1560} />
      <Glow x={540} y={760} r={620} color="#ffb060" o={0.42} big />
      <Venavi x={540} y={1420} s={1.75} raw={done ? 0 : 1} bare />
      <Ink w={10}>
        <rect x={120} y={1420} width={840} height={70} fill="#6e4c30" />
      </Ink>
      {!done && (
        <g>
          <g transform={`translate(${-20 * (1 - hit)} 0)`}>
            <Arm d="M-60 1180 Q80 900 260 800" c="#6a5038" w={104} />
            <Ink w={9}>
              <path d="M270 780 L420 640 L446 664 L300 812 Z" fill="#8a9494" />
              <path d="M220 830 L280 772 L312 804 L250 862 Z" fill="#a83426" />
            </Ink>
            <Hand x={250} y={850} rot={44} mode="griff" c={SK} sh={SH} s={1.4} />
          </g>
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={430 + (random("sp" + i) - 0.7) * 500 * hit} y={650 + hit * hit * 700 * random("sq" + i) - 200 * hit} width={30} height={12} fill="#c8904e" stroke={K} strokeWidth={4} transform={`rotate(${f * 20 + i * 50} ${430 + (random("sp" + i) - 0.7) * 500 * hit} ${650 + hit * hit * 700 * random("sq" + i) - 200 * hit})`} />
          ))}
        </g>
      )}
      {done && <Glow x={540} y={530} r={260} color="#ffe8b0" o={0.4 * lerp(f, [dur * 0.55, dur * 0.8], [0, 1])} big />}
    </Z>
  );
};
/* 16 Glück / Unglück */
const S16: React.FC<SceneProps> = ({ f, dur }) => {
  const bad = f >= dur * 0.46;
  const bl = bad && (f % 23 < 3);
  return (
    <Z f={f} dur={dur} z={0.12}>
      <Coast f={bad ? f * 4 : f} night={bad} />
      {!bad && <circle cx={220} cy={320} r={110} fill="#ffe08a" stroke={K} strokeWidth={9} />}
      <Palm x={930} y={1090} s={1.35} f={bad ? f * 5 : f} />
      <House x={210} y={1100} s={0.9} />
      <Venavi x={560} y={1660} s={1.65} />
      {bad ? (
        <g>
          {Array.from({ length: 50 }).map((_, i) => {
            const y = (random("ry" + i) * 2000 + f * 60) % 2100 - 100;
            const x = random("rx" + i) * 1200;
            return <path key={i} d={`M${x} ${y} l-24 90`} stroke="#b8c8d8" strokeWidth={5} opacity={0.5} />;
          })}
          {bl && <path d="M230 -20 L330 260 L250 280 L390 620" stroke="#fff" strokeWidth={18} fill="none" />}
          <rect x={-60} y={-60} width={1200} height={2040} fill={bl ? "#dfe8ff" : "#05081a"} opacity={bl ? 0.3 : 0.32} />
        </g>
      ) : (
        <Glow x={560} y={1000} r={560} color="#ffe08a" o={0.35} big />
      )}
    </Z>
  );
};
/* 17 Alter Kofi füttert dich */
const S17: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.4, dur * 0.8], [0, 1]));
  return (
    <Z f={f} dur={dur} z={0.1}>
      <Clay />
      <Glow x={240} y={500} r={520} color="#ffb860" o={0.36} big />
      <Bust who="kofi3" print x={540} y={620} s={1.4} f={f} mouth="lächeln" lid={0.45} />
      <g transform={`translate(${-160 * t} ${-60 * t}) scale(${1 + 0.12 * t})`}>
        <Arm d="M1130 1900 Q1060 1600 900 1500" c={BLUE} w={120} />
        <Ink w={10}>
          <path d="M880 1490 L640 1400" strokeWidth={42} />
          <path d="M880 1490 L640 1400" stroke="#8a9494" strokeWidth={24} />
          <ellipse cx={570} cy={1376} rx={104} ry={64} fill="#8a9494" transform="rotate(18 570 1376)" />
          <path d="M480 1346 Q560 1262 660 1390 Q560 1430 480 1346 Z" fill="#8e4422" />
        </Ink>
        <Hand x={900} y={1520} rot={-60} mode="griff" c={SK} sh={SH} s={1.5} />
      </g>
    </Z>
  );
};
/* 18 Leerer Stuhl */
const S18: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.16}>
    <Clay c="#5a4c42" />
    <Ink w={11}>
      <rect x={90} y={430} width={420} height={1054} fill="#d8d0b0" />
      <path d="M510 430 L640 520 V1600 L510 1484 Z" fill="#5a3820" />
    </Ink>
    <path d="M90 1484 H510 L900 1980 H200 Z" fill="#f0e8c8" opacity={0.28} />
    <Ink w={10}>
      <path d="M690 900 H960 V960 H690 Z M700 1040 H950 V1090 H700 Z" fill="#7a5636" />
      <path d="M690 860 L676 1700 M960 860 L974 1700" strokeWidth={36} />
      <path d="M690 860 L676 1700 M960 860 L974 1700" stroke="#7a5636" strokeWidth={22} />
      <path d="M660 1290 H990 L1020 1360 H630 Z" fill="#8a6440" />
    </Ink>
    <Plate x={825} y={1270} s={0.62} full={0} />
    {Array.from({ length: 26 }).map((_, i) => (
      <circle key={i} cx={160 + random("dx" + i) * 700 + Math.sin(f / 30 + i) * 30} cy={(random("dy" + i) * 1500 + f * 0.7) % 1500 + 200} r={4 + (i % 3) * 2} fill="#fff4d0" opacity={0.4} />
    ))}
    <Dark o={0.18} />
  </Z>
);
/* 19 Du wartest. Hunger */
const S19: React.FC<SceneProps> = ({ f, dur }) => {
  const t = f / dur;
  const s = f > dur * 0.5 ? 3.0 + 0.7 * t : 1.35;
  const y = f > dur * 0.5 ? 640 + 505 * s : 1330;
  return (
    <Z f={f} dur={dur} z={0.08}>
      <Clay c="#2c2630" y={1500} floor="#1c1614" />
      <LightRays x={300} y={-60} w={300} len={1900} angle={-14} color="#9fc0ff" o={0.18} />
      <Ink w={10}>
        <rect x={80} y={1330} width={920} height={64} fill="#5a3820" />
      </Ink>
      <Venavi x={540} y={y} s={s} />
      {f <= dur * 0.5 && <Plate x={810} y={1330} s={0.6} full={0} />}
      {f <= dur * 0.5 && <path d="M80 1130 L240 1330 M80 1200 Q150 1210 180 1255 M80 1270 Q120 1270 130 1310 M120 1330 Q150 1260 210 1290" stroke="#c8c8d0" strokeWidth={4} fill="none" opacity={0.6} />}
      <Dark o={0.36} />
      <rect width={1080} height={1920} fill="#000" opacity={lerp(f, [dur - 5, dur], [0, 1])} />
    </Z>
  );
};
/* 20 Viele Figurenpaare */
const S20: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.1}>
    <Clay c="#4a3a34" y={1760} />
    {[0, 1].map((r) => (
      <g key={r}>
        <Ink w={10}>
          <rect x={30} y={860 + r * 640} width={1020} height={50} fill="#6e4c30" />
        </Ink>
        {[0, 1, 2].map((p) => [-68, 68].map((d) => <Venavi key={`${p}${d}`} x={200 + p * 340 + d} y={860 + r * 640} s={0.62 + ((p + r) % 2) * 0.1} rot={((p * 7 + d) % 5) - 2} />))}
        {[370, 710].map((x, i) => (
          <g key={x}>
            <Ink w={6}>
              <rect x={x - 14} y={780 + r * 640} width={28} height={80} fill="#f0e6d0" />
              <path d={`M${x} ${730 + r * 640} q${16 + 4 * Math.sin(f / 3 + i)} 30 0 46 q-16 -16 0 -46 Z`} fill="#ffb040" />
            </Ink>
            <Glow x={x} y={750 + r * 640} r={210 + 14 * Math.sin(f / 4 + i * 2)} color="#ffb040" o={0.4} />
          </g>
        ))}
      </g>
    ))}
    <Dark o={0.1} />
  </Z>
);
/* 21 Mama trägt die Figur im Tuch */
const S21: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.1}>
    <Coast f={f} />
    <Glow x={540} y={560} r={760} color="#ffd890" o={0.55} big />
    <Palm x={80} y={1090} s={1.3} f={f} />
    <Bust who="ama" print x={540} y={560} s={1.3} f={f} mouth="lächeln" lid={0.5 + 0.5 * lerp(f, [dur * 0.6, dur * 0.75], [0, 1])} rot={7 * ease(lerp(f, [dur * 0.4, dur * 0.7], [0, 1]))} />
    <Venavi x={540} y={1960} s={1.28} rot={-5} />
    <Ink w={10}>
      <path d="M190 1480 Q540 1640 900 1440 L960 1980 H120 Z" fill={ORANGE} />
      <path d="M200 1530 Q540 1700 896 1500 M190 1640 Q540 1800 920 1610" fill="none" stroke="#f0e2c0" strokeWidth={12} />
    </Ink>
    <Arm d="M170 1180 Q120 1520 420 1640" c={ORANGE} w={104} />
    <Hand x={440} y={1650} rot={78} c={SK} sh={SH} s={1.5} />
  </Z>
);
const S22 = search("Venavi Togo", [
  <React.Fragment key={0}><Clay c="#4a3a34" /><Venavi x={320} y={1160} s={1.7} /><Venavi x={760} y={1160} s={1.7} /></React.Fragment>,
  <React.Fragment key={1}><Coast /><Palm x={420} y={1080} s={1.8} /></React.Fragment>,
  <React.Fragment key={2}><Coast /><Bust who="ama" print x={540} y={600} s={1.8} mouth="lächeln" /></React.Fragment>,
  <React.Fragment key={3}><rect width={1080} height={1210} fill="#1c1614" /><Venavi x={540} y={2020} s={2.9} /></React.Fragment>,
], BLUE, [SK, SH]);

export const SCENES = [intro(1.1, 7), land("TOGO", "An der Küste von Westafrika", "768", 1.1, 7, 900), S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22];
