# Umber Marketplace

An artist marketplace frontend — implemented from the **Umber Marketplace** Claude Design.
Original paintings, life drawings, and 3D assets sold directly by the artists who make them.

Built with **React + Vite**. The whole app is a single stateful component; screens are
driven by `state.screen`.

## Screens

- **Home** — hero, browse-by-craft, new this week, studios to follow, sell CTA
- **Browse** — category chips, sort, favorites filter, empty state
- **Product detail** — gallery, add-to-cart / favorite, shipping notes, reviews, related works
- **Cart / Checkout** — 4-step flow (cart → shipping → payment → confirmation)
- **Seller onboarding** — 3-step studio setup wizard with live storefront preview
- **Seller dashboard** — stats, listings and orders tabs
- **Artist storefront** — banner, bio, follow, work grid

## Run

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build to dist/
npm run preview  # preview the production build
```

## Structure

| File | Purpose |
| --- | --- |
| `src/App.jsx` | All screens, state, and interaction logic |
| `src/data.js` | Catalog data (products, artists, reviews) |
| `src/css.js` | Helper turning CSS strings into React style objects |
| `src/index.css` | Reset, fonts, and hover behaviours |

### Theming

`App` accepts three props (from the design's editor knobs), used in `src/main.jsx`:

- `accent` — accent color (default `#B85C38`; the design also offered `#6F7A54`, `#B07E2A`)
- `announcement` — show the top announcement bar (default `true`)
- `denseGrid` — 4-up instead of 3-up Browse grid (default `false`)
