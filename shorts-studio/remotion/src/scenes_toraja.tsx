/* Wo wirst du diesmal geboren? – Toraja, Indonesien. Echte Tradition, erzählt in Du-Form. */
import React from "react";
import { Glow, LightRays, SceneProps, Stage, Stars, ease, lerp } from "./kit";
import { Dark } from "./scenes_klassenfoto";
import { Arm, Back, Bed, Buffalo, Bust, Carving, Cliff, Flash, Globe, HAND, Hand, Hills, Ink, K, Pin, Title, Tongkonan, Tray, Wall } from "./ink";

const LON = 119.9, LAT = -3;
const Z: React.FC<SceneProps & { z?: number; children: React.ReactNode }> = ({ f, dur, z = 0.07, children }) => (
  <Stage f={f} dur={dur} zoom={z} portrait bg={K}>
    {children}
  </Stage>
);

/* 1 Weltkugel dreht sich */
const S01: React.FC<SceneProps> = ({ f, dur }) => {
  const t = lerp(f, [0, dur], [0, 1]);
  const lon = LON - 560 * Math.pow(1 - t, 2.2);
  const drop = Math.pow(lerp(f, [dur - 6, dur], [0, 1]), 2);
  return (
    <Z f={f} dur={dur} z={0}>
      <rect width={1080} height={1920} fill="#101a30" />
      <Stars f={f} n={60} h={1920} seed="t1" />
      <Globe x={540} y={930} r={440} lon={lon} lat={LAT * t + 18 * (1 - t)} />
      <Pin x={540} y={800 + Math.sin(f / 6) * 14 * (1 - drop) + 130 * drop} rot={(1 - t) * 7 * Math.sin(f / 5)} />
      <Title y={210} size={118}>Wo wirst du</Title>
      <Title y={330} size={118} c="#e89a2c">diesmal geboren?</Title>
    </Z>
  );
};
/* 2 Indonesien */
const S02: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.03}>
    <rect width={1080} height={1920} fill="#0e0c0e" />
    <Stars f={f} n={50} h={1920} seed="t1" />
    <g transform={`translate(${f < 9 ? Math.sin(f * 2.4) * (9 - f) * 2 : 0} 0)`}>
      <Globe x={540} y={930} r={440} lon={LON} lat={LAT} dead hot="360" />
      <Glow x={540} y={930} r={230} color="#ff3020" o={0.5} big />
      {[0, 1, 2].map((i) => {
        const p = ((f + i * 15) % 45) / 45;
        return <circle key={i} cx={540} cy={930} r={30 + p * 240} fill="none" stroke="#ffd0b0" strokeWidth={7} opacity={1 - p} />;
      })}
      <Pin x={540} y={930} />
    </g>
    <Title y={230} size={190}>INDONESIEN</Title>
    <Title y={345} size={92} c="#e8762c" o={lerp(f, [dur * 0.36, dur * 0.46], [0, 1])}>Das Hochland von Toraja</Title>
    <Flash f={f} at={0} />
  </Z>
);
/* 3 Junge schaut ins Nebenzimmer */
const S03: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur}>
    <Wall band={70} />
    <Ink w={10}>
      <rect x={430} y={260} width={560} height={1236} fill="#4e3422" />
      <rect x={474} y={304} width={472} height={1192} fill="#1a1614" />
    </Ink>
    <defs>
      <clipPath id="t3">
        <rect x={478} y={308} width={464} height={1184} />
      </clipPath>
    </defs>
    <g clipPath="url(#t3)">
      <Bed x={720} y={640} s={0.62} who="opa" />
      <Dark o={0.25} />
      <Glow x={720} y={560} r={280} color="#ffb860" o={0.28} big />
    </g>
    <Bust who="junge" x={230} y={770} s={1.02} f={f} look={0.95} lookY={-0.2} brow={-0.7} />
  </Z>
);
/* 4 Mama mit Tablett */
const S04: React.FC<SceneProps> = ({ f, dur }) => {
  const b = Math.sin(f / 6) * 8;
  return (
    <Z f={f} dur={dur}>
      <Wall band={70} />
      <Glow x={200} y={600} r={420} color="#ffb860" o={0.3} big />
      <g transform={`translate(${lerp(f, [0, dur], [70, -20])} ${b})`}>
        <Bust who="mama" x={540} y={600} s={1.25} f={f} mouth="lächeln" look={-0.5} />
        <Arm d="M270 1130 Q220 1400 340 1440" c="#3f6a62" w={96} />
        <Arm d="M810 1130 Q860 1400 740 1440" c="#2a4a45" w={96} />
        <Tray x={540} y={1400} s={1.25} f={f} />
        <Hand x={262} y={1470} rot={62} mode="griff" c="#be9068" sh="#8c6044" s={1.15} />
        <Hand x={818} y={1470} rot={-62} mode="griff" c="#be9068" sh="#8c6044" s={1.15} flip />
      </g>
    </Z>
  );
};
/* 5 Psst */
const S05: React.FC<SceneProps> = ({ f, dur }) => {
  const u = ease(lerp(f, [dur * 0.22, dur * 0.38], [0, 1]));
  return (
    <Z f={f} dur={dur} z={0.1}>
      <Wall band={70} c="#5c4632" />
      <Bust who="mama" x={660} y={560} s={1.45} f={f} look={-0.8} lookY={0.5} mouth="reden" brow={-0.5} />
      <Bust who="junge" x={230} y={880} s={0.88} f={f} look={0.8} lookY={-0.9} brow={-0.6} />
      <g transform={`translate(0 ${(1 - u) * 620})`}>
        <Arm d="M1010 1990 Q1010 1320 735 965" c="#3f6a62" w={110} />
        <Hand x={700} y={924} rot={-6} mode="zeig" c="#be9068" sh="#8c6044" s={1.5} />
      </g>
      <Dark o={0.14} />
    </Z>
  );
};
/* 6 Voller Teller, Tage vergehen */
const S06: React.FC<SceneProps> = ({ f, dur }) => {
  const n = Math.min(3, 1 + Math.floor((f / dur) * 3.4));
  const day = (Math.sin((f / dur) * Math.PI * 7) + 1) / 2;
  return (
    <Z f={f} dur={dur}>
      <Wall band={70} c="#54402e" />
      <Ink w={12}>
        <rect x={130} y={300} width={400} height={440} fill={day > 0.5 ? "#e8b868" : "#1c2a4c"} />
        <circle cx={330} cy={300 + 440 * (1 - day) * 0.6 + 90} r={50} fill={day > 0.5 ? "#fff0b0" : "#dfe4ea"} />
        <path d="M330 300 V740 M130 520 H530" stroke="#3a281a" strokeWidth={18} />
        <rect x={130} y={300} width={400} height={440} fill="none" stroke="#3a281a" strokeWidth={24} />
      </Ink>
      <Bed x={860} y={760} s={0.9} who="opa" />
      <Ink w={10}>
        <path d="M60 1360 H560 L540 1410 H80 Z" fill="#6e4c30" />
        <path d="M110 1410 L80 1800 H130 L160 1410 Z M510 1410 L540 1800 H490 L460 1410 Z" fill="#4e3422" />
      </Ink>
      {Array.from({ length: n }).map((_, i) => (
        <Tray key={i} x={310} y={1284 - i * 215} s={0.94} f={f} steam={i === n - 1} />
      ))}
      <rect x={-60} y={-60} width={1200} height={2040} fill="#0a1024" opacity={0.42 * (1 - day)} />
    </Z>
  );
};
/* 7 Er atmet nicht */
const S07: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.42}>
    <rect width={1080} height={1920} fill="#2a1f18" />
    <Bed x={540} y={760} s={1.6} who="opa" />
    <Dark o={0.3} />
    <Glow x={330} y={600} r={560 + 20 * Math.sin(f / 3)} color="#ffb060" o={0.22} big />
  </Z>
);
/* 8 Familie isst mit ihm */
const S08: React.FC<SceneProps> = ({ f, dur }) => {
  const st = f > dur * 0.45 ? 0 : 1;
  return (
    <Z f={f} dur={dur} z={0.12}>
      <Wall band={70} />
      <Glow x={540} y={420} r={560} color="#ffb860" o={0.34} big />
      <Ink w={8}>
        <path d="M540 -20 V230" />
        <path d="M470 300 Q470 230 540 226 Q610 230 610 300 Z" fill="#cf9c3c" />
      </Ink>
      <Bust who="opa" x={540} y={650} s={0.98} rot={7} hat />
      <Bust who="mama" x={215} y={780} s={0.92} f={f} look={st * 0.9} mouth={st ? "lächeln" : "zu"} />
      <Bust who="junge" x={865} y={830} s={0.86} f={f + 30} look={-st * 0.9} />
      <Ink w={10}>
        <path d="M-60 1330 H1140 V1960 H-60 Z" fill="#6e4c30" />
        <path d="M-60 1330 H1140 V1386 H-60 Z" fill="#8a6440" />
      </Ink>
      {[210, 540, 870].map((x, i) => (
        <Tray key={x} x={x} y={1290} s={0.62} f={f + i * 9} />
      ))}
      <Dark o={0.1} />
    </Z>
  );
};
/* 9 Sparen */
const S09: React.FC<SceneProps> = ({ f, dur }) => {
  const p = lerp(f, [4, dur * 0.92], [0, 1]);
  const yr = Math.min(5, 1 + Math.floor(p * 5));
  const n = Math.floor(p * 42) + 3;
  const fall = (f % 9) / 9;
  return (
    <Z f={f} dur={dur}>
      <Wall band={0} c="#4c3a2a" y={1560} />
      <Title y={250} size={170} c="#e89a2c">{`JAHR ${yr}`}</Title>
      <Ink w={10}>
        <path d="M250 760 Q220 820 220 900 V1500 Q230 1570 300 1572 H780 Q850 1570 860 1500 V900 Q860 820 830 760 Z" fill="#9cb8b0" fillOpacity={0.35} />
      </Ink>
      {Array.from({ length: n }).map((_, i) => (
        <Ink key={i} w={6}>
          <ellipse cx={310 + (i % 6) * 92 + (Math.floor(i / 6) % 2) * 20} cy={1536 - Math.floor(i / 6) * 74} rx={50} ry={24} fill={i % 3 ? "#cf9c3c" : "#a87c2c"} />
          <ellipse cx={310 + (i % 6) * 92 + (Math.floor(i / 6) % 2) * 20} cy={1530 - Math.floor(i / 6) * 74} rx={30} ry={12} fill="none" strokeWidth={4} />
        </Ink>
      ))}
      <Ink w={7}>
        <circle cx={540} cy={640 + fall * 400} r={42} fill="#cf9c3c" />
      </Ink>
      <Ink w={10}>
        <path d="M250 760 Q220 820 220 900 V1500 Q230 1570 300 1572 H780 Q850 1570 860 1500 V900 Q860 820 830 760 Z" fill="none" />
        <rect x={236} y={710} width={608} height={54} rx={20} fill="#7a8c86" />
        <path d="M290 900 V1300" stroke="#fff" strokeWidth={18} opacity={0.45} />
      </Ink>
      <Arm d="M1120 420 Q880 400 700 520" c="#3f6a62" w={100} />
      <Hand x={650} y={548} rot={-112} mode="griff" c="#be9068" sh="#8c6044" s={1.4} />
      <Dark o={0.12} />
    </Z>
  );
};
/* 10 Der Büffel */
const S10: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.12}>
    <Hills />
    <Tongkonan x={190} y={1090} s={0.62} />
    <Tongkonan x={900} y={1080} s={0.58} />
    <Buffalo x={560} y={800} s={1.12} f={f} />
    <Back x={250} y={1840} s={1.15} f={f} />
    <Dark o={0.08} />
  </Z>
);
/* 11 Er fällt – nur Schatten */
const S11: React.FC<SceneProps> = ({ f, dur }) => {
  const d = ease(lerp(f, [dur * 0.28, dur * 0.5], [0, 1]));
  return (
    <Z f={f} dur={dur} z={0.1}>
      <Hills sky="#4a120e" sky2="#d8542c" far="#5a1a14" near="#38100e" ground="#1c0a0a" y={1240} />
      <circle cx={540} cy={560} r={250} fill="#ffb060" opacity={0.85} />
      <g transform={`translate(540 ${800 + 360 * d}) rotate(${d * 13})`}>
        <Buffalo x={0} y={0} s={1} fill="#0c0606" />
      </g>
      <rect x={-60} y={1240} width={1200} height={740} fill="#1c0a0a" />
      {[70, 230, 850, 1010].map((x, i) => (
        <Back key={x} x={x} y={1500 + (i % 2) * 70} s={0.95} f={f} fill="#0a0505" />
      ))}
      <Flash f={f} at={Math.round(dur * 0.5)} len={5} />
      <Dark o={0.45 * d} />
    </Z>
  );
};
/* 12 Grab im Felsen */
const S12: React.FC<SceneProps> = ({ f, dur }) => {
  const y = lerp(f, [0, dur], [1560, 880]);
  return (
    <Z f={f} dur={dur} z={0.05}>
      <Cliff />
      <Ink w={9}>
        <path d="M560 -40 V1900 M700 -40 V1900" stroke={K} strokeWidth={34} />
        <path d="M560 -40 V1900 M700 -40 V1900" stroke="#b09a58" strokeWidth={20} />
        {Array.from({ length: 17 }).map((_, i) => (
          <path key={i} d={`M540 ${60 + i * 112} H720`} stroke="#8a7640" strokeWidth={18} />
        ))}
      </Ink>
      <g transform={`rotate(${Math.sin(f / 7) * 2.5} 630 0)`}>
        <path d={`M400 -40 L430 ${y} M860 -40 L830 ${y}`} stroke="#d8cba0" strokeWidth={12} />
        <Ink w={10}>
          <path d={`M330 ${y} Q630 ${y - 100} 930 ${y} L900 ${y + 80} H360 Z`} fill="#7a2c22" />
          <path d={`M340 ${y + 60} H920 L890 ${y + 210} H370 Z`} fill="#5c3a24" />
        </Ink>
        <Carving x={372} y={y + 90} w={516} h={76} />
      </g>
      <Dark o={0.12} />
    </Z>
  );
};
/* 13 Holzfigur mit seinem Gesicht */
const S13: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.28}>
    <rect width={1080} height={1920} fill="#17120f" />
    <Bust who="onkel" wood still x={120} y={690} s={0.85} />
    <Bust who="mama" wood still x={960} y={690} s={0.85} />
    <Bust who="opa" wood hat x={540} y={640} s={1.35} />
    <Arm d="M250 1230 Q180 1450 300 1560" c="#a89f86" w={90} />
    <Arm d="M830 1230 Q900 1450 780 1560" c="#8a8270" w={90} />
    <Hand x={310} y={1560} rot={8} c="#a87848" sh="#6e4828" s={1.5} flip />
    <Hand x={770} y={1560} rot={-8} c="#a87848" sh="#6e4828" s={1.5} />
    <Ink w={10}>
      <rect x={-60} y={1660} width={1200} height={56} fill="#6e4c30" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={i * 180 - 20} y={1700} width={40} height={260} fill="#5a3c26" />
      ))}
    </Ink>
    <Dark o={0.12} />
  </Z>
);
/* 14 Weggehen, alle schauen */
const S14: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.05}>
    <g transform="translate(0 40)">
      <Cliff glow={lerp(f, [dur * 0.5, dur * 0.75], [0, 1])} />
    </g>
    <Ink w={9}>
      <path d="M-60 1420 Q300 1360 540 1400 Q840 1440 1140 1380 V1980 H-60 Z" fill="#5c5a38" />
    </Ink>
    <rect x={-60} y={-60} width={1200} height={2040} fill="#101a30" opacity={0.42} />
    <Bust who="junge" x={540} y={lerp(f, [0, dur], [1450, 1530])} s={lerp(f, [0, dur], [0.72, 0.85])} f={f} mouth="lächeln" lookY={0.2} />
  </Z>
);
/* 15 Blick aus dem Grab */
const S15: React.FC<SceneProps> = ({ f, dur }) => {
  const o = ease(lerp(f, [dur * 0.28, dur * 0.72], [0, 1]));
  return (
    <Z f={f} dur={dur} z={0.16}>
      <rect width={1080} height={1920} fill="#0a0807" />
      <defs>
        <clipPath id="t15">
          <rect x={170} y={330} width={740} height={780} />
        </clipPath>
      </defs>
      <g clipPath="url(#t15)">
        <rect x={170} y={330} width={740} height={780} fill="#cfd0b8" />
        <Bust who="mama" x={350} y={720} s={0.95} f={f} look={0.3} lookY={0.8} brow={-0.4} />
        <Bust who="teen" x={730} y={760} s={0.95} f={f + 20} look={-0.2} lookY={0.8} lid={0.05} brow={-0.9} />
        <Ink w={10}>
          <rect x={170 - 372 * o} y={330} width={370} height={780} fill="#4a3220" />
          <rect x={540 + 372 * o} y={330} width={370} height={780} fill="#3c2818" />
        </Ink>
      </g>
      <rect x={170} y={330} width={740} height={780} fill="none" stroke="#2e2822" strokeWidth={36} />
      <path d="M170 1110 H910 L1060 1920 H20 Z" fill="#fff0c8" opacity={0.2 * o} />
      <Ink w={9} o={0.35 + 0.65 * o}>
        <path d="M250 1960 L300 1500 Q540 1420 780 1500 L830 1960 Z" fill="#5c1f18" />
        <path d="M300 1500 Q540 1420 780 1500 L790 1580 Q540 1500 290 1580 Z" fill="#c9bfa4" />
      </Ink>
      <LightRays x={400} y={330} w={300} len={1600} angle={0} color="#fff0c8" o={0.18 * o} />
    </Z>
  );
};
/* 16 Putzen */
const S16: React.FC<SceneProps> = ({ f, dur }) => {
  const b = Math.sin(f / 3.2) * 46;
  return (
    <Z f={f} dur={dur} z={0.08}>
      <Hills y={1300} />
      <Tongkonan x={880} y={1220} s={0.7} />
      <Bust who="opa" x={470} y={640} s={1.32} />
      <Bust who="teen" x={920} y={790} s={0.95} f={f} look={-0.9} brow={-0.4} />
      {Array.from({ length: 14 }).map((_, i) => {
        const p = ((f * 1.3 + i * 11) % 60) / 60;
        return <circle key={i} cx={250 + (i % 5) * 34 - p * 120} cy={940 + p * 260 + (i % 3) * 20} r={6 + (i % 4) * 5} fill="#e8dfc4" opacity={(1 - p) * 0.7} />;
      })}
      <g transform={`translate(${b} ${b * 0.3})`}>
        <Arm d="M-60 1560 Q60 1240 150 1200" c="#2a4a45" w={96} />
        <Ink w={9}>
          <path d="M190 1160 L250 1010 L290 1026 L232 1180 Z" fill="#8a6440" />
          <path d="M226 1020 L240 930 L330 966 L306 1052 Z" fill="#d8c48a" />
          <path d="M252 1010 L268 944 M280 1022 L298 956" strokeWidth={4} />
        </Ink>
        <Hand x={172} y={1212} rot={24} mode="griff" c="#be9068" sh="#8c6044" s={1.35} />
      </g>
    </Z>
  );
};
/* 17 Neuer Anzug, alte Brille */
const S17: React.FC<SceneProps> = ({ f, dur }) => {
  const a = f > dur * 0.4;
  const g = ease(lerp(f, [dur * 0.55, dur * 0.8], [0, 1]));
  return (
    <Z f={f} dur={dur} z={0.12}>
      <Hills y={1300} />
      <Tongkonan x={190} y={1220} s={0.7} />
      <Bust who="opa" x={540} y={640} s={1.45} suit={a} glasses={g >= 1} />
      {g > 0 && g < 1 && (
        <g transform={`translate(${540 + 420 * (1 - g)} ${640 + 360 * (1 - g)}) scale(1.28 1.45)`}>
          <Ink w={9}>
            <g fill="#cfe0e0" fillOpacity={0.3}>
              <rect x={-112} y={-52} width={98} height={78} rx={18} />
              <rect x={14} y={-52} width={98} height={78} rx={18} />
              <path d="M-14 -20 Q0 -30 14 -20" fill="none" />
            </g>
          </Ink>
          <Hand x={150} y={40} rot={-64} mode="griff" c="#be9068" sh="#8c6044" s={1.05} flip />
        </g>
      )}
      <Flash f={f} at={Math.round(dur * 0.4)} len={7} />
    </Z>
  );
};
/* 18 Familienfoto */
const S18: React.FC<SceneProps> = ({ f, dur }) => {
  const shot = Math.round(dur * 0.8);
  const on = f >= shot;
  return (
    <Z f={on ? shot : f} dur={dur} z={0.08}>
      <Hills y={1300} />
      <Tongkonan x={540} y={1130} s={1.25} />
      <Bust who="mama" x={215} y={780} s={0.98} f={on ? 0 : f} mouth="lächeln" />
      <Bust who="teen" x={865} y={770} s={0.98} f={on ? 0 : f + 20} lid={on ? 0 : 0.2} look={on ? -0.95 : 0} brow={-0.8} />
      <Bust who="opa" x={540} y={700} s={1.05} suit glasses rot={lerp(f, [0, dur * 0.3], [0, 9])} />
      {!on && (
        <g fill="none" stroke="#fff" strokeWidth={9} opacity={0.85}>
          <path d="M80 460 V340 H200 M880 340 H1000 V460 M1000 1560 V1680 H880 M200 1680 H80 V1560" />
        </g>
      )}
      {on && <rect x={24} y={24} width={1032} height={1872} fill="none" stroke="#efe9da" strokeWidth={54} />}
      <Flash f={f} at={shot} len={12} />
    </Z>
  );
};
/* 19 Jetzt liegst du da */
const S19: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={-0.14}>
    <Wall band={0} c="#3a2c22" y={2200} />
    <Bed x={540} y={680} s={1.4} who="alt" />
    <Ink w={8}>
      <rect x={36} y={300} width={140} height={180} fill="#efe9da" transform="rotate(-5 100 390)" />
    </Ink>
    <Dark o={0.26} />
    <Glow x={820} y={420} r={480} color="#ffb060" o={0.2} big />
  </Z>
);
/* 20 Blick aus dem Bett */
const S20: React.FC<SceneProps> = ({ f, dur }) => {
  const up = ease(lerp(f, [0, dur * 0.2], [0, 1]));
  const close = lerp(f, [dur * 0.9, dur], [0, 1]);
  return (
    <Z f={f} dur={dur} z={0.2}>
      <Wall band={0} c="#4a382a" y={2200} />
      <Ink w={12}>
        <path d="M-60 260 H1140 V330 H-60 Z" fill="#33241a" />
      </Ink>
      <Glow x={540} y={300} r={620} color="#ffb860" o={0.3} big />
      <g transform={`translate(0 ${(1 - up) * 700})`}>
        <Bust who="kind" x={540} y={680} s={1.6} f={f} lookY={0.7} mouth={f > dur * 0.62 ? "reden" : "zu"} lid={0.12} brow={-0.6} />
        <Tray x={540} y={1560} s={1.4} f={f} />
      </g>
      <Ink w={10}>
        <path d="M-60 1700 Q540 1560 1140 1700 V1980 H-60 Z" fill="#c9bfa4" />
      </Ink>
      <path d={`M-60 -60 H1140 V${200 + 780 * close} Q540 ${-60 + 1060 * close} -60 ${200 + 780 * close} Z M-60 1980 H1140 V${1760 - 780 * close} Q540 ${1990 - 1030 * close} -60 ${1760 - 780 * close} Z`} fill="#050403" />
    </Z>
  );
};
/* 21 Echte Dörfer */
const S21: React.FC<SceneProps> = ({ f, dur }) => (
  <Z f={f} dur={dur} z={0.14}>
    <Hills sky="#26304a" sky2="#7a6a6a" far="#2e3a48" near="#26302e" ground="#3c3a28" y={1150} />
    <Tongkonan x={540} y={1090} s={0.75} lit />
    <Tongkonan x={150} y={1220} s={0.85} lit />
    <Tongkonan x={940} y={1240} s={0.85} lit />
    {[150, 540, 940].map((x) => (
      <Glow key={x} x={x} y={980} r={160} color="#ffb860" o={0.4} />
    ))}
    {[330, 470, 610, 750].map((x, i) => (
      <Back key={x} x={x} y={1640 + (i % 2) * 40} s={0.72} f={f} shirt={["#a8452e", "#3f6a62", "#2a2c36", "#c0903a"][i]} />
    ))}
    <Dark o={0.12} />
  </Z>
);
/* 22 Liebe: zwei Hände */
const S22: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [0, dur * 0.7], [0, 1]));
  return (
    <Z f={f} dur={dur} z={0.12}>
      <rect width={1080} height={1920} fill="#7a4a2c" />
      <Glow x={540} y={760} r={760} color="#ffc878" o={0.65} big />
      <Bust who="opa" x={350} y={560} s={1.0} suit glasses rot={6} />
      <Bust who="teen" x={760} y={600} s={1.0} f={f} look={-0.7} mouth="lächeln" lid={0.35 + 0.65 * lerp(f, [dur * 0.75, dur * 0.85], [0, 1])} rot={-8 * t} />
      <Arm d="M190 1100 Q240 1430 470 1480" c="#2a2c36" w={96} />
      <Hand x={490} y={1484} rot={78} c="#a8a08a" sh="#746e60" s={1.35} />
      <g transform={`translate(${170 * (1 - t)} ${60 * (1 - t)})`}>
        <Arm d="M930 1130 Q900 1420 700 1456" c="#4a5a78" w={96} />
        <Hand x={690} y={1456} rot={-84} c="#c49a72" sh="#94694a" s={1.4} />
      </g>
    </Z>
  );
};
/* 23 Suche */
const S23: React.FC<SceneProps> = ({ f, dur }) => {
  const q = "Toraja Ma'nene";
  const n = Math.floor(lerp(f, [4, dur * 0.55], [0, q.length]));
  return (
    <Z f={f} dur={dur} z={0.05}>
      <rect width={1080} height={1920} fill="#1c0c0a" />
      <Glow x={540} y={800} r={760} color="#c0301c" o={0.4} big />
      <Ink w={12}>
        <rect x={190} y={170} width={700} height={1500} rx={70} fill="#17151a" />
        <rect x={224} y={240} width={632} height={1350} rx={24} fill="#2a2830" />
        <rect x={260} y={330} width={560} height={130} rx={65} fill="#f4f0e4" />
      </Ink>
      <g fill="none" stroke={K} strokeWidth={12} strokeLinecap="round">
        <circle cx={320} cy={388} r={24} />
        <path d="M338 406 L358 428" />
      </g>
      <text x={385} y={415} fontFamily={HAND} fontSize={66} fill={K}>
        {q.slice(0, n) + (f % 16 < 9 ? "|" : "")}
      </text>
      {[0, 1, 2, 3].map((i) => {
        const X = 264 + (i % 2) * 284, Y = 520 + Math.floor(i / 2) * 320 + (i > 1 ? 180 : 0);
        return (
          <g key={i} transform={`translate(${X} ${Y})`} opacity={lerp(f, [dur * 0.5 + i * 4, dur * 0.5 + i * 4 + 6], [0, 1])}>
            <svg width={268} height={300} viewBox="0 0 1080 1210">
              {i === 0 && <><Hills y={900} /><Tongkonan x={540} y={960} s={1.2} /></>}
              {i === 1 && <Cliff />}
              {i === 2 && <><rect width={1080} height={1210} fill="#17120f" /><Bust who="opa" wood hat x={540} y={560} s={2} /></>}
              {i === 3 && <><Hills y={900} /><Bust who="opa" suit glasses x={540} y={560} s={1.8} /></>}
            </svg>
            <rect width={268} height={300} fill="none" stroke={K} strokeWidth={9} />
          </g>
        );
      })}
      <Arm d="M1100 1900 L930 1640" c="#4a5a78" w={110} />
      <g transform={`translate(0 ${Math.abs(Math.sin(f / 7)) * 20})`}>
        <Hand x={900} y={1620} rot={-34} mode="zeig" s={1.6} />
      </g>
    </Z>
  );
};

export const SCENES = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23];
