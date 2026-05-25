# Mitsu Theme for IntelliJ

Unofficial Hatsune Miku–inspired theme pack for IntelliJ-based IDEs (IntelliJ IDEA, PyCharm, WebStorm, and others). Four coordinated UI and editor color modes built around the Miku color palette.

---

## Theme modes

Pick one under **Settings → Appearance → Theme**:

#### MinimalMiku
![minimal-miku.png](docs/screenshots/minimal-miku.png)

#### Concert
![concert.png](docs/screenshots/concert.png)

#### NightNeon
![night-neon.png](docs/screenshots/night-neon.png)

#### SnowMiku
![snow-miku.png](docs/screenshots/snow-miku.png)

---

## Miku features

| Feature                                      | Where                                                    |
|----------------------------------------------|----------------------------------------------------------|
| Per them-mode UI + syntax colors             | Appearance → Theme                                       |
| ASCII decoration presets                     | To open **Miku Dashboard** click on Mitsu dashboard icon |
| Goals checklist (add, complete, clear done)  | Dashboard **Focus progress** section                     |
| Rotating fan quotes + **Next quote**         | Dashboard (enable rotation in settings)                  |
| Status bar `♪ Miku: {mode}`                  | Bottom status bar (toggle in settings)                   |
| Settings                                     | **Settings → Tools → Mitsu Theme**                       |
| Twin-tail plugin icon + palette 19601 colors | Marketplace / plugin list                                |

All theme modes use a wallpaper in the editor and tool windows, including when files are open.

---

## Development

### Prerequisites

- **JDK 21** for Gradle builds
- **Node.js 18+** for asset generation scripts
- **librsvg** (`rsvg-convert`) for background PNGs

```bash
export JAVA_HOME="$HOME/.local/jdks/temurin-21"
```

### Asset pipeline

After editing `src/main/resources/palette/mitsu-palette.json` or scripts:

```bash
node scripts/compute-colors.mjs
node scripts/generate-backgrounds.mjs   # needs rsvg-convert
node scripts/generate-themes.mjs
node scripts/verify-miku-bg.mjs       # optional consistency check
```

### Build and install

```bash
./gradlew buildPlugin
```

Install the ZIP from `build/distributions/` via **Settings → Plugins → Install from disk**.

The plugin targets IDE builds **242+** with no upper build cap.

---

## Legal

- Fan-inspired palette and original ASCII only, no official Crypton Future Media artwork or audio.
- Base colors attributed to [Color-Hex palette 19601](https://www.color-hex.com/color-palette/19601).
- You are responsible for compliance with applicable trademark and copyright law.

## License

MIT — see [LICENSE](LICENSE).
