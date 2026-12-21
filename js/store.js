/* 拆解台 · 本地存储与导入导出（file:// 下自动回退到内存） */
(function (root) {
  'use strict';
  const PREFIX = 'teardown.v1';
  const K = {
    products: PREFIX + '.products',
    materials: PREFIX + '.materials',
    schemeSets: PREFIX + '.schemeSets',
    settings: PREFIX + '.settings',
    prefs: PREFIX + '.prefs'
  };
  let memory = {};
  let available = true;

  try {
    const probe = PREFIX + '.probe';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
  } catch (e) {
    available = false;
  }

  function read(key, fallback) {
    if (available) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw != null) return JSON.parse(raw);
      } catch (e) { /* 损坏数据按缺失处理 */ }
    }
    if (Object.prototype.hasOwnProperty.call(memory, key)) return memory[key];
    return fallback;
  }

  function write(key, value) {
    memory[key] = value;
    if (available) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 超配额时仅内存 */ }
    }
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function load() {
    return {
      products: read(K.products, null),
      materials: read(K.materials, null),
      schemeSets: read(K.schemeSets, {}),
      settings: read(K.settings, null),
      available: available
    };
  }

  function saveAll(state) {
    write(K.products, state.products);
    write(K.materials, state.materials);
    write(K.schemeSets, state.schemeSets || {});
    if (state.settings) write(K.settings, state.settings);
  }

  function reset() {
    memory = {};
    if (available) {
      try {
        Object.keys(K).forEach(function (k) { window.localStorage.removeItem(K[k]); });
      } catch (e) { /* ignore */ }
    }
  }

  function exportJSON(state) {
    return JSON.stringify({
      app: 'teardown-lab',
      version: 1,
      exportedAt: new Date().toISOString(),
      products: state.products,
      materials: state.materials,
      schemeSets: state.schemeSets || {},
      settings: state.settings || null
    }, null, 2);
  }

  function parseJSON(text) {
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error('不是合法的 JSON 文件'); }
    if (!data || !Array.isArray(data.products) || !Array.isArray(data.materials)) {
      throw new Error('文件结构不对：需要 products 与 materials 两个数组');
    }
    return { products: data.products, materials: data.materials, schemeSets: data.schemeSets || {}, settings: data.settings || null };
  }

  function download(filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 200);
  }

  function getPref(key, fallback) {
    const all = read(K.prefs, {}) || {};
    return Object.prototype.hasOwnProperty.call(all, key) ? all[key] : fallback;
  }

  function setPref(key, value) {
    const all = read(K.prefs, {}) || {};
    all[key] = value;
    write(K.prefs, all);
  }

  root.TDStore = {
    load: load,
    saveAll: saveAll,
    reset: reset,
    exportJSON: exportJSON,
    parseJSON: parseJSON,
    download: download,
    clone: clone,
    getPref: getPref,
    setPref: setPref,
    storageAvailable: available
  };
})(typeof window !== 'undefined' ? window : globalThis);
