# Hengliyuan Sugar Replacement Calculator (v2.0)

[![CI](https://github.com/briton2008/hengliyuan-sugar-replacement-calculator/actions/workflows/ci.yml/badge.svg)](https://github.com/briton2008/hengliyuan-sugar-replacement-calculator/actions/workflows/ci.yml) [![Pages](https://github.com/briton2008/hengliyuan-sugar-replacement-calculator/actions/workflows/pages.yml/badge.svg)](https://github.com/briton2008/hengliyuan-sugar-replacement-calculator/actions/workflows/pages.yml) [![Release](https://img.shields.io/github/v/release/briton2008/hengliyuan-sugar-replacement-calculator)](https://github.com/briton2008/hengliyuan-sugar-replacement-calculator/releases) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**[官网正式版](https://heng-li-yuan.com/zh/tools/sugar-reduction-replacement-calculator/) · [GitHub Pages 在线演示](https://briton2008.github.io/hengliyuan-sugar-replacement-calculator/) · [7 合 1 工具中心](https://heng-li-yuan.com/zh/tools/) · [English](README.md)**

![Hengliyuan Sugar Replacement Calculator](assets/team-cover-en.png)

Calculate theoretical high-potency sweetener replacement mass from a sucrose reduction target, co-blend bulking carriers to close mass/solids gaps, and review application checklists offline. 全部计算在本地浏览器完成，支持离线 PWA、顶栏 EN / 中文切换、JSON/CSV 导出重载、跨工具数据串联与 A4 企业标准 PDF 打印，无需登录、不上传客户配方。

## v2.0 实机界面截图

| 参数录入与快速预设 | 计算结果与可视化分析 |
| --- | --- |
| ![输入界面](assets/screenshot-workspace.png) | ![结果界面](assets/screenshot-output.png) |

## 28 秒实操演示视频

<a href="https://heng-li-yuan.com/tools/sugar-reduction-replacement-calculator/?utm_source=github&utm_medium=readme_zh&utm_campaign=hly15_replacement_calculator"><img src="assets/hly15-walkthrough-cover.png" width="280" alt="恒利原减糖替换计算器 28 秒实操演示 — 50 g 罗汉果甜苷 V50 与 9.95 kg 质量缺口" /></a>

- **官网计算器页直看（已上线）**：[50 g 罗汉果提取物替代 10 kg 蔗糖，缺少的 9.95 kg 固形物去哪了？](https://heng-li-yuan.com/tools/sugar-reduction-replacement-calculator/?utm_source=github&utm_medium=readme_zh&utm_campaign=hly15_replacement_calculator)
- **720p MP4 视频直链**：[hly-wETRUh0FxnA-720p.mp4](https://heng-li-yuan.com/media/videos/hly-wETRUh0FxnA-720p.mp4)
- **YouTube 官方频道（`@hengliyuanbiotech`，定于 2026-12-30 公开）**：[youtube.com/shorts/wETRUh0FxnA](https://youtube.com/shorts/wETRUh0FxnA)
- **生产主体与资质**：桂林恒利原生物科技有限公司（`CQC HACCP · SC · US FDA FFR · RMI Halal · SGS Audited` · `25 kg` 桶装 · `300 kg` 定制 OEM 起订 · [按 SKU 申请研发样品与批次 HPLC COA](https://heng-li-yuan.com/en/free-sample/?utm_source=github&utm_medium=readme_zh&utm_campaign=hly15_replacement_calculator)）

## v2.0 升级亮点

- Presets for Beverages, Baked Goods, Dairy/Yogurt, Confectionery, and Tabletop Sachets with application-specific formulation risk checklists.
- Bulk Carrier Co-Blend Solver (Erythritol, Allulose, Polydextrose, Inulin, Resistant Dextrin) to inspect solids/mass restoration options.
- Import blend specs from Blend Cost, export JSON/CSV records, hand off to US Nutrition Label, and print A4 company review PDF.
- **统一工作流与独立外壳**：顶栏内置 7 工具快速切换器、EN / 中文语言切换、移动端底部悬浮结果条与离线 PWA 缓存。

## 恒利原 7 大开源工具矩阵

| 仓库 | 在线演示 | 用途 |
| --- | --- | --- |
| [Hengliyuan Sweetener Blend Cost Calculator](https://github.com/briton2008/hengliyuan-sweetener-blend-cost-calculator) | [在线体验](https://briton2008.github.io/hengliyuan-sweetener-blend-cost-calculator/) | Sweetener blend cost & sweetness planner |
| [Hengliyuan US Nutrition Label Calculator](https://github.com/briton2008/hengliyuan-us-nutrition-label-calculator) | [在线体验](https://briton2008.github.io/hengliyuan-us-nutrition-label-calculator/) | 21 CFR 101.9 Nutrition Facts & claims |
| [Hengliyuan Sample Comparison](https://github.com/briton2008/hengliyuan-sample-comparison) | [在线体验](https://briton2008.github.io/hengliyuan-sample-comparison/) | Blinded tasting & radar scoring |
| [Hengliyuan OEM Configurator](https://github.com/briton2008/hengliyuan-oem-configurator) | [在线体验](https://briton2008.github.io/hengliyuan-oem-configurator/) | Private-label pack & MOQ planner |
| [Hengliyuan Carton Packing Planner](https://github.com/briton2008/hengliyuan-carton-packing-planner) | [在线体验](https://briton2008.github.io/hengliyuan-carton-packing-planner/) | Measured packs to 3D carton plan |
| [Hengliyuan Container Loading Calculator](https://github.com/briton2008/hengliyuan-container-loading-calculator) | [在线体验](https://briton2008.github.io/hengliyuan-container-loading-calculator/) | 3D container & pallet load planner |

## 本地运行与浏览器回归验证

需要 Node.js 22.12+：

```sh
npm ci --ignore-scripts
npm test
npm run check:release
npm run build
npx playwright install chromium
npm run test:browser
```

## 隐私与边界声明

Linear theoretical sweetness equivalence only. Mouthfeel, Maillard browning, freezing-point depression, water activity, and regulatory claims require pilot bench trials.

所有输入数据仅停留在当前浏览器标签页内存中（跨工具流转仅使用本标签页 `sessionStorage`），无后端存储或追踪脚本；关闭前请导出 JSON、CSV 或打印 PDF 保存记录。
