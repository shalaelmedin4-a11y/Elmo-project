import React from "react";
import { Composition, continueRender, delayRender, staticFile } from "remotion";
import { Story } from "./Video";
import { PROJECTS } from "./projects";

const handle = delayRender("Bebas Neue laden");
const font = new FontFace("Bebas Neue", `url(${staticFile("BebasNeue-Regular.ttf")})`);
font
  .load()
  .then(() => {
    document.fonts.add(font);
    continueRender(handle);
  })
  .catch(() => continueRender(handle));

// Szenen sind Funktionen und lassen sich nicht als Props serialisieren -> eine Komponente pro Projekt.
const COMPONENTS = Object.fromEntries(PROJECTS.map((p) => [p.id, () => <Story project={p} />]));

// Pro Projekt: <Id>Vertical (1080x1920) – alle Videos sind nativ im Hochformat gezeichnet.
export const RemotionRoot: React.FC = () => (
  <>
    {PROJECTS.map((p) => {
      const frames = Math.ceil(p.timing.duration * p.timing.fps);
      return <Composition key={p.id} id={p.id + "Vertical"} component={COMPONENTS[p.id]} durationInFrames={frames} fps={p.timing.fps} width={1080} height={1920} />;
    })}
  </>
);
