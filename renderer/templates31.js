/* templates31.js - Pin Generator v31: five more SIMPLE looks (same spirit as v30), listed under the category "Simple".
     left    lower-third title, left aligned, accent bar, number in the accent colour on a dark fade
     script  small script words over heavy white capitals on a soft dark band, accent rule
     pill    photos + a white rounded card at the bottom with dark heavy capitals; number on a colour tile
     marker  every title line on a slightly slanted highlighter stripe (two alternating colours)
     burst   white capitals with a dark outline; the number sits in a starburst at the top left
   14-15 designs for each of the 10 niches (grids 1 to 12) and 5 for each of the 12 moments. */
(function () {
  'use strict';
  const { breakLines, starts, build, fit30, fxScale, fadeB, soft, numTok, isNoun, cozyPlan } = globalThis.PG30;
  const nlOf = (lines, s) => { lines.forEach(ln => { if (ln[0] > 0) s.add(ln[0]); }); return s; };

  /* ---------- left ---------- */
  LAYOUTS.s31left = (c, p, o, t, X) => {
    const pl = t.pal, K = t.lf || {};
    photos(c, p, t, { x: 0, y: 0, w: W, h: H });
    const tk = p.tokens, n = tk.length, base = (n > 1 && t.first) ? t.first : 1, s0 = (n > 1 && numTok(tk[0])) ? 1 : 0;
    let j = -1; for (let i = n - 1; i >= s0 + 1; i--) if (isNoun(tk[i].t)) { j = i; break; }
    const accFrom = (j > s0 && n - 1 - j <= 2) ? j : n, idx = []; for (let i = s0; i < n; i++) idx.push(i);
    const nl = new Set(); if (s0) nl.add(1);
    nlOf(breakLines(idx, tk, K.lim || 13), nl);
    const pp = Object.assign({}, p, { tokens: build(tk, i => i < s0 ? { s: K.ns || 1.5, c: K.nc, up: true } : { up: true, ls: 1, c: i >= accFrom ? K.ac : undefined }, nl, base) });
    const mx = 96, r = fit30(c, pp, X, W - mx - 70, Math.round(H * (t.th || .42)), t.start || 190, nl.size + 1, t.lh || 1.0), y = H - 190 - r.h + (t.dy || 0);
    const gh = r.h + 420, g = c.createLinearGradient(0, H - gh, 0, H);
    g.addColorStop(0, hexA(pl.k, 0)); g.addColorStop(.55, hexA(pl.k, t.va == null ? .72 : t.va)); g.addColorStop(1, hexA(pl.k, .92));
    c.fillStyle = g; c.fillRect(0, H - gh, W, gh);
    c.fillStyle = pl.a; c.fillRect(mx - 42, y + 8, 14, Math.max(20, r.h - 16));
    fxScale(pp, r, p, 170);
    drawRich(c, r, pp, y, X.tcol, mx, 'left');
  };

  /* ---------- script ---------- */
  LAYOUTS.s31script = (c, p, o, t, X) => {
    const pl = t.pal, z = t.sk || {};
    photos(c, p, t, { x: 0, y: 0, w: W, h: H }); fadeB(c, t);
    const tk = p.tokens, n = tk.length, base = (n > 1 && t.first) ? t.first : 1, G = cozyPlan(tk), all = tk.map((x, i) => i);
    const nl = starts([0, 1, 2, 3].map(g => ({ idx: all.filter(i => G[i] === g), lim: g === 1 ? (z.slim || 16) : g === 2 ? 20 : g === 3 ? (z.tlim || 11) : 99 })), tk);
    const SP = { 0: { f: z.fn, c: z.cn, s: z.ns || .9, up: true }, 1: { f: z.fs, c: z.cs, s: z.ss || 1.25 }, 2: { f: z.fs, c: '#ffffff', s: z.rs || .75 }, 3: { f: z.ft, c: '#ffffff', s: z.ts || 1, up: true, ls: 1 } };
    const pp = Object.assign({}, p, { tokens: build(tk, i => SP[G[i]], nl, base) });
    const r = fit30(c, pp, X, t.tw || 860, Math.round(H * (t.th || .6)), t.start || 200, nl.size + 1, t.lh || 1.02), y = (H - r.h) / 2 + (t.dy || 0) - 20;
    soft(c, y - 130, r.h + 300, pl.k, t.va == null ? .46 : t.va);
    fxScale(pp, r, p, 180);
    putT(c, pp, X, r, y);
    c.fillStyle = pl.a; c.fillRect(W / 2 - 100, y + r.h + 24, 200, 8);
  };

  /* ---------- pill ---------- */
  LAYOUTS.s31pill = (c, p, o, t, X) => {
    const pl = t.pal, K = t.pl || {};
    photos(c, p, t, { x: 0, y: 0, w: W, h: H });
    const tk = p.tokens, hasN = tk.length > 1 && numTok(tk[0]), num = hasN ? tk[0] : null, tk0 = hasN ? tk.slice(1) : tk;
    const nl = nlOf(breakLines(tk0.map((x, i) => i), tk0, K.lim || 17), new Set());
    const pp = Object.assign({}, p, { tokens: build(tk0, () => ({ up: true, ls: .5 }), nl, 1) });
    const cw = W - 100, r = fit30(c, pp, X, cw - 110, Math.round(H * .22), t.start || 150, nl.size + 1, t.lh || 1.02);
    const padv = K.padv || 72, ch = r.h + padv * 2 + 24, cx = 50, cy = H - 150 - ch;
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.fillStyle = pl.p; c.beginPath(); c.roundRect(cx, cy, cw, ch, 38); c.fill(); c.restore();
    c.fillStyle = pl.a; c.beginPath(); c.roundRect(W / 2 - 80, cy + ch - 40, 160, 9, 5); c.fill();
    fxScale(pp, r, p, 150);
    putT(c, pp, X, r, cy + padv - 6);
    if (hasN) {
      p.boxes.forEach(q => { q.i += 1; });
      const sz = 200, tx = cx + 40, ty = cy - 140;
      c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.fillStyle = pl.a; c.beginPath(); c.roundRect(tx, ty, sz, sz, 42); c.fill(); c.restore();
      const fs = fitText(c, num.t, X.f.n, sz * .78, 140, 40) * Math.max(.4, (num.s || 1) / (t.first || 1));
      c.font = X.f.w + ' ' + fs + 'px ' + X.f.s; c.letterSpacing = '0px'; c.fillStyle = num.c || K.nc || '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.fillText(num.t, tx + sz / 2, ty + sz / 2 + fs * .36);
      p.boxes.push({ i: 0, x: tx, y: ty, w: sz, h: sz });
    }
  };

  /* ---------- marker ---------- */
  LAYOUTS.s31marker = (c, p, o, t, X) => {
    const pl = t.pal, K = t.mk || {}, cols = K.cols || [pl.a, '#ffffff'];
    photos(c, p, t, { x: 0, y: 0, w: W, h: H }); fadeB(c, t);
    const tk = p.tokens, n = tk.length, base = (n > 1 && t.first) ? t.first : 1, s0 = (n > 1 && numTok(tk[0])) ? 1 : 0, idx = [];
    for (let i = s0; i < n; i++) idx.push(i);
    const L = (s0 ? [[0]] : []).concat(breakLines(idx, tk, K.lim || 12)), lineOf = new Array(n).fill(0), nl = new Set();
    L.forEach((ln, li) => ln.forEach(i => { lineOf[i] = li; })); nlOf(L, nl);
    const ink = col => lum(col) < 140 ? '#ffffff' : pl.k;
    const pp = Object.assign({}, p, { tokens: build(tk, i => ({ up: true, ls: .5, c: ink(cols[lineOf[i] % cols.length]), s: i < s0 ? (K.ns || 1.15) : 1 }), nl, base) });
    const r = fit30(c, pp, X, t.tw || 840, Math.round(H * (t.th || .6)), t.start || 190, nl.size + 1, t.lh || 1.1), y = (H - r.h) / 2 + (t.dy || 0);
    let yy = y + p.ty;
    r.lines.forEach((l, li) => {
      const col = cols[li % cols.length], x0 = W / 2 - l.w / 2 + p.tx - 32, w = l.w + 64, y0 = yy + l.h * .06, h = l.h * .86;
      c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 14; c.shadowOffsetY = 5; c.fillStyle = col; c.beginPath();
      c.moveTo(x0 + 10, y0); c.lineTo(x0 + w, y0 + 6); c.lineTo(x0 + w - 10, y0 + h); c.lineTo(x0, y0 + h - 6); c.closePath(); c.fill(); c.restore();
      yy += l.h;
    });
    fxScale(pp, r, p, 180);
    putT(c, pp, X, r, y);
  };

  /* ---------- burst ---------- */
  LAYOUTS.s31burst = (c, p, o, t, X) => {
    const pl = t.pal, K = t.bu || {};
    photos(c, p, t, { x: 0, y: 0, w: W, h: H }); fadeB(c, t);
    const tk = p.tokens, hasN = tk.length > 1 && numTok(tk[0]), num = hasN ? tk[0] : null, tk0 = hasN ? tk.slice(1) : tk;
    const nl = nlOf(breakLines(tk0.map((x, i) => i), tk0, K.lim || 12), new Set());
    const pp = Object.assign({}, p, { tokens: build(tk0, () => ({ up: true, ls: 1 }), nl, 1) });
    const r = fit30(c, pp, X, t.tw || 860, Math.round(H * .5), t.start || 200, nl.size + 1, t.lh || 1.0), y = (H - r.h) / 2 + (hasN ? 70 : 0) + (t.dy || 0);
    soft(c, y - 110, r.h + 220, pl.k, .3);
    fxScale(pp, r, p, 190);
    putT(c, pp, X, r, y);
    if (hasN) {
      p.boxes.forEach(q => { q.i += 1; });
      const rr = K.rr || 175, ml = r.lines.reduce((a, l) => Math.max(a, l.w), 0), bx = Math.max(rr + 30, W / 2 - ml / 2 + rr * .3), by = Math.max(rr + 40, y - rr * .45 - 20);
      c.save(); c.translate(bx, by); c.rotate(-.12); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
      burst(c, 0, 0, rr, 16, pl.a, .86); c.shadowColor = 'transparent';
      const fs = fitText(c, num.t, X.f.n, rr * 1.2, 150, 40) * Math.max(.4, (num.s || 1) / (t.first || 1));
      c.font = X.f.w + ' ' + fs + 'px ' + X.f.s; c.letterSpacing = '0px'; c.fillStyle = num.c || (lum(pl.a) < 150 ? '#ffffff' : pl.k); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.fillText(num.t, 0, fs * .36); c.restore();
      p.boxes.push({ i: 0, x: bx - rr, y: by - rr, w: rr * 2, h: rr * 2 });
    }
  };

  /* ---------- the designs ---------- */
  function emit(cat, id, P, grids, moment) {
    const base = o => Object.assign({ first: 1, up: false, simple: true, v31: true, df: 'Montserrat', dc: '#ffffff', dsh: true, pal: PK('#fff', P.acc, P.bdg, P.k, '#ffffff') }, moment ? { moment } : {}, o);
    const add = (look, i, name, lay, o) => (grids[look] || []).forEach(g => TPLS_NEW.push(TP('s31-' + id + '-' + look + '-' + g, name + ' ' + g, cat, lay, base(Object.assign({ grid: g, sample: P.s[i] }, o)))));
    add('lf', 0, 'Left Bar', 's31left', { font: P.cap, tc: '#ffffff', fxo: { sh: { color: '#000000', v: 14 } }, lf: { nc: P.capAcc, ac: P.capAcc }, pal: PK('#fff', P.capAcc, P.bdg, P.k, '#ffffff') });
    add('sc', 1, 'Script Caps', 's31script', { font: P.hv, tc: '#ffffff', fxo: { sh: { color: '#000000', v: 16 } }, sk: { fn: P.hv, fs: P.scf, ft: P.hv, cn: P.capAcc, cs: P.capAcc }, pal: PK('#fff', P.capAcc, P.bdg, P.k, '#ffffff') });
    add('pl', 2, 'Number Pill', 's31pill', { font: P.hv, tc: P.drk, dsh: true, pl: {}, pal: PK('#fff', P.bdg, P.bdg, P.drk, '#ffffff') });
    add('mk', 3, 'Highlighter', 's31marker', { font: P.hv, tc: P.drk, mk: { cols: [P.acc, '#ffffff'] }, pal: PK('#fff', P.acc, P.bdg, P.drk, '#ffffff') });
    add('bu', 4, 'Burst Number', 's31burst', { font: P.hv, tc: '#ffffff', fxo: { ol: { color: P.drk, v: 9 }, sh: { color: '#000000', v: 12 } }, bu: {}, pal: PK('#fff', P.acc, P.bdg, P.k, '#ffffff') });
  }
  const GR = { lf: [9, 6, 1], sc: [9, 12, 3], pl: [6, 4, 2], mk: [9, 12, 4], bu: [9, 6, 2] };
  /* [niche, id, heavy, script, caps, serif, rounded, script colour, dark, cream, accent, badge, [5 sample titles]] */
  [
    ['Home Decor', 'hd', 'Titan One', 'Oleo Script', 'Bebas Neue', 'Playfair Display', 'Titan One', '#b5481f', '#3b2418', '#fff3dc', '#f4b223', '#c2561f', ['25 Cozy Small Apartment Living Room Ideas', '18 Easy Fall Front Porch Decor Ideas', '20 Simple Bathroom Storage Ideas', '15 Cute Entryway Table Decor Ideas', '12 Budget Friendly Bedroom Makeover Ideas']],
    ['DIY & Crafts', 'di', 'Lilita One', 'Pacifico', 'Anton', 'DM Serif Display', 'Lilita One', '#d6336c', '#2d1b4e', '#fff7d6', '#ffd43b', '#7c3aed', ['25 Easy Yarn Craft Ideas For Beginners', '18 Cute Paper Craft Ideas For Kids', '20 Simple Upcycled Jar Crafts', '15 Pretty Dried Flower Craft Ideas', '12 Budget Friendly Gift Wrapping Ideas']],
    ['Food & Recipes', 'fo', 'Titan One', 'Lobster', 'Oswald', 'Playfair Display', 'Bowlby One', '#c92a2a', '#3b1a0e', '#fff4dc', '#ffd43b', '#e03131', ['25 Easy One Pot Dinner Recipes', '18 Healthy Sheet Pan Dinner Ideas', '20 Simple Chicken Breast Recipes', '15 Cozy Soup Recipes For Fall', '12 Budget Friendly Pasta Recipes']],
    ['Nails', 'na', 'Fredoka', 'Dancing Script', 'Bebas Neue', 'Prata', 'Fredoka', '#d6246e', '#3a1030', '#fff0f6', '#ffa8d1', '#e64980', ['25 Cute Short Acrylic Nail Ideas', '18 Pretty Pink French Tip Designs', '20 Simple Almond Nail Ideas', '15 Elegant Winter Nail Designs', '12 Easy Press On Nail Ideas']],
    ['Travel', 'tr', 'Archivo Black', 'Pacifico', 'Bebas Neue', 'Playfair Display', 'Chango', '#e8590c', '#0b2c4a', '#fffaf0', '#ffd166', '#0c8599', ['25 Best Places To Visit In Europe', '18 Dreamy Island Getaways', '20 Easy Weekend Trip Ideas', '15 Cozy Mountain Cabin Escapes', '12 Budget Friendly Road Trip Ideas']],
    ['Lifestyle', 'li', 'Fredoka', 'Oleo Script', 'League Gothic', 'DM Serif Display', 'Fredoka', '#7048e8', '#2b1f4d', '#fbf7ff', '#ffe066', '#0ca678', ['25 Simple Self Care Sunday Ideas', '18 Cozy Reading Nook Ideas', '20 Easy Evening Routine Habits', '15 Pretty Planner Setup Ideas', '12 Budget Friendly Date Night Ideas']],
    ['Beauty', 'be', 'Abril Fatface', 'Great Vibes', 'Oswald', 'Prata', 'Abril Fatface', '#c2255c', '#4a1730', '#fff4f7', '#ffd6e3', '#d6336c', ['25 Easy Everyday Makeup Looks', '18 Pretty Braided Hairstyle Ideas', '20 Simple Skincare Night Routines', '15 Soft Pink Blush Looks', '12 Budget Friendly Drugstore Beauty Finds']],
    ['Fashion', 'fa', 'Anton', 'Yellowtail', 'Anton', 'Bodoni Moda', 'Archivo Black', '#b02a37', '#111111', '#ffffff', '#ffe600', '#111111', ['25 Easy Casual Fall Outfit Ideas', '18 Chic Winter Layering Outfits', '20 Simple Everyday Jeans Outfits', '15 Cute Date Night Outfit Ideas', '12 Budget Friendly Thrift Style Ideas']],
    ['Fitness', 'fi', 'Anton', 'Kaushan Script', 'Teko', 'Cinzel', 'Anton', '#e8590c', '#0b0b0b', '#f6ffd6', '#c6ff00', '#e8590c', ['25 Easy Full Body Dumbbell Workouts', '18 Simple Morning Stretch Routines', '20 Quick Core Workout Ideas', '15 Cute Gym Outfit Ideas', '12 Budget Friendly Home Gym Ideas']],
    ['Wedding', 'we', 'Cinzel', 'Great Vibes', 'Cinzel', 'Cormorant Garamond', 'Playfair Display', '#a8794a', '#3b2f12', '#fffaf0', '#f5e6b8', '#c9a24a', ['25 Elegant Wedding Centerpiece Ideas', '18 Pretty Garden Wedding Ideas', '20 Simple Bridal Hairstyle Ideas', '15 Cozy Fall Wedding Color Palettes', '12 Budget Friendly Reception Ideas']]
  ].forEach(([cat, id, hv, scf, cap, serif, rnd, scr, drk, cream, acc, bdg, s]) =>
    emit(cat, id, { hv, scf, cap, serif, rnd, scr, drk, cream, acc, bdg, k: drk, capAcc: acc, s }, GR));

  const MSCRIPT = { 'Christmas': 'Oleo Script', 'Easter': 'Pacifico', "Father's Day": 'Kaushan Script', 'Halloween': 'Lobster', 'Independence Day': 'Oleo Script', 'Memorial Day': 'Oleo Script', "Mother's Day": 'Great Vibes', "New Year's Eve": 'Great Vibes', "St Patrick's Day": 'Pacifico', 'Summer': 'Pacifico', 'Thanksgiving': 'Oleo Script', "Valentine's Day": 'Great Vibes' };
  MOMENTS.forEach(([mom, id, hf, hd, ac, st, lt, pt, sample]) => emit('Moments', 'mo-' + id,
    { hv: hf, scf: MSCRIPT[mom] || 'Oleo Script', cap: 'Bebas Neue', serif: 'Playfair Display', scr: lum(ac) < 175 ? ac : st, drk: hd, cream: lt, acc: ac, capAcc: lum(ac) > 225 ? st : ac, bdg: lum(st) < 170 ? st : hd, k: hd, s: [sample, sample, sample, sample, sample] },
    { lf: [9], sc: [9], pl: [6], mk: [9], bu: [9] }, mom));
})();
