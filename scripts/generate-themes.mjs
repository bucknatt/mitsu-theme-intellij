#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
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

function deepMergeUi(base, patch) {
  const out = { ...base };
  for (const [key, val] of Object.entries(patch)) {
    if (val && typeof val === "object" && !Array.isArray(val) && out[key]) {
      out[key] = { ...out[key], ...val };
    } else {
      out[key] = val;
    }
  }
  return out;
}

function minimalMikuUiPatch() {
  return {
    ui: {
      EditorTabs: {
        selectedForeground: "mikuTeal",
        underlineColor: "mikuAccent",
      },
      TabbedPane: {
        selectedForeground: "mikuTeal",
        underlineColor: "mikuPink",
      },
      ProgressBar: {
        indeterminateStartColor: "mikuTeal",
        indeterminateEndColor: "mikuPink",
      },
      "Button.default": {
        startBackground: "mikuTeal",
        endBackground: "mikuAccent",
      },
    },
    icons: {
      ColorPalette: {
        "Actions.Blue": palette.pop.cyan,
        "Objects.Blue": palette.pop.cyan,
        "Objects.Pink": palette.pop.pinkSoft,
      },
    },
  };
}

function concertMikuUiPatch() {
  return {
    ui: {
      EditorTabs: {
        selectedForeground: "mikuSun",
        underlineColor: "mikuPop",
      },
      TabbedPane: {
        selectedForeground: "mikuSun",
        underlineColor: "mikuPop",
      },
      ProgressBar: {
        progressColor: "mikuSun",
        indeterminateStartColor: "mikuSun",
        indeterminateEndColor: "mikuPop",
      },
      "Button.default": {
        startBackground: "mikuPop",
        endBackground: "mikuSun",
        foreground: "mikuOnAccent",
      },
      Link: {
        hoverForeground: "mikuSun",
      },
    },
    icons: {
      ColorPalette: {
        "Actions.Yellow": palette.pop.sunHot,
        "Actions.Red": palette.pop.pinkHot,
        "Objects.Yellow": palette.pop.sun,
        "Objects.Pink": palette.pop.pinkHot,
      },
    },
  };
}

function nightNeonUiPatch(tokens) {
  return {
    ui: {
      Component: {
        focusedBorderColor: tokens.syntax?.keyword ?? palette.pop.cyanHot,
      },
      SpeedSearch: {
        borderColor: palette.pop.cyanHot,
        foreground: palette.pop.cyanHot,
      },
      EditorTabs: {
        selectedForeground: palette.pop.cyanHot,
        underlineColor: palette.pop.pinkHot,
        borderColor: tokens.border,
      },
      ProgressBar: {
        progressColor: palette.pop.cyanHot,
        indeterminateEndColor: palette.pop.pinkHot,
      },
    },
    icons: {
      ColorPalette: {
        "Actions.Blue": palette.pop.cyanHot,
        "Actions.Red": palette.pop.pinkHot,
        "Objects.Blue": palette.pop.cyanHot,
      },
    },
  };
}

/** SnowMiku: tame dominant blue — use muted sky for chrome, frost cyan for highlights */
function snowMikuBlueBalanceUi(tokens) {
  return {
    colors: {
      mikuSky: tokens.skyMuted,
      mikuSkyMuted: tokens.skyMuted,
      mikuFrost: tokens.frost ?? tokens.accent,
      mikuAccent: tokens.accent,
    },
    ui: {
      ActionButton: {
        foreground: "mikuFrost",
        hoverBorderColor: "mikuSkyMuted",
      },
      EditorTabs: {
        foreground: "mikuMuted",
        selectedForeground: "mikuSkyMuted",
        underlineColor: "mikuFrost",
        underlinedTabBackground: "mikuSecondary",
      },
      TabbedPane: {
        selectedForeground: "mikuSkyMuted",
        underlineColor: "mikuFrost",
      },
      Link: {
        activeForeground: "mikuSkyMuted",
        hoverForeground: "mikuFrost",
        pressedForeground: "mikuAccent",
        visitedForeground: "mikuViolet",
      },
      ProgressBar: {
        progressColor: "mikuFrost",
        indeterminateStartColor: "mikuSkyMuted",
        indeterminateEndColor: "mikuFrost",
      },
      ScrollBar: {
        thumbHovered: "mikuSkyMuted",
        thumbPressed: "mikuPop",
      },
    },
    icons: {
      ColorPalette: {
        "Actions.Blue": tokens.skyMuted,
        "Actions.Green": tokens.accent,
        "Objects.Blue": tokens.skyMuted,
        "Objects.Green": tokens.accent,
        "Objects.Pink": tokens.pop,
      },
    },
  };
}

function uiTheme(modeName, tokens) {
  const display = `Mitsu ${modeName}`;
  return {
    name: display,
    dark: true,
    author: "naetty",
    editorScheme: `/colors/${modeFiles[modeName]}.xml`,
    colors: {
      mikuBg: tokens.bg,
      mikuSecondary: tokens.secondary,
      mikuText: tokens.text,
      mikuMuted: tokens.muted,
      mikuAccent: tokens.accent,
      mikuPop: tokens.pop,
      mikuGlow: tokens.glow,
      mikuBorder: tokens.border,
      mikuSun: tokens.mikuSun ?? palette.pop.sun,
      mikuTeal: tokens.mikuTeal ?? palette.pop.cyan,
      mikuPink: tokens.mikuPink ?? palette.pop.pinkSoft,
      mikuViolet: palette.pop.violet,
      mikuSky: palette.pop.sky,
      mikuOnAccent: tokens.onAccent,
      mikuSelection: tokens.selectionBg,
      mikuSelectionInactive: tokens.selectionInactive,
      ...(tokens.skyMuted ? { mikuSkyMuted: tokens.skyMuted } : {}),
      ...(tokens.frost ? { mikuFrost: tokens.frost } : {}),
    },
    ui: {
      "*": {
        background: "mikuBg",
        foreground: "mikuText",
        infoForeground: "mikuMuted",
        selectionBackground: "mikuSelection",
        selectionForeground: "mikuText",
        selectionInactiveBackground: "mikuSelectionInactive",
        inactiveForeground: "mikuMuted",
        inactiveBackground: "mikuSecondary",
        hoverBackground: "mikuSelection",
        disabledBackground: "mikuSecondary",
        disabledForeground: "mikuMuted",
        separatorColor: "mikuBorder",
        borderColor: "mikuBorder",
      },
      "ActionButton": {
        background: "mikuSecondary",
        foreground: "mikuAccent",
        hoverBackground: "mikuSelection",
        hoverBorderColor: "mikuAccent",
      },
      "Borders": { color: "mikuBorder" },
      "Button": {
        background: "mikuSecondary",
        foreground: "mikuText",
        startBackground: "mikuSecondary",
        endBackground: "mikuSecondary",
        startBorderColor: "mikuBorder",
        endBorderColor: "mikuBorder",
      },
      "Button.default": {
        foreground: "mikuOnAccent",
        startBackground: "mikuAccent",
        endBackground: "mikuAccent",
        startBorderColor: "mikuAccent",
        endBorderColor: "mikuAccent",
      },
      "CheckBox": {
        background: "mikuBg",
        foreground: "mikuText",
        disabledText: "mikuMuted",
      },
      "ComboBox": {
        background: "mikuSecondary",
        foreground: "mikuText",
        nonEditableBackground: "mikuSecondary",
      },
      "Component": {
        borderColor: "mikuBorder",
        focusedBorderColor: "mikuAccent",
      },
      "Editor": {
        background: "mikuBg",
        foreground: "mikuText",
        selectionBackground: "mikuSelection",
        selectionForeground: "mikuText",
      },
      "EditorTabs": {
        background: "mikuBg",
        foreground: "mikuMuted",
        selectedForeground: "mikuAccent",
        selectedBackground: "mikuSecondary",
        underlineColor: "mikuAccent",
        underlinedTabBackground: "mikuSecondary",
        inactiveColoredFileBackground: "mikuBg",
        hoverBackground: "mikuSelection",
        borderColor: "mikuBorder",
      },
      "EditorGutter": {
        background: "mikuBg",
        lineNumberColor: "mikuMuted",
        selectedLineNumberColor: "mikuAccent",
      },
      "Label": { foreground: "mikuText", background: "mikuBg", disabledForeground: "mikuMuted" },
      "EditorPane": { background: "mikuBg", foreground: "mikuText", selectionBackground: "mikuSelection" },
      "TextArea": { background: "mikuSecondary", foreground: "mikuText", selectionBackground: "mikuSelection" },
      "TextPane": { background: "mikuBg", foreground: "mikuText" },
      "List": {
        background: "mikuSecondary",
        foreground: "mikuText",
        selectionBackground: "mikuSelection",
        selectionForeground: "mikuText",
        hoverBackground: "mikuSelection",
      },
      "Menu": {
        background: "mikuSecondary",
        foreground: "mikuText",
        selectionBackground: "mikuSelection",
        selectionForeground: "mikuText",
      },
      "Panel": { background: "mikuBg", foreground: "mikuText" },
      "Popup": {
        background: "mikuSecondary",
        foreground: "mikuText",
        borderColor: "mikuBorder",
      },
      "ProgressBar": {
        progressColor: "mikuAccent",
        indeterminateStartColor: "mikuAccent",
        indeterminateEndColor: "mikuPop",
        trackColor: "mikuSecondary",
      },
      "ScrollBar": {
        background: "mikuBg",
        thumb: "mikuBorder",
        thumbHovered: "mikuAccent",
        thumbPressed: "mikuPop",
      },
      "Separator": { separatorColor: "mikuBorder" },
      "StatusBar": {
        background: "mikuSecondary",
        foreground: "mikuText",
        borderColor: "mikuBorder",
      },
      "TabbedPane": {
        background: "mikuBg",
        foreground: "mikuMuted",
        selectedForeground: "mikuAccent",
        selectedBackground: "mikuSecondary",
        underlineColor: "mikuAccent",
        hoverColor: "mikuSelection",
      },
      "Table": {
        background: "mikuSecondary",
        foreground: "mikuText",
        selectionBackground: "mikuSelection",
        selectionForeground: "mikuText",
        gridColor: "mikuBorder",
      },
      "TextField": {
        background: "mikuSecondary",
        foreground: "mikuText",
        selectionBackground: "mikuSelection",
        selectionForeground: "mikuText",
      },
      "ToolWindow": {
        background: "mikuSecondary",
        headerBackground: "mikuBg",
        headerForeground: "mikuText",
        headerBorderColor: "mikuBorder",
      },
      "Tree": {
        background: "mikuSecondary",
        foreground: "mikuText",
        selectionBackground: "mikuSelection",
        selectionForeground: "mikuText",
        selectionInactiveBackground: "mikuSelectionInactive",
        hoverBackground: "mikuSelection",
      },
      "Link": {
        activeForeground: "mikuSky",
        hoverForeground: "mikuPop",
        pressedForeground: "mikuAccent",
        visitedForeground: "mikuViolet",
      },
      "Console": {
        background: "mikuBg",
        foreground: "mikuText",
        errorForeground: "mikuPop",
        userInputBackground: "mikuSecondary",
        userInputForeground: "mikuAccent",
      },
      "DebuggerTabs": {
        selectedBackground: "mikuSecondary",
        underlinedTabBackground: "mikuSecondary",
        underlineColor: "mikuAccent",
      },
      "Notification": {
        background: "mikuSecondary",
        foreground: "mikuText",
        borderColor: "mikuBorder",
      },
      "MainWindow": {
        background: "mikuBg",
        borderColor: "mikuBorder",
      },
      "NavBar": {
        background: "mikuSecondary",
        foreground: "mikuText",
      },
      "SearchField": {
        background: "mikuSecondary",
        foreground: "mikuText",
        borderColor: "mikuBorder",
      },
      "SpeedSearch": {
        background: "mikuSecondary",
        foreground: "mikuText",
        borderColor: "mikuAccent",
      },
    },
    icons: {
      ColorPalette: {
        "Actions.Blue": palette.pop.sky,
        "Actions.Green": palette.pop.cyan,
        "Actions.Red": palette.pop.pinkHot,
        "Actions.Yellow": palette.pop.sun,
        "Actions.Grey": palette.base.charcoal,
        "Objects.Blue": palette.pop.cyan,
        "Objects.Green": palette.pop.tealDeep,
        "Objects.Red": palette.pop.pinkHot,
        "Objects.Yellow": palette.pop.sun,
        "Objects.Purple": palette.pop.violet,
        "Objects.Pink": palette.pop.pinkSoft,
        "Objects.Grey": palette.base.coolGray,
        "Objects.BlackText": tokens.text,
      },
    },
  };
}

function hexNoHash(h) {
  return h.replace("#", "");
}

/** Editor canvas alpha so theme wallpaper shows through when files are open (RRGGBB + AA). */
function editorBgWithAlpha(hex, alpha = "48") {
  return hexNoHash(hex) + alpha;
}

function editorScheme(modeName, tokens) {
  const s = tokens.syntax ?? computed.sharedSyntax;
  const name = `Mitsu ${modeName}`;
  const bg = hexNoHash(tokens.bg);
  const bgWallpaper = editorBgWithAlpha(tokens.bg);
  const sel = hexNoHash(tokens.selectionBg.replace("#", ""));
  const accent = hexNoHash(tokens.accent);
  const caret =
    modeName === "SnowMiku"
      ? hexNoHash(tokens.frost ?? tokens.accent)
      : accent;

  const attr = (n, fg, bgAttr, fontType) => {
    let inner = "";
    if (fg) inner += `<option name="FOREGROUND" value="${hexNoHash(fg)}" />`;
    if (bgAttr) inner += `<option name="BACKGROUND" value="${hexNoHash(bgAttr)}" />`;
    if (fontType) inner += `<option name="FONT_TYPE" value="${fontType}" />`;
    return `    <option name="${n}">\n      <value>\n        ${inner}\n      </value>\n    </option>`;
  };

  const text = tokens.text;
  const attrs = [
    // Base light-on-dark body text (Markdown, plain text, default editor content)
    attr("TEXT", text),
    attr("DEFAULT_IDENTIFIER", text),
    attr("DEFAULT_BRACKETS", text),
    attr("DEFAULT_COMMA", text),
    attr("DEFAULT_DOT", text),
    attr("DEFAULT_PARENTHESIS", text),
    attr("DEFAULT_OPERATION_SIGN", text),
    attr("DEFAULT_SEMICOLON", text),
    attr("MARKDOWN_TEXT", text),
    attr("MARKDOWN_LIST_ITEM", text),
    attr("MARKDOWN_QUOTE", tokens.muted),
    attr("MARKDOWN_EXPLICIT_LINK", s.link),
    attr("MARKDOWN_IMPLICIT_LINK", s.link),
    attr("MARKDOWN_AUTO_LINK", s.link),
    attr("BAD_CHARACTER", s.keyword, "6E3B3B"),
    attr("DEFAULT_KEYWORD", s.keyword),
    attr("DEFAULT_STRING", s.string),
    attr("DEFAULT_NUMBER", s.number),
    attr("DEFAULT_LINE_COMMENT", s.comment),
    attr("DEFAULT_BLOCK_COMMENT", s.comment),
    attr("DEFAULT_DOC_COMMENT", s.comment),
    attr("DEFAULT_CLASS_NAME", s.type),
    attr("DEFAULT_INTERFACE_NAME", s.type),
    attr("DEFAULT_FUNCTION_DECLARATION", s.function),
    attr("DEFAULT_FUNCTION_CALL", s.function),
    attr("DEFAULT_STATIC_METHOD", s.function),
    attr("DEFAULT_INSTANCE_METHOD", s.function),
    attr("DEFAULT_CONSTANT", s.number, null, 2),
    attr("DEFAULT_ANNOTATION", s.annotation),
    attr("DEFAULT_METADATA", s.annotation),
    attr("DEFAULT_ATTRIBUTE", s.type),
    attr("DEFAULT_LOCAL_VARIABLE", text),
    attr("DEFAULT_PARAMETER", text),
    attr("DEFAULT_GLOBAL_VARIABLE", s.function),
    attr("DEFAULT_INSTANCE_FIELD", s.string),
    attr("DEFAULT_STATIC_FIELD", s.number),
    attr("HYPERLINK_ATTRIBUTES", s.link, null, 2),
    attr("MARKDOWN_HEADER", tokens.heading1 ?? s.keyword),
    attr("MARKDOWN_CODE", tokens.codeInline),
    attr("MARKDOWN_LINK", s.link),
    attr("MARKDOWN_LINK_TEXT", s.link),
    attr("MARKDOWN_BOLD", palette.pop.pinkSoft, null, 1),
    attr(
      "MARKDOWN_ITALIC",
      modeName === "SnowMiku" ? (tokens.skyMuted ?? palette.pop.sky) : palette.pop.sky,
      null,
      2,
    ),
  ].join("\n");

  return `<?xml version="1.0"?>
<scheme name="${name}" version="142" parent_scheme="Darcula">
  <metaInfo>
    <property name="created">2026-05-23</property>
    <property name="ide">idea</property>
    <property name="modified">2026-05-23</property>
    <property name="originalScheme">${name}</property>
  </metaInfo>
  <colors>
    <option name="BACKGROUND" value="${bgWallpaper}" />
    <option name="CARET_COLOR" value="${caret}" />
    <option name="CARET_ROW_COLOR" value="${editorBgWithAlpha(tokens.secondary, "78")}" />
    <option name="GUTTER_BACKGROUND" value="${bgWallpaper}" />
    <option name="INDENT_GUIDE" value="${hexNoHash(tokens.border)}" />
    <option name="LINE_NUMBERS_COLOR" value="${hexNoHash(tokens.muted)}" />
    <option name="LINE_NUMBER_ON_CARET_ROW_COLOR" value="${caret}" />
    <option name="SELECTION_BACKGROUND" value="${sel}" />
    <option name="WHITESPACES" value="${hexNoHash(tokens.border)}" />
    <option name="CONSOLE_BACKGROUND_KEY" value="${bgWallpaper}" />
    <option name="READONLY_BACKGROUND" value="${bgWallpaper}" />
    <option name="READONLY_FRAGMENT_BACKGROUND" value="${bgWallpaper}" />
    <option name="TEARLINE_COLOR" value="${hexNoHash(tokens.border)}" />
    <option name="ScrollBar.background" value="${bg}" />
    <option name="ScrollBar.thumb" value="${hexNoHash(tokens.border)}" />
    <option name="ScrollBar.thumbHovered" value="${caret}" />
    <option name="ScrollBar.thumbPressed" value="${hexNoHash(tokens.pop)}" />
  </colors>
  <attributes>
${attrs}
  </attributes>
</scheme>
`;
}

// Concert-stage wallpaper per mode (PNG). Path is plugin-relative: "./" prefix.
function modeWallpaper(fileBase) {
  const image = `./backgrounds/concert-stage-${fileBase}.png`;
  const editorWallpaper = {
    image,
    transparency: 38,
    fill: "scale",
    anchor: "center",
  };
  const emptyWallpaper = {
    image,
    transparency: 42,
    fill: "scale",
    anchor: "center",
  };
  return {
    background: editorWallpaper,
    emptyFrameBackground: emptyWallpaper,
  };
}

const modeUiPatches = {
  MinimalMiku: minimalMikuUiPatch,
  Concert: concertMikuUiPatch,
  NightNeon: (t) => nightNeonUiPatch(t),
  SnowMiku: (t) => snowMikuBlueBalanceUi(t),
};

const themesDir = join(root, "src/main/resources/themes");
const colorsDir = join(root, "src/main/resources/colors");
mkdirSync(themesDir, { recursive: true });
mkdirSync(colorsDir, { recursive: true });

for (const [modeName, fileBase] of Object.entries(modeFiles)) {
  const tokens = computed.modes[modeName];
  let theme = uiTheme(modeName, tokens);
  const patchFn = modeUiPatches[modeName];
  if (patchFn) {
    const patch = typeof patchFn === "function" ? patchFn(tokens) : patchFn;
    theme = {
      ...theme,
      ...(patch.colors ? { colors: { ...theme.colors, ...patch.colors } } : {}),
      ui: deepMergeUi(theme.ui, patch.ui ?? {}),
      icons: patch.icons
        ? {
            ...theme.icons,
            ColorPalette: { ...theme.icons.ColorPalette, ...patch.icons.ColorPalette },
          }
        : theme.icons,
    };
  }
  theme = { ...theme, ...modeWallpaper(fileBase) };
  writeFileSync(
    join(themesDir, `${fileBase}.theme.json`),
    JSON.stringify(theme, null, 2) + "\n",
  );
  writeFileSync(join(colorsDir, `${fileBase}.xml`), editorScheme(modeName, tokens));
  console.log("Generated", fileBase);
}
