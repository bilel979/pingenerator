/* session.js - Pin Generator v20
   1) Two arrows in the top bar: "Back to last change" and "Forward" (Ctrl+Z / Ctrl+Y or Ctrl+Shift+Z).
   2) Autosave: the whole working session (images, titles, pins with all their edits, settings) is saved to the
      computer a moment after every change and restored when the app starts again.

   How it works
   - A "snapshot" is a small JSON text describing the session. Images are not copied into it, only their ids.
   - Every real change (a pin is redrawn, titles / images / settings change) calls PinSession.dirty().
     After a short pause (450 ms) the snapshot is compared with the last one; if it differs it becomes a new step.
     A drag or a slider therefore counts as ONE step, not hundreds.
   - Autosave writes the snapshot + the images (as files in IndexedDB, database "pin-generator-session") 1 s after the last change.
   - The Pinterest calendar keeps its own storage (unchanged); undo does not touch calendar entries. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const MAX = 40, COMMIT_MS = 450, SAVE_MS = 1000, DB_NAME = 'pin-generator-session';

  /* ---------- image registry: every Image gets a stable id so snapshots can refer to it ---------- */
  const IMGREG = new Map(), IMGID = new WeakMap();
  let seq = 0;
  function imgId(im) {
    let id = IMGID.get(im);
    if (!id) { id = 'i' + Date.now().toString(36) + (++seq).toString(36) + Math.random().toString(36).slice(2, 5); IMGID.set(im, id); }
    if (!IMGREG.has(id)) IMGREG.set(id, { im });
    return id;
  }
  const newUid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const tplById = id => TPLS.find(t => t.id === id) || null;

  /* ---------- state ---------- */
  let db = null, ready = false, busy = false, restoring = false;
  let hist = [], idx = 0, hT = 0, sT = 0, saving = false, again = false, lastSaved = '';
  let calMap = {};                       // pin uid -> calendar entry id (so a restored pin is not added to the calendar twice)
  const saved = new Set();               // image ids already stored in the database

  /* ---------- snapshot ---------- */
  function pinSnap(p, ids) {
    if (!p.uid) p.uid = newUid();
    const list = p.list.map(im => { const id = imgId(im); if (ids) ids.add(id); return id; });
    return {
      uid: p.uid, raw: p.raw, tokens: p.tokens, tx: p.tx, ty: p.ty, ts: p.ts, tcol: p.tcol, fx: p.fx, color: p.color, auto: !!p.auto,
      adj: p.adj ? JSON.parse(JSON.stringify(p.adj)) : null, dom: p.dom, dcol: p.dcol, dfi: p.dfi, ddx: p.ddx || 0, ddy: p.ddy || 0, ds: p.ds || 1, tfi: p.tfi, desc: p.desc || '', kw: p.kw || [],
      ov: p.ov ? { tpl: p.ov.tpl, t: p.ov.t ? p.ov.t.id : null, upper: !!p.ov.upper, dbg: !!p.ov.dbg } : null, list
    };
  }
  function snapObj() {
    const ids = new Set(), meta = {};
    titles.forEach(t => { const k = String(t).trim(); if (titleMeta[k]) meta[k] = titleMeta[k]; });
    const o = {
      v: 1, titles: titles.slice(), meta,
      ui: { onepg: $('onepg').checked, ratio: $('ratio').value, grid: $('grid').value, tcolor: $('tcolor').value, upper: $('upper').checked, dcolor: $('dcolor').value, dfont: $('dfont').value, dbg: $('dbg').checked,
        dom: (document.querySelector('input[name=dom]:checked') || {}).value || '' },
      g: { defFx, defFxo, curTpl, tpl: sel.tpl, font: sel.font, t: sel.t ? sel.t.id : null, first: firstScale, block: blockColor },
      imgs: imgs.map(o => { const id = imgId(o.im); ids.add(id); IMGREG.get(id).url = o.url; return { id, name: o.name || '', cut: !!(o.cut || o.im.__cut) }; }),
      pins: pins.map(p => pinSnap(p, ids))
    };
    return { o, ids };
  }
  const snapStr = () => { const s = snapObj(); return { s: JSON.stringify(s.o), ids: s.ids }; };

  /* ---------- apply a snapshot to the app ---------- */
  const tick = () => new Promise(r => setTimeout(r, 0));
  async function apply(json) {
    const s = JSON.parse(json);
    busy = true; restoring = true; document.body.style.cursor = 'progress'; updateButtons();
    try {
      const selSet = new Set(pins.filter(p => p.sel).map(p => p.uid));
      pins.forEach(p => { if (p.uid && p.calId) calMap[p.uid] = p.calId; });
      const oldRatio = $('ratio').value, oldGrid = $('grid').value, u = s.ui || {}, g = s.g || {};
      /* settings */
      $('ratio').value = u.ratio || '916'; H = $('ratio').value === '916' ? 1778 : 1500;
      ensureGridOption(u.grid || '9'); $('grid').value = u.grid || '9';
      if (u.tcolor) $('tcolor').value = u.tcolor;
      $('upper').checked = !!u.upper; $('onepg').checked = !!u.onepg;
      if (u.dcolor) $('dcolor').value = u.dcolor;
      if (u.dfont != null) $('dfont').value = u.dfont;
      $('dbg').checked = !!u.dbg;
      const rd = [...document.querySelectorAll('input[name=dom]')].find(r => r.value === u.dom); if (rd) rd.checked = true;
      defFx = g.defFx || 'border'; defFxo = g.defFxo || null; curTpl = g.curTpl || null;
      sel.tpl = g.tpl || 'center'; sel.font = g.font || 0; sel.t = g.t ? tplById(g.t) : null;
      firstScale = g.first == null ? 2 : g.first; blockColor = g.block || null;
      /* image library, titles */
      imgs = (s.imgs || []).map(o => { const r = IMGREG.get(o.id); return r ? { im: r.im, url: r.url, name: o.name, cut: o.cut ? true : undefined } : null; }).filter(Boolean);
      titles = (s.titles || []).slice();
      Object.keys(titleMeta).forEach(k => delete titleMeta[k]); Object.assign(titleMeta, s.meta || {});
      renderTags(); renderThumbs();
      /* pins: reuse the cards that are still there, create the missing ones, remove the others */
      const anyImg = [...IMGREG.values()].find(r => r.im);
      const toIm = id => { const r = IMGREG.get(id); return r ? r.im : (anyImg ? anyImg.im : null); };
      const out = $('out'); if ((s.pins || []).length) { const em = out.querySelector(':scope > .empty'); if (em) em.remove(); }
      const byUid = new Map(pins.map(p => [p.uid, p])), next = [], todo = [], ratioChanged = oldRatio !== $('ratio').value;
      if (ratioChanged) pins.forEach(p => { p.cv.height = H; });
      for (const sp of (s.pins || [])) {
        const list = (sp.list || []).map(toIm);
        if (!list.length || list.some(x => !x)) continue;               // its pictures are gone: skip this pin
        let p = byUid.get(sp.uid), isNew = false;
        if (p) byUid.delete(sp.uid);
        else { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; p = { uid: sp.uid, cv, boxes: [], dbox: null }; isNew = true; }
        if (isNew || ratioChanged || JSON.stringify(pinSnap(p)) !== JSON.stringify(sp)) {
          p.raw = sp.raw; p.tokens = sp.tokens; p.tx = sp.tx; p.ty = sp.ty; p.ts = sp.ts; p.tcol = sp.tcol == null ? null : sp.tcol;
          p.fx = sp.fx || mkFx(defFx, defFxo); p.color = sp.color; p.auto = !!sp.auto;
          p.dom = sp.dom == null ? null : sp.dom; p.dcol = sp.dcol == null ? null : sp.dcol; p.dfi = sp.dfi == null ? null : sp.dfi;
          p.ddx = sp.ddx || 0; p.ddy = sp.ddy || 0; p.ds = sp.ds || 1; p.tfi = sp.tfi == null ? null : sp.tfi;
          p.desc = sp.desc || ''; p.kw = sp.kw || []; p.adj = sp.adj || null; p.list = list;
          p.ov = sp.ov ? { tpl: sp.ov.tpl, t: sp.ov.t ? tplById(sp.ov.t) : null, upper: !!sp.ov.upper, dbg: !!sp.ov.dbg } : null;
          todo.push(p);
        }
        p.calId = calMap[sp.uid];
        if (isNew) addCard(p);
        next.push(p);
      }
      byUid.forEach(p => { if (p.el) p.el.remove(); });
      pins = next;
      next.forEach(p => { out.append(p.el); setSel(p, selSet.has(p.uid)); });
      for (let i = 0; i < todo.length; i++) { draw(todo[i]); if (i % 3 === 2) await tick(); }
      /* template gallery follows the grid / size */
      if (oldGrid !== $('grid').value) setTplGrid(+$('grid').value, true); else if (ratioChanged) buildTemplates();
      mark(); updateCount();
    } finally {
      restoring = false; busy = false; document.body.style.cursor = ''; updateButtons();
    }
  }

  /* ---------- history (the two arrows) ---------- */
  function commit() {
    hT = 0;
    if (!ready || restoring) return;
    const n = snapStr();
    if (hist[idx] && hist[idx].s === n.s) return;
    hist.splice(idx + 1);                    // a new change throws away the "forward" steps
    hist.push(n);
    if (hist.length > MAX) { hist.shift(); prune(); }
    idx = hist.length - 1; updateButtons();
  }
  function prune() {                         // forget images that no step refers to any more
    const used = new Set(); hist.forEach(h => h.ids.forEach(i => used.add(i)));
    [...IMGREG.keys()].forEach(id => { if (!used.has(id)) IMGREG.delete(id); });
  }
  async function go(d) {
    if (busy || !ready || document.querySelector('.ov:not([hidden])')) return;
    clearTimeout(hT); commit();              // save a change that is still waiting its 450 ms
    const n = idx + d; if (n < 0 || n >= hist.length) return;
    idx = n;
    try { await apply(hist[idx].s); } catch (e) { console.warn('[session] undo failed', e); }
    hist[idx] = snapStr();                   // the real state after restoring becomes the current step
    updateButtons(); scheduleSave();
  }
  function updateButtons() {
    const u = $('undoBtn'), r = $('redoBtn'); if (!u) return;
    u.disabled = busy || idx <= 0; r.disabled = busy || idx >= hist.length - 1;
  }
  function dirty() {
    if (!ready || restoring) return;
    clearTimeout(hT); hT = setTimeout(commit, COMMIT_MS);
    scheduleSave();
  }

  /* ---------- autosave (IndexedDB) ---------- */
  const rq = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const tx = (st, mode) => db.transaction(st, mode).objectStore(st);
  function openDb() {
    return new Promise((res, rej) => {
      try {
        const r = indexedDB.open(DB_NAME, 1);
        r.onupgradeneeded = () => { r.result.createObjectStore('state'); r.result.createObjectStore('imgs'); };
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
  }
  function blobFor(im) {                     // the original file when we still have it, otherwise re-encode the picture
    if (im.__blob) return Promise.resolve(im.__blob);
    return new Promise(res => {
      try {
        const cv = document.createElement('canvas'); cv.width = im.naturalWidth || im.width; cv.height = im.naturalHeight || im.height;
        cv.getContext('2d').drawImage(im, 0, 0);
        cv.toBlob(b => { if (b) im.__blob = b; res(b); }, im.__cut ? 'image/png' : 'image/jpeg', 0.92);
      } catch (e) { res(null); }
    });
  }
  function composite() {
    const { o, ids } = snapObj(), live = {};
    pins.forEach(p => { if (p.uid && p.calId) calMap[p.uid] = p.calId; if (calMap[p.uid]) live[p.uid] = calMap[p.uid]; });
    return { json: JSON.stringify({ snap: o, cal: live }), ids };
  }
  const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  function setStatus(kind, extra) {
    const el = $('saveState'); if (!el) return;
    el.classList.toggle('err', kind === 'err');
    el.textContent = kind === 'saving' ? 'Saving…' : kind === 'ok' ? 'Autosaved ' + clock() : kind === 'err' ? 'Autosave problem' : kind === 'off' ? 'Autosave unavailable' : 'Autosave on';
    el.title = extra || (kind === 'ok' ? 'Everything is saved on this computer. It is restored when you open the app again.' : '');
  }
  function scheduleSave() { if (!db) return; clearTimeout(sT); sT = setTimeout(save, SAVE_MS); }
  async function save() {
    sT = 0;
    if (!db || !ready) return;
    if (busy || restoring) { sT = setTimeout(save, 500); return; }
    if (saving) { again = true; return; }
    saving = true;
    try {
      do { again = false; await saveOnce(); } while (again);
    } catch (e) { console.warn('[session] save failed', e); setStatus('err', 'Could not save: ' + ((e && e.message) || e)); }
    saving = false;
  }
  async function saveOnce() {
    const { json, ids } = composite();
    if (json === lastSaved) return;
    setStatus('saving');
    for (const id of ids) {
      if (saved.has(id)) continue;
      const r = IMGREG.get(id); if (!r) continue;
      const blob = await blobFor(r.im); if (!blob) continue;
      await rq(tx('imgs', 'readwrite').put({ blob, cut: !!r.im.__cut }, id));
      saved.add(id);
    }
    await rq(tx('state', 'readwrite').put({ v: 1, savedAt: Date.now(), json }, 'main'));
    lastSaved = json;
    const keys = await rq(tx('imgs', 'readonly').getAllKeys());        // drop pictures nobody uses any more
    for (const k of keys) if (!ids.has(k)) { await rq(tx('imgs', 'readwrite').delete(k)); saved.delete(k); }
    setStatus('ok');
  }
  async function loadSession() {
    const rec = await rq(tx('state', 'readonly').get('main'));
    if (!rec || !rec.json) return null;
    const data = JSON.parse(rec.json), snap = data.snap;
    if (!snap) return null;
    calMap = data.cal || {};
    const ids = new Set((snap.imgs || []).map(o => o.id));
    (snap.pins || []).forEach(p => (p.list || []).forEach(i => ids.add(i)));
    for (const id of ids) {
      const r = await rq(tx('imgs', 'readonly').get(id));
      if (!r || !r.blob) continue;
      const url = URL.createObjectURL(r.blob), im = new Image();
      const ok = await new Promise(res => { im.onload = () => res(true); im.onerror = () => res(false); im.src = url; });
      if (!ok) { URL.revokeObjectURL(url); continue; }
      im.__blob = r.blob; if (r.cut) im.__cut = true;
      IMGID.set(im, id); IMGREG.set(id, { im, url }); saved.add(id);
    }
    if (!(snap.imgs || []).length && !(snap.pins || []).length && !(snap.titles || []).length) return null;
    await apply(JSON.stringify(snap));
    return { imgs: imgs.length, pins: pins.length, at: rec.savedAt };
  }

  /* ---------- the two arrows ---------- */
  const CSS = `
.hist{display:inline-flex;align-items:center;gap:6px;margin-left:8px}
.hist button{width:40px;height:40px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--text);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0}
.hist button:hover:not(:disabled){border-color:var(--accent);color:var(--accent)}
.hist button:disabled{opacity:.35;cursor:default}
.hist svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.hist-st{font-size:12px;color:var(--muted);font-weight:600;min-width:112px}
.hist-st.err{color:#d93025}`;
  function buildUi() {
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const bar = document.createElement('span'); bar.className = 'hist';
    bar.innerHTML =
      '<button type="button" id="undoBtn" title="Back to last change (Ctrl+Z)" aria-label="Back to last change" disabled><svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg></button>' +
      '<button type="button" id="redoBtn" title="Forward (Ctrl+Y)" aria-label="Forward one change" disabled><svg viewBox="0 0 24 24"><path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg></button>' +
      '<span id="saveState" class="hist-st" aria-live="polite"></span>';
    $('topnav').append(bar);
    $('undoBtn').onclick = () => go(-1); $('redoBtn').onclick = () => go(1);
  }
  const textEntry = el => el && (el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|password|search|number|email|url|tel|date|time)$/i.test(el.type || 'text')));
  window.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || textEntry(e.target)) return;
    const k = (e.key || '').toLowerCase();
    if (k === 'z') { e.preventDefault(); go(e.shiftKey ? 1 : -1); }
    else if (k === 'y') { e.preventDefault(); go(1); }
  });

  /* ---------- start ---------- */
  window.PinSession = { dirty, undo: () => go(-1), redo: () => go(1) };
  async function init() {
    buildUi();
    ['input', 'change', 'click'].forEach(ev => document.addEventListener(ev, () => dirty(), true));   // settings, templates, fonts, effects ...
    window.addEventListener('pagehide', () => { if (sT) { clearTimeout(sT); save(); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden && sT) { clearTimeout(sT); save(); } });
    if (window.PinCal && PinCal.add) {       // adding to the calendar changes what is remembered about a pin
      const add = PinCal.add;
      PinCal.add = async function () { try { return await add.apply(PinCal, arguments); } finally { dirty(); } };
    }
    let info = null;
    try { db = await openDb(); } catch (e) { db = null; setStatus('off', 'The browser storage is not available, so nothing can be saved.'); }
    if (db) { try { info = await loadSession(); } catch (e) { console.warn('[session] restore failed', e); } }
    const n = snapStr(); hist = [n]; idx = 0; ready = true; updateButtons();
    try { lastSaved = composite().json; } catch (e) { lastSaved = ''; }
    if (db) setStatus('on');
    if (info) msg('Restored your last session: ' + info.imgs + ' image' + (info.imgs === 1 ? '' : 's') + ', ' + info.pins + ' pin' + (info.pins === 1 ? '' : 's') + '. Use the arrows at the top to go back.');
    if (window.bootDone) bootDone('sess');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
