/* Profilbilder 1080x1080. Alles Wichtige liegt im Kreis (Radius 540). */
import React from "react";
import { Globe, Ink, K, Pin } from "./ink";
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

export const PfpA: React.FC = () => (
  <Frame bg="#140808" glow="#a81c10">
    <Stars f={10} n={40} h={1080} seed="pf" />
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
  </Frame>
);
export const PfpC: React.FC = () => (
  <Frame bg="#07091a" glow="#3a3f9a">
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
  </Frame>
);
