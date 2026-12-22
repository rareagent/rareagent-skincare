# SOL—VEIL | Skincare Storefront Concept

Portfolio showcase website designed and engineered by **Rare Agent**.

**SOL—VEIL** is a fictional luxury botanical-clinical skincare house built around an ultra-minimalist architectural aesthetic: smoked frosted-glass navigation, edge-to-edge porcelain studio photography, slide-up collection interactions, and an oversized sculptural editorial footer.

## Features

- **Smoked Frosted-Glass Header**: Expandable `SHOP ALL` mega-panel and live inline `SEARCH` bar that filters formulations in real time.
- **Edge-to-Edge Collection Carousel**: `0px`-gap studio product tiles with `PREV / NEXT` controls and deliberate `760ms` slide-up CTA bars.
- **Quick-View & Bag Drawers**: Variant/finish swatches, clinical active breakdowns, complimentary shipping meter, and persistent `localStorage` cart state.
- **Architectural Editorial Footer**: Smoked obsidian-glass surface with subtle cursor-tracked ambient glow, borderless newsletter dispatch, hairline column grid, oversized edge-to-edge `SOL—VEIL` SVG wordmark, and live `USD / EUR / GBP` currency switching.

## Project Structure

```text
rareagent-skincare/
├── index.html               # Semantic storefront entry point
├── css/
│   ├── tokens.css           # Architectural color, glass, typography & motion tokens
│   └── styles.css           # Header panels, carousel, atelier section, drawers & footer
├── js/
│   └── main.js              # Catalog, live currency, search, quick-view & bag logic
└── assets/
    └── images/              # Cohesive studio photography on warm porcelain backdrops
```

## Local Preview

```bash
npx serve .
# or
python3 -m http.server 8000
```
