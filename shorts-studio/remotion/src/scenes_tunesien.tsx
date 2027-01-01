/* Wo wirst du diesmal geboren? – Tunesien, Boussaadia ("Vater von Saadia"). "du" ist die geraubte Tochter:
   man sieht mit ihren Augen, von ihr selbst nur die Hände. */
import React from "react";
import { random } from "remotion";
import { Glow, LightRays, SceneProps, ease, lerp } from "./kit";
import { Dark } from "./scenes_klassenfoto";
import { Arm, Back, BlueDoor, Bouss, Bust, Camel, Clay, Cone, Desert, Flash, Gasse, Hand, Ink, K, Mask, Rags, Title, Who } from "./ink";
import { Z, intro, land, search } from "./ink_series";

const SK = "#80502f", SH = "#4f2f1e", KLEID = "#9a8a6a";
const Tears: React.FC<{ f: number; x: number; y: number; s: number }> = ({ f, x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((d) => {
      const p = ((f + (d > 0 ? 9 : 0)) % 24) / 24;
      return <g key={d}><path d={`M${d * 56} 16 q${d * 8} 40 ${d * 2} 84`} stroke="#b8dcec" strokeWidth={10} fill="none" opacity={0.7} /><path d={`M${d * 60} ${16 + 120 * p} q-11 20 0 28 q11 -8 0 -28 Z`} fill="#b8dcec" stroke={K} strokeWidth={4} /></g>;
    })}
  </g>
);
/** Vater ohne Maske, im Fetzenkleid */
const Vater: React.FC<{ x: number; y: number; s: number; f?: number; rags?: boolean; cry?: boolean } & Partial<React.ComponentProps<typeof Bust>>> = ({ x, y, s, f = 0, rags = true, cry, ...p }) => (
  <g>
    {rags && <g transform={`translate(${x} ${y}) scale(${s})`}><Ink w={9}><path d="M-50 110 H50 V290 H-50 Z" fill={SH} /></Ink><Rags f={f} /></g>}
    <Bust who="vater" x={x} y={y} s={s} f={f} body={!rags} {...p} />
    {cry && <Tears f={f} x={x} y={y} s={s} />}
  </g>
);

/* 3 Boden putzen */
const S03: React.FC<SceneProps> = ({ f, dur }) => {
  const w = Math.sin(f / 7);
  return (
    <Z f={f} dur={dur} z={0.08}>
      <rect x={-60} y={-60} width={1200} height={2040} fill="#d8ceb4" />
      {Array.from({ length: 7 }).map((_, r) => Array.from({ length: 4 }).map((_, c) => (
        <g key={`${r}${c}`} transform={`translate(${c * 290 + 105} ${r * 290 + 90})`}>
          <rect x={-143} y={-143} width={286} height={286} fill={(r + c) % 2 ? "#e4dcc8" : "#d0c4a4"} stroke={K} strokeWidth={6} />
          <path d="M0 -112 L34 -34 L112 0 L34 34 L0 112 L-34 34 L-112 0 L-34 -34 Z" fill="#2c6a9a" stroke={K} strokeWidth={6} />
          <circle r={26} fill="#d8a83a" stroke={K} strokeWidth={6} />
          <path d="M-143 -143 h62 q-4 58 -62 62 Z M143 -143 h-62 q4 58 62 62 Z M-143 143 h62 q-4 -58 -62 -62 Z M143 143 h-62 q4 -58 62 -62 Z" fill="#4a7a5a" stroke={K} strokeWidth={5} />
        </g>
      )))}
      <Ink w={11}>
        <ellipse cx={860} cy={560} rx={170} ry={170} fill="#7a5636" />
        <ellipse cx={860} cy={560} rx={132} ry={132} fill="#6a98a8" />
        <path d="M780 530 q40 -26 80 0 t80 0 M800 600 q30 -20 60 0 t60 0" fill="none" stroke="#dfeef0" strokeWidth={7} />
      </Ink>
      <g transform={`translate(${w * 170} ${Math.cos(f / 7) * 60})`}>
        <path d="M250 800 Q540 660 830 800 Q900 960 760 1040 Q540 1100 320 1040 Q190 960 250 800 Z" fill="#fff" opacity={0.35} />
        <Ink w={10}><path d="M320 820 Q430 760 560 800 Q690 760 770 840 Q800 940 740 1010 Q560 1060 360 1010 Q280 920 320 820 Z" fill="#c8bfa4" /><path d="M400 850 q60 40 40 110 M620 830 q-20 60 30 130" fill="none" strokeWidth={6} opacity={0.5} /></Ink>
        <Arm d="M200 2050 Q260 1500 430 1010" c={KLEID} w={120} />
        <Arm d="M880 2050 Q820 1500 650 1010" c={KLEID} w={120} />
        <Hand x={440} y={980} rot={10} s={1.6} c={SK} sh={SH} />
        <Hand x={640} y={980} rot={-10} s={1.6} flip c={SK} sh={SH} />
      </g>
      <Dark o={0.16} />
    </Z>
  );
};
/* 4 Nicht fragen */
const S04: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.14}>
    <Clay c="#b8a888" y={1500} floor="#6a7a80" />
    <BlueDoor x={540} y={1500} s={1.35} />
    <Bust who="frau2" x={540} y={600} s={1.45} f={f} lookY={0.7} lid={0.4} brow={0.7} />
    <g transform={`translate(0 ${lerp(f, [dur * 0.35, dur * 0.5], [900, 0])})`}>
      <Arm d="M960 1960 Q960 1400 600 980" c="#3a4a62" w={120} />
      <Hand x={585} y={950} rot={-8} mode="zeig" s={1.5} c="#c49a78" sh="#8e684c" />
    </g>
    <Dark o={0.26} />
  </Z>
);
const Gitter: React.FC<{ night?: boolean; children?: React.ReactNode }> = ({ night, children }) => (
  <g>
    <rect x={-60} y={-60} width={1200} height={2040} fill={night ? "#2a2c40" : "#8a7a60"} />
    <clipPath id="git"><path d="M200 1080 V480 Q210 220 540 210 Q870 220 880 480 V1080 Z" /></clipPath>
    <g clipPath="url(#git)">
      <rect x={100} y={100} width={900} height={1100} fill={night ? "#1c2850" : "#f0dca0"} />
      {children}
      <g stroke={K} strokeWidth={20} fill="none">
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${200 + i * 136} 200 V1100`} />)}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M180 ${260 + i * 136} H900`} />)}
      </g>
      <g stroke="#2c6a9a" strokeWidth={9} fill="none">
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${200 + i * 136} 200 V1100`} />)}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M180 ${260 + i * 136} H900`} />)}
      </g>
    </g>
    <path d="M200 1080 V480 Q210 220 540 210 Q870 220 880 480 V1080 Z" fill="none" stroke={K} strokeWidth={54} />
    <path d="M200 1080 V480 Q210 220 540 210 Q870 220 880 480 V1080 Z" fill="none" stroke="#2c6a9a" strokeWidth={34} />
  </g>
);
/* 5 Eisen klappert, Schatten zieht am Fenster vorbei */
const S05: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.2}>
    <Gitter>
      <g filter="url(#blur8)"><Bouss x={lerp(f, [dur * 0.3, dur], [-60, 900])} y={840 + Math.abs(Math.sin(f / 5)) * -30} s={0.95} f={f} arms={false} fill="#000" /></g>
    </Gitter>
    <LightRays x={540} y={900} w={620} len={1100} angle={0} color="#ffe8a8" o={0.24} />
    <Dark o={0.16} />
  </Z>
);
/* 6 Alle rennen */
const S06: React.FC<SceneProps> = ({ f, dur }) => {
  const L: [Who, number, number][] = [["junge", 250, 0], ["kind", 800, 0.16], ["teen", 480, 0.34]];
  const er = f > dur * 0.58;
  return (
    <Z f={f} dur={dur} z={0.1}>
      <Gasse />
      {er && <Bouss x={540} y={850 - 40 * lerp(f, [dur * 0.58, dur], [0, 1])} s={0.26 + 0.16 * lerp(f, [dur * 0.58, dur], [0, 1])} f={f} />}
      {L.map(([w, x, d]) => {
        const t = lerp(f, [dur * d, dur * (d + 0.42)], [0, 1]);
        if (t <= 0 || t >= 1) return null;
        const s = 0.35 + 1.9 * t * t;
        return <Bust key={w} who={w} x={540 + (x - 540) * (0.5 + 2.4 * t * t)} y={880 - 120 * t - Math.abs(Math.sin(f / 2.6)) * 50 * s} s={s} f={f} lid={0} mouth="offen" brow={-0.9} rot={Math.sin(f / 2.6) * 7} />;
      })}
      <Dark o={er ? 0.24 : 0.02} />
    </Z>
  );
};
/* 7 Maske, Hut, Fetzen */
const S07: React.FC<SceneProps> = ({ f, dur }) => {
  const n = f < dur * 0.36 ? 0 : f < dur * 0.64 ? 1 : 2;
  const a = [0, dur * 0.36, dur * 0.64][n], t = (f - a) / (dur * 0.33);
  return (
    <Z f={f} dur={dur} z={0}>
      <rect x={-60} y={-60} width={1200} height={2040} fill={["#3a2418", "#8fb8cc", "#2c2622"][n]} />
      <Glow x={540} y={700} r={760} color={["#e0802c", "#fff0c0", "#c88a4a"][n]} o={0.4} big />
      <Bouss x={540 + (n === 1 ? 20 - 40 * t : 0)} y={[640, 1210, 20][n] - (n === 2 ? 190 * t : 0)} s={[2.5 + 0.35 * t, 1.75, 1.9][n]} f={f} arms={n === 2} look={n ? 0 : Math.sin(f / 9)} />
      <Dark o={0.14} />
      {n > 0 && f - a < 6 && <Flash f={f} at={Math.ceil(a)} len={5} />}
    </Z>
  );
};
/* 8 Name */
const S08: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.2}>
    <Gasse />
    <Dark o={0.46} />
    <Glow x={540} y={720} r={560} color="#e0602c" o={0.35} big />
    <Bouss x={540} y={740} s={1.15} f={f} />
  </Z>
);
/* 9 Dreht sich und singt */
const S09: React.FC<SceneProps> = ({ f, dur }) => {
  const c = Math.cos(f / 4.2);
  return (
    <Z f={f} dur={dur} z={0.06}>
      <Gasse />
      <ellipse cx={540} cy={1700} rx={360} ry={60} fill="#000" opacity={0.35} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={540} cy={1180 + i * 170} rx={430 + i * 30} ry={80} fill="none" stroke="#fff4d8" strokeWidth={9} strokeDasharray="160 340" strokeDashoffset={-f * 46 + i * 120} opacity={0.55} />)}
      <Bouss x={540 + Math.sin(f / 9) * 60} y={760 - Math.abs(Math.sin(f / 4.2)) * 30} s={0.92} f={f} fly={0.8} turn={c} rot={Math.sin(f / 9) * 5} />
      <Dark o={0.12} />
    </Z>
  );
};
/* 10 Erwachsene lachen, Kinder schreien */
const S10: React.FC<SceneProps> = ({ f, dur }) => {
  const b = ease(lerp(f, [dur * 0.3, dur * 0.3 + 6], [1, 0]));
  const h = Math.abs(Math.sin(f / 3)) * 16;
  return (
    <Z f={f} dur={dur} z={0.05}>
      <clipPath id="o10"><rect x={-60} y={-60} width={1200} height={1030} /></clipPath>
      <clipPath id="u10"><rect x={-60} y={0} width={1200} height={1100} /></clipPath>
      <rect x={-60} y={-60} width={1200} height={2040} fill={K} />
      <g clipPath="url(#o10)">
        <rect x={-60} y={-60} width={1200} height={1080} fill="#d8c49a" />
        <BlueDoor x={540} y={1060} s={1.1} />
        <Bust who="onkel" hat x={220} y={500 - h} s={1.05} f={f} mouth="offen" lid={0.7} rot={-7} />
        <Bust who="frau1" x={860} y={520 - h * 0.7} s={1.05} f={f + 9} mouth="offen" lid={0.75} rot={7} />
        <Bust who="br1" x={540} y={460 + h * 0.6} s={1.08} f={f + 20} mouth="offen" lid={0.75} />
      </g>
      <g transform={`translate(0 ${970 + 1000 * b})`} clipPath="url(#u10)">
        <rect x={-60} y={0} width={1200} height={1080} fill="#3a4658" />
        {(["kind", "junge", "teen"] as Who[]).map((w, i) => <Bust key={w} who={w} x={230 + i * 310} y={560 + (i % 2) * 60} s={1.05} f={f} lid={0} mouth="offen" brow={-1} rot={Math.sin(f * 1.7 + i) * 4} look={[0.5, 0, -0.5][i]} />)}
        <rect x={-60} y={-4} width={1200} height={24} fill={K} />
      </g>
    </Z>
  );
};
/* 11 Nachts unter deinem Fenster */
const S11: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.24}>
    <Gitter night>
      <circle cx={300} cy={380} r={70} fill="#e8ecdc" />
      <g filter="url(#blur4)"><Bouss x={600} y={1190 - 400 * ease(lerp(f, [dur * 0.38, dur * 0.8], [0, 1]))} s={1.0} f={f} arms={false} fill="#000" /></g>
      {f > dur * 0.72 && f % 50 > 5 && [-60, 60].map((d) => <ellipse key={d} cx={600 + d} cy={774} rx={20} ry={13} fill="#f4f0d8" />)}
    </Gitter>
    <path d="M150 1230 H930 L1060 1940 H20 Z" fill="#9fb8ff" opacity={0.1} />
    <Dark o={0.26} />
  </Z>
);
/* 12 Du kennst das Lied: Erinnerung */
const S12: React.FC<SceneProps> = ({ f, dur }) => {
  const m = f > dur * 0.5;
  return (
    <Z f={f} dur={dur} z={0.14}>
      {m ? (
        <g>
          <rect x={-60} y={-60} width={1200} height={2040} fill="#c88a4a" />
          <Glow x={540} y={560} r={900} color="#ffe0a0" o={0.8} big />
          <Vater rags={false} x={540} y={600} s={1.5} f={f} mouth="reden" lid={0.4} lookY={0.6} brow={-0.3} rot={Math.sin(f / 12) * 5} />
          {[0, 1, 2, 3].map((i) => { const p = ((f * 1.3 + i * 22) % 90) / 90; return <text key={i} x={200 + i * 230 + Math.sin(f / 9 + i) * 30} y={980 - 820 * p} fontSize={110} fill="#fff4d0" stroke={K} strokeWidth={10} paintOrder="stroke" opacity={Math.sin(Math.PI * p)}>{i % 2 ? "♪" : "♫"}</text>; })}
          <Flash f={f} at={Math.ceil(dur * 0.5)} len={9} />
        </g>
      ) : (
        <g>
          <Gitter night><circle cx={300} cy={380} r={70} fill="#e8ecdc" /></Gitter>
          <Arm d="M1000 2000 Q960 1500 740 1160" c={KLEID} w={120} />
          <Hand x={725} y={1130} rot={-18} s={1.7} c={SK} sh={SH} />
          <Dark o={0.3} />
        </g>
      )}
    </Z>
  );
};
/* 13 Türspalt */
const S13: React.FC<SceneProps> = ({ f, dur }) => {
  const w = 50 + 330 * ease(lerp(f, [dur * 0.3, dur * 0.85], [0, 1]));
  return (
    <Z f={f} dur={dur} z={0.08}>
      <Gasse night />
      <Bouss x={560} y={800} s={0.6} f={Math.floor(f / 30) * 2} arms={false} rot={3} />
      <Glow x={560} y={780} r={360} color="#9fb8ff" o={0.25} big />
      <Ink w={12}>
        <path d={`M-80 -60 H${540 - w / 2} V1980 H-80 Z`} fill="#1a3a56" />
        <path d={`M1160 -60 H${540 + w / 2} V1980 H1160 Z`} fill="#16324a" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <g key={i} fill={K}><circle cx={540 - w / 2 - 60} cy={130 + i * 270} r={15} /><circle cx={540 + w / 2 + 60} cy={130 + i * 270} r={15} /><circle cx={540 - w / 2 - 230} cy={130 + i * 270} r={15} /><circle cx={540 + w / 2 + 230} cy={130 + i * 270} r={15} /></g>)}
      </Ink>
      <Hand x={540 + w / 2 + 40} y={1480} rot={-74} mode="offen" s={1.7} c={SK} sh={SH} />
      <Dark o={0.14} />
    </Z>
  );
};
/* 14 Maske ab */
const S14: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.12, dur * 0.42], [0, 1]));
  return (
    <Z f={f} dur={dur} z={0.2}>
      <Gasse night />
      <Glow x={540} y={560} r={600} color="#9fb8ff" o={0.3} big />
      <Vater x={540} y={640} s={1.4} f={f} lid={0.45} lookY={0.5} brow={-1} mouth="traurig" cry={f > dur * 0.5} />
      <g transform={`translate(540 640) scale(1.4)`}><g opacity={t < 1 ? 1 : 1} transform={`translate(0 ${-40 * t})`}><Cone /></g></g>
      <g transform={`translate(${540 - 230 * t} ${640 + 820 * t}) rotate(${-16 * t}) scale(1.4)`}>
        <Mask eyes={t < 0.05} />
        <Hand x={-150} y={110} rot={60} mode="griff" s={1.2} c={SK} sh={SH} />
      </g>
      <Dark o={0.14} />
    </Z>
  );
};
/* 15 Was der Name heißt */
const S15: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.08}>
    <rect x={-60} y={-60} width={1200} height={2040} fill="#14161f" />
    <Glow x={540} y={1300} r={760} color="#3a5aa0" o={0.4} big />
    <Title y={330} size={190} c="#e8e6e0">BOU</Title>
    <Title y={450} size={92} c="#e8a83a" o={lerp(f, [dur * 0.4, dur * 0.5], [0, 1])}>= Vater von</Title>
    <Title y={660} size={190} c="#e8762c" o={lerp(f, [dur * 0.6, dur * 0.7], [0, 1])}>SAADIA</Title>
    <g transform="translate(540 1520) rotate(-8) scale(1.25)"><Mask eyes={false} /><Cone /></g>
  </Z>
);
/* 16 Karawane */
const S16: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.08}>
    <Desert sky="#3a2030" sky2="#d86a38" a="#4a2a24" b="#3a201c" c="#2c1814" />
    <circle cx={760} cy={800} r={150} fill="#f0a050" opacity={0.9} />
    <Desert2 />
    <g transform={`translate(${-f * 1.7} ${Math.sin(f / 7) * 3})`}>
      <g transform="translate(1160 0) scale(-1 1)">
        <Camel x={830} y={1050} s={1.0} f={f} />
        <Camel x={450} y={1060} s={1.0} f={f + 12} />
        <Back x={640} y={1060} s={0.42} f={f} walk fill="#1c1410" />
        <Back x={250} y={1065} s={0.44} f={f + 9} walk fill="#1c1410" />
        <Back x={110} y={1066} s={0.26} f={f + 4} walk fill="#1c1410" />
        <path d="M232 930 Q180 1010 120 1000" stroke="#1c1410" strokeWidth={7} fill="none" />
      </g>
    </g>
    <g transform={`translate(0 ${lerp(f, [dur * 0.55, dur * 0.8], [500, 0])})`}>
      <Arm d="M1120 2050 Q1000 1760 800 1560" c="#8a6a48" w={130} />
      <Hand x={780} y={1540} rot={-46} s={1.9} c={SK} sh={SH} />
    </g>
    <Dark o={0.1} />
  </Z>
);
const Desert2: React.FC = () => <path d="M-60 1040 Q300 1080 560 1050 Q820 1030 1140 1070 V1980 H-60 Z" fill="#3a201c" stroke={K} strokeWidth={8} />;
/* 17 Durch die Wüste */
const S17: React.FC<SceneProps> = ({ f, dur }) => {
  const t = f / dur;
  return (
    <Z f={f} dur={dur} z={0.06}>
      <Desert />
      <circle cx={540} cy={430} r={190} fill="#fff0c0" stroke={K} strokeWidth={9} />
      <Glow x={540} y={430} r={480} color="#fff0c0" o={0.6} big />
      {Array.from({ length: 12 }).map((_, i) => {
        const u = i / 12, y = 1900 - 780 * u - 60 * t, s = 1.3 - u;
        return <ellipse key={i} cx={470 + 120 * u + (i % 2 ? 34 : -34) * s} cy={y} rx={24 * s} ry={36 * s} fill="#7a5426" opacity={0.7} />;
      })}
      <g transform={`translate(${590 + 12 * Math.sin(f / 9)} ${1150 - 60 * t}) scale(${0.78 - 0.14 * t})`}>
        <Back x={0} y={0} s={1} f={f} walk shirt="#8a6a48" />
        <g transform="translate(0 -520) scale(.42)"><g transform="translate(0 40)"><Rags f={f * 1.6} fly={0.25} long={3} /></g></g>
        <path d="M-80 -500 Q-92 -620 0 -624 Q92 -620 80 -500 Q70 -426 0 -424 Q-70 -426 -80 -500 Z" fill="#1c1512" stroke={K} strokeWidth={9} />
      </g>
      {Array.from({ length: 24 }).map((_, i) => <path key={i} d={`M${(random("sx" + i) * 1400 + f * (16 + (i % 5) * 4)) % 1400 - 160} ${700 + random("sy" + i) * 1100} h${60 + (i % 4) * 30}`} stroke="#fff0c8" strokeWidth={5} opacity={0.5} strokeLinecap="round" />)}
    </Z>
  );
};
/* 18 Kleine Hand in großer Hand */
const S18: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.1, dur * 0.45], [0, 1]));
  return (
    <Z f={f} dur={dur} z={0.14}>
      <rect x={-60} y={-60} width={1200} height={2040} fill="#b87a40" />
      <Glow x={540} y={760} r={900} color="#ffe0a0" o={0.75} big />
      <g transform={`translate(${-60 * (1 - t)} 0)`}>
        <Arm d="M-80 260 Q120 420 400 700" c="#8a6a48" w={190} />
        <Hand x={440} y={740} rot={128} s={3.2} c={SK} sh={SH} />
      </g>
      <g transform={`translate(${190 * (1 - t)} ${260 * (1 - t)})`}>
        <Arm d="M1160 1560 Q920 1240 740 1010" c={KLEID} w={96} />
        <Hand x={715} y={985} rot={-40} s={1.6} c="#8e5c38" sh={SH} />
      </g>
      {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={random("p" + i) * 1080} cy={(random("o" + i) * 1900 - f * 2 + 1900) % 1900} r={6 + (i % 4) * 3} fill="#fff4d0" opacity={0.5} />)}
      <Flash f={f} at={0} len={9} />
    </Z>
  );
};
/* 19 Die Gasse ist leer */
const S19: React.FC<SceneProps> = ({ f, dur }) => {
  const run = f < dur * 0.42;
  return (
    <Z f={f} dur={dur} z={0.3}>
      <g transform={`translate(${run ? Math.sin(f / 2.5) * 14 : 0} ${run ? Math.abs(Math.cos(f / 2.5)) * 22 : 0})`}>
        <Gasse night />
        <Glow x={540} y={820} r={260} color="#9fb8ff" o={0.35} big />
        <g transform="translate(560 1400) rotate(-74) scale(.5)"><Cone /></g>
      </g>
      <g transform={`translate(0 ${lerp(f, [dur * 0.55, dur * 0.95], [0, 520])})`}>
        <Arm d="M960 2050 Q900 1760 720 1560" c={KLEID} w={120} />
        <Hand x={700} y={1540} rot={-26} s={1.8} c={SK} sh={SH} />
      </g>
      <Dark o={0.12} />
    </Z>
  );
};
/* 20 Er geht weiter */
const S20: React.FC<SceneProps> = ({ f, dur }) => {
  const t = f / dur;
  return (
    <Z f={f} dur={dur} z={0.02}>
      <Desert sky="#0c1230" sky2="#3a4a78" a="#2c3048" b="#363a54" c="#22263c" />
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={random("ax" + i) * 1080} cy={random("ay" + i) * 760} r={3 + (i % 3) * 2} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 14 + i))} />)}
      <circle cx={260} cy={330} r={100} fill="#e8ecdc" stroke={K} strokeWidth={9} />
      <g opacity={1 - 0.75 * lerp(f, [dur * 0.5, dur], [0, 1])}>
        <Bouss x={620 + 120 * t} y={800 + 30 * t - Math.abs(Math.sin(f / 8)) * 8} s={0.4 - 0.18 * t} f={f / 3} turn={-1} arms={false} />
      </g>
      <path d="M-60 1140 Q260 1240 560 1060 Q820 980 1140 1100 V1980 H-60 Z" fill="#363a54" stroke={K} strokeWidth={8} />
      <path d="M-60 1560 Q300 1420 700 1600 T1140 1560 V1980 H-60 Z" fill="#2c3048" stroke={K} strokeWidth={8} />
      <Dark o={0.1} />
    </Z>
  );
};
/* 21 Auf dem Fest */
const S21: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.1}>
    <Gasse />
    <path d="M-60 330 Q300 470 540 400 T1140 330" fill="none" stroke={K} strokeWidth={8} />
    {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${i * 130 - 10} ${360 + Math.sin((i / 8) * 3.14) * 62} h84 l-42 96 Z`} fill={["#a83426", "#e8a83a", "#2c6a9a", "#e4dcc8"][i % 4]} stroke={K} strokeWidth={7} />)}
    <Bouss x={540} y={800} s={0.84} f={f} fly={0.35} rot={Math.sin(f / 6) * 6} />
    {([["junge", 140], ["kind", 940]] as [Who, number][]).map(([w, x], i) => <Bust key={w} who={w} x={x} y={1400 - Math.abs(Math.sin(f / 5 + i)) * 40} s={0.95} f={f} mouth="lächeln" look={i ? -0.7 : 0.7} lookY={-0.7} lid={0.1} />)}
  </Z>
);
const S22 = search("Boussaadia", [
  <React.Fragment key={0}><rect width={1080} height={1210} fill="#8a5a34" /><Bouss x={540} y={660} s={1.3} arms={false} /></React.Fragment>,
  <React.Fragment key={1}><g transform="translate(0 -200)"><Gasse /></g></React.Fragment>,
  <React.Fragment key={2}><g transform="translate(0 -300)"><Desert /></g><Camel x={520} y={900} s={1.7} /></React.Fragment>,
  <React.Fragment key={3}><rect width={1080} height={1210} fill="#1c1a24" /><g transform="translate(540 600) scale(2.4)"><Mask /></g></React.Fragment>,
], KLEID, [SK, SH]);

export const SCENES = [intro(9.5, 34), land("TUNESIEN", "In der Altstadt von Tunis", "788", 9.5, 34, 1300), S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22];
