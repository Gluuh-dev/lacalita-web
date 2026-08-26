# Design QA: divisor bajo los filtros de las cartas

- Source visual truth: `C:\Users\pvenegas\.codex\visualizations\2026\08\25\01a03a86-7c79-75f3-82cb-a34c4405eff4\lacalita-burger-sticky-reference.png`
- Implementation screenshot: `C:\Users\pvenegas\.codex\visualizations\2026\08\25\01a03a86-7c79-75f3-82cb-a34c4405eff4\lacalita-carta-divider-under-filters-final.png`
- Side-by-side comparison: `C:\Users\pvenegas\.codex\visualizations\2026\08\25\01a03a86-7c79-75f3-82cb-a34c4405eff4\lacalita-sticky-reference-vs-final.png`
- Source pixels: 1265 x 712.
- Implementation pixels: 1265 x 712.
- CSS viewport: 1280 x 720 at `devicePixelRatio = 1`.
- Density normalization: none; both captures use the same browser, viewport, density and `scrollY`.
- State: Spanish menu at `scrollY = 380`, with navbar and filters fixed at the top.

## Findings

- No actionable P0, P1 or P2 mismatch remains in the requested surface.
- As in the hamburger menu, the navbar has no bottom border and the filter block owns the only 1 px bottom divider.
- The navbar and filters form one continuous opaque surface with matching themed backgrounds and no backdrop blur.
- Breakfast, restaurant and cocktails were checked independently in the same scrolled state.

## Required fidelity surfaces

- Fonts and typography: unchanged; type family, weights, sizing, wrapping and hierarchy remain intact.
- Spacing and layout rhythm: the 56 px navbar height, sticky offset, filter height, search row, chips and card grid remain unchanged.
- Colors and visual tokens: each menu keeps its themed `bg-bg`; navbar and filters resolve to the same computed background color.
- Image quality and asset fidelity: no logo, icon, illustration or product media was changed.
- Copy and content: unchanged.

## Full-view and focused evidence

- The side-by-side capture compares hamburger menu and breakfast menu at the same viewport and scroll state. Both show a continuous navbar/filter surface and one divider below the filters.
- A separate focused crop was unnecessary because the relevant border and the full sticky block are clearly visible at native capture size.
- Computed-style evidence: navbar `border-bottom-width: 0px`; filters `border-bottom-width: 1px`; both `backdrop-filter: none`.

## Comparison history

1. The previous implementation made both blocks opaque but added a divider to the navbar, leaving a line between navbar and filters.
2. The hamburger menu reference was captured at `scrollY = 380`; it confirmed that the navbar has no border and the filters own the single lower divider.
3. The navbar border class was removed from carta routes without changing opacity, sticky positioning or theme mapping.
4. Post-fix browser evidence confirms the same border ownership in breakfast, restaurant and cocktails; the browser error log is empty.

## Primary interactions tested

- Scrolled each menu to `scrollY = 380` and verified the sticky transition.
- Navigated between breakfast, restaurant and cocktails and compared computed styles.
- Checked browser error logs after the final render: no errors.

## Implementation checklist

- [x] Keep the existing transparent-at-top behavior.
- [x] Preserve the solid navbar and solid filters after scroll.
- [x] Remove the divider between navbar and filters.
- [x] Keep one divider below the full filter block.
- [x] Preserve each menu theme and sticky offsets.
- [x] Pass targeted ESLint, TypeScript and the production build.
- [x] Verify rendered behavior across all three standard menus.

## Follow-up polish

- No P3 visual refinement is needed for this scoped change.

final result: passed
