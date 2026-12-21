/* 拆解台 · 真实 SKU 产品种子（由 .tmp_gen_catalog.js 生成） */
(function (root) {
  'use strict';
  root.TD_CATALOG = [
    {
      "id": "tm-1025101",
      "name": "平板走步机 SP1025101（127V）",
      "brand": "REENVIO",
      "category": "fitness",
      "categoryName": "健身器材",
      "subCategory": "走步机",
      "market": "巴西",
      "launchYear": 2026,
      "priceBand": "",
      "positioning": "扁平折叠走步机，127V 巴西电压，整机净重 18kg",
      "targetUser": "公寓用户、居家轻运动、走步机入门",
      "competitors": [],
      "specs": {
        "SKU": "SP1025101-YB",
        "电压": "127V",
        "电机": "0.65hp",
        "跑带尺寸": "93.5 × 40 cm",
        "折叠尺寸": "109 × 48 × 12 cm",
        "包装尺寸": "117 × 55 × 12 cm",
        "净重": "18 kg",
        "毛重": "20 kg",
        "承重": "120 kg",
        "速度": "1-8 km/h",
        "功能": "蓝牙、运输轮、控制器、手机支架"
      },
      "marketNotes": [
        {
          "label": "来源",
          "value": "产品目录册 20260629 + 127V 配件 SKU 表 0819"
        },
        {
          "label": "物流",
          "value": "包装 117×55×12cm、毛重 20kg，长边 117cm 需核实平台尺寸限制"
        },
        {
          "label": "价格",
          "value": "价格带待补充；补价格后自动计算毛利"
        }
      ],
      "constraints": [
        {
          "id": "tm101-c1",
          "type": "note",
          "label": "承重 ≥ 120kg",
          "note": "走步机平台与框架需按 120kg 承重设计"
        },
        {
          "id": "tm101-c2",
          "type": "note",
          "label": "包装长边 ≤ 120cm",
          "note": "平台对最长边有限制，需按渠道核实"
        }
      ],
      "functions": [
        {
          "id": "fn-tm-1025101-1",
          "name": "动力与电控",
          "metric": "输出功率 / 传动效率",
          "target": "",
          "principle": "由 6 个部件组成（127V电机、127V下控、上控 等）；主材 电机铜线 + 硅钢片、电子主板（PCBA）。动力经电机与传动件传递到执行端，重点关注效率、噪音与过载保护",
          "parts": [
            "tm101-p1",
            "tm101-p2",
            "tm101-p3",
            "tm101-p4",
            "tm101-p5",
            "tm101-p6"
          ]
        },
        {
          "id": "fn-tm-1025101-2",
          "name": "操控与外设",
          "metric": "操作响应 / 交互便利性",
          "target": "",
          "principle": "由 7 个部件组成（遥控器、遥控器电池（AA）、扶手旋钮 等）；主材 ABS、干电池（AA）。控制板、显示与按键/遥控构成人机闭环，关注响应速度与误操作防护",
          "parts": [
            "tm101-p7",
            "tm101-p8",
            "tm101-p9",
            "tm101-p10",
            "tm101-p11",
            "tm101-p12",
            "tm101-p13"
          ]
        },
        {
          "id": "fn-tm-1025101-3",
          "name": "包装与耗材",
          "metric": "包装防护 / 包装体积",
          "target": "",
          "principle": "由 6 个部件组成（017NF 纸箱、017NF 整套泡沫、主机袋 等）；主材 瓦楞纸箱、EPE 珍珠棉。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本",
          "parts": [
            "tm101-p14",
            "tm101-p15",
            "tm101-p16",
            "tm101-p17",
            "tm101-p18",
            "tm101-p19"
          ]
        }
      ],
      "components": [
        {
          "id": "tm101-g1",
          "parentId": "",
          "kind": "group",
          "name": "动力与电控",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "tm101-p1",
          "parentId": "tm101-g1",
          "kind": "part",
          "name": "127V电机",
          "role": "功能件",
          "qty": 1,
          "importance": 5,
          "materialId": "copper-motor",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 3,
          "sku": "SP1025101-YB-01-65",
          "note": "奥特莱 0.65hp"
        },
        {
          "id": "tm101-p2",
          "parentId": "tm101-g1",
          "kind": "part",
          "name": "127V下控",
          "role": "电子件",
          "qty": 1,
          "importance": 5,
          "materialId": "pcb",
          "requirement": {
            "safety": 5,
            "cost": 3,
            "process": 3,
            "strength": 2,
            "weather": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.7,
          "sku": "SP1025101-YB-11-65",
          "note": ""
        },
        {
          "id": "tm101-p3",
          "parentId": "tm101-g1",
          "kind": "part",
          "name": "上控",
          "role": "电子件",
          "qty": 1,
          "importance": 4,
          "materialId": "pcb",
          "requirement": {
            "safety": 5,
            "cost": 3,
            "process": 3,
            "strength": 2,
            "weather": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.5,
          "sku": "SP1025101-YB-10",
          "note": ""
        },
        {
          "id": "tm101-p4",
          "parentId": "tm101-g1",
          "kind": "part",
          "name": "无字跑带",
          "role": "功能件",
          "qty": 1,
          "importance": 5,
          "materialId": "pvc",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 2,
          "sku": "SP1025101-YB-14",
          "note": "1940×375mm"
        },
        {
          "id": "tm101-p5",
          "parentId": "tm101-g1",
          "kind": "part",
          "name": "机身框架（焊接组件）",
          "role": "结构件",
          "qty": 1,
          "importance": 5,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 6,
          "sku": "",
          "note": "BOM 未单列，按整机估算"
        },
        {
          "id": "tm101-p6",
          "parentId": "tm101-g1",
          "kind": "part",
          "name": "前后滚筒",
          "role": "功能件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 1.2,
          "sku": "",
          "note": "BOM 未单列，按整机估算"
        },
        {
          "id": "tm101-g2",
          "parentId": "",
          "kind": "group",
          "name": "操控与外设",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "tm101-p7",
          "parentId": "tm101-g2",
          "kind": "part",
          "name": "遥控器",
          "role": "电子件",
          "qty": 1,
          "importance": 3,
          "materialId": "abs",
          "requirement": {
            "safety": 5,
            "cost": 3,
            "process": 3,
            "strength": 2,
            "weather": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.2,
          "sku": "RE-SP1025101-YB-17",
          "note": ""
        },
        {
          "id": "tm101-p8",
          "parentId": "tm101-g2",
          "kind": "part",
          "name": "遥控器电池（AA）",
          "role": "功能件",
          "qty": 1,
          "importance": 2,
          "materialId": "battery",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "SP1025101-YB-15",
          "note": ""
        },
        {
          "id": "tm101-p9",
          "parentId": "tm101-g2",
          "kind": "part",
          "name": "扶手旋钮",
          "role": "外观件",
          "qty": 1,
          "importance": 2,
          "materialId": "pp",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.2,
          "sku": "SP1025101-YB-16",
          "note": ""
        },
        {
          "id": "tm101-p10",
          "parentId": "tm101-g2",
          "kind": "part",
          "name": "手机支架",
          "role": "外观件",
          "qty": 1,
          "importance": 3,
          "materialId": "abs",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.3,
          "sku": "SP1025101-YB-19",
          "note": ""
        },
        {
          "id": "tm101-p11",
          "parentId": "tm101-g2",
          "kind": "part",
          "name": "扶手螺丝",
          "role": "紧固件",
          "qty": 1,
          "importance": 2,
          "materialId": "steel-galv",
          "requirement": {
            "strength": 4,
            "cost": 4,
            "weather": 4,
            "safety": 3,
            "process": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "SP1025101-YB-20",
          "note": ""
        },
        {
          "id": "tm101-p12",
          "parentId": "tm101-g2",
          "kind": "part",
          "name": "手机支架螺丝",
          "role": "紧固件",
          "qty": 1,
          "importance": 1,
          "materialId": "steel-galv",
          "requirement": {
            "strength": 4,
            "cost": 4,
            "weather": 4,
            "safety": 3,
            "process": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "SP1025101-YB-21",
          "note": ""
        },
        {
          "id": "tm101-p13",
          "parentId": "tm101-g2",
          "kind": "part",
          "name": "六角扳手",
          "role": "紧固件",
          "qty": 1,
          "importance": 1,
          "materialId": "steel-cr",
          "requirement": {
            "strength": 4,
            "cost": 4,
            "weather": 4,
            "safety": 3,
            "process": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "SP1025101-YB-17",
          "note": ""
        },
        {
          "id": "tm101-g3",
          "parentId": "",
          "kind": "group",
          "name": "包装与耗材",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "tm101-p14",
          "parentId": "tm101-g3",
          "kind": "part",
          "name": "017NF 纸箱",
          "role": "包装",
          "qty": 1,
          "importance": 2,
          "materialId": "corrugated",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 1.8,
          "sku": "SP1025101-YB-09",
          "note": "117×55×12cm"
        },
        {
          "id": "tm101-p15",
          "parentId": "tm101-g3",
          "kind": "part",
          "name": "017NF 整套泡沫",
          "role": "包装",
          "qty": 1,
          "importance": 2,
          "materialId": "epe",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 0.6,
          "sku": "SP1025101-YB-12",
          "note": ""
        },
        {
          "id": "tm101-p16",
          "parentId": "tm101-g3",
          "kind": "part",
          "name": "主机袋",
          "role": "包装",
          "qty": 1,
          "importance": 1,
          "materialId": "pe",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 0.4,
          "sku": "SP1025101-YB-13",
          "note": ""
        },
        {
          "id": "tm101-p17",
          "parentId": "tm101-g3",
          "kind": "part",
          "name": "走步机润滑油",
          "role": "功能件",
          "qty": 1,
          "importance": 2,
          "materialId": "silicone-oil",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.2,
          "sku": "RE-SP1025101-YB-16",
          "note": ""
        },
        {
          "id": "tm101-p18",
          "parentId": "tm101-g3",
          "kind": "part",
          "name": "走步机说明书",
          "role": "包装",
          "qty": 1,
          "importance": 1,
          "materialId": "paper",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 0.1,
          "sku": "SP1025101-YB-18",
          "note": ""
        },
        {
          "id": "tm101-p19",
          "parentId": "tm101-g3",
          "kind": "part",
          "name": "App 说明书",
          "role": "包装",
          "qty": 1,
          "importance": 1,
          "materialId": "paper",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 0.1,
          "sku": "SP1025101-YB-22",
          "note": ""
        }
      ]
    },
    {
      "id": "tm-1025102",
      "name": "平板走步机 SP1025102（220V）",
      "brand": "REENVIO",
      "category": "fitness",
      "categoryName": "健身器材",
      "subCategory": "走步机",
      "market": "巴西",
      "launchYear": 2026,
      "priceBand": "",
      "positioning": "扁平折叠走步机，220V 巴西电压，整机净重 18kg",
      "targetUser": "公寓用户、居家轻运动、走步机入门",
      "competitors": [],
      "specs": {
        "SKU": "SP1025102-YB",
        "电压": "220V",
        "电机": "0.65hp",
        "跑带尺寸": "93.5 × 40 cm",
        "折叠尺寸": "109 × 48 × 12 cm",
        "包装尺寸": "117 × 55 × 12 cm",
        "净重": "18 kg",
        "毛重": "20 kg",
        "承重": "120 kg",
        "速度": "1-8 km/h",
        "功能": "蓝牙、运输轮、控制器、手机支架"
      },
      "marketNotes": [
        {
          "label": "来源",
          "value": "产品目录册 20260629 + 220V 配件 SKU 表 0429"
        },
        {
          "label": "差异",
          "value": "与 127V 型号仅电机/下控不同，其余配件通用"
        },
        {
          "label": "价格",
          "value": "价格带待补充；补价格后自动计算毛利"
        }
      ],
      "constraints": [
        {
          "id": "tm102-c1",
          "type": "note",
          "label": "承重 ≥ 120kg",
          "note": "走步机平台与框架需按 120kg 承重设计"
        },
        {
          "id": "tm102-c2",
          "type": "note",
          "label": "包装长边 ≤ 120cm",
          "note": "平台对最长边有限制，需按渠道核实"
        }
      ],
      "functions": [
        {
          "id": "fn-tm-1025102-1",
          "name": "动力与电控",
          "metric": "输出功率 / 传动效率",
          "target": "",
          "principle": "由 6 个部件组成（220V电机、220V下控、上控 等）；主材 电机铜线 + 硅钢片、电子主板（PCBA）。动力经电机与传动件传递到执行端，重点关注效率、噪音与过载保护",
          "parts": [
            "tm102-p1",
            "tm102-p2",
            "tm102-p3",
            "tm102-p4",
            "tm102-p5",
            "tm102-p6"
          ]
        },
        {
          "id": "fn-tm-1025102-2",
          "name": "操控与外设",
          "metric": "操作响应 / 交互便利性",
          "target": "",
          "principle": "由 7 个部件组成（遥控器、遥控器电池（AA）、扶手旋钮 等）；主材 ABS、干电池（AA）。控制板、显示与按键/遥控构成人机闭环，关注响应速度与误操作防护",
          "parts": [
            "tm102-p7",
            "tm102-p8",
            "tm102-p9",
            "tm102-p10",
            "tm102-p11",
            "tm102-p12",
            "tm102-p13"
          ]
        },
        {
          "id": "fn-tm-1025102-3",
          "name": "包装与耗材",
          "metric": "包装防护 / 包装体积",
          "target": "",
          "principle": "由 6 个部件组成（017NF 纸箱、017NF 整套泡沫、主机袋 等）；主材 瓦楞纸箱、EPE 珍珠棉。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本",
          "parts": [
            "tm102-p14",
            "tm102-p15",
            "tm102-p16",
            "tm102-p17",
            "tm102-p18",
            "tm102-p19"
          ]
        }
      ],
      "components": [
        {
          "id": "tm102-g1",
          "parentId": "",
          "kind": "group",
          "name": "动力与电控",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "tm102-p1",
          "parentId": "tm102-g1",
          "kind": "part",
          "name": "220V电机",
          "role": "功能件",
          "qty": 1,
          "importance": 5,
          "materialId": "copper-motor",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 3,
          "sku": "RE-SP1025102-YB-01",
          "note": "奥特莱 0.65hp"
        },
        {
          "id": "tm102-p2",
          "parentId": "tm102-g1",
          "kind": "part",
          "name": "220V下控",
          "role": "电子件",
          "qty": 1,
          "importance": 5,
          "materialId": "pcb",
          "requirement": {
            "safety": 5,
            "cost": 3,
            "process": 3,
            "strength": 2,
            "weather": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.7,
          "sku": "RE-SP1025102-YB-02",
          "note": ""
        },
        {
          "id": "tm102-p3",
          "parentId": "tm102-g1",
          "kind": "part",
          "name": "上控",
          "role": "电子件",
          "qty": 1,
          "importance": 4,
          "materialId": "pcb",
          "requirement": {
            "safety": 5,
            "cost": 3,
            "process": 3,
            "strength": 2,
            "weather": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.5,
          "sku": "SP1025101-YB-10",
          "note": ""
        },
        {
          "id": "tm102-p4",
          "parentId": "tm102-g1",
          "kind": "part",
          "name": "无字跑带",
          "role": "功能件",
          "qty": 1,
          "importance": 5,
          "materialId": "pvc",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 2,
          "sku": "SP1025101-YB-14",
          "note": "1940×375mm"
        },
        {
          "id": "tm102-p5",
          "parentId": "tm102-g1",
          "kind": "part",
          "name": "机身框架（焊接组件）",
          "role": "结构件",
          "qty": 1,
          "importance": 5,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 6,
          "sku": "",
          "note": "BOM 未单列，按整机估算"
        },
        {
          "id": "tm102-p6",
          "parentId": "tm102-g1",
          "kind": "part",
          "name": "前后滚筒",
          "role": "功能件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 1.2,
          "sku": "",
          "note": "BOM 未单列，按整机估算"
        },
        {
          "id": "tm102-g2",
          "parentId": "",
          "kind": "group",
          "name": "操控与外设",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "tm102-p7",
          "parentId": "tm102-g2",
          "kind": "part",
          "name": "遥控器",
          "role": "电子件",
          "qty": 1,
          "importance": 3,
          "materialId": "abs",
          "requirement": {
            "safety": 5,
            "cost": 3,
            "process": 3,
            "strength": 2,
            "weather": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.2,
          "sku": "RE-SP1025101-YB-17",
          "note": ""
        },
        {
          "id": "tm102-p8",
          "parentId": "tm102-g2",
          "kind": "part",
          "name": "遥控器电池（AA）",
          "role": "功能件",
          "qty": 1,
          "importance": 2,
          "materialId": "battery",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "SP1025101-YB-15",
          "note": ""
        },
        {
          "id": "tm102-p9",
          "parentId": "tm102-g2",
          "kind": "part",
          "name": "扶手旋钮",
          "role": "外观件",
          "qty": 1,
          "importance": 2,
          "materialId": "pp",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.2,
          "sku": "SP1025101-YB-16",
          "note": ""
        },
        {
          "id": "tm102-p10",
          "parentId": "tm102-g2",
          "kind": "part",
          "name": "手机支架",
          "role": "外观件",
          "qty": 1,
          "importance": 3,
          "materialId": "abs",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.3,
          "sku": "SP1025101-YB-19",
          "note": ""
        },
        {
          "id": "tm102-p11",
          "parentId": "tm102-g2",
          "kind": "part",
          "name": "扶手螺丝",
          "role": "紧固件",
          "qty": 1,
          "importance": 2,
          "materialId": "steel-galv",
          "requirement": {
            "strength": 4,
            "cost": 4,
            "weather": 4,
            "safety": 3,
            "process": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "SP1025101-YB-20",
          "note": ""
        },
        {
          "id": "tm102-p12",
          "parentId": "tm102-g2",
          "kind": "part",
          "name": "手机支架螺丝",
          "role": "紧固件",
          "qty": 1,
          "importance": 1,
          "materialId": "steel-galv",
          "requirement": {
            "strength": 4,
            "cost": 4,
            "weather": 4,
            "safety": 3,
            "process": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "SP1025101-YB-21",
          "note": ""
        },
        {
          "id": "tm102-p13",
          "parentId": "tm102-g2",
          "kind": "part",
          "name": "六角扳手",
          "role": "紧固件",
          "qty": 1,
          "importance": 1,
          "materialId": "steel-cr",
          "requirement": {
            "strength": 4,
            "cost": 4,
            "weather": 4,
            "safety": 3,
            "process": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "SP1025101-YB-17",
          "note": ""
        },
        {
          "id": "tm102-g3",
          "parentId": "",
          "kind": "group",
          "name": "包装与耗材",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "tm102-p14",
          "parentId": "tm102-g3",
          "kind": "part",
          "name": "017NF 纸箱",
          "role": "包装",
          "qty": 1,
          "importance": 2,
          "materialId": "corrugated",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 1.8,
          "sku": "SP1025101-YB-09",
          "note": "117×55×12cm"
        },
        {
          "id": "tm102-p15",
          "parentId": "tm102-g3",
          "kind": "part",
          "name": "017NF 整套泡沫",
          "role": "包装",
          "qty": 1,
          "importance": 2,
          "materialId": "epe",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 0.6,
          "sku": "SP1025101-YB-12",
          "note": ""
        },
        {
          "id": "tm102-p16",
          "parentId": "tm102-g3",
          "kind": "part",
          "name": "主机袋",
          "role": "包装",
          "qty": 1,
          "importance": 1,
          "materialId": "pe",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 0.4,
          "sku": "SP1025101-YB-13",
          "note": ""
        },
        {
          "id": "tm102-p17",
          "parentId": "tm102-g3",
          "kind": "part",
          "name": "走步机润滑油",
          "role": "功能件",
          "qty": 1,
          "importance": 2,
          "materialId": "silicone-oil",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.2,
          "sku": "RE-SP1025101-YB-16",
          "note": ""
        },
        {
          "id": "tm102-p18",
          "parentId": "tm102-g3",
          "kind": "part",
          "name": "走步机说明书",
          "role": "包装",
          "qty": 1,
          "importance": 1,
          "materialId": "paper",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 0.1,
          "sku": "SP1025101-YB-18",
          "note": ""
        },
        {
          "id": "tm102-p19",
          "parentId": "tm102-g3",
          "kind": "part",
          "name": "App 说明书",
          "role": "包装",
          "qty": 1,
          "importance": 1,
          "materialId": "paper",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 0.1,
          "sku": "SP1025101-YB-22",
          "note": ""
        }
      ]
    },
    {
      "id": "bk-1025001",
      "name": "动感单车 SP1025001（黄黑）",
      "brand": "REENVIO",
      "category": "fitness",
      "categoryName": "健身器材",
      "subCategory": "动感单车",
      "market": "巴西",
      "launchYear": 2026,
      "priceBand": "",
      "positioning": "家用磁控单车，10kg 飞轮、皮带传动，包装实测 90×74×17cm / 22.8kg",
      "targetUser": "家庭健身、减脂人群，公寓可用",
      "competitors": [],
      "specs": {
        "SKU": "SP1025001-YB",
        "组装尺寸": "102 × 54 × 118 cm",
        "外包装尺寸": "90 × 74 × 17 cm（实测）",
        "毛重": "22.8 kg（实测）",
        "承重": "120 kg",
        "飞轮": "10 kg（运动惯性 13kg）",
        "座椅高度": "79-95 cm",
        "扶手高度": "103-118 cm",
        "颜色": "黑/黄"
      },
      "marketNotes": [
        {
          "label": "来源",
          "value": "产品目录册 20260629 + 单车申诉信息实测 + 单车配件 SKU 260618"
        },
        {
          "label": "物流",
          "value": "包装 90×74×17cm、22.8kg，单箱可走小包/海运"
        },
        {
          "label": "价格",
          "value": "价格带待补充；补价格后自动计算毛利"
        }
      ],
      "constraints": [
        {
          "id": "bk101-c1",
          "type": "note",
          "label": "承重 ≥ 120kg",
          "note": "车架与曲柄需按 120kg 承重设计"
        },
        {
          "id": "bk101-c2",
          "type": "note",
          "label": "包装毛重 ≤ 25kg",
          "note": "跨境物流单件重量限制"
        }
      ],
      "functions": [
        {
          "id": "fn-bk-1025001-1",
          "name": "动力与传动",
          "metric": "输出功率 / 传动效率",
          "target": "",
          "principle": "由 7 个部件组成（飞轮、传动皮带、皮带盘 C 形扣 等）；主材 灰铸铁 HT200、天然橡胶。动力经电机与传动件传递到执行端，重点关注效率、噪音与过载保护",
          "parts": [
            "bk101-p1",
            "bk101-p2",
            "bk101-p3",
            "bk101-p4",
            "bk101-p5",
            "bk101-p6",
            "bk101-p7"
          ]
        },
        {
          "id": "fn-bk-1025001-2",
          "name": "车架与脚管",
          "metric": "承载能力 / 结构刚度",
          "target": "",
          "principle": "由 3 个部件组成（车身主架（焊接件）、前脚管、后脚管）；主材 Q235 冷轧钢管。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
          "parts": [
            "bk101-p8",
            "bk101-p9",
            "bk101-p10"
          ]
        },
        {
          "id": "fn-bk-1025001-3",
          "name": "操控与坐垫",
          "metric": "操作响应 / 交互便利性",
          "target": "",
          "principle": "由 18 个部件组成（扶手、电子表、刹车杆 等）；主材 Q235 冷轧钢管、电子主板（PCBA）。控制板、显示与按键/遥控构成人机闭环，关注响应速度与误操作防护",
          "parts": [
            "bk101-p11",
            "bk101-p12",
            "bk101-p13",
            "bk101-p14",
            "bk101-p15",
            "bk101-p16",
            "bk101-p17",
            "bk101-p18",
            "bk101-p19",
            "bk101-p20",
            "bk101-p21",
            "bk101-p22",
            "bk101-p23",
            "bk101-p24",
            "bk101-p25",
            "bk101-p26",
            "bk101-p27",
            "bk101-p28"
          ]
        },
        {
          "id": "fn-bk-1025001-4",
          "name": "包装",
          "metric": "包装防护 / 包装体积",
          "target": "",
          "principle": "由 2 个部件组成（外箱、保丽龙）；主材 瓦楞纸箱、EPE 珍珠棉。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本",
          "parts": [
            "bk101-p29",
            "bk101-p30"
          ]
        }
      ],
      "components": [
        {
          "id": "bk101-g1",
          "parentId": "",
          "kind": "group",
          "name": "动力与传动",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "bk101-p1",
          "parentId": "bk101-g1",
          "kind": "part",
          "name": "飞轮",
          "role": "结构件",
          "qty": 1,
          "importance": 5,
          "materialId": "iron-ht200",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 9,
          "sku": "RE-SP1025001-YB-24",
          "note": "10kg 实心飞轮"
        },
        {
          "id": "bk101-p2",
          "parentId": "bk101-g1",
          "kind": "part",
          "name": "传动皮带",
          "role": "功能件",
          "qty": 1,
          "importance": 4,
          "materialId": "rubber-natural",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "RE-SP1025001-YB-15",
          "note": "470J"
        },
        {
          "id": "bk101-p3",
          "parentId": "bk101-g1",
          "kind": "part",
          "name": "皮带盘 C 形扣",
          "role": "紧固件",
          "qty": 1,
          "importance": 2,
          "materialId": "steel-cr",
          "requirement": {
            "strength": 4,
            "cost": 4,
            "weather": 4,
            "safety": 3,
            "process": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "RE-SP1025001-YB-28",
          "note": ""
        },
        {
          "id": "bk101-p4",
          "parentId": "bk101-g1",
          "kind": "part",
          "name": "曲柄 R（右）",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-cr",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.6,
          "sku": "RE-SP1025001-YB-26",
          "note": ""
        },
        {
          "id": "bk101-p5",
          "parentId": "bk101-g1",
          "kind": "part",
          "name": "曲柄 L（左）",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-cr",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.6,
          "sku": "RE-SP1025001-YB-25",
          "note": ""
        },
        {
          "id": "bk101-p6",
          "parentId": "bk101-g1",
          "kind": "part",
          "name": "脚踏",
          "role": "功能件",
          "qty": 1,
          "importance": 3,
          "materialId": "pp",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.6,
          "sku": "RE-SP1025001-YB-03",
          "note": ""
        },
        {
          "id": "bk101-p7",
          "parentId": "bk101-g1",
          "kind": "part",
          "name": "传感线",
          "role": "电子件",
          "qty": 1,
          "importance": 3,
          "materialId": "pcb",
          "requirement": {
            "safety": 5,
            "cost": 3,
            "process": 3,
            "strength": 2,
            "weather": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "RE-SP1025001-YB-23",
          "note": ""
        },
        {
          "id": "bk101-g2",
          "parentId": "",
          "kind": "group",
          "name": "车架与脚管",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "bk101-p8",
          "parentId": "bk101-g2",
          "kind": "part",
          "name": "车身主架（焊接件）",
          "role": "结构件",
          "qty": 1,
          "importance": 5,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 5.5,
          "sku": "",
          "note": "BOM 未单列，按整机估算"
        },
        {
          "id": "bk101-p9",
          "parentId": "bk101-g2",
          "kind": "part",
          "name": "前脚管",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.8,
          "sku": "RE-SP1025001-YB-22",
          "note": ""
        },
        {
          "id": "bk101-p10",
          "parentId": "bk101-g2",
          "kind": "part",
          "name": "后脚管",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.8,
          "sku": "RE-SP1025001-YB-21",
          "note": ""
        },
        {
          "id": "bk101-g3",
          "parentId": "",
          "kind": "group",
          "name": "操控与坐垫",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "bk101-p11",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "扶手",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.8,
          "sku": "RE-SP1025001-YB-01",
          "note": ""
        },
        {
          "id": "bk101-p12",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "电子表",
          "role": "电子件",
          "qty": 1,
          "importance": 3,
          "materialId": "pcb",
          "requirement": {
            "safety": 5,
            "cost": 3,
            "process": 3,
            "strength": 2,
            "weather": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.2,
          "sku": "RE-SP1025001-YB-02",
          "note": ""
        },
        {
          "id": "bk101-p13",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "刹车杆",
          "role": "功能件",
          "qty": 1,
          "importance": 3,
          "materialId": "steel-cr",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.3,
          "sku": "RE-SP1025001-YB-04",
          "note": ""
        },
        {
          "id": "bk101-p14",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "刹车片",
          "role": "功能件",
          "qty": 1,
          "importance": 3,
          "materialId": "rubber-natural",
          "requirement": {
            "strength": 3,
            "cost": 3,
            "weather": 3,
            "process": 4,
            "safety": 4,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "RE-SP1025001-YB-14",
          "note": ""
        },
        {
          "id": "bk101-p15",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "刹车盖",
          "role": "外观件",
          "qty": 1,
          "importance": 2,
          "materialId": "pp",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "RE-SP1025001-YB-12",
          "note": ""
        },
        {
          "id": "bk101-p16",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "梅花旋钮",
          "role": "外观件",
          "qty": 1,
          "importance": 2,
          "materialId": "pp",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "RE-SP1025001-YB-05",
          "note": "M16"
        },
        {
          "id": "bk101-p17",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "扶手管旋钮",
          "role": "外观件",
          "qty": 1,
          "importance": 2,
          "materialId": "pp",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "RE-SP1025001-YB-06",
          "note": "M8"
        },
        {
          "id": "bk101-p18",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "座椅旋钮",
          "role": "外观件",
          "qty": 1,
          "importance": 2,
          "materialId": "pp",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "RE-SP1025001-YB-07",
          "note": "M10"
        },
        {
          "id": "bk101-p19",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "心率片",
          "role": "电子件",
          "qty": 1,
          "importance": 2,
          "materialId": "pcb",
          "requirement": {
            "safety": 5,
            "cost": 3,
            "process": 3,
            "strength": 2,
            "weather": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.02,
          "sku": "RE-SP1025001-YB-17",
          "note": ""
        },
        {
          "id": "bk101-p20",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "坐垫",
          "role": "软性件",
          "qty": 1,
          "importance": 3,
          "materialId": "leather-pu",
          "requirement": {
            "feel": 4,
            "cost": 4,
            "strength": 2,
            "weather": 3,
            "safety": 3,
            "process": 3,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.5,
          "sku": "RE-SP1025001-YB-24",
          "note": ""
        },
        {
          "id": "bk101-p21",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "扶手泡棉",
          "role": "软性件",
          "qty": 1,
          "importance": 2,
          "materialId": "foam-pu",
          "requirement": {
            "feel": 4,
            "cost": 4,
            "strength": 2,
            "weather": 3,
            "safety": 3,
            "process": 3,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "RE-SP1025001-YB-11",
          "note": "直径 23"
        },
        {
          "id": "bk101-p22",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "扶手塞",
          "role": "外观件",
          "qty": 1,
          "importance": 1,
          "materialId": "pp",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "RE-SP1025001-YB-16",
          "note": ""
        },
        {
          "id": "bk101-p23",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "水壶架",
          "role": "外观件",
          "qty": 1,
          "importance": 2,
          "materialId": "pp",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "RE-SP1025001-YB-18",
          "note": "150×70"
        },
        {
          "id": "bk101-p24",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "前中通塞",
          "role": "外观件",
          "qty": 1,
          "importance": 1,
          "materialId": "pp",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "RE-SP1025001-YB-19",
          "note": ""
        },
        {
          "id": "bk101-p25",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "后中通塞",
          "role": "外观件",
          "qty": 1,
          "importance": 1,
          "materialId": "pp",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "RE-SP1025001-YB-20",
          "note": ""
        },
        {
          "id": "bk101-p26",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "脚管塞",
          "role": "外观件",
          "qty": 1,
          "importance": 1,
          "materialId": "pp",
          "requirement": {
            "feel": 5,
            "cost": 4,
            "weather": 3,
            "process": 4,
            "safety": 3,
            "strength": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.1,
          "sku": "RE-SP1025001-YB-13",
          "note": ""
        },
        {
          "id": "bk101-p27",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "五金包",
          "role": "紧固件",
          "qty": 1,
          "importance": 3,
          "materialId": "steel-galv",
          "requirement": {
            "strength": 4,
            "cost": 4,
            "weather": 4,
            "safety": 3,
            "process": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.4,
          "sku": "RE-SP1025001-YB-08",
          "note": ""
        },
        {
          "id": "bk101-p28",
          "parentId": "bk101-g3",
          "kind": "part",
          "name": "拉马 + 14mm 套筒 + 扳手",
          "role": "紧固件",
          "qty": 1,
          "importance": 2,
          "materialId": "steel-cr",
          "requirement": {
            "strength": 4,
            "cost": 4,
            "weather": 4,
            "safety": 3,
            "process": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.3,
          "sku": "RE-SP1025001-YB-27",
          "note": ""
        },
        {
          "id": "bk101-g4",
          "parentId": "",
          "kind": "group",
          "name": "包装",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "bk101-p29",
          "parentId": "bk101-g4",
          "kind": "part",
          "name": "外箱",
          "role": "包装",
          "qty": 1,
          "importance": 2,
          "materialId": "corrugated",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 1.2,
          "sku": "RE-SP1025001-YB-09",
          "note": "90×74×17cm 实测"
        },
        {
          "id": "bk101-p30",
          "parentId": "bk101-g4",
          "kind": "part",
          "name": "保丽龙",
          "role": "包装",
          "qty": 1,
          "importance": 2,
          "materialId": "epe",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 0.3,
          "sku": "RE-SP1025001-YB-10",
          "note": ""
        }
      ]
    },
    {
      "id": "ts-0125001",
      "name": "竹节置物架 TS0125001（四层）",
      "brand": "REENVIO",
      "category": "furniture",
      "categoryName": "家居家具",
      "subCategory": "置物架",
      "market": "巴西",
      "launchYear": 2026,
      "priceBand": "",
      "positioning": "竹节立柱四层置物架，金属网片 + 木垫板，平板包装",
      "targetUser": "家庭收纳、阳台/厨房小件收纳",
      "competitors": [],
      "specs": {
        "SKU": "TS0125001-B",
        "层数": "4 层",
        "材质": "金属立柱 + 网片 + 木垫板",
        "配件数": "8"
      },
      "marketNotes": [
        {
          "label": "来源",
          "value": "TS001 配件明细表 + 产品目录册 20260629"
        },
        {
          "label": "价格",
          "value": "价格带待补充；补价格后自动计算毛利"
        }
      ],
      "constraints": [
        {
          "id": "ts01-c1",
          "type": "note",
          "label": "层板承重 ≥ 10kg",
          "note": "每层网片/垫板承重需按 10kg 校核"
        }
      ],
      "functions": [
        {
          "id": "fn-ts-0125001-1",
          "name": "框架",
          "metric": "承载能力 / 结构刚度",
          "target": "",
          "principle": "由 2 个部件组成（上立柱、下立柱）；主材 Q235 冷轧钢管。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
          "parts": [
            "ts01-p1",
            "ts01-p2"
          ]
        },
        {
          "id": "fn-ts-0125001-2",
          "name": "层板与网片",
          "metric": "承载能力 / 结构刚度",
          "target": "",
          "principle": "由 2 个部件组成（木垫板、网片）；主材 MDF 密度板、Q235 冷轧钢管。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
          "parts": [
            "ts01-p3",
            "ts01-p4"
          ]
        },
        {
          "id": "fn-ts-0125001-3",
          "name": "五金与配件",
          "metric": "连接强度 / 防松与防锈",
          "target": "",
          "principle": "由 3 个部件组成（卡扣夹片、调节脚、防倒带）；主材 SPCC 冷轧钢板、TPR 热塑性橡胶。以标准五金与紧固件连接各总成，便于装配、维修与更换",
          "parts": [
            "ts01-p5",
            "ts01-p6",
            "ts01-p7"
          ]
        },
        {
          "id": "fn-ts-0125001-4",
          "name": "包装",
          "metric": "包装防护 / 包装体积",
          "target": "",
          "principle": "由 1 个部件组成（外箱）；主材 瓦楞纸箱。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本",
          "parts": [
            "ts01-p8"
          ]
        }
      ],
      "components": [
        {
          "id": "ts01-g1",
          "parentId": "",
          "kind": "group",
          "name": "框架",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "ts01-p1",
          "parentId": "ts01-g1",
          "kind": "part",
          "name": "上立柱",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 1.2,
          "sku": "TSHAPER-001",
          "note": "标签号 B，1 根"
        },
        {
          "id": "ts01-p2",
          "parentId": "ts01-g1",
          "kind": "part",
          "name": "下立柱",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 1.2,
          "sku": "TSHAPER-002",
          "note": "标签号 C，1 根"
        },
        {
          "id": "ts01-g2",
          "parentId": "",
          "kind": "group",
          "name": "层板与网片",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "ts01-p3",
          "parentId": "ts01-g2",
          "kind": "part",
          "name": "木垫板",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "mdf",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.8,
          "sku": "TSHAPER-003",
          "note": "1 张"
        },
        {
          "id": "ts01-p4",
          "parentId": "ts01-g2",
          "kind": "part",
          "name": "网片",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 1.5,
          "sku": "TSHAPER-008",
          "note": "1 个"
        },
        {
          "id": "ts01-g3",
          "parentId": "",
          "kind": "group",
          "name": "五金与配件",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "ts01-p5",
          "parentId": "ts01-g3",
          "kind": "part",
          "name": "卡扣夹片",
          "role": "紧固件",
          "qty": 1,
          "importance": 3,
          "materialId": "steel-cr",
          "requirement": {
            "strength": 4,
            "cost": 4,
            "weather": 4,
            "safety": 3,
            "process": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "TSHAPER-004",
          "note": "一小包 9 个"
        },
        {
          "id": "ts01-p6",
          "parentId": "ts01-g3",
          "kind": "part",
          "name": "调节脚",
          "role": "软性件",
          "qty": 1,
          "importance": 2,
          "materialId": "tpr",
          "requirement": {
            "feel": 4,
            "cost": 4,
            "strength": 2,
            "weather": 3,
            "safety": 3,
            "process": 3,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "TSHAPER-005",
          "note": "4 个一套"
        },
        {
          "id": "ts01-p7",
          "parentId": "ts01-g3",
          "kind": "part",
          "name": "防倒带",
          "role": "软性件",
          "qty": 1,
          "importance": 2,
          "materialId": "pa6",
          "requirement": {
            "feel": 4,
            "cost": 4,
            "strength": 2,
            "weather": 3,
            "safety": 3,
            "process": 3,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "TSHAPER-006",
          "note": "1 包"
        },
        {
          "id": "ts01-g4",
          "parentId": "",
          "kind": "group",
          "name": "包装",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "ts01-p8",
          "parentId": "ts01-g4",
          "kind": "part",
          "name": "外箱",
          "role": "包装",
          "qty": 1,
          "importance": 2,
          "materialId": "corrugated",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 0.8,
          "sku": "TSHAPER-007",
          "note": ""
        }
      ]
    },
    {
      "id": "ts-0225001",
      "name": "葫芦孔置物架 TS0225001（木板款）",
      "brand": "REENVIO",
      "category": "furniture",
      "categoryName": "家居家具",
      "subCategory": "置物架",
      "market": "巴西",
      "launchYear": 2026,
      "priceBand": "",
      "positioning": "葫芦孔立柱 + 木层板置物架，可调层高，平板包装",
      "targetUser": "家庭收纳、书房/客厅展示收纳",
      "competitors": [],
      "specs": {
        "SKU": "TS0225001-B",
        "材质": "金属立柱 + 木层板",
        "层板": "木层板"
      },
      "marketNotes": [
        {
          "label": "来源",
          "value": "葫芦 TS02+TS03 配件表 0203 + 产品目录册 20260629"
        },
        {
          "label": "价格",
          "value": "价格带待补充；补价格后自动计算毛利"
        }
      ],
      "constraints": [
        {
          "id": "ts02-c1",
          "type": "note",
          "label": "层板承重 ≥ 15kg",
          "note": "层板与横梁承重需按 15kg 校核"
        }
      ],
      "functions": [
        {
          "id": "fn-ts-0225001-1",
          "name": "框架",
          "metric": "承载能力 / 结构刚度",
          "target": "",
          "principle": "由 4 个部件组成（立柱、短横梁、连接器 等）；主材 Q235 冷轧钢管、PP 聚丙烯。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
          "parts": [
            "ts02-p1",
            "ts02-p2",
            "ts02-p3",
            "ts02-p8"
          ]
        },
        {
          "id": "fn-ts-0225001-2",
          "name": "五金与配件",
          "metric": "连接强度 / 防松与防锈",
          "target": "",
          "principle": "由 3 个部件组成（脚垫、防倒带、手套）；主材 TPR 热塑性橡胶、尼龙 PA6。以标准五金与紧固件连接各总成，便于装配、维修与更换",
          "parts": [
            "ts02-p4",
            "ts02-p5",
            "ts02-p6"
          ]
        },
        {
          "id": "fn-ts-0225001-3",
          "name": "包装",
          "metric": "包装防护 / 包装体积",
          "target": "",
          "principle": "由 2 个部件组成（包装护角、外箱）；主材 EPE 珍珠棉、瓦楞纸箱。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本",
          "parts": [
            "ts02-p7",
            "ts02-p11"
          ]
        },
        {
          "id": "fn-ts-0225001-4",
          "name": "层板与网片",
          "metric": "承载能力 / 结构刚度",
          "target": "",
          "principle": "由 2 个部件组成（中拉杆、木层板）；主材 Q235 冷轧钢管、多层板（胶合板）。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
          "parts": [
            "ts02-p9",
            "ts02-p10"
          ]
        }
      ],
      "components": [
        {
          "id": "ts02-g1",
          "parentId": "",
          "kind": "group",
          "name": "框架",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "ts02-p1",
          "parentId": "ts02-g1",
          "kind": "part",
          "name": "立柱",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 1.2,
          "sku": "TSHAPER-009",
          "note": "1 根"
        },
        {
          "id": "ts02-p2",
          "parentId": "ts02-g1",
          "kind": "part",
          "name": "短横梁",
          "role": "结构件",
          "qty": 1,
          "importance": 3,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.3,
          "sku": "TSHAPER-010",
          "note": "1 根"
        },
        {
          "id": "ts02-p3",
          "parentId": "ts02-g1",
          "kind": "part",
          "name": "连接器",
          "role": "紧固件",
          "qty": 1,
          "importance": 2,
          "materialId": "pp",
          "requirement": {
            "strength": 4,
            "cost": 4,
            "weather": 4,
            "safety": 3,
            "process": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "TSHAPER-011",
          "note": "1 个"
        },
        {
          "id": "ts02-g2",
          "parentId": "",
          "kind": "group",
          "name": "五金与配件",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "ts02-p4",
          "parentId": "ts02-g2",
          "kind": "part",
          "name": "脚垫",
          "role": "软性件",
          "qty": 1,
          "importance": 1,
          "materialId": "tpr",
          "requirement": {
            "feel": 4,
            "cost": 4,
            "strength": 2,
            "weather": 3,
            "safety": 3,
            "process": 3,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "TSHAPER-012",
          "note": "1 个"
        },
        {
          "id": "ts02-p5",
          "parentId": "ts02-g2",
          "kind": "part",
          "name": "防倒带",
          "role": "软性件",
          "qty": 1,
          "importance": 2,
          "materialId": "pa6",
          "requirement": {
            "feel": 4,
            "cost": 4,
            "strength": 2,
            "weather": 3,
            "safety": 3,
            "process": 3,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "TSHAPER-013",
          "note": "1 包"
        },
        {
          "id": "ts02-p6",
          "parentId": "ts02-g2",
          "kind": "part",
          "name": "手套",
          "role": "软性件",
          "qty": 1,
          "importance": 1,
          "materialId": "felt",
          "requirement": {
            "feel": 4,
            "cost": 4,
            "strength": 2,
            "weather": 3,
            "safety": 3,
            "process": 3,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "TSHAPER-014",
          "note": "1 双"
        },
        {
          "id": "ts02-g3",
          "parentId": "",
          "kind": "group",
          "name": "包装",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "ts02-p7",
          "parentId": "ts02-g3",
          "kind": "part",
          "name": "包装护角",
          "role": "包装",
          "qty": 1,
          "importance": 1,
          "materialId": "epe",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 0.1,
          "sku": "TSHAPER-015",
          "note": "1 个"
        },
        {
          "id": "ts02-p8",
          "parentId": "ts02-g1",
          "kind": "part",
          "name": "长横梁",
          "role": "结构件",
          "qty": 1,
          "importance": 3,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.6,
          "sku": "TSHAPER-M-001",
          "note": "1 根"
        },
        {
          "id": "ts02-g4",
          "parentId": "",
          "kind": "group",
          "name": "层板与网片",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "ts02-p9",
          "parentId": "ts02-g4",
          "kind": "part",
          "name": "中拉杆",
          "role": "结构件",
          "qty": 1,
          "importance": 3,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.3,
          "sku": "TSHAPER-M-002",
          "note": "1 根"
        },
        {
          "id": "ts02-p10",
          "parentId": "ts02-g4",
          "kind": "part",
          "name": "木层板",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "plywood",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 1.2,
          "sku": "TSHAPER-M-003",
          "note": "1 张"
        },
        {
          "id": "ts02-p11",
          "parentId": "ts02-g3",
          "kind": "part",
          "name": "外箱",
          "role": "包装",
          "qty": 1,
          "importance": 2,
          "materialId": "corrugated",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 1,
          "sku": "TSHAPER-M-004",
          "note": ""
        }
      ]
    },
    {
      "id": "ts-0325001",
      "name": "葫芦孔置物架 TS0325001（铁板款）",
      "brand": "REENVIO",
      "category": "furniture",
      "categoryName": "家居家具",
      "subCategory": "置物架",
      "market": "巴西",
      "launchYear": 2026,
      "priceBand": "",
      "positioning": "葫芦孔立柱 + 铁层板置物架，可调层高，平板包装",
      "targetUser": "家庭收纳、阳台/厨房耐用收纳",
      "competitors": [],
      "specs": {
        "SKU": "TS0325001-B",
        "材质": "金属立柱 + 铁层板",
        "层板": "铁层板"
      },
      "marketNotes": [
        {
          "label": "来源",
          "value": "葫芦 TS02+TS03 配件表 0203 + 产品目录册 20260629"
        },
        {
          "label": "价格",
          "value": "价格带待补充；补价格后自动计算毛利"
        }
      ],
      "constraints": [
        {
          "id": "ts03-c1",
          "type": "note",
          "label": "层板承重 ≥ 20kg",
          "note": "铁层板与横梁承重需按 20kg 校核"
        }
      ],
      "functions": [
        {
          "id": "fn-ts-0325001-1",
          "name": "框架",
          "metric": "承载能力 / 结构刚度",
          "target": "",
          "principle": "由 4 个部件组成（立柱、短横梁、连接器 等）；主材 Q235 冷轧钢管、PP 聚丙烯。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
          "parts": [
            "ts03-p1",
            "ts03-p2",
            "ts03-p3",
            "ts03-p8"
          ]
        },
        {
          "id": "fn-ts-0325001-2",
          "name": "五金与配件",
          "metric": "连接强度 / 防松与防锈",
          "target": "",
          "principle": "由 3 个部件组成（脚垫、防倒带、手套）；主材 TPR 热塑性橡胶、尼龙 PA6。以标准五金与紧固件连接各总成，便于装配、维修与更换",
          "parts": [
            "ts03-p4",
            "ts03-p5",
            "ts03-p6"
          ]
        },
        {
          "id": "fn-ts-0325001-3",
          "name": "包装",
          "metric": "包装防护 / 包装体积",
          "target": "",
          "principle": "由 2 个部件组成（包装护角、外箱）；主材 EPE 珍珠棉、瓦楞纸箱。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本",
          "parts": [
            "ts03-p7",
            "ts03-p10"
          ]
        },
        {
          "id": "fn-ts-0325001-4",
          "name": "层板与网片",
          "metric": "承载能力 / 结构刚度",
          "target": "",
          "principle": "由 1 个部件组成（铁层板）；主材 SPCC 冷轧钢板。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
          "parts": [
            "ts03-p9"
          ]
        }
      ],
      "components": [
        {
          "id": "ts03-g1",
          "parentId": "",
          "kind": "group",
          "name": "框架",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "ts03-p1",
          "parentId": "ts03-g1",
          "kind": "part",
          "name": "立柱",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 1.2,
          "sku": "TSHAPER-009",
          "note": "1 根"
        },
        {
          "id": "ts03-p2",
          "parentId": "ts03-g1",
          "kind": "part",
          "name": "短横梁",
          "role": "结构件",
          "qty": 1,
          "importance": 3,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.3,
          "sku": "TSHAPER-010",
          "note": "1 根"
        },
        {
          "id": "ts03-p3",
          "parentId": "ts03-g1",
          "kind": "part",
          "name": "连接器",
          "role": "紧固件",
          "qty": 1,
          "importance": 2,
          "materialId": "pp",
          "requirement": {
            "strength": 4,
            "cost": 4,
            "weather": 4,
            "safety": 3,
            "process": 3,
            "feel": 2,
            "light": 4,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "TSHAPER-011",
          "note": "1 个"
        },
        {
          "id": "ts03-g2",
          "parentId": "",
          "kind": "group",
          "name": "五金与配件",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "ts03-p4",
          "parentId": "ts03-g2",
          "kind": "part",
          "name": "脚垫",
          "role": "软性件",
          "qty": 1,
          "importance": 1,
          "materialId": "tpr",
          "requirement": {
            "feel": 4,
            "cost": 4,
            "strength": 2,
            "weather": 3,
            "safety": 3,
            "process": 3,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "TSHAPER-012",
          "note": "1 个"
        },
        {
          "id": "ts03-p5",
          "parentId": "ts03-g2",
          "kind": "part",
          "name": "防倒带",
          "role": "软性件",
          "qty": 1,
          "importance": 2,
          "materialId": "pa6",
          "requirement": {
            "feel": 4,
            "cost": 4,
            "strength": 2,
            "weather": 3,
            "safety": 3,
            "process": 3,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "TSHAPER-013",
          "note": "1 包"
        },
        {
          "id": "ts03-p6",
          "parentId": "ts03-g2",
          "kind": "part",
          "name": "手套",
          "role": "软性件",
          "qty": 1,
          "importance": 1,
          "materialId": "felt",
          "requirement": {
            "feel": 4,
            "cost": 4,
            "strength": 2,
            "weather": 3,
            "safety": 3,
            "process": 3,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.05,
          "sku": "TSHAPER-014",
          "note": "1 双"
        },
        {
          "id": "ts03-g3",
          "parentId": "",
          "kind": "group",
          "name": "包装",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "ts03-p7",
          "parentId": "ts03-g3",
          "kind": "part",
          "name": "包装护角",
          "role": "包装",
          "qty": 1,
          "importance": 1,
          "materialId": "epe",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 0.1,
          "sku": "TSHAPER-015",
          "note": "1 个"
        },
        {
          "id": "ts03-p8",
          "parentId": "ts03-g1",
          "kind": "part",
          "name": "长横梁",
          "role": "结构件",
          "qty": 1,
          "importance": 3,
          "materialId": "steel-q235",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 0.6,
          "sku": "TSHAPER-T-001",
          "note": "1 根"
        },
        {
          "id": "ts03-g4",
          "parentId": "",
          "kind": "group",
          "name": "层板与网片",
          "role": "",
          "qty": 1,
          "importance": 0,
          "materialId": ""
        },
        {
          "id": "ts03-p9",
          "parentId": "ts03-g4",
          "kind": "part",
          "name": "铁层板",
          "role": "结构件",
          "qty": 1,
          "importance": 4,
          "materialId": "steel-cr",
          "requirement": {
            "strength": 5,
            "cost": 4,
            "weather": 3,
            "process": 3,
            "safety": 3,
            "feel": 2,
            "light": 3,
            "eco": 2
          },
          "weightKg": 1.5,
          "sku": "TSHAPER-T-002",
          "note": "1 张"
        },
        {
          "id": "ts03-p10",
          "parentId": "ts03-g3",
          "kind": "part",
          "name": "外箱",
          "role": "包装",
          "qty": 1,
          "importance": 2,
          "materialId": "corrugated",
          "requirement": {
            "cost": 5,
            "eco": 3,
            "safety": 3,
            "strength": 2,
            "light": 4,
            "process": 4,
            "feel": 1,
            "weather": 2
          },
          "weightKg": 1,
          "sku": "TSHAPER-T-003",
          "note": ""
        }
      ]
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
