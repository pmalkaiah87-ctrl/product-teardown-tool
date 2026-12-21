/* 拆解台 · 材料种子库（1-5 定性评分：strength/light/cost/weather/feel/process/eco/safety） */
window.TD_MATERIALS = [
  /* ===== 金属 ===== */
  {
    id: 'steel-q235', name: 'Q235 冷轧钢管', family: '金属', costTier: 1, weightFeel: '重',
    properties: { strength: 5, light: 3, cost: 5, weather: 3, feel: 2, process: 3, eco: 3, safety: 4 },
    pros: ['单位成本承重最强，管材规格齐全', '焊接、折弯、冲孔工艺成熟'],
    cons: ['裸管易锈，必须做喷塑/镀锌', '重量大，海运运费与用户搬运不友好'],
    processes: ['焊管', '弯管', '焊接', '喷塑', '镀锌'],
    uses: ['健身器材主框架', '床架立柱与纵梁', '扶手管'],
    subs: ['steel-galv', 'al-6063'],
    compliance: '常规碳钢，无 RoHS 限制；表面处理需按巴西 NCM 核实环保要求。'
  },
  {
    id: 'steel-galv', name: '镀锌钢管', family: '金属', costTier: 1, weightFeel: '重',
    properties: { strength: 5, light: 3, cost: 4, weather: 4, feel: 2, process: 3, eco: 3, safety: 4 },
    pros: ['免喷塑即可防锈，盐雾表现优于裸管', '户外/潮湿环境友好'],
    cons: ['锌层影响焊接与二次涂装', '表面偏灰，质感一般'],
    processes: ['热镀锌', '电镀锌', '焊接（需去锌）'],
    uses: ['床架连接件', '健身器材调节管', '紧固件'],
    subs: ['steel-q235', 'steel-ss304'],
    compliance: '镀锌工艺需控制锌烟与废水；出口欧盟需关注 REACH，巴西按 NCM 核实。'
  },
  {
    id: 'steel-cr', name: 'SPCC 冷轧钢板', family: '金属', costTier: 1, weightFeel: '重',
    properties: { strength: 5, light: 3, cost: 4, weather: 3, feel: 2, process: 4, eco: 3, safety: 4 },
    pros: ['冲压成型好，适合铰链/角码/钣金件', '尺寸精度高'],
    cons: ['必须做防锈处理', '折弯处易应力集中'],
    processes: ['冲压', '折弯', '焊接', '喷塑'],
    uses: ['折叠铰链', '连接角码', '底座钣金', '曲柄'],
    subs: ['steel-q235', 'steel-galv'],
    compliance: '常规冷轧板；冲压油与清洗剂需符合当地环保要求。'
  },
  {
    id: 'steel-ss304', name: '不锈钢 304', family: '金属', costTier: 3, weightFeel: '重',
    properties: { strength: 4, light: 2, cost: 2, weather: 5, feel: 4, process: 3, eco: 4, safety: 5 },
    pros: ['免表面处理即耐蚀，盐雾表现最好', '质感高级，可直接接触皮肤'],
    cons: ['材料成本约为碳钢 3-4 倍', '加工硬化明显，焊接变形需控制'],
    processes: ['激光切割', '氩弧焊', '拉丝/镜面'],
    uses: ['高端款外露结构件', '潮湿地区床架', '紧固件升级'],
    subs: ['steel-ss201', 'steel-galv'],
    compliance: '食品级/接触级认证齐全；成本高，需评估巴西终端溢价空间。'
  },
  {
    id: 'steel-ss201', name: '不锈钢 201', family: '金属', costTier: 2, weightFeel: '重',
    properties: { strength: 4, light: 2, cost: 3, weather: 4, feel: 3, process: 3, eco: 3, safety: 4 },
    pros: ['比 304 便宜约 30%，仍免涂装', '外观接近不锈钢'],
    cons: ['潮湿环境仍可能点蚀', '深冲性能弱于 304'],
    processes: ['激光切割', '焊接', '拉丝'],
    uses: ['中端款外露件', '室内床架'],
    subs: ['steel-ss304', 'steel-galv'],
    compliance: '注意锰含量与食品接触限制；巴西按用途核实。'
  },
  {
    id: 'al-6063', name: '铝合金 6063', family: '金属', costTier: 2, weightFeel: '轻',
    properties: { strength: 3, light: 5, cost: 3, weather: 4, feel: 4, process: 4, eco: 4, safety: 4 },
    pros: ['密度仅为钢的 1/3，挤压型材截面自由', '阳极氧化后质感好、耐蚀'],
    cons: ['承重件需加大截面，成本上升', '焊接强度低于钢'],
    processes: ['挤压', 'CNC', '阳极氧化', '焊接'],
    uses: ['滚筒', '磁控飞轮盘', '轻量化框架', '装饰件'],
    subs: ['al-6061', 'steel-q235'],
    compliance: '阳极氧化废水需处理；可回收性高，利于环保叙事。'
  },
  {
    id: 'al-6061', name: '铝合金 6061', family: '金属', costTier: 3, weightFeel: '轻',
    properties: { strength: 4, light: 5, cost: 2, weather: 4, feel: 4, process: 4, eco: 4, safety: 4 },
    pros: ['强度高于 6063，可做受力件', '轻量化卖点明确'],
    cons: ['价格高，加工费高于钢', '焊接需热处理恢复强度'],
    processes: ['CNC', '锻造', 'T6 热处理', '阳极氧化'],
    uses: ['高端曲柄/踏板轴', '轻量化承重件'],
    subs: ['al-6063', 'steel-cr'],
    compliance: '同 6063；高端材料需匹配终端价格带。'
  },
  {
    id: 'al-die', name: '压铸铝 ADC12', family: '金属', costTier: 2, weightFeel: '中',
    properties: { strength: 4, light: 4, cost: 3, weather: 3, feel: 3, process: 4, eco: 3, safety: 4 },
    pros: ['一次压铸成型复杂结构，省装配', '批量成本低'],
    cons: ['气孔导致强度波动', '模具费高，适合大批量'],
    processes: ['压铸', 'CNC 精修', '喷粉'],
    uses: ['电机端盖', '连接座', '结构支架'],
    subs: ['zinc-alloy', 'abs'],
    compliance: '压铸废料可回炉；表面处理需控制重金属。'
  },
  {
    id: 'zinc-alloy', name: '锌合金压铸', family: '金属', costTier: 2, weightFeel: '中',
    properties: { strength: 4, light: 3, cost: 3, weather: 3, feel: 4, process: 4, eco: 3, safety: 4 },
    pros: ['小件强度与质感兼顾，可电镀', '尺寸精度高'],
    cons: ['蠕变风险，不宜长期承重', '电镀环保压力大'],
    processes: ['压铸', '电镀', '喷漆'],
    uses: ['快拆旋钮', '调节手柄', '装饰件'],
    subs: ['al-die', 'abs'],
    compliance: '电镀需三价铬；锌合金回收价值中等。'
  },
  {
    id: 'iron-ht200', name: '灰铸铁 HT200', family: '金属', costTier: 1, weightFeel: '重',
    properties: { strength: 5, light: 1, cost: 4, weather: 2, feel: 3, process: 2, eco: 3, safety: 4 },
    pros: ['配重与刚性极佳，飞轮首选', '减振性好、成本低'],
    cons: ['重、脆，运输破损风险', '必须做防锈涂层'],
    processes: ['铸造', '车削', '喷塑'],
    uses: ['动感单车飞轮', '配重块'],
    subs: ['steel-cr', 'al-die'],
    compliance: '铸件需控制砂眼；海运重量成本高。'
  },
  {
    id: 'spring-steel', name: '弹簧钢', family: '金属', costTier: 2, weightFeel: '中',
    properties: { strength: 5, light: 3, cost: 3, weather: 3, feel: 3, process: 3, eco: 3, safety: 4 },
    pros: ['高弹性极限，适合卡扣/弹片', '疲劳寿命长'],
    cons: ['热处理工艺要求高', '成本高于普通钢'],
    processes: ['冲压', '热处理', '发黑'],
    uses: ['卡扣', '弹片', '锁止机构'],
    subs: ['steel-cr'],
    compliance: '常规合金钢；热处理废水需处理。'
  },
  {
    id: 'bearing-steel', name: '轴承钢 GCr15', family: '金属', costTier: 2, weightFeel: '中',
    properties: { strength: 5, light: 3, cost: 3, weather: 4, feel: 3, process: 2, eco: 3, safety: 5 },
    pros: ['耐磨、低噪，滚筒/曲柄核心件', '标准化采购，交期稳定'],
    cons: ['依赖专业轴承厂，议价空间小', '进水进尘会快速失效'],
    processes: ['外购标准件', '压装', '润滑'],
    uses: ['滚筒轴承', '曲柄轴承', '飞轮轴'],
    subs: ['steel-cr'],
    compliance: '标准件需供应商提供材质与精度报告。'
  },
  {
    id: 'copper-motor', name: '电机铜线 + 硅钢片', family: '电子/磁材', costTier: 2, weightFeel: '中',
    properties: { strength: 4, light: 3, cost: 2, weather: 3, feel: 2, process: 3, eco: 4, safety: 4 },
    pros: ['决定电机效率与温升，是走步机核心成本', '可回收价值高'],
    cons: ['铜价波动直接吃利润', '绕线/绝缘工艺决定寿命'],
    processes: ['绕线', '浸漆', '装配'],
    uses: ['走步机直流电机', '阻力电机'],
    subs: ['silicon-steel'],
    compliance: '电机需按巴西电压 127/220V 60Hz 匹配；绝缘等级与温升需测试报告。'
  },
  {
    id: 'silicon-steel', name: '硅钢片', family: '电子/磁材', costTier: 2, weightFeel: '中',
    properties: { strength: 4, light: 3, cost: 2, weather: 3, feel: 2, process: 3, eco: 4, safety: 4 },
    pros: ['磁性能好，电机铁芯标准材料', '冲片效率高'],
    cons: ['价格随钢价波动', '冲剪毛刺影响铁损'],
    processes: ['冲片', '叠压', '退火'],
    uses: ['电机定转子', '变压器铁芯'],
    subs: ['copper-motor'],
    compliance: '同电机；需供应商提供铁损数据。'
  },

  /* ===== 塑料 ===== */
  {
    id: 'abs', name: 'ABS', family: '塑料', costTier: 1, weightFeel: '轻',
    properties: { strength: 3, light: 4, cost: 4, weather: 3, feel: 3, process: 5, eco: 2, safety: 3 },
    pros: ['注塑成型性极好，外观件首选', '成本低、可喷漆电镀'],
    cons: ['耐候一般，户外易黄变', '阻燃需加添加剂'],
    processes: ['注塑', '喷漆', '电镀', '超声焊'],
    uses: ['电机罩', '控制面板外壳', '遥控器', '旋钮'],
    subs: ['pc-abs', 'pp'],
    compliance: '需确认阻燃等级（电子外壳）；回收标识 #7，回收渠道有限。'
  },
  {
    id: 'pc', name: 'PC 聚碳酸酯', family: '塑料', costTier: 2, weightFeel: '轻',
    properties: { strength: 4, light: 4, cost: 3, weather: 4, feel: 4, process: 4, eco: 3, safety: 4 },
    pros: ['抗冲击强，透明件首选', '耐候优于 ABS'],
    cons: ['价格高，内应力易开裂', '耐刮擦差，需硬化涂层'],
    processes: ['注塑', '挤出', 'UV 硬化'],
    uses: ['显示屏视窗', '透明防护罩'],
    subs: ['pmma', 'pc-abs'],
    compliance: 'BPA 相关争议需按用途评估；电子件外壳建议 V0 阻燃。'
  },
  {
    id: 'pc-abs', name: 'PC/ABS 合金', family: '塑料', costTier: 2, weightFeel: '轻',
    properties: { strength: 4, light: 4, cost: 3, weather: 3, feel: 4, process: 5, eco: 3, safety: 3 },
    pros: ['兼顾 PC 强度与 ABS 成型性', '电子外壳常用'],
    cons: ['耐候仍一般', '价格高于 ABS'],
    processes: ['注塑', '喷漆'],
    uses: ['电子表外壳', '结构外壳'],
    subs: ['abs', 'pc'],
    compliance: '同 ABS/PC；需阻燃认证。'
  },
  {
    id: 'pp', name: 'PP 聚丙烯', family: '塑料', costTier: 1, weightFeel: '轻',
    properties: { strength: 2, light: 4, cost: 5, weather: 4, feel: 2, process: 5, eco: 4, safety: 4 },
    pros: ['最便宜的结构塑料之一，耐折', '可回收性较好'],
    cons: ['刚性低、易蠕变', '表面质感差，难做高光'],
    processes: ['注塑', '吹塑'],
    uses: ['侧饰条', '坐垫底板', '堵头', '包装内衬'],
    subs: ['pe', 'abs'],
    compliance: '食品接触级可选；回收标识 #5。'
  },
  {
    id: 'pe', name: 'PE 聚乙烯', family: '塑料', costTier: 1, weightFeel: '轻',
    properties: { strength: 2, light: 4, cost: 5, weather: 4, feel: 1, process: 5, eco: 4, safety: 4 },
    pros: ['耐低温、耐化学，成本极低', '回收体系成熟'],
    cons: ['强度低，只能做非受力件', '表面蜡感，印刷附着力差'],
    processes: ['注塑', '吹塑', '滚塑'],
    uses: ['脚垫底座', '包装袋', '内衬'],
    subs: ['pp', 'epe'],
    compliance: '回收标识 #2；食品接触级可选。'
  },
  {
    id: 'pvc', name: 'PVC 聚氯乙烯', family: '塑料', costTier: 1, weightFeel: '中',
    properties: { strength: 3, light: 3, cost: 5, weather: 3, feel: 2, process: 4, eco: 1, safety: 2 },
    pros: ['便宜、耐磨，跑带/线材主流', '可做软硬两种配方'],
    cons: ['增塑剂与氯环保争议大', '回收价值低，焚烧产生氯化物'],
    processes: ['压延', '挤出', '注塑'],
    uses: ['走步机跑带', '电源线护套', '贴纸'],
    subs: ['tpu', 'rubber-natural'],
    compliance: '邻苯类增塑剂需符合 RoHS/REACH；巴西环保敏感，出口需提供检测报告。'
  },
  {
    id: 'pa6', name: '尼龙 PA6', family: '塑料', costTier: 2, weightFeel: '中',
    properties: { strength: 4, light: 4, cost: 3, weather: 3, feel: 3, process: 4, eco: 3, safety: 4 },
    pros: ['耐磨、自润滑，齿轮/踏板常用', '韧性好'],
    cons: ['吸湿后尺寸变化', '价格高于 PP/ABS'],
    processes: ['注塑', '挤出'],
    uses: ['踏板本体', '齿轮', '轴套'],
    subs: ['pom', 'pp'],
    compliance: '常规工程塑料；阻燃牌号需认证。'
  },
  {
    id: 'pom', name: 'POM 聚甲醛', family: '塑料', costTier: 2, weightFeel: '中',
    properties: { strength: 4, light: 4, cost: 3, weather: 4, feel: 3, process: 4, eco: 3, safety: 4 },
    pros: ['刚性好、摩擦系数低，适合滑动件', '尺寸稳定'],
    cons: ['不耐强酸，成型收缩率大', '价格中等偏高'],
    processes: ['注塑', 'CNC'],
    uses: ['滑块', '调节机构', '滚轮'],
    subs: ['pa6', 'abs'],
    compliance: '甲醛释放需控制；常规工业件无特殊限制。'
  },
  {
    id: 'pmma', name: '亚克力 PMMA', family: '塑料', costTier: 2, weightFeel: '中',
    properties: { strength: 2, light: 4, cost: 3, weather: 4, feel: 5, process: 4, eco: 3, safety: 3 },
    pros: ['透光率与质感最佳，显示屏视窗首选', '可激光切割、抛光'],
    cons: ['脆，跌落易裂', '需防刮涂层'],
    processes: ['注塑', '挤出', '激光切割', '丝印'],
    uses: ['显示屏面板', '装饰视窗'],
    subs: ['pc'],
    compliance: '常规；阻燃等级低，电子件需评估。'
  },
  {
    id: 'tpu', name: 'TPU 热塑性聚氨酯', family: '塑料', costTier: 2, weightFeel: '轻',
    properties: { strength: 3, light: 4, cost: 3, weather: 4, feel: 4, process: 4, eco: 3, safety: 4 },
    pros: ['耐磨、弹性好，替代 PVC 的环保选项', '可包胶成型提升手感'],
    cons: ['价格高于 PVC', '注塑需干燥，工艺窗口窄'],
    processes: ['注塑', '挤出', '包胶'],
    uses: ['跑带升级', '握把包胶', '脚垫'],
    subs: ['pvc', 'tpr'],
    compliance: '无增塑剂争议，环保叙事友好；成本略高。'
  },
  {
    id: 'tpr', name: 'TPR 热塑性橡胶', family: '橡胶/弹性体', costTier: 1, weightFeel: '中',
    properties: { strength: 2, light: 4, cost: 4, weather: 4, feel: 3, process: 4, eco: 3, safety: 4 },
    pros: ['防滑、减震，脚垫首选', '可注塑复杂形状'],
    cons: ['强度低，不能承重', '长期压缩会永久变形'],
    processes: ['注塑', '挤出'],
    uses: ['防滑脚垫', '握把', '减震块'],
    subs: ['rubber-natural', 'eva'],
    compliance: '常规弹性体；无卤牌号更利于出口。'
  },
  {
    id: 'silicone', name: '硅胶', family: '橡胶/弹性体', costTier: 3, weightFeel: '中',
    properties: { strength: 2, light: 4, cost: 2, weather: 5, feel: 4, process: 3, eco: 4, safety: 5 },
    pros: ['耐高低温、耐候最好，亲肤', '食品级认证容易'],
    cons: ['价格高，成型周期长', '撕裂强度一般'],
    processes: ['模压', '液态硅胶注塑'],
    uses: ['高端握把', '密封圈', '防滑垫'],
    subs: ['tpr', 'tpu'],
    compliance: '食品级/医疗级可选；成本高，适合旗舰款。'
  },
  {
    id: 'eva', name: 'EVA 乙烯-醋酸乙烯', family: '橡胶/弹性体', costTier: 1, weightFeel: '轻',
    properties: { strength: 2, light: 5, cost: 4, weather: 4, feel: 2, process: 3, eco: 3, safety: 4 },
    pros: ['轻、缓冲好，减震垫/包装常用', '成本低、易裁切'],
    cons: ['易压缩永久变形', '质感廉价'],
    processes: ['发泡', '模切', '热压'],
    uses: ['跑板减震垫', '包装内衬', '护角'],
    subs: ['foam-pu', 'epe'],
    compliance: '常规；发泡剂需关注 VOC。'
  },
  {
    id: 'foam-pu', name: 'PU 泡棉', family: '橡胶/弹性体', costTier: 1, weightFeel: '轻',
    properties: { strength: 1, light: 5, cost: 4, weather: 3, feel: 3, process: 3, eco: 2, safety: 3 },
    pros: ['回弹与舒适度好，坐垫/扶手主流', '密度可调'],
    cons: ['老化后掉粉', '阻燃需添加剂'],
    processes: ['发泡', '模切', '贴合'],
    uses: ['坐垫填充', '扶手泡棉', '包装'],
    subs: ['eva', 'felt'],
    compliance: '阻燃与 VOC 需检测；回收困难，环保分偏低。'
  },
  {
    id: 'rubber-natural', name: '天然橡胶', family: '橡胶/弹性体', costTier: 1, weightFeel: '中',
    properties: { strength: 3, light: 4, cost: 3, weather: 4, feel: 3, process: 3, eco: 3, safety: 3 },
    pros: ['弹性与耐磨最好，跑带/脚垫常用', '抗撕裂强'],
    cons: ['硫化工艺复杂，气味大', '价格随天然胶波动'],
    processes: ['混炼', '硫化', '压延'],
    uses: ['跑带底层', '多楔带', '脚垫'],
    subs: ['tpr', 'tpu'],
    compliance: '硫化助剂需符合环保要求；天然胶来源需可持续认证。'
  },

  /* ===== 软性材料 ===== */
  {
    id: 'felt', name: '羊毛毡', family: '软性材料', costTier: 2, weightFeel: '轻',
    properties: { strength: 1, light: 5, cost: 3, weather: 3, feel: 3, process: 3, eco: 4, safety: 4 },
    pros: ['摩擦系数稳定，阻力片首选', '天然材料，环保叙事好'],
    cons: ['磨损后掉毛', '潮湿环境易霉'],
    processes: ['针刺', '模切'],
    uses: ['动感单车阻力片', '防摩擦垫'],
    subs: ['foam-pu', 'rubber-natural'],
    compliance: '天然纤维；防霉处理需符合当地要求。'
  },
  {
    id: 'leather-pu', name: 'PU 人造革', family: '软性材料', costTier: 1, weightFeel: '轻',
    properties: { strength: 2, light: 4, cost: 4, weather: 3, feel: 4, process: 3, eco: 2, safety: 3 },
    pros: ['外观接近真皮，成本低', '易裁切、易清洁'],
    cons: ['耐磨与透气性差', '低价配方易开裂'],
    processes: ['复合', '裁切', '缝制', '包覆'],
    uses: ['坐垫面层', '靠背包覆'],
    subs: ['leather-real', 'tpu'],
    compliance: 'DMF 等溶剂残留需检测；巴西对皮革制品有标签要求。'
  },
  {
    id: 'leather-real', name: '真皮', family: '软性材料', costTier: 3, weightFeel: '中',
    properties: { strength: 2, light: 3, cost: 2, weather: 3, feel: 5, process: 2, eco: 3, safety: 3 },
    pros: ['质感与透气性最好，旗舰卖点', '越用越贴合'],
    cons: ['价格高、色差与利用率问题', '需防霉防蛀'],
    processes: ['裁切', '缝制', '包覆'],
    uses: ['旗舰款坐垫', '高端握把'],
    subs: ['leather-pu'],
    compliance: '动物源性材料需检疫与来源证明；成本高。'
  },

  /* ===== 板材 ===== */
  {
    id: 'mdf', name: 'MDF 密度板', family: '板材', costTier: 1, weightFeel: '中',
    properties: { strength: 2, light: 3, cost: 5, weather: 2, feel: 3, process: 4, eco: 2, safety: 2 },
    pros: ['表面平整、易加工，跑板/背板常用', '成本低'],
    cons: ['遇水膨胀，甲醛释放风险', '握钉力差'],
    processes: ['开料', '封边', '贴面', 'CNC'],
    uses: ['走步机跑板', '包装垫板'],
    subs: ['plywood', 'particle-board'],
    compliance: '甲醛释放需符合 E1/E0 或当地标准；潮湿环境需防潮处理。'
  },
  {
    id: 'plywood', name: '多层板（胶合板）', family: '板材', costTier: 1, weightFeel: '中',
    properties: { strength: 3, light: 3, cost: 4, weather: 3, feel: 4, process: 4, eco: 3, safety: 3 },
    pros: ['强度与防潮优于 MDF，床板条常用', '纹理质感好'],
    cons: ['边缘需封边，厚度公差略大', '胶水环保等级需确认'],
    processes: ['开料', '封边', '钻孔'],
    uses: ['床板条', '跑板升级', '包装垫木'],
    subs: ['mdf', 'bamboo'],
    compliance: '胶黏剂甲醛等级需检测；出口需熏蒸/热处理证明（木包装）。'
  },
  {
    id: 'particle-board', name: '刨花板', family: '板材', costTier: 1, weightFeel: '中',
    properties: { strength: 2, light: 3, cost: 5, weather: 2, feel: 2, process: 4, eco: 2, safety: 2 },
    pros: ['最便宜的板材，适合包装垫块', '可利用回收木料'],
    cons: ['强度与防潮差', '甲醛风险高于多层板'],
    processes: ['开料', '封边'],
    uses: ['包装垫块', '低端背板'],
    subs: ['mdf', 'plywood'],
    compliance: '甲醛释放需达标；不建议用于承重结构。'
  },
  {
    id: 'wood-pine', name: '松木实木', family: '板材', costTier: 1, weightFeel: '轻',
    properties: { strength: 2, light: 4, cost: 4, weather: 3, feel: 5, process: 3, eco: 5, safety: 3 },
    pros: ['天然纹理，家具质感好', '可修复、可回收'],
    cons: ['易变形开裂，需干燥处理', '承重有限'],
    processes: ['开料', '砂光', '油漆'],
    uses: ['床头装饰板', '床板条'],
    subs: ['bamboo', 'plywood'],
    compliance: '需 FSC 或合法来源证明；出口木制品需熏蒸。'
  },
  {
    id: 'bamboo', name: '竹材', family: '板材', costTier: 1, weightFeel: '轻',
    properties: { strength: 3, light: 4, cost: 4, weather: 3, feel: 4, process: 3, eco: 5, safety: 4 },
    pros: ['生长快、环保叙事强', '硬度高、纹理独特'],
    cons: ['易霉蛀，需处理', '供应链集中在特定产区'],
    processes: ['开料', '碳化', '拼接'],
    uses: ['装饰板', '床板条'],
    subs: ['wood-pine', 'plywood'],
    compliance: '防霉处理药剂需合规；出口需植物检疫。'
  },

  /* ===== 表面处理 ===== */
  {
    id: 'powder-coat', name: '环氧聚酯粉末涂层', family: '表面处理', costTier: 1, weightFeel: '轻',
    properties: { strength: 2, light: 5, cost: 4, weather: 4, feel: 4, process: 4, eco: 3, safety: 4 },
    pros: ['一次喷涂成型，颜色与质感选择多', '无溶剂，环保优于油漆'],
    cons: ['厚膜易磕碰掉漆', '前处理不到位会起泡脱落'],
    processes: ['静电喷涂', '烘烤固化', '前处理'],
    uses: ['钢管车架/床架表面', '钣金件'],
    subs: ['galvanized', 'primer'],
    compliance: '粉末与固化炉废气需处理；巴西对 VOC 有地方性要求。'
  },
  {
    id: 'galvanized', name: '热镀锌层', family: '表面处理', costTier: 1, weightFeel: '轻',
    properties: { strength: 3, light: 5, cost: 3, weather: 5, feel: 2, process: 3, eco: 3, safety: 4 },
    pros: ['盐雾性能最好，成本低于不锈钢', '适合潮湿/户外'],
    cons: ['表面粗糙，不适合高光外观', '锌层厚度不均'],
    processes: ['热浸镀锌', '离心甩锌'],
    uses: ['户外床架', '连接件', '紧固件'],
    subs: ['powder-coat', 'steel-ss304'],
    compliance: '镀锌废水与锌烟需处理；出口需关注锌层重量标准。'
  },
  {
    id: 'chrome-plate', name: '电镀铬', family: '表面处理', costTier: 2, weightFeel: '轻',
    properties: { strength: 3, light: 5, cost: 2, weather: 3, feel: 5, process: 3, eco: 2, safety: 3 },
    pros: ['镜面质感强，提升卖相', '硬度高、耐磨'],
    cons: ['六价铬环保风险，需三价铬工艺', '电镀废液处理成本高'],
    processes: ['前处理', '电镀', '抛光'],
    uses: ['装饰管件', '调节杆'],
    subs: ['powder-coat', 'steel-ss304'],
    compliance: '优先三价铬；巴西/欧盟对六价铬有限制，需供应商声明。'
  },
  {
    id: 'primer', name: '水性防锈底漆', family: '表面处理', costTier: 1, weightFeel: '轻',
    properties: { strength: 1, light: 5, cost: 4, weather: 3, feel: 3, process: 4, eco: 4, safety: 4 },
    pros: ['焊缝/边角补强防锈，成本低', '水性配方 VOC 低'],
    cons: ['需与面漆配套，否则附着力差', '干燥时间受湿度影响'],
    processes: ['浸涂', '喷涂', '烘干'],
    uses: ['焊缝防锈', '内腔防锈'],
    subs: ['powder-coat', 'galvanized'],
    compliance: '水性体系环保友好；需与粉末涂层兼容性测试。'
  },

  /* ===== 包装 ===== */
  {
    id: 'corrugated', name: '瓦楞纸箱', family: '包装', costTier: 1, weightFeel: '轻',
    properties: { strength: 1, light: 5, cost: 5, weather: 1, feel: 1, process: 5, eco: 4, safety: 5 },
    pros: ['成本低、可回收，海运包装主力', '印刷展示效果好'],
    cons: ['怕潮，堆码强度随湿度下降', '大件需加强边角'],
    processes: ['模切', '印刷', '粘箱'],
    uses: ['整机外箱', '配件盒'],
    subs: ['honeycomb', 'epe'],
    compliance: '需通过跌落/堆码测试；巴西进口包装需标识 NCM 与产地。'
  },
  {
    id: 'epe', name: 'EPE 珍珠棉', family: '包装', costTier: 1, weightFeel: '轻',
    properties: { strength: 1, light: 5, cost: 4, weather: 2, feel: 1, process: 4, eco: 3, safety: 4 },
    pros: ['缓冲好、重量轻，内衬主力', '可模切成型'],
    cons: ['体积大、运费占比高', '回收渠道少'],
    processes: ['发泡', '模切', '复合'],
    uses: ['内衬', '护角', '隔板'],
    subs: ['eva', 'honeycomb'],
    compliance: '可回收标识 #4；部分国家限制一次性发泡塑料。'
  },
  {
    id: 'honeycomb', name: '蜂窝纸板', family: '包装', costTier: 2, weightFeel: '轻',
    properties: { strength: 2, light: 5, cost: 4, weather: 2, feel: 1, process: 4, eco: 4, safety: 5 },
    pros: ['抗压强度高于瓦楞，可替代木架', '全纸可回收'],
    cons: ['怕潮，成本高于瓦楞', '模切精度要求高'],
    processes: ['模切', '粘合'],
    uses: ['重型内衬', '出口免熏蒸托盘替代'],
    subs: ['corrugated', 'epe'],
    compliance: '免熏蒸，适合出口；需做防潮处理。'
  },
  {
    id: 'paper', name: '说明书/标签纸', family: '包装', costTier: 1, weightFeel: '轻',
    properties: { strength: 1, light: 5, cost: 5, weather: 2, feel: 2, process: 4, eco: 4, safety: 4 },
    pros: ['成本极低，信息载体', '可回收'],
    cons: ['怕潮，需覆膜或装袋', '多语言版本增加成本'],
    processes: ['印刷', '折页', '装袋'],
    uses: ['说明书', '铭牌', '警告标签'],
    subs: ['corrugated'],
    compliance: '巴西需葡语说明书与 ANATEL/INMETRO 标识（如适用）。'
  },

  /* ===== 电子/磁材 ===== */
  {
    id: 'pcb', name: '电子主板（PCBA）', family: '电子/磁材', costTier: 3, weightFeel: '轻',
    properties: { strength: 1, light: 5, cost: 1, weather: 3, feel: 2, process: 2, eco: 3, safety: 4 },
    pros: ['功能核心，决定电机控制与保护逻辑', '可集成蓝牙/WiFi'],
    cons: ['开发周期长、认证成本高', '电压/频率需按目标市场定制'],
    processes: ['SMT', '插件', '烧录', '三防漆'],
    uses: ['走步机控制器', '电子表主板'],
    subs: ['hall-sensor'],
    compliance: 'EMC 与安规需按巴西要求测试；蓝牙模块需 ANATEL 认证。'
  },
  {
    id: 'battery', name: '干电池（AA）', family: '电子/磁材', costTier: 2, weightFeel: '中',
    properties: { strength: 2, light: 4, cost: 4, weather: 3, feel: 1, process: 4, eco: 1, safety: 4 },
    pros: ['即装即用，替换方便', '成本低、供应稳定'],
    cons: ['有漏液风险', '一次性电池环保性差，运输受限'],
    processes: ['外购', '包装'],
    uses: ['遥控器供电', '电子表备用电源'],
    subs: ['pcb'],
    compliance: '碱性/锂电池按 UN38.3 与巴西运输要求核实；避免漏液与高温。'
  },
  {
    id: 'hall-sensor', name: '霍尔传感器', family: '电子/磁材', costTier: 2, weightFeel: '轻',
    properties: { strength: 1, light: 5, cost: 3, weather: 3, feel: 1, process: 3, eco: 3, safety: 4 },
    pros: ['非接触测速，寿命长', '成本低、体积小'],
    cons: ['受磁场干扰', '需与磁铁配对设计'],
    processes: ['贴片', '灌封'],
    uses: ['速度/位置检测'],
    subs: ['pcb'],
    compliance: '常规电子元件；整机 EMC 需测试。'
  },
  {
    id: 'magnet-nd', name: '钕铁硼磁铁', family: '电子/磁材', costTier: 2, weightFeel: '中',
    properties: { strength: 5, light: 3, cost: 2, weather: 3, feel: 3, process: 2, eco: 2, safety: 4 },
    pros: ['磁力强，磁控阻力核心', '体积小、效率高'],
    cons: ['稀土价格波动大', '易腐蚀，需镀层'],
    processes: ['烧结', '充磁', '镀镍'],
    uses: ['磁控飞轮', '传感器磁铁'],
    subs: ['silicon-steel'],
    compliance: '稀土出口与磁材管制需关注；镀层需防锈。'
  },
  {
    id: 'silicone-oil', name: '硅油润滑剂', family: '软性材料', costTier: 1, weightFeel: '轻',
    properties: { strength: 1, light: 5, cost: 4, weather: 4, feel: 1, process: 5, eco: 3, safety: 4 },
    pros: ['降低跑带摩擦、延长寿命', '化学惰性、不易变质'],
    cons: ['过量会打滑', '需配套加注设计'],
    processes: ['灌装', '加注'],
    uses: ['跑带润滑', '导轨润滑'],
    subs: [],
    compliance: '需 MSDS；运输按非危品处理。'
  }
];
