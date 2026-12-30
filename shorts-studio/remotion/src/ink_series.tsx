/* Bausteine der Serie "Wo wirst du diesmal geboren?": Weltkugel, Land, Suche am Handy */
import React from "react";
import { Glow, SceneProps, Stage, Stars, ease, lerp } from "./kit";
import { Arm, Flash, Globe, HAND, Hand, Ink, K, Pin, Title } from "./ink";

export const Z: React.FC<SceneProps & { z?: number; children: React.ReactNode }> = ({ f, dur, z = 0.07, children }) => (
  <Stage f={f} dur={dur} zoom={z} portrait bg={K}>
    {children}
  </Stage>
);

/* 1 Weltkugel dreht sich */
export const intro = (LON: number, LAT: number): React.FC<SceneProps> => ({ f, dur }) => {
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
/** Land leuchtet rot. grow: Kugel kommt näher, für kleine Länder */
export const land = (name: string, sub: string, id: string, LON: number, LAT: number, grow = 0): React.FC<SceneProps> => ({ f, dur }) => {
  const r = 440 + grow * ease(lerp(f, [6, dur * 0.5], [0, 1]));
  return (
  <Z f={f} dur={dur} z={0.03}>
    <rect width={1080} height={1920} fill="#0e0c0e" />
    <Stars f={f} n={50} h={1920} seed="t1" />
    <g transform={`translate(${f < 9 ? Math.sin(f * 2.4) * (9 - f) * 2 : 0} 0)`}>
      <Globe x={540} y={930} r={r} lon={LON} lat={LAT} dead hot={id} />
      <Glow x={540} y={930} r={grow ? 150 : 230} color="#ff3020" o={grow ? 0.3 : 0.5} big />
      {[0, 1, 2].map((i) => {
        const p = ((f + i * 15) % 45) / 45;
        return <circle key={i} cx={540} cy={930} r={30 + p * 240} fill="none" stroke="#ffd0b0" strokeWidth={7} opacity={1 - p} />;
      })}
      <Pin x={540} y={930} />
    </g>
    <Title y={230} size={190}>{name}</Title>
    <Title y={345} size={92} c="#e8762c" o={lerp(f, [dur * 0.36, dur * 0.46], [0, 1])}>{sub}</Title>
    <Flash f={f} at={0} />
  </Z>
);
};
/* 23 Suche */
export const search = (q: string, pics: React.ReactNode[], sleeve = "#4a5a78", skin?: [string, string]): React.FC<SceneProps> => ({ f, dur }) => {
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
              {pics[i]}
            </svg>
            <rect width={268} height={300} fill="none" stroke={K} strokeWidth={9} />
          </g>
        );
      })}
      <Arm d="M1100 1900 L930 1640" c={sleeve} w={110} />
      <g transform={`translate(0 ${Math.abs(Math.sin(f / 7)) * 20})`}>
        <Hand x={900} y={1620} rot={-34} mode="zeig" s={1.6} c={skin?.[0]} sh={skin?.[1]} />
      </g>
    </Z>
  );
};

