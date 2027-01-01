/* Hier jedes neue Video eintragen. Beispiel:
import meinVideoTiming from "./timing/mein_video.json";
import { SCENES as MEIN_VIDEO } from "./scenes_mein_video";
  { id: "MeinVideo", timing: meinVideoTiming as Timing, scenes: MEIN_VIDEO, focus: [], portrait: true },
*/
import { Project, Timing } from "./Video";
import licht2347Timing from "./timing/licht_2347.json";
import { SCENES as LICHT_2347 } from "./scenes_licht_2347";
import klassenfotoTiming from "./timing/klassenfoto.json";
import { SCENES as KLASSENFOTO } from "./scenes_klassenfoto";
import spiegelbildTiming from "./timing/spiegelbild.json";
import { SCENES as SPIEGELBILD } from "./scenes_spiegelbild";
import fuenfterStockTiming from "./timing/fuenfter_stock.json";
import { SCENES as FUENFTER_STOCK } from "./scenes_fuenfter_stock";
import zwoelfSekundenTiming from "./timing/zwoelf_sekunden.json";
import { SCENES as ZWOELF_SEKUNDEN } from "./scenes_zwoelf_sekunden";
import schneemannTiming from "./timing/schneemann.json";
import { SCENES as SCHNEEMANN } from "./scenes_schneemann";
import letzterBusTiming from "./timing/letzter_bus.json";
import { SCENES as LETZTER_BUS } from "./scenes_letzter_bus";
import babyfonTiming from "./timing/babyfon.json";
import { SCENES as BABYFON } from "./scenes_babyfon";
import puppenhausTiming from "./timing/puppenhaus.json";
import { SCENES as PUPPENHAUS } from "./scenes_puppenhaus";
import torajaTiming from "./timing/toraja.json";
import { SCENES as TORAJA } from "./scenes_toraja";
import togoTiming from "./timing/togo.json";
import { SCENES as TOGO } from "./scenes_togo";
import albanienTiming from "./timing/albanien.json";
import { SCENES as ALBANIEN } from "./scenes_albanien";
import tunesienTiming from "./timing/tunesien.json";
import { SCENES as TUNESIEN } from "./scenes_tunesien";

export const PROJECTS: Project[] = [
  { id: "Licht2347", timing: licht2347Timing as Timing, scenes: LICHT_2347, focus: [], portrait: true },
  { id: "Klassenfoto", timing: klassenfotoTiming as Timing, scenes: KLASSENFOTO, focus: [], portrait: true },
  { id: "Spiegelbild", timing: spiegelbildTiming as Timing, scenes: SPIEGELBILD, focus: [], portrait: true },
  { id: "FuenfterStock", timing: fuenfterStockTiming as Timing, scenes: FUENFTER_STOCK, focus: [], portrait: true },
  { id: "ZwoelfSekunden", timing: zwoelfSekundenTiming as Timing, scenes: ZWOELF_SEKUNDEN, focus: [], portrait: true },
  { id: "Schneemann", timing: schneemannTiming as Timing, scenes: SCHNEEMANN, focus: [], portrait: true },
  { id: "LetzterBus", timing: letzterBusTiming as Timing, scenes: LETZTER_BUS, focus: [], portrait: true },
  { id: "Babyfon", timing: babyfonTiming as Timing, scenes: BABYFON, focus: [], portrait: true },
  { id: "Puppenhaus", timing: puppenhausTiming as Timing, scenes: PUPPENHAUS, focus: [], portrait: true },
  { id: "Toraja", timing: torajaTiming as Timing, scenes: TORAJA, focus: [], portrait: true, serifFrom: 2 },
  { id: "Togo", timing: togoTiming as Timing, scenes: TOGO, focus: [], portrait: true, serifFrom: 2 },
  { id: "Albanien", timing: albanienTiming as Timing, scenes: ALBANIEN, focus: [], portrait: true, serifFrom: 2 },
  { id: "Tunesien", timing: tunesienTiming as Timing, scenes: TUNESIEN, focus: [], portrait: true, serifFrom: 2 },
];
