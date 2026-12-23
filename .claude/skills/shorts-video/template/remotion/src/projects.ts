/* Hier jedes neue Video eintragen. Beispiel:
import meinVideoTiming from "./timing/mein_video.json";
import { SCENES as MEIN_VIDEO } from "./scenes_mein_video";
  { id: "MeinVideo", timing: meinVideoTiming as Timing, scenes: MEIN_VIDEO, focus: [], portrait: true },
*/
import { Project, Timing } from "./Video";

export const PROJECTS: Project[] = [];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
type _T = Timing;
