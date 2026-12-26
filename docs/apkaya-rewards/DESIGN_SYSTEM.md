# ApkayA Design System — Initial Direction

## Brand idea
**Celestial technology meets collectible fantasy.** ApkayA should feel like a premium digital world, not a casino or speculative trading terminal. Use a recognizable geometric A/peak mark, a calm financial interface and expressive game art in clearly separated visual zones.

## Color tokens
| Token | Hex | Usage |
|---|---|---|
| Midnight 950 | `#080C19` | App canvas |
| Midnight 900 | `#0B1020` | Sidebar and navigation |
| Slate 850 | `#10172A` | Primary panels |
| Slate 800 | `#121C33` | Elevated surfaces |
| Gold 400 | `#E7BD65` | Primary brand accent and high-value highlights |
| Gold 200 | `#F2D18A` | Brand mark and premium emphasis |
| Cyan 300 | `#6ED8E8` | Positive technical accent |
| Violet 400 | `#9A83EF` | Game rarity and magic accent |
| Green 300 | `#79D8B7` | Success states only |
| Text 100 | `#EDF1FF` | Primary text |
| Text 400 | `#8792AD` | Secondary text |

## Typography
- Display/headings: Manrope, 600–800.
- UI/body: DM Sans, 400–600.
- Numeric values: tabular numerals; align amounts by decimal point where practical.
- Use short labels and explicit helper text in financial and consent flows.

## Surface and layout
- 8px spacing base; 12–16px card radius; subtle 1px borders; low-opacity shadows.
- Desktop: persistent left navigation, compact top bar, 12-column content grid.
- Mobile: bottom navigation, stacked cards, one primary action per viewport.
- Avoid dense charts and excessive neon. Reserve gold for meaningful emphasis.

## Component states
Every interactive component needs default, hover, focus-visible, pressed, disabled, loading and error states. Financial forms additionally need pending, review, success, failed and reversed states.

## Accessibility
Target WCAG 2.2 AA contrast. Do not use color alone to communicate status. Respect reduced motion, support keyboard navigation, provide visible focus and ensure touch targets are comfortably sized.

## Asset direction
- Token: a clean circular medallion with the ApkayA geometric A at center and a restrained circuit/constellation rim. It must remain legible at 16–32px; avoid fine circuit detail that collapses at small sizes.
- RPG: original fantasy characters, weapons and relics with consistent silhouettes and rarity frames.
- Dashboard: data-led, restrained and trustworthy; use illustrative sample values only in non-production previews.

## Status
This is the initial codebase design direction, not a final approved identity system. Final logo artwork, component library, responsive screen set and investor-grade visual assets require the Figma/graphic-design review and explicit brand approval.

## Component system direction

Astryx is adopted incrementally as the shared React component system. The first implementation is in the Admin Configuration Center using Card, Button, Badge, Heading and Stack. The package and theme versions are pinned together at 0.7.37; Astryx is currently beta and requires React 19+.

ApkayA keeps ownership of its midnight/gold/cyan brand identity, navigation shell, game presentation and product-specific visual language. Neutral is a semantic foundation for accessible shared controls, not a replacement for the ApkayA brand. See [Astryx UI Integration](ASTRYX_UI_INTEGRATION.md) for package, Vite, theming, adoption and verification rules.
