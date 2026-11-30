# LUMPA Focus Cube 商业化 V2 交付包

## 当前可信交付（2026-10-27）

- `parts-v1/`：对应爆炸图 01–09 的九张单件写实概念图，逐张可独立查看；目录 README 标明每件真实性状态和生成提示词。
- `16-exploded-annotated-on-image-v9.png/.svg`：直接在用户指定的爆炸渲染上用引线标注九处可见部件；原图备份为 `16-exploded-reference-original.png`。每项都区分可核实规格与未选型目标，且注明图片不是装配 CAD。
- `15-engineering-annotated-v8.svg/.png`：沿用核验图视觉风格，将原厂料号、参数、来源、未选型物料和装配验证门槛全部标在同一张图内；单独分享此图也能保留真实性边界。
- `14-engineering-architecture-audit-v7.svg/.png`：面位、电气功能关系和已核实原厂器件；每个未选型项目明确标为目标或待验证。
- `engineering-evidence-v7.md`：器件来源、未锁定实物、软件接口现状和进入装配图阶段所需输入。
- `12-six-face-map-v6.svg/.png`：六面拓扑核对。仅证明面与面的关系，不证明壳体尺寸和接口孔位。
- `08-front-right-v6.png`、`09-front-left-v6.png`、`10-rear-right-v6.png`：多视角外观概念渲染，不作为工程视图。

**状态：目前没有经过实物验证的 70 mm 装配 CAD、完整原理图、Gerber 或零件齐全的可采购 BOM。** 下列早期爆炸图和成本图均为方案/目标资料，不得用于开模或直接采购。正式工程讨论优先使用上面的核验版。

- `01-product-overview-board.png/.svg`：产品外观、核心规格与体验原则；
- `02-exploded-components-board.png/.svg`：高清爆炸图、8 个总成、装配顺序与采购目标；
- `03-commercialization-board.png/.svg`：成本拆解、NRE、建议售价和量产阶段；
- `04-dimensions-dfm-board.png/.svg`：尺寸、剖面、CMF、DFM 与 DVT 测试矩阵；
- `commercial-hero-v3.png`：新版商业产品渲染；
- `commercial-exploded-v3.png`：新版内部爆炸渲染；
- `05-realistic-exploded-v4.png`：按 V2 空间与部件约束制作的写实 3D 爆炸渲染；仅用于外观、材质和空间关系沟通，不能代替 CAD、原理图或开模资料。
- `06-realistic-exploded-annotated-v4.svg/.png`：在写实爆炸图上直接标出 8 个总成的尺寸、型号、用途与待锁定项，供汇报与供应商 RFQ 沟通。
- `07-pet-synced-display-render-v5.png`：桌宠联动屏幕效果图；法斗以像素工位场景显示在 LCD 内，作为硬件端同步当前宠物、动作和专注倒计时的界面方向。
- `commercial-bom-target.csv`：5000 台目标 BOM / 采购红线；
- `commercial-plan.md`：完整实施、估价、NRE、认证与试产闸门。
- `image-prompts-v3.md`：新版产品渲染和爆炸图的生成提示词记录。

旧版 `commercial-concept.png`、`mechanical-envelope.svg`、`pcb-layout-architecture.svg` 和 `commercial-cost-volume.svg` 保留作过程记录。编号 01–06 也属于方案或概念渲染；进行真实零件核验时使用 V7 工程证据清单。

旧成本模型提出 5000 台级变量制造成本 ¥75–92 的目标区间。该数值没有正式 RFQ、样机良率或供应链报价支持，不能作为真实制造成本或售价承诺。
