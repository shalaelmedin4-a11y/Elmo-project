import React from "react";
import { Composition, Still, continueRender, delayRender, staticFile } from "remotion";
import { Story } from "./Video";
import { PROJECTS } from "./projects";
import { Banner, PfpA, PfpC } from "./pfp";

const handle = delayRender("Schriften laden");
const FONTS = [["Bebas Neue", "BebasNeue-Regular.ttf"], ["Patrick Hand", "PatrickHand.woff2"], ["EB Garamond", "EBGaramond-Bold.woff2"]];
Promise.all(FONTS.map(([name, file]) => new FontFace(name, `url(${staticFile(file)})`).load().then((x) => document.fonts.add(x))))
  .then(() => continueRender(handle))
  .catch(() => continueRender(handle));

// Szenen sind Funktionen und lassen sich nicht als Props serialisieren -> eine Komponente pro Projekt.
const COMPONENTS = Object.fromEntries(PROJECTS.map((p) => [p.id, () => <Story project={p} />]));

// Pro Projekt: <Id>Vertical (1080x1920) – alle Videos sind nativ im Hochformat gezeichnet.
export const RemotionRoot: React.FC = () => (
  <>
    <Still id="PfpA" component={PfpA} width={1080} height={1080} />
    <Still id="PfpC" component={PfpC} width={1080} height={1080} />
    <Still id="Banner" component={Banner} width={2560} height={1440} defaultProps={{ line1: "Wo wirst du", line2: "diesmal geboren?", sub: "Gruselgeschichten aus aller Welt" }} />
    {PROJECTS.map((p) => {
      const frames = Math.ceil(p.timing.duration * p.timing.fps);
      return <Composition key={p.id} id={p.id + "Vertical"} component={COMPONENTS[p.id]} durationInFrames={frames} fps={p.timing.fps} width={1080} height={1920} />;
    })}
  </>
);
