/* Das Klassenfoto – Horrorgeschichte, nativ im Hochformat (1080x1920). */
import React from "react";
import { random } from "remotion";
import { Character, Glow, HairStyle, Head, LightRays, SceneProps, Skin, Stage, ease, lerp } from "./kit";
import { Grad } from "./helpers_portrait";

type P = React.ComponentProps<typeof Character>;
const ME: Partial<P> = { skin: "light", hair: "#c4822e", hairStyle: "curly", shirt: "#1fa08e", pants: "#24305a" };
const GIRL: Partial<P> = { skin: "light", hair: "#0b0b14", hairStyle: "long", shirt: "#e6eaf0", pants: "#c9ced8", shoes: "#20202a" };
const TEACHER: Partial<P> = { skin: "tan", hair: "#7a2f2a", hairStyle: "bun", shirt: "#d08a2e", pants: "#3a2a44", glasses: true };
const PALE = "#dfe6ee";
const BLACK = "#05060d";

/* ---------- Klassenfoto (Raster 1000x700) ---------- */
const S0 = 0.42;
const MEX = 544;
const MEY = 680;
const skins: Skin[] = ["light", "tan", "brown", "light", "dark", "tan"];
const styles: HairStyle[] = ["short", "long", "spiky", "bun", "curly", "short", "afro"];
const hairs = ["#3a2116", "#120a14", "#a8642a", "#d8a648", "#5a2a1a", "#2a1a3a"];
const shirts = ["#d8433f", "#f0a63a", "#4a6ad8", "#9a4fc0", "#e07aa8", "#6a8a3a", "#c85a2a", "#f0d060"];

const Kid: React.FC<{ i: number; x: number; y: number }> = ({ i, x, y }) => {
  const st = styles[Math.floor(random("st" + i) * styles.length)];
  return (
    <Character
      x={x}
      y={y}
      s={S0}
      f={1}
      shadow={false}
      expr={random("ex" + i) > 0.35 ? "happy" : "neutral"}
      skin={st === "afro" ? "dark" : skins[Math.floor(random("sk" + i) * skins.length)]}
      hair={st === "afro" ? "#120a14" : hairs[Math.floor(random("ha" + i) * hairs.length)]}
      hairStyle={st}
      shirt={shirts[(i * 3 + Math.floor(i / 8)) % shirts.length]}
      pants="#2a2f4a"
      longSleeve={i % 3 !== 0}
    />
  );
};

/** Mädchen mit schwarzen Augen */
const Girl: React.FC<{ x: number; y: number; s: number; f?: number; smile?: number }> = ({ x, y, s, f = 1, smile = 0 }) => (
  <g>
    <Character x={x} y={y} s={s} f={f} shadow={false} expr="neutral" {...GIRL} />
    <g transform={`translate(${x} ${y - 540 * s}) scale(${s * 1.22})`}>
      <ellipse rx={70} ry={80} fill="#b9c8da" opacity={0.5} />
      {[-27, 27].map((d) => (
        <g key={d}>
          <ellipse cx={d} cy={-10} rx={18} ry={22} fill={BLACK} />
          <circle cx={d + 3} cy={-13} r={2.6} fill="#fff" />
        </g>
      ))}
      <path d="M-80 10 Q-88 -100 0 -100 Q88 -100 80 10 Q70 -40 30 -56 Q-10 -30 -50 -50 Q-72 -30 -80 10 Z" fill="#0b0b14" />
      <path d={`M${-16 - 24 * smile} ${33 - 12 * smile} Q0 ${38 + 34 * smile} ${16 + 24 * smile} ${33 - 12 * smile}`} stroke="#3a0c18" strokeWidth={6} fill={smile > 0.3 ? "#1a0408" : "none"} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </g>
);

type PhotoStage = 0 | 1 | 2 | 3 | 4;
const GIRLPOS: Record<PhotoStage, [number, number]> = { 0: [483, 436], 1: [387, 556], 2: [560, 590], 3: [560, 590], 4: [MEX, MEY] };
/** Kopfmitte des Mädchens im Foto */
const girlHead = (st: PhotoStage): [number, number] => [GIRLPOS[st][0], GIRLPOS[st][1] - 540 * S0];

const Photo: React.FC<{ stage: PhotoStage; open?: boolean; id: string; smile?: number; girl?: boolean }> = ({ stage, open, id, smile = 0, girl = true }) => {
  const [gx, gy] = GIRLPOS[stage];
  const g = girl ? <Girl x={gx} y={gy} s={S0} smile={smile} /> : null;
  return (
    <g>
      <defs>
        <clipPath id={"ph" + id}>
          <rect width={1000} height={700} />
        </clipPath>
      </defs>
      <g clipPath={open ? undefined : `url(#ph${id})`}>
        <rect x={-400} y={-400} width={1800} height={920} fill="#b5563c" />
        {Array.from({ length: 23 }).map((_, r) => (
          <line key={r} x1={-400} x2={1400} y1={-400 + r * 40} y2={-400 + r * 40} stroke="#9a4530" strokeWidth={3} />
        ))}
        {[70, 390, 710].map((x) => (
          <g key={x}>
            <rect x={x} y={-10} width={220} height={150} fill="#f0e6d0" />
            <rect x={x + 12} y={0} width={196} height={128} fill="#8fc0dc" />
            <path d={`M${x + 110} 0 V128`} stroke="#f0e6d0" strokeWidth={10} />
          </g>
        ))}
        <rect x={-400} y={455} width={1800} height={900} fill="#8a8f80" />
        <rect x={-400} y={455} width={1800} height={9} fill="#a5aa9a" />
        {stage === 0 && g}
        {Array.from({ length: 8 }).map((_, i) => (
          <Kid key={i} i={i} x={62 + i * 121} y={470} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <Kid key={i} i={i + 8} x={92 + i * 118} y={575} />
        ))}
        {(stage === 1 || stage === 2 || stage === 3) && g}
        {Array.from({ length: 8 }).map((_, i) => (i === 4 ? null : <Kid key={i} i={i + 16} x={60 + i * 121} y={MEY} />))}
        {stage !== 4 && <Character x={MEX} y={MEY} s={S0} f={1} shadow={false} expr={stage >= 2 ? "worried" : "happy"} {...ME} />}
        {stage === 4 && g}
        {stage === 3 && (
          <g transform={`translate(${MEX + 27} ${MEY - 178})`}>
            <path d="M34 -34 Q26 -12 6 -2" stroke="#e6eaf0" strokeWidth={17} strokeLinecap="round" fill="none" />
            <ellipse cx={-1} cy={0} rx={10} ry={8} fill={PALE} />
            {[-11, -5, 1, 7].map((d, i) => (
              <path key={d} d={`M${d + 1} 2 L${d - 2} ${17 + (i % 3) * 2}`} stroke={PALE} strokeWidth={4.6} strokeLinecap="round" />
            ))}
          </g>
        )}
        <rect x={-400} y={-400} width={1800} height={1800} fill="#e8b860" opacity={0.12} />
      </g>
    </g>
  );
};

/** Foto so zeigen, dass Fotopunkt (px,py) auf dem Bildschirm bei (sx,sy) liegt */
const Close: React.FC<{ px: number; py: number; sx?: number; sy: number; k: number; children: React.ReactNode }> = ({ px, py, sx = 540, sy, k, children }) => (
  <g transform={`translate(${sx - px * k} ${sy - py * k}) scale(${k})`}>{children}</g>
);

/** Gerahmtes Foto, Mitte bei (x,y), turn: 0 = vorne, 1 = Rückseite */
const Framed: React.FC<{ x: number; y: number; k: number; stage: PhotoStage; id: string; turn?: number; rot?: number; smile?: number }> = ({ x, y, k, stage, id, turn = 0, rot = 0, smile }) => {
  const sx = Math.cos(turn * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k * Math.max(Math.abs(sx), 0.02)} ${k}) translate(-500 -350)`}>
      <rect x={-34} y={-22} width={1080} height={780} fill="#000" opacity={0.3} />
      <rect x={-46} y={-46} width={1092} height={792} rx={8} fill="#5a3420" />
      <rect x={-22} y={-22} width={1044} height={744} fill="#f3ead6" />
      {sx >= 0 ? (
        <Photo stage={stage} id={id} smile={smile} />
      ) : (
        <g>
          <rect x={-30} y={-30} width={1060} height={760} fill="#a37a4c" />
          <path d="M-30 -30 L1030 730 M1030 -30 L-30 730" stroke="#8a643a" strokeWidth={26} />
          <rect x={440} y={40} width={120} height={60} rx={10} fill="#6a6f7c" />
        </g>
      )}
    </g>
  );
};

/* ---------- Kulissen ---------- */
const Room: React.FC<{ f: number; id: string; lamp?: number; mode?: "evening" | "night" | "morning"; children?: React.ReactNode }> = ({ id, lamp = 1, mode = "evening", children }) => {
  const [a, b] = mode === "morning" ? ["#5f7fae", "#e6b98c"] : mode === "night" ? ["#0c1436", "#1a2752"] : ["#2a2250", "#4a3466"];
  return (
    <g>
      <Grad id={id} a={a} b={b} />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={i * 124 + 30} width={52} height={1920} fill="#fff" opacity={0.035} />
      ))}
      {mode === "night" && <LightRays x={960} y={-80} w={280} len={1700} angle={28} color="#9fc0ff" o={0.22} />}
      {mode === "morning" && <LightRays x={60} y={-80} w={320} len={1800} angle={-26} color="#fff0c0" o={0.5} />}
      {mode === "evening" && <Glow x={880} y={1130} r={480} color="#ffb44a" o={0.42 * lamp} big />}
      {children}
      {/* Schreibtisch */}
      <rect y={1400} width={1080} height={46} fill="#8a5a3a" />
      <rect y={1446} width={1080} height={474} fill="#5e3a28" />
      <rect x={60} y={1500} width={300} height={170} rx={8} fill="#6e4630" />
      <circle cx={210} cy={1585} r={14} fill="#d8a648" />
      {/* Lampe */}
      <g>
        <rect x={860} y={1376} width={150} height={26} rx={12} fill="#20222e" />
        <path d="M935 1380 L985 1200 L880 1090" stroke="#20222e" strokeWidth={16} fill="none" strokeLinejoin="round" />
        <path d="M900 1050 L790 1130 L870 1190 L940 1100 Z" fill="#c0392f" />
        {lamp > 0.05 && <ellipse cx={832} cy={1162} rx={48} ry={18} transform="rotate(36 832 1162)" fill="#fff0b0" opacity={lamp} />}
      </g>
      {/* Bücher */}
      {["#d8433f", "#4a6ad8", "#f0a63a", "#6a8a3a"].map((c, i) => (
        <rect key={c} x={60 + i * 44} y={1240 + (i % 2) * 22} width={38} height={160 - (i % 2) * 22} rx={4} fill={c} />
      ))}
    </g>
  );
};

const Chair: React.FC = () => (
  <g fill="#35202c">
    <rect x={350} y={1560} width={34} height={400} rx={10} />
    <rect x={696} y={1560} width={34} height={400} rx={10} />
    <rect x={350} y={1590} width={380} height={56} rx={12} />
    <rect x={350} y={1710} width={380} height={56} rx={12} />
  </g>
);

const Classroom: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => (
  <g>
    <Grad id={id} a="#d9c79a" b="#b89a6a" />
    <rect x={90} y={170} width={900} height={620} rx={10} fill="#7a4d2c" />
    <rect x={120} y={200} width={840} height={560} fill="#1f4a3c" />
    <path d="M160 260 Q420 300 700 240" stroke="#fff" strokeWidth={30} opacity={0.05} fill="none" />
    <rect x={200} y={760} width={680} height={24} fill="#8f5d38" />
    {children}
    <rect y={1500} width={1080} height={420} fill="#8a6a46" />
  </g>
);

export const DayTag: React.FC<{ t: string; f: number }> = ({ t, f }) => {
  const d = ease(lerp(f, [0, 10], [0, 1]));
  return (
    <g transform={`translate(540 ${1540 + (1 - d) * 500}) rotate(${-3 + Math.sin(f / 22)})`}>
      <rect x={-300} y={-170} width={600} height={350} rx={22} fill="#000" opacity={0.3} transform="translate(12 16)" />
      <rect x={-300} y={-170} width={600} height={350} rx={22} fill="#f6f0e2" />
      <path d="M-300 -70 V-148 Q-300 -170 -278 -170 H278 Q300 -170 300 -148 V-70 Z" fill="#b8302c" />
      {[-180, 180].map((x) => (
        <rect key={x} x={x - 12} y={-205} width={24} height={80} rx={12} fill="#2a2a34" />
      ))}
      <text y={122} textAnchor="middle" fontFamily="Bebas Neue" fontSize={t.length > 7 ? 168 : 185} fill="#22202c">
        {t}
      </text>
    </g>
  );
};

export const Dark: React.FC<{ o: number; c?: string }> = ({ o, c = "#040818" }) => <rect width={1080} height={1920} fill={c} opacity={o} />;

/* ---------- Szenen ---------- */

/* 1 – "Auf unserem Klassenfoto steht ein Kind, das niemand kennt."  Ganzes Foto, dann rein auf das Mädchen */
const K01: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.42, dur * 0.8], [0, 1]));
  const [hx, hy] = girlHead(0);
  const k = 0.95 + t * 3.15;
  const flash = lerp(f, [0, 9], [1, 0]);
  return (
    <Stage f={f} dur={dur} zoom={0.05} portrait>
      <Grad id="k1" a="#1c1734" b="#3a2a4c" />
      <g transform={`translate(${540 - (500 + (hx - 500) * t) * k} ${480 + 80 * t - (350 + (hy - 350) * t) * k}) scale(${k})`}>
        <rect x={-46} y={-46} width={1092} height={792} rx={8} fill="#5a3420" />
        <rect x={-22} y={-22} width={1044} height={744} fill="#f3ead6" />
        <Photo stage={0} id="k1" />
      </g>
      <Dark o={0.12 + 0.18 * t} />
      <rect width={1080} height={1920} fill="#fff" opacity={flash} />
    </Stage>
  );
};

/* 2 – "Wir sind vierundzwanzig in der Klasse, aber auf dem Bild sind fünfundzwanzig." */
const K02: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = Math.round(dur * 0.5);
  if (f < cut)
    return (
      <Stage f={f} dur={cut} zoom={0.07} portrait>
        <Classroom id="k2">
          <text x={540} y={590} textAnchor="middle" fontFamily="Bebas Neue" fontSize={360} fill="#f2f2e6">
            24
          </text>
          <text x={540} y={700} textAnchor="middle" fontFamily="Bebas Neue" fontSize={92} fill="#f2f2e6" opacity={0.8}>
            KINDER
          </text>
        </Classroom>
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3].map((c) => {
            const i = r * 4 + c;
            const s = 0.62 + r * 0.14;
            const y = 1530 + r * 230;
            const X = 90 + c * 260 + (r % 2) * 125;
            return (
              <g key={i}>
                <Character
                  x={X}
                  y={y}
                  s={s}
                  f={f + i * 7}
                  back
                  shadow={false}
                  hair={hairs[(i * 5 + 1) % hairs.length]}
                  shirt={shirts[(i * 3) % shirts.length]}
                  hairStyle="short"
                />
                <rect x={X - 100} y={y - 230 * s} width={200} height={150} rx={8} fill="#a8794a" />
                <rect x={X - 100} y={y - 230 * s} width={200} height={20} rx={8} fill="#c89660" />
              </g>
            );
          }),
        )}
      </Stage>
    );
  const g = f - cut;
  const n = Math.round(lerp(g, [0, (dur - cut) * 0.42], [1, 25]));
  const last = n === 25;
  return (
    <Stage f={g} dur={dur - cut} zoom={0.06} portrait>
      <Grad id="k2b" a="#1c1734" b="#3a2a4c" />
      <Framed x={540} y={480} k={0.93} stage={0} id="k2b" />
      <Glow x={540} y={1430} r={330} color={last ? "#ff2a2a" : "#6a5ad0"} o={0.4} big />
      <text x={540} y={1650 + (last ? Math.sin(f * 1.7) * 3 : 0)} textAnchor="middle" fontFamily="Bebas Neue" fontSize={620} fill={last ? "#ff4a44" : "#f6f1ff"}>
        {n}
      </text>
    </Stage>
  );
};

/* 3 – "Das Mädchen stand ganz hinten in der letzten Reihe." */
const K03: React.FC<SceneProps> = ({ f, dur }) => {
  const [hx, hy] = girlHead(0);
  const c = lerp(f, [dur * 0.3, dur * 0.65], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.14} portrait>
      <Close px={hx} py={hy} sy={600} k={5.2}>
        <Photo stage={0} open id="k3" />
      </Close>
      <Dark o={0.2} />
      <circle cx={540} cy={590} r={300} fill="none" stroke="#e0302c" strokeWidth={20} strokeLinecap="round" strokeDasharray={1900} strokeDashoffset={1900 * (1 - c)} transform="rotate(-100 540 590)" />
    </Stage>
  );
};

/* 4 – "Meine Lehrerin sagte, da steht doch gar keiner." */
const K04: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.07} portrait>
    <Classroom id="k4" />
    <Character x={770} y={1905} s={1.26} f={f} expr="talk" look={-1} lookY={0.2} armL={{ s: 22, e: 70 }} armR={{ s: 22, e: 70 }} {...TEACHER} />
    <Character x={270} y={1880} s={1.14} f={f + 11} expr="worried" look={1} lookY={-0.4} {...ME} armL={{ s: 10, e: 10 }} armR={{ s: 34, e: 40 }}>
      <g transform="translate(20 -60) rotate(6) scale(0.27)">
        <rect x={-430} y={-320} width={860} height={640} fill="#f3ead6" />
        <g transform="translate(-400 -280) scale(0.8)">
          <Photo stage={0} id="k4" />
        </g>
      </g>
    </Character>
  </Stage>
);

/* 5 – "Zu Hause hängte ich das Foto über meinen Schreibtisch." */
const K05: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [4, dur * 0.55], [0, 1]));
  const up = t < 1 ? 1 : 1 - ease(lerp(f, [dur * 0.62, dur * 0.8], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.06} portrait>
      <Room f={f} id="k5">
        <Framed x={540} y={900 - t * 420} k={0.8} stage={0} id="k5" rot={(1 - t) * 5} />
      </Room>
      <Character x={540} y={2080} s={1.4} f={f} back {...ME} shadow={false} armL={{ s: 14 + up * 136, e: 5 }} armR={{ s: 14 + up * 136, e: 5 }} />
    </Stage>
  );
};

/* 6 – "Am Dienstag stand das Mädchen eine Reihe weiter vorne." */
const K06: React.FC<SceneProps> = ({ f, dur }) => {
  const [hx, hy] = girlHead(1);
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Close px={hx} py={hy} sy={560} k={3.9}>
        <Photo stage={1} open id="k6" />
      </Close>
      <Dark o={0.24} />
      <DayTag t="DIENSTAG" f={f} />
    </Stage>
  );
};

/* 7 – "Am Mittwoch stand sie direkt hinter mir." */
const K07: React.FC<SceneProps> = ({ f, dur }) => {
  const [hx, hy] = girlHead(2);
  return (
    <Stage f={f} dur={dur} zoom={0.1} portrait>
      <Close px={hx - 8} py={hy} sy={330} k={4.1}>
        <Photo stage={2} open id="k7" />
      </Close>
      <Dark o={0.3} />
      <DayTag t="MITTWOCH" f={f} />
    </Stage>
  );
};

/* 8 – "Vor dem Schlafen drehte ich das Bild zur Wand." */
const K08: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.25, dur * 0.65], [0, 1]));
  const up = lerp(f, [dur * 0.72, dur * 0.9], [1, 0]);
  return (
    <Stage f={f} dur={dur} zoom={0.08} portrait>
      <Room f={f} id="k8" mode="night" lamp={0}>
        <Framed x={540} y={480} k={0.8} stage={2} id="k8" turn={t} />
      </Room>
      <Character x={540} y={2080} s={1.4} f={f} back {...ME} shirt="#5a78b8" shadow={false} armL={{ s: 14 + up * 136, e: 5 }} armR={{ s: 14 + up * 136, e: 5 }} />
      <Dark o={0.26} />
    </Stage>
  );
};

/* 9 – "Am Morgen hing es wieder richtig herum." */
const K09: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.09} portrait>
    <Room f={f} id="k9" mode="morning" lamp={0}>
      <Framed x={540} y={460} k={0.8} stage={3} id="k9" rot={Math.sin(f / 9) * 1.6 * lerp(f, [0, dur], [1, 0.2])} />
    </Room>
    <Character x={540} y={2090} s={1.35} f={f} expr="shocked" lookY={-0.9} {...ME} shirt="#5a78b8" shadow={false} pose="shake" />
  </Stage>
);

/* 10 – "Jetzt lag ihre Hand auf meiner Schulter." */
const K10: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [0, dur], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0} portrait>
      <Close px={MEX + 14 * t} py={MEY - 178} sy={790 - t * 40} k={4.0 + t * 0.5}>
        <Photo stage={3} open id="k10" smile={0.35} />
      </Close>
      <Dark o={0.34} />
      <Glow x={600} y={800} r={190} color="#cfe4ff" o={0.16} big />
    </Stage>
  );
};

/* 11 – "Ich zählte die Kinder noch einmal durch."  Finger wandert, Zahl läuft */
const K11: React.FC<SceneProps> = ({ f, dur }) => {
  const n = Math.min(24, Math.floor(lerp(f, [4, dur * 0.92], [1, 24.99])));
  const row = Math.floor((n - 1) / 8);
  const col = (n - 1) % 8;
  const px = 60 + col * 121;
  const py = [243, 348, 453][row];
  const k = 0.93;
  const X = 540 + (px - 500) * k;
  const Y = 480 + (py - 350) * k;
  return (
    <Stage f={f} dur={dur} zoom={0.05} portrait>
      <Grad id="k11" a="#14122c" b="#2c2142" />
      <Framed x={540} y={480} k={k} stage={4} id="k11" />
      <Dark o={0.12} />
      <circle cx={X} cy={Y} r={56} fill="none" stroke="#ffd75e" strokeWidth={9} />
      <g transform={`translate(${X} ${Y + 62}) rotate(-14)`}>
        <path d="M0 14 L22 330" stroke="#f0b494" strokeWidth={50} strokeLinecap="round" />
        <path d="M0 8 L14 180" stroke="#ffc9a8" strokeWidth={38} strokeLinecap="round" />
        <ellipse cx={-1} cy={2} rx={12} ry={15} fill="#ffe4d4" />
      </g>
      <Glow x={540} y={1450} r={300} color="#6a5ad0" o={0.35} big />
      <text x={540} y={1670} textAnchor="middle" fontFamily="Bebas Neue" fontSize={620} fill="#f6f1ff">
        {n}
      </text>
    </Stage>
  );
};

/* 12 – "Es waren wieder vierundzwanzig." */
const K12: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.14} portrait>
    <Grad id="k12" a="#14122c" b="#2c2142" />
    <Glow x={540} y={560} r={480} color="#3a7a8a" o={0.35} big />
    <path d="M130 1920 Q150 1010 540 960 Q930 1010 950 1920 Z" fill="#1fa08e" />
    <rect x={470} y={860} width={140} height={150} fill="#d9916f" />
    <g transform="translate(540 560) scale(3.7)">
      <Head skin="light" hair="#c4822e" hairStyle="curly" expr={f < dur * 0.45 ? "worried" : "shocked"} lookY={0.5} f={1} />
    </g>
    <Dark o={0.25} />
    <Glow x={540} y={1480} r={300} color="#ff2a2a" o={0.4} big />
    <text x={540} y={1690 + Math.sin(f * 1.7) * 3} textAnchor="middle" fontFamily="Bebas Neue" fontSize={600} fill="#ff4a44">
      24
    </text>
  </Stage>
);

/* 13 – "Das Mädchen war noch da."  Lächelt an meinem Platz */
const K13: React.FC<SceneProps> = ({ f, dur }) => {
  const [hx, hy] = girlHead(4);
  return (
    <Stage f={f} dur={dur} zoom={0.24} portrait>
      <Close px={hx} py={hy} sy={560} k={6.4}>
        <Photo stage={4} open id="k13" smile={ease(lerp(f, [dur * 0.4, dur * 0.85], [0, 1]))} />
      </Close>
      <Dark o={0.36} />
    </Stage>
  );
};

/* 14 – "Nur ich war weg."  Ich verblasse, der Stuhl bleibt leer, Licht aus */
const K14: React.FC<SceneProps> = ({ f, dur }) => {
  const gone = lerp(f, [dur * 0.12, dur * 0.42], [1, 0]);
  const off = f > dur * 0.62 && f < dur * 0.66 ? 0.2 : f >= dur * 0.72 ? 0 : 1;
  const fade = lerp(f, [dur - 9, dur - 1], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.1} portrait>
      <Room f={f} id="k14" lamp={off}>
        <Framed x={540} y={480} k={0.8} stage={4} id="k14" smile={1} />
      </Room>
      <g opacity={gone}>
        <Character x={540} y={2130} s={1.35} f={f} back {...ME} shadow={false} />
      </g>
      <Chair />
      <Dark o={off === 1 ? 0.1 : 0.62} />
      <rect width={1080} height={1920} fill="#000" opacity={fade} />
    </Stage>
  );
};

export const SCENES = [K01, K02, K03, K04, K05, K06, K07, K08, K09, K10, K11, K12, K13, K14];
