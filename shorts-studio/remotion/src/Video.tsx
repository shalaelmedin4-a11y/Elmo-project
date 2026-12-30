import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FocusX, ForceLandscape, Post, SceneProps } from "./kit";
import { useVideoConfig } from "remotion";
import { SerifSubtitles, Subtitles } from "./Subtitles";

export type Timing = {
  fps: number;
  duration: number;
  audio: string | null;
  music: string | null;
  words: { text: string; start: number; end: number }[];
  scenes: { start: number; end: number }[];
};

export type Project = {
  id: string;
  timing: Timing;
  scenes: React.FC<SceneProps>[];
  /** Hochformat: x-Mitte des Bildausschnitts pro Szene (1920er Raster) */
  focus: number[];
  /** Szenen sind nativ im Hochformat gezeichnet */
  portrait?: boolean;
  /** Ruhige Serifen-Untertitel (1-3 Wörter) ab dieser Szene statt der großen Einzelwörter */
  serifFrom?: number;
};

const SceneHost: React.FC<{ S: React.FC<SceneProps>; dur: number }> = ({ S, dur }) => {
  const f = useCurrentFrame();
  return <S f={f} dur={dur} />;
};

const PostHost: React.FC = () => <Post f={useCurrentFrame()} />;

export const Story: React.FC<{ project: Project }> = ({ project }) => {
  const T = project.timing;
  const fps = T.fps;
  const { width, height } = useVideoConfig();
  // Hochformat + Querformat-Szenen -> "alles sichtbar"-Layout
  const fit = width < height && !project.portrait;
  const FIT_TOP = Math.round(height * 0.2);
  return (
    <AbsoluteFill style={{ background: "#07021a" }}>
      {T.scenes.map((s, i) => {
        const from = Math.round(s.start * fps);
        const dur = Math.max(Math.round(s.end * fps) - from, 1);
        return (
          <Sequence key={i} from={from} durationInFrames={dur} layout="none">
            {fit ? (
              <AbsoluteFill>
                {/* Hintergrund: gleiche Szene vergrößert + unscharf */}
                <AbsoluteFill style={{ filter: "blur(28px) brightness(0.55) saturate(1.2)", transform: "scale(1.15)" }}>
                  <FocusX.Provider value={project.focus[i] ?? 960}>
                    <SceneHost S={project.scenes[i % project.scenes.length]} dur={dur} />
                  </FocusX.Provider>
                </AbsoluteFill>
                {/* Vordergrund: komplette Szene in voller Breite */}
                <div style={{ position: "absolute", left: 0, top: FIT_TOP, width, height: (width * 9) / 16, boxShadow: "0 0 60px rgba(0,0,0,0.5)", overflow: "hidden" }}>
                  <ForceLandscape.Provider value={true}>
                    <SceneHost S={project.scenes[i % project.scenes.length]} dur={dur} />
                  </ForceLandscape.Provider>
                </div>
              </AbsoluteFill>
            ) : (
              <AbsoluteFill>
                <FocusX.Provider value={project.focus[i] ?? 960}>
                  <SceneHost S={project.scenes[i % project.scenes.length]} dur={dur} />
                </FocusX.Provider>
              </AbsoluteFill>
            )}
          </Sequence>
        );
      })}
      <PostHost />
      {project.serifFrom !== undefined ? <SerifSubtitles words={T.words.filter((w) => w.start >= T.scenes[project.serifFrom!].start)} /> : <Subtitles words={T.words} top={fit ? Math.round(FIT_TOP + (width * 9) / 16 + height * 0.06) : undefined} />}
      {T.audio && <Audio src={staticFile(T.audio)} />}
      {T.music && <Audio src={staticFile(T.music)} volume={0.1} loop />}
    </AbsoluteFill>
  );
};
