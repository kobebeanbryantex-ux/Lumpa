# Focus Cube V2 单件写实图

这 9 张图分别对应 `16-exploded-annotated-on-image-v9.png` 的编号，使用内置 image_gen 工具，以该爆炸概念图作**造型参考**生成。它们是写实概念渲染，**不是零件实拍、供应商商品图、CAD 或可采购的物料确认图**。实际电气和结构数据仍以原厂资料、完整工程图和样机实测为准。

可先看 [九件总览图](./00-parts-overview.png)，再打开下表中的单件原图。

| 编号 | 部件 | 单件图 | 当前真实性状态 |
|---|---|---|---|
| 01 | 前视窗与宠物显示效果 | [01-front-window-concept.png](./01-front-window-concept.png) | 外观概念；玻璃/PC 材料、安装结构未选 |
| 02 | 主壳与珊瑚色装饰圈 | [02-outer-shell-concept-v2.png](./02-outer-shell-concept-v2.png) | 外观概念；70 mm 为目标，无 STEP / 公差 |
| 03 | LCD 模组与 FPC | [03-lcd-concept.png](./03-lcd-concept.png) | 1.54 英寸、240×240 是目标；屏幕料号/FPC 未选 |
| 04 | 内部承载架 | [04-carrier-concept.png](./04-carrier-concept.png) | 概念结构；图中的筋位与柱位未验证 |
| 05 | 主控 PCB | [05-pcb-concept.png](./05-pcb-concept.png) | 生成的 PCB 不存在实物；目标主控 ESP32-C3-MINI-1-N4X 的**模组规格**有 [Espressif 原厂资料](https://documentation.espressif.com/esp32-c3-mini-1_datasheet_en.html)，但图中的板框、USB-C 及走线未验证 |
| 06 | LiPo 电池 | [06-battery-concept.png](./06-battery-concept.png) | 通用外观；1000 mAh 是目标，未选制造商/保护板 |
| 07 | 扬声器 | [07-speaker-concept.png](./07-speaker-concept.png) | 通用外观；8 Ω/1 W、20×30 mm 是目标，未选型号 |
| 08 | 后盖与声孔 | [08-rear-cover-concept.png](./08-rear-cover-concept.png) | 概念结构；USB-C 对位、声腔、固定柱未经验证 |
| 09 | 四颗螺钉 | [09-screws-concept.png](./09-screws-concept.png) | 通用外观；数量、螺纹、长度未最终确定 |

屏幕中的法斗只代表软件桌宠的设计方向；目前没有可工作的 Focus Cube 硬件联调记录。LIS2DH12TR、充电/保护/ESD 电路未在原爆炸图中明确画出，因此本套图没有把 PCB 上任一器件假指认为它们。

生成提示词与选择记录见 [prompts.md](./prompts.md)。
