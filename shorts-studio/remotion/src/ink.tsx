/* Zeichenstil "Tusche": schwarze Umrisse, gedeckte Farben, müde Augen. Raster 1080x1920. */
import React from "react";
import { random } from "remotion";
import { geoOrthographic, geoPath } from "d3-geo";
import { BORDERS, COUNTRY, LAND } from "./geo/world";
import { lerp, uid } from "./kit";

export const K = "#15110d";
export const HAND = "Patrick Hand";
export const Ink: React.FC<{ w?: number; children: React.ReactNode; t?: string; o?: number }> = ({ w = 8, children, t, o = 1 }) => (
  <g stroke={K} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" transform={t} opacity={o}>
    {children}
  </g>
);

export const Title: React.FC<{ y: number; size: number; c?: string; o?: number; children: React.ReactNode }> = ({ y, size, c = "#e8e6e0", o = 1, children }) => (
  <text x={540} y={y} textAnchor="middle" fontFamily={HAND} fontSize={size} fill={c} stroke={K} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round" opacity={o}>
    {children}
  </text>
);

/* ---------- Weltkugel, dreht zu lon/lat in der Mitte ---------- */
export const Globe: React.FC<{ x: number; y: number; r: number; lon: number; lat: number; dead?: boolean; hot?: string }> = ({ x, y, r, lon, lat, dead, hot }) => {
  const id = uid();
  const path = geoPath(geoOrthographic().scale(r).translate([x, y]).rotate([-lon, -lat]).clipAngle(90));
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.4" r="0.8">
          <stop offset="0" stopColor={dead ? "#3a3a3e" : "#4a86b8"} />
          <stop offset="1" stopColor={dead ? "#141416" : "#1a3560"} />
        </radialGradient>
        <clipPath id={id + "c"}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
      </defs>
      <circle cx={x} cy={y} r={r + 34} fill={dead ? "#3a1c1c" : "#2c4a80"} opacity={0.8} />
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} stroke={K} strokeWidth={12} />
      <path d={path(LAND) ?? ""} fill={dead ? "#6e6e6c" : "#a3a366"} stroke={K} strokeWidth={4} strokeLinejoin="round" />
      <path d={path(BORDERS) ?? ""} fill="none" stroke={K} strokeWidth={dead ? 3 : 2} opacity={0.75} />
      {hot && <path d={path(COUNTRY[hot]) ?? ""} fill="#d8402c" stroke={K} strokeWidth={4} strokeLinejoin="round" />}
      <path clipPath={`url(#${id}c)`} d={`M${x + r * 0.62} ${y - r} L${x + r * 0.8} ${y - r * 0.1} L${x + r * 0.45} ${y + r} H${x + r} V${y - r} Z`} fill="#000" opacity={0.28} />
    </g>
  );
};
/** Nadel, Spitze bei 0,0 */
export const Pin: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <Ink w={9} t={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 0 L-24 -250 H24 Z" fill="#efe8d4" />
    <path d="M4 -20 L6 -250 H24 Z" fill="#b8ae94" stroke="none" />
    <path d="M-52 -250 Q-50 -340 0 -340 Q50 -340 52 -250 Q0 -226 -52 -250 Z" fill="#a83426" />
  </Ink>
);

/* ---------- Köpfe. Ursprung = Kopfmitte, Scheitel -185, Kinn +180 ---------- */
export type Who = "junge" | "mama" | "opa" | "teen" | "alt" | "kind" | "onkel" | "ama" | "kofi" | "kofi2" | "kofi3" | "mann" | "br1" | "br2" | "greis" | "frau1" | "frau2" | "baby" | "vater";
const DARK = { skin: "#80502f", sh: "#4f2f1e", hi: "#a06a42" };
const LOOK: Record<Who, { skin: string; sh: string; hi: string; hair: string; shirt: string; sh2: string; w: number }> = {
  junge: { skin: "#c49a72", sh: "#94694a", hi: "#dcb890", hair: "#241c18", shirt: "#a8452e", sh2: "#76301f", w: 1 },
  mama: { skin: "#be9068", sh: "#8c6044", hi: "#d8b088", hair: "#1e1816", shirt: "#3f6a62", sh2: "#2a4a45", w: 0.92 },
  opa: { skin: "#a8a08a", sh: "#746e60", hi: "#c4bca6", hair: "#d0ccc0", shirt: "#d8d0b8", sh2: "#a89f86", w: 0.88 },
  teen: { skin: "#c49a72", sh: "#94694a", hi: "#dcb890", hair: "#241c18", shirt: "#4a5a78", sh2: "#323e56", w: 0.92 },
  alt: { skin: "#a49c88", sh: "#706a5c", hi: "#c0b8a4", hair: "#c8c4ba", shirt: "#d8d0b8", sh2: "#a89f86", w: 0.92 },
  kind: { skin: "#c49a72", sh: "#94694a", hi: "#dcb890", hair: "#241c18", shirt: "#c0903a", sh2: "#8a6426", w: 1 },
  onkel: { skin: "#b08560", sh: "#7e5840", hi: "#caa27c", hair: "#1e1816", shirt: "#6a5038", sh2: "#4a3826", w: 1.02 },
  ama: { ...DARK, hair: "#c8762a", shirt: "#c8762a", sh2: "#7a4218", w: 0.92 },
  kofi: { ...DARK, hair: "#17110f", shirt: "#2f6a86", sh2: "#1d4458", w: 1 },
  kofi2: { ...DARK, hair: "#17110f", shirt: "#2f6a86", sh2: "#1d4458", w: 0.94 },
  kofi3: { ...DARK, hair: "#b8b2a6", shirt: "#2f6a86", sh2: "#1d4458", w: 0.94 },
  mann: { skin: "#c8a07c", sh: "#956c50", hi: "#e0bc98", hair: "#3a2618", shirt: "#e0d8c4", sh2: "#a89f88", w: 0.96 },
  br1: { skin: "#bd9270", sh: "#896248", hi: "#d6ae8a", hair: "#1e1816", shirt: "#d8cfb8", sh2: "#a0967e", w: 1.03 },
  br2: { skin: "#c49a78", sh: "#8e684c", hi: "#dab690", hair: "#4a3020", shirt: "#d8cfb8", sh2: "#a0967e", w: 0.92 },
  greis: { skin: "#b49a80", sh: "#7a6450", hi: "#cdb498", hair: "#dcd8cc", shirt: "#4a463e", sh2: "#2e2b26", w: 0.9 },
  frau1: { skin: "#cca684", sh: "#987056", hi: "#e2c2a0", hair: "#c9bfa4", shirt: "#7a2c2a", sh2: "#521c1c", w: 0.92 },
  frau2: { skin: "#c49a78", sh: "#8e684c", hi: "#dab690", hair: "#a8803a", shirt: "#3a4a62", sh2: "#263246", w: 0.9 },
  vater: { ...DARK, hair: "#1c1512", shirt: "#8a6a48", sh2: "#5a4430", w: 0.96 },
  baby: { skin: "#d8b08e", sh: "#a67c60", hi: "#eccaa8", hair: "#5a3c28", shirt: "#e0d8c4", sh2: "#a89f88", w: 1.06 },
};
/** Bunter Stoff: Kreise und Tropfen; Mama, Kofi und die Figur tragen denselben */
export const Cloth: React.FC<{ id: string }> = ({ id }) => (
  <pattern id={id} width={92} height={92} patternUnits="userSpaceOnUse">
    <circle cx={46} cy={46} r={28} fill="none" stroke="#e8a83a" strokeWidth={9} />
    <circle cx={46} cy={46} r={10} fill="#d8482e" stroke="none" />
    <path d="M0 0 L16 0 L0 16 Z M92 0 V16 L76 0 Z M0 92 V76 L16 92 Z M92 92 H76 L92 76 Z" fill="#f0e2c0" stroke="none" />
  </pattern>
);
export type Mouth = "zu" | "offen" | "traurig" | "lächeln" | "reden";
export const Bust: React.FC<{
  who: Who; x: number; y: number; s?: number; f?: number; look?: number; lookY?: number; lid?: number; brow?: number; mouth?: Mouth;
  rot?: number; print?: boolean; body?: boolean; suit?: boolean; glasses?: boolean; wood?: boolean; hat?: boolean; still?: boolean;
}> = ({ who, x, y, s = 1, f = 0, look = 0, lookY = 0, lid, brow = 0, mouth = "zu", rot = 0, print, body = true, suit, glasses, wood, hat, still }) => {
  const id = uid();
  const dead = still ?? (who === "opa" || who === "alt");
  const c = wood ? { ...LOOK[who], skin: "#a87848", sh: "#6e4828", hi: "#c4965e", hair: "#5a3a20" } : LOOK[who];
  const lines = who === "opa" || who === "alt" || who === "kofi3" || who === "greis";
  const old = who === "opa" || who === "alt";
  const bob = dead ? 0 : Math.sin(f / 16) * 4;
  const blink = !dead && f % 84 > 78 ? 1 : 0;
  const L = Math.max(blink, lid ?? (dead && !wood ? 1 : 0.32)); // Lid: 0 offen, 1 zu
  const m = mouth === "reden" ? (Math.floor(f / 4) % 2 ? "offen" : "zu") : mouth;
  const shirt = suit ? "#2a2c36" : c.shirt;
  const face = "M-132 -50 C-140 -200 140 -200 132 -50 C134 70 78 178 0 180 C-78 178 -134 70 -132 -50 Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {who === "mama" && <path d="M-150 -40 C-170 -230 170 -230 150 -40 L140 120 Q0 190 -140 120 Z" fill={c.hair} stroke={K} strokeWidth={9} />}
      {who === "kind" && (
        <Ink w={9}>
          <path d="M-128 -60 Q-230 -40 -210 110 Q-150 90 -120 0 Z M128 -60 Q230 -40 210 110 Q150 90 120 0 Z" fill={c.hair} />
        </Ink>
      )}
      {body && (
        <Ink w={9}>
          <path d="M-52 120 H52 V290 H-52 Z" fill={c.sh} />
          <path d="M-60 236 Q-210 260 -236 380 L-262 1600 H262 L236 380 Q210 260 60 236 Q0 300 -60 236 Z" fill={shirt} />
          <path d="M96 246 Q210 262 236 380 L262 1600 H120 Q170 800 96 246 Z" fill={suit ? "#1a1b22" : c.sh2} stroke="none" />
          {print && (
            <>
              <defs>
                <Cloth id={id + "p"} />
              </defs>
              <path d="M-60 236 Q-210 260 -236 380 L-262 1600 H262 L236 380 Q210 260 60 236 Q0 300 -60 236 Z" fill={`url(#${id}p)`} stroke="none" opacity={0.85} />
            </>
          )}
          {(who === "mann" || who === "br1" || who === "br2") && (
            <g>
              <path d="M-96 246 Q-206 262 -232 380 L-256 1600 H-70 Q-30 700 -96 246 Z M96 246 Q206 262 232 380 L256 1600 H70 Q30 700 96 246 Z" fill={who === "mann" ? "#7a2620" : who === "br1" ? "#2e3a34" : "#3a3248"} />
              <path d="M-84 300 Q-44 700 -86 1600 M84 300 Q44 700 86 1600" fill="none" stroke="#c8983a" strokeWidth={9} />
            </g>
          )}
          {suit ? (
            <>
              <path d="M-60 236 L0 480 L60 236 Q0 300 -60 236 Z" fill="#e8e2d0" />
              <path d="M-14 290 H14 L22 440 L0 476 L-22 440 Z" fill="#8a2a22" />
              <path d="M-60 236 L-104 330 L0 500 L104 330 L60 236" fill="none" />
            </>
          ) : (
            <path d="M-60 236 L-84 300 L-10 330 L0 286 L10 330 L84 300 L60 236 M0 330 V1600" fill="none" strokeWidth={7} />
          )}
        </Ink>
      )}
      <g transform={`translate(0 ${bob}) rotate(${rot} 0 160) scale(${c.w} 1)`}>
        <Ink w={9}>
          {[-1, 1].map((d) => (
            <g key={d}>
              <ellipse cx={d * 138} cy={0} rx={27} ry={42} fill={d > 0 ? c.sh : c.skin} />
              <path d={`M${d * 146} -16 Q${d * 128} 0 ${d * 144} 18`} fill="none" strokeWidth={5} />
            </g>
          ))}
          <path d={face} fill={c.skin} />
        </Ink>
        <defs>
          <clipPath id={id}>
            <path d={face} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id})`}>
          <path d="M-140 -200 L-20 -200 L-62 -70 L-100 20 L-70 180 H-140 Z" fill={c.hi} opacity={0.75} />
          <path d="M70 -200 L62 -90 L104 -10 L66 110 L30 190 H150 V-200 Z" fill={c.sh} opacity={0.7} />
          {[-1, 1].map((d) => (
            <ellipse key={d} cx={d * 56} cy={old ? 0 : -6} rx={50} ry={old ? 46 : 38} fill={c.sh} opacity={wood ? 0.3 : old ? 0.95 : 0.6} />
          ))}
          {wood && [-90, -30, 34, 92].map((d) => <path key={d} d={`M${d} -200 Q${d + 18} 0 ${d - 6} 200`} stroke={c.sh} strokeWidth={5} fill="none" opacity={0.7} />)}
        </g>
        {/* Augen */}
        {[-1, 1].map((d) => (
          <g key={d} transform={`translate(${d * 56} -14)`}>
            <defs>
              <clipPath id={id + (d > 0 ? "r" : "l")}>
                <ellipse rx={37} ry={wood ? 33 : 25} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${id}${d > 0 ? "r" : "l"})`}>
              <rect x={-40} y={-40} width={80} height={80} fill="#f2ecdc" />
              <circle cx={look * 17} cy={lookY * 11} r={wood ? 13 : 17} fill={wood ? "#0c0a08" : "#4a2e1c"} />
              <circle cx={look * 17} cy={lookY * 11} r={9} fill="#0c0a08" />
              {!wood && <circle cx={look * 17 + 6} cy={lookY * 11 - 6} r={5} fill="#fff" />}
              <rect x={-42} y={-36} width={84} height={(wood ? 0 : 52) * L} fill={old ? c.sh : c.skin} stroke={K} strokeWidth={6} />
            </g>
            <ellipse rx={37} ry={wood ? 33 : 25} fill="none" stroke={K} strokeWidth={7} />
            <path d={`M-26 ${old ? 40 : 34} Q0 ${old ? 52 : 44} 26 ${old ? 40 : 34}`} stroke={K} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
            <path d={`M-38 ${-46 + d * brow * 14} Q0 ${-62} 38 ${-46 - d * brow * 14}`} stroke={old && !wood ? "#e8e4d8" : c.hair} strokeWidth={15} fill="none" strokeLinecap="round" />
          </g>
        ))}
        <Ink w={7}>
          <path d="M-6 -6 L-20 58 Q-22 74 -2 74 H16" fill="none" />
          {m === "zu" && <path d="M-34 120 Q0 124 34 118" fill="none" />}
          {m === "traurig" && <path d="M-34 128 Q0 104 34 128" fill="none" />}
          {m === "lächeln" && <path d="M-44 108 Q0 146 44 108" fill="none" />}
          {m === "offen" && <path d="M-30 112 Q0 98 30 112 Q28 148 0 150 Q-28 148 -30 112 Z" fill="#3a1614" />}
          {lines && (
            <path d="M-52 78 Q-68 104 -54 136 M52 78 Q68 104 54 136 M-46 -112 Q0 -122 46 -112 M-38 -134 Q0 -143 38 -134 M-116 10 L-98 16 M116 10 L98 16" fill="none" strokeWidth={5} opacity={0.75} />
          )}
        </Ink>
        {/* Haare */}
        <Ink w={9}>
          {(who === "junge" || who === "teen") && <path d="M-136 -52 C-150 -214 -70 -226 6 -222 C96 -222 150 -190 136 -52 Q120 -100 98 -124 L62 -104 L34 -134 L-6 -104 L-42 -132 L-78 -100 Q-116 -104 -136 -52 Z" fill={c.hair} />}
          {(who === "onkel" || who === "kofi" || who === "kofi2" || who === "kofi3" || who === "vater") && <path d="M-136 -60 C-146 -206 146 -206 136 -60 Q124 -130 0 -132 Q-124 -130 -136 -60 Z" fill={c.hair} />}
          {who === "mama" && <path d="M-138 -20 C-160 -220 160 -220 138 -20 Q120 -110 0 -156 Q-120 -110 -138 -20 Z" fill={c.hair} />}
          {who === "kind" && <path d="M-138 -40 C-152 -224 152 -224 138 -40 Q124 -96 96 -94 H-96 Q-124 -96 -138 -40 Z" fill={c.hair} />}
          {old && <path d="M-138 -30 C-154 -120 -130 -160 -98 -160 Q-120 -90 -120 -44 Z M138 -30 C154 -120 130 -160 98 -160 Q120 -90 120 -44 Z" fill={c.hair} />}
          {(who === "mann" || who === "br1" || who === "br2" || who === "greis") && (
            <>
              <path d="M-138 0 C-150 -190 150 -190 138 0 L118 -10 Q124 -84 104 -100 H-104 Q-124 -84 -118 -10 Z" fill={c.hair} />
              <path d="M-128 -96 C-126 -262 126 -262 128 -96 Q0 -132 -128 -96 Z" fill="#ece6d6" />
              <path d="M60 -212 Q124 -176 128 -96 Q100 -106 74 -110 Q92 -160 60 -212 Z" fill="#b8b09c" stroke="none" />
            </>
          )}
          {(who === "br1" || who === "br2") && <path d="M0 92 Q-40 82 -72 118 Q-34 122 0 106 Q34 122 72 118 Q40 82 0 92 Z" fill={c.hair} />}
          {who === "greis" && <path d="M-112 40 Q-104 210 -30 330 Q0 360 30 330 Q104 210 112 40 Q84 104 46 96 Q0 84 -46 96 Q-84 104 -112 40 Z M-32 122 Q0 112 32 122 Q24 146 0 146 Q-24 146 -32 122 Z" fillRule="evenodd" fill={c.hair} />}
          {(who === "frau1" || who === "frau2") && (
            <>
              <path d="M-120 -40 C-126 -160 126 -160 120 -40 C124 70 74 172 0 180 C-74 172 -124 70 -120 -40 Z M-160 -30 C-176 -270 176 -270 160 -30 Q176 120 110 210 Q0 270 -110 210 Q-176 120 -160 -30 Z" fillRule="evenodd" fill={c.hair} />
              <path d="M-20 224 L-90 330 L-10 300 L70 350 L24 224 Z" fill={c.hair} />
              <path d="M-136 -100 Q0 -226 136 -100" fill="none" strokeWidth={5} opacity={0.6} />
            </>
          )}
          {who === "baby" && <path d="M-46 -176 Q-10 -120 34 -150 Q10 -160 20 -186" fill="none" stroke={c.hair} strokeWidth={14} />}
          {who === "vater" && <path d="M-124 20 Q-112 190 0 212 Q112 190 124 20 Q96 92 52 92 Q0 76 -52 92 Q-96 92 -124 20 Z M-40 116 Q0 104 40 116 Q30 152 0 152 Q-30 152 -40 116 Z" fillRule="evenodd" fill={c.hair} />}
          {who === "kofi3" && <path d="M-88 104 Q-60 196 0 200 Q60 196 88 104 Q60 150 34 146 Q0 158 -34 146 Q-60 150 -88 104 Z" fill={c.hair} />}
          {who === "ama" && (
            <>
              <path d="M-142 -62 C-190 -250 -60 -300 20 -290 C120 -310 190 -220 142 -62 Q0 -142 -142 -62 Z" fill={c.hair} />
              <path d="M60 -276 Q90 -370 170 -340 Q190 -280 110 -250 Z" fill="#8a4a1c" />
              <path d="M-134 -110 Q0 -190 136 -112 M-120 -168 Q10 -244 128 -166" fill="none" stroke="#2f6a86" strokeWidth={16} />
              <path d="M-132 -88 Q0 -166 134 -88" fill="none" stroke="#f0e2c0" strokeWidth={6} />
            </>
          )}
          {hat && (
            <>
              <path d="M-140 -92 Q-138 -214 0 -216 Q138 -214 140 -92 Q0 -128 -140 -92 Z" fill="#7a2a20" />
              <path d="M-128 -124 Q0 -158 128 -124" fill="none" stroke="#d8a83a" strokeWidth={12} />
            </>
          )}
          {glasses && (
            <g fill="#cfe0e0" fillOpacity={0.3}>
              <rect x={-112} y={-52} width={98} height={78} rx={18} />
              <rect x={14} y={-52} width={98} height={78} rx={18} />
              <path d="M-14 -20 Q0 -30 14 -20 M-112 -24 L-136 -30 M112 -24 L136 -30" fill="none" />
              <path d="M-96 6 L-62 -40 M30 6 L64 -40" stroke="#fff" strokeWidth={6} opacity={0.7} />
            </g>
          )}
        </Ink>
      </g>
    </g>
  );
};

/* ---------- Arm mit Hand ---------- */
export const Hand: React.FC<{ x: number; y: number; rot?: number; s?: number; mode?: "offen" | "zeig" | "griff"; c?: string; sh?: string; flip?: boolean }> = ({ x, y, rot = 0, s = 1, mode = "offen", c = "#c49a72", sh = "#94694a", flip }) => (
  <Ink w={7 / s} t={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    {mode === "zeig" ? (
      <>
        <rect x={-34} y={-158} width={28} height={100} rx={14} fill={c} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={-6 + i * 25} y={-94 + i * 6} width={27} height={56} rx={13} fill={i === 2 ? sh : c} />
        ))}
      </>
    ) : (
      [0, 1, 2, 3].map((i) => <rect key={i} x={-46 + i * 24} y={(mode === "griff" ? -88 : -140) + Math.abs(i - 1.4) * 12} width={26} height={mode === "griff" ? 50 : 100} rx={13} fill={i === 3 ? sh : c} />)
    )}
    <path d="M-48 -62 Q-50 -76 -30 -76 H40 Q54 -76 52 -58 L40 8 H-34 Z" fill={c} />
    <path d="M-46 -52 Q-88 -78 -76 -104 Q-58 -112 -30 -64 Z" fill={c} />
  </Ink>
);
export const Arm: React.FC<{ d: string; c: string; w?: number }> = ({ d, c, w = 78 }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={K} strokeWidth={w + 16} />
    <path d={d} stroke={c} strokeWidth={w} />
  </g>
);

/* ---------- Orte ---------- */
/** Band mit Schnitzmuster (rot, gelb, weiß, schwarz) */
export const Carving: React.FC<{ x: number; y: number; w: number; h?: number }> = ({ x, y, w, h = 90 }) => {
  const n = Math.max(1, Math.round(w / h));
  const u = w / n;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#1c1512" stroke={K} strokeWidth={8} />
      {Array.from({ length: n }).map((_, i) => (
        <g key={i} transform={`translate(${x + (i + 0.5) * u} ${y + h / 2}) scale(${h / 90})`}>
          <path d="M0 -36 L36 0 L0 36 L-36 0 Z" fill="#8e2f22" />
          <path d="M0 -21 L21 0 L0 21 L-21 0 Z" fill="#cf9c3c" />
          <circle r={8} fill="#efe6d0" />
          <path d="M-44 -36 q14 0 14 14 M44 -36 q-14 0 -14 14 M-44 36 q14 0 14 -14 M44 36 q-14 0 -14 -14" stroke="#efe6d0" strokeWidth={5} fill="none" />
        </g>
      ))}
    </g>
  );
};
export const Wall: React.FC<{ c?: string; floor?: string; y?: number; band?: number }> = ({ c = "#6a4e36", floor = "#3c2c20", y = 1480, band = 90 }) => (
  <g>
    <rect x={-60} y={-60} width={1200} height={2040} fill={c} />
    {Array.from({ length: 10 }).map((_, i) => (
      <g key={i}>
        <rect x={i * 124 - 60} y={-60} width={124} height={y + 60} fill="#000" opacity={random("w" + i) * 0.16} />
        <path d={`M${i * 124 - 60} -60 V${y}`} stroke={K} strokeWidth={6} opacity={0.75} />
        <path d={`M${i * 124 - 20} ${random("a" + i) * 900} q14 70 0 150 M${i * 124 + 20} ${600 + random("b" + i) * 600} q-12 60 2 130`} stroke={K} strokeWidth={4} fill="none" opacity={0.35} />
      </g>
    ))}
    {band > 0 && <Carving x={-40} y={band} w={1160} />}
    <rect x={-60} y={y} width={1200} height={600} fill={floor} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M-60 ${y + 6 + i * 120} H1140`} stroke={K} strokeWidth={7} />
    ))}
  </g>
);
/** Bett von oben/vorn: Kissen, Decke. Ursprung = Kopfmitte */
export const Bed: React.FC<{ x: number; y: number; s: number; who: Who; cloth?: boolean; children?: React.ReactNode }> = ({ x, y, s, who, cloth, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Ink w={9}>
      <rect x={-330} y={-330} width={660} height={1500} rx={20} fill="#4e3422" />
      <rect x={-290} y={-290} width={580} height={1440} rx={26} fill="#cfc6ae" />
      <path d="M-240 -200 Q-260 -262 -190 -256 Q0 -280 190 -256 Q260 -262 240 -200 L250 120 Q256 190 180 180 Q0 200 -180 180 Q-256 190 -250 120 Z" fill="#e6dfcb" />
      <path d="M-206 -210 q26 30 18 70 M206 130 q-30 -20 -24 -60" fill="none" strokeWidth={5} opacity={0.6} />
    </Ink>
    <Bust who={who} x={0} y={0} body={false} still />
    <Ink w={9}>
      <path d="M-300 262 Q-190 190 -90 214 Q0 236 90 214 Q190 190 300 262 L312 1180 H-312 Z" fill={cloth ? "#2f6a86" : "#7a2c22"} />
      {cloth && (
        <>
          <defs>
            <Cloth id="bedcloth" />
          </defs>
          <path d="M-300 262 Q-190 190 -90 214 Q0 236 90 214 Q190 190 300 262 L312 1180 H-312 Z" fill="url(#bedcloth)" opacity={0.85} />
        </>
      )}
      <path d="M-300 262 Q-190 190 -90 214 Q0 236 90 214 Q190 190 300 262 V340 Q0 290 -300 340 Z" fill="#c9bfa4" />
      <path d="M120 330 Q190 700 150 1170 H312 L300 340 Z" fill={cloth ? "#000" : "#5a1f18"} opacity={cloth ? 0.25 : 1} stroke="none" />
    </Ink>
    {!cloth && [0, 1, 2].map((r) => (
      <Carving key={r} x={-306 - r} y={440 + r * 250} w={612} h={76} />
    ))}
    {children}
  </g>
);
/** Haus mit Sattel-Dach, Ursprung = Boden Mitte, ca. 640 breit, 620 hoch */
export const Tongkonan: React.FC<{ x: number; y: number; s: number; lit?: boolean }> = ({ x, y, s, lit }) => (
  <Ink w={9} t={`translate(${x} ${y}) scale(${s})`}>
    {[-150, -50, 50, 150].map((d) => (
      <rect key={d} x={d - 15} y={-150} width={30} height={150} fill="#4a3322" />
    ))}
    <path d="M-190 -150 H190 L176 -350 H-176 Z" fill="#6e2a1e" />
    <Carving x={-184} y={-206} w={368} h={50} />
    <rect x={-44} y={-320} width={88} height={92} fill={lit ? "#ffca62" : "#14100e"} />
    <path d="M0 -320 V-228" />
    <path d="M-350 -640 Q-250 -430 0 -420 Q250 -430 350 -640 Q330 -400 214 -318 Q0 -372 -214 -318 Q-330 -400 -350 -640 Z" fill="#5c4a38" />
    <path d="M-318 -560 Q-230 -396 0 -386 Q230 -396 318 -560 M-276 -450 Q-150 -366 0 -362 Q150 -366 276 -450" fill="none" strokeWidth={5} opacity={0.7} />
  </Ink>
);
export const Hills: React.FC<{ sky?: string; sky2?: string; far?: string; near?: string; ground?: string; y?: number }> = ({ sky = "#7d8a88", sky2 = "#b9bda8", far = "#5f706c", near = "#48594e", ground = "#6a6440", y = 1180 }) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky} />
          <stop offset="1" stopColor={sky2} />
        </linearGradient>
      </defs>
      <rect x={-60} y={-60} width={1200} height={2040} fill={`url(#${id})`} />
      <Ink w={8}>
        <path d={`M-60 ${y} V${y - 420} Q60 ${y - 640} 200 ${y - 520} Q330 ${y - 760} 480 ${y - 560} Q640 ${y - 800} 800 ${y - 540} Q960 ${y - 690} 1140 ${y - 460} V${y} Z`} fill={far} />
        <path d={`M-60 ${y} V${y - 190} Q160 ${y - 350} 380 ${y - 200} Q640 ${y - 370} 860 ${y - 190} Q1000 ${y - 280} 1140 ${y - 180} V${y} Z`} fill={near} />
        <rect x={-60} y={y} width={1200} height={1000} fill={ground} />
      </Ink>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${-40 + i * 60} ${y + 90 + i * 130} q260 -36 520 0 t520 0`} stroke={K} strokeWidth={6} fill="none" opacity={0.35} />
      ))}
    </g>
  );
};
export const Buffalo: React.FC<{ x: number; y: number; s: number; f?: number; fill?: string }> = ({ x, y, s, f = 0, fill }) => (
  <Ink w={9} t={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-250 40 Q-260 -150 0 -160 Q260 -150 250 40 L236 420 H-236 Z" fill={fill ?? "#4c4844"} />
    <path d="M-80 -60 Q-260 -30 -400 -170 Q-460 -250 -430 -340 Q-340 -190 -90 -140 Z M80 -60 Q260 -30 400 -170 Q460 -250 430 -340 Q340 -190 90 -140 Z" fill={fill ?? "#c9bfa6"} />
    <path d={`M-110 -40 Q-220 ${-20 + 8 * Math.sin(f / 9)} -230 ${40 + 8 * Math.sin(f / 9)} Q-150 50 -104 0 Z M110 -40 Q220 ${-20 + 8 * Math.sin(f / 9)} 230 ${40 + 8 * Math.sin(f / 9)} Q150 50 104 0 Z`} fill={fill ?? "#6a645c"} />
    <path d="M-112 -110 Q0 -160 112 -110 L100 90 Q92 250 0 256 Q-92 250 -100 90 Z" fill={fill ?? "#6a645c"} />
    {!fill && (
      <>
        <path d="M-82 160 Q0 120 82 160 Q80 252 0 254 Q-80 252 -82 160 Z" fill="#a8998a" />
        <ellipse cx={-34} cy={196} rx={13} ry={17} fill={K} />
        <ellipse cx={34} cy={196} rx={13} ry={17} fill={K} />
        {[-1, 1].map((d) => (
          <g key={d}>
            <ellipse cx={d * 70} cy={-10} rx={21} ry={17} fill="#e8e0cc" />
            <circle cx={d * 68} cy={-8} r={12} fill={K} />
          </g>
        ))}
      </>
    )}
  </Ink>
);
/** Felswand mit Grabtüren und Balkonen voller Holzfiguren */
export const Cliff: React.FC<{ look?: number; glow?: number }> = ({ look = 0, glow = 0 }) => (
  <g>
    <rect x={-60} y={-60} width={1200} height={2040} fill="#8a8674" />
    {Array.from({ length: 26 }).map((_, i) => {
      const x = random("fx" + i) * 1100;
      const y = random("fy" + i) * 1500;
      return <path key={i} d={`M${x} ${y} l${30 + random("fa" + i) * 60} ${90 + random("fb" + i) * 90} l-40 80 l24 70 L${x - 60} ${y + 210} Z`} fill={i % 2 ? "#746f60" : "#9c9884"} opacity={0.8} />;
    })}
    {Array.from({ length: 12 }).map((_, i) => (
      <path key={i} d={`M${random("cx" + i) * 1080} ${random("cy" + i) * 1300} l22 90 l-28 60 l14 80`} stroke={K} strokeWidth={5} fill="none" opacity={0.6} />
    ))}
    <Ink w={9}>
      {[[120, 90], [860, 60], [900, 560], [90, 640]].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <rect x={x} y={y} width={130} height={140} fill="#4a3220" />
          <path d={`M${x + 65} ${y} V${y + 140}`} />
          <circle cx={x + 50} cy={y + 74} r={7} fill="#cf9c3c" />
        </g>
      ))}
      {[330, 860].map((y, r) => (
        <g key={y}>
          <rect x={r ? 230 : 260} y={y - 190} width={r ? 640 : 560} height={300} fill="#1a1512" />
          {Array.from({ length: r ? 5 : 4 }).map((_, i) => {
            const x = (r ? 300 : 340) + i * 126;
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <path d="M-46 130 L-40 6 Q0 -16 40 6 L46 130 Z" fill={["#7a2c22", "#c9bfa4", "#3f5a52", "#a8803a", "#4a3a5a"][(i + r) % 5]} />
                <ellipse cy={-46} rx={37} ry={48} fill="#a87848" />
                {[-14, 14].map((d) => (
                  <g key={d} strokeWidth={4}>
                    <ellipse cx={d} cy={-50} rx={12} ry={11} fill="#f2ecdc" />
                    <circle cx={d + look * 5} cy={-48} r={5} fill={K} stroke="none" />
                  </g>
                ))}
                {glow > 0 && <circle cy={-50} r={30} fill="#fff2c0" stroke="none" opacity={glow * 0.35} filter="url(#blur12)" />}
                <path d="M-10 -20 H10" strokeWidth={4} />
              </g>
            );
          })}
          <rect x={r ? 210 : 240} y={y + 70} width={r ? 680 : 600} height={20} fill="#6e4c30" />
          {Array.from({ length: r ? 9 : 8 }).map((_, i) => (
            <rect key={i} x={(r ? 224 : 254) + i * 78} y={y + 80} width={14} height={60} fill="#6e4c30" />
          ))}
          <rect x={r ? 210 : 240} y={y + 134} width={r ? 680 : 600} height={18} fill="#5a3c26" />
        </g>
      ))}
    </Ink>
  </g>
);
/** Ganze Figur von hinten, klein. Ursprung = Füße */
export const Back: React.FC<{ x: number; y: number; s: number; f?: number; shirt?: string; fill?: string; walk?: boolean }> = ({ x, y, s, f = 0, shirt = "#a8452e", fill, walk }) => {
  const w = walk ? Math.sin(f / 4) * 20 : 0;
  return (
    <Ink w={9} t={`translate(${x} ${y + (walk ? -Math.abs(w) * 0.25 : 0)}) scale(${s})`}>
      <path d={`M-46 -190 L${-50} ${-10 + w * 0.6} h44 L-6 -190 Z`} fill={fill ?? "#33302e"} />
      <path d={`M6 -190 L6 ${-10 - w * 0.6} h44 L46 -190 Z`} fill={fill ?? "#33302e"} />
      <path d="M-84 -380 Q-128 -300 -118 -190 L-88 -186 L-70 -300 M84 -380 Q128 -300 118 -190 L88 -186 L70 -300" fill={fill ?? shirt} />
      <path d="M-86 -390 Q0 -430 86 -390 L78 -170 H-78 Z" fill={fill ?? shirt} />
      <rect x={-24} y={-440} width={48} height={50} fill={fill ?? "#94694a"} />
      <path d="M-80 -500 Q-92 -620 0 -624 Q92 -620 80 -500 Q70 -426 0 -424 Q-70 -426 -80 -500 Z" fill={fill ?? "#241c18"} />
    </Ink>
  );
};
export const Tray: React.FC<{ x: number; y: number; s?: number; f?: number; steam?: boolean }> = ({ x, y, s = 1, f = 0, steam = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {steam && [-90, 130].map((d) => (
      <path key={d} d={`M${d} -120 q${24 * Math.sin(f / 12)} -50 0 -100 t0 -90`} stroke="#f2ecdc" strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.4} filter="url(#blur4)" />
    ))}
    <Ink w={8}>
      <path d="M-190 -60 Q-180 -140 -90 -146 Q0 -140 10 -60 Z" fill="#efe9d8" />
      <path d="M-206 -66 H26 Q20 30 -44 34 H-136 Q-200 30 -206 -66 Z" fill="#3f6a7a" />
      <path d="M-186 -20 H6" stroke="#cfd8d0" strokeWidth={9} />
      <path d="M82 -90 H186 L176 34 H92 Z" fill="#d8cdb0" />
      <path d="M184 -70 q44 6 34 44 q-10 26 -42 22" fill="none" />
      <ellipse cx={134} cy={-90} rx={52} ry={13} fill="#2c1a10" />
      <path d="M-262 34 H262 L236 78 H-236 Z" fill="#7a5434" />
    </Ink>
  </g>
);
export const Flash: React.FC<{ f: number; at: number; len?: number }> = ({ f, at, len = 10 }) => (f < at ? null : <rect x={-60} y={-60} width={1200} height={2040} fill="#fff" opacity={lerp(f, [at, at + len], [0.95, 0])} />);

/** Zwillingsfigur aus Holz (Venavi). Ursprung = Füße, ca. 620 hoch */
export const Venavi: React.FC<{ x: number; y: number; s: number; rot?: number; raw?: number; bare?: boolean }> = ({ x, y, s, rot = 0, raw = 0, bare }) => {
  const id = uid();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <defs>
        <Cloth id={id} />
      </defs>
      <Ink w={9}>
        <path d="M-84 -34 H84 V0 H-84 Z" fill="#5a3820" />
        <path d="M-58 -34 L-64 -170 H-8 L-10 -34 Z M58 -34 L64 -170 H8 L10 -34 Z" fill="#9a6636" />
        <path d="M-92 -372 Q-126 -350 -120 -200 L-92 -160 L-84 -200 Z M92 -372 Q126 -350 120 -200 L92 -160 L84 -200 Z" fill="#8a5a2e" />
        <path d="M-90 -376 Q0 -404 90 -376 L74 -150 H-74 Z" fill="#a8703c" />
        <path d="M30 -390 Q62 -386 90 -376 L74 -150 H26 Z" fill="#74481f" stroke="none" />
        {!bare && (
          <>
            <path d="M-92 -262 H92 L88 -108 H-88 Z" fill="#2f6a86" />
            <path d="M-92 -262 H92 L88 -108 H-88 Z" fill={`url(#${id})`} />
          </>
        )}
        <path d="M-30 -430 H30 V-376 H-30 Z" fill="#74481f" />
        <path d="M-92 -520 C-96 -640 96 -640 92 -520 C92 -440 52 -406 0 -404 C-52 -406 -92 -440 -92 -520 Z" fill="#a8703c" />
        <path d="M44 -606 Q92 -580 92 -520 C92 -440 52 -406 20 -404 Q70 -470 44 -606 Z" fill="#74481f" stroke="none" />
        <path d="M-97 -532 C-104 -670 104 -670 97 -532 Q60 -586 0 -588 Q-60 -586 -97 -532 Z" fill="#22304e" />
        <path d="M-50 -620 L-40 -576 M0 -636 V-588 M50 -620 L40 -576" strokeWidth={6} />
        {raw < 0.5 && (
          <>
            {[-40, 40].map((d) => (
              <g key={d}>
                <ellipse cx={d} cy={-508} rx={29} ry={20} fill="#f0e6cc" />
                <circle cx={d} cy={-506} r={10} fill={K} stroke="none" />
              </g>
            ))}
            <path d="M-5 -506 L-19 -460 Q0 -450 19 -460 L5 -506" fill="#b87c44" strokeWidth={5} />
            <path d="M-24 -436 Q0 -426 24 -436" fill="none" strokeWidth={7} />
            <path d="M-78 -470 l16 4 M-78 -456 l16 4 M78 -470 l-16 4 M78 -456 l-16 4" fill="none" strokeWidth={5} />
          </>
        )}
      </Ink>
      <path d="M-60 -350 Q-50 -250 -62 -180 M4 -380 Q14 -300 6 -270 M-60 -560 Q-70 -500 -50 -450" stroke="#5a3820" strokeWidth={5} fill="none" opacity={0.6} />
    </g>
  );
};
/** Küste: Meer, Palmen, Häuser mit Wellblechdach */
export const Palm: React.FC<{ x: number; y: number; s: number; f?: number; fill?: string }> = ({ x, y, s, f = 0, fill }) => (
  <Ink w={9} t={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-20 0 Q10 -260 70 -500 L98 -494 Q50 -250 26 0 Z" fill={fill ?? "#6e5236"} />
    {[-160, -115, -65, -15, 30].map((a, i) => (
      <path key={a} transform={`translate(84 -500) rotate(${a + 2.5 * Math.sin(f / 18 + i)})`} d="M0 0 Q130 -70 270 40 Q140 10 0 24 Z" fill={fill ?? (i % 2 ? "#4c6a3c" : "#3a5430")} />
    ))}
  </Ink>
);
export const House: React.FC<{ x: number; y: number; s: number; c?: string; lit?: boolean }> = ({ x, y, s, c = "#7aa09a", lit }) => (
  <Ink w={9} t={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-200} y={-300} width={400} height={300} fill={c} />
    <path d="M100 -300 H200 V0 H130 Z" fill="#000" opacity={0.2} stroke="none" />
    <path d="M-240 -300 L-200 -400 H200 L240 -300 Z" fill="#8a4a34" />
    {[-160, -100, -40, 20, 80, 140].map((d) => (
      <path key={d} d={`M${d * 1.15} -300 L${d} -400`} strokeWidth={5} />
    ))}
    <rect x={-50} y={-200} width={100} height={200} fill="#4a3020" />
    <rect x={-160} y={-220} width={80} height={90} fill={lit ? "#ffca62" : "#1c1a1c"} />
    <rect x={86} y={-220} width={80} height={90} fill={lit ? "#ffca62" : "#1c1a1c"} />
  </Ink>
);
export const Coast: React.FC<{ f?: number; y?: number; night?: boolean }> = ({ f = 0, y = 1000, night }) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? "#141a34" : "#8a9c98"} />
          <stop offset="1" stopColor={night ? "#6a4a4a" : "#d8c8a0"} />
        </linearGradient>
      </defs>
      <rect x={-60} y={-60} width={1200} height={2040} fill={`url(#${id})`} />
      <Ink w={8}>
        <rect x={-60} y={y - 260} width={1200} height={300} fill={night ? "#1f3048" : "#4a7480"} />
        <path d={`M-60 ${y} Q300 ${y - 50} 600 ${y} T1140 ${y - 10} V1980 H-60 Z`} fill={night ? "#4a3c30" : "#b89c6c"} />
      </Ink>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${-100 + ((f * 0.8 + i * 90) % 180)} ${y - 210 + i * 46} q50 -20 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0`} stroke="#dfe6d8" strokeWidth={6} fill="none" opacity={0.45} />
      ))}
    </g>
  );
};
/** Lehmwand mit Regalbrett */
export const Clay: React.FC<{ c?: string; y?: number; floor?: string }> = ({ c = "#6f5a48", y = 1480, floor = "#43342a" }) => (
  <g>
    <rect x={-60} y={-60} width={1200} height={2040} fill={c} />
    <rect x={-60} y={y - 520} width={1200} height={520} fill="#2f5a5a" opacity={0.55} />
    <path d={`M-60 ${y - 520} H1140`} stroke={K} strokeWidth={6} opacity={0.7} />
    {Array.from({ length: 12 }).map((_, i) => (
      <path key={i} d={`M${random("k" + i) * 1080} ${random("l" + i) * y} l24 40 l-18 34 l26 50`} stroke={K} strokeWidth={4} fill="none" opacity={0.35} />
    ))}
    <rect x={-60} y={y} width={1200} height={600} fill={floor} stroke={K} strokeWidth={8} />
  </g>
);
/** Teller Bohnen von schräg oben; full 0..1 */
export const Plate: React.FC<{ x: number; y: number; s?: number; full?: number }> = ({ x, y, s = 1, full = 1 }) => (
  <Ink w={8} t={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cy={14} rx={210} ry={92} fill="#8a9494" />
    <ellipse rx={210} ry={88} fill="#e8e2d0" />
    <ellipse rx={150} ry={58} fill="#cfc8b4" strokeWidth={5} />
    {full > 0 && (
      <g>
        <ellipse rx={146} ry={56} fill="#b8481e" strokeWidth={5} />
        <path d="M-130 0 Q-100 -92 0 -98 Q100 -92 130 0 Q60 40 -130 0 Z" fill="#7a3418" strokeWidth={6} />
        {Array.from({ length: 22 }).map((_, i) => (
          <ellipse key={i} cx={-96 + (i % 7) * 32 + (i > 13 ? 14 : 0)} cy={-10 - Math.floor(i / 7) * 24} rx={15} ry={10} fill={i % 3 ? "#8e4422" : "#a85a30"} strokeWidth={4} transform={`rotate(${(i * 47) % 60 - 30} ${-96 + (i % 7) * 32} ${-10 - Math.floor(i / 7) * 24})`} />
        ))}
      </g>
    )}
  </Ink>
);

/* ---------- Albanien: Mauer, Burg, Wiege, Korb ---------- */
const STONE = ["#9a9484", "#86806f", "#aaa391", "#7a7566", "#928a78"];
/** Bruchsteinmauer, wächst von y (unten) nach oben. rows darf Komma haben: oberste Reihe setzt sich gerade.
    move(Reihe, Nr) verschiebt einzelne Steine: [dx, dy, Drehung] */
export const Stones: React.FC<{ x: number; y: number; w: number; rows: number; rh?: number; seed?: string; o?: number; move?: (r: number, i: number) => [number, number, number] }> = ({ x, y, w, rows, rh = 100, seed = "m", o = 1, move }) => {
  const out: React.ReactNode[] = [];
  for (let r = 0; r < Math.ceil(rows); r++) {
    const part = Math.min(1, rows - r);
    const n = Math.max(2, Math.round(w / (rh * 1.7)));
    const cut = Array.from({ length: n + 1 }).map((_, i) => (i === 0 ? 0 : i === n ? w : ((i + (r % 2 ? 0.3 : -0.2) + (random(seed + r + "c" + i) - 0.5) * 0.35) * w) / n));
    for (let i = 0; i < Math.max(1, Math.round(n * part)); i++) {
      const a = cut[i], b = cut[i + 1], X = x + (a + b) / 2, Y = y - (r + 0.5) * rh, W = b - a - 4, H = rh - 4;
      const j = (k: string) => (random(seed + r + k + i) - 0.5) * rh * 0.16;
      const [dx, dy, rot] = move ? move(r, i) : [0, 0, 0];
      out.push(
        <g key={`${r}-${i}`} transform={`translate(${X + dx} ${Y + dy}) rotate(${rot})`}>
          <path d={`M${-W / 2 + 8 + j("a")} ${-H / 2} H${W / 2 - 8 + j("b")} L${W / 2} ${H / 2 - 10 + j("d")} L${W / 2 - 12} ${H / 2} H${-W / 2 + 10} L${-W / 2} ${-H / 2 + 14 + j("e")} Z`} fill={STONE[Math.floor(random(seed + r + "f" + i) * 5)]} />
          <path d={`M${-W / 2 + 22} ${-H / 2 + 18} H${W * 0.1}`} stroke="#c8c2b0" strokeWidth={rh * 0.06} opacity={0.5} />
        </g>
      );
    }
  }
  return <Ink w={Math.max(4, rh * 0.08)} o={o}>{out}</Ink>;
};
/** Fertige Burg auf dem Felsen, Ursprung = Mitte unten am Fels */
export const Castle: React.FC<{ x: number; y: number; s: number; dark?: number; seed?: string }> = ({ x, y, s, dark = 0 }) => {
  const id = uid();
  const wall = "M-400 -300 V-430 H-370 V-406 H-340 V-430 H-310 V-406 H-280 V-560 H-256 V-530 H-226 V-560 H-196 V-530 H-166 V-560 H-140 V-410 H-90 V-436 H-60 V-410 H-30 V-436 H0 V-410 H40 V-640 H66 V-606 H98 V-640 H130 V-606 H162 V-640 H190 V-420 H230 V-446 H260 V-420 H300 V-446 H330 V-420 H380 V-300 Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={id}>
          <path d={wall} />
        </clipPath>
      </defs>
      <Ink w={9}>
        <path d="M-620 0 L-520 -120 L-470 -250 L-400 -300 H380 L460 -230 L520 -110 L640 0 Z" fill="#6e7058" />
        <path d="M-430 -240 L-360 -90 M-250 -290 L-220 -120 L-270 -40 M20 -290 L60 -150 M250 -290 L230 -160 L290 -50 M410 -240 L380 -130" fill="none" strokeWidth={6} opacity={0.6} />
      </Ink>
      <g clipPath={`url(#${id})`}>
        <Stones x={-410} y={-290} w={800} rows={9} rh={40} seed="burg" />
        <path d="M150 -660 H190 V-300 H150 Z M-170 -560 H-140 V-300 H-170 Z M300 -460 H380 V-300 H300 Z" fill="#000" opacity={0.25} />
      </g>
      <Ink w={9}>
        <path d={wall} fill="none" />
        <path d="M-60 -300 V-350 Q-20 -396 20 -350 V-300 Z" fill="#17130f" />
        <path d="M104 -560 h22 v50 h-22 Z M-222 -490 h20 v44 h-20 Z" fill="#17130f" />
      </Ink>
      {dark > 0 && <path d="M-620 0 L-520 -120 L-470 -250 L-400 -300 V-430 H-280 V-560 H-140 V-410 H40 V-640 H190 V-420 H380 V-300 L460 -230 L520 -110 L640 0 Z" fill="#070912" opacity={dark} />}
    </g>
  );
};
/** Holzwiege mit Baby. Ursprung = Mitte oben am Rand */
export const Cradle: React.FC<{ x: number; y: number; s?: number; rot?: number; f?: number; sleep?: boolean; mouth?: Mouth }> = ({ x, y, s = 1, rot = 0, f = 0, sleep, mouth = "zu" }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot} 0 380)`}>
    <Ink w={10}>
      <path d="M-250 -190 Q-150 -300 0 -300 Q150 -300 250 -190 L236 60 H-236 Z" fill="#5a3820" />
      <path d="M-190 -150 Q0 -260 190 -150 L200 40 H-200 Z" fill="#e6dfcb" />
    </Ink>
    <Bust who="baby" x={0} y={-60} s={0.72} body={false} f={f} lid={sleep ? 1 : 0.1} mouth={mouth} still={sleep} />
    <Ink w={10}>
      <path d="M-226 66 Q-120 20 0 40 Q120 20 226 66 L200 300 H-200 Z" fill="#8a2c24" />
      <path d="M-222 110 Q0 70 222 110 M-214 150 Q0 112 214 150" fill="none" stroke="#e0d8c4" strokeWidth={12} />
      <path d="M-262 160 H262 L214 380 H-214 Z" fill="#7a5030" />
      <path d="M0 200 l34 40 l-34 40 l-34 -40 Z M-120 200 l34 40 l-34 40 l-34 -40 Z M120 200 l34 40 l-34 40 l-34 -40 Z" fill="#c8983a" />
      <path d="M-270 380 Q0 500 270 380" fill="none" strokeWidth={34} />
      <path d="M-270 380 Q0 500 270 380" fill="none" stroke="#5a3820" strokeWidth={18} />
    </Ink>
  </g>
);
/** Korb mit Brot, Käse und Tuch. Ursprung = Boden Mitte */
export const Basket: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <Ink w={10} t={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-190 -230 Q-180 -520 0 -520 Q180 -520 190 -230" fill="none" strokeWidth={44} />
    <path d="M-190 -230 Q-180 -520 0 -520 Q180 -520 190 -230" fill="none" stroke="#a8763c" strokeWidth={26} />
    <ellipse cx={-70} cy={-270} rx={130} ry={76} fill="#c8893e" />
    <path d="M-130 -310 l26 50 M-80 -330 l26 56 M-30 -322 l22 50" fill="none" stroke="#f0d8a0" strokeWidth={10} />
    <path d="M40 -240 L70 -350 L190 -290 L180 -230 Z" fill="#ece0b0" />
    <path d="M-220 -240 H220 L180 0 H-180 Z" fill="#a8763c" />
    {[0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5].map((i) => <path key={`${r}${i}`} d={`M${-186 + i * 66 + (r % 2) * 20} ${-206 + r * 64} q24 -22 48 0`} fill="none" stroke="#6a4420" strokeWidth={11} />))}
    <path d="M-226 -250 Q-120 -190 20 -240 L60 -110 L0 -150 L-60 -90 L-110 -140 L-170 -90 Z" fill="#e0d8c4" />
    <path d="M-206 -214 Q-120 -160 30 -206" fill="none" stroke="#a83426" strokeWidth={11} />
  </Ink>
);

/* ---------- Tunesien: Boussaadia, Altstadt, Wüste ---------- */
const RAG = ["#8a6a48", "#b89a70", "#6a3a28", "#4a3a30", "#9a4a2e", "#c8b48c", "#3a4a58"];
/** Fetzenkleid für Schultern abwärts, im Raster von Bust. fly 0..1: Streifen fliegen beim Drehen */
export const Rags: React.FC<{ f?: number; fly?: number; long?: number }> = ({ f = 0, fly = 0, long = 5 }) => (
  <Ink w={8}>
    <path d="M-60 210 Q-220 240 -250 380 L-270 1500 H270 L250 380 Q220 240 60 210 Q0 260 -60 210 Z" fill="#3a2c22" />
    {Array.from({ length: long }).map((_, k) => long - 1 - k).map((t) =>
      Array.from({ length: 9 }).map((_, i) => {
        const u = (i - 4) / 4, x = u * (170 + Math.min(t, 2) * 26 + fly * t * 46), y = 250 + t * 190 + Math.abs(u) * (t ? 0 : 70);
        const sw = Math.sin(f / 7 + i * 1.3 + t) * (10 + fly * 26) + u * fly * 190, L = 250 + random(`r${t}${i}`) * 90 - fly * 50, w = 34 + random(`q${t}${i}`) * 12;
        return <path key={`${t}${i}`} d={`M${x - w} ${y} H${x + w} L${x + w * 0.8 + sw} ${y + L * 0.8} L${x + 6 + sw} ${y + L} L${x - w * 0.5 + sw} ${y + L * 0.86} L${x - w * 0.9 + sw} ${y + L * 0.94} Z`} fill={RAG[Math.floor(random(`s${t}${i}`) * 7)]} />;
      })
    )}
  </Ink>
);
/** Ledermaske. Ursprung = Kopfmitte. eyes: Augen dahinter sichtbar */
export const Mask: React.FC<{ look?: number; lookY?: number; eyes?: boolean; f?: number }> = ({ look = 0, lookY = 0, eyes = true, f = 0 }) => {
  const shut = f % 96 > 91;
  return (
    <g>
      <Ink w={9}>
        <path d="M-146 -84 Q-162 90 -92 180 Q0 262 92 180 Q162 90 146 -84 Q0 -130 -146 -84 Z" fill="#c09a64" />
        <path d="M60 -106 Q150 -96 146 -84 Q162 90 92 180 Q60 212 24 224 Q104 90 60 -106 Z" fill="#8a6838" stroke="none" />
        <path d="M-112 -70 Q-60 -92 -20 -64 M112 -70 Q60 -92 20 -64" fill="none" strokeWidth={14} />
        {[-1, 1].map((d) => (
          <g key={d}>
            <ellipse cx={d * 60} cy={-18} rx={42} ry={33} fill="#0c0806" />
            {eyes && !shut && (
              <g strokeWidth={0}>
                <ellipse cx={d * 60} cy={-16} rx={27} ry={18} fill="#f2ecdc" />
                <circle cx={d * 60 + look * 11} cy={-16 + lookY * 7} r={12} fill="#2a170c" />
                <circle cx={d * 60 + look * 11 + 4} cy={-20 + lookY * 7} r={4} fill="#fff" />
              </g>
            )}
          </g>
        ))}
        <path d="M0 -40 L-26 62 Q0 82 26 62 Z" fill="#d4b07a" />
        <path d="M-66 122 Q0 100 66 122 Q40 158 0 158 Q-40 158 -66 122 Z" fill="#0c0806" />
        {[-44, -22, 0, 22, 44].map((x) => <path key={x} d={`M${x} 102 V162`} stroke="#e8dcb8" strokeWidth={7} />)}
        {[-1, 1].map((d) => [0, 1, 2, 3].map((i) => <path key={`${d}${i}`} d={`M${d * (128 - i * 9)} ${20 + i * 36} l${-d * 26} 8`} stroke="#5a3a1c" strokeWidth={6} />))}
      </Ink>
    </g>
  );
};
/** Hoher Spitzhut, im Raster von Bust */
export const Cone: React.FC = () => (
  <Ink w={9}>
    <path d="M-160 -70 Q-80 -260 -6 -560 Q20 -580 36 -552 Q90 -260 160 -70 Q0 -126 -160 -70 Z" fill="#9a4a2e" />
    <path d="M36 -552 Q90 -260 160 -70 Q120 -88 84 -94 Q70 -300 36 -552 Z" fill="#6a2c1c" stroke="none" />
    <path d="M-132 -136 Q0 -186 134 -136 M-98 -232 Q0 -276 102 -232 M-62 -338 Q8 -370 72 -338" fill="none" stroke="#d8c08a" strokeWidth={16} />
    <path d="M-120 -96 l20 -34 l20 34 l20 -40 l20 36 l20 -40 l20 40 l20 -36 l20 40 l20 -34 l20 34" fill="none" stroke="#3a4a58" strokeWidth={9} transform="translate(20 -4)" />
    <path d="M14 -560 q-40 -30 -60 20 M14 -560 q40 -40 64 10 M14 -560 q6 -50 -14 -70" fill="none" stroke="#c8b48c" strokeWidth={15} />
  </Ink>
);
/** Eisenklappern: zwei Paar Doppelscheiben. Ursprung = Griff */
export const Clapper: React.FC<{ x: number; y: number; rot?: number; s?: number; open?: number }> = ({ x, y, rot = 0, s = 1, open = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[1, 0].map((k) => (
      <Ink key={k} w={8} t={`rotate(${k ? open * 22 : -open * 10} 0 0)`}>
        <path d="M-20 -50 H20 V50 H-20 Z" fill="#5a6266" />
        <circle cy={-96} r={58} fill={k ? "#5a6266" : "#8a9498"} />
        <circle cy={96} r={58} fill={k ? "#5a6266" : "#8a9498"} />
        {!k && <><circle cy={-96} r={22} fill="#6a7276" /><circle cy={96} r={22} fill="#6a7276" /></>}
      </Ink>
    ))}
  </g>
);
/** Der Maskentänzer. Ursprung = Kopfmitte wie Bust, Arme mit Klappern */
export const Bouss: React.FC<{ x: number; y: number; s: number; f?: number; fly?: number; look?: number; lookY?: number; turn?: number; arms?: boolean; rot?: number; fill?: string }> = ({ x, y, s, f = 0, fly = 0, look = 0, lookY = 0, turn = 1, arms = true, rot = 0, fill }) => {
  const c = Math.abs(Math.sin(f / 3.2)), back = turn < 0;
  const body = (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot} 0 900)`}>
      <g transform={`scale(${Math.max(0.3, Math.abs(turn))} 1)`}>
        <Rags f={f} fly={fly} />
        {back ? <Ink w={9}><path d="M-140 -80 Q-150 90 -90 180 Q0 230 90 180 Q150 90 140 -80 Z" fill="#2a1c14" /></Ink> : <Mask look={look} lookY={lookY} f={f} />}
        <Cone />
      </g>
      {arms && [-1, 1].map((d) => (
        <g key={d}>
          <Arm d={`M${d * 190} 360 Q${d * 330} 420 ${d * (330 + 20 * c)} ${230 - 30 * c}`} c={d < 0 ? "#8a6a48" : "#6a3a28"} w={84} />
          <Hand x={d * (332 + 20 * c)} y={215 - 30 * c} rot={d * 8} s={1.15} mode="griff" c={DARK.skin} sh={DARK.sh} flip={d > 0} />
          <Clapper x={d * (336 + 20 * c)} y={140 - 30 * c} rot={d * 24} s={0.85} open={c} />
        </g>
      ))}
    </g>
  );
  return fill ? <g style={{ filter: "brightness(0)" }} opacity={0.92}>{body}</g> : body;
};
/** Blaue Nageltür im Bogen. Ursprung = unten Mitte, 400 breit, 760 hoch */
export const BlueDoor: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <Ink w={10} t={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-250 0 V-560 Q-250 -820 0 -830 Q250 -820 250 -560 V0 Z" fill="#d8b878" />
    <path d="M-200 0 V-560 Q-200 -770 0 -778 Q200 -770 200 -560 V0 Z" fill="#2c6a9a" />
    <path d="M0 -778 V0" />
    {[-1, 1].map((d) => (
      <g key={d} fill={K} stroke="none">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={d * 100 + 52 * Math.cos((i / 7) * 6.283)} cy={-500 + 52 * Math.sin((i / 7) * 6.283)} r={9} />)}
        {[0, 1, 2, 3, 4].map((i) => <circle key={"a" + i} cx={d * (36 + i * 34)} cy={-400} r={8} />)}
        {[0, 1, 2, 3, 4].map((i) => <circle key={"b" + i} cx={d * (36 + i * 34)} cy={-120} r={8} />)}
        {[0, 1, 2, 3].map((i) => <circle key={"c" + i} cx={d * 100} cy={-340 + i * 56} r={9} />)}
      </g>
    ))}
    <circle cx={34} cy={-300} r={24} fill="none" strokeWidth={12} />
  </Ink>
);
/** Gasse in der Altstadt, Fluchtpunkt bei (540, 800) */
export const Gasse: React.FC<{ night?: boolean; f?: number }> = ({ night }) => (
  <g>
    <rect x={-60} y={-60} width={1200} height={2040} fill={night ? "#141a34" : "#8fb8cc"} />
    {night && <circle cx={610} cy={200} r={62} fill="#e8ecdc" stroke={K} strokeWidth={8} />}
    <Ink w={9}>
      <path d="M370 420 H710 V1060 H370 Z" fill="#d0c4a8" />
      <path d="M450 1060 V780 Q450 660 540 656 Q630 660 630 780 V1060 Z" fill={night ? "#0c0e1a" : "#6a88a0"} />
      <path d="M-60 -60 H200 L390 400 V1050 L-60 1760 Z" fill="#e4dcc8" />
      <path d="M1140 -60 H880 L690 400 V1050 L1140 1760 Z" fill="#c4b898" />
      <path d="M-60 1760 L390 1050 H690 L1140 1760 V1980 H-60 Z" fill="#9a8a70" />
      <path d="M200 -60 L390 400 M880 -60 L690 400" fill="none" />
      <path d="M390 520 Q540 430 690 520 V600 Q540 510 390 600 Z" fill="#e4dcc8" />
      {/* links: Tür, rechts: Fenstergitter */}
      <path d="M40 1600 V860 Q50 660 150 690 Q250 730 250 900 V1270 Z" fill="#d8b878" />
      <path d="M74 1548 V880 Q84 716 150 738 Q222 766 222 910 V1314 Z" fill="#2c6a9a" />
      <path d="M150 738 V1428" />
      <path d="M800 560 L1010 470 V870 L800 850 Z" fill="#2c6a9a" />
      <path d="M842 546 V852 M890 524 V858 M944 500 V864 M800 640 L1010 580 M800 710 L1010 680 M800 780 L1010 780" fill="none" strokeWidth={7} />
      <path d="M170 1600 L470 1050 M540 1050 V1980 M910 1600 L610 1050 M240 1290 H840 M90 1540 H990" fill="none" strokeWidth={6} opacity={0.45} />
    </Ink>
    {night && <rect x={-60} y={-60} width={1200} height={2040} fill="#0a1030" opacity={0.52} />}
  </g>
);
/** Dünen */
export const Desert: React.FC<{ sky?: string; sky2?: string; a?: string; b?: string; c?: string }> = ({ sky = "#c8a070", sky2 = "#f0d8a0", a = "#c89858", b = "#d8a860", c = "#b88444" }) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky} />
          <stop offset="0.6" stopColor={sky2} />
        </linearGradient>
      </defs>
      <rect x={-60} y={-60} width={1200} height={2040} fill={`url(#${id})`} />
      <Ink w={8}>
        <path d="M-60 980 Q200 780 420 900 Q700 1040 1140 820 V1980 H-60 Z" fill={a} />
        <path d="M-60 1140 Q260 1240 560 1060 Q820 920 1140 1100 V1980 H-60 Z" fill={b} />
        <path d="M560 1060 Q700 1160 640 1300 Q560 1460 860 1560 L1140 1980 V1100 Q820 920 560 1060 Z" fill={c} stroke="none" />
        <path d="M560 1060 Q700 1160 640 1300 Q560 1460 860 1560" fill="none" />
        <path d="M-60 1560 Q300 1420 700 1600 T1140 1560 V1980 H-60 Z" fill={a} />
      </Ink>
    </g>
  );
};
/** Kamel als Schattenriss mit Last. Ursprung = Füße */
export const Camel: React.FC<{ x: number; y: number; s: number; f?: number; fill?: string }> = ({ x, y, s, f = 0, fill = "#1c1410" }) => {
  const w = Math.sin(f / 7) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} stroke={fill} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M-110 -170 L${-120 + w} 0 M-80 -170 L${-76 - w} 0 M90 -170 L${84 - w} 0 M118 -170 L${126 + w} 0`} strokeWidth={22} fill="none" />
      <path d="M-140 -190 Q-130 -270 -50 -270 Q-10 -350 40 -270 Q120 -270 140 -210 Q190 -230 200 -330 Q206 -370 250 -370 L292 -346 Q292 -326 254 -322 Q240 -180 130 -160 H-120 Z" strokeWidth={10} />
      <path d="M-60 -290 H70 L90 -190 H-80 Z" strokeWidth={10} />
    </g>
  );
};
