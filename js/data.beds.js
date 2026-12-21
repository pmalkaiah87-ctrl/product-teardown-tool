/* 拆解台 · 6 款铁架床（数据源：6款铁架床实际测量数据(1).xls + 铁架床SKU一览表 260116） */
(function (root) {
  'use strict';
  const PRODUCTS = [
  {
    "id": "bed-2401",
    "name": "铁架床 2401（单人）",
    "brand": "REENVIO",
    "category": "furniture",
    "categoryName": "家居家具",
    "subCategory": "铁架床",
    "market": "巴西",
    "priceBand": "",
    "launchYear": 2026,
    "positioning": "平板包装金属床架 · 单人",
    "targetUser": "公寓/租房/客卧，看重承重、防锈与易组装",
    "competitors": [],
    "specs": {
      "型号": "2401",
      "SKU": "RC0724001",
      "床型": "单人",
      "包装尺寸": "95 × 23 × 9 cm",
      "整箱重量": "9.1 kg"
    },
    "marketNotes": [
      {
        "label": "实测",
        "value": "包装 95 × 23 × 9 cm、整箱 9.1 kg（2026-12 实测数据）"
      },
      {
        "label": "物流",
        "value": "单箱 ≤ 16 kg，适配 Mercado Livre / Shopee 自发货"
      },
      {
        "label": "价格",
        "value": "价格带待补充；补价格后可算毛利率"
      }
    ],
    "constraints": [
      {
        "id": "bed-2401-c1",
        "label": "平板包装单箱 ≤ 16kg",
        "type": "note",
        "note": "实测整箱 9.1 kg，长边 95 cm"
      },
      {
        "id": "bed-2401-c2",
        "label": "防锈与装配公差",
        "type": "note",
        "note": "潮湿地区建议喷塑层盐雾 ≥ 48h；螺丝连接需控制公差"
      }
    ],
    "functions": [
      {
        "id": "fn-bed-2401-1",
        "name": "管件",
        "metric": "承载能力 / 结构刚度",
        "target": "",
        "principle": "由 4 个部件组成（床脚杆（A/D 通用）、侧边梁E杆、床尾床头杆F杆 等）；主材 Q235 冷轧钢管。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
        "parts": [
          "bed-2401-p1",
          "bed-2401-p2",
          "bed-2401-p3",
          "bed-2401-p5"
        ]
      },
      {
        "id": "fn-bed-2401-2",
        "name": "床板",
        "metric": "承载能力 / 结构刚度",
        "target": "",
        "principle": "由 1 个部件组成（鱼骨排）；主材 多层板（胶合板）。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
        "parts": [
          "bed-2401-p4"
        ]
      },
      {
        "id": "fn-bed-2401-3",
        "name": "五金配件",
        "metric": "连接强度 / 防松与防锈",
        "target": "",
        "principle": "由 2 个部件组成（螺丝包、床脚管塞（通用））；主材 SPCC 冷轧钢板、TPR 热塑性橡胶。以标准五金与紧固件连接各总成，便于装配、维修与更换",
        "parts": [
          "bed-2401-p6",
          "bed-2401-p7"
        ]
      },
      {
        "id": "fn-bed-2401-4",
        "name": "包装",
        "metric": "包装防护 / 包装体积",
        "target": "",
        "principle": "由 1 个部件组成（纸箱）；主材 瓦楞纸箱。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本",
        "parts": [
          "bed-2401-p8"
        ]
      }
    ],
    "components": [
      {
        "id": "bed-2401-g-tube",
        "parentId": "",
        "kind": "group",
        "name": "管件",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "床架主结构管件"
      },
      {
        "id": "bed-2401-g-slats",
        "parentId": "",
        "kind": "group",
        "name": "床板",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "鱼骨排/排骨条"
      },
      {
        "id": "bed-2401-g-hw",
        "parentId": "",
        "kind": "group",
        "name": "五金配件",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "螺丝包与管塞"
      },
      {
        "id": "bed-2401-g-pack",
        "parentId": "",
        "kind": "group",
        "name": "包装",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "平板包装"
      },
      {
        "id": "bed-2401-p1",
        "parentId": "bed-2401-g-tube",
        "kind": "part",
        "name": "床脚杆（A/D 通用）",
        "role": "结构件",
        "sku": "REENVIO-106",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.64,
        "note": "重量按整箱 9.1 kg 拆分估算"
      },
      {
        "id": "bed-2401-p2",
        "parentId": "bed-2401-g-tube",
        "kind": "part",
        "name": "侧边梁E杆",
        "role": "结构件",
        "sku": "REENVIO-064",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.64,
        "note": "重量按整箱 9.1 kg 拆分估算"
      },
      {
        "id": "bed-2401-p3",
        "parentId": "bed-2401-g-tube",
        "kind": "part",
        "name": "床尾床头杆F杆",
        "role": "结构件",
        "sku": "REENVIO-067",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.64,
        "note": "重量按整箱 9.1 kg 拆分估算"
      },
      {
        "id": "bed-2401-p4",
        "parentId": "bed-2401-g-slats",
        "kind": "part",
        "name": "鱼骨排",
        "role": "结构件",
        "sku": "REENVIO-065",
        "qty": 1,
        "importance": 4,
        "materialId": "plywood",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 0.73,
        "note": "重量按整箱 9.1 kg 拆分估算"
      },
      {
        "id": "bed-2401-p5",
        "parentId": "bed-2401-g-tube",
        "kind": "part",
        "name": "中横梁",
        "role": "结构件",
        "sku": "REENVIO-068",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.64,
        "note": "重量按整箱 9.1 kg 拆分估算"
      },
      {
        "id": "bed-2401-p6",
        "parentId": "bed-2401-g-hw",
        "kind": "part",
        "name": "螺丝包",
        "role": "紧固件",
        "sku": "REENVIO-066",
        "qty": 1,
        "importance": 3,
        "materialId": "steel-cr",
        "requirement": {
          "strength": 4,
          "light": 4,
          "cost": 4,
          "weather": 4,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 0.41,
        "note": "重量按整箱 9.1 kg 拆分估算"
      },
      {
        "id": "bed-2401-p7",
        "parentId": "bed-2401-g-hw",
        "kind": "part",
        "name": "床脚管塞（通用）",
        "role": "软性件",
        "sku": "REENVIO-129",
        "qty": 1,
        "importance": 2,
        "materialId": "tpr",
        "requirement": {
          "strength": 2,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 4,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 0.14,
        "note": "重量按整箱 9.1 kg 拆分估算"
      },
      {
        "id": "bed-2401-p8",
        "parentId": "bed-2401-g-pack",
        "kind": "part",
        "name": "纸箱",
        "role": "包装",
        "sku": "REENVIO-128",
        "qty": 1,
        "importance": 2,
        "materialId": "corrugated",
        "requirement": {
          "strength": 2,
          "light": 4,
          "cost": 5,
          "weather": 2,
          "feel": 1,
          "process": 4,
          "eco": 3,
          "safety": 3
        },
        "weightKg": 1.27,
        "note": "重量按整箱 9.1 kg 拆分估算"
      }
    ]
  },
  {
    "id": "bed-2402",
    "name": "铁架床 2402（双人）",
    "brand": "REENVIO",
    "category": "furniture",
    "categoryName": "家居家具",
    "subCategory": "铁架床",
    "market": "巴西",
    "priceBand": "",
    "launchYear": 2026,
    "positioning": "平板包装金属床架 · 双人",
    "targetUser": "公寓/租房/客卧，看重承重、防锈与易组装",
    "competitors": [],
    "specs": {
      "型号": "2402",
      "SKU": "RC0724002",
      "床型": "双人",
      "包装尺寸": "96 × 28 × 11 cm",
      "整箱重量": "13.89 kg"
    },
    "marketNotes": [
      {
        "label": "实测",
        "value": "包装 96 × 28 × 11 cm、整箱 13.89 kg（2026-12 实测数据）"
      },
      {
        "label": "物流",
        "value": "单箱 ≤ 16 kg，适配 Mercado Livre / Shopee 自发货"
      },
      {
        "label": "价格",
        "value": "价格带待补充；补价格后可算毛利率"
      }
    ],
    "constraints": [
      {
        "id": "bed-2402-c1",
        "label": "平板包装单箱 ≤ 16kg",
        "type": "note",
        "note": "实测整箱 13.89 kg，长边 96 cm"
      },
      {
        "id": "bed-2402-c2",
        "label": "防锈与装配公差",
        "type": "note",
        "note": "潮湿地区建议喷塑层盐雾 ≥ 48h；螺丝连接需控制公差"
      }
    ],
    "functions": [
      {
        "id": "fn-bed-2402-1",
        "name": "管件",
        "metric": "承载能力 / 结构刚度",
        "target": "",
        "principle": "由 5 个部件组成（床脚杆（A/D 通用）、侧边梁E杆、中纵梁G杆 等）；主材 Q235 冷轧钢管。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
        "parts": [
          "bed-2402-p1",
          "bed-2402-p2",
          "bed-2402-p3",
          "bed-2402-p4",
          "bed-2402-p6"
        ]
      },
      {
        "id": "fn-bed-2402-2",
        "name": "床板",
        "metric": "承载能力 / 结构刚度",
        "target": "",
        "principle": "由 1 个部件组成（鱼骨排）；主材 多层板（胶合板）。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
        "parts": [
          "bed-2402-p5"
        ]
      },
      {
        "id": "fn-bed-2402-3",
        "name": "五金配件",
        "metric": "连接强度 / 防松与防锈",
        "target": "",
        "principle": "由 1 个部件组成（螺丝包）；主材 SPCC 冷轧钢板。以标准五金与紧固件连接各总成，便于装配、维修与更换",
        "parts": [
          "bed-2402-p7"
        ]
      },
      {
        "id": "fn-bed-2402-4",
        "name": "包装",
        "metric": "包装防护 / 包装体积",
        "target": "",
        "principle": "由 1 个部件组成（纸箱）；主材 瓦楞纸箱。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本",
        "parts": [
          "bed-2402-p8"
        ]
      }
    ],
    "components": [
      {
        "id": "bed-2402-g-tube",
        "parentId": "",
        "kind": "group",
        "name": "管件",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "床架主结构管件"
      },
      {
        "id": "bed-2402-g-slats",
        "parentId": "",
        "kind": "group",
        "name": "床板",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "鱼骨排/排骨条"
      },
      {
        "id": "bed-2402-g-hw",
        "parentId": "",
        "kind": "group",
        "name": "五金配件",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "螺丝包与管塞"
      },
      {
        "id": "bed-2402-g-pack",
        "parentId": "",
        "kind": "group",
        "name": "包装",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "平板包装"
      },
      {
        "id": "bed-2402-p1",
        "parentId": "bed-2402-g-tube",
        "kind": "part",
        "name": "床脚杆（A/D 通用）",
        "role": "结构件",
        "sku": "REENVIO-106",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 2,
        "note": "重量按整箱 13.89 kg 拆分估算"
      },
      {
        "id": "bed-2402-p2",
        "parentId": "bed-2402-g-tube",
        "kind": "part",
        "name": "侧边梁E杆",
        "role": "结构件",
        "sku": "REENVIO-064",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 2,
        "note": "重量按整箱 13.89 kg 拆分估算"
      },
      {
        "id": "bed-2402-p3",
        "parentId": "bed-2402-g-tube",
        "kind": "part",
        "name": "中纵梁G杆",
        "role": "结构件",
        "sku": "REENVIO-073",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 2,
        "note": "重量按整箱 13.89 kg 拆分估算"
      },
      {
        "id": "bed-2402-p4",
        "parentId": "bed-2402-g-tube",
        "kind": "part",
        "name": "床头床尾横梁",
        "role": "结构件",
        "sku": "REENVIO-072",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 2,
        "note": "重量按整箱 13.89 kg 拆分估算"
      },
      {
        "id": "bed-2402-p5",
        "parentId": "bed-2402-g-slats",
        "kind": "part",
        "name": "鱼骨排",
        "role": "结构件",
        "sku": "REENVIO-069",
        "qty": 1,
        "importance": 4,
        "materialId": "plywood",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.11,
        "note": "重量按整箱 13.89 kg 拆分估算"
      },
      {
        "id": "bed-2402-p6",
        "parentId": "bed-2402-g-tube",
        "kind": "part",
        "name": "中横梁",
        "role": "结构件",
        "sku": "REENVIO-071",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 2,
        "note": "重量按整箱 13.89 kg 拆分估算"
      },
      {
        "id": "bed-2402-p7",
        "parentId": "bed-2402-g-hw",
        "kind": "part",
        "name": "螺丝包",
        "role": "紧固件",
        "sku": "REENVIO-070",
        "qty": 1,
        "importance": 3,
        "materialId": "steel-cr",
        "requirement": {
          "strength": 4,
          "light": 4,
          "cost": 4,
          "weather": 4,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 0.63,
        "note": "重量按整箱 13.89 kg 拆分估算"
      },
      {
        "id": "bed-2402-p8",
        "parentId": "bed-2402-g-pack",
        "kind": "part",
        "name": "纸箱",
        "role": "包装",
        "sku": "REENVIO-127",
        "qty": 1,
        "importance": 2,
        "materialId": "corrugated",
        "requirement": {
          "strength": 2,
          "light": 4,
          "cost": 5,
          "weather": 2,
          "feel": 1,
          "process": 4,
          "eco": 3,
          "safety": 3
        },
        "weightKg": 2.15,
        "note": "重量按整箱 13.89 kg 拆分估算"
      }
    ]
  },
  {
    "id": "bed-2403",
    "name": "铁架床 2403（双人）",
    "brand": "REENVIO",
    "category": "furniture",
    "categoryName": "家居家具",
    "subCategory": "铁架床",
    "market": "巴西",
    "priceBand": "",
    "launchYear": 2026,
    "positioning": "平板包装金属床架 · 双人",
    "targetUser": "公寓/租房/客卧，看重承重、防锈与易组装",
    "competitors": [],
    "specs": {
      "型号": "2403",
      "SKU": "RC0724003",
      "床型": "双人",
      "包装尺寸": "99 × 31 × 10 cm",
      "整箱重量": "14.77 kg"
    },
    "marketNotes": [
      {
        "label": "实测",
        "value": "包装 99 × 31 × 10 cm、整箱 14.77 kg（2026-12 实测数据）"
      },
      {
        "label": "物流",
        "value": "单箱 ≤ 16 kg，适配 Mercado Livre / Shopee 自发货"
      },
      {
        "label": "价格",
        "value": "价格带待补充；补价格后可算毛利率"
      }
    ],
    "constraints": [
      {
        "id": "bed-2403-c1",
        "label": "平板包装单箱 ≤ 16kg",
        "type": "note",
        "note": "实测整箱 14.77 kg，长边 99 cm"
      },
      {
        "id": "bed-2403-c2",
        "label": "防锈与装配公差",
        "type": "note",
        "note": "潮湿地区建议喷塑层盐雾 ≥ 48h；螺丝连接需控制公差"
      }
    ],
    "functions": [
      {
        "id": "fn-bed-2403-1",
        "name": "管件",
        "metric": "承载能力 / 结构刚度",
        "target": "",
        "principle": "由 5 个部件组成（床脚杆（A/D 通用）、侧边梁E杆、中纵梁G杆 等）；主材 Q235 冷轧钢管。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
        "parts": [
          "bed-2403-p1",
          "bed-2403-p2",
          "bed-2403-p3",
          "bed-2403-p4",
          "bed-2403-p6"
        ]
      },
      {
        "id": "fn-bed-2403-2",
        "name": "床板",
        "metric": "承载能力 / 结构刚度",
        "target": "",
        "principle": "由 1 个部件组成（鱼骨排）；主材 多层板（胶合板）。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
        "parts": [
          "bed-2403-p5"
        ]
      },
      {
        "id": "fn-bed-2403-3",
        "name": "五金配件",
        "metric": "连接强度 / 防松与防锈",
        "target": "",
        "principle": "由 1 个部件组成（螺丝包（含排骨条 16 根））；主材 SPCC 冷轧钢板。以标准五金与紧固件连接各总成，便于装配、维修与更换",
        "parts": [
          "bed-2403-p7"
        ]
      },
      {
        "id": "fn-bed-2403-4",
        "name": "包装",
        "metric": "包装防护 / 包装体积",
        "target": "",
        "principle": "由 1 个部件组成（纸箱）；主材 瓦楞纸箱。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本",
        "parts": [
          "bed-2403-p8"
        ]
      }
    ],
    "components": [
      {
        "id": "bed-2403-g-tube",
        "parentId": "",
        "kind": "group",
        "name": "管件",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "床架主结构管件"
      },
      {
        "id": "bed-2403-g-slats",
        "parentId": "",
        "kind": "group",
        "name": "床板",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "鱼骨排/排骨条"
      },
      {
        "id": "bed-2403-g-hw",
        "parentId": "",
        "kind": "group",
        "name": "五金配件",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "螺丝包与管塞"
      },
      {
        "id": "bed-2403-g-pack",
        "parentId": "",
        "kind": "group",
        "name": "包装",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "平板包装"
      },
      {
        "id": "bed-2403-p1",
        "parentId": "bed-2403-g-tube",
        "kind": "part",
        "name": "床脚杆（A/D 通用）",
        "role": "结构件",
        "sku": "REENVIO-106",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 2.13,
        "note": "重量按整箱 14.77 kg 拆分估算"
      },
      {
        "id": "bed-2403-p2",
        "parentId": "bed-2403-g-tube",
        "kind": "part",
        "name": "侧边梁E杆",
        "role": "结构件",
        "sku": "REENVIO-107",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 2.13,
        "note": "重量按整箱 14.77 kg 拆分估算"
      },
      {
        "id": "bed-2403-p3",
        "parentId": "bed-2403-g-tube",
        "kind": "part",
        "name": "中纵梁G杆",
        "role": "结构件",
        "sku": "REENVIO-108",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 2.13,
        "note": "重量按整箱 14.77 kg 拆分估算"
      },
      {
        "id": "bed-2403-p4",
        "parentId": "bed-2403-g-tube",
        "kind": "part",
        "name": "床头床尾横梁",
        "role": "结构件",
        "sku": "REENVIO-109",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 2.13,
        "note": "重量按整箱 14.77 kg 拆分估算"
      },
      {
        "id": "bed-2403-p5",
        "parentId": "bed-2403-g-slats",
        "kind": "part",
        "name": "鱼骨排",
        "role": "结构件",
        "sku": "REENVIO-110",
        "qty": 1,
        "importance": 4,
        "materialId": "plywood",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.18,
        "note": "重量按整箱 14.77 kg 拆分估算"
      },
      {
        "id": "bed-2403-p6",
        "parentId": "bed-2403-g-tube",
        "kind": "part",
        "name": "中横梁",
        "role": "结构件",
        "sku": "REENVIO-113",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 2.13,
        "note": "重量按整箱 14.77 kg 拆分估算"
      },
      {
        "id": "bed-2403-p7",
        "parentId": "bed-2403-g-hw",
        "kind": "part",
        "name": "螺丝包（含排骨条 16 根）",
        "role": "紧固件",
        "sku": "REENVIO-126",
        "qty": 1,
        "importance": 3,
        "materialId": "steel-cr",
        "requirement": {
          "strength": 4,
          "light": 4,
          "cost": 4,
          "weather": 4,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 0.66,
        "note": "重量按整箱 14.77 kg 拆分估算"
      },
      {
        "id": "bed-2403-p8",
        "parentId": "bed-2403-g-pack",
        "kind": "part",
        "name": "纸箱",
        "role": "包装",
        "sku": "REENVIO-125",
        "qty": 1,
        "importance": 2,
        "materialId": "corrugated",
        "requirement": {
          "strength": 2,
          "light": 4,
          "cost": 5,
          "weather": 2,
          "feel": 1,
          "process": 4,
          "eco": 3,
          "safety": 3
        },
        "weightKg": 2.29,
        "note": "重量按整箱 14.77 kg 拆分估算"
      }
    ]
  },
  {
    "id": "bed-2501",
    "name": "铁架床 2501（单人）",
    "brand": "REENVIO",
    "category": "furniture",
    "categoryName": "家居家具",
    "subCategory": "铁架床",
    "market": "巴西",
    "priceBand": "",
    "launchYear": 2026,
    "positioning": "平板包装金属床架 · 单人",
    "targetUser": "公寓/租房/客卧，看重承重、防锈与易组装",
    "competitors": [],
    "specs": {
      "型号": "2501",
      "SKU": "RC0725001",
      "床型": "单人",
      "包装尺寸": "98 × 26 × 9 cm",
      "整箱重量": "9.9 kg"
    },
    "marketNotes": [
      {
        "label": "实测",
        "value": "包装 98 × 26 × 9 cm、整箱 9.9 kg（2026-12 实测数据）"
      },
      {
        "label": "物流",
        "value": "单箱 ≤ 16 kg，适配 Mercado Livre / Shopee 自发货"
      },
      {
        "label": "价格",
        "value": "价格带待补充；补价格后可算毛利率"
      }
    ],
    "constraints": [
      {
        "id": "bed-2501-c1",
        "label": "平板包装单箱 ≤ 16kg",
        "type": "note",
        "note": "实测整箱 9.9 kg，长边 98 cm"
      },
      {
        "id": "bed-2501-c2",
        "label": "防锈与装配公差",
        "type": "note",
        "note": "潮湿地区建议喷塑层盐雾 ≥ 48h；螺丝连接需控制公差"
      }
    ],
    "functions": [
      {
        "id": "fn-bed-2501-1",
        "name": "管件",
        "metric": "承载能力 / 结构刚度",
        "target": "",
        "principle": "由 7 个部件组成（床头A杆、床头B杆、床脚杆（A/D 通用） 等）；主材 Q235 冷轧钢管。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
        "parts": [
          "bed-2501-p1",
          "bed-2501-p2",
          "bed-2501-p3",
          "bed-2501-p4",
          "bed-2501-p5",
          "bed-2501-p7",
          "bed-2501-p8"
        ]
      },
      {
        "id": "fn-bed-2501-2",
        "name": "床板",
        "metric": "承载能力 / 结构刚度",
        "target": "",
        "principle": "由 1 个部件组成（鱼骨排）；主材 多层板（胶合板）。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
        "parts": [
          "bed-2501-p6"
        ]
      },
      {
        "id": "fn-bed-2501-3",
        "name": "五金配件",
        "metric": "连接强度 / 防松与防锈",
        "target": "",
        "principle": "由 1 个部件组成（螺丝包）；主材 SPCC 冷轧钢板。以标准五金与紧固件连接各总成，便于装配、维修与更换",
        "parts": [
          "bed-2501-p9"
        ]
      },
      {
        "id": "fn-bed-2501-4",
        "name": "包装",
        "metric": "包装防护 / 包装体积",
        "target": "",
        "principle": "由 1 个部件组成（纸箱）；主材 瓦楞纸箱。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本",
        "parts": [
          "bed-2501-p10"
        ]
      }
    ],
    "components": [
      {
        "id": "bed-2501-g-tube",
        "parentId": "",
        "kind": "group",
        "name": "管件",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "床架主结构管件"
      },
      {
        "id": "bed-2501-g-slats",
        "parentId": "",
        "kind": "group",
        "name": "床板",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "鱼骨排/排骨条"
      },
      {
        "id": "bed-2501-g-hw",
        "parentId": "",
        "kind": "group",
        "name": "五金配件",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "螺丝包与管塞"
      },
      {
        "id": "bed-2501-g-pack",
        "parentId": "",
        "kind": "group",
        "name": "包装",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "平板包装"
      },
      {
        "id": "bed-2501-p1",
        "parentId": "bed-2501-g-tube",
        "kind": "part",
        "name": "床头A杆",
        "role": "结构件",
        "sku": "REENVIO-094",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.02,
        "note": "重量按整箱 9.9 kg 拆分估算"
      },
      {
        "id": "bed-2501-p2",
        "parentId": "bed-2501-g-tube",
        "kind": "part",
        "name": "床头B杆",
        "role": "结构件",
        "sku": "REENVIO-095",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.02,
        "note": "重量按整箱 9.9 kg 拆分估算"
      },
      {
        "id": "bed-2501-p3",
        "parentId": "bed-2501-g-tube",
        "kind": "part",
        "name": "床脚杆（A/D 通用）",
        "role": "结构件",
        "sku": "REENVIO-106",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.02,
        "note": "重量按整箱 9.9 kg 拆分估算"
      },
      {
        "id": "bed-2501-p4",
        "parentId": "bed-2501-g-tube",
        "kind": "part",
        "name": "侧边梁E杆",
        "role": "结构件",
        "sku": "REENVIO-064",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.02,
        "note": "重量按整箱 9.9 kg 拆分估算"
      },
      {
        "id": "bed-2501-p5",
        "parentId": "bed-2501-g-tube",
        "kind": "part",
        "name": "床尾杆F杆",
        "role": "结构件",
        "sku": "REENVIO-067",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.02,
        "note": "重量按整箱 9.9 kg 拆分估算"
      },
      {
        "id": "bed-2501-p6",
        "parentId": "bed-2501-g-slats",
        "kind": "part",
        "name": "鱼骨排",
        "role": "结构件",
        "sku": "REENVIO-065",
        "qty": 1,
        "importance": 4,
        "materialId": "plywood",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 0.79,
        "note": "重量按整箱 9.9 kg 拆分估算"
      },
      {
        "id": "bed-2501-p7",
        "parentId": "bed-2501-g-tube",
        "kind": "part",
        "name": "床头横杆M杆",
        "role": "结构件",
        "sku": "REENVIO-098",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.02,
        "note": "重量按整箱 9.9 kg 拆分估算"
      },
      {
        "id": "bed-2501-p8",
        "parentId": "bed-2501-g-tube",
        "kind": "part",
        "name": "中横梁",
        "role": "结构件",
        "sku": "REENVIO-068",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.02,
        "note": "重量按整箱 9.9 kg 拆分估算"
      },
      {
        "id": "bed-2501-p9",
        "parentId": "bed-2501-g-hw",
        "kind": "part",
        "name": "螺丝包",
        "role": "紧固件",
        "sku": "REENVIO-099",
        "qty": 1,
        "importance": 3,
        "materialId": "steel-cr",
        "requirement": {
          "strength": 4,
          "light": 4,
          "cost": 4,
          "weather": 4,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 0.45,
        "note": "重量按整箱 9.9 kg 拆分估算"
      },
      {
        "id": "bed-2501-p10",
        "parentId": "bed-2501-g-pack",
        "kind": "part",
        "name": "纸箱",
        "role": "包装",
        "sku": "REENVIO-122",
        "qty": 1,
        "importance": 2,
        "materialId": "corrugated",
        "requirement": {
          "strength": 2,
          "light": 4,
          "cost": 5,
          "weather": 2,
          "feel": 1,
          "process": 4,
          "eco": 3,
          "safety": 3
        },
        "weightKg": 1.53,
        "note": "重量按整箱 9.9 kg 拆分估算"
      }
    ]
  },
  {
    "id": "bed-2502",
    "name": "铁架床 2502（双人）",
    "brand": "REENVIO",
    "category": "furniture",
    "categoryName": "家居家具",
    "subCategory": "铁架床",
    "market": "巴西",
    "priceBand": "",
    "launchYear": 2026,
    "positioning": "平板包装金属床架 · 双人 · 158 × 198 cm",
    "targetUser": "公寓/租房/客卧，看重承重、防锈与易组装",
    "competitors": [],
    "specs": {
      "型号": "2502",
      "SKU": "RC0725002",
      "床型": "双人",
      "包装尺寸": "98 × 30 × 11 cm",
      "整箱重量": "14.9 kg",
      "适配床垫": "158 × 198 cm"
    },
    "marketNotes": [
      {
        "label": "实测",
        "value": "包装 98 × 30 × 11 cm、整箱 14.9 kg（2026-12 实测数据）"
      },
      {
        "label": "物流",
        "value": "单箱 ≤ 16 kg，适配 Mercado Livre / Shopee 自发货"
      },
      {
        "label": "价格",
        "value": "价格带待补充；补价格后可算毛利率"
      }
    ],
    "constraints": [
      {
        "id": "bed-2502-c1",
        "label": "平板包装单箱 ≤ 16kg",
        "type": "note",
        "note": "实测整箱 14.9 kg，长边 98 cm"
      },
      {
        "id": "bed-2502-c2",
        "label": "防锈与装配公差",
        "type": "note",
        "note": "潮湿地区建议喷塑层盐雾 ≥ 48h；螺丝连接需控制公差"
      }
    ],
    "functions": [
      {
        "id": "fn-bed-2502-1",
        "name": "管件",
        "metric": "承载能力 / 结构刚度",
        "target": "",
        "principle": "由 10 个部件组成（床头竖杆A杆、床头竖杆B杆、床头竖杆C杆 等）；主材 Q235 冷轧钢管。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
        "parts": [
          "bed-2502-p1",
          "bed-2502-p2",
          "bed-2502-p3",
          "bed-2502-p4",
          "bed-2502-p5",
          "bed-2502-p6",
          "bed-2502-p7",
          "bed-2502-p9",
          "bed-2502-p10",
          "bed-2502-p11"
        ]
      },
      {
        "id": "fn-bed-2502-2",
        "name": "床板",
        "metric": "承载能力 / 结构刚度",
        "target": "",
        "principle": "由 1 个部件组成（鱼骨排）；主材 多层板（胶合板）。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
        "parts": [
          "bed-2502-p8"
        ]
      },
      {
        "id": "fn-bed-2502-3",
        "name": "五金配件",
        "metric": "连接强度 / 防松与防锈",
        "target": "",
        "principle": "由 1 个部件组成（螺丝包）；主材 SPCC 冷轧钢板。以标准五金与紧固件连接各总成，便于装配、维修与更换",
        "parts": [
          "bed-2502-p12"
        ]
      },
      {
        "id": "fn-bed-2502-4",
        "name": "包装",
        "metric": "包装防护 / 包装体积",
        "target": "",
        "principle": "由 1 个部件组成（纸箱）；主材 瓦楞纸箱。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本",
        "parts": [
          "bed-2502-p13"
        ]
      }
    ],
    "components": [
      {
        "id": "bed-2502-g-tube",
        "parentId": "",
        "kind": "group",
        "name": "管件",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "床架主结构管件"
      },
      {
        "id": "bed-2502-g-slats",
        "parentId": "",
        "kind": "group",
        "name": "床板",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "鱼骨排/排骨条"
      },
      {
        "id": "bed-2502-g-hw",
        "parentId": "",
        "kind": "group",
        "name": "五金配件",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "螺丝包与管塞"
      },
      {
        "id": "bed-2502-g-pack",
        "parentId": "",
        "kind": "group",
        "name": "包装",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "平板包装"
      },
      {
        "id": "bed-2502-p1",
        "parentId": "bed-2502-g-tube",
        "kind": "part",
        "name": "床头竖杆A杆",
        "role": "结构件",
        "sku": "REENVIO-094",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.07,
        "note": "重量按整箱 14.9 kg 拆分估算"
      },
      {
        "id": "bed-2502-p2",
        "parentId": "bed-2502-g-tube",
        "kind": "part",
        "name": "床头竖杆B杆",
        "role": "结构件",
        "sku": "REENVIO-095",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.07,
        "note": "重量按整箱 14.9 kg 拆分估算"
      },
      {
        "id": "bed-2502-p3",
        "parentId": "bed-2502-g-tube",
        "kind": "part",
        "name": "床头竖杆C杆",
        "role": "结构件",
        "sku": "REENVIO-100",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.07,
        "note": "重量按整箱 14.9 kg 拆分估算"
      },
      {
        "id": "bed-2502-p4",
        "parentId": "bed-2502-g-tube",
        "kind": "part",
        "name": "侧边梁E杆",
        "role": "结构件",
        "sku": "REENVIO-064",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.07,
        "note": "重量按整箱 14.9 kg 拆分估算"
      },
      {
        "id": "bed-2502-p5",
        "parentId": "bed-2502-g-tube",
        "kind": "part",
        "name": "床脚杆（A/D 通用）",
        "role": "结构件",
        "sku": "REENVIO-106",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.07,
        "note": "重量按整箱 14.9 kg 拆分估算"
      },
      {
        "id": "bed-2502-p6",
        "parentId": "bed-2502-g-tube",
        "kind": "part",
        "name": "中纵梁G杆",
        "role": "结构件",
        "sku": "REENVIO-073",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.07,
        "note": "重量按整箱 14.9 kg 拆分估算"
      },
      {
        "id": "bed-2502-p7",
        "parentId": "bed-2502-g-tube",
        "kind": "part",
        "name": "床头床尾横梁",
        "role": "结构件",
        "sku": "REENVIO-072",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.07,
        "note": "重量按整箱 14.9 kg 拆分估算"
      },
      {
        "id": "bed-2502-p8",
        "parentId": "bed-2502-g-slats",
        "kind": "part",
        "name": "鱼骨排",
        "role": "结构件",
        "sku": "REENVIO-069",
        "qty": 1,
        "importance": 4,
        "materialId": "plywood",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.19,
        "note": "重量按整箱 14.9 kg 拆分估算"
      },
      {
        "id": "bed-2502-p9",
        "parentId": "bed-2502-g-tube",
        "kind": "part",
        "name": "床头横杆M杆",
        "role": "结构件",
        "sku": "REENVIO-101",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.07,
        "note": "重量按整箱 14.9 kg 拆分估算"
      },
      {
        "id": "bed-2502-p10",
        "parentId": "bed-2502-g-tube",
        "kind": "part",
        "name": "床头横杆N杆",
        "role": "结构件",
        "sku": "REENVIO-102",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.07,
        "note": "重量按整箱 14.9 kg 拆分估算"
      },
      {
        "id": "bed-2502-p11",
        "parentId": "bed-2502-g-tube",
        "kind": "part",
        "name": "中横梁",
        "role": "结构件",
        "sku": "REENVIO-071",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.07,
        "note": "重量按整箱 14.9 kg 拆分估算"
      },
      {
        "id": "bed-2502-p12",
        "parentId": "bed-2502-g-hw",
        "kind": "part",
        "name": "螺丝包",
        "role": "紧固件",
        "sku": "REENVIO-114",
        "qty": 1,
        "importance": 3,
        "materialId": "steel-cr",
        "requirement": {
          "strength": 4,
          "light": 4,
          "cost": 4,
          "weather": 4,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 0.67,
        "note": "重量按整箱 14.9 kg 拆分估算"
      },
      {
        "id": "bed-2502-p13",
        "parentId": "bed-2502-g-pack",
        "kind": "part",
        "name": "纸箱",
        "role": "包装",
        "sku": "REENVIO-123",
        "qty": 1,
        "importance": 2,
        "materialId": "corrugated",
        "requirement": {
          "strength": 2,
          "light": 4,
          "cost": 5,
          "weather": 2,
          "feel": 1,
          "process": 4,
          "eco": 3,
          "safety": 3
        },
        "weightKg": 2.31,
        "note": "重量按整箱 14.9 kg 拆分估算"
      }
    ]
  },
  {
    "id": "bed-2503",
    "name": "铁架床 2503（双人）",
    "brand": "REENVIO",
    "category": "furniture",
    "categoryName": "家居家具",
    "subCategory": "铁架床",
    "market": "巴西",
    "priceBand": "",
    "launchYear": 2026,
    "positioning": "平板包装金属床架 · 双人 · 158 × 198 cm",
    "targetUser": "公寓/租房/客卧，看重承重、防锈与易组装",
    "competitors": [],
    "specs": {
      "型号": "2503",
      "SKU": "RC0725003",
      "床型": "双人",
      "包装尺寸": "99 × 31 × 10.5 cm",
      "整箱重量": "15.88 kg",
      "适配床垫": "158 × 198 cm"
    },
    "marketNotes": [
      {
        "label": "实测",
        "value": "包装 99 × 31 × 10.5 cm、整箱 15.88 kg（2026-12 实测数据）"
      },
      {
        "label": "物流",
        "value": "单箱 ≤ 16 kg，适配 Mercado Livre / Shopee 自发货"
      },
      {
        "label": "价格",
        "value": "价格带待补充；补价格后可算毛利率"
      }
    ],
    "constraints": [
      {
        "id": "bed-2503-c1",
        "label": "平板包装单箱 ≤ 16kg",
        "type": "note",
        "note": "实测整箱 15.88 kg，长边 99 cm"
      },
      {
        "id": "bed-2503-c2",
        "label": "防锈与装配公差",
        "type": "note",
        "note": "潮湿地区建议喷塑层盐雾 ≥ 48h；螺丝连接需控制公差"
      }
    ],
    "functions": [
      {
        "id": "fn-bed-2503-1",
        "name": "管件",
        "metric": "承载能力 / 结构刚度",
        "target": "",
        "principle": "由 10 个部件组成（床头竖杆A杆、床头竖杆B杆、床头竖杆C杆 等）；主材 Q235 冷轧钢管。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
        "parts": [
          "bed-2503-p1",
          "bed-2503-p2",
          "bed-2503-p3",
          "bed-2503-p4",
          "bed-2503-p5",
          "bed-2503-p6",
          "bed-2503-p7",
          "bed-2503-p9",
          "bed-2503-p10",
          "bed-2503-p11"
        ]
      },
      {
        "id": "fn-bed-2503-2",
        "name": "床板",
        "metric": "承载能力 / 结构刚度",
        "target": "",
        "principle": "由 1 个部件组成（鱼骨排）；主材 多层板（胶合板）。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性",
        "parts": [
          "bed-2503-p8"
        ]
      },
      {
        "id": "fn-bed-2503-3",
        "name": "五金配件",
        "metric": "连接强度 / 防松与防锈",
        "target": "",
        "principle": "由 1 个部件组成（螺丝包）；主材 SPCC 冷轧钢板。以标准五金与紧固件连接各总成，便于装配、维修与更换",
        "parts": [
          "bed-2503-p12"
        ]
      },
      {
        "id": "fn-bed-2503-4",
        "name": "包装",
        "metric": "包装防护 / 包装体积",
        "target": "",
        "principle": "由 1 个部件组成（纸箱）；主材 瓦楞纸箱。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本",
        "parts": [
          "bed-2503-p13"
        ]
      }
    ],
    "components": [
      {
        "id": "bed-2503-g-tube",
        "parentId": "",
        "kind": "group",
        "name": "管件",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "床架主结构管件"
      },
      {
        "id": "bed-2503-g-slats",
        "parentId": "",
        "kind": "group",
        "name": "床板",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "鱼骨排/排骨条"
      },
      {
        "id": "bed-2503-g-hw",
        "parentId": "",
        "kind": "group",
        "name": "五金配件",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "螺丝包与管塞"
      },
      {
        "id": "bed-2503-g-pack",
        "parentId": "",
        "kind": "group",
        "name": "包装",
        "role": "",
        "qty": 1,
        "importance": 0,
        "materialId": "",
        "note": "平板包装"
      },
      {
        "id": "bed-2503-p1",
        "parentId": "bed-2503-g-tube",
        "kind": "part",
        "name": "床头竖杆A杆",
        "role": "结构件",
        "sku": "REENVIO-094",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.14,
        "note": "重量按整箱 15.88 kg 拆分估算"
      },
      {
        "id": "bed-2503-p2",
        "parentId": "bed-2503-g-tube",
        "kind": "part",
        "name": "床头竖杆B杆",
        "role": "结构件",
        "sku": "REENVIO-095",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.14,
        "note": "重量按整箱 15.88 kg 拆分估算"
      },
      {
        "id": "bed-2503-p3",
        "parentId": "bed-2503-g-tube",
        "kind": "part",
        "name": "床头竖杆C杆",
        "role": "结构件",
        "sku": "REENVIO-100",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.14,
        "note": "重量按整箱 15.88 kg 拆分估算"
      },
      {
        "id": "bed-2503-p4",
        "parentId": "bed-2503-g-tube",
        "kind": "part",
        "name": "床脚杆（A/D 通用）",
        "role": "结构件",
        "sku": "REENVIO-106",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.14,
        "note": "重量按整箱 15.88 kg 拆分估算"
      },
      {
        "id": "bed-2503-p5",
        "parentId": "bed-2503-g-tube",
        "kind": "part",
        "name": "侧边梁E杆",
        "role": "结构件",
        "sku": "REENVIO-107",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.14,
        "note": "重量按整箱 15.88 kg 拆分估算"
      },
      {
        "id": "bed-2503-p6",
        "parentId": "bed-2503-g-tube",
        "kind": "part",
        "name": "中纵梁G杆",
        "role": "结构件",
        "sku": "REENVIO-108",
        "qty": 1,
        "importance": 5,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.14,
        "note": "重量按整箱 15.88 kg 拆分估算"
      },
      {
        "id": "bed-2503-p7",
        "parentId": "bed-2503-g-tube",
        "kind": "part",
        "name": "床头床尾横梁",
        "role": "结构件",
        "sku": "REENVIO-109",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.14,
        "note": "重量按整箱 15.88 kg 拆分估算"
      },
      {
        "id": "bed-2503-p8",
        "parentId": "bed-2503-g-slats",
        "kind": "part",
        "name": "鱼骨排",
        "role": "结构件",
        "sku": "REENVIO-110",
        "qty": 1,
        "importance": 4,
        "materialId": "plywood",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.27,
        "note": "重量按整箱 15.88 kg 拆分估算"
      },
      {
        "id": "bed-2503-p9",
        "parentId": "bed-2503-g-tube",
        "kind": "part",
        "name": "床头横杆M杆",
        "role": "结构件",
        "sku": "REENVIO-111",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.14,
        "note": "重量按整箱 15.88 kg 拆分估算"
      },
      {
        "id": "bed-2503-p10",
        "parentId": "bed-2503-g-tube",
        "kind": "part",
        "name": "床头横杆N杆",
        "role": "结构件",
        "sku": "REENVIO-112",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.14,
        "note": "重量按整箱 15.88 kg 拆分估算"
      },
      {
        "id": "bed-2503-p11",
        "parentId": "bed-2503-g-tube",
        "kind": "part",
        "name": "中横梁",
        "role": "结构件",
        "sku": "REENVIO-113",
        "qty": 1,
        "importance": 4,
        "materialId": "steel-q235",
        "requirement": {
          "strength": 5,
          "light": 3,
          "cost": 4,
          "weather": 3,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 1.14,
        "note": "重量按整箱 15.88 kg 拆分估算"
      },
      {
        "id": "bed-2503-p12",
        "parentId": "bed-2503-g-hw",
        "kind": "part",
        "name": "螺丝包",
        "role": "紧固件",
        "sku": "REENVIO-114",
        "qty": 1,
        "importance": 3,
        "materialId": "steel-cr",
        "requirement": {
          "strength": 4,
          "light": 4,
          "cost": 4,
          "weather": 4,
          "feel": 2,
          "process": 3,
          "eco": 2,
          "safety": 3
        },
        "weightKg": 0.71,
        "note": "重量按整箱 15.88 kg 拆分估算"
      },
      {
        "id": "bed-2503-p13",
        "parentId": "bed-2503-g-pack",
        "kind": "part",
        "name": "纸箱",
        "role": "包装",
        "sku": "REENVIO-124",
        "qty": 1,
        "importance": 2,
        "materialId": "corrugated",
        "requirement": {
          "strength": 2,
          "light": 4,
          "cost": 5,
          "weather": 2,
          "feel": 1,
          "process": 4,
          "eco": 3,
          "safety": 3
        },
        "weightKg": 2.46,
        "note": "重量按整箱 15.88 kg 拆分估算"
      }
    ]
  }
];
  root.TD_BEDS = PRODUCTS;
})(typeof window !== 'undefined' ? window : globalThis);
