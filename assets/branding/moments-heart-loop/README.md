# Moments: heart loop logo

A single coral line draws an open heart and sweeps away to the left. The heart's left side dips under that sweep and comes out the other side as a tail, which ends in a dot: two lines crossing, one moment marked. Beside it, a lowercase `moments` wordmark in a rounded sans.

- **Mark:** hand-authored Bezier strokes with round caps and a 15-unit stroke everywhere. The heart's left side and the tail are one continuous line that passes under the sweep; the short stroke passes under the heart the same way. Every break leaves exactly 9 units of clear space, so the crossings read as over and under, not as broken lines.
- **Bold mark (small sizes):** the same drawing at twice the stroke (30), without the short left stroke, which is the first detail to vanish when small. Its crossing gaps are re-cut for the heavier line (14 units at both breaks). Use it for anything under about 64 px: app icons, notifications, tab bars, favicons. Use the regular mark everywhere larger.
- **Wordmark:** Nunito ExtraBold (SIL Open Font License), converted to outlines, so the SVGs need no font. The font file is in `source/` for rebuilds.
- **Colors:** coral `#FF4D6D`, brown `#2B1B16`, ivory `#FFF9F4`.

| File | Use |
| --- | --- |
| `lockup-light.svg` | Logo for light backgrounds: coral mark, brown word |
| `lockup-dark.svg` | Logo for dark backgrounds: coral mark, ivory word |
| `lockup-mono-white.svg` | All-white logo for photos or coral backgrounds |
| `mark.svg` / `mark-white.svg` | Symbol alone, centred in a square (large sizes) |
| `mark-bold.svg` / `mark-bold-white.svg` | Bold symbol for small sizes (under ~64 px) |
| `icon-coral.svg` / `icon-ivory.svg` | Full-bleed 1024 app icons with the bold mark (the stores round the corners) |
| `icon-android-foreground.svg` | Android adaptive icon foreground: white bold mark inside the safe circle; pair with a coral `#FF4D6D` background |
| `png/` | Transparent PNG exports of all of the above, plus icons at every iOS size (1024, 512, 180, 120, 87, 80, 60, 58, 40, 29) |
| `preview.png` | Everything on light, dark and neutral backgrounds |

To rebuild (on Windows):

```
powershell -NoProfile -ExecutionPolicy Bypass -File assets/branding/moments-heart-loop/build.ps1
node assets/branding/moments-heart-loop/export.mjs
```

`build.ps1` writes the SVGs. `export.mjs` renders the PNGs and the preview with Chrome or Edge.
