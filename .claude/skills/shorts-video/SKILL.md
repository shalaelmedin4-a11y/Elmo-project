---
name: shorts-video
description: Erstellt komplette YouTube-Shorts/TikTok-Videos – deutsche Motivations-/Mindset-Geschichten als flache 2D-Vektor-Animation in 9:16 mit Wort-für-Wort-Untertiteln und lauter KI-Stimme (ElevenLabs). Benutzen, sobald der Nutzer eine Video-Idee, ein Thema, "neues Script", "neue", "anders", eine MP3-Sprachaufnahme oder "mach Video" schickt. Macht Script, Szenen, Rendering und Titel selbst.
---

# Shorts-Video-Macher

Der Nutzer schreibt kurz und locker auf Deutsch ("Neue", "Anders", "mach Video", eine Idee oder nur eine MP3).
Du machst **alles selbst**, ohne unnötige Rückfragen. Antworten kurz und auf Deutsch.

Dieser Skill bringt eine fertige Vorlage mit: den Ordner `template/` im Skill-Verzeichnis
(Remotion-Projekt mit Figuren-Baukasten, Untertiteln, Timing- und Render-Skripten, Beispielszenen).

Voraussetzungen auf dem Rechner: Node.js 18+, Python 3, ffmpeg, Internet für npm/pip. Funktioniert in Claude Code
(lokal oder Cloud). Ein Chromium lädt Remotion beim ersten Rendern selbst, falls keiner vorinstalliert ist.

## 0. Einrichten (einmal pro Arbeitsordner)

1. Gibt es im Arbeitsordner noch keinen Ordner `shorts-studio/`, kopiere `template/` aus dem Skill-Verzeichnis dorthin:
   `cp -r <skill-verzeichnis>/template ./shorts-studio`
2. `cd shorts-studio && ./tools/setup.sh` (installiert Remotion, faster-whisper, lädt das Sprachmodell; endet mit `SETUP OK`).
   Bei jedem neuen/frischen Rechner erneut ausführen.
3. Ist es ein Git-Repo, Änderungen nach jedem Schritt committen.

## 1. Idee → Script

Script nach den Regeln unten schreiben, speichern als `shorts-studio/projects/<name>/script.txt` (`<name>` = kurz, klein, `_`).
Dem Nutzer **nur** schicken:
- das Script in einem Codeblock,
- eine Zeile mit Wortzahl/Länge,
- **eine** Kopierzeile im Codeblock: `<Titel mit Hook und Emoji> #motivation #mindset`
- dann: "Schick mir das Audio, dann baue ich das Video."

## 2. Audio kommt → Video bauen (alles selbst)

1. Per Transkription prüfen, zu welchem Script die MP3 gehört (`python3 -I -c "import sys; sys.path.insert(0,'tools'); from render import transcribe; ..."`
   nach `ffmpeg -i X.mp3 -ac 1 -ar 16000 -c:a pcm_s16le x.wav`). Nach `projects/<name>/voice.mp3` kopieren.
2. `projects/<name>/scenes.json` anlegen: Liste von `{ "lines": [Zeilenindizes aus script.txt, ab 0], "prompt": "Bildidee" }`.
   Jede Zeile genau einer Szene zuordnen, aufsteigend, 10–15 Szenen.
3. Timing: `HF_HUB_DISABLE_XET=1 python3 -I tools/align.py projects/<name>` → `remotion/src/timing/<name>.json`
   (kopiert das Audio auch nach `remotion/public/<name>/`).
4. Szenen zeichnen in `remotion/src/scenes_<name>.tsx`, **immer nativ 9:16**: jede Szene `<Stage f={f} dur={dur} portrait ...>`,
   Raster 1080×1920. Stil und Bausteine aus den Beispielen kopieren: `example_scenes_gym.tsx`, `example_scenes_mathe.tsx`
   (Hilfen `Grad`, `Rays`, `Q01`/`Q14`-Augenszenen in `helpers_portrait.tsx`). Am Ende `export const SCENES = [...]`
   in derselben Reihenfolge wie scenes.json.
5. In `remotion/src/projects.ts` eintragen (siehe Kommentar dort): `{ id: "<Id>", timing, scenes, focus: [], portrait: true }`.
6. Prüfen: `cd remotion && npx tsc -p .`, dann pro Szene ein Standbild
   `npx remotion still <Id>Vertical out/sNN.jpg --frame=<Mitte der Szene> --scale=0.25`, mit ffmpeg `tile` zu einem Kontaktbogen
   kacheln und **ansehen**. Abgeschnittene/schwebende Figuren, verdeckte Schilder, falsche Szenen korrigieren.
7. Rendern: `./make_video.sh projects/<name> <Id> --vertical` (rendert + macht die Stimme laut, ca. −11 LUFS).
   Ergebnis `projects/<name>/<name>_vertical.mp4` dem Nutzer schicken (z. B. per SendUserFile).
8. Antwort: ein kurzer Satz + die Kopierzeile `<Titel> #motivation #mindset`. Keine langen Szenenlisten.

## Script-Regeln (Nutzer hasst "KI-Slop")

- **Deutsch**, 90–115 Wörter (≈ 32–40 Sekunden), ein Satz pro Zeile.
- **Keine wörtliche Rede, keine Anführungszeichen, keine Doppelpunkte.**
- **Kein KI-Sound:** keine Kalendersprüche am laufenden Band, kein "Hier ist das Ding", nicht ständig Dreierreihen
  ("Nicht laut. Nicht perfekt."), keine Floskeln, kein Pathos.
- **Format: kurze Geschichte über jemand anderen** ("Ein Typ…", "Ein Mädchen…") mit konkreten Details (Wochentage,
  Zahlen, Orte, Nebenfiguren wie kleiner Bruder/Freundinnen). Problem → Wendepunkt → Ergebnis.
- **Lektion am Ende klar aussprechen** (1–3 Sätze), nicht offen lassen. Kein Loop-Ende.
- Erste Zeile muss sofort neugierig machen. Gut funktioniert: etwas, das gerade auf den Zuschauer zutrifft
  ("Du scrollst gerade.") oder ein überraschender Fakt ("Jede Nacht verschwindest du."). Schlecht: bekannte Sprüche als Einstieg.
- Zahlen, die vorgelesen werden, als Wort schreiben ("zwanzig").
- Fakten nur, wenn sie stimmen; sonst vorsichtig formulieren.
- "Anders" heißt: komplett neue Geschichte, neues Thema – nicht nur umformulieren.

## Visueller Stil (steckt in `remotion/src/kit.tsx`)

- Flache 2D-Vektor-Figuren: `Character` (ganze Figur, Ursprung = Füße), `Head` (Großaufnahme).
  Ausdrücke `expr`: happy, sad, worried, determined, shocked, tired, talk, sleep, neutral.
  Posen `pose`: stand, walk, run, armsUp, crossed, hips, point, reach, hold, sit, slouchPhone, shake; eigene Armwinkel `armL/armR={{ s, e }}`.
  Haare `hairStyle`: short, curly, long, bun, afro, spiky, bald, hood. Haut `skin`: light, tan, brown, dark. `back` = von hinten.
- Kräftige Farben aus `C` (violet, magenta, teal, orange, yellow, pink …), Verläufe, `Glow`, `Particles`, `Bokeh`, `Window`,
  `Skyline`, `Shelf`, `Plant`, `Mug`, `LightRays`, `Stars`.
- Pro Video **feste Figuren** (gleiche Haut/Haare/Farben in allen Szenen). Jede Szene zeigt ihren Satz **wörtlich**.
- Figuren groß, Bild bis zum Rand gefüllt, wichtige Dinge oben/unten (die Untertitel stehen in der Mitte).
- Letzte Szene blendet zu Schwarz ab (`<rect ... fill="#000" opacity={fade} />`).
- Untertitel kommen automatisch (`Subtitles.tsx`): ein Wort, Bebas Neue, weiß mit `mix-blend-mode: difference`,
  leicht in die Breite gezogene Einblendung, kein Bounce. Nicht ändern, außer der Nutzer will es.

## Hinweise

- `remotion/public/<name>/voice.mp3` stellt `tools/setup.sh` aus `projects/*/voice.mp3` wieder her.
- Rendern dauert ein paar Minuten; mehrere Videos im Hintergrund rendern.
- Bei TLS-/Proxy-Problemen mit dem Whisper-Download: `HF_HUB_DISABLE_XET=1` setzen (ist in den Befehlen schon drin).
