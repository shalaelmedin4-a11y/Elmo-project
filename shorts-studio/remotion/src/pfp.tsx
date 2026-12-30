/* Profilbilder 1080x1080. Alles Wichtige liegt im Kreis (Radius 540). */
import React from "react";
import { random } from "remotion";
import { Globe, HAND, Ink, K, Pin } from "./ink";
import { Glow, Stars } from "./kit";

const Frame: React.FC<{ bg: string; glow: string; children: React.ReactNode }> = ({ bg, glow, children }) => (
  <svg viewBox="0 0 1080 1080" style={{ width: "100%", height: "100%", background: bg }}>
    <defs>
      {[["blur4", 4], ["blur12", 12], ["blur20", 20], ["blur60", 60]].map(([n, d]) => (
        <filter key={n} id={n as string} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation={d} />
        </filter>
      ))}
      <radialGradient id="pv" r="0.6">
        <stop offset="0.6" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.75" />
      </radialGradient>
    </defs>
    <Glow x={540} y={540} r={560} color={glow} o={0.8} big />
    {children}
    <rect width={1080} height={1080} fill="url(#pv)" />
  </svg>
);

/** Auge der Weltkugel */
const Eye: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 545)`}>
    <ellipse rx={138} ry={122} fill="#000" opacity={0.45} />
    <Ink w={16}>
      <ellipse rx={112} ry={94} fill="#f4eedc" />
      <circle cy={8} r={46} fill="#b8261a" />
      <circle cy={8} r={22} fill={K} stroke="none" />
      <circle cx={16} cy={-10} r={11} fill="#fff" stroke="none" />
      <path d="M-112 -2 Q-70 -104 0 -96 Q70 -104 112 -2 Q60 -46 0 -44 Q-60 -46 -112 -2 Z" fill="#5d5f38" />
      <path d="M-70 122 Q0 150 70 122" fill="none" strokeWidth={9} />
    </Ink>
    <path d="M-92 26 l30 -8 l14 12 M94 22 l-32 -4 l-12 14" stroke="#b8261a" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

const GlobeFace: React.FC = () => (
  <g>
    <Globe x={540} y={590} r={400} lon={18} lat={14} />
    <Eye x={390} />
    <Eye x={690} />
    <Ink w={16}>
      <path d="M330 790 Q540 900 750 790 Q730 880 540 902 Q350 880 330 790 Z" fill="#2a0c0a" />
      {[400, 470, 540, 610, 680].map((x) => (
        <path key={x} d={`M${x} ${800 + (150 - Math.abs(x - 540)) * 0.2} v${44 + (150 - Math.abs(x - 540)) * 0.12}`} strokeWidth={9} stroke="#f4eedc" />
      ))}
    </Ink>
    <Pin x={540} y={330} rot={9} s={0.86} />
  </g>
);
const HoodFace: React.FC = () => (
  <g>
    <Ink w={16}>
      <path d="M540 120 C250 120 190 400 200 640 Q140 760 90 1100 H990 Q940 760 880 640 C890 400 830 120 540 120 Z" fill="#a83426" />
      <path d="M690 160 C850 230 885 440 880 640 Q940 760 990 1100 H760 Q800 760 770 560 Z" fill="#6e1f16" stroke="none" />
      <path d="M540 230 C350 230 310 410 320 580 Q340 800 540 830 Q740 800 760 580 C770 410 730 230 540 230 Z" fill="#050308" />
    </Ink>
    {[435, 645].map((x) => (
      <g key={x}>
        <circle cx={x} cy={520} r={84} fill="#ffdc80" opacity={0.55} filter="url(#blur20)" />
        <ellipse cx={x} cy={520} rx={58} ry={50} fill="#fff6d8" />
        <circle cx={x} cy={526} r={17} fill="#050308" />
      </g>
    ))}
    <path d="M400 660 Q540 770 680 660" stroke="#fff6d8" strokeWidth={14} fill="none" strokeLinecap="round" />
    {[450, 510, 570, 630].map((x) => (
      <path key={x} d={`M${x} ${668 + (140 - Math.abs(x - 540)) * 0.2} v44`} stroke="#fff6d8" strokeWidth={9} strokeLinecap="round" />
    ))}
  </g>
);

export const PfpA: React.FC = () => (
  <Frame bg="#140808" glow="#a81c10">
    <Stars f={10} n={40} h={1080} seed="pf" />
    <GlobeFace />
  </Frame>
);
export const PfpC: React.FC = () => (
  <Frame bg="#07091a" glow="#3a3f9a">
    <HoodFace />
  </Frame>
);

/* Banner 2560x1440. Sicher sichtbar auf jedem Gerät: Mitte 1546x423 (x 507-2053, y 508-932). Computer: ganze Breite, y 508-932. */
const Tree: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#07050c" strokeLinecap="round" fill="none">
    <path d="M0 40 Q14 -160 -6 -330 M2 -120 Q90 -190 120 -320 M-2 -190 Q-90 -230 -130 -350 M80 -205 Q150 -220 190 -280 M-70 -252 Q-140 -250 -180 -290 M-6 -330 Q20 -400 60 -440 M-6 -320 Q-40 -390 -50 -450" strokeWidth={22} />
    <path d="M-20 60 L-13 -150 H13 L20 60 Q50 84 74 86 H-74 Q-50 84 -20 60 Z" fill="#07050c" strokeWidth={8} />
  </g>
);
export const Banner: React.FC<{ line1: string; line2: string; sub: string }> = ({ line1, line2, sub }) => (
  <svg viewBox="0 0 2560 1440" style={{ width: "100%", height: "100%", background: "#0b0a18" }}>
    <defs>
      {[["blur4", 4], ["blur12", 12], ["blur20", 20], ["blur60", 60]].map(([n, d]) => (
        <filter key={n} id={n as string} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation={d} />
        </filter>
      ))}
      <linearGradient id="bs" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b0a1c" />
        <stop offset="0.6" stopColor="#4a1420" />
        <stop offset="1" stopColor="#8a2a1c" />
      </linearGradient>
    </defs>
    <rect width={2560} height={1440} fill="url(#bs)" />
    <g transform="scale(1.34)">
      <Stars f={10} n={70} h={460} seed="bn" />
    </g>
    <circle cx={1280} cy={330} r={150} fill="#f0d8a0" opacity={0.9} />
    <Glow x={1280} y={330} r={320} color="#f0b060" o={0.35} big />
    <path d="M0 900 Q260 640 520 800 Q760 600 1040 780 Q1300 640 1560 790 Q1840 590 2080 790 Q2330 640 2560 840 V1440 H0 Z" fill="#2c0f1a" />
    <path d="M0 1010 Q400 880 820 970 Q1280 900 1740 970 Q2160 880 2560 1000 V1440 H0 Z" fill="#160a12" />
    {[[90, 960, 1.05], [330, 1000, 0.8], [2230, 1000, 0.85], [2470, 960, 1.05], [900, 1240, 0.7], [1700, 1240, 0.7]].map(([x, y, s]) => (
      <Tree key={x} x={x} y={y} s={s} />
    ))}
    {[[60, 800], [215, 880], [400, 850], [2160, 850], [2350, 875], [2505, 800], [240, 1120], [620, 1190], [1010, 1160], [1530, 1180], [1950, 1150], [2320, 1130]].map(([x, y], i) => {
      const s = 0.7 + random("be" + i) * 0.5;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          {[-24, 24].map((d) => (
            <g key={d}>
              <circle cx={d} r={24} fill="#ffdc80" opacity={0.5} filter="url(#blur12)" />
              <ellipse cx={d} rx={14} ry={11} fill="#fff4d0" />
              <circle cx={d} r={4.5} fill={K} />
            </g>
          ))}
        </g>
      );
    })}
    <rect y={500} width={2560} height={440} fill="#0a0610" opacity={0.3} filter="url(#blur60)" />
    <Glow x={715} y={735} r={260} color="#d8301c" o={0.6} big />
    <g transform="translate(499 502) scale(0.4)">
      <GlobeFace />
    </g>
    <Glow x={1850} y={720} r={260} color="#4a50c8" o={0.6} big />
    <defs>
      <clipPath id="bh">
        <rect x={0} y={0} width={1080} height={1080} />
      </clipPath>
      <linearGradient id="bf" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.72" stopColor="#fff" />
        <stop offset="1" stopColor="#000" />
      </linearGradient>
      <mask id="bm">
        <rect width={1080} height={1080} fill="url(#bf)" />
      </mask>
    </defs>
    <g transform="translate(1628 488) scale(0.42)" mask="url(#bm)">
      <g clipPath="url(#bh)">
        <HoodFace />
      </g>
    </g>
    <g textAnchor="middle" fontFamily={HAND} stroke={K} strokeWidth={18} paintOrder="stroke" strokeLinejoin="round">
      <text x={1288} y={682} fontSize={132} fill="#f2ede0">{line1}</text>
      <text x={1288} y={804} fontSize={118} fill="#f09a2c">{line2}</text>
      <text x={1288} y={884} fontSize={54} fill="#d8cfc0" strokeWidth={12}>{sub}</text>
    </g>
  </svg>
);
