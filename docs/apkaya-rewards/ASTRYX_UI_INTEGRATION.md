# Astryx UI Integration

**Status:** Adopted incrementally in the web app; broad UI migration remains staged.

## Decision

Use [Astryx](https://github.com/meta/astryx) as ApkayA Rewards' shared React component system for accessible controls, layout primitives, status indicators and common interaction patterns. Do not replace the ApkayA brand identity or redesign every screen in one migration.

Astryx is MIT-licensed and currently published as a beta design system. The web app pins the aligned `@astryxdesign/core` and `@astryxdesign/theme-neutral` packages to `0.7.37`, with `@stylexjs/stylex` as the required peer dependency. Astryx requires React 19 or later.

## Current integration

- Vite + React + TypeScript remains the application framework.
- `Theme` wraps the React application using an ApkayA theme extending Astryx Neutral in dark mode; semantic accent tokens are overridden with the approved ApkayA gold palette.
- The stylesheet imports Astryx reset, component CSS, Neutral theme CSS and Neutral fonts in the documented order before ApkayA product styles.
- The first integrated components are `Card`, `Button`, `Badge`, `Heading` and `Stack` in the Admin Configuration Center.
- Existing ApkayA navigation, logo, midnight/gold/cyan visual identity, dashboard layouts and custom game presentation remain owned by the product.

## Brand and theming rules

- Neutral is a semantic foundation, not the final ApkayA brand palette.
- Preserve ApkayA's midnight backgrounds, gold brand accent, cyan technical accent and existing typography in product-owned components.
- Use Astryx theme tokens and components for shared semantics, accessible focus behavior, disabled/loading states and predictable control APIs.
- Add a formal ApkayA theme override after reviewing real component screenshots and token mappings; do not globally override Astryx internals with broad selectors.
- Do not mix incompatible Astryx package versions. Upgrade Core and theme packages together to the same release.

## Vite setup

The application uses Astryx's prebuilt package stylesheets. It does not currently use Astryx source compilation or the optional Vite StyleX build plugin.

CSS import order:

1. `@astryxdesign/core/reset.css`
2. `@astryxdesign/core/astryx.css`
3. `@astryxdesign/theme-neutral/theme.css`
4. `@astryxdesign/theme-neutral/fonts.css`
5. ApkayA product styles

The current integration wraps the app with:

```tsx
<Theme theme={neutralTheme} mode="dark">
  <App />
</Theme>
```

## Adoption plan

1. Use Astryx in the configuration center and new admin screens first.
2. Evaluate buttons, inputs, selects, dialogs, tables, navigation and data display components against the existing product patterns.
3. Add component-level accessibility and keyboard interaction tests.
4. Measure production bundle impact and verify Vite builds before migrating high-traffic screens.
5. Create a documented ApkayA theme layer and visual review set.
6. Migrate existing Rewards, Settings, Wallet and Paper Trading screens in small reviewed groups.
7. Keep custom game, character, token and marketing art outside the component library where product-specific expression matters.

## Constraints and release gates

- Astryx is beta software; pin versions and review changelogs before upgrades.
- The published Vega and Charts packages are not stable releases; do not use them for financial or trading charts yet.
- No claim is made that the app has passed a Vite build or visual regression test after integration.
- Run dependency audit, typecheck, production build, keyboard checks, screen-reader checks and mobile viewport regression tests before merging.
- Verify component bundle tree-shaking and avoid importing the entire library when a subpath import is available.
- The component library is not a security boundary. Authorization, validation, ledger integrity and API policy remain server-side responsibilities.

## References

- [Astryx repository](https://github.com/meta/astryx)
- [Astryx getting started](https://astryx.atmeta.com/docs/getting-started)
- [Astryx Core Vite setup](https://github.com/meta/astryx/blob/main/packages/core/README.md)
- [Astryx license](https://github.com/meta/astryx/blob/main/LICENSE)
