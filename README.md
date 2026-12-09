# Hengliyuan Sugar Replacement Calculator (v2.0)

[![CI](https://github.com/briton2008/hengliyuan-sugar-replacement-calculator/actions/workflows/ci.yml/badge.svg)](https://github.com/briton2008/hengliyuan-sugar-replacement-calculator/actions/workflows/ci.yml) [![Pages](https://github.com/briton2008/hengliyuan-sugar-replacement-calculator/actions/workflows/pages.yml/badge.svg)](https://github.com/briton2008/hengliyuan-sugar-replacement-calculator/actions/workflows/pages.yml) [![Release](https://img.shields.io/github/v/release/briton2008/hengliyuan-sugar-replacement-calculator)](https://github.com/briton2008/hengliyuan-sugar-replacement-calculator/releases) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**[Official Live Tool](https://heng-li-yuan.com/tools/sugar-reduction-replacement-calculator/) · [GitHub Pages Demo](https://briton2008.github.io/hengliyuan-sugar-replacement-calculator/) · [All 7 Free Tools Hub](https://heng-li-yuan.com/tools/) · [中文说明](README.zh-CN.md)**

![Hengliyuan Sugar Replacement Calculator Cover](assets/team-cover-en.png)

Calculate theoretical high-potency sweetener replacement mass from a sucrose reduction target, co-blend bulking carriers to close mass/solids gaps, and review application checklists offline. Runs 100% in your browser with offline PWA support, EN/中文 language toggle, JSON/CSV local project persistence, cross-tool handoffs, and printable A4 company worksheets. No login or automatic formula submission.

## Live Previews (v2.0)

| Workspace Input & Presets | Calculated Output & Analytics |
| --- | --- |
| ![Workspace view](assets/screenshot-workspace.png) | ![Output view](assets/screenshot-output.png) |

## 28-Second Interactive Walkthrough Video

<a href="https://heng-li-yuan.com/tools/sugar-reduction-replacement-calculator/?utm_source=github&utm_medium=readme&utm_campaign=hly15_replacement_calculator"><img src="assets/hly15-walkthrough-cover.png" width="280" alt="Hengliyuan Sugar Replacement Calculator 28s Walkthrough — 50 g Mogroside V50 vs 9.95 kg Mass Gap" /></a>

- **Watch on Official Tool Page (available now)**: [50 g of Monk Fruit Extract Replaces 10 kg of Sugar — Where Did 9.95 kg Go?](https://heng-li-yuan.com/tools/sugar-reduction-replacement-calculator/?utm_source=github&utm_medium=readme&utm_campaign=hly15_replacement_calculator)
- **Direct 720p MP4 Stream**: [hly-wETRUh0FxnA-720p.mp4](https://heng-li-yuan.com/media/videos/hly-wETRUh0FxnA-720p.mp4)
- **Official YouTube Short (`@hengliyuanbiotech`, scheduled Dec 30, 2026)**: [youtube.com/shorts/wETRUh0FxnA](https://youtube.com/shorts/wETRUh0FxnA)
- **Factory Supply & Qualifications**: `Guilin Hengliyuan Biotechnology Co., Ltd.` · `CQC HACCP · SC · US FDA FFR · RMI Halal · SGS Audited` · `25 kg drums` · `300 kg custom OEM blend MOQ` · [SKU-confirmed R&D samples & batch HPLC COA](https://heng-li-yuan.com/en/free-sample/?utm_source=github&utm_medium=readme&utm_campaign=hly15_replacement_calculator)

## What's New in v2.0

- Presets for Beverages, Baked Goods, Dairy/Yogurt, Confectionery, and Tabletop Sachets with application-specific formulation risk checklists.
- Bulk Carrier Co-Blend Solver (Erythritol, Allulose, Polydextrose, Inulin, Resistant Dextrin) to inspect solids/mass restoration options.
- Import blend specs from Blend Cost, export JSON/CSV records, hand off to US Nutrition Label, and print A4 company review PDF.
- **Unified Suite Bar & Standalone Shell**: Instant 7-tool workflow navigation, EN / 中文 toggle in the header, JSON/CSV project save & restore, mobile floating sticky summary bar, and offline PWA caching.

## Technical References

- [Guilin Hengliyuan Biotech Co., Ltd.](https://heng-li-yuan.com/en/)
- [All 7 Free Engineering Tools](https://heng-li-yuan.com/tools/)
- [Author ORCID](https://orcid.org/0009-0001-5898-1468) · [Zenodo Whitepaper DOI](https://doi.org/10.5281/zenodo.24450130) · [Figshare Model DOI](https://doi.org/10.6084/m9.figshare.35102362.v1)

## Hengliyuan 7-Tool Open-Source Suite

| Repository | Demo | Focus |
| --- | --- | --- |
| [Hengliyuan Sweetener Blend Cost Calculator](https://github.com/briton2008/hengliyuan-sweetener-blend-cost-calculator) | [Live App](https://briton2008.github.io/hengliyuan-sweetener-blend-cost-calculator/) | Sweetener blend cost & sweetness planner |
| [Hengliyuan US Nutrition Label Calculator](https://github.com/briton2008/hengliyuan-us-nutrition-label-calculator) | [Live App](https://briton2008.github.io/hengliyuan-us-nutrition-label-calculator/) | 21 CFR 101.9 Nutrition Facts & claims |
| [Hengliyuan Sample Comparison](https://github.com/briton2008/hengliyuan-sample-comparison) | [Live App](https://briton2008.github.io/hengliyuan-sample-comparison/) | Blinded tasting & radar scoring |
| [Hengliyuan OEM Configurator](https://github.com/briton2008/hengliyuan-oem-configurator) | [Live App](https://briton2008.github.io/hengliyuan-oem-configurator/) | Private-label pack & MOQ planner |
| [Hengliyuan Carton Packing Planner](https://github.com/briton2008/hengliyuan-carton-packing-planner) | [Live App](https://briton2008.github.io/hengliyuan-carton-packing-planner/) | Measured packs to 3D carton plan |
| [Hengliyuan Container Loading Calculator](https://github.com/briton2008/hengliyuan-container-loading-calculator) | [Live App](https://briton2008.github.io/hengliyuan-container-loading-calculator/) | 3D container & pallet load planner |

## Run Locally

Requires Node.js 22.12+ and npm:

```sh
npm ci --ignore-scripts
npm test
npm run check:release
npm run dev
```

Build and run full browser verification against a simulated GitHub Pages subdirectory:

```sh
npm run build
npx playwright install chromium
npm run test:browser
```

## Data Privacy & Limits

Linear theoretical sweetness equivalence only. Mouthfeel, Maillard browning, freezing-point depression, water activity, and regulatory claims require pilot bench trials.

All worksheet inputs remain in memory inside the current browser tab (cross-tool handoffs use tab-local `sessionStorage` only; zero server database, analytics, or silent uploads). Export JSON, CSV, or A4 PDF before closing.

## License & Trademarks

Code is licensed under [MIT](LICENSE); third-party notices are retained in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Company branding and PDF headers remain reserved under [TRADEMARKS.md](TRADEMARKS.md). See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY](.github/SECURITY.md).
