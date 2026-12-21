/* 拆解台 · BOM 导入（CSV / XLSX 解析 + 材料自动匹配） */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TDImport = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ---------- CSV ---------- */
  function detectDelimiter(text) {
    const line = text.split(/\r?\n/)[0] || '';
    let best = ',';
    let bestCount = -1;
    [',', ';', '\t'].forEach(function (d) {
      let count = 0;
      let q = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') q = !q;
        else if (!q && ch === d) count += 1;
      }
      if (count > bestCount) { bestCount = count; best = d; }
    });
    return best;
  }

  function parseCSV(text) {
    text = String(text || '').replace(/^\uFEFF/, '');
    const delim = detectDelimiter(text);
    const rows = [];
    let row = [];
    let cell = '';
    let quoted = false;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"') {
          if (text[i + 1] === '"') { cell += '"'; i += 1; }
          else quoted = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        quoted = true;
      } else if (ch === delim) {
        row.push(cell); cell = '';
      } else if (ch === '\n') {
        row.push(cell); rows.push(row); row = []; cell = '';
      } else if (ch !== '\r') {
        cell += ch;
      }
    }
    row.push(cell);
    if (row.some(function (c) { return String(c).trim() !== ''; })) rows.push(row);
    return rows.filter(function (r) { return r.some(function (c) { return String(c).trim() !== ''; }); });
  }

  /* ---------- XLSX（zip + deflate-raw，浏览器原生 DecompressionStream） ---------- */
  async function inflateRaw(bytes) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  function readZipEntries(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let eocd = -1;
    for (let i = u8.length - 22; i >= 0 && i > u8.length - 22 - 65536; i -= 1) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('不是有效的 xlsx（zip 结构缺失）');
    const count = dv.getUint16(eocd + 10, true);
    let offset = dv.getUint32(eocd + 16, true);
    const entries = {};
    for (let n = 0; n < count; n += 1) {
      if (dv.getUint32(offset, true) !== 0x02014b50) break;
      const method = dv.getUint16(offset + 10, true);
      const compSize = dv.getUint32(offset + 20, true);
      const nameLen = dv.getUint16(offset + 28, true);
      const extraLen = dv.getUint16(offset + 30, true);
      const commentLen = dv.getUint16(offset + 32, true);
      const localOffset = dv.getUint32(offset + 42, true);
      const name = new TextDecoder('utf-8').decode(u8.subarray(offset + 46, offset + 46 + nameLen));
      const dataStart = localOffset + 30 + dv.getUint16(localOffset + 26, true) + dv.getUint16(localOffset + 28, true);
      entries[name] = { method: method, data: u8.subarray(dataStart, dataStart + compSize) };
      offset += 46 + nameLen + extraLen + commentLen;
    }
    return entries;
  }

  function textOf(xml, tag) {
    const m = xml.match(new RegExp('<' + tag + '[^>]*>([\\s\\S]*?)</' + tag + '>'));
    return m ? m[1] : '';
  }

  function unescapeXml(s) {
    return String(s)
      .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/&#x([0-9a-f]+);/gi, function (_, h) { return String.fromCharCode(parseInt(h, 16)); })
      .replace(/&#(\d+);/g, function (_, d) { return String.fromCharCode(parseInt(d, 10)); });
  }

  async function parseXLSX(buffer) {
    const u8 = new Uint8Array(buffer);
    const entries = readZipEntries(u8);
    const sheetKey = Object.keys(entries).filter(function (k) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(k); }).sort()[0];
    if (!sheetKey) throw new Error('xlsx 里找不到工作表');
    const dec = new TextDecoder('utf-8');
    const shared = [];
    if (entries['xl/sharedStrings.xml']) {
      const xml = dec.decode(entries['xl/sharedStrings.xml'].data);
      const sis = xml.match(/<si>[\s\S]*?<\/si>/g) || [];
      sis.forEach(function (si) {
        const texts = si.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || [];
        shared.push(texts.map(function (t) { return unescapeXml(textOf(t, 't')); }).join(''));
      });
    }
    const sheet = dec.decode(entries[sheetKey].data);
    const rowXmls = sheet.match(/<row[^>]*>[\s\S]*?<\/row>/g) || [];
    const matrix = [];
    rowXmls.forEach(function (rx) {
      const cells = [];
      const cellXmls = rx.match(/<c[^>]*>[\s\S]*?<\/c>|<c[^>]*\/>/g) || [];
      cellXmls.forEach(function (cx) {
        const ref = (cx.match(/r="([A-Z]+)\d+"/) || [])[1] || '';
        let col = 0;
        for (let i = 0; i < ref.length; i += 1) col = col * 26 + (ref.charCodeAt(i) - 64);
        col -= 1;
        const type = (cx.match(/t="([^"]+)"/) || [])[1] || '';
        let value = '';
        if (type === 's') {
          const v = (cx.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
          value = v != null ? (shared[Number(v)] || '') : '';
        } else if (type === 'inlineStr') {
          value = unescapeXml((cx.match(/<t[^>]*>([\s\S]*?)<\/t>/) || [])[1] || '');
        } else {
          const v = (cx.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
          value = v != null ? unescapeXml(v) : '';
        }
        while (cells.length < col) cells.push('');
        cells[col] = value;
      });
      matrix.push(cells);
    });
    return matrix;
  }

  /* ---------- 表头归一化 ---------- */
  const HEADER_MAP = {
    group: ['分组', '系统', '类别', '模块', '组', 'group', '类别/系统'],
    name: ['部件', '部件名称', '名称', '零件', '零件名称', 'name', '物料名称', '物料'],
    role: ['角色', '类型', 'role', '角色类型'],
    qty: ['数量', '件数', 'qty', 'quantity', '数量(件)'],
    importance: ['重要度', '关键度', 'importance', '重要等级'],
    material: ['材料', '材质', 'material', '材料名称', '指定材料'],
    weight: ['件重', '重量', '单件重量', 'kg', '件重(kg)', '重量(kg)'],
    note: ['备注', '说明', 'note', '描述']
  };

  function headerKey(h) {
    const raw = String(h || '').trim().toLowerCase().replace(/\s+/g, '');
    for (const key in HEADER_MAP) {
      if (HEADER_MAP[key].some(function (alias) { return alias.toLowerCase().replace(/\s+/g, '') === raw; })) return key;
    }
    return '';
  }

  function normalizeMatrix(matrix) {
    if (!matrix.length) return { headers: [], rows: [] };
    const headerRow = matrix[0].map(function (c) { return String(c || '').trim(); });
    const keys = headerRow.map(headerKey);
    const rows = [];
    for (let r = 1; r < matrix.length; r += 1) {
      const line = matrix[r];
      if (!line.some(function (c) { return String(c || '').trim() !== ''; })) continue;
      const obj = { _line: r + 1 };
      keys.forEach(function (k, i) { if (k) obj[k] = String(line[i] == null ? '' : line[i]).trim(); });
      rows.push(obj);
    }
    return { headers: headerRow, keys: keys, rows: rows };
  }

  /* ---------- 材料匹配 ---------- */
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[\s()（）\-_/]/g, '').trim();
  }

  function matchMaterial(text, materials) {
    const needle = norm(text);
    if (!needle) return { material: null, confidence: 'none', reason: '未填写材料' };
    const list = materials || [];
    let hit = list.find(function (m) { return norm(m.name) === needle; });
    if (hit) return { material: hit, confidence: 'high', reason: '名称精确匹配' };
    hit = list.find(function (m) { return (m.aliases || []).some(function (a) { return norm(a) === needle; }); });
    if (hit) return { material: hit, confidence: 'high', reason: '别名匹配「' + text + '」' };
    hit = list.find(function (m) { return norm(m.name).indexOf(needle) >= 0 && needle.length >= 2; });
    if (hit) return { material: hit, confidence: 'medium', reason: '包含匹配' };
    hit = list.find(function (m) { return needle.indexOf(norm(m.name)) >= 0 && norm(m.name).length >= 2; });
    if (hit) return { material: hit, confidence: 'medium', reason: '包含匹配（表内名称更长）' };
    let best = null;
    let bestScore = 0;
    list.forEach(function (m) {
      const score = similarity(needle, norm(m.name));
      if (score > bestScore) { bestScore = score; best = m; }
    });
    if (best && bestScore >= 0.5) return { material: best, confidence: 'low', reason: '近似匹配（相似度 ' + Math.round(bestScore * 100) + '%）' };
    return { material: null, confidence: 'none', reason: '未找到可匹配材料' };
  }

  function similarity(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    let common = 0;
    const pool = b.split('');
    a.split('').forEach(function (ch) {
      const idx = pool.indexOf(ch);
      if (idx >= 0) { common += 1; pool.splice(idx, 1); }
    });
    return (2 * common) / (a.length + b.length);
  }

  /* ---------- 角色推断 ---------- */
  const ROLE_KEYWORDS = [
    ['紧固件', ['螺丝', '螺栓', '螺母', '卡扣', '铆', '销']],
    ['包装', ['纸箱', '内衬', '说明书', '标签', '包装', '珍珠棉', '泡沫箱']],
    ['电子件', ['电机', '主板', '控制板', '屏', '传感器', '开关', '遥控', '线', '霍尔', '控制器', '磁控器', '电路']],
    ['软性件', ['垫', '棉', '泡', '靠背', '扶手', '坐垫', '护套', '套', '毯']],
    ['外观件', ['外壳', '罩', '饰', '盖', '面板', '贴', '壳']],
    ['功能件', ['轴', '滚筒', '轮', '皮带', '链条', '飞轮', '机构', '传动', '阻尼']],
    ['结构件', ['框', '架', '管', '梁', '立柱', '撑', '铰链', '踏板', '板', '座', '杆', '脚']]
  ];

  function inferRole(name, provided) {
    const allowed = ['结构件', '功能件', '外观件', '软性件', '电子件', '紧固件', '包装', '表面处理'];
    if (provided && allowed.indexOf(provided) >= 0) return { role: provided, inferred: false };
    const text = String(name || '');
    for (const pair of ROLE_KEYWORDS) {
      if (pair[1].some(function (kw) { return text.indexOf(kw) >= 0; })) return { role: pair[0], inferred: true };
    }
    return { role: '结构件', inferred: true };
  }

  /* ---------- 生成导入计划 ---------- */
  function planImport(matrix, materials, profiles) {
    const normalized = normalizeMatrix(matrix);
    const plan = { headers: normalized.headers, rows: [], groups: [], errors: [], stats: { total: 0, matched: 0, high: 0, medium: 0, low: 0, none: 0 } };
    if (!normalized.keys || normalized.keys.indexOf('name') < 0) {
      plan.errors.push('表头里没有「部件名称」列，请参照模板');
      return plan;
    }
    const groupNames = [];
    normalized.rows.forEach(function (raw) {
      const group = raw.group || '未分组';
      if (groupNames.indexOf(group) < 0) groupNames.push(group);
      const name = raw.name || '';
      const roleInfo = inferRole(name, raw.role);
      const qty = Number(raw.qty || 1);
      const imp = Number(raw.importance || 3);
      const weight = raw.weight != null && raw.weight !== '' ? Number(raw.weight) : null;
      const m = matchMaterial(raw.material, materials);
      const errors = [];
      if (!name) errors.push('缺少部件名称');
      if (!(qty > 0)) errors.push('数量必须大于 0');
      if (weight != null && !isFinite(weight)) errors.push('件重不是数字');
      plan.rows.push({
        line: raw._line,
        group: group,
        name: name,
        role: roleInfo.role,
        roleInferred: roleInfo.inferred,
        qty: qty > 0 ? qty : 1,
        importance: imp >= 1 && imp <= 5 ? imp : 3,
        materialText: raw.material || '',
        matchedId: m.material ? m.material.id : '',
        confidence: m.confidence,
        reason: m.reason,
        weightKg: weight,
        note: raw.note || '',
        errors: errors,
        confirmed: false
      });
    });
    plan.groups = groupNames;
    plan.stats.total = plan.rows.length;
    plan.rows.forEach(function (r) {
      if (r.errors.length) plan.errors.push('第 ' + r.line + ' 行：' + r.errors.join('；'));
      plan.stats[r.confidence] += 1;
      if (r.matchedId) plan.stats.matched += 1;
    });
    return plan;
  }

  async function parseFile(file) {
    const name = (file && file.name) || '';
    if (/\.xlsx$/i.test(name)) {
      const buf = await file.arrayBuffer();
      return parseXLSX(buf);
    }
    const text = await file.text();
    return parseCSV(text);
  }

  function templateCSV() {
    return '\uFEFF分组,部件名称,角色,数量,重要度,材料,件重(kg),备注\n' +
      '机架系统,主框架钢管,结构件,1,5,Q235 冷轧钢管,6.4,自制\n' +
      '机架系统,折叠铰链,结构件,2,4,Q235 冷轧钢管,0.35,\n' +
      '行走系统,跑带,功能件,1,4,PVC 聚氯乙烯,1.6,\n' +
      '驱动系统,直流电机,电子件,1,5,,4.2,外购件，材料可留空\n' +
      '包装,整机纸箱,包装,1,2,瓦楞纸箱,0.9,\n';
  }

  function materialLabel(materials, id) {
    const m = (materials || []).find(function (x) { return x.id === id; });
    return m ? m.name : '';
  }

  return {
    parseCSV: parseCSV,
    parseXLSX: parseXLSX,
    parseFile: parseFile,
    planImport: planImport,
    matchMaterial: matchMaterial,
    inferRole: inferRole,
    normalizeMatrix: normalizeMatrix,
    templateCSV: templateCSV,
    materialLabel: materialLabel
  };
});
