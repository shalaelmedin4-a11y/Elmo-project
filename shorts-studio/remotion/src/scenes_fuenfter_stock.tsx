/* Der fünfte Stock – Horrorgeschichte, nativ im Hochformat (1080x1920). */
import React from "react";
import { Character, Glow, Mug, SceneProps, Stage, Stars, ease, lerp } from "./kit";
import { Grad } from "./helpers_portrait";
import { Dark } from "./scenes_klassenfoto";
import { GlowEyes, Phone } from "./scenes_licht_2347";

type P = React.ComponentProps<typeof Character>;
const BEN: Partial<P> = { skin: "light", hair: "#b5482a", hairStyle: "short", shirt: "#3a6ad8", pants: "#262a44" };
const MUM: Partial<P> = { skin: "light", hair: "#8a3a22", hairStyle: "long", shirt: "#3f9a6a", pants: "#3a2f4a" };
const BLACK = "#05060d";
const RED = "#ff4038";

/** Mutter; evil 0..1 = schwarze Augen und zu breites Lächeln */
const Mum: React.FC<Partial<P> & { evil?: number }> = ({ evil = 0, x = 0, y = 0, s = 1, ...p }) => (
  <g>
    <Character x={x} y={y} s={s} shadow={false} {...MUM} {...p} />
    {evil > 0 && (
      <g transform={`translate(${x} ${y - 540 * s}) scale(${s * 1.22})`} opacity={evil}>
        {[-27, 27].map((d) => (
          <g key={d}>
            <ellipse cx={d} cy={-10} rx={18} ry={22} fill={BLACK} />
            <circle cx={d + 3} cy={-13} r={2.6} fill="#fff" />
          </g>
        ))}
        <path d="M-46 14 Q0 84 46 14 Q0 44 -46 14 Z" fill="#fff" stroke="#5a1020" strokeWidth={5} strokeLinejoin="round" />
      </g>
    )}
  </g>
);

const Floor: React.FC<{ x: number; y: number; k?: number; t: string; o?: number }> = ({ x, y, k = 1, t, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <Glow x={0} y={0} r={150} color={RED} o={0.4 * o} big />
    <rect x={-120} y={-90} width={240} height={180} rx={22} fill="#0c0608" stroke="#4a4e5c" strokeWidth={12} />
    <text y={66} textAnchor="middle" fontFamily="Bebas Neue" fontSize={186} fill={RED} opacity={o}>
      {t}
    </text>
  </g>
);

/* ---------- Flur in die Tiefe ---------- */
const Corridor: React.FC<{ f: number; dim?: number }> = ({ f, dim = 0 }) => {
  const fl = f % 47 < 3 || f % 71 < 2 ? 0.45 : 1;
  const sideDoor = (l: boolean, a: number, b: number) => {
    // a,b = Tiefe 0..1; Wand läuft von x=0 nach 380 bzw. 1080 nach 700
    const X = (t: number) => (l ? 380 * t : 1080 - 380 * t);
    const top = (t: number) => 420 + t * 330;
    const bot = (t: number) => 1920 - t * 720;
    const m = (a + b) / 2;
    return (
      <g key={`${l}${a}`}>
        <path d={`M${X(a)} ${top(a)} L${X(b)} ${top(b)} L${X(b)} ${bot(b)} L${X(a)} ${bot(a)} Z`} fill="#6a3f2a" stroke="#3d2417" strokeWidth={12} />
        <rect x={X(m) - 34 * (1.3 - m)} y={top(m) + 130 * (1.3 - m)} width={68 * (1.3 - m)} height={34 * (1.3 - m)} fill="#e8d9a8" />
        <circle cx={X(l ? b - 0.03 : a + 0.03)} cy={(top(m) + bot(m)) / 2} r={11 * (1.4 - m)} fill="#d8b050" />
      </g>
    );
  };
  return (
    <g>
      <rect width={1080} height={1920} fill="#5c6b4c" />
      <path d="M0 0 H1080 L700 640 H380 Z" fill="#8a8f78" />
      <path d="M0 0 L380 640 V1200 L0 1920 Z" fill="#66774f" />
      <path d="M1080 0 L700 640 V1200 L1080 1920 Z" fill="#56663f" />
      <path d="M380 1200 H700 L1080 1920 H0 Z" fill="#4a3a30" />
      <path d="M450 1200 H630 L820 1920 H260 Z" fill="#8a2f34" />
      {[0.05, 0.5].map((a) => sideDoor(true, a, a + 0.3))}
      {[0.05, 0.5].map((a) => sideDoor(false, a, a + 0.3))}
      <rect x={380} y={640} width={320} height={560} fill="#4c5b3c" />
      <rect x={450} y={760} width={180} height={440} fill="#6a3f2a" stroke="#3d2417" strokeWidth={10} />
      <circle cx={608} cy={990} r={9} fill="#d8b050" />
      <path d="M470 190 H610 L590 270 H490 Z" fill="#fff4c8" opacity={fl} />
      <Glow x={540} y={260} r={330} color="#fff0b0" o={0.45 * fl} big />
      <rect width={1080} height={1920} fill="#050a10" opacity={dim + (1 - fl) * 0.3} />
    </g>
  );
};

/* ---------- Aufzug von innen ---------- */
const Lift: React.FC<{ f: number; id: string; open: number; floor: string; children?: React.ReactNode }> = ({ id, open, floor, children }) => (
  <g>
    <Grad id={id} a="#5a6274" b="#343a4a" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={i * 200 - 20} width={8} height={1920} fill="#fff" opacity={0.06} />
    ))}
    <rect x={150} y={330} width={780} height={1270} fill="#20242f" />
    <defs>
      <clipPath id={id + "d"}>
        <rect x={190} y={370} width={700} height={1230} />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id}d)`}>
      <g transform="translate(140 300) scale(0.74)">{children}</g>
      {[0, 1].map((r) => (
        <g key={r} transform={`translate(${(r ? 1 : -1) * 350 * open} 0)`}>
          <rect x={r ? 540 : 190} y={370} width={350} height={1230} fill={r ? "#8a93a6" : "#98a1b4"} />
          <rect x={r ? 540 : 520} y={370} width={20} height={1230} fill="#000" opacity={0.18} />
          <path d={`M${r ? 620 : 270} 420 V1560`} stroke="#fff" strokeWidth={40} opacity={0.12} />
        </g>
      ))}
    </g>
    <rect y={1600} width={1080} height={320} fill="#1c202b" />
    <Floor x={540} y={200} t={floor} />
  </g>
);

/* ---------- Flurwand frontal ---------- */
const Wall: React.FC<{ w?: number; dark?: boolean }> = ({ w = 1080, dark }) => (
  <g>
    <rect x={-300} y={-100} width={w + 600} height={1700} fill={dark ? "#3c4836" : "#66774f"} />
    {Array.from({ length: Math.ceil((w + 600) / 90) }).map((_, i) => (
      <rect key={i} x={-300 + i * 90} y={-100} width={36} height={1300} fill="#000" opacity={0.06} />
    ))}
    <rect x={-300} y={1130} width={w + 600} height={470} fill={dark ? "#2c241f" : "#5a4030"} />
    <rect x={-300} y={1110} width={w + 600} height={28} fill={dark ? "#43362c" : "#7a5840"} />
    <rect x={-300} y={1600} width={w + 600} height={420} fill={dark ? "#241a1c" : "#8a2f34"} />
  </g>
);

const DoorF: React.FC<{ x: number; open?: number; light?: number; name?: string; feet?: boolean; children?: React.ReactNode; id: string }> = ({ x, open = 0, light = 0, name = "BEN", feet, children, id }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-262} y={270} width={524} height={1332} fill="#3d2417" />
    <defs>
      <clipPath id={"df" + id}>
        <rect x={-226} y={306} width={452} height={1294} />
      </clipPath>
    </defs>
    <rect x={-226} y={306} width={452} height={1294} fill={light > 0 ? "#ffcf70" : "#0a0806"} />
    <g clipPath={`url(#df${id})`}>{children}</g>
    <g transform={`translate(-226 0) scale(${1 - open} 1)`}>
      <rect y={306} width={452} height={1280} fill="#7a4a30" />
      <rect x={50} y={760} width={352} height={330} rx={8} fill="#6a3f28" />
      <rect x={50} y={1160} width={352} height={340} rx={8} fill="#6a3f28" />
      <rect x={96} y={470} width={260} height={130} rx={12} fill="#e8d9a8" stroke="#b89a50" strokeWidth={8} />
      <text x={226} y={574} textAnchor="middle" fontFamily="Bebas Neue" fontSize={118} fill="#2a1a14" letterSpacing={6}>
        {name}
      </text>
      <circle cx={226} cy={680} r={20} fill="#2a1a14" stroke="#d8b050" strokeWidth={8} />
      <circle cx={408} cy={980} r={26} fill="#d8b050" />
    </g>
    {light > 0 && open === 0 && (
      <g>
        <Glow x={0} y={1600} r={240} color="#ffcf70" o={0.6 * light} big />
        <rect x={-226} y={1584} width={452} height={18} fill="#ffe6a0" opacity={light} />
        {feet && [-70, 50].map((d) => <rect key={d} x={d} y={1582} width={66} height={22} fill="#1a0f08" />)}
      </g>
    )}
  </g>
);

/* ---------- Szenen ---------- */

/* 1 – "Unser Haus hat nur vier Stockwerke." */
const F01: React.FC<SceneProps> = ({ f, dur }) => {
  const n = Math.min(4, Math.floor(lerp(f, [6, dur * 0.72], [1, 4.99])));
  return (
    <Stage f={f} dur={dur} zoom={0.03} portrait>
      <Grad id="f1" a="#070b22" b="#33406e" />
      <Stars f={f} n={60} h={700} seed="f1" />
      <circle cx={880} cy={210} r={80} fill="#e9f0ff" />
      <rect x={170} y={330} width={740} height={1360} fill="#6e4a48" />
      <rect x={140} y={290} width={800} height={56} fill="#4a2f34" />
      <rect x={760} y={330} width={150} height={1360} fill="#000" opacity={0.18} />
      {[4, 3, 2, 1].map((fl, r) => {
        const on = fl <= n;
        const y = 410 + r * 300;
        return (
          <g key={fl}>
            {[250, 490, 730].map((x, c) => (
              <g key={x}>
                {on && <Glow x={x + 55} y={y + 85} r={100} color="#ffcf70" o={0.35} />}
                <rect x={x - 10} y={y - 10} width={130} height={190} fill="#3a2428" />
                {fl === 1 && c === 1 ? (
                  <rect x={x - 10} y={y} width={130} height={380} fill="#2a1a20" />
                ) : (
                  <g>
                    <rect x={x} y={y} width={110} height={170} fill={on ? "#ffcf70" : "#141a34"} />
                    <path d={`M${x + 55} ${y} V${y + 170} M${x} ${y + 80} H${x + 110}`} stroke="#3a2428" strokeWidth={8} />
                  </g>
                )}
              </g>
            ))}
            <text x={82} y={y + 130} textAnchor="middle" fontFamily="Bebas Neue" fontSize={150} fill={on ? RED : "#4a5078"}>
              {fl}
            </text>
          </g>
        );
      })}
      <rect y={1690} width={1080} height={230} fill="#141a30" />
      <rect y={1690} width={1080} height={16} fill="#2c355a" />
    </Stage>
  );
};

/* 2 – "Trotzdem hielt der Aufzug gestern Nacht im fünften." */
const F02: React.FC<SceneProps> = ({ f, dur }) => {
  const n = Math.min(5, Math.floor(lerp(f, [0, dur * 0.76], [2, 5.01])));
  const stop = f > dur * 0.76 ? Math.exp(-(f - dur * 0.76) / 4) : 0;
  return (
    <Stage f={f} dur={dur} zoom={0.1} portrait>
      <g transform={`translate(0 ${Math.sin(f * 1.3) * 2 + Math.sin(f * 2.4) * 16 * stop})`}>
        <Lift f={f} id="f2" open={0} floor={String(n)} />
        <Character x={540} y={2130} s={1.45} f={f} back shadow={false} {...BEN} />
      </g>
      <Dark o={0.1 + 0.25 * stop} />
    </Stage>
  );
};

/* 3 – "Die Türen gingen auf und der Flur sah aus wie unserer." */
const F03: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.16} portrait>
    <Lift f={f} id="f3" open={ease(lerp(f, [4, dur * 0.42], [0, 1]))} floor="5">
      <Corridor f={f} />
    </Lift>
    <Character x={540} y={2130} s={1.45} f={f} back shadow={false} {...BEN} />
    <Dark o={0.08} />
  </Stage>
);

/* 4 – "Nur stand auf jedem Klingelschild mein Name."  Fahrt an den Türen vorbei */
const F04: React.FC<SceneProps> = ({ f, dur }) => {
  const x = ease(lerp(f, [0, dur * 0.9], [0, 1])) * 1360;
  return (
    <Stage f={f} dur={dur} zoom={0.05} portrait>
      <g transform={`translate(${-x} 0)`}>
        <Wall w={2500} />
        {[540, 1220, 1900].map((d, i) => (
          <DoorF key={d} x={d} id={"f4" + i} />
        ))}
      </g>
      <g transform="translate(540 0)">
        <Character x={-220} y={1890} s={1.1} f={f} pose="walk" phase={f / 4} expr="worried" look={1} lookY={-0.5} {...BEN} />
      </g>
      <Dark o={0.22} />
    </Stage>
  );
};

/* 5 – "Hinter einer Tür hörte ich meine Mutter lachen." */
const F05: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.09} portrait>
    <Wall dark />
    <DoorF x={680} id="f5" light={1} />
    {["HA", "HA", "HA"].map((t, i) => {
      const o = lerp(f, [dur * (0.4 + i * 0.13), dur * (0.46 + i * 0.13)], [0, 1]);
      return (
        <text key={i} x={560 + i * 130} y={250 - i * 34 + Math.sin(f / 3 + i) * 6} textAnchor="middle" fontFamily="Bebas Neue" fontSize={120 + i * 26} fill="#ffe08a" opacity={o} transform={`rotate(${-8 + i * 8} ${560 + i * 130} 250)`}>
          {t}
        </text>
      );
    })}
    <Character x={300} y={1810} s={1.2} f={f} rot={5} expr={f > dur * 0.4 ? "shocked" : "worried"} look={1} armR={{ s: 74, e: 20 }} {...BEN} />
    <Dark o={0.2} />
  </Stage>
);

/* 6 – "Sie rief, dass das Essen fertig ist."  Türspion, Schatten unter der Tür */
const F06: React.FC<SceneProps> = ({ f, dur }) => {
  const eye = lerp(f, [dur * 0.5, dur * 0.62], [0, 1]);
  return (
    <Stage f={f} dur={dur} zoom={0.16} portrait>
      <Wall dark />
      <DoorF x={540} id="f6" light={0.85 + 0.15 * Math.sin(f / 6)} feet />
      <Dark o={0.32} />
      <Glow x={540} y={680} r={70} color="#ffcf70" o={0.7} />
      <circle cx={540} cy={680} r={24} fill="#ffe6a0" />
      <g opacity={eye}>
        <circle cx={540} cy={680} r={24} fill="#fff" />
        <circle cx={540 + Math.sin(f / 7) * 6} cy={680} r={15} fill={BLACK} />
      </g>
      {/* Essensdampf kriecht unter der Tür hervor */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${380 + i * 110} 1640 q${-40 + 20 * Math.sin(f / 12 + i)} -70 0 -140 q40 -70 0 -140`} stroke="#fff" strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.14 + 0.08 * Math.sin(f / 9 + i)} />
      ))}
    </Stage>
  );
};

/* 7 – "Da vibrierte mein Handy." */
const F07: React.FC<SceneProps> = ({ f, dur }) => {
  const j = f % 20 < 12 ? Math.sin(f * 2.6) * 7 : 0;
  return (
    <Stage f={f} dur={dur} zoom={0.12} portrait>
      <Corridor f={f} dim={0.35} />
      <Character x={540} y={1880} s={2.35} f={f} shadow={false} expr="shocked" lookY={1} {...BEN} armL={{ s: 20, e: -110 }} armR={{ s: 20, e: -110 }} />
      <Dark o={0.35} />
      <Glow x={540} y={1330} r={330} color="#7fc4ff" o={0.5} big />
      <g transform={`translate(${540 + j} 1330) rotate(${j * 0.5})`}>
        <rect x={-84} y={-150} width={168} height={300} rx={26} fill="#07080f" stroke="#3a4a6a" strokeWidth={6} />
        {[-1, 1].map((d) =>
          [0, 1].map((i) => <path key={`${d}${i}`} d={`M${d * (130 + i * 46)} ${-90 - i * 20} q${d * 34} ${90 + i * 20} 0 ${180 + i * 40}`} stroke="#a8dcff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={j ? 0.8 - i * 0.3 : 0.1} />),
        )}
      </g>
    </Stage>
  );
};

/* 8 – "Meine Mutter schrieb, dass sie noch auf der Arbeit ist." */
const F08: React.FC<SceneProps> = ({ f, dur }) => {
  const a = ease(lerp(f, [4, 16], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.1} portrait>
      <Grad id="f8" a="#0a120c" b="#26301f" />
      <Phone f={f} buzz={f < 20} sleeve="#3a6ad8">
        <text y={-430} textAnchor="middle" fontFamily="Bebas Neue" fontSize={130} fill="#eaf4ff">
          00:14
        </text>
        <g transform={`translate(0 ${-370 - (1 - a) * 60})`} opacity={a}>
          <rect x={-270} width={540} height={330} rx={36} fill="#eaf4ff" />
          <text x={-236} y={74} fontFamily="Bebas Neue" fontSize={62} fill="#2f8a58">
            MAMA
          </text>
          <text x={-236} y={176} fontFamily="Bebas Neue" fontSize={94} fill="#141a30">
            BIN NOCH AUF
          </text>
          <text x={-236} y={280} fontFamily="Bebas Neue" fontSize={94} fill="#b3202c">
            DER ARBEIT.
          </text>
        </g>
      </Phone>
    </Stage>
  );
};

/* 9 – "Dann ging die Tür langsam auf." */
const F09: React.FC<SceneProps> = ({ f, dur }) => {
  const o = ease(lerp(f, [dur * 0.1, dur * 0.95], [0, 0.72]));
  return (
    <Stage f={f} dur={dur} zoom={0.2} portrait>
      <Wall dark />
      <Dark o={0.35} />
      <Glow x={600} y={1000} r={430} color="#ffb84a" o={0.55 * Math.min(1, o * 2)} big />
      <DoorF x={540} id="f9" light={1} open={Math.max(o, 0.02)}>
        <Character x={80} y={1610} s={1.62} f={f} silhouette={BLACK} hairStyle="long" shadow={false} />
      </DoorF>
      <GlowEyes x={620} y={1610} s={1.62} o={lerp(f, [dur * 0.68, dur * 0.8], [0, 1])} />
    </Stage>
  );
};

/* 10 – "Ich rannte zurück und drückte immer wieder auf die Drei." */
const F10: React.FC<SceneProps> = ({ f, dur }) => {
  const cut = Math.round(dur * 0.36);
  if (f < cut)
    return (
      <Stage f={f} dur={cut} zoom={0.08} portrait>
        <Corridor f={f} dim={0.15} />
        <Mum x={420} y={1230 + f * 1.2} s={0.75 + f * 0.002} f={f} evil={1} pose="walk" phase={f / 4} />
        <Character x={740} y={1590 + f * 2} s={1.55 + f * 0.006} f={f} pose="run" phase={f / 2.2} expr="shocked" {...BEN} />
        <Dark o={0.16} />
      </Stage>
    );
  const g = f - cut;
  const p = g % 9 < 4 ? 1 : 0;
  return (
    <Stage f={g} dur={dur - cut} zoom={0.12} portrait>
      <Grad id="f10" a="#5a6274" b="#2c3240" />
      <rect x={250} y={90} width={580} height={1660} rx={40} fill="#a3acbe" />
      <rect x={250} y={90} width={580} height={1660} rx={40} fill="none" stroke="#6a7386" strokeWidth={14} />
      <Floor x={540} y={220} k={0.85} t="5" />
      {[4, 3, 2, 1].map((n, i) => {
        const y = [470, 730, 1180, 1430][i];
        const act = n === 3;
        return (
          <g key={n} transform={`translate(540 ${y}) scale(${act && p ? 0.93 : 1})`}>
            {act && <Glow x={0} y={0} r={170} color="#ffb03a" o={0.3 + 0.5 * p} />}
            <circle r={116} fill={act ? "#ffb84a" : "#dfe4ee"} stroke="#5a6274" strokeWidth={14} />
            <text y={60} textAnchor="middle" fontFamily="Bebas Neue" fontSize={170} fill="#20242f">
              {n}
            </text>
          </g>
        );
      })}
      <g transform={`translate(${650 - p * 26} ${800 - p * 26})`}>
        <path d="M300 420 L620 860" stroke="#3a6ad8" strokeWidth={210} strokeLinecap="round" />
        <path d="M150 220 L320 440" stroke="#ffc9a8" strokeWidth={190} strokeLinecap="round" />
        <path d="M0 10 L150 210" stroke="#ffc9a8" strokeWidth={74} strokeLinecap="round" />
        <path d="M250 130 L190 260 M300 190 L250 320" stroke="#f0a07f" strokeWidth={16} strokeLinecap="round" opacity={0.7} />
        <ellipse cx={-8} cy={0} rx={18} ry={24} transform="rotate(-38)" fill="#ffe6da" />
      </g>
      <Dark o={0.12} />
    </Stage>
  );
};

/* Wohnung */
const Flat: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <Grad id={id} a="#f0b878" b="#e08a5a" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 124 + 30} width={50} height={1600} fill="#fff" opacity={0.07} />
    ))}
    <rect y={1560} width={1080} height={360} fill="#8a5434" />
    <rect y={1545} width={1080} height={22} fill="#b87848" />
  </g>
);

/* 11 – "Endlich war ich wieder in unserer Wohnung." */
const F11: React.FC<SceneProps> = ({ f, dur }) => {
  const c = ease(lerp(f, [0, dur * 0.25], [0.8, 0]));
  return (
    <Stage f={f} dur={dur} zoom={0.08} portrait>
      <Flat id="f11" />
      <Glow x={540} y={200} r={420} color="#fff0b0" o={0.6} big />
      <g transform="translate(0 -40)">
        <rect x={250} y={250} width={580} height={1352} fill="#c88a58" />
        <rect x={290} y={290} width={500} height={1312} fill="#1a1a14" />
        <g transform={`translate(290 0) scale(${1 - c} 1)`}>
          <rect y={290} width={500} height={1312} fill="#f4e6cc" />
          <rect x={60} y={350} width={380} height={480} rx={10} fill="#e4d0ac" />
          <rect x={60} y={900} width={380} height={620} rx={10} fill="#e4d0ac" />
          <circle cx={446} cy={960} r={24} fill="#c89a3a" />
        </g>
      </g>
      <rect x={60} y={430} width={150} height={190} rx={8} fill="#fff" />
      <path d="M78 600 l40 -70 l30 40 l20 -24 l24 54 Z" fill="#6ab0a0" />
      <path d="M880 520 H1040" stroke="#8a5434" strokeWidth={20} strokeLinecap="round" />
      <path d="M910 530 Q890 760 900 830 H1010 Q1020 760 990 530 Z" fill="#4a7ac0" />
      <Character x={540} y={1770} s={1.9} f={f} expr={f < dur * 0.45 ? "worried" : "happy"} {...BEN} />
      <path d={`M712 ${640 + f * 0.8} q-16 24 0 40 q16 -16 0 -40 Z`} fill="#bfe4ff" opacity={f < dur * 0.6 ? 0.9 : 0} />
    </Stage>
  );
};

/* 12 – "Meine Mutter saß am Tisch und hatte schon gekocht." */
const F12: React.FC<SceneProps> = ({ f, dur }) => (
  <Stage f={f} dur={dur} zoom={0.12} portrait>
    <Flat id="f12" />
    <path d="M540 0 V210" stroke="#5a3a2a" strokeWidth={10} />
    <path d="M400 320 Q540 100 680 320 Z" fill="#d8433f" />
    <Glow x={540} y={420} r={380} color="#fff0b0" o={0.65} big />
    <rect x={70} y={420} width={230} height={330} fill="#24306a" stroke="#fff4e0" strokeWidth={18} />
    <path d="M185 420 V750" stroke="#fff4e0" strokeWidth={12} />
    <rect x={790} y={470} width={230} height={24} fill="#8a5434" />
    <rect x={815} y={390} width={50} height={80} rx={8} fill="#3f9a6a" />
    <rect x={885} y={370} width={44} height={100} rx={8} fill="#f0c04a" />
    <rect x={945} y={400} width={54} height={70} rx={8} fill="#d8433f" />
    <Mum x={540} y={1530} s={1.55} f={1} expr="happy" armL={{ s: 30, e: -60 }} armR={{ s: 30, e: -60 }} />
    <rect y={1290} width={1080} height={64} fill="#b87848" />
    <path d="M0 1354 H1080 V1500 Q900 1440 720 1500 Q540 1440 360 1500 Q180 1440 0 1500 Z" fill="#f6eede" />
    <rect x={90} y={1500} width={60} height={420} fill="#8a5434" />
    <rect x={930} y={1500} width={60} height={420} fill="#8a5434" />
    <path d="M250 1130 H510 L486 1290 H274 Z" fill="#4a5a7a" />
    <rect x={232} y={1112} width={296} height={26} rx={12} fill="#6a7c9e" />
    {[310, 380, 450].map((x, i) => (
      <path key={x} d={`M${x} 1100 q-26 -40 0 -80 q26 -40 0 -80`} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.4 + 0.2 * Math.sin(f / 8 + i * 2)} transform={`translate(0 ${-((f + i * 11) % 34)})`} />
    ))}
    <ellipse cx={740} cy={1282} rx={150} ry={26} fill="#fff" />
    <ellipse cx={740} cy={1268} rx={92} ry={22} fill="#e07a3a" />
    <Mug x={960} y={1290} s={1.2} f={f} />
  </Stage>
);

/* 13 – "Ich schaute noch einmal zurück in den Flur."  Vom Flur aus gesehen, sie steht hinter mir */
const F13: React.FC<SceneProps> = ({ f, dur }) => {
  const e = ease(lerp(f, [dur * 0.45, dur * 0.7], [0, 1]));
  return (
    <Stage f={f} dur={dur} zoom={0.1} portrait>
      <Wall dark />
      <rect x={210} y={170} width={660} height={1432} fill="#3d2417" />
      <rect x={250} y={210} width={580} height={1392} fill="#f0b070" />
      <defs>
        <clipPath id="f13c">
          <rect x={250} y={210} width={580} height={1392} />
        </clipPath>
      </defs>
      <g clipPath="url(#f13c)">
        <Glow x={540} y={420} r={360} color="#fff0b0" o={0.5} big />
        <Mum x={680} y={1580} s={1.72} f={1} expr="neutral" evil={e} />
      </g>
      <rect x={250} y={210} width={580} height={1392} fill="#0a0610" opacity={0.15 + 0.35 * e} />
      <Character x={400} y={1850} s={1.14} f={f} expr="worried" look={-1} {...BEN} />
      <rect x={870} y={470} width={170} height={100} rx={10} fill="#e8d9a8" stroke="#b89a50" strokeWidth={7} />
      <text x={955} y={550} textAnchor="middle" fontFamily="Bebas Neue" fontSize={88} fill="#2a1a14">
        BEN
      </text>
      <Dark o={0.12} />
    </Stage>
  );
};

/* 14 – "Über dem Aufzug stand immer noch eine Fünf." */
const F14: React.FC<SceneProps> = ({ f, dur }) => {
  const t = ease(lerp(f, [dur * 0.2, dur * 0.75], [0, 1]));
  const fl = f % 23 < 2 ? 0.25 : 1;
  const off = f > dur * 0.84 ? 1 : 0;
  const fade = lerp(f, [dur - 8, dur - 1], [0, 1]);
  const z = 1 + t * 0.75;
  return (
    <Stage f={f} dur={dur} zoom={0.02} portrait>
      <g transform={`translate(540 ${460 + 60 * t}) scale(${z}) translate(-540 -460)`}>
        <Wall dark />
        <rect x={190} y={640} width={700} height={962} fill="#2a2e3a" />
        <rect x={230} y={680} width={305} height={922} fill="#8a93a6" />
        <rect x={545} y={680} width={305} height={922} fill="#7c8598" />
        <rect x={930} y={1040} width={70} height={130} rx={12} fill="#c0c6d4" />
        <circle cx={965} cy={1105} r={20} fill="#ffb84a" />
        <Dark o={0.35} />
        <Floor x={540} y={440} k={1.45} t="5" o={off ? 1 : fl} />
      </g>
      <Dark o={off * 0.55} c="#000" />
      <rect width={1080} height={1920} fill="#000" opacity={fade} />
    </Stage>
  );
};

export const SCENES = [F01, F02, F03, F04, F05, F06, F07, F08, F09, F10, F11, F12, F13, F14];
