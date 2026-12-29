# Contrast Plate Atelier

![Original color proof artwork](site/art/cover.svg)

A fictional editorial color exhibition with four original geometric plates and a functioning opaque sRGB relative-luminance and contrast-ratio proof bench. This is one mathematical text-contrast check under explicit assumptions, not an accessibility audit, professional certification, legal compliance claim or actual display calibration.

## Original plates

| Plate | Opening foreground / background | Text assumption |
| --- | --- | --- |
| Ink / chalk | black / white | 16px regular |
| Silver / paper | gray / white | 16px regular |
| Cobalt / cream | cobalt / cream | 24px regular |
| Vermilion / chalk | crimson / white | 19px bold |

[Home](site/index.html), [Plates](site/work.html), [Proof bench](site/bench.html), [Method](site/method.html), [Studio](site/studio.html), [Privacy](site/privacy.html). [Model](docs/MODEL.md), [Design](docs/DESIGN.md), [Accessibility](docs/ACCESSIBILITY.md), [Testing](docs/TESTING.md), [Security](SECURITY.md), [Contributing](CONTRIBUTING.md), [Support](SUPPORT.md).

## Actual proof instrument

The eight opaque colors are black (#000000), white (#FFFFFF), gray (#777777), silver (#999999), navy (#18263A), cream (#F3E4BC), cobalt (#243AA5), and crimson (#C63826). Choose foreground/background, integer CSS text size16–32px, regular400/bold700. Apply the normalized draft to update an intentionally decorative text preview and exact numeric receipts. Swap only changes draft. The 8×8 complete ordered-pair matrix shows the exact numeric ratio rounded separately for display, marks its AA/AAA text contrast arithmetic under the chosen size/weight assumption, and highlights the actual applied pair. Select a matrix cell to load a draft pair; Apply updates the sample. Matrix can scroll locally on narrow screens.

```text
foreground and background opaque sRGB bytes
                  ↓ normalize to 0…1
      decode per-channel sRGB transfer
                  ↓
          weighted relative luminances
                  ↓
      (higher + 0.05)/(lower + 0.05)
              ↙                        ↘
    exact arithmetic comparison    rounded numeric receipt
    to text-size thresholds        + decorative preview
              ↘                        ↙
      all 64 ordered palette pairs and count
```

Opening black on white ratio21:1; regular thresholds AA4.5 and AAA7, matrix counts20/64 and14/64. Equal gray ratio1:1. Gray on white actual unrounded ratio4.4780894536, displayed4.48:1: regular below AA4.5. At 19px bold, same ratio meets large-text AA3 but below AAA4.5. Large-text matrix counts32 and20. Swap preserves ratio; matrix remains same threshold state. Cobalt on cream at 24px regular ratio7.481011..., meets both large arithmetic thresholds. Draft does not change applied preview until Apply, Undo restores complete prior state, Reset restores opening preset, history cap32.

The normative context is [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [W3C relative luminance](https://www.w3.org/WAI/WCAG22/Understanding/relative-luminance.html). The size assumption uses 18pt or 14pt bold converted at 96 CSS px=72pt; in bounded integer sizes this means regular≥24px or bold≥19px. Only flat opaque sRGB, no compositing, real display calibration or actual font audit. Compare unrounded values; numeric ratio alone does not certify accessibility.

## Run and verify

Serve site/ with native static files and ES module MIME. Node24 npm test compares all64 ordered palette pairs across every size/weight setting (2,176 applied configurations), each 64 ordered matrix cells (139,264 values and classifications), independent channel byte arithmetic, neutral ramp monotonicity, exact black/white and equal, thresholds and bounded state/transactions. Actual candidate V8 tests passed. Browser fixture checks real computed preview CSS, exact numeric receipts, all 64 cell counts, local mobile scroll, matrix draft selection, keyboard size, touch/pointer Apply, swap/equal/Undo/Reset, art and archive preset, overflow and missing route across 4 widths ×2 motion settings. Actual hosted and independent public verification is recorded below.

No real clients, audio, accounts, external runtime, transactions, package, license or release grant asserted.

## Verified results · 29 December 2026

- [Pages run 52506340145](https://github.com/brajesh31-dev/contrast-plate-atelier/actions/runs/52506340145): both Node suites passed, including all 2,176 typography/palette configurations and 139,264 matrix cells, real Chromium browser matrix, artifact and deployment. Separate exact-source verification checked 424,320 ratio, threshold and count assertions across all configured pairs; the maximum arithmetic difference from the independently computed byte-channel oracle was 1.78e−15.
- [CodeQL run 52506340200](https://github.com/brajesh31-dev/contrast-plate-atelier/actions/runs/52506340200): actual JavaScript/TypeScript scan reported 4/4 JavaScript and 2/2 Actions, separate Actions invocation 2/2; both uploaded successfully.
- Independent [live proof bench](https://brajesh31-dev.github.io/contrast-plate-atelier/bench.html): default black/white 21:1 with matrix20/64 AA and14/64 AAA. Matrix gray/white selection held default until Apply then displayed4.48:1, below 4.5 and 7 thresholds; native ArrowRight to19px plus bold700 gave same ratio, Meets3, Below4.5, with matrix32/64 and20/64. Swapping produced white/gray unchanged4.48; equal gray/gray1.00 below, Undo restored prior and Reset default. Archive cobalt/cream24px regular7.48:1 meets both 3 and4.5; actual DOM matrix64 cells. Original artwork and preview rendered with no observed horizontal document overflow. Hosted browser fixture verifies computed CSS rather than interpreting physical display calibration.
- Repository main only, zero open PRs/issues; actual Malware, Dependabot, Code scanning and Secret scanning showed zero open findings. These time-bounded checks do not guarantee perfect security. Color contrast thresholds are only mathematical text criteria under the stated assumptions, not an accessibility conformance or certification claim. No registry/distribution license asserted.
