/* Zwölf Sekunden – Horrorgeschichte, nativ im Hochformat (1080x1920). */
import React from "react";
import { random } from "remotion";
import { Character, Glow, Head, LightRays, SceneProps, Stage, Stars, Window, ease, lerp } from "./kit";
import { Grad } from "./helpers_portrait";
import { Dark } from "./scenes_klassenfoto";
import { GlowEyes, Phone } from "./scenes_licht_2347";

type P = React.ComponentProps<typeof Character>;
const ME: Partial<P> = { skin: "dark", hair: "#140a14", hairStyle: "afro", shirt: "#8a5ae0", pants: "#2a2a4a" };
const HAND: [string, string] = ["#7a4529", "#5e321c"];
const BLACK = "#05060d";
const RED = "#ff4038";

/** Tonspur; p = Fortschritt 0..1, spike = Ausschlag an dieser Stelle */
const Wave: React.FC<{ x: number; y: number; w: number; h: number; p: number; n?: number; spike?: number; on?: string; off?: string; f?: number; live?: boolean }> = ({ x, y, w, h, p, n = 30, spike, on = "#3a7ae0", off = "#a8b8d4", f = 0, live }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const u = i / (n - 1);
      let v = 0.14 + 0.16 * Math.abs(Math.sin(u * 9)) + 0.12 * random("wv" + i);
      const isSpike = spike !== undefined && Math.abs(u - spike) < 0.05;
      if (isSpike) v = 0.85 + 0.15 * random("sp" + i);
      if (live) v = 0.12 + 0.3 * Math.abs(Math.sin(f / 14 + i * 0.35)) * (0.5 + random("lv" + i + Math.floor(f / 3)));
      const hh = v * h;
      const done = u <= p;
      return <rect key={i} x={x + u * (w - 9)} y={y - hh / 2} width={9} height={hh} rx={4.5} fill={isSpike && done ? RED : done ? on : off} />;
    })}
  </g>
);

const mmss = (s: number) => `0:${String(Math.floor(s)).padStart(2, "0")}`;

/** Chat mit mir selbst */
const Chat: React.FC<{ p: number; spike?: number; sec: string; date?: string; dateRed?: boolean; a?: number; children?: React.ReactNode }> = ({ p, spike, sec, date = "HEUTE 03:07", dateRed, a = 1, children }) => (
  <g>
    <rect x={-300} y={-540} width={600} height={140} fill="#0e2146" />
    <circle cx={-226} cy={-470} r={44} fill="#8a5ae0" />
    <circle cx={-226} cy={-482} r={17} fill="#fff" />
    <path d="M-256 -440 Q-226 -474 -196 -440 Z" fill="#fff" />
    <text x={-160} y={-440} fontFamily="Bebas Neue" fontSize={84} fill="#eaf4ff">
      ICH
    </text>
    <g opacity={a} transform={`translate(0 ${(1 - a) * 60})`}>
      <text y={-330} textAnchor="middle" fontFamily="Bebas Neue" fontSize={dateRed ? 74 : 50} fill={dateRed ? RED : "#9ab4dc"}>
        {date}
      </text>
      <rect x={-270} y={-300} width={540} height={230} rx={40} fill="#eaf4ff" />
      <circle cx={-200} cy={-195} r={46} fill="#3a7ae0" />
      <path d="M-214 -220 L-176 -195 L-214 -170 Z" fill="#fff" />
      <Wave x={-136} y={-200} w={372} h={130} p={p} spike={spike} n={24} />
      <text x={236} y={-92} textAnchor="end" fontFamily="Bebas Neue" fontSize={52} fill="#4a5a7a">
        {sec}
      </text>
    </g>
    {children}
  </g>
);

const Talk: React.FC<{ f: number; buzz?: boolean; children: React.ReactNode }> = ({ f, buzz, children }) => (
  <Phone f={f} buzz={buzz} sleeve="#8a5ae0" hand={HAND}>
    {children}
  </Phone>
);

const Bedroom: React.FC<{ f: number; id: string; children?: React.ReactNode }> = ({ f, id, children }) => (
  <g>
    <Grad id={id} a="#0b1030" b="#241d4e" />
    <Window x={620} y={210} w={330} h={430} sky={["#0a1540", "#33548c"]} frame="#3a2f66">
      <Stars f={f} n={40} h={700} seed={id} />
      <circle cx={830} cy={330} r={56} fill="#e9f0ff" />
    </Window>
    <LightRays x={790} y={420} w={260} len={1300} angle={18} color="#9fc0ff" o={0.16} />
    <rect x={90} y={300} width={250} height={320} rx={8} fill="#3a2f66" />
    <circle cx={215} cy={430} r={66} fill="#e0609a" opacity={0.7} />
    <path d="M140 590 L215 470 L300 590 Z" fill="#2ec0a8" opacity={0.7} />
    <rect y={1500} width={1080} height={420} fill="#15102e" />
    {children}
  </g>
);

/* ---------- Treppe: 9 Stufen von links unten nach rechts oben ---------- */
const SX = (i: number) => 60 + (i - 1) * 112;
const SY = (i: number) => 1690 - (i - 1) * 104;
export const Stairs: React.FC<{ hot?: number; day?: boolean; press?: number; numbers?: boolean }> = ({ hot = 0, day, press = 0, numbers }) => {
  const top = day ? "#c88a58" : "#3a3460";
  const side = day ? "#9a6238" : "#221d42";
  return (
    <g>
      {Array.from({ length: 10 }).map((_, k) => {
        const i = 10 - k;
        const seven = i === 7;
        const d = seven ? press * 14 : 0;
        return (
          <g key={i}>
            <rect x={SX(i)} y={SY(i) + d} width={1200} height={1300} fill={side} />
            <rect x={SX(i) - 12} y={SY(i) + d} width={1200} height={24} fill={seven && hot > 0 ? `rgba(255,64,56,${0.35 + 0.65 * hot})` : top} />
            {seven && hot > 0 && <Glow x={SX(i) + 50} y={SY(i) + 10} r={110} color={RED} o={0.5 * hot} />}
            {numbers && (
              <text x={SX(i) + 52} y={SY(i) + 92} textAnchor="middle" fontFamily="Bebas Neue" fontSize={seven ? 86 : 60} fill={seven ? (hot > 0 ? "#fff" : RED) : day ? "#f4dcb8" : "#6a62a0"}>
                {i}
              </text>
            )}
          </g>
        );
      })}
      {/* Geländer dahinter */}
    </g>
  );
};
export const Rail: React.FC<{ day?: boolean }> = ({ day }) => (
  <g stroke={day ? "#7a4a2a" : "#171232"} strokeLinecap="round">
    {Array.from({ length: 10 }).map((_, i) => (
      <path key={i} d={`M${SX(i + 1) + 50} ${SY(i + 1)} V${SY(i + 1) - 330}`} strokeWidth={14} />
    ))}
    <path d={`M${SX(1) - 40} ${SY(1) - 250} L${SX(10) + 60} ${SY(10) - 340}`} strokeWidth={30} />
  </g>
);

/** Figur steigt von Stufe a nach b, t 0..1 */
export const climb = (a: number, b: number, t: number) => {
  const p = a + (b - a) * t;
  const i = Math.floor(p);
  const r = ease(Math.min(1, Math.max(0, (p - i) * 1.6 - 0.3)));
  const q = Math.min(i + r, b);
  return { x: SX(q) + 52, y: SY(q), step: q };
};

/* ---------- Schrank von innen ---------- */
const Closet: React.FC<{ id: string; children?: React.ReactNode; shade?: number }> = ({ id, children, shade }) => (
  <g>
    <Grad id={id} a="#150d16" b="#2a1a20" />
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={i * 145} width={10} height={1920} fill="#000" opacity={0.35} />
    ))}
    <rect y={110} width={1080} height={26} fill="#6a5040" />
    {[["#3a6ab0", 20], ["#b0483a", 200], ["#4a8a5a", 740], ["#c08a3a", 910]].map(([c, x], i) => (
      <g key={i} transform={`translate(${x} 130)`}>
        <path d="M80 -14 V20 L20 60 H140 L80 20" stroke="#aaa" strokeWidth={7} fill="none" />
        <path d={`M10 60 Q80 30 150 60 L${168} ${520 + i * 40} H-8 Z`} fill={c as string} />
        <path d={`M70 60 L60 ${500 + i * 40}`} stroke="#000" strokeWidth={14} opacity={0.2} />
      </g>
    ))}
    <rect width={1080} height={1920} fill="#07040c" opacity={0.4} />
    {children}
    <rect width={1080} height={1920} fill="#07040c" opacity={0.16} />
    {/* Licht durch die Lamellen, Schatten läuft vorbei */}
    <g transform="rotate(-4 540 960)">
      {Array.from({ length: 11 }).map((_, i) => (
        <rect key={i} x={-60} y={60 + i * 172} width={1200} height={44} fill="#a8c8ff" opacity={0.2} />
      ))}
      {shade !== undefined && <ellipse cx={-300 + shade * 1700} cy={960} rx={260} ry={1300} fill="#04030a" opacity={0.7} filter="url(#blur60)" />}
    </g>
  </g>
);

/* ---------- Szenen ---------- */

/* 1 – "Gestern Nacht bekam ich eine Sprachnachricht von meiner eigenen Nummer." */
const Z01: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = Math.round(dur * 0.42);
  if (f < cut) {
    const on = lerp(f, [cut * 0.3, cut * 0.36], [0, 1]);
    return (
      <Stage f={f} dur={cut} zoom={0.08} portrait>
        <Bedroom f={f} id="z1">
          <rect x={40} y={1040} width={60} height={620} rx={16} fill="#4a3a7a" />
          <rect x={60} y={1330} width={900} height={250} rx={40} fill="#3a2f66" />
          <rect x={110} y={1210} width={330} height={150} rx={60} fill="#c8d0f0" />
          <g transform="translate(290 1200) rotate(-78) scale(1.25)">
            <Head skin="dark" hair="#140a14" hairStyle="afro" expr={on > 0.5 ? "shocked" : "sleep"} f={1} />
          </g>
          <path d="M390 1230 Q700 1140 980 1260 V1560 H390 Z" fill="#5a4ac0" />
          <path d="M390 1230 Q440 1400 390 1560" stroke="#7a6ae0" strokeWidth={34} fill="none" />
          <Glow x={800} y={1090} r={330} color="#7fc4ff" o={0.6 * on} big />
          <g transform={`translate(${800 + (on ? Math.sin(f * 2.6) * 7 : 0)} 1170) rotate(8)`}>
            <rect x={-60} y={-104} width={120} height={208} rx={18} fill="#07080f" />
            <rect x={-50} y={-90} width={100} height={180} rx={10} fill={on ? "#a8dcff" : "#101424"} />
          </g>
        </Bedroom>
        <Dark o={0.12} />
      </Stage>
    );
  }
  const g = f - cut;
  return (
    <Stage f={g} dur={dur - cut} zoom={0.1} portrait>
      <Grad id="z1b" a="#0b0a22" b="#1d1740" />
      <Talk f={g} buzz={g < 18}>
        <Chat p={0} sec="0:12" a={ease(lerp(g, [4, 14], [0, 1]))} />
      </Talk>
    </Stage>
  );
};

/* 2 – "Sie war genau zwölf Sekunden lang." */
const Z02: React.FC<SceneProps> = ({ f, dur }) => {
  const s = Math.floor(lerp(f, [2, dur * 0.55], [0, 12.01]));
  return (
    <Stage f={f} dur={dur} zoom={0.08} portrait>
      <Grad id="z2" a="#0b0a22" b="#1d1740" />
      <Glow x={540} y={620} r={480} color="#5a4ac0" o={0.5} big />
      <text x={540} y={760} textAnchor="middle" fontFamily="Bebas Neue" fontSize={520} fill={s === 12 ? "#fff" : "#c8d4ff"}>
        {mmss(s)}
      </text>
      <Wave x={110} y={1380} w={860} h={460} p={s / 12} n={34} on="#8ab8ff" off="#3a3a70" spike={0.72} />
    </Stage>
  );
};

/* 3 – "Zuerst hörte man nur jemanden leise atmen." */
const Z03: React.FC<SceneProps> = ({ f, dur }) => {
  const b = 0.5 + 0.5 * Math.sin(f / 9);
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Bedroom f={f} id="z3" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={800} cy={620} r={170 + i * 110 + b * 60} fill="none" stroke="#a8c8ff" strokeWidth={10} opacity={0.4 - i * 0.12} />
      ))}
      <Character x={470} y={2060} s={2.6} f={f} shadow={false} expr="worried" look={1} {...ME} armR={{ s: 72, e: 118 }} />
      <Glow x={815} y={726} r={200} color="#7fc4ff" o={0.55} big />
      <g transform="translate(784 715) rotate(14)">
        <rect x={-62} y={-150} width={124} height={300} rx={24} fill="#07080f" stroke="#3a4a6a" strokeWidth={6} />
      </g>
      <Wave x={110} y={1640} w={860} h={300} p={1} n={34} live f={f} on="#8ab8ff" />
      <Dark o={0.14} />
    </Stage>
  );
};

/* 4 – "Dann ging jemand langsam eine Treppe hoch."  Nur Beine/Schatten */
const Z04: React.FC<SceneProps> = ({ f, dur }) => {
  const c = climb(1, 5, lerp(f, [0, dur], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.08} portrait>
      <Grad id="z4" a="#0a0f2a" b="#26305e" />
      <LightRays x={980} y={-60} w={300} len={1900} angle={24} color="#9fc0ff" o={0.22} />
      <Rail />
      <Stairs />
      <Character x={c.x} y={c.y} s={1.18} f={f} silhouette={BLACK} hairStyle="short" shadow={false} pose="walk" phase={f / 7} />
      <Dark o={0.14} />
    </Stage>
  );
};

/* 5 – "Bei uns zu Hause knarrt immer die siebte Stufe."  Tagsüber */
const Z05: React.FC<SceneProps> = ({ f, dur }) => {
  const c = climb(3, 7, lerp(f, [0, dur * 0.62], [0, 1]));
  const on = c.step > 6.85 ? 1 : 0;
  const since = Math.max(0, f - dur * 0.6);
  return (
    <Stage f={f} dur={dur} zoom={0.06} portrait>
      <Grad id="z5" a="#f4cf90" b="#e8a868" />
      <LightRays x={120} y={-60} w={300} len={1900} angle={-24} color="#fff4d0" o={0.5} />
      <rect x={100} y={230} width={220} height={280} rx={8} fill="#fff" />
      <path d="M120 490 l60 -110 l50 60 l30 -40 l44 90 Z" fill="#5ab0a0" />
      <Rail day />
      <Stairs day numbers hot={on} press={on} />
      <Character x={c.x} y={c.y + 14 * on} s={0.95} f={f} pose={on ? "stand" : "walk"} phase={f / 3} expr={on ? "worried" : "happy"} lookY={on ? 1 : 0} shadow={false} {...ME} />
      {on > 0 && (
        <text x={360} y={760 - Math.min(since, 12) * 2} textAnchor="middle" fontFamily="Bebas Neue" fontSize={190} fill={RED} transform={`rotate(${-8 + Math.sin(f * 1.8) * 1.5} 360 700)`}>
          KNARZ
        </text>
      )}
    </Stage>
  );
};

/* 6 – "In der Nachricht knarrte sie auch." */
const Z06: React.FC<SceneProps> = ({ f, dur }) => {
  const p = lerp(f, [0, dur * 0.85], [0.35, 0.9]);
  const hit = p > 0.7 ? Math.exp(-(p - 0.7) * 14) : 0;
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <g transform={`translate(${Math.sin(f * 2.4) * 10 * hit} 0)`}>
        <Grad id="z6" a="#0b0a22" b="#1d1740" />
        <Glow x={540} y={560} r={480} color={p > 0.7 ? RED : "#5a4ac0"} o={0.4} big />
        <Wave x={90} y={560} w={900} h={620} p={p} n={34} on="#8ab8ff" off="#3a3a70" spike={0.72} />
        <path d={`M${90 + 900 * p} 180 V850`} stroke="#fff" strokeWidth={8} />
        {p > 0.7 && (
          <text x={540} y={1420} textAnchor="middle" fontFamily="Bebas Neue" fontSize={330} fill={RED} transform={`rotate(-5 540 1400)`}>
            KNARZ
          </text>
        )}
      </g>
    </Stage>
  );
};

/* 7 – "Ich schaute auf das Datum und mir wurde kalt." */
const Z07: React.FC<SceneProps> = ({ f, dur }) => {
  const c = lerp(f, [dur * 0.4, dur * 0.8], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.16} portrait>
      <Bedroom f={f} id="z7" />
      <path d="M60 1920 Q100 1100 540 1050 Q980 1100 1020 1920 Z" fill="#8a5ae0" />
      <rect x={455} y={920} width={170} height={190} rx={20} fill="#5e321c" />
      <g transform={`translate(${540 + Math.sin(f * 2.2) * 3 * c} 590) scale(3.9)`}>
        <Head skin="dark" hair="#140a14" hairStyle="afro" expr={c > 0.4 ? "shocked" : "worried"} lookY={1} f={1} />
      </g>
      <Glow x={540} y={1500} r={520} color="#7fc4ff" o={0.5} big />
      <Dark o={0.12 + 0.2 * c} c="#0a2a5a" />
      {/* Atemwolke */}
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 14) % 42) / 42;
        return <circle key={i} cx={600 + t * 230} cy={760 + t * 70} r={24 + t * 80} fill="#dcecff" opacity={0.42 * c * (1 - t)} filter="url(#blur20)" />;
      })}
    </Stage>
  );
};

/* 8 – "Die Nachricht war von morgen." */
const Z08: React.FC<SceneProps> = ({ f, dur }) => {
  const m = lerp(f, [dur * 0.3, dur * 0.42], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.18} portrait>
      <Grad id="z8" a="#0b0a22" b={m > 0.5 ? "#3a1024" : "#1d1740"} />
      <Talk f={f}>
        <Chat p={1} spike={0.72} sec="0:12" date="MORGEN, 03:07" dateRed={m > 0} />
        <circle r={1} opacity={0} />
      </Talk>
      <Dark o={0.1} />
    </Stage>
  );
};

/* 9 – "Heute Abend habe ich meine Tür abgeschlossen." */
const Z09: React.FC<SceneProps> = ({ f, dur }) => {
  const k = ease(lerp(f, [dur * 0.45, dur * 0.7], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.16} portrait>
      <Grad id="z9" a="#1a1640" b="#2a2458" />
      <rect x={200} y={-40} width={720} height={1700} fill="#0e0b22" />
      <rect x={240} y={0} width={640} height={1660} fill="#5a4a8a" />
      <rect x={310} y={70} width={500} height={560} rx={12} fill="#4e3f7a" />
      <rect x={310} y={1120} width={500} height={460} rx={12} fill="#4e3f7a" />
      <rect y={1660} width={1080} height={260} fill="#15102e" />
      <rect x={240} y={1650} width={640} height={14} fill="#ffcf70" />
      {/* Schloss */}
      <rect x={690} y={640} width={130} height={270} rx={24} fill="#c8b060" />
      <path d="M755 720 H610" stroke="#e8d48a" strokeWidth={38} strokeLinecap="round" />
      <circle cx={755} cy={840} r={26} fill="#2a2010" />
      <g transform={`translate(755 840) rotate(${k * 90})`}>
        <rect x={-9} y={-14} width={18} height={150} rx={8} fill="#e8e8f0" />
        <circle cy={160} r={44} fill="none" stroke="#e8e8f0" strokeWidth={18} />
      </g>
      <Character x={420} y={2080} s={1.45} f={f} back shadow={false} {...ME} armR={{ s: 118, e: -4 }} />
      <Dark o={0.18} />
    </Stage>
  );
};

/* 10 – "Ich sitze im Schrank und halte mein Handy fest." */
const Z10: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.12} portrait>
    <Closet id="z10">
      <Character x={540} y={1790} s={2.1} f={f} shadow={false} pose="shake" expr="worried" look={Math.sin(f / 16)} {...ME} armL={{ s: 22, e: -112 }} armR={{ s: 22, e: -112 }} />
    </Closet>
    <Glow x={540} y={1240} r={300} color="#7fc4ff" o={0.55} big />
    <g transform="translate(540 1270)">
      <rect x={-78} y={-140} width={156} height={280} rx={26} fill="#07080f" stroke="#3a4a6a" strokeWidth={6} />
      {[-1, 1].map((d) => (
        <g key={d}>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={d * 74 - 34} y={-40 + i * 46} width={68} height={38} rx={19} fill={HAND[0]} />
          ))}
        </g>
      ))}
    </g>
  </Stage>
);

/* 11 – "Draußen knarrt gerade die siebte Stufe." */
const Z11: React.FC<SceneProps> = ({ f, dur }) => {
  const c = climb(5, 7, lerp(f, [0, dur * 0.42], [0, 1]));
  const on = c.step > 6.85 ? 1 : 0;
  return (
    <Stage f={f} dur={dur} zoom={0.14} portrait>
      <g transform={`translate(${on * Math.sin(f * 2.3) * 5 * Math.exp(-Math.max(0, f - dur * 0.42) / 12)} 0)`}>
        <Grad id="z11" a="#080a1e" b="#1d2450" />
        <LightRays x={980} y={-60} w={300} len={1900} angle={24} color="#9fc0ff" o={0.16} />
        <Rail />
        <Stairs hot={on} press={on} numbers />
        <Character x={c.x} y={c.y + 14 * on} s={1.15} f={f} silhouette={BLACK} hairStyle="afro" shadow={false} pose={on ? "stand" : "walk"} phase={f / 7} />
        <GlowEyes x={c.x} y={c.y + 14} s={1.15} o={lerp(f, [dur * 0.6, dur * 0.72], [0, 1])} />
        {on > 0 && (
          <text x={330} y={760} textAnchor="middle" fontFamily="Bebas Neue" fontSize={200} fill={RED} transform={`rotate(${-8 + Math.sin(f * 1.8) * 1.5} 330 700)`}>
            KNARZ
          </text>
        )}
      </g>
      <Dark o={0.16} />
    </Stage>
  );
};

/* 12 – "Ich versuche, ganz leise zu atmen."  Hand vor dem Mund, Schatten zieht am Schrank vorbei */
const Z12: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.14} portrait>
    <Closet id="z12" shade={lerp(f, [dur * 0.2, dur], [0, 1])}>
      <path d="M40 1920 Q90 1130 540 1080 Q990 1130 1040 1920 Z" fill="#8a5ae0" />
      <rect x={450} y={930} width={180} height={200} rx={20} fill="#5e321c" />
      <g transform={`translate(${540 + Math.sin(f * 2.1) * 2.5} ${590 + Math.sin(f / 9) * 6}) scale(3.7)`}>
        <Head skin="dark" hair="#140a14" hairStyle="afro" expr="shocked" look={-1 + 2 * lerp(f, [dur * 0.25, dur * 0.95], [0, 1])} f={1} />
        <g fill={HAND[0]} stroke="#4a2614" strokeWidth={1.6}>
          <path d="M44 140 L30 70 Q28 54 44 54 L70 60 L92 140 Z" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-38 + i * 2} y={20 + i * 13} width={82 - i * 3} height={14} rx={7} />
          ))}
        </g>
      </g>
    </Closet>
  </Stage>
);

/** Aufnahme-Anzeige auf dem Handy */
const Rec: React.FC<{ f: number; sec: number; hot?: boolean }> = ({ f, sec, hot }) => (
  <g>
    <circle cx={-190} cy={-470} r={30} fill={RED} opacity={f % 24 < 14 ? 1 : 0.25} />
    <text x={-140} y={-438} fontFamily="Bebas Neue" fontSize={92} fill="#eaf4ff">
      AUFNAHME
    </text>
    <text y={-130} textAnchor="middle" fontFamily="Bebas Neue" fontSize={300} fill={hot ? RED : "#eaf4ff"}>
      {mmss(sec)}
    </text>
    <Wave x={-240} y={360} w={450} h={300} p={1} n={20} live f={f} on={RED} />
    <circle cy={560} r={56} fill="none" stroke="#eaf4ff" strokeWidth={10} />
    <rect x={-24} y={536} width={48} height={48} rx={10} fill={RED} />
  </g>
);

/* 13 – "Auf meinem Handy läuft eine Aufnahme." */
const Z13: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.1} portrait>
    <Closet id="z13" />
    <Talk f={f}>
      <Rec f={f} sec={lerp(f, [0, dur], [7, 9.99])} />
    </Talk>
  </Stage>
);

/* 14 – "Sie ist schon elf Sekunden lang."  Bei 0:12 geht der Schrank auf */
const Z14: React.FC<SceneProps> = ({ f, dur }) => {
  const end = dur - 26;
  const sec = f < dur * 0.32 ? 10 : f < end ? 11 : 12;
  const o = ease(lerp(f, [end - 12, end], [0, 1]));
  const black = f > dur - 5 ? 1 : 0;
  return (
    <Stage f={f} dur={dur} zoom={0.14} portrait>
      <Closet id="z14" />
      {/* Spalt öffnet sich hinter dem Handy */}
      <g opacity={o}>
        <rect width={1080} height={1920} fill="#7fa4e8" opacity={0.85} />
        <Character x={540} y={2350} s={3.4} f={f} silhouette={BLACK} hairStyle="afro" shadow={false} />
        <GlowEyes x={540} y={2350} s={3.4} />
      </g>
      <g transform={`translate(0 ${o * 2000})`}>
        <Talk f={f}>
          <Rec f={f} sec={sec} hot={sec >= 11} />
        </Talk>
      </g>
      {sec === 12 && (
        <text x={540} y={1640} textAnchor="middle" fontFamily="Bebas Neue" fontSize={420} fill={RED}>
          0:12
        </text>
      )}
      <rect width={1080} height={1920} fill="#000" opacity={black} />
    </Stage>
  );
};

export const SCENES = [Z01, Z02, Z03, Z04, Z05, Z06, Z07, Z08, Z09, Z10, Z11, Z12, Z13, Z14];
