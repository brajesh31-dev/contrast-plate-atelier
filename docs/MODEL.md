# Opaque sRGB contrast arithmetic

## Inputs

Eight exact opaque sRGB 8-bit colors. Foreground/background lookup by known own palette key. Text size integer16..32 CSS px, weight400 or700. No alpha compositing, gradient, image background, color profile, rendering inference, antialiasing measurement or actual font certification.

## Equations and factual basis

Primary W3C references: [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [relative luminance](https://www.w3.org/WAI/WCAG22/Understanding/relative-luminance.html), [minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [enhanced](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html) text contrast.

Normalize each byte b to c=b/255. Decode c/12.92 if c≤0.04045; otherwise ((c+0.055)/1.055)^2.4. Weighted relative luminance L=.2126R+.7152G+.0722B on linear components. Contrast ratio C=(max(Lf,Lb)+0.05)/(min(Lf,Lb)+0.05). C is symmetric, black/white gives21 and equal luminance1. Relative luminance is normalized, not emitted luminance.

Text contrast threshold arithmetic: regular-size AA≥4.5 and AAA≥7; large-size AA≥3 and AAA≥4.5. The assumed numerical size criteria are 18pt or 14pt bold, converted into CSS px with 1pt=96/72px; because controls only allow integer sizes, this model treats ≥24px regular or ≥19px bold as large. Actual font appearance, weight, rendering, usage, exceptions and other success criteria are outside the arithmetic. No evaluation of non-text contrast or actual WCAG conformance. Compare unrounded calculated C to thresholds, then display to two decimals (luminances six decimals). Do not round upward to pass.

## Matrix and state

Generate all 64 ordered foreground/background combinations; ratio invariant under size or weight, classifications and counts depend on applied size/weight. Matrix buttons choose draft only and highlight applied pair independently. Preview applies actual CSS foreground/background and size/weight, deliberately decorative and aria-hidden so it cannot obscure essential information. Numeric receipts and matrix are separate accessible text. State normalization checks known keys, rounds/clamps size and restricts weight. Changed Apply stores prior state (32 cap); Undo restores full applied state; Reset restores chosen opening preset. No persistence.

## Independent oracle

Decode independent integer bytes from hex via bitwise decomposition; b≤10 uses b/(255·12.92), otherwise ((b+14.025)/269.025)^2.4. Weighted integer coefficients divided by10000. Independent ratio sorts adjusted luminances. Compare every ordered palette pair and all 17 sizes×2 weights; derive large threshold from point conversion rather than integer comparison. For each state compare all 64 matrix ratios and classifications and counts. Total 2176 state settings and 139264 matrix entries; neutral ramp checks monotonicity all256 grayscale values, equal and black/white references, size boundaries and transactions. Candidate actual in-memory suite passed.
