# 场序 · 活动空间设计台

[点击打开独立演示](https://saig26-venue.dependablesnapdragon64.chatgpt.site)　·　[下载完整源码及单文件应用](https://saig26-venue.dependablesnapdragon64.chatgpt.site/source.zip)

![市集效果示意](examples/market.png)

## 评委试用

1. 从右上角切换两个示例。选择点位图，拖动背景墙，用右侧编辑区精确调整宽度、进深和高度。点位坐标以场地左上角为原点。
2. 打开单价表，调整喷绘价格，观察画布下方的含税总额。点击物料清单核对计价量。地毯按宽乘深计，画面按宽乘高计。示例税率 6%。
3. 在布置需求中输入“8×3米背景墙，8×4米地毯，2套灯光，2块导视”，点击生成布局。越界和矩形占地重叠会阻止正式报价。示例使用关键词与空间模板，默认规格需要人工复核。
4. 选择效果示意，下载 SVG、CSV，或在方案 PDF 中打印为 PDF。上传的场地照片只作参考，平面图需要先按边界裁齐。设计稿和价格存放在当前浏览器，请及时导出。示意图不提供施工安全判断。

| 样例 | 含税合计 | 点位 | 交付文件 |
| --- | ---: | --- | --- |
| 市集开幕式 | 6,383.53 元 | [20 × 14 米](examples/market-plan.png) | [方案](examples/market.pdf) · [报价](examples/market.csv) |
| 艺廊发布会 | 4,223.25 元 | [14 × 10 米](examples/gallery-plan.png) | [方案](examples/gallery.pdf) · [报价](examples/gallery.csv) |

[发布会效果示意](examples/gallery.png) · [单价表](examples/rates.png)

## 源码

使用 Node.js 24，在本目录运行 npm install、npm test、npm run build。生成的 index.html 可直接作为静态站点根文件。布局在 layout.cjs，点位及效果示意在 Drawing.tsx，编辑器在 Scene.tsx。依赖许可见 THIRD_PARTY_NOTICES.txt。

