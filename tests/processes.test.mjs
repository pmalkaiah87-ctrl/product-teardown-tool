import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const core = require('../js/core.js');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

function loadProcesses() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/data.processes.js'), 'utf8'), ctx);
  return ctx.window.TD_PROCESSES;
}

const db = loadProcesses();

function loadMaterials() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/data.materials.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/data.economics.js'), 'utf8'), ctx);
  globalThis.TD_ECON = ctx.window.TD_ECON;
  core.applyEconomics(ctx.window.TD_MATERIALS, []);
  return ctx.window.TD_MATERIALS;
}

const materials = loadMaterials();
const matById = new Map(materials.map((m) => [m.id, m]));

test('工艺知识库覆盖 PROCESS_LIBRARY 的每道工序与每个方法', () => {
  assert.ok(Array.isArray(db.steps));
  core.PROCESS_LIBRARY.forEach((step) => {
    const found = db.steps.find((s) => s.step === step.step);
    assert.ok(found, '缺少工序：' + step.step);
    step.methods.forEach((method) => {
      const entry = found.methods.find((m) => m.method === method);
      assert.ok(entry, '缺少工艺方法：' + step.step + ' / ' + method);
    });
    assert.equal(found.methods.length, step.methods.length);
  });
  assert.equal(db.steps.reduce((n, s) => n + s.methods.length, 0), 27);
});

test('每个工艺方法都有说明、原理、适用场景、要点、成本与标准/来源', () => {
  db.steps.forEach((s) => {
    assert.ok(s.summary && s.summary.length >= 8, s.step + ' 工序摘要过短');
    s.methods.forEach((m) => {
      assert.ok(m.summary && m.summary.length >= 10, s.step + '/' + m.method + ' 缺少简介');
      assert.ok(m.principle && m.principle.length >= 20, s.step + '/' + m.method + ' 缺少原理');
      assert.ok(m.applicable && m.applicable.length >= 8, s.step + '/' + m.method + ' 缺少适用场景');
      assert.ok(Array.isArray(m.watchouts) && m.watchouts.length >= 2, s.step + '/' + m.method + ' 缺少关注要点');
      assert.ok(m.cost && m.cost.length >= 8, s.step + '/' + m.method + ' 缺少成本说明');
      assert.ok(Array.isArray(m.standards), s.step + '/' + m.method + ' 缺少标准来源字段');
      m.standards.forEach((st) => {
        assert.match(st.code, /^GB\/T \d+(\.\d+)*-\d{4}$/);
        assert.ok(st.name && st.name.length >= 4);
      });
    });
  });
  assert.ok(db.disclaimer && db.disclaimer.indexOf('标准原文') >= 0);
});

test('按部件特征自动生成工艺流程：设备、工时、良率均为参考区间', () => {
  const part = { id: 'x', kind: 'part', name: '主框架钢管', role: '结构件', layer: '总成', connection: '焊接', qty: 2, materialId: 'steel-q235', process: [] };
  const route = core.autoProcessRoute(part, matById.get('steel-q235'));
  assert.equal(route.estimate, true);
  const steps = route.steps.map((s) => s.step + '/' + s.method);
  assert.ok(steps.includes('下料/锯切'), steps.join(','));
  assert.ok(steps.includes('成型/折弯'), steps.join(','));
  assert.ok(steps.includes('连接/焊接'), steps.join(','));
  assert.ok(steps.includes('检验/全检'), steps.join(','));
  assert.equal(route.qty, 2);
  for (const s of route.steps) {
    assert.equal(s.estimate, true);
    assert.ok(s.equipment && s.equipment.length >= 2, '缺少设备');
    assert.ok(s.hoursLow >= 0 && s.hoursHigh >= s.hoursLow, '工时区间异常');
    assert.ok(s.yieldLow > 0 && s.yieldHigh >= s.yieldLow && s.yieldHigh <= 100, '良率区间异常');
  }
  assert.ok(route.unitHoursHigh > route.unitHoursLow);
  assert.ok(Math.abs(route.productHoursLow - route.unitHoursLow * 2) < 0.01);
  assert.ok(route.yieldLow < route.yieldHigh && route.yieldHigh < 100);
  assert.ok(route.laborCostLow > 0 && Math.abs(route.laborCostLow - route.unitHoursLow * route.laborRateLow) < 0.05);
  assert.ok(route.laborRateLow >= 32 && route.laborRateHigh <= 65, '人工费率应落在工序难度分级参考区间内');
  assert.ok(route.laborRateLow < route.laborRateHigh, '不同工序难度应产生费率区间');
  assert.ok(route.capacityLow > 0 && route.capacityHigh > route.capacityLow);
  assert.ok(route.note.indexOf('估算参考区间') >= 0);
  assert.ok(route.controls.length >= 2 && route.controls.length <= 4, '关键控制点数量异常');
  assert.ok(route.controls.some((c) => c.method === '焊接'), '应包含焊接控制点');
  assert.ok(route.controls.some((c) => c.method === '喷塑'), '应包含喷塑控制点');
  assert.ok(route.risks.some((r) => r.indexOf('设备瓶颈') >= 0 && r.indexOf('焊接') >= 0), '应提示焊接设备瓶颈');
  assert.ok(route.risks.some((r) => r.indexOf('返工风险') >= 0 && r.indexOf('焊接') >= 0), '应提示焊接返工风险');
  assert.ok(route.risks.some((r) => r.indexOf('工艺风险') >= 0), '应包含工艺风险提示');
});

test('自动工艺规则覆盖塑料外观件、标准件与手工工艺链优先', () => {
  const cover = core.autoProcessRoute({ id: 'c', name: '电机罩', role: '外观件', connection: '无', qty: 1, materialId: 'abs', process: [] }, matById.get('abs'));
  const coverSteps = cover.steps.map((s) => s.step + '/' + s.method);
  assert.ok(coverSteps.includes('成型/注塑'), coverSteps.join(','));
  assert.ok(coverSteps.includes('表面/喷涂'), coverSteps.join(','));
  assert.ok(cover.steps.some((s) => s.equipment.indexOf('注塑机') >= 0));

  const fastener = core.autoProcessRoute({ id: 'f', name: 'M5 螺丝', role: '紧固件', layer: '标准件', qty: 4, materialId: 'steel-q235', process: [] }, matById.get('steel-q235'));
  assert.equal(fastener.steps.length, 1);
  assert.equal(fastener.steps[0].step + '/' + fastener.steps[0].method, '检验/抽检');

  const manual = core.autoProcessRoute({ id: 'm', name: '跑带', role: '功能件', qty: 1, materialId: 'pvc', process: [{ step: '下料', method: '裁切' }, { step: '连接', method: '缝制' }] }, matById.get('pvc'));
  assert.equal(manual.steps.length, 2);
  assert.equal(manual.steps[0].manual, true);
  assert.equal(manual.steps[0].equipment, '裁断机 / 裁切工位');
  assert.equal(manual.steps[1].method, '缝制');
});

test('工艺流程设备、工时、良率可改为实际值并自动重算产能与人工成本', () => {
  const part = { id: 'x', kind: 'part', name: '主框架钢管', role: '结构件', layer: '总成', connection: '焊接', qty: 2, materialId: 'steel-q235', process: [] };
  const mat = matById.get('steel-q235');
  const base = core.autoProcessRoute(part, mat);
  assert.equal(base.hasActual, false);
  const weld = base.steps.filter((s) => s.step === '连接' && s.method === '焊接')[0];
  assert.ok(weld && weld.reference && weld.reference.equipment === weld.equipment, '未改造前参考值应等于当前值');

  part.flowOverrides = { '连接|焊接': { equipment: '机器人焊接站', hours: 0.1, yield: 90 } };
  const route = core.autoProcessRoute(part, mat);
  assert.equal(route.hasActual, true);
  const s = route.steps.filter((x) => x.step === '连接' && x.method === '焊接')[0];
  assert.equal(s.equipment, '机器人焊接站');
  assert.equal(s.hoursLow, 0.1);
  assert.equal(s.hoursHigh, 0.1);
  assert.equal(s.yieldLow, 90);
  assert.equal(s.yieldHigh, 90);
  assert.deepEqual(s.actual, { equipment: true, hours: true, yield: true });
  assert.equal(s.reference.equipment, weld.reference.equipment);
  assert.equal(s.reference.hoursHigh, weld.reference.hoursHigh);

  assert.ok(route.unitHoursHigh < base.unitHoursHigh, '实际工时 0.1 应低于参考上限');
  assert.ok(Math.abs(route.laborCostHigh - route.unitHoursHigh * route.laborRateHigh) < 0.05, '人工成本应随工时与分级费率重算');
  assert.ok(Math.abs(route.laborCostLow - route.unitHoursLow * route.laborRateLow) < 0.05);
  assert.ok(Math.abs(route.productHoursHigh - route.unitHoursHigh * route.qty) < 0.01, '每台工时应按数量重算');
  const expectedYieldLow = Math.round(route.steps.reduce((p, x) => p * x.yieldLow / 100, 1) * 1000) / 10;
  assert.ok(Math.abs(route.yieldLow - expectedYieldLow) < 0.11, '累计良率应按新良率重算');
  assert.equal(route.capacityLow, Math.floor(8 / route.unitHoursHigh * route.yieldLow / 100), '产能应按新工时与良率重算');
  assert.ok(route.risks.some((r) => r.indexOf('设备瓶颈') >= 0 && r.indexOf('实际值') >= 0), '设备瓶颈应标注实际工时');
  assert.ok(route.risks.some((r) => r.indexOf('返工风险') >= 0 && r.indexOf('实际良率') >= 0), '返工风险应标注实际良率');

  part.flowOverrides = { '连接|焊接': { equipment: '', hours: -1, yield: 150 } };
  const invalid = core.autoProcessRoute(part, mat);
  assert.equal(invalid.hasActual, true, '良率 150 会按 100 处理，负工时与空设备被忽略');
  assert.equal(invalid.steps.filter((x) => x.step === '连接' && x.method === '焊接')[0].equipment, weld.reference.equipment);
  assert.equal(invalid.steps.filter((x) => x.step === '连接' && x.method === '焊接')[0].yieldHigh, 100);
});

test('工时、良率与人工费率按部件复杂度和工序难度分级估算，支持人工费率覆盖', () => {
  const frame = core.autoProcessRoute({ id: 'f1', kind: 'part', name: '主框架钢管', role: '结构件', layer: '总成', connection: '焊接', qty: 1, importance: 5, materialId: 'steel-q235', process: [] }, matById.get('steel-q235'));
  const cover = core.autoProcessRoute({ id: 'c1', kind: 'part', name: '电机罩', role: '外观件', layer: '零件', connection: '无', qty: 1, importance: 3, materialId: 'abs', process: [] }, matById.get('abs'));
  const screw = core.autoProcessRoute({ id: 's1', kind: 'part', name: 'M5 螺丝', role: '紧固件', layer: '标准件', connection: '无', qty: 1, importance: 3, materialId: 'steel-q235', process: [] }, matById.get('steel-q235'));
  const box = core.autoProcessRoute({ id: 'b1', kind: 'part', name: '整机纸箱', role: '包装', layer: '包装', connection: '无', qty: 1, importance: 2, materialId: 'corrugated', process: [] }, matById.get('corrugated'));

  assert.ok(frame.complexity.factor > cover.complexity.factor, '结构总成框架应比普通外观件更复杂');
  assert.ok(cover.complexity.factor > screw.complexity.factor, '普通外观件应比标准件更复杂');
  assert.ok(screw.complexity.factor >= box.complexity.factor, '标准件复杂度不应低于包装');
  assert.ok(frame.unitHoursHigh > cover.unitHoursHigh && cover.unitHoursHigh > screw.unitHoursHigh, '工时上限应体现制造复杂度差异');
  assert.ok(frame.laborRateLow > cover.laborRateLow && cover.laborRateLow > screw.laborRateLow, '人工费率应按工艺难度分级，而不是固定值');
  assert.ok(frame.laborRateHigh > 45 && screw.laborRateHigh <= 40, '焊接与标准件抽检应对应不同技能档费率');
  assert.ok(cover.yieldLow !== frame.yieldLow || cover.yieldHigh !== frame.yieldHigh, '不同复杂度部件的良率区间应有差异');
  assert.ok(frame.complexity.basis.length >= 3 && frame.complexity.basis.some((b) => b.indexOf('角色') >= 0));
  assert.ok(frame.laborCostLow < frame.laborCostHigh);

  const overridePart = { id: 'f2', kind: 'part', name: '主框架钢管', role: '结构件', layer: '总成', connection: '焊接', qty: 1, importance: 5, materialId: 'steel-q235', process: [], laborRateOverride: 55 };
  const withRate = core.autoProcessRoute(overridePart, matById.get('steel-q235'));
  assert.equal(withRate.laborRateActual, true);
  assert.equal(withRate.laborRateLow, 55);
  assert.equal(withRate.laborRateHigh, 55);
  assert.equal(withRate.hasActual, true);
  assert.ok(Math.abs(withRate.laborCostHigh - withRate.unitHoursHigh * 55) < 0.05);
  assert.equal(core.processSkillForRate(55), '精密/高技能');
  assert.equal(core.processSkillForRate(40), '熟练操作');
});

test('PROCESS_PARAMS 覆盖 PROCESS_LIBRARY 的全部方法', () => {
  const methods = core.PROCESS_LIBRARY.reduce((arr, s) => arr.concat(s.methods), []);
  assert.equal(methods.length, 27);
  methods.forEach((m) => {
    const p = core.PROCESS_PARAMS[m];
    assert.ok(p, '缺少参数：' + m);
    assert.ok(p.equip && p.equip.length >= 1);
    assert.ok(Array.isArray(p.hours) && p.hours.length === 2 && p.hours[1] >= p.hours[0]);
    assert.ok(Array.isArray(p.yield) && p.yield.length === 2 && p.yield[1] >= p.yield[0] && p.yield[1] <= 100);
    const care = core.PROCESS_CARE[m];
    assert.ok(care && care.control && care.control.length >= 8 && care.risk && care.risk.length >= 8, '缺少工艺关注点/风险：' + m);
  });
});

test('有效工艺链与工艺流程同源，迁移为空白部件补齐并保留手工工艺链', () => {
  const part = { id: 'x', kind: 'part', name: '主框架钢管', role: '结构件', layer: '总成', connection: '焊接', qty: 2, materialId: 'steel-q235', process: [] };
  const mat = matById.get('steel-q235');
  const eff = core.effectiveProcessSteps(part, mat).map((s) => s.step + '/' + s.method);
  const route = core.autoProcessRoute(part, mat).steps.map((s) => s.step + '/' + s.method);
  assert.deepEqual(eff, route);

  const products = [{ id: 'p', components: [{ id: 'g', kind: 'group' }, Object.assign({}, part)] }];
  assert.equal(core.fillAutoProcesses(products, [mat]), true);
  assert.deepEqual(products[0].components[1].process.map((s) => s.step + '/' + s.method), eff);
  assert.equal(core.fillAutoProcesses(products, [mat]), false, '第二次迁移不应重复改动');

  const manual = { id: 'm', kind: 'part', name: '跑带', role: '功能件', qty: 1, materialId: 'pvc', process: [{ step: '下料', method: '裁切' }] };
  const manualProduct = { id: 'p2', components: [manual] };
  assert.equal(core.fillAutoProcesses([manualProduct], [matById.get('pvc')]), false);
  assert.deepEqual(manual.process, [{ step: '下料', method: '裁切' }]);
});

test('更换材料时自动工艺链随新材料重算，手工工艺链保持不变', () => {
  const steel = matById.get('steel-q235');
  const alu = matById.get('al-6063');
  const part = { id: 'x', kind: 'part', name: '主框架钢管', role: '结构件', layer: '总成', connection: '焊接', qty: 2, materialId: steel.id, process: [] };
  part.process = core.effectiveProcessSteps(Object.assign({}, part, { process: [] }), steel);
  assert.equal(core.isAutoProcess(part, steel), true);
  const before = part.process.map((s) => s.step + '/' + s.method);
  assert.equal(core.syncAutoProcessOnMaterialChange(part, steel, alu), true);
  const expected = core.effectiveProcessSteps(Object.assign({}, part, { process: [] }), alu).map((s) => s.step + '/' + s.method);
  assert.deepEqual(part.process.map((s) => s.step + '/' + s.method), expected);
  assert.notDeepEqual(part.process.map((s) => s.step + '/' + s.method), before);
  assert.equal(core.isAutoProcess(part, alu), true);

  const manual = { id: 'm', kind: 'part', name: '跑带', role: '功能件', qty: 1, materialId: steel.id, process: [{ step: '下料', method: '裁切' }] };
  assert.equal(core.isAutoProcess(manual, steel), false);
  assert.equal(core.syncAutoProcessOnMaterialChange(manual, steel, alu), false);
  assert.deepEqual(manual.process, [{ step: '下料', method: '裁切' }]);
});
