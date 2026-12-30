import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type Word = { text: string; start: number; end: number };
type Phrase = { text: string; start: number; end: number };

/** Ein Wort pro Einblendung; jedes Wort bleibt stehen, bis das nächste kommt. */
const toPhrases = (words: Word[]): Phrase[] => {
  const out: Phrase[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    out.push({ text: cur.map((w) => w.text).join(" "), start: cur[0].start, end: cur[cur.length - 1].end });
    cur = [];
  };
  for (const w of words) {
    const len = cur.map((x) => x.text).join(" ").length + w.text.length + 1;
    void len;
    flush();
    cur.push(w);
  }
  flush();
  // Lücken schließen: Phrase bleibt stehen bis die nächste kommt (max. 0,6 s Pause)
  for (let i = 0; i < out.length - 1; i++) {
    const gap = out[i + 1].start - out[i].end;
    out[i].end = gap < 0.6 ? out[i + 1].start : out[i].end + 0.3;
  }
  return out;
};

/**
 * Wie im Vorbild: weiße Schrift mit Mischmodus "difference" (Buchstaben zeigen die
 * invertierten Hintergrundfarben). Einblendung: kurz leicht in die Breite gezogen,
 * setzt sich dann ruhig – ohne Bounce.
 */
export const Subtitles: React.FC<{ words: Word[]; top?: number }> = ({ words, top }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const phrases = useMemo(() => toPhrases(words), [words]);
  const t = frame / fps;
  const p = phrases.find((x) => t >= x.start && t < x.end);
  if (!p) return null;

  const local = frame - Math.round(p.start * fps);
  const k = interpolate(local, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  // leicht in die Breite gezogen -> setzt sich auf normale (schmale) Breite
  const sy = 1;
  const scaleX = 1.06 - 0.16 * k; // 1.06 -> 0.90

  const vertical = width < height;
  const base = vertical ? width * 0.22 : Math.min(width, height * 1.78) * 0.17;
  const size = Math.min(base, (width * 0.88) / Math.max(p.text.length * 0.37, 1));
  return (
    <AbsoluteFill style={{ justifyContent: top === undefined ? "center" : "flex-start", paddingTop: top, alignItems: "center", mixBlendMode: "difference" }}>
      <span
        style={{
          fontFamily: "Bebas Neue",
          fontSize: size,
          lineHeight: 1,
          color: "#ffffff",
          WebkitTextStroke: `${Math.max(size * 0.022, 1.5)}px #ffffff`,
          letterSpacing: size * 0.012,
          whiteSpace: "nowrap",
          display: "inline-block",
          transform: `scale(${scaleX}, ${sy})`,
          transformOrigin: "50% 50%",
        }}
      >
        {p.text}
      </span>
    </AbsoluteFill>
  );
};

/** Bis zu 3 Wörter, weiße Serifenschrift mit dunklem Rand, etwas unter der Mitte */
export const SerifSubtitles: React.FC<{ words: Word[] }> = ({ words }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const phrases = useMemo(() => {
    const out: Phrase[] = [];
    let cur: Word[] = [];
    words.forEach((w, i) => {
      cur.push(w);
      const next = words[i + 1];
      const len = cur.map((x) => x.text).join(" ").length;
      if (!next || /[.,!?:]$/.test(w.text) || cur.length >= 3 || len + next.text.length > 17) {
        out.push({ text: cur.map((x) => x.text).join(" "), start: cur[0].start, end: w.end });
        cur = [];
      }
    });
    for (let i = 0; i < out.length - 1; i++) out[i].end = Math.min(out[i + 1].start, out[i].end + 0.6);
    return out;
  }, [words]);
  const p = phrases.find((x) => t >= x.start && t < x.end);
  if (!p) return null;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 1105, width: "100%", textAlign: "center", fontFamily: "EB Garamond", fontWeight: 700, fontSize: 92, lineHeight: 1, color: "#fffdf4", WebkitTextStroke: "14px #100c08", paintOrder: "stroke fill", whiteSpace: "nowrap", filter: "drop-shadow(0 5px 8px rgba(0,0,0,0.6))" }}>{p.text}</div>
    </AbsoluteFill>
  );
};
