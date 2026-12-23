/* Mathe – Geschichte, nativ im Hochformat (1080x1920). */
import React from "react";
import { random } from "remotion";
import { C, Character, Glow, Head, LightRays, Particles, SceneProps, Stage, Stars, Window, ease, lerp } from "./kit";
import { Grad, Rays } from "./helpers_portrait";

type P = React.ComponentProps<typeof Character>;
const HER: Partial<P> = { skin: "light", hair: "#6a2a10", hairStyle: "long", shirt: C.teal, pants: "#241060", longSleeve: true };
const F1: Partial<P> = { skin: "tan", hair: "#1a0a2a", hairStyle: "bun", shirt: C.pink, pants: "#241060", longSleeve: false };
const F2: Partial<P> = { skin: "dark", hair: "#120638", hairStyle: "afro", shirt: C.yellow, pants: "#241060", longSleeve: false };

const Paper: React.FC<{ x: number; y: number; s?: number; rot?: number; grade?: string; gradeColor?: string; checks?: number }> = ({ x, y, s = 1, rot = 0, grade, gradeColor = "#e8203a", checks = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-300} y={-400} width={600} height={800} rx={14} fill={C.white} />
    <text x={-250} y={-320} fontFamily="Bebas Neue" fontSize={70} fill={C.ink}>
      MATHE
    </text>
    {Array.from({ length: 6 }).map((_, i) => (
      <g key={i}>
        <text x={-250} y={-200 + i * 100} fontFamily="Bebas Neue" fontSize={56} fill={C.ink} opacity={0.7}>
          {i + 1}.
        </text>
        <rect x={-190} y={-232 + i * 100} width={280 - (i % 3) * 40} height={18} rx={9} fill={C.ink} opacity={0.3} />
        {i < checks && <path d={`M150 ${-228 + i * 100} l24 26 l50 -60`} stroke="#1fae98" strokeWidth={14} fill="none" strokeLinecap="round" />}
      </g>
    ))}
    {grade && (
      <g transform="translate(170 -300) rotate(-12)">
        <circle r={100} fill="none" stroke={gradeColor} strokeWidth={12} />
        <text x={0} y={50} textAnchor="middle" fontFamily="Bebas Neue" fontSize={170} fill={gradeColor}>
          {grade}
        </text>
      </g>
    )}
  </g>
);

const Classroom: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={1080} height={1920} fill="#6a4ab0" />
    <rect x={90} y={140} width={900} height={460} rx={14} fill="#1f4a3a" />
    <rect x={90} y={140} width={900} height={460} rx={14} fill="none" stroke="#8a5a30" strokeWidth={18} />
    <text x={160} y={300} fontFamily="Bebas Neue" fontSize={90} fill={C.white} opacity={0.8}>
      x² + 3x = 10
    </text>
    <text x={160} y={430} fontFamily="Bebas Neue" fontSize={70} fill={C.white} opacity={0.6}>
      PRÜFUNG HEUTE
    </text>
    <rect y={1700} width={1080} height={220} fill="#4b2596" />
  </g>
);

const Desk: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={120} y={y} width={840} height={44} rx={14} fill="#c8a06a" />
    <rect x={170} y={y + 44} width={30} height={300} fill="#8a5a30" />
    <rect x={880} y={y + 44} width={30} height={300} fill="#8a5a30" />
  </g>
);

/* 1 – "Ein Mädchen ist zweimal durch dieselbe Matheprüfung gefallen." */
export const M01: React.FC<SceneProps> = ({ f, dur }) => {
  const second = f > dur * 0.45;
  return (
    <Stage f={f} dur={dur} zoom={0.06} bg="#7a5ab8" portrait>
      <rect width={1080} height={1920} fill="#7a5ab8" />
      <Paper x={360} y={620} s={0.75} rot={-6} grade="5" />
      {second && <Paper x={680} y={680} s={0.75} rot={5} grade="5" />}
      <rect y={1700} width={1080} height={220} fill="#4b2596" />
      <Character x={540} y={1760} s={1.3} f={f} expr="sad" lookY={-0.6} {...HER} />
    </Stage>
  );
};

/* 2 – "Beim zweiten Mal hat sie vor der ganzen Klasse geweint." */
export const M02: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.08} bg="#6a4ab0" portrait>
    <Classroom f={f} />
    {[140, 380, 700, 940].map((x, i) => (
      <Character key={i} x={x} y={1080} s={0.55} f={f + i * 4} expr="shocked" look={i < 2 ? 1 : -1} {...[F1, F2, F1, F2][i]} shirt={[C.pink, C.yellow, C.orange, C.blue][i]} />
    ))}
    <Character x={540} y={1800} s={1.3} f={f} expr="sad" {...HER} />
    {[-1, 1].map((s) => (
      <path key={s} d="M0 0 q-10 18 0 24 q10 -6 0 -24 Z" fill="#9fe8ff" transform={`translate(${540 + s * 55} ${1100 + ((f * 4) % 120)}) scale(2.4)`} />
    ))}
  </Stage>
);

/* 3 – "Danach hat sie aufgehört, so zu lernen wie vorher." */
export const M03: React.FC<SceneProps> = ({ f, dur }) => {
  const close = ease(lerp(f, [4, dur * 0.6], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.06} bg="#2a1a50" portrait>
      <rect width={1080} height={1920} fill="#2a1a50" />
      <Desk y={1200} />
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={180 + random("ch" + i) * 600} y={1130 - random("cy" + i) * 60} width={160} height={70} rx={6} fill={[C.white, C.cream, C.yellow][i % 3]} transform={`rotate(${(random("cr" + i) - 0.5) * 60} ${260 + random("ch" + i) * 600} 1160)`} opacity={1 - close * 0.9} />
      ))}
      <g transform={`translate(540 1150) scale(1 ${1 - close * 0.95})`}>
        <rect x={-260} y={-160} width={520} height={160} rx={12} fill="#e8203a" />
        <text x={0} y={-50} textAnchor="middle" fontFamily="Bebas Neue" fontSize={90} fill={C.white}>
          ALTER PLAN
        </text>
      </g>
      <Character x={540} y={1760} s={1.2} f={f} pose="reach" armR={{ s: 60, e: -40 }} expr="determined" {...HER} />
    </Stage>
  );
};

/* 4 – "Keine Nächte mehr durchlernen. Kein Panik-Wochenende vor der Prüfung." */
export const M04: React.FC<SceneProps> = ({ f, dur }) => {
  const s1 = ease(lerp(f, [dur * 0.25, dur * 0.4], [0, 1]));
  const s2 = ease(lerp(f, [dur * 0.75, dur * 0.9], [0, 1]));
  const cross = (k: number, y: number) => (
    <g opacity={k}>
      <path d={`M120 ${y - 340} L${120 + 840 * k} ${y - 340 + 680 * k}`} stroke="#e8203a" strokeWidth={40} strokeLinecap="round" />
      <path d={`M960 ${y - 340} L${960 - 840 * k} ${y - 340 + 680 * k}`} stroke="#e8203a" strokeWidth={40} strokeLinecap="round" />
    </g>
  );
  return (
    <Stage f={f} dur={dur} zoom={0.03} bg="#1a0a40" portrait>
      <rect width={1080} height={960} fill="#120838" />
      <Stars f={f} n={30} seed="m4" h={500} />
      <text x={540} y={160} textAnchor="middle" fontFamily="Bebas Neue" fontSize={110} fill="#ff4b6c">
        03:00
      </text>
      <Desk y={640} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={620 + i * 70} y={540} width={50} height={100} rx={10} fill={[C.teal, C.magenta, C.yellow, C.teal][i]} />
      ))}
      <Glow x={380} y={520} r={260} color={C.yellow} o={0.3} />
      <g transform="translate(380 600) scale(1.2)">
        <Head skin="light" hair="#6a2a10" hairStyle="long" expr="tired" f={f} />
      </g>
      {cross(s1, 480)}
      <rect y={960} width={1080} height={960} fill="#ffd9a0" />
      <g transform="translate(540 1300)">
        <rect x={-320} y={-240} width={640} height={480} rx={30} fill={C.white} />
        <rect x={-320} y={-240} width={640} height={130} rx={30} fill="#e8203a" />
        <text x={0} y={-150} textAnchor="middle" fontFamily="Bebas Neue" fontSize={90} fill={C.white}>
          SA + SO
        </text>
        <text x={0} y={120} textAnchor="middle" fontFamily="Bebas Neue" fontSize={150} fill={C.ink}>
          PANIK
        </text>
      </g>
      {cross(s2, 1440)}
      <rect y={952} width={1080} height={16} fill={C.ink} />
    </Stage>
  );
};

/* 5 – "Stattdessen jeden Tag zwanzig Minuten. Auch an Tagen ohne Lust." */
export const M05: React.FC<SceneProps> = ({ f, dur }) => {
  const secs = Math.max(0, 1200 - Math.floor((f / dur) * 1200));
  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");
  const checks = Math.min(14, Math.floor(lerp(f, [0, dur], [1, 15])));
  return (
    <Stage f={f} dur={dur} zoom={0.05} bg={C.teal} portrait>
      <Grad id="m5" a={C.sky} b={C.teal} />
      <g transform="translate(540 330)">
        <rect x={-300} y={-120} width={600} height={240} rx={40} fill={C.ink} />
        <text x={0} y={70} textAnchor="middle" fontFamily="Bebas Neue" fontSize={200} fill={C.teal}>
          {mm}:{ss}
        </text>
      </g>
      <g transform="translate(540 820)">
        <rect x={-420} y={-220} width={840} height={440} rx={30} fill={C.white} />
        {Array.from({ length: 14 }).map((_, i) => {
          const x = -370 + (i % 7) * 110;
          const y = -180 + Math.floor(i / 7) * 190;
          return (
            <g key={i}>
              <rect x={x} y={y} width={90} height={160} rx={12} fill="#f0e8f8" />
              {i < checks && <path d={`M${x + 14} ${y + 80} l22 26 l40 -56`} stroke="#1fae98" strokeWidth={12} fill="none" strokeLinecap="round" />}
            </g>
          );
        })}
      </g>
      <Desk y={1400} />
      <Character x={540} y={1790} s={1.15} f={f} pose="sit" armL={{ s: 60, e: -80 }} armR={{ s: 60, e: -80 }} expr="neutral" lookY={0.8} {...HER} shadow={false} />
    </Stage>
  );
};

/* 6 – "Ihre Freundinnen fanden das komisch. Sie meinten, zwanzig Minuten würden doch nichts bringen." */
export const M06: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.05} bg={C.pink} portrait>
    <Grad id="m6" a={C.pink} b={C.violet} />
    <g transform={`translate(540 420) scale(${lerp(f, [4, 12], [0, 1])})`}>
      <rect x={-340} y={-130} width={680} height={260} rx={90} fill={C.white} />
      <path d="M-40 130 L-90 230 L40 130 Z" fill={C.white} />
      <text x={0} y={50} textAnchor="middle" fontFamily="Bebas Neue" fontSize={150} fill={C.ink}>
        20 MIN?
      </text>
    </g>
    <rect y={1700} width={1080} height={220} fill="#6a1a7a" />
    <Character x={280} y={1760} s={1.05} f={f} pose="hips" armL={{ s: 70, e: -150 }} armR={{ s: 70, e: -150 }} expr="happy" look={1} {...F1} />
    <Character x={800} y={1760} s={1.05} f={f + 4} pose="hips" expr="happy" look={-1} {...F2} />
    <Character x={540} y={1300} s={0.6} f={f} expr="neutral" {...HER} />
  </Stage>
);

/* 7 – "Beim dritten Versuch saß sie ganz ruhig da." */
export const M07: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.1} bg="#6a4ab0" portrait>
    <Classroom f={f} />
    <LightRays x={900} y={0} w={300} len={2000} angle={20} color={C.yellow} o={0.25} />
    <Desk y={1400} />
    <Character x={540} y={1790} s={1.2} f={f} pose="sit" armL={{ s: 60, e: -80 }} armR={{ s: 60, e: -80 }} expr="happy" {...HER} shadow={false} />
    <Particles f={f} n={18} color={C.cream} seed="m7" />
  </Stage>
);

/* 8 – "Sie kannte jede Aufgabe schon." */
export const M08: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.06} bg="#7a5ab8" portrait>
    <rect width={1080} height={1920} fill="#7a5ab8" />
    <Paper x={540} y={960} s={1.4} checks={Math.min(6, Math.floor(lerp(f, [0, dur * 0.9], [0, 7])))} />
  </Stage>
);

/* 9 – "Bestanden. Mit einer Zwei." */
export const M09: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.08} bg={C.yellow} portrait>
    <Grad id="m9" a={C.yellow} b={C.orange} />
    <Rays f={f} x={540} y={620} color={C.cream} o={0.35} />
    <Paper x={540} y={620} s={0.85} rot={-4} grade="2" gradeColor="#1fae98" checks={6} />
    <rect y={1700} width={1080} height={220} fill="#c85a2a" />
    <Character x={540} y={1760} s={1.2} f={f} pose="armsUp" expr="happy" {...HER} />
    {Array.from({ length: 40 }).map((_, i) => {
      const y = ((f * (7 + random("kv" + i) * 6) + random("ky" + i) * 1960) % 1960) - 40;
      const x = random("kx" + i) * 1080;
      return <rect key={i} x={x} y={y} width={16} height={28} rx={3} fill={[C.teal, C.white, C.violet, C.magenta][i % 4]} transform={`rotate(${f * 6 + i * 30} ${x} ${y})`} />;
    })}
  </Stage>
);

/* 10 – "Und die Freundinnen ... saßen ein halbes Jahr später in der Nachprüfung." */
export const M10: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.06} bg="#3a3550" portrait>
    <rect width={1080} height={1920} fill="#3a3550" />
    <rect x={140} y={140} width={800} height={180} rx={20} fill="#e8203a" />
    <text x={540} y={270} textAnchor="middle" fontFamily="Bebas Neue" fontSize={130} fill={C.white}>
      NACHPRÜFUNG
    </text>
    <Window x={660} y={420} w={300} h={280} sky={["#070325", "#1e0c5a"]}>
      <Stars f={f} n={14} seed="m10" h={260} />
    </Window>
    <g transform="translate(260 560)">
      <rect x={-130} y={-70} width={260} height={140} rx={20} fill={C.ink} />
      <text x={0} y={34} textAnchor="middle" fontFamily="Bebas Neue" fontSize={100} fill="#ff4b6c">
        +6 MON.
      </text>
    </g>
    <Desk y={1400} />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={640 + i * 70} y={1300} width={50} height={100} rx={10} fill={[C.teal, C.magenta, C.yellow][i]} />
    ))}
    <Character x={330} y={1790} s={1.0} f={f} pose="sit" armL={{ s: 150, e: 30 }} armR={{ s: 150, e: 30 }} expr="worried" headTilt={10} {...F1} shadow={false} />
    <Character x={740} y={1790} s={1.0} f={f + 4} pose="sit" expr="tired" lookY={1} {...F2} shadow={false} />
    {[0, 1].map((i) => (
      <path key={i} d="M0 0 q-8 14 0 18 q8 -4 0 -18 Z" fill="#9fe8ff" transform={`translate(${300 + i * 440} ${1000 + ((f * 3 + i * 20) % 50)}) scale(2.4)`} />
    ))}
  </Stage>
);

/* 11 – "Es lag nie an ihrem Kopf." */
export const M11: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.14} bg={C.night} portrait>
    <rect width={1080} height={1920} fill="#1a0a40" />
    <Glow x={540} y={760} r={600} color={C.teal} o={0.5} big />
    <Particles f={f} n={40} color={C.teal} seed="m11" />
    <path d="M40 1920 Q100 1460 540 1420 Q980 1460 1040 1920 Z" fill={C.teal} />
    <g transform="translate(540 900) scale(5.2)">
      <Head skin="light" hair="#6a2a10" hairStyle="long" expr="happy" f={f} />
    </g>
  </Stage>
);

/* 12 – "Ein bisschen jeden Tag schlägt alles auf einmal."  Kleine Blöcke vs. großer Block */
export const M12: React.FC<SceneProps> = ({ f, dur }) => {
  const n = Math.min(20, Math.floor(lerp(f, [0, dur * 0.8], [1, 21])));
  const fade = lerp(f, [dur - 10, dur], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.04} bg={C.violet} portrait>
      <Grad id="m12" a="#4a1fa8" b={C.magenta} />
      <rect y={1700} width={1080} height={220} fill="#3a1470" />
      <rect x={120} y={1300} width={360} height={400} rx={20} fill="#6a6080" />
      <text x={300} y={1540} textAnchor="middle" fontFamily="Bebas Neue" fontSize={80} fill={C.cream}>
        ALLES
      </text>
      <text x={300} y={1610} textAnchor="middle" fontFamily="Bebas Neue" fontSize={60} fill={C.cream}>
        AUF EINMAL
      </text>
      {Array.from({ length: n }).map((_, i) => (
        <rect key={i} x={620} y={1640 - i * 66} width={320} height={60} rx={12} fill={i === n - 1 ? C.yellow : C.teal} />
      ))}
      <Glow x={780} y={1640 - (n - 1) * 66} r={160} color={C.yellow} o={0.4} />
      <rect width={1080} height={1920} fill="#000" opacity={fade} />
    </Stage>
  );
};

export const SCENES = [M01, M02, M03, M04, M05, M06, M07, M08, M09, M10, M11, M12];
