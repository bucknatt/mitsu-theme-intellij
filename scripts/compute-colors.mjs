#!/usr/bin/env node
/**
 * Pre-compute Mitsu color-mix tokens for IntelliJ theme authoring.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const palette = JSON.parse(
  readFileSync(join(root, "src/main/resources/palette/mitsu-palette.json"), "utf8"),
);

function parseHex(hex) {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function toHex({ r, g, b }) {
  return (
    "#" +
    [r, g, b]
      .map((c) =>
        Math.round(Math.min(255, Math.max(0, c)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

function mix(a, b, pctA) {
  const t = pctA / 100;
  const A = parseHex(a);
  const B = parseHex(b);
  return toHex({
    r: A.r * t + B.r * (1 - t),
    g: A.g * t + B.g * (1 - t),
    b: A.b * t + B.b * (1 - t),
  });
}

const pop = palette.pop;
const base = palette.base;

const modeOverrides = {
  MinimalMiku: {
    accent: mix(pop.cyan, base.mikuTeal, 60),
    heading1: mix(pop.cyanHot, "#ffffff", 75),
    heading2: mix(pop.violet, "#ffffff", 82),
  },
  Concert: {
    accent: mix(pop.cyanHot, "#ffffff", 72),
    pop: "#ff62c6",
    glow: "#e8fff8",
    heading1: mix(pop.cyanHot, "#ffffff", 88),
    heading2: mix(pop.sunHot, "#ffffff", 55),
  },
  NightNeon: {
    accent: mix(pop.cyanHot, pop.tealDeep, 48),
    deepTeal: "#065a61",
    border: mix(pop.violet, "#0b0e14", 45),
    heading1: mix(pop.cyanHot, "#ffffff", 70),
    heading3: mix(pop.pinkHot, "#ffffff", 52),
  },
  SnowMiku: {
    accent: mix("#d4fffb", pop.tealDeep, 58),
    text: "#e8f4fc",
    pop: mix(pop.pinkSoft, "#ffc0cb", 65),
    glow: mix(pop.cyan, "#ffffff", 45),
    border: mix(pop.sky, base.charcoal, 24),
    secondary: mix(pop.sky, "#2a3540", 11),
    skyMuted: mix(pop.sky, "#ffffff", 46),
    frost: mix("#d4fffb", "#ffffff", 72),
    heading1: mix(pop.cyan, "#ffffff", 82),
    heading2: mix(pop.violet, "#ffffff", 55),
    heading4: mix(pop.sky, "#ffffff", 52),
    heading5: mix(pop.pinkSoft, "#ffffff", 62),
    codeInline: mix(pop.cyan, "#e8f4fc", 40),
  },
};

const modeSyntaxOverrides = {
  MinimalMiku: {
    keyword: mix(pop.cyanHot, "#ffffff", 55),
    string: mix(pop.pinkSoft, "#ffffff", 75),
    number: mix(pop.sun, "#ffffff", 42),
    comment: mix(pop.violet, base.charcoal, 35),
    type: mix(pop.violet, "#ffffff", 70),
    function: mix(pop.cyan, "#ffffff", 55),
    annotation: mix(base.magenta, "#ffffff", 45),
    link: mix(pop.sky, "#ffffff", 55),
  },
  Concert: {
    keyword: mix(pop.cyanHot, "#ffffff", 88),
    string: mix(pop.pinkSoft, "#ffffff", 78),
    number: mix(pop.sunHot, "#ffffff", 48),
    comment: mix(pop.plum, "#0f141c", 40),
    type: mix(pop.violet, "#ffffff", 82),
    function: mix(pop.cyanHot, "#ffffff", 65),
    annotation: mix(pop.pinkHot, "#ffffff", 55),
    link: mix(pop.sun, "#ffffff", 50),
  },
  NightNeon: {
    keyword: pop.cyanHot,
    string: mix(pop.pinkHot, "#ffffff", 62),
    number: mix(pop.sun, "#ffffff", 45),
    comment: mix(pop.plum, "#0b0e14", 50),
    type: mix(pop.violet, "#ffffff", 75),
    function: mix(pop.cyanHot, pop.tealDeep, 45),
    annotation: mix(pop.pinkHot, "#ffffff", 58),
    link: mix(pop.cyanHot, "#ffffff", 60),
  },
  SnowMiku: {
    keyword: mix(pop.cyan, "#ffffff", 58),
    string: mix(base.mikuTeal, "#ffffff", 72),
    number: mix(pop.sun, "#ffffff", 40),
    comment: mix(pop.navy, "#1e2830", 42),
    type: mix(pop.violet, "#ffffff", 52),
    function: mix("#d4fffb", pop.tealDeep, 52),
    annotation: mix(pop.pinkMuted, base.magenta, 40),
    link: mix(pop.sky, "#ffffff", 50),
  },
};

const sharedSyntax = {
  keyword: pop.cyanHot,
  string: pop.pinkSoft,
  number: pop.sun,
  comment: mix(pop.violet, base.charcoal, 35),
  type: pop.violet,
  function: pop.cyan,
  annotation: base.magenta,
  link: mix(pop.sky, "#ffffff", 55),
};

const out = { sharedSyntax, modes: {} };

for (const [modeName, mode] of Object.entries(palette.modes)) {
  const extra = modeOverrides[modeName] ?? {};
  const merged = { ...mode, ...extra };
  const syntax = { ...sharedSyntax, ...(modeSyntaxOverrides[modeName] ?? {}) };
  out.modes[modeName] = {
    ...merged,
    syntax,
    mikuTeal: pop.cyan,
    mikuPink: pop.pinkSoft,
    mikuSun: pop.sun,
    selectionBg: mix(merged.accent, merged.bg, 20),
    selectionInactive: mix(merged.secondary, merged.bg, 70),
    codeInline: merged.codeInline ?? mix(pop.cyanHot, merged.text, 42),
    codeBlockBg: mix(pop.plum, mix(merged.bg, palette.base.deepTeal, 92), 16),
    muted: mix(merged.text, base.charcoal, 55),
    onAccent: "#1a1620",
  };
}

const outDir = join(root, "src/main/resources/palette");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "computed-tokens.json"), JSON.stringify(out, null, 2));
console.log("Wrote computed-tokens.json for modes:", Object.keys(out.modes).join(", "));
