#!/usr/bin/env node
/**
 * Build concert-stage background PNGs per Mitsu mode (themed glow colors).
 * Requires: rsvg-convert (librsvg)
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outDir = join(root, "src/main/resources/backgrounds");
const palette = JSON.parse(
  readFileSync(join(root, "src/main/resources/palette/mitsu-palette.json"), "utf8"),
);
const computed = JSON.parse(
  readFileSync(join(root, "src/main/resources/palette/computed-tokens.json"), "utf8"),
);

const modeFiles = {
  MinimalMiku: "minimal-miku",
  Concert: "concert",
  NightNeon: "night-neon",
  SnowMiku: "snow-miku",
};

/** 16:9 landscape wallpaper (matches typical editor aspect). */
const LANDSCAPE_W = 960;
const LANDSCAPE_H = 540;
const PNG_W = 1920;
const PNG_H = 1080;

/** Concert-stage layout with per-mode tint and stronger stage glow. */
function concertStageSvg(modeName, tokens) {
  const pop = palette.pop;
  const bg = tokens.bg;
  const accent = tokens.accent;
  const popColor = tokens.pop;
  const glow = tokens.glow;
  const sun = tokens.mikuSun ?? pop.sun;
  const isSnow = modeName === "SnowMiku";
  const isNeon = modeName === "NightNeon";
  const isConcert = modeName === "Concert";

  const sunOp = isSnow ? 0.2 : isNeon ? 0.26 : isConcert ? 0.28 : 0.22;
  const pinkOp = isSnow ? 0.18 : isNeon ? 0.24 : isConcert ? 0.26 : 0.2;
  const cyanOp = isSnow ? 0.16 : isNeon ? 0.28 : isConcert ? 0.22 : 0.18;
  const lineColor = isSnow ? glow : isNeon ? pop.cyanHot : sun;
  const lineOp = isSnow ? 0.07 : 0.09;

  const cx = LANDSCAPE_W / 2;
  const cy = LANDSCAPE_H;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${PNG_W}" height="${PNG_H}" viewBox="0 0 ${LANDSCAPE_W} ${LANDSCAPE_H}">
  <rect width="${LANDSCAPE_W}" height="${LANDSCAPE_H}" fill="${bg}"/>
  <defs>
    <radialGradient id="spotSun" cx="0.5" cy="1" r="0.9">
      <stop offset="0%" stop-color="${sun}" stop-opacity="${sunOp}"/>
      <stop offset="55%" stop-color="${popColor}" stop-opacity="${(sunOp * 0.45).toFixed(3)}"/>
      <stop offset="100%" stop-color="${bg}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="spotPink" cx="0.18" cy="1" r="0.72">
      <stop offset="0%" stop-color="${popColor}" stop-opacity="${pinkOp}"/>
      <stop offset="100%" stop-color="${bg}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="spotCyan" cx="0.82" cy="1" r="0.72">
      <stop offset="0%" stop-color="${accent}" stop-opacity="${cyanOp}"/>
      <stop offset="45%" stop-color="${glow}" stop-opacity="${(cyanOp * 0.5).toFixed(3)}"/>
      <stop offset="100%" stop-color="${bg}" stop-opacity="0"/>
    </radialGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <rect width="${LANDSCAPE_W}" height="${LANDSCAPE_H}" fill="url(#spotSun)" filter="url(#glow)"/>
  <rect width="${LANDSCAPE_W}" height="${LANDSCAPE_H}" fill="url(#spotPink)" filter="url(#glow)"/>
  <rect width="${LANDSCAPE_W}" height="${LANDSCAPE_H}" fill="url(#spotCyan)" filter="url(#glow)"/>
  <g stroke="${lineColor}" stroke-opacity="${lineOp}" stroke-width="1.2">
    <path d="M${cx} ${cy} L${Math.round(cx * 0.2)} 0 M${cx} ${cy} L${cx} 0 M${cx} ${cy} L${Math.round(cx * 1.8)} 0"/>
  </g>
</svg>
`;
}

function hasRsvg() {
  try {
    execSync("rsvg-convert --version", { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

mkdirSync(outDir, { recursive: true });

if (!hasRsvg()) {
  console.warn("rsvg-convert not found — wrote SVG only; install librsvg to emit PNG.");
}

for (const [modeName, fileBase] of Object.entries(modeFiles)) {
  const tokens = computed.modes[modeName];
  const svgPath = join(outDir, `concert-stage-${fileBase}.svg`);
  const pngPath = join(outDir, `concert-stage-${fileBase}.png`);
  writeFileSync(svgPath, concertStageSvg(modeName, tokens));
  if (hasRsvg()) {
    execSync(`rsvg-convert -w ${PNG_W} -h ${PNG_H} "${svgPath}" -o "${pngPath}"`, {
      stdio: "inherit",
    });
    console.log("Generated", pngPath);
  } else {
    console.log("Generated", svgPath);
  }
}

// Keep legacy Concert path in sync
if (hasRsvg()) {
  const concertPng = join(outDir, "concert-stage.png");
  execSync(
    `rsvg-convert -w ${PNG_W} -h ${PNG_H} "${join(outDir, "concert-stage-concert.svg")}" -o "${concertPng}"`,
    { stdio: "inherit" },
  );
}
