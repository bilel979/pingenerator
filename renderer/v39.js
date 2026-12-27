/* v39.js - Pin Generator v39: more WINNER templates (put it in renderer/, load it after templates31.js and before v38.js; in index.html it goes right before v38.js)
   Two new layouts built from the looks of the best pins (huge high-contrast headline, few words, dense photos):
     hotbars  "Marker Bars": every title line on its own solid bar; the number and the keyword group ("Decor Ideas") get their own accent bar.
              Centered bars, or "Left Tags" (bars sliding in from the left edge, text left aligned, dark fade at the bottom).
     plank    "Plank Stack": a dark (or light) plate over the photos with a huge justified headline, every line the same width, number and keyword in the accent colour.
   Offered in the 10 niches (3 to 7 photo counts each) and in the 12 moments. Plus: the winner layouts (cloud label, label boxes, justified stack, bookend bars, sticker collage)
   now exist for every photo count (1, 2, 3, 4, 6, 9, 12) in every niche. All of them are in the category "Winners". */
(function () {
  'use strict';
  const G = globalThis.PG30 || {};
  const NUMT = s => isNumT(String(s));

  /* ---------- Marker Bars ---------- */
  LAYOUTS.hotbars = (c, p, o, t, X) => {
    const pl = t.pal, K = t.hb, band = 112, area = H - band, left = t.al === 'left';
    photos(c, p, t, { x: 0, y: 0, w: W, h: area }); domainBand(c, t, band);
    if (t.fade) { const g = c.createLinearGradient(0, area * .3, 0, area); g.addColorStop(0, hexA(pl.k, 0)); g.addColorStop(1, hexA(pl.k, t.fa == null ? .82 : t.fa)); c.fillStyle = g; c.fillRect(0, area * .3, W, area * .7); }
    const r = measT(c, p, X, t.tw || (left ? 790 : 840), Math.round(area * (t.th || .64)), t.start || 180);
    const top = t.pos === 'top' ? 100 : t.pos === 'bottom' ? area - 80 - r.h : (area - r.h) / 2;
    const tk = p.tokens; let j = -1;
    for (let i = tk.length - 1; i >= 1; i--) if (LIST_NOUN.test(String(tk[i].t).replace(/[^a-z]/gi, ''))) { j = i; break; }
    const kw = new Set(); if (j >= 0) { kw.add(j); if (j - 1 >= 1 && !NUMT(tk[j - 1].t)) kw.add(j - 1); }
    let yy = top; const nL = r.lines.length;
    r.lines.forEach((l, li) => {
      const ws = l.words.map(w => w.i), num = ws.length === 1 && NUMT(tk[ws[0]].t);
      const isKw = !num && (ws.some(i => kw.has(i)) || (j < 0 && li === nL - 1)), col = num ? K.num : isKw ? K.kw : K.rest;
      const pad = left ? 44 : 38, bx = left ? -40 + p.tx : W / 2 - l.w / 2 + p.tx - pad, bw = left ? l.w + 134 : l.w + pad * 2, by = yy + p.ty + 6, bh = l.h - 10;
      c.save(); c.shadowColor = 'rgba(0,0,0,.32)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = col[0]; c.beginPath();
      c.roundRect(bx, by, bw, bh, left ? [0, 26, 26, 0] : 12); c.fill(); c.restore();
      drawRich(c, { lines: [l], font: r.font, sp: r.sp }, p, yy, col[1], left ? 50 : W / 2, left ? 'left' : undefined);
      yy += l.h;
    });
  };

  /* ---------- Plank Stack ---------- */
  LAYOUTS.plank = (c, p, o, t, X) => {
    const pl = t.pal, band = 112, area = H - band, TW = t.tw || 800;
    photos(c, p, t, { x: 0, y: 0, w: W, h: area }); domainBand(c, t, band);
    const tk = p.tokens, n = tk.length, s0 = (n > 1 && G.numTok(tk[0])) ? 1 : 0, rest = []; for (let i = s0; i < n; i++) rest.push(i);
    const L = (s0 ? [[0]] : []).concat(G.breakLines(rest, tk, t.lim || 13));
    let j = -1; for (let i = n - 1; i >= s0 + 1; i--) if (G.isNoun(tk[i].t)) { j = i; break; }
    const kw = new Set(); if (j >= 0) { kw.add(j); if (j - 1 >= s0 + 1) kw.add(j - 1); }
    const tokU = G.build(tk, i => ({ up: true, ls: 1, c: (i < s0 || kw.has(i)) ? t.ac : undefined }), new Set(), 1);
    const b = G.justify(c, p, X, tokU, L, TW, t.cap || 230, t.lh || 1.0, Math.round(area * (t.th || .56))), r = b.r, pp = b.pp;
    const y0 = t.pos === 'bottom' ? area - 90 - r.h : (area - r.h) / 2 + (t.dy || 0);
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.fillStyle = hexA(t.plate || pl.k, t.pa == null ? .68 : t.pa);
    c.beginPath(); c.roundRect(W / 2 - TW / 2 - 56, y0 - 48, TW + 112, r.h + 96, 34); c.fill(); c.restore();
    G.fxScale(pp, r, p, 190);
    putT(c, pp, X, r, y0);
  };

  /* ---------- the designs ---------- */
  /* [niche, id, heavy font, dark, accent, light] */
  const NICHE = [
    ['Home Decor', 'hd', 'Archivo Black', '#1f1a17', '#ffe14d', '#fffaf3'],
    ['DIY & Crafts', 'di', 'Lilita One', '#1a1033', '#ffd23f', '#fff7c9'],
    ['Food & Recipes', 'fo', 'Alfa Slab One', '#2a0d08', '#ffd23f', '#fff4e0'],
    ['Nails', 'na', 'Anton', '#1a0f14', '#ff8fc7', '#ffeaf3'],
    ['Travel', 'tr', 'Bebas Neue', '#0b2545', '#ffb84d', '#fffaf0'],
    ['Lifestyle', 'li', 'Poppins', '#2b1f4d', '#ffe066', '#fbf8ff'],
    ['Beauty', 'be', 'Archivo Black', '#2a0f1c', '#ffc2dc', '#fff7fa'],
    ['Fashion', 'fa', 'Anton', '#111111', '#ffe600', '#ffffff'],
    ['Fitness', 'fi', 'Teko', '#0b0b0b', '#c6ff00', '#f6ffd6'],
    ['Wedding', 'we', 'Cinzel', '#12203f', '#f5e6b8', '#fbf6ec']
  ];
  const mk = (id, name, cat, lay, o) => { const t = TP('w39-' + id, name, cat, lay, Object.assign({ first: 1.6 }, o)); t.winner = true; t.weak = false; t.v39 = true; TPLS.push(t); return t; };
  function emit(cat, id, hv, dk, ac, lt, moment) {
    const base = Object.assign({ font: hv, tc: '#ffffff', fx: 'none', up: true, dc: '#ffffff', pal: PK('#fff', ac, ac, dk, lt) }, moment ? { moment } : {});
    const A = { num: [ac, dk], kw: [ac, dk], rest: [dk, '#ffffff'] }, B = { num: [dk, ac], kw: [ac, dk], rest: ['#ffffff', dk] }, C = { num: ['#ffffff', dk], kw: [dk, ac], rest: [ac, dk] };
    const bars = (code, name, hb, grids, x) => grids.forEach(g => mk(id + '-' + code + '-' + g, name + ' ' + g, cat, 'hotbars', Object.assign({}, base, { grid: g, hb }, x)));
    const plank = (code, name, grids, x) => grids.forEach(g => mk(id + '-' + code + '-' + g, name + ' ' + g, cat, 'plank', Object.assign({ first: 1 }, base, { grid: g, ac }, x)));
    if (!moment) {
      bars('hb1', 'Marker Bars', A, [9, 4, 6, 2, 12, 1, 3]);
      bars('hb2', 'Marker Bars Light', B, [4, 9, 6]);
      bars('hb3', 'Marker Bars Invert', C, [9, 4, 2]);
      bars('hl', 'Left Tags', A, [9, 4, 1, 6], { al: 'left', pos: 'bottom', fade: true, th: .58 });
      plank('pk1', 'Plank Stack', [9, 4, 6, 12, 2, 1], { fxo: { ol: { color: dk, v: 9 }, sh: { color: '#000000', v: 12 } }, fx: 'sticker' });
      plank('pk2', 'Plank Stack Light', [4, 9], { fx: 'sticker', tc: dk, plate: lt, pa: .86, fxo: { ol: { color: '#ffffff', v: 6 }, sh: { color: '#000000', v: 6 } }, ac: dk === '#111111' ? '#c0262d' : dk });
    } else {
      bars('hb1', 'Marker Bars', A, [9, 4]);
      plank('pk1', 'Plank Stack', [9, 4], { fx: 'sticker', fxo: { ol: { color: dk, v: 9 }, sh: { color: '#000000', v: 12 } } });
    }
  }
  NICHE.forEach(([cat, id, hv, dk, ac, lt]) => emit(cat, id, hv, dk, ac, lt));
  if (typeof MOMENTS !== 'undefined') MOMENTS.forEach(([mom, id, hf, hd, ac, st, lt]) => {
    const bright = lum(ac) > 150 ? ac : (lum(st) > 150 ? st : '#ffe14d');
    emit('Moments', 'mo-' + id, 'Anton', lum(hd) < 110 ? hd : shade(hd, -.4), bright, lt, mom);
  });

  /* ---------- the winner layouts for every photo count ---------- */
  const GR = [1, 2, 3, 4, 6, 9, 12], KEYS = ['cloud', 'boxlines', 'stack', 'bookend', 'collage:sticker'];
  const keyOf = t => t.lay === 'collage' ? (t.fx === 'sticker' ? 'collage:sticker' : null) : t.lay;
  const snap = TPLS.slice();
  NICHES.forEach(cat => KEYS.forEach(k => {
    const mine = snap.filter(t => t.cat === cat && !t.moment && !t.classic && !t.v39 && keyOf(t) === k);
    if (!mine.length) return;
    GR.forEach(g => {
      if (mine.some(t => t.grid === g)) return;
      const b = mine.slice().sort((a, z) => Math.abs(a.grid - g) - Math.abs(z.grid - g))[0];
      const t = Object.assign({}, b, { id: b.id + '-w' + g, n: b.n.replace(/ \d+$/, '') + ' ' + g, grid: g, winner: true, weak: false, v39: true });
      if (!TPLS.some(x => x.id === t.id)) TPLS.push(t);
    });
  }));
})();
