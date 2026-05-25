#!/usr/bin/env node
/**
 * Ensures each mode uses mikuBg (palette bg) for UI theme + editor BACKGROUND,.
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const palette = JSON.parse(
  readFileSync(join(root, "src/main/resources/palette/mitsu-palette.json"), "utf8"),
);

const modes = {
  MinimalMiku: "minimal-miku",
  Concert: "concert",
  NightNeon: "night-neon",
  SnowMiku: "snow-miku",
};

/** Typical Darcula editor BACKGROUND (must not appear in Mitsu schemes). */
const DARCULA_EDITOR_BG = "2b2b2b";

let failed = false;

for (const [modeName, fileBase] of Object.entries(modes)) {
  const expected = palette.modes[modeName].bg.toLowerCase();
  const theme = JSON.parse(
    readFileSync(join(root, `src/main/resources/themes/${fileBase}.theme.json`), "utf8"),
  );
  const xml = readFileSync(join(root, `src/main/resources/colors/${fileBase}.xml`), "utf8");

  const mikuBg = theme.colors?.mikuBg?.toLowerCase();
  const editorBgMatch = xml.match(/<option name="BACKGROUND" value="([^"]+)"/);
  const gutterBgMatch = xml.match(/<option name="GUTTER_BACKGROUND" value="([^"]+)"/);
  const editorBg = editorBgMatch ? `#${editorBgMatch[1].toLowerCase()}` : null;
  const gutterBg = gutterBgMatch ? `#${gutterBgMatch[1].toLowerCase()}` : null;
  const editorScheme = theme.editorScheme;

  const checks = [
    ["mikuBg in theme.json", mikuBg === expected],
    ["editor BACKGROUND", editorBg === expected],
    ["editor GUTTER_BACKGROUND", gutterBg === expected],
    ["editorScheme linked", editorScheme === `/colors/${fileBase}.xml`],
    ["not Darcula default bg", editorBgMatch?.[1]?.toLowerCase() !== DARCULA_EDITOR_BG],
    ["ui.Editor uses mikuBg", theme.ui?.Editor?.background === "mikuBg"],
    ["ui.EditorGutter uses mikuBg", theme.ui?.EditorGutter?.background === "mikuBg"],
  ];

  for (const [label, ok] of checks) {
    if (!ok) {
      console.error(`FAIL ${modeName} — ${label}`);
      failed = true;
    }
  }
  if (checks.every(([, ok]) => ok)) {
    console.log(`OK ${modeName} — mikuBg ${expected} (theme + editor)`);
  }
}

if (failed) process.exit(1);
