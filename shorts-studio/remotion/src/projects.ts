/* Hier jedes neue Video eintragen. Beispiel:
import meinVideoTiming from "./timing/mein_video.json";
import { SCENES as MEIN_VIDEO } from "./scenes_mein_video";
  { id: "MeinVideo", timing: meinVideoTiming as Timing, scenes: MEIN_VIDEO, focus: [], portrait: true },
*/
import { Project, Timing } from "./Video";
import licht2347Timing from "./timing/licht_2347.json";
import { SCENES as LICHT_2347 } from "./scenes_licht_2347";

export const PROJECTS: Project[] = [
  { id: "Licht2347", timing: licht2347Timing as Timing, scenes: LICHT_2347, focus: [], portrait: true },
];
