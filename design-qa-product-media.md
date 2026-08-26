# Design QA: product media loading

- Source visual truth: `C:\Users\pvenegas\.codex\visualizations\2026\08\25\01a03a86-7c79-75f3-82cb-a34c4405eff4\lacalita-card-reference.png`
- Implementation screenshot: `C:\Users\pvenegas\.codex\visualizations\2026\08\25\01a03a86-7c79-75f3-82cb-a34c4405eff4\lacalita-carta-after.png`
- Full-view comparison: `C:\Users\pvenegas\.codex\visualizations\2026\08\25\01a03a86-7c79-75f3-82cb-a34c4405eff4\lacalita-design-comparison.png`
- Focused card comparison: `C:\Users\pvenegas\.codex\visualizations\2026\08\25\01a03a86-7c79-75f3-82cb-a34c4405eff4\lacalita-card-comparison.png`
- Detail poster state: `C:\Users\pvenegas\.codex\visualizations\2026\08\25\01a03a86-7c79-75f3-82cb-a34c4405eff4\lacalita-detail-poster.png`
- Detail playing state: `C:\Users\pvenegas\.codex\visualizations\2026\08\25\01a03a86-7c79-75f3-82cb-a34c4405eff4\lacalita-detail-playing.png`
- Detail clean-player state: `C:\Users\pvenegas\.codex\visualizations\2026\08\25\01a03a86-7c79-75f3-82cb-a34c4405eff4\lacalita-detail-clean-player.png`
- Requested viewport: 1190 x 810 CSS px at device scale 1.
- Captured implementation pixels: 1175 x 800; source pixels: 1190 x 810. The focused card crops were aligned independently because the in-app browser reserves scrollbar/browser space.
- State: Spanish restaurant menu, Japobravas card and product detail.

## Findings

- No P0, P1 or P2 issue remains in the requested card change. The product image, crop, typography, colors, spacing, radii and copy are preserved while the unwanted play icon is absent.
- The detail uses the existing product image as a poster and presents an explicit play affordance. Before interaction the DOM contains no video element; after interaction it contains one playing video without native controls. When the clip ends, the poster and play affordance return.
- The reference and implementation captures differ in persistent navigation/header state. Those elements predate this scoped media change and were not altered or assessed as part of it.

## Required fidelity surfaces

- Fonts and typography: unchanged from the existing product card.
- Spacing and layout rhythm: card dimensions and internal spacing unchanged.
- Colors and visual tokens: existing theme tokens preserved.
- Image quality and asset fidelity: the same product image and crop are used, without an overlay on menu cards.
- Copy and content: unchanged.

## Comparison history

1. Source evidence showed a centered play icon over the Japobravas menu-card image.
2. The card video and overlay were removed; the product image remains the only card media.
3. Post-fix evidence shows zero card play buttons and zero video elements on the menu page.
4. Detail evidence shows zero video elements before clicking play and exactly one afterward with `controls=false`; after the clip ends it returns to zero. No browser console errors were recorded.

## Implementation checklist

- [x] Remove playback affordance from product cards.
- [x] Keep product posters as optimized images on cards.
- [x] Require explicit play interaction on product detail.
- [x] Keep at most one active reel video.
- [x] Generate and persist a WebP poster when uploading a video.
- [x] Pass TypeScript, targeted ESLint and production build.

final result: passed
