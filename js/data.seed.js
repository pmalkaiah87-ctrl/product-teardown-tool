/* 拆解台 · 种子数据：走步机 / 动感单车 / 铁架床（巴西市场） */
window.TD_SEED = {
  version: 1,
  categories: [
    { id: 'fitness', name: '健身器材', note: '走步机 / 动感单车，巴西家用市场' },
    { id: 'furniture', name: '家居家具', note: '铁架床，巴西可拆装家具市场' }
  ],
  roles: ['结构件', '功能件', '外观件', '软性件', '表面处理', '电子件', '紧固件', '包装'],
  products: [
    /* ================= 走步机 ================= */
    {
      id: 'wp-01',
      name: '家用折叠走步机 WP-200',
      brand: '自有品牌',
      category: 'fitness',
      categoryName: '健身器材',
      subCategory: '走步机',
      market: '巴西',
      priceBand: 'R$ 899 – 1,299',
      launchYear: 2026,
      positioning: '小户型家用轻运动，折叠收纳、静音不扰邻',
      targetUser: '公寓/居家办公人群，日均 20-40 分钟快走',
      competitors: ['Mercado Livre 千元档走步机', '本土健身品牌入门款'],
      specs: {
        '电压 / 频率': '127V / 220V · 60Hz',
        '插头标准': 'N 型（巴西）',
        '额定承重': '100 kg',
        '电机': 'DC 1.5HP 有刷',
        '跑带尺寸': '420 × 1050 mm',
        '折叠': '支持，折叠厚度约 13cm',
        '整机净重': '约 30 kg',
        '认证': 'ANATEL（蓝牙/遥控）；INMETRO 按 NCM 核实'
      },
      marketNotes: [
        { label: '渠道', value: 'Mercado Livre / Shopee BR / Amazon BR，主图强调折叠与静音' },
        { label: '电压', value: '巴西 127V/220V 双电压、60Hz，插头 N 型；电机与电源板需按此匹配' },
        { label: '认证', value: '蓝牙与遥控发射属 ANATEL 管制；INMETRO 是否强制按实际 NCM 核实' },
        { label: '物流', value: '折叠后约 30kg，海运整柜或海外仓；包装需通过跌落与堆码测试' },
        { label: '用户', value: '公寓用户为主，噪音、占地、承重是差评高发点' }
      ],
      constraints: [
        { id: 'wp-c1', label: '承重 ≥ 100kg', type: 'minCapability', roles: ['结构件'], dim: 'strength', min: 4 },
        { id: 'wp-c2', label: '折叠收纳', type: 'note', roles: ['结构件'], effect: { process: 1 }, note: '折叠铰链与锁止件增加成本与疲劳测试项' },
        { id: 'wp-c3', label: '蓝牙 / 遥控（ANATEL）', type: 'note', roles: ['电子件', '外观件'], effect: { safety: 1 }, note: '蓝牙与遥控发射需 ANATEL 认证，外壳建议阻燃' },
        { id: 'wp-c4', label: '静音 ≤ 55dB', type: 'note', roles: ['功能件'], effect: { process: 1 }, note: '电机与传动需低噪选型，跑带与减震直接影响噪音' }
      ],
      functions: [
        { id: 'fn-wp-1', name: '行走与减震', metric: '跑带速度 / 减震', target: '1–12 km/h，脚感软', parts: ['wp-p5', 'wp-p6', 'wp-p7', 'wp-p8', 'wp-p9'], principle: '多楔带传动 + 弹性跑板与减震垫，牺牲一点刚度换脚感与静音' },
        { id: 'fn-wp-2', name: '折叠收纳', metric: '折叠厚度', target: '≤ 13 cm', parts: ['wp-p2', 'wp-p3', 'wp-p8'], principle: '铰链 + 锁扣，折叠后靠墙收纳' },
        { id: 'fn-wp-3', name: '驱动与安全', metric: '峰值马力 / 承重', target: '1.5 HP / 100 kg', parts: ['wp-p10', 'wp-p11', 'wp-p12', 'wp-p13'], principle: '有刷直流电机 + 过流保护，控制板做 EMC' },
        { id: 'fn-wp-4', name: '人机交互', metric: '面板 / 遥控', target: '触控彩屏 + 蓝牙遥控', parts: ['wp-p17', 'wp-p18', 'wp-p19'], principle: 'PCBA 驱动屏与蓝牙，遥控器做低功耗' }
      ],
      checklist: [
        { id: 'ck-wp-1', item: '断电并静置，确认跑带不带电', done: true },
        { id: 'ck-wp-2', item: '准备内六角、十字批、撬棒、卡簧钳', done: false },
        { id: 'ck-wp-3', item: '从低到高：先拆护罩再拆跑带', done: false },
        { id: 'ck-wp-4', item: '拆前 / 拆后拍照，零件分袋编号', done: true },
        { id: 'ck-wp-5', item: '复装后空载试跑 10 分钟', done: false }
      ],
      components: [
        { id: 'wp-g1', parentId: '', kind: 'group', name: '机架系统', role: '', qty: 1, importance: 0, materialId: '', note: '承重与折叠结构' },
        { id: 'wp-p1', parentId: 'wp-g1', kind: 'part', name: '主框架钢管', role: '结构件', layer: '总成', connection: '焊接', qty: 1, importance: 5, materialId: 'steel-q235', requirement: { strength: 5, light: 3, cost: 4, weather: 3, feel: 2, process: 3, eco: 2, safety: 3 }, note: '承重核心，管壁厚与焊缝决定寿命', process: [{ step: '下料', method: '激光切割' }, { step: '成型', method: '折弯' }, { step: '连接', method: '焊接' }, { step: '表面', method: '喷塑' }] },
        { id: 'wp-p2', parentId: 'wp-g1', kind: 'part', name: '折叠铰链', role: '结构件', connection: '螺栓', qty: 2, importance: 4, materialId: 'steel-cr', requirement: { strength: 5, light: 3, cost: 3, weather: 3, feel: 2, process: 3, eco: 2, safety: 4 }, note: '折叠寿命与异响关键件' },
        { id: 'wp-p3', parentId: 'wp-g1', kind: 'part', name: '底座横梁', role: '结构件', qty: 2, importance: 4, materialId: 'steel-q235', requirement: { strength: 5, light: 3, cost: 4, weather: 3, feel: 2, process: 3, eco: 2, safety: 3 } },
        { id: 'wp-p4', parentId: 'wp-g1', kind: 'part', name: '橡胶脚垫', role: '软性件', families: ['橡胶/弹性体', '软性材料'], qty: 4, importance: 2, materialId: 'rubber-natural', requirement: { strength: 2, light: 4, cost: 4, weather: 4, feel: 2, process: 3, eco: 3, safety: 3 } },
        { id: 'wp-g2', parentId: '', kind: 'group', name: '行走系统', role: '', qty: 1, importance: 0, materialId: '', note: '跑带、跑板、滚筒与减震' },
        { id: 'wp-p5', parentId: 'wp-g2', kind: 'part', name: '跑带', role: '功能件', connection: '无', families: ['橡胶/弹性体'], candidates: ['pvc', 'tpu', 'tpr', 'rubber-natural'], qty: 1, importance: 4, materialId: 'pvc', requirement: { strength: 3, light: 3, cost: 4, weather: 3, feel: 2, process: 4, eco: 2, safety: 3 }, note: '耐磨与防滑纹理，厚度 1.6-2.0mm', process: [{ step: '下料', method: '裁切' }, { step: '成型', method: '挤出' }, { step: '连接', method: '缝制' }] },
        { id: 'wp-p6', parentId: 'wp-g2', kind: 'part', name: '跑板', role: '结构件', families: ['板材', '金属'], candidates: ['mdf', 'plywood', 'al-6063'], qty: 1, importance: 4, materialId: 'mdf', requirement: { strength: 3, light: 3, cost: 5, weather: 2, feel: 3, process: 4, eco: 2, safety: 2 }, note: '受潮变形是巴西雨季投诉点，需防潮处理' },
        { id: 'wp-p7', parentId: 'wp-g2', kind: 'part', name: '前后滚筒', role: '功能件', qty: 2, importance: 4, materialId: 'al-6063', requirement: { strength: 4, light: 4, cost: 3, weather: 3, feel: 3, process: 4, eco: 2, safety: 3 } },
        { id: 'wp-p8', parentId: 'wp-g2', kind: 'part', name: '滚筒轴承', role: '功能件', qty: 4, importance: 3, materialId: 'bearing-steel', requirement: { strength: 5, light: 3, cost: 3, weather: 4, feel: 2, process: 2, eco: 2, safety: 5 } },
        { id: 'wp-p9', parentId: 'wp-g2', kind: 'part', name: '减震垫', role: '软性件', families: ['软性材料', '橡胶/弹性体'], qty: 6, importance: 3, materialId: 'eva', requirement: { strength: 2, light: 4, cost: 4, weather: 3, feel: 2, process: 3, eco: 3, safety: 3 } },
        { id: 'wp-g3', parentId: '', kind: 'group', name: '驱动系统', role: '', qty: 1, importance: 0, materialId: '', note: '电机、传动与控制板' },
        { id: 'wp-p10', parentId: 'wp-g3', kind: 'part', name: '直流电机', role: '功能件', families: ['电子/磁材'], qty: 1, importance: 5, materialId: 'copper-motor', requirement: { strength: 4, light: 3, cost: 2, weather: 3, feel: 2, process: 3, eco: 3, safety: 4 }, note: '整机成本大头，电压需按巴西 127/220V 定制' },
        { id: 'wp-p11', parentId: 'wp-g3', kind: 'part', name: '电机罩', role: '外观件', qty: 1, importance: 2, materialId: 'abs', requirement: { strength: 2, light: 4, cost: 4, weather: 3, feel: 3, process: 5, eco: 2, safety: 3 } },
        { id: 'wp-p12', parentId: 'wp-g3', kind: 'part', name: '传动多楔带', role: '功能件', families: ['橡胶/弹性体'], qty: 1, importance: 4, materialId: 'rubber-natural', requirement: { strength: 4, light: 3, cost: 4, weather: 3, feel: 2, process: 3, eco: 3, safety: 3 } },
        { id: 'wp-p13', parentId: 'wp-g3', kind: 'part', name: '控制器主板', role: '电子件', connection: '卡扣', candidates: ['pcb'], qty: 1, importance: 5, materialId: 'pcb', requirement: { strength: 1, light: 5, cost: 2, weather: 3, feel: 2, process: 2, eco: 3, safety: 5 }, note: '过流/过热保护与 EMC 需按巴西要求测试', process: [{ step: '装配', method: '预装' }, { step: '检验', method: '老化测试' }] },
        { id: 'wp-g4', parentId: '', kind: 'group', name: '操控系统', role: '', qty: 1, importance: 0, materialId: '', note: '扶手、面板、遥控与电源' },
        { id: 'wp-p14', parentId: 'wp-g4', kind: 'part', name: '扶手管', role: '结构件', families: ['金属'], qty: 1, importance: 3, materialId: 'steel-q235', requirement: { strength: 5, light: 3, cost: 4, weather: 3, feel: 3, process: 3, eco: 2, safety: 3 } },
        { id: 'wp-p15', parentId: 'wp-g4', kind: 'part', name: '扶手泡棉', role: '软性件', families: ['软性材料', '橡胶/弹性体'], qty: 2, importance: 2, materialId: 'foam-pu', requirement: { strength: 1, light: 5, cost: 4, weather: 3, feel: 4, process: 3, eco: 2, safety: 3 } },
        { id: 'wp-p16', parentId: 'wp-g4', kind: 'part', name: '控制面板外壳', role: '外观件', qty: 1, importance: 3, materialId: 'abs', requirement: { strength: 2, light: 4, cost: 4, weather: 3, feel: 4, process: 5, eco: 2, safety: 3 } },
        { id: 'wp-p17', parentId: 'wp-g4', kind: 'part', name: '显示屏', role: '外观件', families: ['塑料'], candidates: ['pmma', 'pc', 'abs'], qty: 1, importance: 3, materialId: 'pmma', requirement: { strength: 2, light: 4, cost: 3, weather: 3, feel: 5, process: 4, eco: 3, safety: 3 } },
        { id: 'wp-p18', parentId: 'wp-g4', kind: 'part', name: '遥控器外壳', role: '外观件', qty: 1, importance: 2, materialId: 'abs', requirement: { strength: 2, light: 4, cost: 4, weather: 3, feel: 4, process: 5, eco: 2, safety: 5 } },
        { id: 'wp-p19', parentId: 'wp-g4', kind: 'part', name: '电源线', role: '功能件', families: ['塑料', '金属'], qty: 1, importance: 3, materialId: 'pvc', requirement: { strength: 2, light: 3, cost: 4, weather: 3, feel: 1, process: 4, eco: 1, safety: 5 } },
        { id: 'wp-g5', parentId: '', kind: 'group', name: '外观与辅料', role: '', qty: 1, importance: 0, materialId: '', note: '饰条、丝印与润滑' },
        { id: 'wp-p20', parentId: 'wp-g5', kind: 'part', name: '侧饰条', role: '外观件', qty: 2, importance: 2, materialId: 'pp', requirement: { strength: 2, light: 4, cost: 5, weather: 3, feel: 3, process: 5, eco: 4, safety: 3 } },
        { id: 'wp-p21', parentId: 'wp-g5', kind: 'part', name: '跑带润滑硅油', role: '功能件', families: ['电子/磁材', '软性材料'], qty: 1, importance: 1, materialId: 'silicone-oil', requirement: { strength: 1, light: 5, cost: 4, weather: 4, feel: 1, process: 5, eco: 3, safety: 4 } },
        { id: 'wp-g6', parentId: '', kind: 'group', name: '包装', role: '', qty: 1, importance: 0, materialId: '', note: '海运包装与说明书' },
        { id: 'wp-p22', parentId: 'wp-g6', kind: 'part', name: '整机纸箱', role: '包装', qty: 1, importance: 2, materialId: 'corrugated', requirement: { strength: 3, light: 5, cost: 5, weather: 1, feel: 1, process: 5, eco: 3, safety: 4 } },
        { id: 'wp-p23', parentId: 'wp-g6', kind: 'part', name: 'EPE 内衬', role: '包装', qty: 1, importance: 2, materialId: 'epe', requirement: { strength: 1, light: 5, cost: 4, weather: 2, feel: 1, process: 4, eco: 3, safety: 4 } },
        { id: 'wp-p24', parentId: 'wp-g6', kind: 'part', name: '说明书', role: '包装', qty: 1, importance: 1, materialId: 'paper', requirement: { strength: 1, light: 5, cost: 5, weather: 2, feel: 2, process: 4, eco: 4, safety: 4 }, note: '巴西需葡语说明书' }
      ]
    },

    /* ================= 动感单车 ================= */
    {
      id: 'sb-01',
      name: '磁控动感单车 SB-500',
      brand: '自有品牌',
      category: 'fitness',
      categoryName: '健身器材',
      subCategory: '动感单车',
      market: '巴西',
      priceBand: 'R$ 1,199 – 1,899',
      launchYear: 2026,
      positioning: '家用磁控静音单车，8kg 飞轮、皮带传动、可调座椅与把手',
      targetUser: '家庭健身与减脂人群，公寓使用、在意噪音与占地',
      competitors: ['Mercado Livre 磁控单车爆款', '巴西本土健身器材品牌'],
      specs: {
        '飞轮': '8kg 铸铁',
        '阻力': '磁控 + 毛毡微调',
        '传动': '多楔带',
        '额定承重': '120 kg',
        '电子表': '电池供电，速度/时间/距离/卡路里',
        '整机尺寸': '1200 × 520 × 1250 mm',
        '净重': '约 32 kg',
        '认证': '无无线发射则免 ANATEL；电池与电子表按 NCM 核实'
      },
      marketNotes: [
        { label: '渠道', value: 'Mercado Livre / Shopee BR / Amazon BR，详情页强调静音与承重' },
        { label: '认证', value: '无蓝牙/WiFi 版本免 ANATEL；电子表电池安全按 NCM 核实' },
        { label: '物流', value: '净重约 32kg，海运+海外仓，包装需抗跌落、防飞轮磕碰' },
        { label: '用户', value: '公寓用户在意噪音与占地，座垫舒适度是差评高发点' }
      ],
      constraints: [
        { id: 'sb-c1', label: '承重 ≥ 120kg', type: 'minCapability', roles: ['结构件'], dim: 'strength', min: 4 },
        { id: 'sb-c2', label: '磁控静音', type: 'note', roles: ['功能件'], effect: { process: 1 }, note: '磁控+皮带传动降低噪音，飞轮动平衡需测试' },
        { id: 'sb-c3', label: '电子表电池供电', type: 'note', roles: ['电子件'], effect: { safety: 1 }, note: '电池仓与纽扣电池安全需符合当地要求' },
        { id: 'sb-c4', label: '座椅/把手可调', type: 'note', roles: ['结构件'], effect: { process: 1 }, note: '调节范围影响管材长度、包装尺寸与装配公差' }
      ],
      functions: [
        { id: 'fn-sb-01-1', name: '车架系统', metric: '承载能力 / 结构刚度', target: '', parts: ['sb-p1', 'sb-p2', 'sb-p3', 'sb-p4', 'sb-p5'], principle: '由 5 个部件组成（主车架、前后底管、座管 / 把手管 等）；主材 Q235 冷轧钢管、镀锌钢管。机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性' },
        { id: 'fn-sb-01-2', name: '传动系统', metric: '输出功率 / 传动效率', target: '', parts: ['sb-p6', 'sb-p7', 'sb-p8', 'sb-p9'], principle: '由 4 个部件组成（飞轮、传动皮带、曲柄 等）；主材 灰铸铁 HT200、天然橡胶。动力经电机与传动件传递到执行端，重点关注效率、噪音与过载保护' },
        { id: 'fn-sb-01-3', name: '阻力系统', metric: '行程 / 速度 / 减震与阻力效果', target: '', parts: ['sb-p10', 'sb-p11', 'sb-p12'], principle: '由 3 个部件组成（磁控组件、阻力毛毡、阻力旋钮）；主材 铝合金 6061、羊毛毡。由运动副与缓冲/阻尼件组成运动链，在顺畅、静音与支撑感之间取舍' },
        { id: 'fn-sb-01-4', name: '乘坐系统', metric: '接触舒适度 / 调节范围', target: '', parts: ['sb-p13', 'sb-p14', 'sb-p15', 'sb-p16'], principle: '由 4 个部件组成（坐垫面层、坐垫填充、坐垫底板 等）；主材 PU 人造革、PU 泡棉。软垫、靠背等接触件贴合人体，在包裹感与支撑性之间取舍' },
        { id: 'fn-sb-01-5', name: '电子系统', metric: '操作响应 / 交互便利性', target: '', parts: ['sb-p17', 'sb-p18', 'sb-p19'], principle: '由 3 个部件组成（电子表外壳、显示屏、霍尔传感器）；主材 ABS、亚克力 PMMA。控制板、显示与按键/遥控构成人机闭环，关注响应速度与误操作防护' },
        { id: 'fn-sb-01-6', name: '表面处理', metric: '表面耐候 / 外观一致性', target: '', parts: ['sb-p20'], principle: '由 1 个部件组成（车架喷塑层）；主材 环氧聚酯粉末涂层。通过喷涂、饰罩等外观件统一质感与耐候，同时控制成本' },
        { id: 'fn-sb-01-7', name: '包装', metric: '包装防护 / 包装体积', target: '', parts: ['sb-p21', 'sb-p22', 'sb-p23', 'sb-p24'], principle: '由 4 个部件组成（整机纸箱、EPE 内衬、五金包 等）；主材 瓦楞纸箱、EPE 珍珠棉。纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本' },
      ],
      components: [
        { id: 'sb-g1', parentId: '', kind: 'group', name: '车架系统', role: '', qty: 1, importance: 0, materialId: '', note: '承重与调节结构' },
        { id: 'sb-p1', parentId: 'sb-g1', kind: 'part', name: '主车架', role: '结构件', qty: 1, importance: 5, materialId: 'steel-q235', requirement: { strength: 5, light: 3, cost: 4, weather: 3, feel: 3, process: 3, eco: 2, safety: 4 } },
        { id: 'sb-p2', parentId: 'sb-g1', kind: 'part', name: '前后底管', role: '结构件', qty: 2, importance: 4, materialId: 'steel-q235', requirement: { strength: 5, light: 3, cost: 4, weather: 3, feel: 3, process: 3, eco: 2, safety: 4 } },
        { id: 'sb-p3', parentId: 'sb-g1', kind: 'part', name: '座管 / 把手管', role: '结构件', qty: 2, importance: 3, materialId: 'steel-galv', requirement: { strength: 4, light: 3, cost: 3, weather: 4, feel: 3, process: 3, eco: 2, safety: 4 } },
        { id: 'sb-p4', parentId: 'sb-g1', kind: 'part', name: '快拆旋钮', role: '紧固件', qty: 2, importance: 2, materialId: 'zinc-alloy', requirement: { strength: 4, light: 3, cost: 3, weather: 3, feel: 4, process: 4, eco: 2, safety: 4 } },
        { id: 'sb-p5', parentId: 'sb-g1', kind: 'part', name: '脚垫', role: '软性件', qty: 4, importance: 2, materialId: 'tpr', requirement: { strength: 2, light: 4, cost: 4, weather: 4, feel: 2, process: 4, eco: 3, safety: 4 } },
        { id: 'sb-g2', parentId: '', kind: 'group', name: '传动系统', role: '', qty: 1, importance: 0, materialId: '', note: '飞轮、皮带、曲柄与踏板' },
        { id: 'sb-p6', parentId: 'sb-g2', kind: 'part', name: '飞轮', role: '功能件', families: ['金属'], qty: 1, importance: 5, materialId: 'iron-ht200', requirement: { strength: 5, light: 1, cost: 3, weather: 2, feel: 3, process: 2, eco: 2, safety: 4 }, note: '动平衡与重量直接决定骑行质感' },
        { id: 'sb-p7', parentId: 'sb-g2', kind: 'part', name: '传动皮带', role: '功能件', families: ['橡胶/弹性体'], qty: 1, importance: 4, materialId: 'rubber-natural', requirement: { strength: 4, light: 3, cost: 4, weather: 3, feel: 2, process: 3, eco: 3, safety: 3 } },
        { id: 'sb-p8', parentId: 'sb-g2', kind: 'part', name: '曲柄', role: '结构件', qty: 2, importance: 4, materialId: 'steel-cr', requirement: { strength: 5, light: 3, cost: 3, weather: 3, feel: 3, process: 3, eco: 2, safety: 4 } },
        { id: 'sb-p9', parentId: 'sb-g2', kind: 'part', name: '踏板', role: '功能件', qty: 2, importance: 3, materialId: 'pa6', requirement: { strength: 4, light: 3, cost: 3, weather: 3, feel: 3, process: 3, eco: 2, safety: 4 } },
        { id: 'sb-g3', parentId: '', kind: 'group', name: '阻力系统', role: '', qty: 1, importance: 0, materialId: '', note: '磁控与阻力微调' },
        { id: 'sb-p10', parentId: 'sb-g3', kind: 'part', name: '磁控组件', role: '功能件', qty: 1, importance: 4, materialId: 'al-6061', requirement: { strength: 3, light: 4, cost: 2, weather: 3, feel: 3, process: 3, eco: 2, safety: 4 }, note: '磁铁与铝盘间距决定阻力线性度' },
        { id: 'sb-p11', parentId: 'sb-g3', kind: 'part', name: '阻力毛毡', role: '软性件', qty: 2, importance: 2, materialId: 'felt', requirement: { strength: 1, light: 5, cost: 3, weather: 3, feel: 3, process: 3, eco: 4, safety: 4 } },
        { id: 'sb-p12', parentId: 'sb-g3', kind: 'part', name: '阻力旋钮', role: '外观件', qty: 1, importance: 2, materialId: 'abs', requirement: { strength: 2, light: 4, cost: 4, weather: 3, feel: 4, process: 5, eco: 2, safety: 3 } },
        { id: 'sb-g4', parentId: '', kind: 'group', name: '乘坐系统', role: '', qty: 1, importance: 0, materialId: '', note: '坐垫与把手舒适性' },
        { id: 'sb-p13', parentId: 'sb-g4', kind: 'part', name: '坐垫面层', role: '外观件', families: ['软性材料', '橡胶/弹性体'], qty: 1, importance: 4, materialId: 'leather-pu', requirement: { strength: 2, light: 4, cost: 3, weather: 3, feel: 5, process: 3, eco: 2, safety: 3 } },
        { id: 'sb-p14', parentId: 'sb-g4', kind: 'part', name: '坐垫填充', role: '软性件', qty: 1, importance: 3, materialId: 'foam-pu', requirement: { strength: 1, light: 5, cost: 4, weather: 3, feel: 4, process: 3, eco: 2, safety: 3 } },
        { id: 'sb-p15', parentId: 'sb-g4', kind: 'part', name: '坐垫底板', role: '结构件', qty: 1, importance: 2, materialId: 'pp', requirement: { strength: 3, light: 4, cost: 4, weather: 3, feel: 2, process: 4, eco: 4, safety: 3 } },
        { id: 'sb-p16', parentId: 'sb-g4', kind: 'part', name: '把手泡棉', role: '软性件', qty: 2, importance: 2, materialId: 'foam-pu', requirement: { strength: 1, light: 5, cost: 4, weather: 3, feel: 4, process: 3, eco: 2, safety: 3 } },
        { id: 'sb-g5', parentId: '', kind: 'group', name: '电子系统', role: '', qty: 1, importance: 0, materialId: '', note: '电子表与传感器' },
        { id: 'sb-p17', parentId: 'sb-g5', kind: 'part', name: '电子表外壳', role: '外观件', qty: 1, importance: 2, materialId: 'abs', requirement: { strength: 2, light: 4, cost: 4, weather: 3, feel: 4, process: 5, eco: 2, safety: 3 } },
        { id: 'sb-p18', parentId: 'sb-g5', kind: 'part', name: '显示屏', role: '外观件', families: ['塑料'], candidates: ['pmma', 'pc', 'abs'], qty: 1, importance: 2, materialId: 'pmma', requirement: { strength: 2, light: 4, cost: 3, weather: 3, feel: 5, process: 4, eco: 3, safety: 3 } },
        { id: 'sb-p19', parentId: 'sb-g5', kind: 'part', name: '霍尔传感器', role: '电子件', qty: 1, importance: 3, materialId: 'hall-sensor', requirement: { strength: 1, light: 5, cost: 3, weather: 3, feel: 1, process: 3, eco: 3, safety: 4 } },
        { id: 'sb-g6', parentId: '', kind: 'group', name: '表面处理', role: '', qty: 1, importance: 0, materialId: '', note: '车架涂装与防锈' },
        { id: 'sb-p20', parentId: 'sb-g6', kind: 'part', name: '车架喷塑层', role: '表面处理', qty: 1, importance: 4, materialId: 'powder-coat', requirement: { strength: 2, light: 5, cost: 3, weather: 5, feel: 4, process: 4, eco: 3, safety: 4 } },
        { id: 'sb-g7', parentId: '', kind: 'group', name: '包装', role: '', qty: 1, importance: 0, materialId: '', note: '海运包装与五金' },
        { id: 'sb-p21', parentId: 'sb-g7', kind: 'part', name: '整机纸箱', role: '包装', qty: 1, importance: 2, materialId: 'corrugated', requirement: { strength: 3, light: 5, cost: 5, weather: 1, feel: 1, process: 5, eco: 3, safety: 4 } },
        { id: 'sb-p22', parentId: 'sb-g7', kind: 'part', name: 'EPE 内衬', role: '包装', qty: 1, importance: 2, materialId: 'epe', requirement: { strength: 1, light: 5, cost: 4, weather: 2, feel: 1, process: 4, eco: 3, safety: 4 } },
        { id: 'sb-p23', parentId: 'sb-g7', kind: 'part', name: '五金包', role: '紧固件', qty: 1, importance: 2, materialId: 'steel-galv', requirement: { strength: 4, light: 3, cost: 4, weather: 4, feel: 2, process: 3, eco: 2, safety: 3 } },
        { id: 'sb-p24', parentId: 'sb-g7', kind: 'part', name: '说明书', role: '包装', qty: 1, importance: 1, materialId: 'paper', requirement: { strength: 1, light: 5, cost: 5, weather: 2, feel: 2, process: 4, eco: 4, safety: 4 }, note: '巴西需葡语说明书' }
      ]
    },

      ].concat(window.TD_BEDS || [], window.TD_CATALOG || [])
};