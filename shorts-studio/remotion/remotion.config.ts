import { Config } from "@remotion/cli/config";

// Vorinstallierter Headless-Chromium dieser Umgebung (kein Download nötig).
// Auf deinem eigenen Rechner kannst du diese Zeile löschen.
const LOCAL_SHELL = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
import fs from "fs";
if (fs.existsSync(LOCAL_SHELL)) Config.setBrowserExecutable(LOCAL_SHELL);
Config.setVideoImageFormat("jpeg");
Config.setConcurrency(4);
