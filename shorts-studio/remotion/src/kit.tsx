import React, { createContext, useContext, useId } from "react";
import { interpolate, random, useVideoConfig } from "remotion";

/** Bildausschnitt (x-Mitte im 1920er Raster) für Hochformat, pro Szene gesetzt. */
export const FocusX = createContext(960);
/** true = Szene im Querformat zeichnen, auch wenn das Video hochkant ist (für das "alles sichtbar"-Layout). */
export const ForceLandscape = createContext(false);

/* =========================================================================
   Palette & Helfer
   ========================================================================= */
export const C = {
  night: "#07021a",
  deep: "#12062b",
  purple: "#2a0f5c",
  violet: "#5b2bc4",
  lilac: "#9b6bff",
  magenta: "#e0399a",
  pink: "#ff6fb5",
  teal: "#2ee6c9",
  blue: "#3d7bff",
  sky: "#7fd6ff",
  orange: "#ff8a3d",
  yellow: "#ffd75e",
  cream: "#fff4d6",
  ink: "#1a0a3a",
  white: "#f6f1ff",
};
export const SKIN = {
  light: ["#ffc9a8", "#f0a07f"],
  tan: ["#e8a272", "#c97f52"],
  brown: ["#b06a45", "#8e5134"],
  dark: ["#7a4529", "#5e321c"],
};
export type Skin = keyof typeof SKIN;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lerp = (f: number, a: number[], b: number[]) => interpolate(f, a, b, clamp);
export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const uid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

export type SceneProps = { f: number; dur: number };

/* =========================================================================
   Bühne: SVG 1920x1080, füllt jedes Format, langsame Kamerafahrt
   ========================================================================= */
export const Stage: React.FC<{
  f: number;
  dur: number;
  zoom?: number;
  pan?: number;
  children: React.ReactNode;
  bg?: string;
  /** Szene ist direkt im Hochformat gezeichnet (Raster 1080x1920) */
  portrait?: boolean;
}> = ({ f, dur, zoom = 0.06, pan = 0, children, bg = C.night, portrait }) => {
  const t = ease(Math.min(f / dur, 1));
  const s = 1 + zoom * t;
  const { width, height } = useVideoConfig();
  const fx = useContext(FocusX);
  const forceLand = useContext(ForceLandscape);
  let vb = portrait ? "0 0 1080 1920" : "0 0 1920 1080";
  const cx = portrait ? 540 : 960;
  const cy = portrait ? 960 : 540;
  if (!portrait && !forceLand && width < height) {
    const vw = (1080 * width) / height;
    const x0 = Math.min(Math.max(fx - vw / 2, 0), 1920 - vw);
    vb = `${x0} 0 ${vw} 1080`;
  }
  return (
    <svg viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%", background: bg }}>
      <defs>
        <filter id="blur4" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id="blur12" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <filter id="blur20" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="20" />
        </filter>
        <filter id="blur60" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="60" />
        </filter>
      </defs>
      <g transform={`translate(${cx + pan * t} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>
    </svg>
  );
};

/* Körnung + Vignette über allem (wie gerenderte Animation) */
export const Post: React.FC<{ f: number }> = ({ f }) => (
  <svg viewBox="0 0 1920 1080" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
    <defs>
      <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
        <stop offset="0.55" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#0a0220" stopOpacity="0.55" />
      </radialGradient>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 7} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </defs>
    <rect width="1920" height="1080" fill="url(#vig)" />
    <rect width="1920" height="1080" filter="url(#grain)" opacity="0.06" style={{ mixBlendMode: "overlay" }} />
  </svg>
);

/* =========================================================================
   Licht & Atmosphäre
   ========================================================================= */
export const Glow: React.FC<{ x: number; y: number; r: number; color: string; o?: number; big?: boolean }> = ({ x, y, r, color, o = 0.7, big }) => (
  <circle cx={x} cy={y} r={r} fill={color} opacity={o} filter={big ? "url(#blur60)" : "url(#blur20)"} />
);

export const Shadow: React.FC<{ x: number; y: number; w: number; o?: number }> = ({ x, y, w, o = 0.35 }) => (
  <ellipse cx={x} cy={y} rx={w} ry={w * 0.14} fill="#0a0220" opacity={o} />
);

export const Stars: React.FC<{ f: number; n?: number; seed?: string; h?: number; color?: string }> = ({ f, n = 70, seed = "s", h = 1080, color = C.cream }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x = random(seed + "x" + i) * 1920;
      const y = random(seed + "y" + i) * h;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / 18 + i));
      const r = 1 + random(seed + "r" + i) * 3;
      return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={tw * 0.8} />;
    })}
  </g>
);

export const Bokeh: React.FC<{ f: number; n?: number; colors?: string[]; seed?: string; y0?: number; y1?: number; o?: number }> = ({
  f,
  n = 30,
  colors = [C.yellow, C.pink, C.lilac, C.cream],
  seed = "bk",
  y0 = 0,
  y1 = 1080,
  o = 0.5,
}) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x = random(seed + i) * 1920 + Math.sin(f / 40 + i) * 12;
      const y = y0 + random(seed + "y" + i) * (y1 - y0);
      const r = 12 + random(seed + "r" + i) * 34;
      return <circle key={i} cx={x} cy={y} r={r} fill={colors[i % colors.length]} opacity={o * (0.4 + 0.6 * random(seed + "o" + i))} filter="url(#blur4)" />;
    })}
  </g>
);

export const Particles: React.FC<{ f: number; n?: number; color?: string; seed?: string }> = ({ f, n = 40, color = C.teal, seed = "p" }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x = random(seed + i) * 1920 + Math.sin(f / 30 + i) * 20;
      let y = (random(seed + "y" + i) * 1200 - f * (0.6 + random(seed + "v" + i))) % 1200;
      if (y < 0) y += 1200;
      return <circle key={i} cx={x} cy={y} r={2 + random(seed + "r" + i) * 4} fill={color} opacity={0.55} />;
    })}
  </g>
);

export const LightRays: React.FC<{ x: number; y: number; w: number; len: number; angle: number; color?: string; o?: number }> = ({
  x,
  y,
  w,
  len,
  angle,
  color = C.cream,
  o = 0.18,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`} opacity={o}>
    <defs>
      <linearGradient id={`ray${x}${y}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity="1" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d={`M${-w / 2} 0 L${w / 2} 0 L${w} ${len} L${-w} ${len} Z`} fill={`url(#ray${x}${y})`} />
  </g>
);

export const Rain: React.FC<{ f: number; n?: number; color?: string }> = ({ f, n = 110, color = C.lilac }) => (
  <g stroke={color} strokeWidth={3} opacity={0.5} strokeLinecap="round">
    {Array.from({ length: n }).map((_, i) => {
      const x = random("rx" + i) * 2100 - 100;
      const y = ((random("ry" + i) * 1200 + f * (28 + random("rv" + i) * 10)) % 1250) - 120;
      return <line key={i} x1={x} y1={y} x2={x - 12} y2={y + 50} />;
    })}
  </g>
);

/* =========================================================================
   Requisiten
   ========================================================================= */
export const Plant: React.FC<{ x: number; y: number; s?: number; f?: number; pot?: string; leaf?: string; leaf2?: string }> = ({
  x,
  y,
  s = 1,
  f = 0,
  pot = C.magenta,
  leaf = "#3fcf6e",
  leaf2 = "#2a9e55",
}) => {
  const sway = Math.sin(f / 25) * 3;
  const leaves = [
    [-70, -230, -35],
    [60, -250, 30],
    [-20, -300, -8],
    [-95, -150, -60],
    [90, -170, 55],
    [20, -200, 12],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={0} y={0} w={80} />
      <g transform={`rotate(${sway} 0 -110)`}>
        {leaves.map(([lx, ly, r], i) => (
          <g key={i}>
            <path d={`M0 -100 Q${lx * 0.4} ${(ly - 100) / 2} ${lx} ${ly}`} stroke={leaf2} strokeWidth={8} fill="none" />
            <ellipse cx={lx} cy={ly} rx={26} ry={52} fill={i % 2 ? leaf : leaf2} transform={`rotate(${r} ${lx} ${ly})`} />
            <path d={`M${lx} ${ly + 40} L${lx} ${ly - 40}`} stroke={leaf2} strokeWidth={3} transform={`rotate(${r} ${lx} ${ly})`} opacity={0.6} />
          </g>
        ))}
      </g>
      <path d="M-70 -120 L70 -120 L55 0 L-55 0 Z" fill={pot} />
      <path d="M20 -120 L70 -120 L55 0 L15 0 Z" fill="#000" opacity={0.15} />
      <rect x={-80} y={-132} width={160} height={24} rx={8} fill={pot} />
    </g>
  );
};

export const Mug: React.FC<{ x: number; y: number; s?: number; f?: number; color?: string; steam?: boolean }> = ({ x, y, s = 1, f = 0, color = C.white, steam = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {steam &&
      [0, 1].map((i) => (
        <path
          key={i}
          d={`M${-12 + i * 22} -90 q-14 -25 0 -50 q14 -25 0 -50`}
          stroke={C.white}
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
          opacity={0.35 + 0.25 * Math.sin(f / 8 + i * 2)}
          transform={`translate(0 ${-((f * 0.8 + i * 20) % 30)})`}
        />
      ))}
    <path d="M38 -60 q36 0 36 28 q0 28 -36 28" stroke={color} strokeWidth={12} fill="none" />
    <rect x={-42} y={-82} width={84} height={82} rx={12} fill={color} />
    <rect x={14} y={-82} width={28} height={82} rx={8} fill="#000" opacity={0.08} />
    <rect x={-20} y={-56} width={34} height={30} rx={6} fill={C.magenta} />
  </g>
);

export const Books: React.FC<{ x: number; y: number; n?: number; seed?: string; s?: number }> = ({ x, y, n = 8, seed = "bo", s = 1 }) => {
  const cols = [C.magenta, C.teal, C.yellow, C.orange, C.violet, C.blue, C.pink];
  let cx = 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: n }).map((_, i) => {
        const w = 26 + random(seed + i) * 22;
        const h = 110 + random(seed + "h" + i) * 60;
        const lean = i === n - 1 ? 12 : 0;
        const el = (
          <g key={i} transform={`translate(${cx} 0) rotate(${lean} ${w} 0)`}>
            <rect x={0} y={-h} width={w} height={h} rx={4} fill={cols[i % cols.length]} />
            <rect x={4} y={-h + 18} width={w - 8} height={8} fill="#fff" opacity={0.4} />
            <rect x={w * 0.6} y={-h} width={w * 0.4} height={h} fill="#000" opacity={0.12} />
          </g>
        );
        cx += w + 3;
        return el;
      })}
    </g>
  );
};

export const Shelf: React.FC<{ x: number; y: number; w: number; color?: string; seed?: string }> = ({ x, y, w, color = "#6a3ac8", seed = "sh" }) => (
  <g>
    <Books x={x + 20} y={y} n={Math.floor(w / 46)} seed={seed} s={0.8} />
    <rect x={x} y={y} width={w} height={22} rx={6} fill={color} />
    <rect x={x} y={y + 16} width={w} height={6} fill="#000" opacity={0.2} />
  </g>
);

export const Poster: React.FC<{ x: number; y: number; w: number; h: number; color: string; rot?: number; children?: React.ReactNode }> = ({ x, y, w, h, color, rot = 0, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={6} y={8} width={w} height={h} rx={6} fill="#000" opacity={0.2} />
    <rect width={w} height={h} rx={6} fill={color} />
    {children}
    <circle cx={w / 2} cy={10} r={6} fill="#ddd" />
  </g>
);

export const Skyline: React.FC<{ y: number; color: string; win?: string; seed?: string; h?: number; f?: number; litChance?: number; scroll?: number }> = ({
  y,
  color,
  win = C.yellow,
  seed = "sk",
  h = 380,
  f = 0,
  litChance = 0.35,
  scroll = 0,
}) => {
  const items: React.ReactNode[] = [];
  let x = -200 - ((f * scroll) % 400);
  let i = 0;
  while (x < 2200) {
    const w = 110 + random(seed + "w" + (i % 23)) * 140;
    const bh = h * (0.45 + random(seed + "h" + (i % 23)) * 0.55);
    const wins: React.ReactNode[] = [];
    for (let wy = y - bh + 24; wy < y - 20; wy += 40)
      for (let wx = x + 16; wx < x + w - 24; wx += 34)
        if (random(seed + wx.toFixed(0) + wy.toFixed(0) + (i % 23)) < litChance) wins.push(<rect key={wx + "-" + wy} x={wx} y={wy} width={16} height={22} rx={2} fill={win} opacity={0.85} />);
    items.push(
      <g key={i}>
        <rect x={x} y={y - bh} width={w} height={bh + 400} fill={color} />
        {random(seed + "ant" + (i % 23)) > 0.7 && <rect x={x + w / 2} y={y - bh - 50} width={6} height={50} fill={color} />}
        {wins}
      </g>,
    );
    x += w + 6;
    i++;
  }
  return <g>{items}</g>;
};

export const Window: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  sky: [string, string];
  frame?: string;
  children?: React.ReactNode;
  blinds?: number;
}> = ({ x, y, w, h, sky, frame = "#4b2596", children, blinds = 0 }) => {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={"sky" + id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
        <clipPath id={"win" + id}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#sky${id})`} />
      <g clipPath={`url(#win${id})`}>{children}</g>
      {blinds > 0 && (
        <g clipPath={`url(#win${id})`}>
          {Array.from({ length: 14 }).map((_, i) => (
            <rect key={i} x={x} y={y + i * 26} width={w} height={14} fill="#7a5ae0" opacity={i * 26 < h * blinds ? 1 : 0} />
          ))}
        </g>
      )}
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={frame} strokeWidth={22} />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={frame} strokeWidth={14} />
      <rect x={x - 30} y={y + h + 6} width={w + 60} height={22} rx={6} fill={frame} />
    </g>
  );
};

/* =========================================================================
   Figuren
   ========================================================================= */
export type Expr = "neutral" | "happy" | "tired" | "sad" | "worried" | "determined" | "shocked" | "sleep" | "talk";
export type HairStyle = "short" | "curly" | "long" | "bun" | "hood" | "bald" | "spiky" | "afro";

export const Head: React.FC<{
  skin?: Skin;
  hair?: string;
  hairStyle?: HairStyle;
  expr?: Expr;
  look?: number;
  lookY?: number;
  f?: number;
  glasses?: boolean;
  hood?: string;
  iris?: string;
  light?: number; // -1 links ... 1 rechts: woher das Licht kommt
  mouthOpen?: number;
  beard?: string;
  beardFull?: boolean;
}> = ({ skin = "tan", hair = C.ink, hairStyle = "short", expr = "neutral", look = 0, lookY = 0, f = 0, glasses, hood = "#8a8fb8", iris = "#3b2414", light = -1, mouthOpen, beard, beardFull }) => {
  const [sk, skd] = SKIN[skin];
  const id = uid();
  const blink = (expr === "neutral" || expr === "worried" || expr === "talk") && f % 110 > 105;
  const closed = expr === "sleep" || expr === "happy" || blink;
  const lid = expr === "tired" ? 0.55 : expr === "determined" ? 0.35 : expr === "sad" ? 0.25 : 0;
  const eyeR = expr === "shocked" ? 1.2 : 1;
  const px = look * 7;
  const py = lookY * 6;

  const brow = (side: number) => {
    const x = side * 27;
    let d: string;
    switch (expr) {
      case "determined":
        d = `M${x - side * 22} -28 L${x + side * 18} -46`;
        break;
      case "worried":
      case "sad":
        d = `M${x - side * 20} -46 L${x + side * 20} -34`;
        break;
      case "tired":
        d = `M${x - side * 20} -36 Q${x} -40 ${x + side * 20} -32`;
        break;
      case "shocked":
        d = `M${x - side * 18} -52 Q${x} -60 ${x + side * 18} -52`;
        break;
      default:
        d = `M${x - side * 18} -40 Q${x} -46 ${x + side * 18} -40`;
    }
    return <path d={d} stroke={hairStyle === "bald" ? "#8a7a70" : hair} strokeWidth={8} strokeLinecap="round" fill="none" />;
  };

  const eye = (side: number) => {
    const x = side * 27;
    if (closed) {
      return expr === "happy" ? (
        <path d={`M${x - 14} -8 Q${x} -22 ${x + 14} -8`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : (
        <path d={`M${x - 14} -8 Q${x} 2 ${x + 14} -8`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
      );
    }
    return (
      <g>
        <defs>
          <clipPath id={`eye${id}${side}`}>
            <ellipse cx={x} cy={-10} rx={16 * eyeR} ry={19 * eyeR} />
          </clipPath>
        </defs>
        <ellipse cx={x} cy={-10} rx={16 * eyeR} ry={19 * eyeR} fill="#fff" />
        <g clipPath={`url(#eye${id}${side})`}>
          <circle cx={x + px} cy={-8 + py} r={expr === "shocked" ? 7 : 11} fill={iris} />
          <circle cx={x + px} cy={-8 + py} r={expr === "shocked" ? 4 : 6} fill={C.ink} />
          <circle cx={x + px + 4} cy={-13 + py} r={3.5} fill="#fff" />
          {lid > 0 && <rect x={x - 20} y={-32} width={40} height={38 * lid} fill={sk} />}
          {lid > 0 && <line x1={x - 20} y1={-32 + 38 * lid} x2={x + 20} y2={-32 + 38 * lid} stroke={skd} strokeWidth={4} />}
        </g>
      </g>
    );
  };

  const mo = mouthOpen ?? (expr === "talk" ? Math.abs(Math.sin(f / 2.5)) : 0);
  let mouth: React.ReactNode;
  switch (expr) {
    case "happy":
      mouth = <path d="M-20 28 Q0 52 20 28 Z" fill="#7a1f3d" stroke="#7a1f3d" strokeWidth={4} strokeLinejoin="round" />;
      break;
    case "sad":
    case "worried":
      mouth = <path d="M-14 38 Q0 28 14 38" stroke="#7a1f3d" strokeWidth={5} fill="none" strokeLinecap="round" />;
      break;
    case "shocked":
      mouth = <ellipse cx={0} cy={36} rx={11} ry={15} fill="#7a1f3d" />;
      break;
    case "determined":
      mouth = <path d="M-14 34 L14 32" stroke="#7a1f3d" strokeWidth={5} strokeLinecap="round" />;
      break;
    case "tired":
      mouth = <path d="M-12 35 Q0 33 12 35" stroke="#7a1f3d" strokeWidth={5} fill="none" strokeLinecap="round" />;
      break;
    case "sleep":
      mouth = <ellipse cx={0} cy={36} rx={6} ry={5} fill="#7a1f3d" />;
      break;
    default:
      mouth =
        mo > 0.15 ? (
          <ellipse cx={0} cy={34} rx={12} ry={4 + 10 * mo} fill="#7a1f3d" />
        ) : (
          <path d="M-14 32 Q0 40 14 32" stroke="#7a1f3d" strokeWidth={5} fill="none" strokeLinecap="round" />
        );
  }

  const hairBack =
    hairStyle === "long" ? (
      <path d="M-80 -30 Q-96 60 -86 150 Q-40 170 0 160 Q40 170 86 150 Q96 60 80 -30 Z" fill={hair} />
    ) : hairStyle === "hood" ? (
      <path d="M-104 30 Q-110 -110 0 -112 Q110 -110 104 30 Q100 110 60 130 L-60 130 Q-100 110 -104 30 Z" fill={hood} />
    ) : hairStyle === "afro" ? (
      <g fill={hair}>
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <circle key={i} cx={Math.cos(a) * 78} cy={-20 + Math.sin(a) * 74} r={40} />;
        })}
      </g>
    ) : null;

  const hairFront = (() => {
    switch (hairStyle) {
      case "short":
        return (
          <g>
            <path d="M-76 -6 Q-84 -98 0 -100 Q84 -98 76 -6 Q74 -50 46 -62 Q20 -44 -12 -60 Q-52 -52 -76 -6 Z" fill={hair} />
            <path d="M-40 -84 Q0 -96 36 -86" stroke="#fff" strokeOpacity={0.18} strokeWidth={8} fill="none" strokeLinecap="round" />
          </g>
        );
      case "spiky":
        return <path d="M-76 -10 L-80 -70 L-50 -80 L-40 -112 L-10 -90 L10 -118 L30 -90 L60 -106 L62 -74 L84 -60 L76 -10 Q60 -56 0 -58 Q-56 -56 -76 -10 Z" fill={hair} />;
      case "curly":
        return (
          <g fill={hair}>
            {[-62, -36, -10, 16, 42, 64].map((x, i) => (
              <circle key={i} cx={x} cy={-66 + Math.abs(x) / 3.5 - (i % 2) * 8} r={28} />
            ))}
            <circle cx={-74} cy={-28} r={20} />
            <circle cx={74} cy={-28} r={20} />
          </g>
        );
      case "afro":
        return <path d="M-76 -20 Q-70 -80 0 -82 Q70 -80 76 -20 Q40 -52 0 -50 Q-40 -52 -76 -20 Z" fill={hair} />;
      case "long":
        return <path d="M-80 10 Q-88 -100 0 -100 Q88 -100 80 10 Q70 -40 30 -56 Q-10 -30 -50 -50 Q-72 -30 -80 10 Z" fill={hair} />;
      case "bun":
        return (
          <g fill={hair}>
            <circle cx={0} cy={-104} r={34} />
            <path d="M-78 -4 Q-84 -96 0 -98 Q84 -96 78 -4 Q60 -60 0 -62 Q-60 -60 -78 -4 Z" />
          </g>
        );
      case "hood":
        return <path d="M-96 40 Q-100 -96 0 -98 Q100 -96 96 40 Q86 -60 0 -66 Q-86 -60 -96 40 Z" fill={hood} />;
      case "bald":
        return (
          <g fill={hair}>
            <path d="M-78 10 Q-82 -30 -66 -46 L-60 0 Z" />
            <path d="M78 10 Q82 -30 66 -46 L60 0 Z" />
          </g>
        );
    }
  })();

  return (
    <g>
      {hairBack}
      {/* Ohren */}
      <circle cx={-74} cy={2} r={16} fill={sk} />
      <circle cx={74} cy={2} r={16} fill={sk} />
      <circle cx={-74} cy={2} r={8} fill={skd} />
      <circle cx={74} cy={2} r={8} fill={skd} />
      {/* Kopf */}
      <defs>
        <clipPath id={`head${id}`}>
          <ellipse cx={0} cy={0} rx={74} ry={84} />
        </clipPath>
      </defs>
      <ellipse cx={0} cy={0} rx={74} ry={84} fill={sk} />
      <g clipPath={`url(#head${id})`}>
        <circle cx={-light * 70} cy={10} r={80} fill={skd} opacity={0.35} transform={`translate(${-light * 50} 0)`} />
      </g>
      {beard && (
        <path
          d={beardFull ? "M-74 14 Q-64 40 -36 28 Q-18 16 0 22 Q18 16 36 28 Q64 40 74 14 Q76 78 36 108 Q0 126 -36 108 Q-76 78 -74 14 Z" : "M-73 14 Q-62 44 -34 30 Q-16 20 0 24 Q16 20 34 30 Q62 44 73 14 Q70 62 34 80 Q0 90 -34 80 Q-70 62 -73 14 Z"}
          fill={beard}
          opacity={beardFull ? 1 : 0.75}
        />
      )}
      {/* Wangen */}
      <ellipse cx={-44} cy={22} rx={14} ry={9} fill="#ff5f8f" opacity={0.3} />
      <ellipse cx={44} cy={22} rx={14} ry={9} fill="#ff5f8f" opacity={0.3} />
      {expr === "tired" && (
        <g stroke={skd} strokeWidth={4} fill="none" strokeLinecap="round">
          <path d="M-40 12 q13 8 26 0" />
          <path d="M14 12 q13 8 26 0" />
        </g>
      )}
      {eye(-1)}
      {eye(1)}
      {brow(-1)}
      {brow(1)}
      {/* Nase */}
      <path d={`M${2 + look * 4} -2 Q${-14 + look * 4} 18 ${look * 4} 20 Q${12 + look * 4} 20 ${8 + look * 4} 8`} fill={skd} />
      {mouth}
      {glasses && (
        <g stroke={beard ? "#6d7480" : "#8a2be2"} strokeWidth={6} fill="#fff" fillOpacity={0.08}>
          <circle cx={-27} cy={-10} r={24} />
          <circle cx={27} cy={-10} r={24} />
          <line x1={-3} y1={-12} x2={3} y2={-12} />
        </g>
      )}
      {hairFront}
    </g>
  );
};

export type Pose = "stand" | "run" | "armsUp" | "crossed" | "sit" | "slouchPhone" | "reach" | "hug" | "shake" | "hold" | "point" | "hips" | "walk";

type Seg = { s: number; e: number }; // Schulter-/Ellbogenwinkel (Grad, 0 = nach unten, positiv = nach vorne/außen)

/** Ganze Figur, Ursprung = Boden zwischen den Füßen. Höhe ≈ 640 bei s=1. */
export const Character: React.FC<{
  x: number;
  y: number;
  s?: number;
  f?: number;
  skin?: Skin;
  hair?: string;
  hairStyle?: HairStyle;
  shirt?: string;
  shirt2?: string;
  pants?: string;
  shoes?: string;
  expr?: Expr;
  look?: number;
  lookY?: number;
  pose?: Pose;
  phase?: number;
  glasses?: boolean;
  rot?: number;
  flip?: boolean;
  back?: boolean;
  silhouette?: string;
  longSleeve?: boolean;
  hood?: string;
  headTilt?: number;
  shadow?: boolean;
  /** Farbe eines Querstreifens auf der Brust */
  stripe?: string;
  beard?: string;
  beardFull?: boolean;
  armL?: Seg;
  armR?: Seg;
  children?: React.ReactNode; // in der rechten Hand
}> = ({
  x,
  y,
  s = 1,
  f = 0,
  skin = "tan",
  hair = C.ink,
  hairStyle = "short",
  shirt = C.magenta,
  shirt2,
  pants = "#2b1650",
  shoes = "#f6f1ff",
  expr = "neutral",
  look = 0,
  lookY = 0,
  pose = "stand",
  phase = 0,
  glasses,
  rot = 0,
  flip,
  back,
  silhouette,
  longSleeve = true,
  hood,
  headTilt = 0,
  shadow = true,
  stripe,
  beard,
  beardFull,
  armL,
  armR,
  children,
}) => {
  const [sk, skd] = SKIN[skin];
  const SK = silhouette ?? sk;
  const SH = silhouette ?? shirt;
  const SH2 = silhouette ?? shirt2 ?? shirt;
  const PA = silhouette ?? pants;
  const SO = silhouette ?? shoes;
  const breathe = Math.sin(f / 14) * 2.5;
  const sitting = pose === "sit" || pose === "slouchPhone";

  // Beine
  let legL = { h: 0, k: 0 };
  let legR = { h: 0, k: 0 };
  if (pose === "run") {
    legL = { h: Math.sin(phase) * 40, k: Math.max(0, -Math.cos(phase)) * 60 + 10 };
    legR = { h: -Math.sin(phase) * 40, k: Math.max(0, Math.cos(phase)) * 60 + 10 };
  } else if (pose === "walk") {
    legL = { h: Math.sin(phase) * 22, k: Math.max(0, -Math.cos(phase)) * 25 };
    legR = { h: -Math.sin(phase) * 22, k: Math.max(0, Math.cos(phase)) * 25 };
  } else if (pose === "shake") {
    legL = { h: Math.sin(f * 1.8) * 2, k: 6 };
    legR = { h: -Math.sin(f * 1.8) * 2, k: 6 };
  } else if (sitting) {
    legL = { h: 90, k: 90 };
    legR = { h: 84, k: 86 };
  }

  // Arme
  const A: Record<Pose, [Seg, Seg]> = {
    stand: [{ s: 8, e: 10 }, { s: 8, e: 10 }],
    walk: [{ s: 8 + Math.sin(phase) * 10, e: -10 }, { s: 8 - Math.sin(phase) * 10, e: -10 }],
    run: [{ s: 20 + Math.sin(phase) * 35, e: -95 }, { s: 20 - Math.sin(phase) * 35, e: -95 }],
    armsUp: [{ s: 160, e: 10 }, { s: 160, e: 10 }],
    crossed: [{ s: 22, e: -125 }, { s: 22, e: -118 }],
    sit: [{ s: 14, e: -40 }, { s: 14, e: -40 }],
    slouchPhone: [{ s: 14, e: -115 }, { s: 18, e: -120 }],
    reach: [{ s: 10, e: 10 }, { s: 85, e: 5 }],
    hug: [{ s: 60, e: -110 }, { s: 60, e: -110 }],
    shake: [{ s: 14 + Math.sin(f * 1.6) * 3, e: -60 }, { s: 14 - Math.sin(f * 1.6) * 3, e: -60 }],
    hold: [{ s: 10, e: 10 }, { s: 22, e: -105 }],
    point: [{ s: 8, e: 10 }, { s: 90, e: 0 }],
    hips: [{ s: 35, e: -100 }, { s: 35, e: -100 }],
  };
  const [aL, aR] = [armL ?? A[pose][0], armR ?? A[pose][1]];

  const leg = (side: number, l: { h: number; k: number }) => {
    const hx = side * 26;
    const hy = -230;
    const a1 = (l.h * Math.PI) / 180;
    const kx = hx + Math.sin(a1) * 105;
    const ky = hy + Math.cos(a1) * 90;
    const a2 = a1 - (l.k * Math.PI) / 180;
    const ax = kx + Math.sin(a2) * 100;
    const ay = ky + Math.cos(a2) * 86;
    return (
      <g key={side}>
        <path d={`M${hx} ${hy} L${kx} ${ky} L${ax} ${ay}`} stroke={PA} strokeWidth={48} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M${hx + 8} ${hy} L${kx + 8} ${ky}`} stroke="#000" strokeOpacity={silhouette ? 0 : 0.12} strokeWidth={16} strokeLinecap="round" />
        <g transform={`translate(${ax} ${ay}) rotate(${(-a2 * 180) / Math.PI * 0.3})`}>
          <path d="M-26 -10 Q-28 -30 0 -28 Q34 -28 46 -2 Q48 12 30 12 L-22 12 Q-30 12 -26 -10 Z" fill={SO} />
          <rect x={-26} y={6} width={74} height={8} rx={4} fill={silhouette ?? "#c9c0e8"} />
        </g>
      </g>
    );
  };

  const arm = (side: number, seg: Seg) => {
    const sx = side * 66;
    const sy = -415;
    const a1 = (seg.s * Math.PI) / 180;
    const elx = sx + side * Math.sin(a1) * 90;
    const ey = sy + Math.cos(a1) * 90;
    const a2 = a1 + (seg.e * Math.PI) / 180;
    const hx = elx + side * Math.sin(a2) * 86;
    const hy = ey + Math.cos(a2) * 86;
    return (
      <g key={"arm" + side}>
        <path d={`M${sx} ${sy} L${elx} ${ey}`} stroke={SH2} strokeWidth={42} strokeLinecap="round" />
        <path d={`M${elx} ${ey} L${hx} ${hy}`} stroke={longSleeve ? SH2 : SK} strokeWidth={36} strokeLinecap="round" />
        {!silhouette && <path d={`M${sx + 6} ${sy + 4} L${elx + 6} ${ey}`} stroke="#000" strokeOpacity={0.1} strokeWidth={14} strokeLinecap="round" />}
        <circle cx={hx} cy={hy} r={21} fill={SK} />
        <ellipse cx={hx - side * 12} cy={hy - 10} rx={8} ry={12} fill={SK} transform={`rotate(${side * 30} ${hx - side * 12} ${hy - 10})`} />
        {side > 0 && children && <g transform={`translate(${hx} ${hy})`}>{children}</g>}
      </g>
    );
  };

  const bodyId = uid();
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot})`}>
      {shadow && !sitting && <Shadow x={0} y={4} w={120} o={0.3} />}
      {leg(-1, legL)}
      {leg(1, legR)}
      <g transform={`translate(0 ${breathe * 0.5})`}>
        {arm(-1, aL)}
        {/* Torso */}
        <defs>
          <clipPath id={`torso${bodyId}`}>
            <path d="M-74 -408 Q-80 -430 -50 -434 L50 -434 Q80 -430 74 -408 L66 -222 Q0 -206 -66 -222 Z" />
          </clipPath>
        </defs>
        <path d="M-74 -408 Q-80 -430 -50 -434 L50 -434 Q80 -430 74 -408 L66 -222 Q0 -206 -66 -222 Z" fill={SH} />
        {!silhouette && (
          <g clipPath={`url(#torso${bodyId})`}>
            <rect x={22} y={-440} width={70} height={240} fill="#000" opacity={0.14} />
            <rect x={-80} y={-242} width={160} height={30} fill="#000" opacity={0.1} />
            {stripe && !back && <rect x={-90} y={-352} width={180} height={26} fill={stripe} />}
            {back ? null : <path d="M-26 -434 Q0 -400 26 -434 Z" fill={sk} />}
          </g>
        )}
        {/* Hals */}
        <rect x={-18} y={-462} width={36} height={40} fill={silhouette ?? skd} />
        {arm(1, aR)}
        <g transform={`translate(0 -540) rotate(${headTilt}) scale(1.22)`}>
          {back ? (
            <g>
              <ellipse rx={74} ry={84} fill={SK} />
              {hairStyle === "hood" ? (
                <ellipse rx={100} ry={104} cy={-4} fill={hood ?? "#8a8fb8"} />
              ) : (
                <ellipse rx={80} ry={88} cy={-8} fill={silhouette ?? hair} />
              )}
            </g>
          ) : silhouette ? (
            <g fill={silhouette}>
              <ellipse rx={74} ry={84} />
              <circle cx={-74} cy={2} r={17} />
              <circle cx={74} cy={2} r={17} />
              {hairStyle === "hood" && <ellipse rx={100} ry={104} cy={-4} />}
              {hairStyle === "spiky" && <path d="M-76 -10 L-80 -70 L-50 -80 L-40 -112 L-10 -90 L10 -118 L30 -90 L60 -106 L62 -74 L84 -60 L76 -10 Z" />}
              {hairStyle === "curly" || hairStyle === "afro" ? <circle cy={-40} r={86} /> : null}
              {hairStyle === "long" && <path d="M-80 -30 Q-96 60 -86 150 L86 150 Q96 60 80 -30 Z" />}
            </g>
          ) : (
            <Head skin={skin} hair={hair} hairStyle={hairStyle} expr={expr} look={look} lookY={lookY} f={f} glasses={glasses} hood={hood} beard={beard} beardFull={beardFull} />
          )}
        </g>
      </g>
    </g>
  );
};
