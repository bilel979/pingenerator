/* Pin Generator v14 - practical niche templates (16 layouts).
   Inspired by pins that perform well: photos fill the pin, the headline is HUGE and readable
   (sticker outline, label boxes, bars, badges). Nothing is drawn except the photos, the title
   and the domain. A template = a LAYOUT + palette + font + text effect + grid. */

function hexRgb(h) { h = String(h); if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hexA(h, a) { const r = hexRgb(h); return 'rgba(' + r[0] + ',' + r[1] + ',' + r[2] + ',' + a + ')'; }
function shade(h, k) {
  const r = hexRgb(h).map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k));
  return '#' + r.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}
function lum(h) { const [r, g, b] = hexRgb(h); return (r * 299 + g * 587 + b * 114) / 1000; }
const inkOn = h => lum(h) < 140 ? '#ffffff' : '#000000';
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* subtle pattern inside a rectangle (caller sets the clip): gives colour blocks a niche flavour */
function pat(c, kind, base, x, y, w, h) {
  if (!kind) return;
  const col = inkOn(base); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (kind === 'dots') { c.fillStyle = hexA(col, .16); for (let yy = y + 18, r = 0; yy < y + h + 20; yy += 44, r++) for (let xx = x + (r % 2 ? 40 : 18); xx < x + w + 20; xx += 44) { c.beginPath(); c.arc(xx, yy, 7, 0, 7); c.fill(); } }
  else if (kind === 'stripes') { c.strokeStyle = hexA(col, .12); c.lineWidth = 16; for (let xx = x - h; xx < x + w + h; xx += 44) { c.beginPath(); c.moveTo(xx, y + h); c.lineTo(xx + h, y); c.stroke(); } }
  else if (kind === 'gingham') { c.fillStyle = hexA(col, .15); const s2 = 34; for (let i = 0; i * 2 * s2 < h + 2 * s2; i++) c.fillRect(x, y + i * 2 * s2, w, s2); for (let i = 0; i * 2 * s2 < w + 2 * s2; i++) c.fillRect(x + i * 2 * s2, y, s2, h); }
  else if (kind === 'grid') { c.strokeStyle = hexA(col, .14); c.lineWidth = 2; for (let xx = x; xx < x + w; xx += 40) { c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + h); c.stroke(); } for (let yy = y; yy < y + h; yy += 40) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); } }
  else if (kind === 'zig') { c.strokeStyle = hexA(col, .2); c.lineWidth = 6; for (let yy = y + 20; yy < y + h; yy += 46) { c.beginPath(); for (let xx = x; xx <= x + w; xx += 28) c.lineTo(xx, yy + ((xx - x) / 28 % 2 ? 10 : -10)); c.stroke(); } }
  if (typeof MOTIFS !== 'undefined' && MOTIFS[kind]) patMotif(c, kind, col, x, y, w, h);
  c.restore();
}
function clipDraw(c, pathFn, fn) { c.save(); c.beginPath(); pathFn(); c.clip(); fn(); c.restore(); }
function shadowed(c, pathFn, col, blur, dy, alpha) {
  c.save(); c.shadowColor = 'rgba(0,0,0,' + (alpha == null ? .28 : alpha) + ')'; c.shadowBlur = blur; c.shadowOffsetY = dy;
  c.fillStyle = col; c.beginPath(); pathFn(); c.fill(); c.restore();
}
/* photo cells: 1,2 stacked / 3 = one wide + two / 4,6 two columns / 9,12 three columns */
function gcells(a, n, g) {
  if (n === 3) {
    const h1 = (a.h - g) * .5, h2 = a.h - g - h1, w2 = (a.w - g) / 2;
    return [{ x: a.x, y: a.y, w: a.w, h: h1 }, { x: a.x, y: a.y + h1 + g, w: w2, h: h2 }, { x: a.x + w2 + g, y: a.y + h1 + g, w: w2, h: h2 }];
  }
  const cols = (n === 1 || n === 2) ? 1 : (n === 9 || n === 12) ? 3 : 2, rows = Math.ceil(n / cols), ch = (a.h - g * (rows - 1)) / rows, out = [];
  for (let r = 0; r < rows; r++) {                       // every row gets floor(n / rows) photos (+1 for the first rows): no empty cell, the last row stretches
    const cnt = Math.floor(n / rows) + (r < n % rows ? 1 : 0), cw = (a.w - g * (cnt - 1)) / cnt;
    for (let j = 0; j < cnt; j++) out.push({ x: a.x + j * (cw + g), y: a.y + r * (ch + g), w: cw, h: ch });
  }
  return out;
}
/* the photo collage of a template: thin white gaps by default, or rounded tiles on a coloured background (t.rc / t.m) */
function photos(c, p, t, a) {
  const pl = t.pal, g = t.gap == null ? 8 : t.gap, m = t.m || 0;
  c.fillStyle = (m || t.rc) ? pl.bg : (t.gc || '#ffffff'); c.fillRect(a.x, a.y, a.w, a.h);
  const b = { x: a.x + m, y: a.y + m, w: a.w - 2 * m, h: a.h - 2 * m };
  gcells(b, p.list.length, g).forEach((r, k) => clipDraw(c, () => c.roundRect(r.x, r.y, r.w, r.h, t.rc || 0), () => cover(c, p.list[k], r.x, r.y, r.w, r.h)));
}
function fitText(c, text, name, maxW, size, min) {
  const f = FONTS[fontIdx(name)];
  while (size > (min || 14)) { c.font = f.w + ' ' + size + 'px ' + f.s; if (c.measureText(text).width <= maxW) break; size -= 2; }
  return size;
}
function burst(c, cx, cy, r, spikes, col, inner) {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < spikes * 2; i++) { const a = i * Math.PI / spikes, rr = i % 2 ? r * (inner || .88) : r; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  c.closePath(); c.fill();
}
function sparkle(c, x, y, r, col) {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r * .26 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fill();
}
function bolt(c, x, y, s, col) {
  c.fillStyle = col; c.beginPath();
  c.moveTo(x + s * .15, y - s); c.lineTo(x - s * .55, y + s * .12); c.lineTo(x - s * .05, y + s * .12); c.lineTo(x - s * .2, y + s);
  c.lineTo(x + s * .6, y - s * .2); c.lineTo(x + s * .08, y - s * .2); c.closePath(); c.fill();
}
/* title helpers: measure first (so bars, boxes and blocks can hug the text), then draw */
const measT = (c, p, X, w, maxH, start) => lay(c, p, X.f.s, w, maxH, start || 150, X.up);
const putT = (c, p, X, r, topY, cx) => drawRich(c, r, p, topY, X.tcol, cx == null ? W / 2 : cx);
const maxLine = r => r.lines.reduce((a, l) => Math.max(a, l.w), 0);
const isNum = s => /^\+?\d+\+?$/.test(s);
/* a leading number becomes a round badge; the rest of the title stays editable text */
function splitNum(p) {
  if (p.tokens.length > 1 && isNum(p.tokens[0].t)) return { num: p.tokens[0], pp: Object.assign({}, p, { tokens: p.tokens.slice(1) }) };
  return null;
}
function putSplit(c, p, X, sn, r, topY, cx) {
  if (!sn) { putT(c, p, X, r, topY, cx); return; }
  p.boxes.length = 0; drawRich(c, r, sn.pp, topY, X.tcol, cx == null ? W / 2 : cx); sn.pp.boxes.forEach(b => b.i += 1);
}
/* optional soft plate behind the title (t.plate = colour, t.pa = opacity) */
function plate(c, t, r, y) {
  if (!t.plate) return;
  const w = Math.min(W - 40, maxLine(r) + 110);
  c.fillStyle = hexA(t.plate, t.pa == null ? .5 : t.pa); c.beginPath(); c.roundRect(W / 2 - w / 2, y - 36, w, r.h + 72, 34); c.fill();
}
function domainBand(c, t, h) {
  const pl = t.pal; c.fillStyle = pl.k; c.fillRect(0, H - h, W, h);
}

const LAYOUTS = {};

/* the classic high-performer: full-bleed collage + huge headline in the middle / top / bottom */
LAYOUTS.collage = (c, p, o, t, X) => {
  const band = t.band === false ? 0 : 112, area = H - band;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area });
  if (band) domainBand(c, t, band);
  if (t.veil) { c.fillStyle = hexA(t.veil, .25); c.fillRect(0, 0, W, area); }
  const r = measT(c, p, X, t.tw || 920, Math.round(area * (t.th || .72)), t.start || 200);
  const y = t.pos === 'top' ? 110 : t.pos === 'bottom' ? area - 90 - r.h : (area - r.h) / 2;
  plate(c, t, r, y); putT(c, p, X, r, y);
};

/* every title line on its own solid label box */
LAYOUTS.boxlines = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area });
  if (band) domainBand(c, t, band);
  const r = measT(c, p, X, 800, Math.round(area * .62), 170);
  const top = t.pos === 'top' ? 120 : t.pos === 'bottom' ? area - 90 - r.h : (area - r.h) / 2;
  let y = top + p.ty;
  r.lines.forEach(l => {
    const bw = l.w + 70, bx = W / 2 - l.w / 2 + p.tx - 35;
    c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 14; c.shadowOffsetY = 5; c.fillStyle = pl.p; c.beginPath(); c.roundRect(bx, y + 6, bw, l.h - 10, t.br == null ? 10 : t.br); c.fill(); c.restore();
    y += l.h;
  });
  putT(c, p, X, r, top);
};

/* photo + dark fade + big headline; a leading number becomes a badge */
LAYOUTS.numbadge = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, sn = splitNum(p), pp = sn ? sn.pp : p, top = t.pos === 'top';
  photos(c, p, t, { x: 0, y: 0, w: W, h: area });
  if (band) domainBand(c, t, band);
  const g = top ? c.createLinearGradient(0, 0, 0, area * .62) : c.createLinearGradient(0, area * .38, 0, area);
  g.addColorStop(top ? 0 : 0, hexA(pl.k, top ? (t.fade == null ? .8 : t.fade) : 0)); g.addColorStop(1, hexA(pl.k, top ? 0 : (t.fade == null ? .82 : t.fade)));
  c.fillStyle = g; top ? c.fillRect(0, 0, W, area * .62) : c.fillRect(0, area * .38, W, area * .62);
  const r = measT(c, pp, X, 900, Math.round(area * .4), 190), ty = top ? (sn ? 270 : 130) : area - 70 - r.h;
  putSplit(c, p, X, sn, r, ty);
  if (sn) {
    const bx = top ? W / 2 : 160, by = top ? 160 : 175, rr = 128; c.save(); c.translate(bx, by); c.rotate(top ? 0 : -.1);
    c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fillStyle = pl.a;
    if (t.badge === 'burst') { burst(c, 0, 0, rr * 1.12, 18, pl.a, .88); }
    else if (t.badge === 'square') { c.beginPath(); c.roundRect(-rr * .95, -rr * .95, rr * 1.9, rr * 1.9, 30); c.fill(); }
    else { c.beginPath(); c.arc(0, 0, rr, 0, 7); c.fill(); }
    c.shadowColor = 'transparent'; c.strokeStyle = '#fff'; c.lineWidth = 7;
    if (t.badge === 'square') { c.beginPath(); c.roundRect(-rr * .95 + 12, -rr * .95 + 12, rr * 1.9 - 24, rr * 1.9 - 24, 20); c.stroke(); }
    else if (t.badge !== 'burst') { c.beginPath(); c.arc(0, 0, rr - 12, 0, 7); c.stroke(); }
    const num = sn.num.t, fs = fitText(c, num, X.f.n, rr * 1.45, 130, 40) * Math.max(.4, (sn.num.s || 1) / (t.first || 1)); c.font = X.f.w + ' ' + fs + 'px ' + X.f.s;
    c.fillStyle = sn.num.c || t.bt || '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(num, 0, fs * .36); c.restore();
    p.boxes.push({ i: 0, x: bx - rr, y: by - rr, w: rr * 2, h: rr * 2 });
  }
};

/* colour block with a decorative edge (scallop / zigzag / wave / slant) at the top or bottom, collage in the rest */
function blockPath(c, kind, bh) {
  c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, bh);
  if (kind === 'none' || kind === 'flat') c.lineTo(0, bh);
  else if (kind === 'scallop') { const n = 10, r = W / n / 2; for (let i = n - 1; i >= 0; i--) c.arc((i + .5) * W / n, bh, r, 0, Math.PI, false); }
  else if (kind === 'zigzag') { const n = 14, s = W / n; for (let i = n; i > 0; i--) { c.lineTo((i - .5) * s, bh + s * .5); c.lineTo((i - 1) * s, bh); } }
  else if (kind === 'wave') { for (let x = W; x >= 0; x -= 8) c.lineTo(x, bh + Math.sin(x / W * Math.PI * 4) * 24); }
  else if (kind === 'slant') c.lineTo(0, bh + 100);
  else if (kind === 'hill') c.quadraticCurveTo(W / 2, bh + 130, 0, bh);
  else if (kind === 'petal') { const n = 6; for (let i = n; i > 0; i--) c.quadraticCurveTo((i - .5) * W / n, bh + 90, (i - 1) * W / n, bh); }
  else if (kind === 'torn') { const r = rng(7); let x = W; while (x > 0) { x -= 12 + r() * 18; c.lineTo(Math.max(0, x), bh + r() * 30 - 6); } }
  else if (kind === 'dots') { const n = 12, r = W / n / 2; for (let i = n - 1; i >= 0; i--) { c.lineTo((i + 1) * W / n, bh); c.lineTo((i + 1) * W / n, bh + 8); c.arc((i + .5) * W / n, bh + 8, r * .55, 0, Math.PI, false); c.lineTo(i * W / n, bh); } }
  c.closePath();
}
LAYOUTS.block = (c, p, o, t, X) => {
  const pl = t.pal, bottom = t.at === 'bottom', band = bottom ? 0 : 112;
  const r = measT(c, p, X, 880, Math.round(H * (t.bh || .46)) - (bottom ? 250 : 190), t.start || 200);
  const bh = Math.max(Math.round(H * .22), r.h + (bottom ? 250 : 190)), edge = t.edge || 'scallop', ex = edge === 'slant' ? 100 : edge === 'zigzag' ? 40 : 32;
  const pa = bottom ? { x: 0, y: 0, w: W, h: H - bh + 4 } : { x: 0, y: bh, w: W, h: H - band - bh };
  photos(c, p, t, pa);
  if (band) domainBand(c, t, band);
  const draw = (col, dy) => { c.save(); if (bottom) { c.translate(0, H); c.scale(1, -1); } c.translate(0, dy); c.fillStyle = col; c.beginPath(); blockPath(c, edge, bh); c.fill(); c.restore(); };
  if (t.accent !== false) draw(pl.b, bottom ? -14 : 14);
  draw(pl.a, 0);
  if (t.pat) { c.save(); if (bottom) { c.translate(0, H); c.scale(1, -1); } c.beginPath(); blockPath(c, edge, bh); c.clip(); pat(c, t.pat, pl.a, 0, 0, W, bh + 140); c.restore(); }
  const ty = bottom ? H - bh + 90 : 80;
  putT(c, p, X, r, ty);
};

/* rounded card in the middle of the photos */
LAYOUTS.card = (c, p, o, t, X) => {
  const pl = t.pal, band = 112, area = H - band;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); domainBand(c, t, band);
  const r = measT(c, p, X, 760, Math.round(area * .55), 180), ch = r.h + 130, cw = 880, cx = (W - cw) / 2;
  const cy = t.pos === 'top' ? 100 : t.pos === 'bottom' ? area - 70 - ch : (area - ch) / 2;
  shadowed(c, () => c.roundRect(cx, cy, cw, ch, t.round || 44), pl.p, 44, 20, .38);
  if (t.tail) { c.fillStyle = pl.p; c.beginPath(); c.moveTo(cx + 120, cy + ch - 4); c.lineTo(cx + 70, cy + ch + 90); c.lineTo(cx + 230, cy + ch - 4); c.closePath(); c.fill(); }
  if (t.pat) { c.save(); c.beginPath(); c.roundRect(cx, cy, cw, ch, t.round || 44); c.clip(); pat(c, t.pat, pl.p, cx, cy, cw, ch); c.restore(); }
  c.save(); if (t.dash) c.setLineDash([22, 14]); c.strokeStyle = hexA(pl.a, .8); c.lineWidth = 6; c.beginPath(); c.roundRect(cx + 18, cy + 18, cw - 36, ch - 36, 30); c.stroke(); c.restore();
  putT(c, p, X, r, cy + 65);
};

/* full-width colour bar with stitched edges and ribbon tails */
LAYOUTS.ribbon = (c, p, o, t, X) => {
  const pl = t.pal, band = 112, area = H - band;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); domainBand(c, t, band);
  const r = measT(c, p, X, 740, Math.round(area * .45), 200), bh = r.h + 120, cy = t.pos === 'top' ? 130 + bh / 2 : t.pos === 'bottom' ? area - 70 - bh / 2 : area / 2, tail = 80; let rw = 800, x0 = (W - rw) / 2;
  const dark = shade(pl.a, -.35); c.fillStyle = dark;
  const flat = t.tails === false; if (flat) { rw = W; x0 = 0; }
  if (!flat) [[x0, -1], [x0 + rw, 1]].forEach(([ex, s]) => { c.beginPath(); c.moveTo(ex, cy - bh / 2 + 26); c.lineTo(ex + s * tail, cy - bh / 2 + 26); c.lineTo(ex + s * (tail - 34), cy + 14); c.lineTo(ex + s * tail, cy + bh / 2 + 26); c.lineTo(ex, cy + bh / 2 + 26); c.closePath(); c.fill(); });
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = pl.a; c.fillRect(x0, cy - bh / 2, rw, bh); c.restore();
  if (t.pat) { c.save(); c.beginPath(); c.rect(x0, cy - bh / 2, rw, bh); c.clip(); pat(c, t.pat, pl.a, x0, cy - bh / 2, rw, bh); c.restore(); }
  if (flat) { c.fillStyle = pl.b; c.fillRect(0, cy - bh / 2 - 14, W, 8); c.fillRect(0, cy + bh / 2 + 6, W, 8); }
  c.save(); c.strokeStyle = hexA(pl.p, .75); c.lineWidth = 3; c.setLineDash([14, 10]);
  c.beginPath(); c.moveTo(x0 + 18, cy - bh / 2 + 16); c.lineTo(x0 + rw - 18, cy - bh / 2 + 16); c.moveTo(x0 + 18, cy + bh / 2 - 16); c.lineTo(x0 + rw - 18, cy + bh / 2 - 16); c.stroke(); c.restore();
  putT(c, p, X, r, cy - r.h / 2);
};

/* diagonal colour block over the photos */
LAYOUTS.diag = (c, p, o, t, X) => {
  const pl = t.pal, y1 = H * (t.d1 || .6), y2 = H * (t.d2 || .46);
  photos(c, p, t, { x: 0, y: 0, w: W, h: H });
  c.fillStyle = pl.b; c.beginPath(); c.moveTo(0, y1 - 34); c.lineTo(W, y2 - 34); c.lineTo(W, y2); c.lineTo(0, y1); c.closePath(); c.fill();
  c.fillStyle = pl.a; c.beginPath(); c.moveTo(0, y1); c.lineTo(W, y2); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  if (t.stripes || t.pat) {
    c.save(); c.beginPath(); c.moveTo(0, y1); c.lineTo(W, y2); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.clip();
    c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 14;
    for (let x = -H; x < W + H; x += 60) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + H * .7, 0); c.stroke(); } c.restore();
  }
  const yc = (y1 + y2) / 2, by = yc + 50, r = measT(c, p, X, 900, H - 140 - by, 230);
  putT(c, p, X, r, by + (H - 150 - by - r.h) / 2);
};

/* ---------- v14 layouts ---------- */
function tapeStrip(c, x, y, w, h, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha = .9; c.fillStyle = col; c.beginPath(); c.moveTo(-w / 2, -h / 2);
  for (let i = 0; i <= 4; i++) c.lineTo(-w / 2 + (i % 2 ? 8 : 0), -h / 2 + i * h / 4);
  c.lineTo(w / 2, h / 2); for (let i = 4; i >= 0; i--) c.lineTo(w / 2 - (i % 2 ? 0 : 8), -h / 2 + i * h / 4);
  c.closePath(); c.fill(); c.globalAlpha = .22; c.strokeStyle = '#fff'; c.lineWidth = 3;
  for (let i = -w / 2 + 18; i < w / 2; i += 24) { c.beginPath(); c.moveTo(i, -h / 2); c.lineTo(i + 12, h / 2); c.stroke(); }
  c.restore();
}
function tapeBar(c, x, y, w, h, col) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.22)'; c.shadowBlur = 12; c.shadowOffsetY = 5; c.fillStyle = col; c.beginPath(); c.moveTo(x, y);
  c.lineTo(x + w, y); for (let i = 1; i <= 4; i++) c.lineTo(x + w - (i % 2 ? 11 : 0), y + i * h / 4);
  c.lineTo(x, y + h); for (let i = 3; i >= 1; i--) c.lineTo(x + (i % 2 ? 11 : 0), y + i * h / 4); c.closePath(); c.fill(); c.restore();
}
const archPath = (c, x, y, w, h) => { const r = w / 2; c.moveTo(x, y + h); c.lineTo(x, y + r); c.arc(x + r, y + r, r, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); };

/* inset colour frame, title box overlapping its edge */
LAYOUTS.frame = (c, p, o, t, X) => {
  const pl = t.pal, m = t.fm || 44, foot = 130;
  c.fillStyle = pl.a; c.fillRect(0, 0, W, H); pat(c, t.pat, pl.a, 0, 0, W, H);
  const a = { x: m, y: m, w: W - 2 * m, h: H - m - foot };
  c.save(); c.beginPath(); c.roundRect(a.x, a.y, a.w, a.h, 26); c.clip(); photos(c, p, Object.assign({}, t, { m: 0, rc: 0 }), a); c.restore();
  c.strokeStyle = hexA(pl.p, .92); c.lineWidth = 6; c.beginPath(); c.roundRect(a.x, a.y, a.w, a.h, 26); c.stroke();
  const r = measT(c, p, X, 780, Math.round(H * .27), 180), bw = Math.min(W - 80, maxLine(r) + 130), bh = r.h + 100;
  const by = t.pos === 'top' ? a.y + 50 : t.pos === 'center' ? a.y + (a.h - bh) / 2 : Math.min(a.y + a.h - bh * .72, H - 160 - bh);
  c.save(); c.shadowColor = 'rgba(0,0,0,.38)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = pl.a; c.beginPath(); c.roundRect(W / 2 - bw / 2, by, bw, bh, 34); c.fill(); c.restore();
  c.strokeStyle = pl.p; c.lineWidth = 6; c.beginPath(); c.roundRect(W / 2 - bw / 2 + 14, by + 14, bw - 28, bh - 28, 24); c.stroke();
  putT(c, p, X, r, by + 50);
};

/* scrapbook: white-bordered tilted photos with tape; title on the paper below or on a note over the photos */
LAYOUTS.scrap = (c, p, o, t, X) => {
  const pl = t.pal, n = p.list.length, rnd = rng(9), over = t.pos === 'center', foot = 130;
  c.fillStyle = pl.bg; c.fillRect(0, 0, W, H); pat(c, t.pat, pl.bg, 0, 0, W, H);
  const a = { x: 60, y: 70, w: W - 120, h: over ? H - foot - 110 : Math.round(H * .58) };
  const r = over ? measT(c, p, X, 820, Math.round(H * .3), 170) : measT(c, p, X, 840, H - foot - (a.y + a.h + 40) - 20, 170);
  gcells(a, n, 34).forEach((q, k) => {
    const rot = (rnd() - .5) * .07; c.save(); c.translate(q.x + q.w / 2, q.y + q.h / 2); c.rotate(rot);
    shadowed(c, () => c.rect(-q.w / 2, -q.h / 2, q.w, q.h), '#fffdf8', 30, 14, .32);
    clipDraw(c, () => c.rect(-q.w / 2 + 16, -q.h / 2 + 16, q.w - 32, q.h - 32), () => cover(c, p.list[k], -q.w / 2 + 16, -q.h / 2 + 16, q.w - 32, q.h - 32));
    if (k % 2 === 0 || n === 1) tapeStrip(c, 0, -q.h / 2 + 4, 170, 46, (rnd() - .5) * .3, pl.b);
    c.restore();
  });
  if (over) {
    const w = Math.min(W - 100, maxLine(r) + 130), h = r.h + 100, y = (H - foot - h) / 2;
    shadowed(c, () => c.rect(W / 2 - w / 2, y, w, h), pl.p, 34, 16, .38);
    tapeStrip(c, W / 2 - w / 2 + 30, y + 6, 150, 44, -.5, pl.b); tapeStrip(c, W / 2 + w / 2 - 30, y + 6, 150, 44, .5, pl.b);
    putT(c, p, X, r, y + 50);
  } else { const y0 = a.y + a.h + 40; putT(c, p, X, r, y0 + (H - foot - y0 - r.h) / 2); }
};

/* every title line on a washi-tape strip */
LAYOUTS.tapelines = (c, p, o, t, X) => {
  const pl = t.pal, band = 112, area = H - band;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); domainBand(c, t, band);
  const r = measT(c, p, X, 800, Math.round(area * .62), 170), top = t.pos === 'top' ? 120 : t.pos === 'bottom' ? area - 90 - r.h : (area - r.h) / 2;
  let y = top + p.ty;
  r.lines.forEach(l => { tapeBar(c, W / 2 - l.w / 2 + p.tx - 40, y + 6, l.w + 80, l.h - 10, pl.p); y += l.h; });
  putT(c, p, X, r, top);
};

/* big arch window (photo-first) on a colour background */
LAYOUTS.arch = (c, p, o, t, X) => {
  const pl = t.pal, aw = W - 150, ax = 75, ay = 90, ah = Math.round(H * (t.ah || .6));
  c.fillStyle = pl.bg; c.fillRect(0, 0, W, H); pat(c, t.pat, pl.bg, 0, 0, W, H);
  c.strokeStyle = pl.a; c.lineWidth = 8; c.beginPath(); archPath(c, ax - 24, ay - 24, aw + 48, ah + 24); c.stroke();
  shadowed(c, () => archPath(c, ax, ay, aw, ah), '#fff', 40, 18, .3);
  clipDraw(c, () => archPath(c, ax, ay, aw, ah), () => photos(c, p, Object.assign({}, t, { m: 0, rc: 0 }), { x: ax, y: ay, w: aw, h: ah }));
  const y0 = ay + ah + 40, r = measT(c, p, X, 860, H - 140 - y0, 190);
  putT(c, p, X, r, y0 + (H - 140 - y0 - r.h) / 2);
};

/* dark veil + thin inset frame + accent bars: clean editorial look */
LAYOUTS.spot = (c, p, o, t, X) => {
  const pl = t.pal, va = t.va == null ? .32 : t.va;
  photos(c, p, t, { x: 0, y: 0, w: W, h: H });
  c.fillStyle = hexA(pl.k, va * .5); c.fillRect(0, 0, W, H);                       // light veil over the whole photo
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.strokeRect(44, 44, W - 88, H - 200);
  const r = measT(c, p, X, 800, Math.round(H * .55), 190), y = (H - 130 - r.h) / 2;
  const g = c.createLinearGradient(0, y - 150, 0, y + r.h + 150);                  // a little more shade only behind the text
  g.addColorStop(0, hexA(pl.k, 0)); g.addColorStop(.3, hexA(pl.k, va * .8)); g.addColorStop(.7, hexA(pl.k, va * .8)); g.addColorStop(1, hexA(pl.k, 0));
  c.fillStyle = g; c.fillRect(0, y - 150, W, r.h + 300);
  c.fillStyle = pl.a; c.fillRect(W / 2 - 110, y - 54, 220, 10); c.fillRect(W / 2 - 110, y + r.h + 40, 220, 10);
  let pp = p; const f0 = p.fx;
  if (f0 && !f0.sh.on && !f0.ol.on && !f0.gl.on && !f0.ex.on) { const f1 = cloneFx(f0); f1.sh = Object.assign({}, f1.sh, { on: true, color: '#000000', v: 12 }); pp = Object.assign({}, p, { fx: f1 }); }
  putT(c, pp, X, r, y);
};

/* colour block anchored to a corner with a big rounded edge */
LAYOUTS.corner = (c, p, o, t, X) => {
  const pl = t.pal, band = 112, area = H - band, left = t.side !== 'right';
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); domainBand(c, t, band);
  const r = measT(c, p, X, 700, Math.round(area * .52), 190), bw = Math.min(W * .92, maxLine(r) + 150), bh = r.h + 140, x = left ? 0 : W - bw, y = area - bh;
  const rad = left ? [0, 130, 0, 0] : [130, 0, 0, 0];
  c.fillStyle = pl.b; c.beginPath(); c.roundRect(x, y - 14, bw, bh + 14, rad); c.fill();
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 30; c.fillStyle = pl.a; c.beginPath(); c.roundRect(x, y, bw, bh, rad); c.fill(); c.restore();
  if (t.pat) { c.save(); c.beginPath(); c.roundRect(x, y, bw, bh, rad); c.clip(); pat(c, t.pat, pl.a, x, y, bw, bh); c.restore(); }
  putT(c, p, X, r, y + 70, x + bw / 2 - (left ? 20 : -20));
};

/* round / oval plate in the middle of the collage */
LAYOUTS.oval = (c, p, o, t, X) => {
  const pl = t.pal, band = 112, area = H - band;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); domainBand(c, t, band);
  const r = measT(c, p, X, 640, Math.round(area * .46), 190), rx = Math.min(W * .47, maxLine(r) / 2 * 1.42 + 60), ry = r.h / 2 * 1.42 + 60, cy = area / 2 + (t.dy || 0);
  c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 36; c.shadowOffsetY = 14; c.fillStyle = pl.a; c.beginPath(); c.ellipse(W / 2, cy, rx, ry, 0, 0, 7); c.fill(); c.restore();
  if (t.pat) { c.save(); c.beginPath(); c.ellipse(W / 2, cy, rx, ry, 0, 0, 7); c.clip(); pat(c, t.pat, pl.a, W / 2 - rx, cy - ry, rx * 2, ry * 2); c.restore(); }
  c.strokeStyle = hexA(pl.p, .95); c.lineWidth = 8; c.beginPath(); c.ellipse(W / 2, cy, rx - 22, ry - 22, 0, 0, 7); c.stroke();
  putT(c, p, X, r, cy - r.h / 2);
};

/* ---------- the templates ---------- */
function TP(id, n, cat, lay, o) {
  return Object.assign({ id, n, cat, lay, grid: 1, first: 1.6, fx: 'none', up: true, font: 'Anton', df: 'Montserrat', tc: '#111111', dc: '#ffffff' }, o);
}
const PK = (bg, a, b, k, p) => ({ bg, a, b, k, p });
const BLK = { ol: { color: '#111111', v: 12 } };
const OUT = c => ({ ol: { color: c, v: 12 } });
const TPLS_NEW = [
 /* ===== Home Decor ===== */
 TP('hd-sticker', 'Sticker Collage', 'Home Decor', 'collage', { grid: 4, fx: 'sticker', first: 1.7, pal: PK('#fff', '#8b5e3c', '#e9d8a6', '#1f1a17', '#fffaf3') }),
 TP('hd-trio', 'Trio Heavy', 'Home Decor', 'collage', { grid: 3, font: 'Archivo Black', tc: '#ffffff', fx: 'sticker', fxo: BLK, first: 1.6, pal: PK('#fff', '#8b5e3c', '#e9d8a6', '#2b2622', '#fffaf3') }),
 TP('hd-boxes', 'Label Boxes', 'Home Decor', 'boxlines', { grid: 4, font: 'Archivo Black', tc: '#1f1a17', first: 1.3, pal: PK('#fff', '#8b5e3c', '#e9d8a6', '#1f1a17', '#ffffff') }),
 TP('hd-scallop', 'Scallop Header', 'Home Decor', 'block', { pat: 'grid', grid: 4, font: 'Playfair Display', tc: '#3b2a20', up: false, first: 1.5, edge: 'scallop', pal: PK('#fff', '#efe0c8', '#c9a27a', '#3b2a20', '#fff') }),
 TP('hd-wave', 'Sage Wave Footer', 'Home Decor', 'block', { pat: 'grid', grid: 2, font: 'Alfa Slab One', tc: '#ffffff', first: 1.4, at: 'bottom', edge: 'wave', pal: PK('#fff', '#6b705c', '#e9d8a6', '#2b2f2a', '#fff') }),
 TP('hd-ribbon', 'Farmhouse Ribbon', 'Home Decor', 'ribbon', { grid: 6, font: 'Oswald', tc: '#ffffff', first: 1.5, pal: PK('#fff', '#6b705c', '#e9d8a6', '#2b2f2a', '#fffdf7') }),
 TP('hd-card', 'Cozy Card', 'Home Decor', 'card', { grid: 4, font: 'DM Serif Display', tc: '#3b2a20', up: false, first: 1.5, pal: PK('#fff', '#8b5e3c', '#f1d9b5', '#3b2a20', '#fffaf4') }),
 /* ===== DIY & Crafts ===== */
 TP('di-marker', 'Marker Collage', 'DIY & Crafts', 'collage', { grid: 4, font: 'Permanent Marker', up: false, fx: 'sticker', first: 1.5, pal: PK('#fff', '#e63946', '#ffd166', '#111111', '#fff') }),
 TP('di-comic', 'Comic Pop', 'DIY & Crafts', 'collage', { grid: 4, font: 'Bangers', tc: '#ffffff', fx: 'comic', first: 1.6, pal: PK('#fff', '#ff6b6b', '#ffd166', '#1a1a1a', '#fff') }),
 TP('di-zig', 'Yellow Zigzag', 'DIY & Crafts', 'block', { pat: 'dots', grid: 4, font: 'Lilita One', tc: '#1a1a1a', first: 1.5, edge: 'zigzag', pal: PK('#fff', '#ffd23f', '#ff6b6b', '#1a1a1a', '#fff') }),
 TP('di-boxes', 'Craft Boxes', 'DIY & Crafts', 'boxlines', { grid: 6, font: 'Poppins', tc: '#111111', first: 1.4, pal: PK('#fff', '#0f766e', '#ffd166', '#111827', '#fff7c9') }),
 TP('di-hl', 'Highlighter', 'DIY & Crafts', 'collage', { grid: 4, font: 'Poppins', fx: 'hl', fxo: { hl: { color: '#ffe14d' } }, first: 1.5, pal: PK('#fff', '#ffe14d', '#ff6b6b', '#111827', '#fff') }),
 TP('di-ribbon', 'Step Ribbon', 'DIY & Crafts', 'ribbon', { grid: 6, font: 'Poppins', tc: '#ffffff', first: 1.8, pal: PK('#fff', '#0f766e', '#ffd166', '#111827', '#fff') }),
 /* ===== Food & Recipes ===== */
 TP('fo-sticker', 'Recipe Sticker', 'Food & Recipes', 'collage', { grid: 4, font: 'Alfa Slab One', tc: '#7a1f12', fx: 'sticker', first: 1.6, pal: PK('#fff', '#d1432c', '#f6c453', '#7a1f12', '#fffaf0') }),
 TP('fo-scallop', 'Tomato Footer', 'Food & Recipes', 'block', { pat: 'gingham', grid: 1, font: 'Oswald', tc: '#ffffff', at: 'bottom', edge: 'scallop', first: 1.5, pal: PK('#fff', '#d1432c', '#f6c453', '#7a1f12', '#fff') }),
 TP('fo-fade', 'Hot Badge', 'Food & Recipes', 'numbadge', { grid: 1, font: 'Archivo Black', tc: '#ffffff', fx: 'sticker', fxo: OUT('#d1432c'), first: 1.2, pal: PK('#fff', '#d1432c', '#f6c453', '#2a0d08', '#fff') }),
 TP('fo-wave', 'Green Wave Header', 'Food & Recipes', 'block', { grid: 4, font: 'Playfair Display', tc: '#fdf6e3', up: false, edge: 'wave', first: 1.5, pal: PK('#fff', '#2f6f3e', '#f2d16b', '#1f4a29', '#fff') }),
 TP('fo-boxes', 'Menu Boxes', 'Food & Recipes', 'boxlines', { grid: 4, font: 'Lilita One', tc: '#7a1f12', first: 1.4, pal: PK('#fff', '#d1432c', '#f6c453', '#7a1f12', '#fff8e6') }),
 TP('fo-top9', 'Top 9 Ribbon', 'Food & Recipes', 'ribbon', { grid: 9, font: 'Montserrat', tc: '#ffffff', first: 1.4, pal: PK('#fff', '#c0392b', '#f1c40f', '#111111', '#fff') }),
 TP('fo-yellow', 'Big Yum', 'Food & Recipes', 'collage', { grid: 6, font: 'Luckiest Guy', tc: '#ffe14d', fx: 'sticker', fxo: BLK, first: 1.5, pal: PK('#fff', '#d1432c', '#f6c453', '#7a1f12', '#fff') }),
 /* ===== Nails ===== */
 TP('na-badge', 'Pink Badge', 'Nails', 'numbadge', { grid: 1, font: 'Anton', tc: '#ffffff', fx: 'sticker', fxo: OUT('#ff2d8f'), first: 1.2, pal: PK('#fff', '#ff2d8f', '#ffd1e8', '#1a1014', '#fff') }),
 TP('na-badge4', 'Badge Collage', 'Nails', 'numbadge', { grid: 4, font: 'Archivo Black', tc: '#ffffff', fx: 'sticker', fxo: OUT('#ff2d8f'), first: 1.2, pal: PK('#fff', '#ff2d8f', '#ffd1e8', '#1a1014', '#fff') }),
 TP('na-collage', 'Pink Outline Collage', 'Nails', 'collage', { grid: 4, font: 'Anton', tc: '#ffffff', fx: 'sticker', fxo: OUT('#ff2d8f'), first: 1.7, pal: PK('#fff', '#ff2d8f', '#ffd1e8', '#1a1014', '#fff') }),
 TP('na-boxes', 'Blush Boxes', 'Nails', 'boxlines', { grid: 4, font: 'Fredoka', tc: '#c2185b', first: 1.4, pal: PK('#fff', '#ff2d8f', '#ffd1e8', '#7a1040', '#ffe3f0') }),
 TP('na-dots', 'Pink Dots Header', 'Nails', 'block', { pat: 'dots', grid: 4, font: 'Righteous', tc: '#ffffff', edge: 'dots', first: 1.5, pal: PK('#fff', '#ff4fa3', '#ffd1e8', '#7a1040', '#fff') }),
 TP('na-top', 'Top Fade', 'Nails', 'numbadge', { grid: 2, pos: 'top', font: 'Anton', tc: '#ffffff', fx: 'sticker', fxo: OUT('#ff2d8f'), first: 1.2, pal: PK('#fff', '#ff2d8f', '#ffd1e8', '#1a1014', '#fff') }),
 TP('na-hl', 'Pink Highlight', 'Nails', 'collage', { grid: 4, font: 'Poppins', tc: '#111111', fx: 'hl', fxo: { hl: { color: '#ff9ecb' } }, first: 1.5, pal: PK('#fff', '#ff2d8f', '#ffd1e8', '#1a1014', '#fff') }),
 /* ===== Travel ===== */
 TP('tr-sticker', 'Travel Sticker', 'Travel', 'collage', { grid: 4, font: 'Bebas Neue', fx: 'sticker', first: 1.7, start: 230, pal: PK('#fff', '#0f766e', '#fbd38d', '#073b3a', '#fff') }),
 TP('tr-badge', 'Orange Badge', 'Travel', 'numbadge', { grid: 1, font: 'Bebas Neue', tc: '#ffffff', fx: 'sticker', fxo: OUT('#ff7a00'), first: 1.2, start: 230, pal: PK('#fff', '#ff7a00', '#ffd9a8', '#0b2a3a', '#fff') }),
 TP('tr-slant', 'Navy Slant Footer', 'Travel', 'block', { pat: 'stripes', grid: 1, font: 'Oswald', tc: '#ffffff', at: 'bottom', edge: 'slant', first: 1.6, pal: PK('#fff', '#0b2545', '#ff9f1c', '#0b2545', '#fff') }),
 TP('tr-diag', 'Adventure Diagonal', 'Travel', 'diag', { grid: 1, font: 'Anton', tc: '#ffffff', stripes: true, d1: .62, d2: .48, first: 1.6, pal: PK('#fff', '#0f3d3e', '#ff9f1c', '#0a2526', '#fff') }),
 TP('tr-boxes', 'Postcard Boxes', 'Travel', 'boxlines', { grid: 2, font: 'Montserrat', tc: '#0b2545', first: 1.4, pal: PK('#fff', '#1d4e89', '#ffd166', '#0b2545', '#ffffff') }),
 TP('tr-ribbon', 'Blue Ribbon 6', 'Travel', 'ribbon', { grid: 6, font: 'Oswald', tc: '#ffffff', first: 1.5, pal: PK('#fff', '#1d4e89', '#ffd166', '#0b2545', '#fff') }),
 TP('tr-wave', 'Sea Wave Header', 'Travel', 'block', { pat: 'stripes', grid: 4, font: 'Montserrat', tc: '#ffffff', edge: 'wave', first: 1.4, pal: PK('#fff', '#1d6fa5', '#9be0f5', '#0b2545', '#fff') }),
 /* ===== Lifestyle ===== */
 TP('li-sticker', 'Daily Sticker', 'Lifestyle', 'collage', { grid: 2, font: 'Poppins', fx: 'sticker', first: 1.6, pal: PK('#fff', '#3ac28a', '#ffd166', '#14342a', '#fff') }),
 TP('li-boxes', 'Cream Boxes', 'Lifestyle', 'boxlines', { grid: 1, font: 'DM Serif Display', tc: '#4a2c1e', up: false, first: 1.3, pos: 'bottom', pal: PK('#fff', '#4a2c1e', '#f6efe3', '#2a1a12', '#f6efe3') }),
 TP('li-card', 'Pastel Card', 'Lifestyle', 'card', { grid: 1, font: 'Poppins', tc: '#3d2f66', first: 1.5, pal: PK('#fff', '#8a6fd1', '#ffd9ec', '#3d2f66', '#fffaff') }),
 TP('li-scallop', 'Lilac Scallop', 'Lifestyle', 'block', { pat: 'dots', grid: 4, font: 'Fredoka', tc: '#3d2f66', edge: 'scallop', first: 1.5, pal: PK('#fff', '#e3d8ff', '#a58ae6', '#3d2f66', '#fff') }),
 TP('li-hl', 'Soft Highlight', 'Lifestyle', 'collage', { grid: 4, font: 'DM Sans', fx: 'hl', fxo: { hl: { color: '#c8f2dc' } }, first: 1.5, pal: PK('#fff', '#3ac28a', '#ffd166', '#14342a', '#fff') }),
 TP('li-fade', 'Teal Fade', 'Lifestyle', 'numbadge', { grid: 1, font: 'Montserrat', tc: '#ffffff', fx: 'sticker', fxo: OUT('#0f766e'), first: 1.2, pal: PK('#fff', '#0f766e', '#fbd38d', '#082b2a', '#fff') }),
 /* ===== Beauty ===== */
 TP('be-badge', 'Glam Badge', 'Beauty', 'numbadge', { grid: 1, font: 'Archivo Black', tc: '#ffffff', fx: 'sticker', fxo: OUT('#e91e8c'), first: 1.2, pal: PK('#fff', '#e91e8c', '#ffd1e8', '#2a0f1c', '#fff') }),
 TP('be-gold', 'Black & Gold', 'Beauty', 'collage', { grid: 4, font: 'Cinzel', tc: '#f5e6b8', fx: 'goldGrad', plate: '#000000', pa: .5, first: 1.5, pal: PK('#fff', '#d4af37', '#2a2412', '#111111', '#f5e6b8'), dc: '#f5e6b8' }),
 TP('be-boxes', 'Blush Boxes', 'Beauty', 'boxlines', { grid: 1, font: 'Playfair Display', tc: '#6a3b3b', up: false, first: 1.4, pal: PK('#fff', '#c98b8b', '#f3c9c4', '#6a3b3b', '#fbeae6') }),
 TP('be-wave', 'Rose Wave Footer', 'Beauty', 'block', { grid: 1, dc: '#6a2b44', font: 'Playfair Display', tc: '#6a2b44', up: false, at: 'bottom', edge: 'wave', first: 1.5, pal: PK('#fff', '#fbd5e2', '#e0457b', '#6a2b44', '#fff') }),
 TP('be-collage', 'Rose Outline', 'Beauty', 'collage', { grid: 2, font: 'Prata', tc: '#ffffff', fx: 'sticker', fxo: OUT('#b8456f'), first: 1.5, pal: PK('#fff', '#b8456f', '#f5b8cb', '#4a1730', '#fff') }),
 TP('be-diag', 'Rose Diagonal', 'Beauty', 'diag', { grid: 1, font: 'Playfair Display', tc: '#ffffff', up: false, d1: .6, d2: .5, first: 1.5, pal: PK('#fff', '#c2185b', '#ffd1e0', '#4a1730', '#fff') }),
 /* ===== Fashion ===== */
 TP('fa-boxed', 'Cream Label Boxes', 'Fashion', 'boxlines', { grid: 1, font: 'DM Serif Display', tc: '#4a2c1e', up: false, first: 1.3, pal: PK('#fff', '#4a2c1e', '#f6efe3', '#2a1a12', '#f6efe3') }),
 TP('fa-boxed4', 'White Boxes Collage', 'Fashion', 'boxlines', { grid: 4, font: 'Bodoni Moda', tc: '#111111', first: 1.3, pal: PK('#fff', '#111111', '#ffffff', '#111111', '#ffffff') }),
 TP('fa-street', 'Street Diagonal', 'Fashion', 'diag', { grid: 1, font: 'Anton', tc: '#ffffff', d1: .6, d2: .5, first: 1.7, pal: PK('#fff', '#111111', '#ffe600', '#111111', '#fff') }),
 TP('fa-sticker', 'Fashion Sticker', 'Fashion', 'collage', { grid: 4, font: 'Abril Fatface', up: false, fx: 'sticker', first: 1.5, pal: PK('#fff', '#ff4d6d', '#ffe14d', '#1a1a1a', '#fff') }),
 TP('fa-ribbon', 'Lookbook Ribbon', 'Fashion', 'ribbon', { grid: 6, font: 'Montserrat', tc: '#ffffff', first: 1.4, pal: PK('#fff', '#1a1a1a', '#d9c7a3', '#000000', '#fff') }),
 TP('fa-slant', 'Black Slant Header', 'Fashion', 'block', { grid: 1, font: 'Bebas Neue', tc: '#ffffff', edge: 'slant', first: 1.6, start: 220, pal: PK('#fff', '#111111', '#ffe600', '#111111', '#fff') }),
 TP('fa-plate', 'Editorial Plate', 'Fashion', 'collage', { grid: 1, font: 'Bodoni Moda', tc: '#ffffff', fx: 'shadow', plate: '#000000', pa: .38, first: 1.6, pos: 'bottom', pal: PK('#fff', '#ffffff', '#ffffff', '#111111', '#fff') }),
 /* ===== Fitness ===== */
 TP('fi-diag', 'Lime Diagonal', 'Fitness', 'diag', { grid: 1, font: 'Teko', tc: '#ffffff', stripes: true, d1: .62, d2: .5, first: 1.7, pal: PK('#fff', '#0b0b0b', '#c6ff00', '#0b0b0b', '#fff'), dc: '#c6ff00' }),
 TP('fi-slant', 'Orange Slant', 'Fitness', 'diag', { grid: 1, font: 'Anton', tc: '#ffffff', d1: .58, d2: .44, first: 1.6, pal: PK('#fff', '#ff5a1f', '#111111', '#111111', '#fff') }),
 TP('fi-collage', 'Gym Collage', 'Fitness', 'collage', { grid: 4, font: 'Anton', tc: '#ffffff', fx: 'sticker', fxo: BLK, first: 1.7, pal: PK('#fff', '#c6ff00', '#111111', '#0b0b0b', '#fff'), dc: '#c6ff00' }),
 TP('fi-zig', 'Lime Zigzag Footer', 'Fitness', 'block', { pat: 'stripes', grid: 1, font: 'Teko', tc: '#111111', at: 'bottom', edge: 'zigzag', first: 1.6, pal: PK('#fff', '#c6ff00', '#111111', '#0b0b0b', '#fff'), dc: '#111111' }),
 TP('fi-plan9', 'Plan 9 Ribbon', 'Fitness', 'ribbon', { grid: 9, font: 'Oswald', tc: '#ffffff', first: 1.4, pal: PK('#fff', '#1e3a8a', '#ffe600', '#0b1220', '#fff'), dc: '#ffe600' }),
 TP('fi-badge', 'Lime Badge', 'Fitness', 'numbadge', { grid: 1, font: 'Anton', tc: '#ffffff', fx: 'sticker', fxo: BLK, bt: '#111111', first: 1.2, pal: PK('#fff', '#c6ff00', '#e8ffa0', '#0b0b0b', '#fff') }),
 TP('fi-neon', 'Neon Plate', 'Fitness', 'collage', { grid: 1, font: 'Bebas Neue', tc: '#ffffff', fx: 'neon', plate: '#050a18', pa: .6, first: 1.8, start: 230, pal: PK('#fff', '#00e5ff', '#0b2a4a', '#0a0f1f', '#fff'), dc: '#00e5ff' }),
 /* ===== Wedding ===== */
 TP('we-boxes', 'Ivory Boxes', 'Wedding', 'boxlines', { grid: 1, font: 'Playfair Display', tc: '#5b4636', up: false, first: 1.4, pal: PK('#fff', '#c9a24a', '#e8d5a8', '#3b2f12', '#fbf6ec') }),
 TP('we-scallop', 'Blush Scallop', 'Wedding', 'block', { grid: 1, font: 'Cormorant', tc: '#6b3f4a', up: false, edge: 'scallop', first: 1.6, pal: PK('#fff', '#f8e1e7', '#e8a5b3', '#6b3f4a', '#fff') }),
 TP('we-collage', 'Gold Plate', 'Wedding', 'collage', { grid: 4, font: 'Cinzel', tc: '#f5e6b8', plate: '#2b2008', pa: .5, first: 1.5, pal: PK('#fff', '#c9a24a', '#e8d5a8', '#2b2008', '#fff'), dc: '#f5e6b8' }),
 TP('we-card', 'Ivory Card', 'Wedding', 'card', { grid: 1, font: 'Cormorant Garamond', tc: '#6b5524', up: false, first: 1.6, pal: PK('#fff', '#c9a24a', '#e8d5a8', '#3b2f12', '#fbf6ec'), dc: '#f5e6b8' }),
 TP('we-badge', 'Champagne Badge', 'Wedding', 'numbadge', { grid: 1, font: 'Playfair Display', tc: '#ffffff', fx: 'sticker', fxo: OUT('#b8933f'), up: false, first: 1.2, pal: PK('#fff', '#c9a24a', '#f1e2b8', '#2b2008', '#fff') }),
 TP('we-ribbon', 'Navy Gold Ribbon', 'Wedding', 'ribbon', { grid: 4, font: 'Cinzel', tc: '#f5e6b8', first: 1.4, pal: PK('#fff', '#12203f', '#d4af37', '#101a33', '#fff'), dc: '#d4af37' })
];

/* ---------- v14: more designs ---------- */
TPLS_NEW.push(
 /* Home Decor */
 TP('hd-frame', 'Cream Frame', 'Home Decor', 'frame', { grid: 4, font: 'Playfair Display', tc: '#3b2a20', up: false, first: 1.5, dc: '#3b2a20', pal: PK('#fff', '#efe3d0', '#c9a27a', '#3b2a20', '#fffaf3') }),
 TP('hd-spot', 'Spotlight', 'Home Decor', 'spot', { tc: '#ffffff', grid: 1, font: 'Cormorant Garamond', first: 1.5, pal: PK('#fff', '#d9b382', '#d9b382', '#1f1a17', '#fff') }),
 TP('hd-arch', 'Sage Arch', 'Home Decor', 'arch', { grid: 1, font: 'Playfair Display', tc: '#3d4a2f', up: false, first: 1.5, dc: '#33402b', pal: PK('#e4e8da', '#8a9a6b', '#8a9a6b', '#33402b', '#fff') }),
 TP('hd-corner', 'Corner Block', 'Home Decor', 'corner', { grid: 4, font: 'Alfa Slab One', tc: '#ffffff', first: 1.4, pal: PK('#fff', '#2f3a35', '#e9d8a6', '#1f1a17', '#fff') }),
 TP('hd-torn', 'Kraft Torn Header', 'Home Decor', 'block', { grid: 4, font: 'Bree Serif', tc: '#4a3320', up: false, edge: 'torn', pat: 'grid', first: 1.5, pal: PK('#fff', '#ecd9b8', '#c9a27a', '#2b2622', '#fff') }),
 TP('hd-tape', 'Washi Lines', 'Home Decor', 'tapelines', { grid: 4, font: 'Archivo Black', tc: '#3b2a20', first: 1.3, pal: PK('#fff', '#8b5e3c', '#f3d9a6', '#1f1a17', '#f3d9a6') }),
 TP('hd-oval', 'Cream Oval', 'Home Decor', 'oval', { grid: 4, font: 'Playfair Display', tc: '#3b2a20', up: false, first: 1.5, pal: PK('#fff', '#fffaf3', '#c9a27a', '#1f1a17', '#c9a27a') }),
 /* DIY & Crafts */
 TP('di-scrap', 'Scrapbook', 'DIY & Crafts', 'scrap', { grid: 3, font: 'Caveat', tc: '#3b2a16', up: false, first: 1.7, dc: '#3b2a16', pal: PK('#d6b98c', '#7a4b24', '#ffd166', '#3b2a16', '#fff7c9') }),
 TP('di-tape', 'Washi Tape Lines', 'DIY & Crafts', 'tapelines', { grid: 4, font: 'Poppins', tc: '#111111', first: 1.3, pal: PK('#fff', '#e63946', '#ffd166', '#111827', '#ffd1e8') }),
 TP('di-frame', 'Teal Dots Frame', 'DIY & Crafts', 'frame', { grid: 4, font: 'Lilita One', tc: '#ffffff', pat: 'dots', first: 1.5, pal: PK('#fff', '#0f766e', '#ffd166', '#073b3a', '#fff7c9') }),
 TP('di-oval', 'Comic Oval', 'DIY & Crafts', 'oval', { grid: 4, font: 'Bangers', tc: '#111111', pat: 'dots', first: 1.5, pal: PK('#fff', '#ffd23f', '#ff6b6b', '#1a1a1a', '#fff') }),
 TP('di-corner', 'Orange Corner', 'DIY & Crafts', 'corner', { grid: 4, font: 'Luckiest Guy', tc: '#ffffff', side: 'right', pat: 'stripes', first: 1.4, pal: PK('#fff', '#ff7a1a', '#ffd23f', '#1a1a1a', '#fff') }),
 TP('di-bar', 'Flat Grid Bar', 'DIY & Crafts', 'ribbon', { grid: 6, font: 'Poppins', tc: '#ffffff', tails: false, pat: 'grid', first: 1.6, pal: PK('#fff', '#1e3a8a', '#ffd166', '#0b1220', '#fff') }),
 /* Food & Recipes */
 TP('fo-gblock', 'Gingham Header', 'Food & Recipes', 'block', { grid: 4, font: 'Lilita One', tc: '#ffffff', edge: 'scallop', pat: 'gingham', first: 1.5, pal: PK('#fff', '#d1432c', '#f6c453', '#7a1f12', '#fff') }),
 TP('fo-frame', 'Red Gingham Frame', 'Food & Recipes', 'frame', { grid: 4, font: 'Alfa Slab One', tc: '#ffffff', pat: 'gingham', first: 1.4, pal: PK('#fff', '#d1432c', '#f6c453', '#7a1f12', '#fff8e6') }),
 TP('fo-corner', 'Green Corner', 'Food & Recipes', 'corner', { grid: 4, font: 'Oswald', tc: '#ffffff', first: 1.5, pal: PK('#fff', '#2f6f3e', '#f2d16b', '#1f4a29', '#fff') }),
 TP('fo-oval', 'Yellow Oval', 'Food & Recipes', 'oval', { grid: 4, font: 'Lilita One', tc: '#7a1f12', first: 1.5, pal: PK('#fff', '#f6c453', '#d1432c', '#7a1f12', '#fff8e6') }),
 TP('fo-tape', 'Recipe Tape', 'Food & Recipes', 'tapelines', { grid: 4, font: 'Lilita One', tc: '#7a1f12', first: 1.4, pal: PK('#fff', '#d1432c', '#f6c453', '#7a1f12', '#ffe08a') }),
 TP('fo-spot', 'Dark Spotlight', 'Food & Recipes', 'spot', { tc: '#ffffff', grid: 1, font: 'Playfair Display', up: false, first: 1.5, pal: PK('#fff', '#f6c453', '#f6c453', '#1a0d08', '#fff') }),
 TP('fo-torn', 'Torn Footer', 'Food & Recipes', 'block', { grid: 1, font: 'Oswald', tc: '#ffffff', at: 'bottom', edge: 'torn', pat: 'zig', first: 1.5, pal: PK('#fff', '#7a1f12', '#f6c453', '#7a1f12', '#fff') }),
 /* Nails */
 TP('na-frame', 'Blush Frame', 'Nails', 'frame', { grid: 4, font: 'Righteous', tc: '#c2185b', first: 1.4, dc: '#c2185b', pal: PK('#fff', '#ffd1e8', '#ff2d8f', '#7a1040', '#fff') }),
 TP('na-oval', 'Pink Oval', 'Nails', 'oval', { grid: 4, font: 'Anton', tc: '#ffffff', pat: 'dots', first: 1.5, pal: PK('#fff', '#ff2d8f', '#ffd1e8', '#1a1014', '#fff') }),
 TP('na-spot', 'Glam Spotlight', 'Nails', 'spot', { tc: '#ffffff', grid: 2, font: 'Prata', first: 1.5, pal: PK('#fff', '#ff6fb5', '#ff6fb5', '#1a0f14', '#fff') }),
 TP('na-tape', 'Pink Tape Lines', 'Nails', 'tapelines', { grid: 4, font: 'Fredoka', tc: '#c2185b', first: 1.4, pal: PK('#fff', '#ff2d8f', '#ffd1e8', '#7a1040', '#ffd1e8') }),
 TP('na-corner', 'Hot Corner', 'Nails', 'corner', { grid: 4, font: 'Archivo Black', tc: '#ffffff', first: 1.4, pal: PK('#fff', '#ff2d8f', '#ffd1e8', '#1a1014', '#fff') }),
 TP('na-bubble', 'Chat Bubble', 'Nails', 'card', { grid: 4, font: 'Fredoka', tc: '#c2185b', up: false, tail: true, round: 70, first: 1.4, pal: PK('#fff', '#ff2d8f', '#ffd1e8', '#7a1040', '#fff0f6') }),
 TP('na-petal', 'Petal Header', 'Nails', 'block', { grid: 4, font: 'Righteous', tc: '#ffffff', edge: 'petal', pat: 'dots', first: 1.5, pal: PK('#fff', '#ff4fa3', '#ffd1e8', '#7a1040', '#fff') }),
 /* Travel */
 TP('tr-frame', 'Navy Frame', 'Travel', 'frame', { grid: 1, font: 'Bebas Neue', tc: '#ffffff', start: 230, first: 1.6, pal: PK('#fff', '#0b2545', '#ff9f1c', '#0b2545', '#fff') }),
 TP('tr-scrap', 'Travel Scrapbook', 'Travel', 'scrap', { grid: 3, font: 'Dancing Script', tc: '#14425e', up: false, pat: 'dots', first: 1.5, dc: '#14425e', pal: PK('#cfe8f7', '#2a7fb8', '#ffd166', '#14425e', '#fffbe6') }),
 TP('tr-arch', 'Sunset Arch', 'Travel', 'arch', { grid: 1, font: 'Playfair Display', tc: '#7a2e12', up: false, first: 1.5, dc: '#7a2e12', pal: PK('#ffe8d2', '#e86a3c', '#e86a3c', '#7a2e12', '#fff') }),
 TP('tr-corner', 'Teal Corner', 'Travel', 'corner', { grid: 4, font: 'Oswald', tc: '#ffffff', side: 'right', first: 1.5, pal: PK('#fff', '#0f766e', '#fbd38d', '#073b3a', '#fff') }),
 TP('tr-oval', 'Orange Oval', 'Travel', 'oval', { grid: 4, font: 'Anton', tc: '#ffffff', first: 1.5, pal: PK('#fff', '#ff7a00', '#ffd9a8', '#0b2a3a', '#fff') }),
 TP('tr-spot', 'Cinzel Spotlight', 'Travel', 'spot', { tc: '#ffffff', grid: 1, font: 'Cinzel', first: 1.5, pal: PK('#fff', '#ffd166', '#ffd166', '#0b1a2a', '#fff') }),
 TP('tr-hill', 'Hill Footer', 'Travel', 'block', { grid: 1, font: 'Montserrat', tc: '#ffffff', at: 'bottom', edge: 'hill', pat: 'stripes', first: 1.5, pal: PK('#fff', '#1d6fa5', '#9be0f5', '#0b2545', '#fff') }),
 /* Lifestyle */
 TP('li-scrap', 'Journal Scrapbook', 'Lifestyle', 'scrap', { grid: 4, pos: 'center', font: 'DM Serif Display', tc: '#4a2c1e', up: false, first: 1.4, dc: '#2a1a12', pal: PK('#f6efe3', '#4a2c1e', '#e8b4bc', '#2a1a12', '#fffaf3') }),
 TP('li-tape', 'Pastel Tape', 'Lifestyle', 'tapelines', { grid: 4, font: 'Poppins', tc: '#3d2f66', first: 1.3, pal: PK('#fff', '#8a6fd1', '#ffd9ec', '#3d2f66', '#e3d8ff') }),
 TP('li-arch', 'Lilac Arch', 'Lifestyle', 'arch', { grid: 1, font: 'Fredoka', tc: '#3d2f66', up: false, first: 1.5, dc: '#3d2f66', pal: PK('#ece4fb', '#8a6fd1', '#8a6fd1', '#3d2f66', '#fff') }),
 TP('li-oval', 'Mint Oval', 'Lifestyle', 'oval', { grid: 4, font: 'Fredoka', tc: '#14342a', up: false, first: 1.5, pal: PK('#fff', '#c8f2dc', '#3ac28a', '#14342a', '#3ac28a') }),
 TP('li-frame', 'Cream Frame', 'Lifestyle', 'frame', { grid: 1, font: 'DM Serif Display', tc: '#4a2c1e', up: false, first: 1.4, dc: '#4a2c1e', pal: PK('#fff', '#f6efe3', '#c9a27a', '#2a1a12', '#fffaf3') }),
 TP('li-spot', 'Calm Spotlight', 'Lifestyle', 'spot', { tc: '#ffffff', grid: 1, font: 'Montserrat', first: 1.4, pal: PK('#fff', '#fbd38d', '#fbd38d', '#14232a', '#fff') }),
 /* Beauty */
 TP('be-arch', 'Blush Arch', 'Beauty', 'arch', { grid: 1, font: 'Playfair Display', tc: '#6a3b3b', up: false, first: 1.5, dc: '#6a3b3b', pal: PK('#fbeae6', '#c98b8b', '#c98b8b', '#6a3b3b', '#fff') }),
 TP('be-frame', 'Rose Frame', 'Beauty', 'frame', { grid: 2, font: 'Cinzel', tc: '#ffffff', first: 1.4, pal: PK('#fff', '#b8456f', '#ffd1e0', '#4a1730', '#fff') }),
 TP('be-spot', 'Glow Spotlight', 'Beauty', 'spot', { tc: '#ffffff', grid: 1, font: 'Prata', first: 1.5, pal: PK('#fff', '#ff9ecb', '#ff9ecb', '#1a0f14', '#fff') }),
 TP('be-oval', 'Champagne Oval', 'Beauty', 'oval', { grid: 4, font: 'Playfair Display', tc: '#4a3b1c', up: false, first: 1.5, pal: PK('#fff', '#f5e6b8', '#d4af37', '#2a2412', '#d4af37') }),
 TP('be-bubble', 'Pink Bubble', 'Beauty', 'card', { grid: 1, font: 'Playfair Display', tc: '#6a1d3a', up: false, tail: true, round: 70, first: 1.4, pal: PK('#fff', '#e0457b', '#ffd1e0', '#6a1d3a', '#fff') }),
 TP('be-corner', 'Gold Corner', 'Beauty', 'corner', { grid: 4, font: 'Cinzel', tc: '#f5e6b8', first: 1.4, pal: PK('#fff', '#1a1408', '#d4af37', '#111111', '#fff') }),
 /* Fashion */
 TP('fa-frame', 'Black Frame', 'Fashion', 'frame', { grid: 1, font: 'Bodoni Moda', tc: '#ffffff', first: 1.5, pal: PK('#fff', '#111111', '#ffffff', '#111111', '#fff') }),
 TP('fa-spot', 'Dark Editorial', 'Fashion', 'spot', { tc: '#ffffff', grid: 1, font: 'Bodoni Moda', first: 1.5, pal: PK('#fff', '#e8cfa8', '#e8cfa8', '#0d0d0d', '#fff') }),
 TP('fa-corner', 'Street Corner', 'Fashion', 'corner', { grid: 4, font: 'Anton', tc: '#111111', side: 'right', first: 1.5, pal: PK('#fff', '#ffe600', '#111111', '#111111', '#fff') }),
 TP('fa-oval', 'Pop Oval', 'Fashion', 'oval', { grid: 4, font: 'Abril Fatface', tc: '#111111', up: false, first: 1.4, pal: PK('#fff', '#ffb3c7', '#ff4d6d', '#111111', '#fff') }),
 TP('fa-tape', 'Cream Tape', 'Fashion', 'tapelines', { grid: 4, font: 'Abril Fatface', tc: '#111111', up: false, first: 1.3, pal: PK('#fff', '#111111', '#ffffff', '#111111', '#f6efe3') }),
 TP('fa-arch', 'Neutral Arch', 'Fashion', 'arch', { grid: 1, font: 'DM Serif Display', tc: '#3a2a20', up: false, first: 1.4, dc: '#3a2a20', pal: PK('#efe7dc', '#5c4033', '#5c4033', '#3a2a20', '#fff') }),
 /* Fitness */
 TP('fi-frame', 'Lime Frame', 'Fitness', 'frame', { grid: 4, font: 'Teko', tc: '#111111', first: 1.5, dc: '#111111', pal: PK('#fff', '#c6ff00', '#111111', '#0b0b0b', '#fff') }),
 TP('fi-corner', 'Black Corner', 'Fitness', 'corner', { grid: 4, font: 'Anton', tc: '#ffffff', pat: 'stripes', first: 1.5, dc: '#c6ff00', pal: PK('#fff', '#0b0b0b', '#c6ff00', '#0b0b0b', '#fff') }),
 TP('fi-spot', 'Dark Spotlight', 'Fitness', 'spot', { tc: '#ffffff', grid: 1, font: 'Bebas Neue', start: 230, first: 1.6, dc: '#c6ff00', pal: PK('#fff', '#c6ff00', '#c6ff00', '#05070a', '#fff') }),
 TP('fi-bar', 'Yellow Bar', 'Fitness', 'ribbon', { grid: 6, font: 'Teko', tc: '#111111', tails: false, first: 1.5, dc: '#ffe600', pal: PK('#fff', '#ffe600', '#111111', '#0b0b0b', '#fff') }),
 TP('fi-oval', 'Lime Oval', 'Fitness', 'oval', { grid: 4, font: 'Anton', tc: '#111111', first: 1.5, dc: '#c6ff00', pal: PK('#fff', '#c6ff00', '#111111', '#0b0b0b', '#fff') }),
 TP('fi-torn', 'Torn Header', 'Fitness', 'block', { grid: 4, font: 'Oswald', tc: '#ffffff', edge: 'torn', pat: 'stripes', first: 1.5, dc: '#ffe600', pal: PK('#fff', '#1e3a8a', '#ffe600', '#0b1220', '#fff') }),
 /* Wedding */
 TP('we-frame', 'Ivory Frame', 'Wedding', 'frame', { grid: 1, font: 'Cinzel Decorative', tc: '#6b5524', first: 1.4, dc: '#6b5524', pal: PK('#fff', '#fbf6ec', '#c9a24a', '#3b2f12', '#fbf6ec') }),
 TP('we-arch', 'Blush Arch', 'Wedding', 'arch', { grid: 1, font: 'Cormorant', tc: '#6b3f4a', up: false, first: 1.6, dc: '#6b3f4a', pal: PK('#f8e5e6', '#d99aa3', '#d99aa3', '#6b3f4a', '#fff') }),
 TP('we-spot', 'Champagne Spotlight', 'Wedding', 'spot', { tc: '#ffffff', grid: 1, font: 'Playfair Display', up: false, first: 1.5, pal: PK('#fff', '#e8d5a8', '#e8d5a8', '#14100a', '#fff') }),
 TP('we-scrap', 'Boho Scrapbook', 'Wedding', 'scrap', { grid: 3, font: 'Cormorant Garamond', tc: '#5b4636', up: false, first: 1.6, dc: '#5b4636', pal: PK('#efe6da', '#c9a27a', '#e6c9b0', '#5b4636', '#fffaf0') }),
 TP('we-oval', 'Ivory Oval', 'Wedding', 'oval', { grid: 4, font: 'Cormorant Garamond', tc: '#5b4636', up: false, first: 1.6, pal: PK('#fff', '#fbf6ec', '#c9a24a', '#2b2008', '#c9a24a') }),
 TP('we-bubble', 'Soft Bubble', 'Wedding', 'card', { grid: 1, font: 'Cormorant Garamond', tc: '#6b3f4a', up: false, tail: true, round: 70, first: 1.5, pal: PK('#fff', '#d99aa3', '#f8e1e7', '#6b3f4a', '#fffafa') })
);

/* ---------- v21: mixed fonts per title part + new layouts (stripes, circle, stack, cloud, brush) + dashed card ---------- */
const LIST_NOUN = /^(ideas?|tips|recipes?|looks?|designs?|hacks|ways|styles|outfits|nails|crafts|projects|trends|tricks|tutorials|essentials|colou?rs|gifts|meals|dishes|things|reasons|places|spots|trips|destinations|workouts|exercises|routines|products|favorites|finds|swaps|upgrades|makeovers|habits)$/i;
const isNumT = s => /^\+?\d+\+?$/.test(s);
/* groups of a title: 0 = first word (number), 1 = second word (script), 2 = middle, 3 = "Ideas ..." tail */
function mixGroups(tk) {
  const n = tk.length, g = new Array(n).fill(2);
  if (n >= 2) g[0] = 0;
  if (n >= 3) g[1] = 1;
  const j = tk.findIndex((x, i) => i >= 2 && LIST_NOUN.test(String(x.t).replace(/[^a-z]/gi, '')));
  if (j >= 2) { const tail = n - j <= 3 ? n : j + 1; for (let i = j; i < tail; i++) g[i] = 3; }   // "Ideas" (+ up to 2 short words) is the tail group
  return g;
}
/* returns a copy of the pin whose tokens carry the template's per-group font / size / color / capitals (the user's own word choices win) */
function mixPin(p, t) {
  const m = t.mix, g = mixGroups(p.tokens);
  const toks = p.tokens.map((tk, i) => {
    const k = g[i], o = {};
    const F = m.f && m.f[k] ? FONTS[fontIdx(m.f[k])] : null;
    if (F && tk.fi == null) { o.ff = F.s; o.fw = F.w; }
    if (m.up && m.up[k]) o.up = true;
    if (m.ls && m.ls[k]) o.ls = m.ls[k];
    if (m.s && m.s[k] != null && m.s[k] !== 1) o.s = (tk.s || 1) * m.s[k];
    if (m.c && m.c[k] && !tk.c) o.c = m.c[k];
    if (m.nl && m.nl[k] && i > 0 && g[i - 1] !== k) o.nl = true;
    return Object.assign({}, tk, o);
  });
  return Object.assign({}, p, { tokens: toks });
}
/* photos in one row (or two rows when there are many) */
function rowPhotos(c, list, t, a) {
  const g = t.gap == null ? 8 : t.gap, n = list.length; if (!n) return;
  const cols = n > 4 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / cols), ch = (a.h - g * (rows - 1)) / rows;
  c.fillStyle = '#ffffff'; c.fillRect(a.x, a.y, a.w, a.h);
  let k = 0;
  for (let r = 0; r < rows; r++) {                       // same rule: no empty cell (5 photos = 3 + 2, both rows full width)
    const cnt = Math.floor(n / rows) + (r < n % rows ? 1 : 0), cw = (a.w - g * (cnt - 1)) / cnt;
    for (let j = 0; j < cnt; j++, k++) cover(c, list[k], a.x + j * (cw + g), a.y + r * (ch + g), cw, ch);
  }
}

/* photos on top and bottom, the title on alternating full-width bars in between (one bar per title line) */
/* a leading number stays on the same line as the first word (the tokenizer puts it alone on its line) */
function joinNum(p) { const k = p.tokens; if (k.length > 2 && isNum(k[0].t)) return Object.assign({}, p, { tokens: k.map((tk, i) => i === 1 ? Object.assign({}, tk, { nl: false }) : tk) }); return p; }
LAYOUTS.stripes = (c, p, o, t, X) => {
  if (t.join) p = joinNum(p);
  const pl = t.pal, band = 112, area = H - band, A = t.alt || [pl.k, pl.p];
  const r = measT(c, p, X, t.tw || 900, Math.round(area * .5), t.start || 180);
  const pad = t.sp == null ? 12 : t.sp, bh = r.lines.map(l => l.h + pad * 2), tot = bh.reduce((a, b) => a + b, 0);
  const rem = Math.max(0, area - tot), topH = Math.round(rem * (t.split || .5)), botH = rem - topH;
  const n = p.list.length, kt = Math.max(1, Math.ceil(n / 2)), top = p.list.slice(0, kt), bot = n > 1 ? p.list.slice(kt) : p.list.slice(0);
  cover(c, p.list[0], 0, 0, W, area);                       // backdrop, so a moved title never shows a white gap
  rowPhotos(c, top, t, { x: 0, y: 0, w: W, h: topH });
  rowPhotos(c, bot, t, { x: 0, y: topH + tot, w: W, h: botH });
  domainBand(c, t, band);
  let y = topH;
  r.lines.forEach((l, i) => {
    const col = A[i % A.length];
    c.fillStyle = col; c.fillRect(0, y + p.ty, W, bh[i]);
    drawRich(c, { lines: [l], font: r.font, sp: r.sp }, p, y + pad, inkOn(col), W / 2);
    y += bh[i];
  });
};

/* round white badge (thick rings) in the middle of a 2x2 photo collage; the title is mixed fonts inside */
LAYOUTS.circle = (c, p, o, t, X) => {
  const pl = t.pal, band = 112, area = H - band;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); domainBand(c, t, band);
  const r = measT(c, p, X, t.cw || 600, t.ch || 600, t.start || 200);
  const R = Math.max(260, Math.min(W * .43, Math.hypot(maxLine(r) / 2, r.h / 2) + (t.rp || 50))), cx = W / 2, cy = area / 2 + (t.dy || 0);
  c.save(); c.shadowColor = 'rgba(0,0,0,.42)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = pl.b; c.beginPath(); c.arc(cx, cy, R + 30, 0, 7); c.fill(); c.restore();
  c.fillStyle = pl.p; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
  if (t.pat) { c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip(); pat(c, t.pat, pl.p, cx - R, cy - R, R * 2, R * 2); c.restore(); }
  c.strokeStyle = pl.a; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
  putT(c, p, X, r, cy - r.h / 2);
};

/* huge stacked headline, every line stretched to the same width (short words get capped), on a dense photo collage */
function stackGroups(tokens, lim) {
  const g = []; let cur = null;
  tokens.forEach((tk, i) => {
    const len = String(tk.t).length;
    if (!cur || tk.nl || (i === 1 && isNumT(tokens[0].t)) || cur.len + 1 + len > lim) { cur = { idx: [], len: 0 }; g.push(cur); } else cur.len += 1;
    cur.idx.push(i); cur.len += len;
  });
  return g;
}
function scaleFx(fx, f) {
  const o = JSON.parse(JSON.stringify(fx));
  ['ol', 'ob', 'sh', 'gl', 'ex', 'lg', 'ho', 'sk'].forEach(k => { if (o[k] && o[k].on && k !== 'sk') o[k].v = Math.max(1, Math.round(o[k].v * f)); });
  return o;
}
LAYOUTS.stack = (c, p, o, t, X) => {
  const band = t.band === false ? 0 : 112, area = H - band, n = p.tokens.length;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); if (band) domainBand(c, t, band);
  if (t.veil) { c.fillStyle = hexA(t.veil, t.va == null ? .15 : t.va); c.fillRect(0, 0, W, area); }
  const F = X.f, groups = stackGroups(p.tokens, t.chars || 11), TW = t.tw || 900, cap = t.cap || 250, LH = t.lh || 1.02;
  const def = i => (i === 0 && n > 1) ? (t.first || 1) : 1;
  const sc = groups.map(gr => {
    const stub = gr.idx.map(i => Object.assign({}, p.tokens[i], { s: def(i), nl: false }));
    const w = place(c, stub, F.s, 100, 1e7, X.up).lines[0].w || 1;
    return Math.min(cap, 100 * TW / w);
  });
  const build = k => {
    const toks = p.tokens.map(tk => Object.assign({}, tk));
    groups.forEach((gr, gi) => gr.idx.forEach((i, j) => { toks[i].nl = (j === 0 && gi > 0); toks[i].s = (p.tokens[i].s || 1) * sc[gi] / 100 * k * p.ts; toks[i].fx = scaleFx(p.tokens[i].fx || p.fx, Math.max(.3, Math.min(1.15, toks[i].s * 100 / 230))); }));
    const r = place(c, toks, F.s, 100, 1e7, X.up);
    r.lines.forEach(l => { l.h = l.fs * LH; }); r.h = r.lines.reduce((a, l) => a + l.h, 0);
    return { toks, r };
  };
  const maxH = Math.round(area * (t.th || .9));
  let b = build(1); if (b.r.h > maxH) b = build(maxH / b.r.h);
  const pp = Object.assign({}, p, { tokens: b.toks });
  const y = t.pos === 'top' ? 90 : t.pos === 'bottom' ? area - 70 - b.r.h : (area - b.r.h) / 2;
  drawRich(c, b.r, pp, y, X.tcol, W / 2);
};

/* scalloped sticker label (cloud) in the middle of the collage */
function scallop(c, cx, cy, rx, ry, n, rr) {
  c.moveTo(cx + rx, cy); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; c.moveTo(x + rr, y); c.arc(x, y, rr, 0, Math.PI * 2); }
}
LAYOUTS.cloud = (c, p, o, t, X) => {
  const pl = t.pal, band = 112, area = H - band;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); domainBand(c, t, band);
  const r = measT(c, p, X, t.cw || 660, Math.round(area * .46), t.start || 200), rr = 24;
  const rx = Math.min(W / 2 - rr - 40, maxLine(r) / 2 * 1.2 + 52), ry = r.h / 2 * 1.2 + 46, cy = area / 2 + (t.dy || 0);
  const per = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2), n = Math.max(12, Math.round(per / (rr * 1.5)));
  c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 34; c.shadowOffsetY = 14; c.fillStyle = pl.a; c.beginPath(); scallop(c, W / 2, cy, rx + 12, ry + 12, n, rr + 12); c.fill(); c.restore();
  c.fillStyle = pl.p; c.beginPath(); scallop(c, W / 2, cy, rx, ry, n, rr); c.fill();
  putT(c, p, X, r, cy - r.h / 2);
};

/* rough paint-brush stroke across the photos */
function brushPath(c, x, y, w, h, seed) {
  const r = rng(seed), st = 26; c.moveTo(x, y + r() * 12);
  for (let xx = x + st; xx <= x + w; xx += st) c.lineTo(xx, y + r() * 16 - 6);
  c.lineTo(x + w + 10, y + h * .35); c.lineTo(x + w - 6, y + h * .7);
  for (let xx = x + w; xx >= x; xx -= st) c.lineTo(xx, y + h - r() * 16 + 6);
  c.lineTo(x - 10, y + h * .6); c.lineTo(x + 6, y + h * .3); c.closePath();
}
LAYOUTS.brush = (c, p, o, t, X) => {
  const pl = t.pal, band = 112, area = H - band;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); domainBand(c, t, band);
  const r = measT(c, p, X, 780, Math.round(area * .5), t.start || 190), bh = r.h + 150, x = -30, w = W + 60;
  const y = t.pos === 'top' ? 110 : t.pos === 'bottom' ? area - 90 - bh : (area - bh) / 2;
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = pl.p; c.beginPath(); brushPath(c, x - 14, y - 14, w + 28, bh + 28, 5); c.fill(); c.restore();
  c.fillStyle = pl.a; c.beginPath(); brushPath(c, x, y, w, bh, 11); c.fill();
  c.save(); c.beginPath(); brushPath(c, x, y, w, bh, 11); c.clip();
  c.strokeStyle = inkOn(pl.a) === '#ffffff' ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.08)'; c.lineWidth = 5;
  const q = rng(3); for (let i = 0; i < 14; i++) { const yy = y + q() * bh, x0 = x + q() * w * .5; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x0 + w * (.2 + q() * .4), yy + q() * 6 - 3); c.stroke(); }
  c.restore();
  putT(c, p, X, r, y + 75);
};

/* ---------- v21 templates ---------- */
const CM = x => Object.assign({ s: [1, 1, 1, .8], nl: [0, 0, 0, 1] }, x || {});
const SK = (ol, ob) => ({ ol: { color: ol, v: 10 }, ob: { color: ob, v: 5 } });
TPLS_NEW.push(
 /* ===== Bars: photos + alternating full-width bars ===== */
 TP('di-bars', 'Black & White Bars', 'DIY & Crafts', 'stripes', { grid: 6, font: 'Archivo Black', up: false, first: 1.3, pal: PK('#fff', '#111111', '#ffffff', '#111111', '#ffffff') }),
 TP('hd-bars', 'Espresso & Cream Bars', 'Home Decor', 'stripes', { grid: 6, font: 'Playfair Display', up: false, first: 1.3, pal: PK('#fff', '#3b2a20', '#f6efe3', '#3b2a20', '#f6efe3') }),
 TP('fo-bars', 'Tomato & Cream Bars', 'Food & Recipes', 'stripes', { grid: 6, font: 'Lilita One', up: false, first: 1.3, dc: '#fff4e0', pal: PK('#fff', '#c0392b', '#fff4e0', '#b3261e', '#fff4e0') }),
 TP('na-bars', 'Pink Bars', 'Nails', 'stripes', { grid: 6, font: 'Fredoka', up: false, first: 1.3, pal: PK('#fff', '#ff2d8f', '#ffffff', '#ff2d8f', '#ffffff') }),
 TP('tr-bars', 'Navy & Sand Bars', 'Travel', 'stripes', { grid: 4, font: 'Oswald', first: 1.3, pal: PK('#fff', '#0b2545', '#f6ead2', '#0b2545', '#f6ead2') }),
 TP('li-bars', 'Sage Bars', 'Lifestyle', 'stripes', { grid: 4, font: 'DM Serif Display', up: false, first: 1.3, pal: PK('#fff', '#6b705c', '#f1efe4', '#4a5043', '#f1efe4') }),
 TP('be-bars', 'Rose Bars', 'Beauty', 'stripes', { grid: 4, font: 'Playfair Display', up: false, first: 1.3, pal: PK('#fff', '#b8456f', '#fff0f4', '#8c2f52', '#fff0f4') }),
 TP('fa-bars', 'Noir Bars', 'Fashion', 'stripes', { grid: 6, font: 'Bodoni Moda', up: false, first: 1.3, pal: PK('#fff', '#111111', '#ffffff', '#111111', '#ffffff') }),
 TP('fi-bars', 'Lime Bars', 'Fitness', 'stripes', { grid: 6, font: 'Teko', first: 1.3, pal: PK('#fff', '#0b0b0b', '#c6ff00', '#0b0b0b', '#c6ff00') }),
 TP('we-bars', 'Navy & Gold Bars', 'Wedding', 'stripes', { grid: 4, font: 'Cinzel', first: 1.3, alt: ['#12203f', '#f5e6b8'], pal: PK('#fff', '#12203f', '#f5e6b8', '#12203f', '#f5e6b8'), dc: '#f5e6b8' }),
 /* ===== Round badge with mixed fonts ===== */
 TP('di-circle', 'Round Badge', 'DIY & Crafts', 'circle', { grid: 4, up: true, font: 'Archivo Black', tc: '#111111', first: 1.7, sample: '15 Gorgeous Air Dry Clay Ideas to Copy', mix: CM(), pal: PK('#fff', '#111111', '#ffffff', '#1a1a1a', '#ffffff') }),
 TP('hd-circle', 'Cozy Badge', 'Home Decor', 'circle', { grid: 4, up: true, font: 'Playfair Display', tc: '#3b2a20', first: 1.7, sample: '15 Cozy Farmhouse Living Room Ideas to Copy', mix: CM(), pal: PK('#fff', '#8b5e3c', '#fffaf3', '#3b2a20', '#fffaf3') }),
 TP('fo-circle', 'Recipe Badge', 'Food & Recipes', 'circle', { grid: 4, up: true, font: 'Alfa Slab One', tc: '#7a1f12', first: 1.7, sample: '20 Easy Dinner Recipes for Busy Nights', mix: CM(), pal: PK('#fff', '#d1432c', '#fff8e6', '#7a1f12', '#fff8e6') }),
 TP('na-circle', 'Pink Badge Ring', 'Nails', 'circle', { grid: 4, up: true, font: 'Anton', tc: '#c2185b', first: 1.7, sample: '33 Pretty Fall Nails to Copy', mix: CM(), pal: PK('#fff', '#ff2d8f', '#ffffff', '#7a1040', '#ffffff') }),
 TP('tr-circle', 'Travel Badge', 'Travel', 'circle', { grid: 4, up: true, font: 'Bebas Neue', tc: '#0b2545', first: 1.7, start: 230, sample: '10 Dreamy Beach Vacation Spots to Visit', mix: CM(), pal: PK('#fff', '#1d4e89', '#ffffff', '#0b2545', '#fffaf0') }),
 TP('li-circle', 'Lilac Badge', 'Lifestyle', 'circle', { grid: 4, up: true, font: 'Poppins', tc: '#3d2f66', first: 1.7, sample: '7 Morning Routine Habits That Work', mix: CM(), pal: PK('#fff', '#8a6fd1', '#ffffff', '#3d2f66', '#fbf8ff') }),
 TP('be-circle', 'Rose Badge', 'Beauty', 'circle', { grid: 4, up: true, font: 'Playfair Display', tc: '#6a1d3a', first: 1.7, sample: '12 Easy Skincare Tips for Glowing Skin', mix: CM(), pal: PK('#fff', '#b8456f', '#ffffff', '#6a1d3a', '#fff7fa') }),
 TP('fa-circle', 'Fashion Badge', 'Fashion', 'circle', { grid: 4, up: true, font: 'Bodoni Moda', tc: '#111111', first: 1.7, sample: '20 Super Trendy Fall Outfits to Copy', mix: CM(), pal: PK('#fff', '#111111', '#ffffff', '#111111', '#ffffff') }),
 TP('fi-circle', 'Lime Badge Ring', 'Fitness', 'circle', { grid: 4, up: true, font: 'Anton', tc: '#111111', first: 1.7, sample: '30 Day Home Workout Plan Ideas to Try', mix: CM(), pal: PK('#fff', '#0b0b0b', '#ffffff', '#0b0b0b', '#c6ff00') }),
 TP('we-circle', 'Gold Badge', 'Wedding', 'circle', { grid: 4, up: true, font: 'Cinzel', tc: '#6b5524', first: 1.7, sample: '15 Elegant Wedding Color Ideas to Love', mix: CM(), pal: PK('#fff', '#c9a24a', '#fffaf0', '#2b2008', '#fffaf0') }),
 /* ===== Justified stack headline with a double outline ===== */
 TP('na-stack', 'Pink Sticker Stack', 'Nails', 'stack', { grid: 6, font: 'Archivo Black', tc: '#ffffff', fx: 'sticker', fxo: SK('#e0457b', '#111111'), first: 1, veil: '#000000', pal: PK('#fff', '#e0457b', '#fff', '#1a1014', '#fff') }),
 TP('hd-stack', 'Walnut Sticker Stack', 'Home Decor', 'stack', { grid: 9, font: 'Lilita One', tc: '#ffffff', fx: 'sticker', fxo: SK('#8b5e3c', '#1f1a17'), first: 1, veil: '#000000', pal: PK('#fff', '#8b5e3c', '#fff', '#1f1a17', '#fff') }),
 TP('fo-stack', 'Tomato Sticker Stack', 'Food & Recipes', 'stack', { grid: 6, font: 'Alfa Slab One', tc: '#ffffff', fx: 'sticker', fxo: SK('#d1432c', '#2a0d08'), first: 1, veil: '#000000', pal: PK('#fff', '#d1432c', '#fff', '#2a0d08', '#fff') }),
 TP('tr-stack', 'Teal Sticker Stack', 'Travel', 'stack', { grid: 6, font: 'Archivo Black', tc: '#ffffff', fx: 'sticker', fxo: SK('#0f766e', '#06302d'), first: 1, veil: '#000000', pal: PK('#fff', '#0f766e', '#fff', '#06302d', '#fff') }),
 TP('di-stack', 'Purple Sticker Stack', 'DIY & Crafts', 'stack', { grid: 6, font: 'Titan One', tc: '#ffffff', fx: 'sticker', fxo: SK('#7c3aed', '#1a1033'), first: 1, veil: '#000000', pal: PK('#fff', '#7c3aed', '#fff', '#1a1033', '#fff') }),
 TP('li-stack', 'Orange Sticker Stack', 'Lifestyle', 'stack', { grid: 9, font: 'Archivo Black', tc: '#ffffff', fx: 'sticker', fxo: SK('#ff7a00', '#2a1200'), first: 1, veil: '#000000', pal: PK('#fff', '#ff7a00', '#fff', '#2a1200', '#fff') }),
 TP('be-stack', 'Magenta Sticker Stack', 'Beauty', 'stack', { grid: 4, font: 'Archivo Black', tc: '#ffffff', fx: 'sticker', fxo: SK('#c2185b', '#2a0f1c'), first: 1, veil: '#000000', pal: PK('#fff', '#c2185b', '#fff', '#2a0f1c', '#fff') }),
 TP('fa-stack', 'White Pop Stack', 'Fashion', 'stack', { grid: 6, font: 'Archivo Black', tc: '#111111', fx: 'border', first: 1, va: .08, veil: '#ffffff', pal: PK('#fff', '#111111', '#fff', '#111111', '#fff') }),
 TP('fi-stack', 'Lime Power Stack', 'Fitness', 'stack', { grid: 4, font: 'Anton', tc: '#c6ff00', fx: 'sticker', fxo: { ol: { color: '#000000', v: 10 } }, first: 1, veil: '#000000', va: .2, cap: 300, pal: PK('#fff', '#c6ff00', '#fff', '#0b0b0b', '#fff'), dc: '#c6ff00' }),
 TP('li-twotone', 'Two-Tone Red Stack', 'Lifestyle', 'stack', { grid: 4, font: 'Archivo Black', tc: '#111111', fx: 'border', first: 1, mix: { c: ['#e63946', null, null, '#e63946'] }, va: .1, veil: '#ffffff', pal: PK('#fff', '#e63946', '#fff', '#111111', '#fff') }),
 TP('hd-twotone', 'Two-Tone Green Stack', 'Home Decor', 'stack', { grid: 4, font: 'Lilita One', tc: '#1f2a1a', fx: 'border', first: 1, mix: { c: ['#2f6f3e', null, null, '#2f6f3e'] }, va: .1, veil: '#ffffff', pal: PK('#fff', '#2f6f3e', '#fff', '#1f2a1a', '#fff') }),
 /* ===== Scalloped cloud label ===== */
 TP('hd-cloud', 'Blue Cloud Label', 'Home Decor', 'cloud', { grid: 6, font: 'Archivo Black', tc: '#14325c', first: 1.5, sample: '10 Modern Blue Tile Bathroom Decor Ideas', up: false, mix: { s: [1, .9, .85, .8], nl: [0, 1, 1, 1] }, pal: PK('#fff', '#1d4e89', '#fff', '#14325c', '#ffffff') }),
 TP('hd-cloud2', 'Sage Cloud Label', 'Home Decor', 'cloud', { grid: 6, font: 'Playfair Display', tc: '#33402b', first: 1.5, up: false, mix: { s: [1, 1, .8, .8], nl: [0, 1, 1, 1] }, pal: PK('#fff', '#6b705c', '#fff', '#33402b', '#f4f1e8') }),
 TP('li-cloud', 'Lilac Cloud Label', 'Lifestyle', 'cloud', { grid: 4, font: 'Fredoka', tc: '#3d2f66', first: 1.5, up: false, mix: { s: [1, 1, .8, .8], nl: [0, 1, 1, 1] }, pal: PK('#fff', '#8a6fd1', '#fff', '#3d2f66', '#ffffff') }),
 TP('na-cloud', 'Pink Cloud Label', 'Nails', 'cloud', { grid: 4, font: 'Righteous', tc: '#c2185b', first: 1.5, up: false, mix: { s: [1, .9, .85, .8], nl: [0, 1, 1, 1] }, pal: PK('#fff', '#ff2d8f', '#fff', '#7a1040', '#ffffff') }),
 TP('be-cloud', 'Rose Cloud Label', 'Beauty', 'cloud', { grid: 4, font: 'Playfair Display', tc: '#6a1d3a', first: 1.5, up: false, mix: { s: [1, 1, .8, .8], nl: [0, 1, 1, 1] }, pal: PK('#fff', '#b8456f', '#fff', '#6a1d3a', '#fff7fa') }),
 TP('tr-cloud', 'Teal Cloud Label', 'Travel', 'cloud', { grid: 6, font: 'Montserrat', tc: '#073b3a', first: 1.5, up: false, mix: { s: [1, .8, .8, .75], nl: [0, 1, 1, 1] }, pal: PK('#fff', '#0f766e', '#fff', '#073b3a', '#ffffff') }),
 TP('fo-cloud', 'Tomato Cloud Label', 'Food & Recipes', 'cloud', { grid: 4, font: 'Lilita One', tc: '#7a1f12', first: 1.5, up: false, mix: { s: [1, .8, .85, .8], nl: [0, 1, 1, 1] }, pal: PK('#fff', '#d1432c', '#fff', '#7a1f12', '#fffaf0') }),
 TP('we-cloud', 'Gold Cloud Label', 'Wedding', 'cloud', { grid: 4, font: 'Cinzel', tc: '#6b5524', first: 1.5, up: false, mix: { s: [1, 1, .85, .85], nl: [0, 1, 1, 1] }, pal: PK('#fff', '#c9a24a', '#fff', '#2b2008', '#fffaf0') }),
 /* ===== Paint-brush label ===== */
 TP('fo-brush', 'Orange Brush', 'Food & Recipes', 'brush', { grid: 4, font: 'Anton', tc: '#111111', first: 1.4, pal: PK('#fff', '#ff8a1f', '#ffffff', '#1a1a1a', '#ffffff') }),
 TP('li-brush', 'Rust Brush', 'Lifestyle', 'brush', { grid: 4, font: 'Archivo Black', tc: '#111111', first: 1.4, pal: PK('#fff', '#f59e0b', '#ffffff', '#1a1a1a', '#ffffff') }),
 TP('di-brush', 'Yellow Brush', 'DIY & Crafts', 'brush', { grid: 4, font: 'Bangers', tc: '#111111', first: 1.4, pal: PK('#fff', '#ffd23f', '#ffffff', '#1a1a1a', '#ffffff') }),
 TP('na-brush', 'Pink Brush', 'Nails', 'brush', { grid: 4, font: 'Anton', tc: '#111111', first: 1.4, pal: PK('#fff', '#ff6fb5', '#ffffff', '#1a0f14', '#ffffff') }),
 TP('tr-brush', 'Aqua Brush', 'Travel', 'brush', { grid: 4, font: 'Bebas Neue', tc: '#111111', first: 1.4, start: 230, pal: PK('#fff', '#2ec4b6', '#ffffff', '#0b2a3a', '#ffffff') }),
 TP('hd-brush', 'Terracotta Brush', 'Home Decor', 'brush', { grid: 4, font: 'Archivo Black', tc: '#1f1a17', first: 1.4, pal: PK('#fff', '#d9824f', '#fffaf3', '#1f1a17', '#fffaf3') }),
 TP('be-brush', 'Blush Brush', 'Beauty', 'brush', { grid: 4, font: 'Playfair Display', tc: '#4a1730', first: 1.4, pal: PK('#fff', '#f8c8dc', '#ffffff', '#4a1730', '#ffffff') }),
 TP('fa-brush', 'Yellow Street Brush', 'Fashion', 'brush', { grid: 4, font: 'Anton', tc: '#111111', first: 1.4, pal: PK('#fff', '#ffe600', '#111111', '#111111', '#111111') }),
 TP('fi-brush', 'Lime Brush', 'Fitness', 'brush', { grid: 4, font: 'Teko', tc: '#111111', first: 1.4, pal: PK('#fff', '#c6ff00', '#ffffff', '#0b0b0b', '#ffffff') }),
 TP('we-brush', 'Champagne Brush', 'Wedding', 'brush', { grid: 4, font: 'Cinzel', tc: '#3b2f12', first: 1.4, pal: PK('#fff', '#e8d5a8', '#ffffff', '#2b2008', '#ffffff') }),
 /* ===== Dashed note card ===== */
 TP('li-dash', 'Lilac Note Card', 'Lifestyle', 'card', { grid: 4, font: 'Archivo Black', tc: '#111111', dash: true, round: 40, first: 1.6, pal: PK('#fff', '#111111', '#fff', '#3d2f66', '#c9b3f5') }),
 TP('di-dash', 'Yellow Note Card', 'DIY & Crafts', 'card', { grid: 4, font: 'Lilita One', tc: '#111111', dash: true, round: 40, first: 1.6, pal: PK('#fff', '#111111', '#fff', '#1a1a1a', '#ffd966') }),
 TP('hd-dash', 'Sage Note Card', 'Home Decor', 'card', { grid: 4, font: 'Alfa Slab One', tc: '#1f2a1a', dash: true, round: 40, first: 1.5, pal: PK('#fff', '#1f2a1a', '#fff', '#33402b', '#c9d3b3') }),
 TP('na-dash', 'Pink Note Card', 'Nails', 'card', { grid: 4, font: 'Fredoka', tc: '#111111', dash: true, round: 40, first: 1.6, pal: PK('#fff', '#111111', '#fff', '#7a1040', '#ffb3d9') }),
 TP('tr-dash', 'Sky Note Card', 'Travel', 'card', { grid: 4, font: 'Oswald', tc: '#0b2545', dash: true, round: 40, first: 1.6, pal: PK('#fff', '#0b2545', '#fff', '#0b2545', '#a5d8f3') }),
 TP('fi-dash', 'Lime Note Card', 'Fitness', 'card', { grid: 4, font: 'Teko', tc: '#111111', dash: true, round: 40, first: 1.6, pal: PK('#fff', '#111111', '#fff', '#0b0b0b', '#c6ff00') }),
 TP('be-dash', 'Blush Note Card', 'Beauty', 'card', { grid: 4, font: 'Playfair Display', tc: '#4a1730', dash: true, round: 40, first: 1.5, up: false, pal: PK('#fff', '#4a1730', '#fff', '#4a1730', '#f8c8dc') }),
 TP('fo-dash', 'Peach Note Card', 'Food & Recipes', 'card', { grid: 4, font: 'Lilita One', tc: '#7a1f12', dash: true, round: 40, first: 1.6, pal: PK('#fff', '#7a1f12', '#fff', '#7a1f12', '#ffcfa8') })
);

/* ---------- v24.2: two-tone headline layouts, inspired by food pins that perform well ----------
   "midband": photos + a clean text band (cream / white) with a big coloured headline and a smaller second line (top, center or bottom).
   "lowerbar": photos + a dark label bar with a white headline and a smaller coloured second line (bottom or top).
   The headline is the title up to the list word (Recipes, Ideas ...), the rest becomes the smaller second line. Every word stays editable. */
function toneSplit(tk) {
  const n = tk.length, j = tk.findIndex((x, i) => i >= 1 && LIST_NOUN.test(String(x.t).replace(/[^a-z]/gi, '')));
  if (j >= 1 && n - (j + 1) >= 2) return j + 1;
  return n >= 6 ? Math.ceil(n * .6) : n;
}
function tonePin(p, t) {
  const k = toneSplit(p.tokens);
  const toks = p.tokens.map((tk, i) => i < k ? Object.assign({}, tk, { up: !!t.hup || tk.up, c: (i === 0 && t.numc && isNumT(tk.t) && !tk.c) ? t.numc : tk.c })
    : Object.assign({}, tk, { s: (tk.s || 1) * (t.sub || .5), c: tk.c || t.sc || null, up: !!t.subup, nl: i === k ? true : tk.nl }));
  return Object.assign({}, p, { tokens: toks });
}
LAYOUTS.midband = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, n = p.list.length, pos = t.pos || 'center';
  const pp = tonePin(p, t), r = measT(c, pp, X, t.tw || 860, Math.round(area * (t.th || .32)), t.start || 190);
  const bh = r.h + (t.padv || 100), by = pos === 'top' ? 0 : pos === 'bottom' ? area - bh : Math.round((area - bh) / 2);
  cover(c, p.list[0], 0, 0, W, area);
  if (pos === 'top') photos(c, p, t, { x: 0, y: bh, w: W, h: area - bh });
  else if (pos === 'bottom') photos(c, p, t, { x: 0, y: 0, w: W, h: area - bh });
  else if (n > 1) {
    const kt = Math.ceil(n / 2);
    rowPhotos(c, p.list.slice(0, kt), t, { x: 0, y: 0, w: W, h: by });
    rowPhotos(c, p.list.slice(kt), t, { x: 0, y: by + bh, w: W, h: area - by - bh });
  }
  if (band) domainBand(c, t, band);
  c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 26; c.shadowOffsetY = 8; if (t.grad) { const gr = c.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, t.grad[0]); gr.addColorStop(1, t.grad[1]); c.fillStyle = gr; } else c.fillStyle = pl.p;
  c.fillRect(0, by, W, bh); c.restore();
  if (t.pat) pat(c, t.pat, pl.p, 0, by, W, bh);
  c.fillStyle = pl.a; c.fillRect(0, by, W, 8); c.fillRect(0, by + bh - 8, W, 8);
  putT(c, pp, X, r, by + (bh - r.h) / 2);
};
LAYOUTS.lowerbar = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, top = t.pos === 'top';
  const pp = tonePin(p, t), r = measT(c, pp, X, t.tw || 880, Math.round(area * (t.th || .3)), t.start || 170);
  const bh = r.h + (t.padv || 80), by = top ? 0 : area - bh;
  photos(c, p, t, { x: 0, y: top ? bh : 0, w: W, h: area - bh });
  c.fillStyle = pl.k; c.fillRect(0, by, W, bh);
  c.fillStyle = pl.a; c.fillRect(0, top ? bh - 8 : by, W, 8);
  if (band) domainBand(c, t, band);
  putT(c, pp, X, r, by + (bh - r.h) / 2);
};
const MB = (id, n, cat, font, tc, sc, pal, o) => TP(id, n, cat, 'midband', Object.assign({ grid: 2, font, tc, sc, pal, up: false, hup: true, first: 1.25 }, o));
const LB = (id, n, cat, font, tc, sc, pal, o) => TP(id, n, cat, 'lowerbar', Object.assign({ grid: 1, font, tc, sc, pal, up: false, hup: true, first: 1.2 }, o));
TPLS_NEW.push(
 /* ===== Food & Recipes ===== */
 MB('fo-mb-green', 'Green Recipe Band', 'Food & Recipes', 'Archivo Black', '#2f6f3e', '#3b2a20', PK('#fff', '#2f6f3e', '#f2d16b', '#1f4a29', '#fffaf0')),
 MB('fo-mb-red', 'Red Slab Band', 'Food & Recipes', 'Alfa Slab One', '#c0392b', '#4a2c1e', PK('#fff', '#c0392b', '#f6c453', '#4a1410', '#fff8ec')),
 MB('fo-mb-ink', 'Ink Band', 'Food & Recipes', 'Oswald', '#1f1a17', '#c0392b', PK('#fff', '#1f1a17', '#f6c453', '#111111', '#ffffff')),
 MB('fo-mb-orange', 'Orange Band 4', 'Food & Recipes', 'Lilita One', '#e8590c', '#3b2a20', PK('#fff', '#e8590c', '#ffd166', '#3b1a08', '#fff4e0'), { grid: 4 }),
 MB('fo-mb-top', 'Header Band', 'Food & Recipes', 'DM Serif Display', '#7a1f12', '#4a2c1e', PK('#fff', '#d1432c', '#f6c453', '#2a0d08', '#fff4e0'), { grid: 1, pos: 'top', hup: false }),
 MB('fo-mb-bot', 'Footer Band', 'Food & Recipes', 'Lilita One', '#d1432c', '#3b2a20', PK('#fff', '#d1432c', '#f6c453', '#2a0d08', '#fff8e6'), { grid: 1, pos: 'bottom' }),
 MB('fo-mb-one', 'Center Band 1', 'Food & Recipes', 'Archivo Black', '#7a1f12', '#3b2a20', PK('#fff', '#f6c453', '#f6c453', '#2a0d08', '#fffaf0'), { grid: 1 }),
 MB('fo-mb-6', 'Six Photo Band', 'Food & Recipes', 'Anton', '#c0392b', '#111111', PK('#fff', '#c0392b', '#f6c453', '#1a0d08', '#ffffff'), { grid: 6 }),
 LB('fo-lb-black', 'Black Label Bar', 'Food & Recipes', 'Oswald', '#ffffff', '#f6c453', PK('#fff', '#f6c453', '#f6c453', '#0d0d0d', '#fff')),
 LB('fo-lb-red', 'Red Label Bar', 'Food & Recipes', 'Alfa Slab One', '#ffffff', '#fde68a', PK('#fff', '#fde68a', '#fde68a', '#b3261e', '#fff')),
 LB('fo-lb-top', 'Top Label Bar', 'Food & Recipes', 'Archivo Black', '#ffffff', '#f6c453', PK('#fff', '#f6c453', '#f6c453', '#111111', '#fff'), { grid: 2, pos: 'top' }),
 LB('fo-lb-4', 'Label Bar 4', 'Food & Recipes', 'Oswald', '#ffffff', '#f6c453', PK('#fff', '#d1432c', '#f6c453', '#0d0d0d', '#fff'), { grid: 4 }),
 LB('fo-lb-9', 'Label Bar 9', 'Food & Recipes', 'Anton', '#ffffff', '#f6c453', PK('#fff', '#f6c453', '#f6c453', '#0d0d0d', '#fff'), { grid: 9 }),
 LB('fo-lb-green', 'Green Label Bar', 'Food & Recipes', 'Lilita One', '#ffffff', '#f2d16b', PK('#fff', '#f2d16b', '#f2d16b', '#1f4a29', '#fff'), { grid: 2 }),
 /* ===== Home Decor ===== */
 MB('hd-mb', 'Cream Band', 'Home Decor', 'Playfair Display', '#3b2a20', '#8b5e3c', PK('#fff', '#c9a27a', '#e9d8a6', '#2b2622', '#fffaf3')),
 MB('hd-mb-top', 'Header Band', 'Home Decor', 'Bodoni Moda', '#1f1a17', '#8b5e3c', PK('#fff', '#1f1a17', '#c9a27a', '#1f1a17', '#f6efe3'), { grid: 1, pos: 'top', hup: false }),
 LB('hd-lb', 'Walnut Label Bar', 'Home Decor', 'Cormorant Garamond', '#ffffff', '#e9d8a6', PK('#fff', '#c9a27a', '#c9a27a', '#2b2622', '#fff'), { hup: false }),
 /* ===== DIY & Crafts ===== */
 MB('di-mb', 'Sunny Band', 'DIY & Crafts', 'Lilita One', '#e63946', '#111827', PK('#fff', '#ffd166', '#ffd166', '#111827', '#fff7c9')),
 LB('di-lb', 'Teal Label Bar', 'DIY & Crafts', 'Luckiest Guy', '#ffd166', '#ffffff', PK('#fff', '#ffd166', '#ffd166', '#0f766e', '#fff'), { grid: 4 }),
 /* ===== Nails ===== */
 MB('na-mb', 'Pink Band', 'Nails', 'Fredoka', '#c2185b', '#7a1040', PK('#fff', '#ff2d8f', '#ffd1e8', '#7a1040', '#ffeaf3')),
 LB('na-lb', 'Berry Label Bar', 'Nails', 'Anton', '#ffffff', '#ffd1e8', PK('#fff', '#ff2d8f', '#ff2d8f', '#7a1040', '#fff')),
 /* ===== Travel ===== */
 MB('tr-mb', 'Postcard Band', 'Travel', 'Bebas Neue', '#0b2545', '#1d6fa5', PK('#fff', '#ff9f1c', '#ffd166', '#0b2545', '#fffaf0'), { start: 230 }),
 LB('tr-lb', 'Navy Label Bar', 'Travel', 'Oswald', '#ffffff', '#ffd166', PK('#fff', '#ff9f1c', '#ff9f1c', '#0b2545', '#fff')),
 /* ===== Lifestyle ===== */
 MB('li-mb', 'Lilac Band', 'Lifestyle', 'DM Serif Display', '#3d2f66', '#6b5ca5', PK('#fff', '#8a6fd1', '#e3d8ff', '#3d2f66', '#fbf8ff'), { hup: false }),
 LB('li-lb', 'Forest Label Bar', 'Lifestyle', 'Poppins', '#ffffff', '#fbd38d', PK('#fff', '#3ac28a', '#3ac28a', '#14342a', '#fff')),
 /* ===== Beauty ===== */
 MB('be-mb', 'Rose Band', 'Beauty', 'Playfair Display', '#6a1d3a', '#b8456f', PK('#fff', '#b8456f', '#ffd1e0', '#4a1730', '#fff7fa'), { hup: false }),
 LB('be-lb', 'Plum Label Bar', 'Beauty', 'Prata', '#ffffff', '#ffd1e0', PK('#fff', '#e0457b', '#e0457b', '#4a1730', '#fff'), { hup: false }),
 /* ===== Fashion ===== */
 MB('fa-mb', 'Editorial Band', 'Fashion', 'Bodoni Moda', '#111111', '#5c4033', PK('#fff', '#111111', '#d9c7a3', '#111111', '#ffffff'), { hup: false }),
 LB('fa-lb', 'Street Label Bar', 'Fashion', 'Anton', '#ffffff', '#ffe600', PK('#fff', '#ffe600', '#ffe600', '#111111', '#fff')),
 /* ===== Fitness ===== */
 MB('fi-mb', 'Lime Band', 'Fitness', 'Teko', '#0b0b0b', '#1e3a8a', PK('#fff', '#0b0b0b', '#c6ff00', '#0b0b0b', '#c6ff00')),
 LB('fi-lb', 'Power Label Bar', 'Fitness', 'Anton', '#ffffff', '#c6ff00', PK('#fff', '#c6ff00', '#c6ff00', '#0b0b0b', '#fff')),
 /* ===== Wedding ===== */
 MB('we-mb', 'Ivory Band', 'Wedding', 'Cormorant Garamond', '#6b5524', '#6b3f4a', PK('#fff', '#c9a24a', '#e8d5a8', '#2b2008', '#fbf6ec'), { hup: false }),
 LB('we-lb', 'Navy Gold Label Bar', 'Wedding', 'Cinzel', '#f5e6b8', '#ffffff', PK('#fff', '#d4af37', '#d4af37', '#12203f', '#fff'))
);

/* ---------- v24.3: five more layouts + 80 designs (8 per niche) ----------
   "sidepanel": photos on one side, a coloured text panel on the other (title stacked).   "fade": photos with a soft white / dark fade at the top or bottom and the title on it.
   "notecard": a ruled notebook page (margin line, punched holes, tape) over the photos.    "whiteframe": a clean framed photo with the title on the white margin (top or bottom).
   "midband" with t.grad: the text band becomes a two-colour gradient. All of them use the two-tone headline (see tonePin). */
LAYOUTS.sidepanel = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, left = t.side === 'left';
  const pw = Math.round(W * (t.pw || .44)), px = left ? 0 : W - pw;
  photos(c, p, t, { x: left ? pw : 0, y: 0, w: W - pw, h: area });
  c.save(); c.shadowColor = 'rgba(0,0,0,.32)'; c.shadowBlur = 34; c.shadowOffsetX = left ? 12 : -12; c.fillStyle = pl.a; c.fillRect(px, 0, pw, area); c.restore();
  if (t.pat) pat(c, t.pat, pl.a, px, 0, pw, area);
  c.save(); c.strokeStyle = hexA(pl.b, .9); c.lineWidth = 5; if (t.dash) c.setLineDash([18, 12]); c.strokeRect(px + 22, 22, pw - 44, area - 44); c.restore();
  if (band) domainBand(c, t, band);
  const pp = tonePin(p, t), r = measT(c, pp, X, pw - 110, area - 220, t.start || 170);
  putT(c, pp, X, r, (area - r.h) / 2, px + pw / 2);
};
LAYOUTS.fade = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, top = t.pos !== 'bottom', col = t.fadec || '#ffffff', a = t.fa == null ? .94 : t.fa;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); if (band) domainBand(c, t, band);
  const pp = tonePin(p, t), r = measT(c, pp, X, t.tw || 880, Math.round(area * (t.th || .32)), t.start || 190);
  const fh = Math.min(area, r.h + 260), y = top ? 80 : area - 80 - r.h;
  const g = top ? c.createLinearGradient(0, 0, 0, fh) : c.createLinearGradient(0, area, 0, area - fh);
  g.addColorStop(0, hexA(col, a)); g.addColorStop(.62, hexA(col, a * .85)); g.addColorStop(1, hexA(col, 0));
  c.fillStyle = g; c.fillRect(0, top ? 0 : area - fh, W, fh);
  if (t.rule !== false) { c.fillStyle = pl.a; c.fillRect(W / 2 - 90, top ? y + r.h + 26 : y - 40, 180, 8); }
  putT(c, pp, X, r, y);
};
LAYOUTS.notecard = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, LH = 70;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); if (band) domainBand(c, t, band);
  const pp = tonePin(p, t), r = measT(c, pp, X, 700, Math.round(area * .45), t.start || 180);
  const cw = 860, ch = Math.ceil((r.h + 170) / LH) * LH + 70, cx = (W - cw) / 2, cy = t.pos === 'top' ? 100 : t.pos === 'bottom' ? area - 80 - ch : Math.round((area - ch) / 2);
  shadowed(c, () => c.rect(cx, cy, cw, ch), pl.p, 40, 16, .35);
  c.save(); c.beginPath(); c.rect(cx, cy, cw, ch); c.clip();
  c.strokeStyle = hexA(pl.a, .35); c.lineWidth = 3;
  for (let yy = cy + 120; yy < cy + ch - 20; yy += LH) { c.beginPath(); c.moveTo(cx, yy); c.lineTo(cx + cw, yy); c.stroke(); }
  c.strokeStyle = hexA(pl.b, .85); c.lineWidth = 5; c.beginPath(); c.moveTo(cx + 96, cy); c.lineTo(cx + 96, cy + ch); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.22)'; [.22, .5, .78].forEach(f => { c.beginPath(); c.arc(cx + 44, cy + ch * f, 14, 0, 7); c.fill(); });
  c.restore();
  tapeStrip(c, W / 2, cy + 6, 190, 46, -.05, pl.b);
  putT(c, pp, X, r, cy + (ch - r.h) / 2 + 24, cx + 96 + (cw - 96) / 2);
};
LAYOUTS.whiteframe = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, top = t.pos === 'top', m = t.fm || 44;
  c.fillStyle = pl.bg; c.fillRect(0, 0, W, H); pat(c, t.pat, pl.bg, 0, 0, W, H);
  const pp = tonePin(p, t), r = measT(c, pp, X, t.tw || 860, Math.round(area * .3), t.start || 190), th = r.h + 120;
  const a = { x: m, y: top ? th : m, w: W - 2 * m, h: area - th - m };
  c.save(); c.beginPath(); c.roundRect(a.x, a.y, a.w, a.h, 28); c.clip(); photos(c, p, Object.assign({}, t, { m: 0, rc: 0 }), a); c.restore();
  c.strokeStyle = pl.a; c.lineWidth = 6; c.beginPath(); c.roundRect(a.x, a.y, a.w, a.h, 28); c.stroke();
  if (band) domainBand(c, t, band);
  putT(c, pp, X, r, (top ? 0 : area - th) + (th - r.h) / 2);
};
/* [niche, id, headline font, soft font, main colour, dark, light, accent, ink] */
const V243 = [
 ['Food & Recipes', 'fo', 'Archivo Black', 'Playfair Display', '#d1432c', '#7a1f12', '#fff8e6', '#f6c453', '#3b2a20'],
 ['Home Decor', 'hd', 'Playfair Display', 'Cormorant Garamond', '#8b5e3c', '#2b2622', '#fffaf3', '#e9d8a6', '#3b2a20'],
 ['DIY & Crafts', 'di', 'Lilita One', 'Caveat', '#0f766e', '#073b3a', '#fff7c9', '#ffd166', '#111827'],
 ['Nails', 'na', 'Fredoka', 'Great Vibes', '#ff2d8f', '#7a1040', '#ffeaf3', '#ffd1e8', '#7a1040'],
 ['Travel', 'tr', 'Oswald', 'Dancing Script', '#1d4e89', '#0b2545', '#fffaf0', '#ff9f1c', '#0b2545'],
 ['Lifestyle', 'li', 'Poppins', 'DM Serif Display', '#8a6fd1', '#3d2f66', '#fbf8ff', '#e3d8ff', '#3d2f66'],
 ['Beauty', 'be', 'Playfair Display', 'Prata', '#b8456f', '#4a1730', '#fff7fa', '#ffd1e0', '#6a1d3a'],
 ['Fashion', 'fa', 'Bodoni Moda', 'Abril Fatface', '#111111', '#111111', '#ffffff', '#ffe600', '#111111'],
 ['Fitness', 'fi', 'Anton', 'Teko', '#c6ff00', '#0b0b0b', '#ffffff', '#1e3a8a', '#0b0b0b'],
 ['Wedding', 'we', 'Cinzel', 'Cormorant Garamond', '#c9a24a', '#12203f', '#fbf6ec', '#e8d5a8', '#6b5524']
];
V243.forEach(([cat, id, hf, sf, main, dark, light, acc, ink]) => {
  const dk = lum(main) < 140, onMain = dk ? '#ffffff' : '#111111', subMain = dk ? acc : ink, tcL = dk ? main : dark;
  const subDark = lum(acc) >= 140 ? acc : light, gEnd = shade(main, -.28), gDark = lum(gEnd) < 140;
  const B = { up: false, hup: true, first: 1.25 };
  TPLS_NEW.push(
    TP(id + '-sp1', 'Side Panel', cat, 'sidepanel', Object.assign({ grid: 4, font: hf, tc: onMain, sc: subMain, side: 'right', pal: PK('#fff', main, acc, dark, light) }, B)),
    TP(id + '-sp2', 'Light Side Panel', cat, 'sidepanel', Object.assign({ grid: 3, font: sf, tc: tcL, sc: ink, side: 'left', dash: true, pal: PK('#fff', light, main, dark, light) }, B, { hup: false })),
    TP(id + '-fd1', 'Soft Fade Top', cat, 'fade', Object.assign({ grid: 1, font: hf, tc: tcL, sc: ink, fadec: '#ffffff', pal: PK('#fff', main, acc, dark, light) }, B)),
    TP(id + '-fd2', 'Dark Fade Bottom', cat, 'fade', Object.assign({ grid: 2, font: sf, tc: '#ffffff', sc: subDark, fadec: dark, fa: .92, pos: 'bottom', pal: PK('#fff', acc, acc, dark, light) }, B, { hup: false })),
    TP(id + '-nc', 'Notebook Page', cat, 'notecard', Object.assign({ grid: 4, font: hf, tc: tcL, sc: ink, pal: PK('#fff', main, acc, dark, light) }, B)),
    TP(id + '-wf1', 'Frame Caption', cat, 'whiteframe', Object.assign({ grid: 4, font: sf, tc: tcL, sc: ink, pos: 'bottom', pal: PK(light, main, acc, dark, light) }, B, { hup: false })),
    TP(id + '-wf2', 'Frame Header', cat, 'whiteframe', Object.assign({ grid: 2, font: hf, tc: tcL, sc: ink, pos: 'top', pal: PK('#ffffff', main, acc, dark, '#ffffff') }, B)),
    TP(id + '-gb', 'Gradient Band', cat, 'midband', Object.assign({ grid: 2, font: hf, tc: gDark ? '#ffffff' : '#111111', sc: gDark ? subDark : ink, grad: [main, gEnd], pal: PK('#fff', acc, acc, dark, main) }, B))
  );
});

/* ---------- v24.4: header block with a giant number, sticker label with a number badge, dark framed collage ----------
   Inspired by home-decor / craft boards (colour header + huge number + white caps title + bright stripe at the bottom) and nail boards (white sticker label with a round number badge over a dense collage).
   "headnum": a coloured header block (gradient, decorative edge) with the title; the leading number is drawn huge in the accent colour (t.numc).
   "sticker2": a white rounded sticker with a thick coloured outline; a leading number becomes a round badge on its corner (click it to edit).
   Dark framed collages use "whiteframe" with a dark background; dark overlays use "fade" with a dark fade. */
LAYOUTS.headnum = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band;
  const pp = tonePin(p, t), r = measT(c, pp, X, t.tw || 860, Math.round(area * (t.th || .36)), t.start || 230);
  const hh = r.h + (t.padv || 130), edge = t.edge || 'zigzag';
  photos(c, p, t, { x: 0, y: hh, w: W, h: area - hh });
  if (band) domainBand(c, t, band);
  const g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, pl.a); g.addColorStop(1, shade(pl.a, -.35));
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 26; c.shadowOffsetY = 10; c.fillStyle = g; c.beginPath(); blockPath(c, edge, hh); c.fill(); c.restore();
  if (t.pat) { c.save(); c.beginPath(); blockPath(c, edge, hh); c.clip(); pat(c, t.pat, pl.a, 0, 0, W, hh + 120); c.restore(); }
  putT(c, pp, X, r, (hh - r.h) / 2 + 6);
};
LAYOUTS.sticker2 = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, sn = splitNum(p), base = sn ? sn.pp : p, rd = t.round || 40;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); if (band) domainBand(c, t, band);
  if (t.veil) { c.fillStyle = hexA(t.veil, t.va || .18); c.fillRect(0, 0, W, area); }
  const pp = tonePin(base, t), r = measT(c, pp, X, t.tw || 640, Math.round(area * .34), t.start || 170);
  const lw = Math.min(W - 120, maxLine(r) + 170 + (sn ? 80 : 0)), lh = r.h + 110, lx = (W - lw) / 2;
  const ly = t.pos === 'bottom' ? area - 90 - lh : t.pos === 'top' ? 100 : Math.round((area - lh) / 2);
  c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = pl.a; c.beginPath(); c.roundRect(lx - 14, ly - 14, lw + 28, lh + 28, rd + 14); c.fill(); c.restore();
  c.fillStyle = pl.p; c.beginPath(); c.roundRect(lx, ly, lw, lh, rd); c.fill();
  if (t.pat) { c.save(); c.beginPath(); c.roundRect(lx, ly, lw, lh, rd); c.clip(); pat(c, t.pat, pl.p, lx, ly, lw, lh); c.restore(); }
  putT(c, pp, X, r, ly + (lh - r.h) / 2, W / 2 + (sn ? 45 : 0));
  if (sn) {
    p.boxes.forEach(b => { b.i += 1; });
    const rr = 106, bx = lx + 24, by = ly + 16;
    c.save(); c.translate(bx, by); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.fillStyle = pl.b; c.beginPath(); c.arc(0, 0, rr, 0, 7); c.fill();
    c.shadowColor = 'transparent'; c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, rr - 12, 0, 7); c.stroke();
    const num = sn.num.t, fs = fitText(c, num, X.f.n, rr * 1.4, 120, 40) * Math.max(.4, (sn.num.s || 1) / (t.first || 1)); c.font = X.f.w + ' ' + fs + 'px ' + X.f.s;
    c.fillStyle = sn.num.c || inkOn(pl.b); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(num, 0, fs * .36); c.restore();
    p.boxes.push({ i: 0, x: bx - rr, y: by - rr, w: rr * 2, h: rr * 2 });
  }
};
/* [niche, id, headline font, soft font, palette A [header, accent, stripe], palette B [header, accent, stripe]] */
const V244 = [
 ['Food & Recipes', 'fo', 'Archivo Black', 'Playfair Display', ['#7a1f12', '#ffd23f', '#d1432c'], ['#1f4a29', '#ffe066', '#f6c453']],
 ['Home Decor', 'hd', 'Playfair Display', 'Cormorant Garamond', ['#33402b', '#f6d77a', '#c9a27a'], ['#3b2a20', '#f3d9a6', '#8b5e3c']],
 ['DIY & Crafts', 'di', 'Lilita One', 'Caveat', ['#1a1033', '#ffd166', '#ec4899'], ['#0f766e', '#fff1a8', '#ffd166']],
 ['Nails', 'na', 'Anton', 'Great Vibes', ['#1a1014', '#ff9ecb', '#ff2d8f'], ['#1d4e89', '#ffd1e8', '#ff2d8f']],
 ['Travel', 'tr', 'Bebas Neue', 'Dancing Script', ['#0b2545', '#ffd166', '#ff9f1c'], ['#0f766e', '#fff1a8', '#ff7a00']],
 ['Lifestyle', 'li', 'Poppins', 'DM Serif Display', ['#3d2f66', '#ffe08a', '#ec4899'], ['#14342a', '#c8f2dc', '#3ac28a']],
 ['Beauty', 'be', 'Playfair Display', 'Prata', ['#4a1730', '#ffd1e0', '#e0457b'], ['#2a0f1c', '#f5e6b8', '#d4af37']],
 ['Fashion', 'fa', 'Bodoni Moda', 'Abril Fatface', ['#111111', '#ffe600', '#ff4d6d'], ['#2b2622', '#e8cfa8', '#c9a27a']],
 ['Fitness', 'fi', 'Teko', 'Anton', ['#0b0b0b', '#c6ff00', '#ff5a1f'], ['#1e3a8a', '#ffe600', '#c6ff00']],
 ['Wedding', 'we', 'Cinzel', 'Cormorant Garamond', ['#12203f', '#f5e6b8', '#d4af37'], ['#6b3f4a', '#fbe9ec', '#e8a5b3']]
];
V244.forEach(([cat, id, hf, sf, A, B]) => {
  const [hA, nA, sA] = A, [hB, nB, sB] = B, B0 = { up: false, hup: true, first: 1.9 };
  const stCol = s => lum(s) < 170 ? s : hA;                       // sticker headline colour: the stripe colour when it is dark enough
  TPLS_NEW.push(
    TP(id + '-hn1', 'Number Header', cat, 'headnum', Object.assign({ grid: 1, font: hf, tc: '#ffffff', sc: nA, numc: nA, edge: 'zigzag', dc: inkOn(sA), pal: PK('#fff', hA, nA, sA, '#fff') }, B0)),
    TP(id + '-hn3', 'Scallop Number Header', cat, 'headnum', Object.assign({ grid: 4, font: hf, tc: '#ffffff', sc: nB, numc: nB, edge: 'scallop', dc: inkOn(sB), pal: PK('#fff', hB, nB, sB, '#fff') }, B0)),
    TP(id + '-st1', 'Number Sticker', cat, 'sticker2', Object.assign({ grid: 9, font: hf, tc: stCol(sA), sc: '#111111', pos: 'top', pal: PK('#fff', sA, hA, hA, '#ffffff') }, B0, { first: 1.25 })),
    TP(id + '-st2', 'Center Sticker', cat, 'sticker2', Object.assign({ grid: 6, font: hf, tc: stCol(sB), sc: '#111111', pos: 'center', pal: PK('#fff', sB, hB, hB, '#ffffff') }, B0, { first: 1.25 })),
    TP(id + '-nf1', 'Night Frame', cat, 'whiteframe', Object.assign({ grid: 4, font: hf, tc: nA, sc: '#ffffff', pos: 'top', dc: inkOn(sA), pal: PK(hA, nA, sA, sA, hA) }, B0, { first: 1.6 })),
    TP(id + '-nf2', 'Deep Frame', cat, 'whiteframe', Object.assign({ grid: 6, font: hf, tc: '#ffffff', sc: nB, pos: 'top', dc: inkOn(sB), pal: PK(hB, nB, sB, sB, hB) }, B0, { first: 1.6 })),
    TP(id + '-ov', 'Dark Overlay Number', cat, 'fade', Object.assign({ grid: 1, font: hf, tc: '#ffffff', sc: nA, numc: nA, fadec: hA, fa: .95, dc: inkOn(sA), pal: PK('#fff', nA, nA, sA, hA) }, B0))
  );
});

/* ---------- v24.5: round photo layout + more number headers / stickers ----------
   "roundphoto": the photos fill a big circle (thick ring) on a coloured background; the title sits above or below it. */
LAYOUTS.roundphoto = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, top = t.pos !== 'bottom';
  c.fillStyle = pl.bg; c.fillRect(0, 0, W, H); pat(c, t.pat, pl.bg, 0, 0, W, H);
  const sn = splitNum(p), pp = tonePin(p, t), r = measT(c, pp, X, t.tw || 860, Math.round(area * (t.th || .28)), t.start || 200), th = r.h + 110;
  const R = Math.min(W / 2 - 70, (area - th - 60) / 2), cx = W / 2, cy = top ? th + (area - th) / 2 : (area - th) / 2;
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 34; c.shadowOffsetY = 12; c.fillStyle = pl.a; c.beginPath(); c.arc(cx, cy, R + 26, 0, 7); c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip(); cover(c, p.list[0], cx - R, cy - R, 2 * R, 2 * R); photos(c, p, Object.assign({}, t, { m: 0, rc: 0 }), { x: cx - R, y: cy - R, w: 2 * R, h: 2 * R }); c.restore();
  c.strokeStyle = pl.b; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, R + 26, 0, 7); c.stroke();
  if (band) domainBand(c, t, band);
  putT(c, pp, X, r, (top ? 0 : area - th) + (th - r.h) / 2);
};
/* extra colour themes: [niche, id, headline font, header colour, accent, stripe, light] */
const V245 = [
 ['Food & Recipes', 'fo', 'Lilita One', '#b3261e', '#ffe08a', '#2f6f3e', '#fff4e0'],
 ['Home Decor', 'hd', 'Alfa Slab One', '#3d5a3a', '#f3e2b3', '#b9824f', '#f6efe3'],
 ['DIY & Crafts', 'di', 'Archivo Black', '#7c3aed', '#ffe14d', '#22c55e', '#fdf6ff'],
 ['Nails', 'na', 'Archivo Black', '#e11d74', '#ffffff', '#1d6fa5', '#fff0f7'],
 ['Travel', 'tr', 'Anton', '#075985', '#fde68a', '#f97316', '#f0f9ff'],
 ['Lifestyle', 'li', 'Fredoka', '#0f766e', '#fde68a', '#f472b6', '#f0fdfa'],
 ['Beauty', 'be', 'Prata', '#9d174d', '#fde7ef', '#d4af37', '#fff1f5'],
 ['Fashion', 'fa', 'Anton', '#1f2937', '#fef08a', '#ef4444', '#f9fafb'],
 ['Fitness', 'fi', 'Anton', '#111827', '#bef264', '#f97316', '#f3f4f6'],
 ['Wedding', 'we', 'Cinzel', '#4a2c3a', '#f5e6b8', '#d4af37', '#fdf8f0']
];
V245.forEach(([cat, id, hf, hd, ac, st, lt]) => {
  const B0 = { up: false, hup: true, first: 1.9 };
  TPLS_NEW.push(
    TP(id + '-hw', 'Wave Number Header', cat, 'headnum', Object.assign({ grid: 2, font: hf, tc: '#ffffff', sc: ac, numc: ac, edge: 'wave', dc: inkOn(st), pal: PK('#fff', hd, ac, st, '#fff') }, B0)),
    TP(id + '-ht', 'Torn Paper Header', cat, 'headnum', Object.assign({ grid: 4, font: hf, tc: '#ffffff', sc: ac, numc: ac, edge: 'torn', pat: 'stripes', dc: inkOn(st), pal: PK('#fff', hd, ac, st, '#fff') }, B0)),
    TP(id + '-hs', 'Slant Number Header', cat, 'headnum', Object.assign({ grid: 3, font: hf, tc: '#ffffff', sc: ac, numc: ac, edge: 'slant', dc: inkOn(st), pal: PK('#fff', hd, ac, st, '#fff') }, B0)),
    TP(id + '-hf', 'Flat Big Header', cat, 'headnum', Object.assign({ grid: 6, font: hf, tc: '#ffffff', sc: ac, numc: ac, edge: 'flat', th: .46, start: 290, dc: inkOn(st), pal: PK('#fff', hd, ac, st, '#fff') }, B0, { first: 2.3 })),
    TP(id + '-rp1', 'Round Photo', cat, 'roundphoto', Object.assign({ grid: 1, font: hf, tc: hd, sc: '#333333', numc: st, pos: 'top', dc: inkOn(hd), pal: PK(lt, hd, st, hd, '#fff') }, B0, { first: 1.7 })),
    TP(id + '-rp2', 'Round Collage', cat, 'roundphoto', Object.assign({ grid: 4, font: hf, tc: ac, sc: '#ffffff', numc: ac, pos: 'bottom', dc: inkOn(st), pal: PK(hd, ac, st, st, hd) }, B0, { first: 1.7 })),
    TP(id + '-sb', 'Bottom Sticker', cat, 'sticker2', Object.assign({ grid: 6, font: hf, tc: hd, sc: '#111111', pos: 'bottom', pal: PK('#fff', hd, st, hd, '#ffffff') }, B0, { first: 1.25 })),
    TP(id + '-sc', 'Rounded Center Sticker', cat, 'sticker2', Object.assign({ grid: 4, font: hf, tc: st, sc: '#111111', pos: 'center', round: 70, veil: '#000000', va: .12, pal: PK('#fff', st, hd, hd, '#ffffff') }, B0, { first: 1.25 }))
  );
});

/* ---------- v25: bookend bars, magazine masthead, film strip + 8 more designs per niche ----------
   "bookend": the headline on a bar at the top, the smaller second line on a bar at the bottom, photos between.
   "masthead": a magazine title block (thick + thin rules, spaced capitals, small caps second line) over square photos.
   "filmstrip": photos between two black film borders with sprocket holes, the title on a light bar below. */
LAYOUTS.bookend = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, k = toneSplit(p.tokens), hasSub = k < p.tokens.length;
  const head = p.tokens.slice(0, k).map((tk, i) => Object.assign({}, tk, { up: !!t.hup || tk.up, c: (i === 0 && t.numc && isNumT(tk.t) && !tk.c) ? t.numc : tk.c }));
  const sub = p.tokens.slice(k).map((tk, i) => Object.assign({}, tk, { s: (tk.s || 1) * (t.sub || .8), c: tk.c || t.sc || null, up: !!t.subup, nl: i === 0 ? false : tk.nl }));
  const ph = Object.assign({}, p, { tokens: head }), ps = Object.assign({}, p, { tokens: sub });
  const rh = measT(c, ph, X, t.tw || 860, Math.round(area * .3), t.start || 190), rs = hasSub ? measT(c, ps, X, 880, Math.round(area * .12), 110) : null;
  const th = rh.h + 90, bh = hasSub ? rs.h + 70 : 0;
  photos(c, p, t, { x: 0, y: th, w: W, h: area - th - bh });
  c.fillStyle = pl.a; c.fillRect(0, 0, W, th); if (t.pat) pat(c, t.pat, pl.a, 0, 0, W, th); c.fillStyle = pl.p; c.fillRect(0, th - 6, W, 6);
  if (hasSub) { c.fillStyle = pl.b; c.fillRect(0, area - bh, W, bh); if (t.pat) pat(c, t.pat, pl.b, 0, area - bh, W, bh); c.fillStyle = pl.p; c.fillRect(0, area - bh, W, 6); }
  if (band) domainBand(c, t, band);
  putT(c, ph, X, rh, (th - rh.h) / 2);
  if (hasSub) { const m = p.boxes.length; putT(c, ps, X, rs, area - bh + (bh - rs.h) / 2); for (let j = m; j < p.boxes.length; j++) p.boxes[j].i += k; }
};
LAYOUTS.masthead = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, k = toneSplit(p.tokens), m = t.fm || 40;
  const toks = p.tokens.map((tk, i) => i < k ? Object.assign({}, tk, { up: true, ls: t.ls == null ? 3 : t.ls, c: (i === 0 && t.numc && isNumT(tk.t) && !tk.c) ? t.numc : tk.c })
    : Object.assign({}, tk, { s: (tk.s || 1) * (t.sub || .42), up: true, ls: 7, c: tk.c || t.sc || null, nl: i === k ? true : tk.nl }));
  const pp = Object.assign({}, p, { tokens: toks }), r = measT(c, pp, X, t.tw || 860, Math.round(area * .34), t.start || 200), th = r.h + 150;
  c.fillStyle = pl.bg; c.fillRect(0, 0, W, H); pat(c, t.pat, pl.bg, 0, 0, W, H);
  c.fillStyle = pl.a; c.fillRect(m, 36, W - 2 * m, 12); c.fillRect(m, 58, W - 2 * m, 3); c.fillRect(m, th - 14, W - 2 * m, 3); c.fillRect(m, th, W - 2 * m, 10);
  photos(c, p, t, { x: m, y: th + 24, w: W - 2 * m, h: area - th - 24 - m });
  if (band) domainBand(c, t, band);
  putT(c, pp, X, r, 62 + (th - 14 - 62 - r.h) / 2);
};
LAYOUTS.filmstrip = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, sw = 118;
  const pp = tonePin(p, t), r = measT(c, pp, X, t.tw || 860, Math.round(area * .28), t.start || 190), bh = r.h + 100;
  c.fillStyle = pl.k; c.fillRect(0, 0, W, area);
  photos(c, p, Object.assign({}, t, { gap: 10 }), { x: sw, y: 0, w: W - 2 * sw, h: area - bh });
  c.fillStyle = hexA(pl.p, .9);
  for (let y = 28; y < area - bh - 20; y += 70) for (const x of [26, W - sw + 26]) { c.beginPath(); c.roundRect(x, y, 66, 42, 9); c.fill(); }
  c.fillStyle = pl.p; c.fillRect(0, area - bh, W, bh); c.fillStyle = pl.a; c.fillRect(0, area - bh, W, 8);
  if (band) domainBand(c, t, band);
  putT(c, pp, X, r, area - bh + (bh - r.h) / 2 + 4);
};
V245.forEach(([cat, id, hf, hd, ac, st, lt], i) => {
  const B0 = { up: false, hup: true, first: 1.5 }, ink = inkOn(st), serif = i % 2 ? 'Bodoni Moda' : 'Playfair Display', stDark = lum(st) < 150;
  TPLS_NEW.push(
    TP(id + '-bk1', 'Bookend Bars', cat, 'bookend', Object.assign({ grid: 4, font: hf, tc: '#ffffff', sc: ink, numc: ac, pal: PK(lt, hd, st, hd, lt) }, B0)),
    TP(id + '-bk2', 'Bookend Bright', cat, 'bookend', Object.assign({ grid: 6, font: hf, tc: ink, sc: ac, numc: hd, pal: PK(lt, st, hd, hd, lt) }, B0)),
    TP(id + '-mh1', 'Magazine Masthead', cat, 'masthead', Object.assign({ grid: 2, font: serif, tc: hd, sc: stDark ? st : '#555555', numc: stDark ? st : hd, pal: PK(lt, hd, st, hd, lt) }, B0, { hup: false, first: 1.4 })),
    TP(id + '-mh2', 'Dark Masthead', cat, 'masthead', Object.assign({ grid: 3, font: serif, tc: ac, sc: '#ffffff', numc: '#ffffff', dc: ink, pal: PK(hd, ac, st, st, hd) }, B0, { hup: false, first: 1.4 })),
    TP(id + '-fs1', 'Film Strip', cat, 'filmstrip', Object.assign({ grid: 3, font: hf, tc: hd, sc: '#444444', numc: stDark ? st : hd, pal: PK('#fff', '#fff', st, '#141414', lt) }, B0)),
    TP(id + '-sp3', 'Bright Side Panel', cat, 'sidepanel', Object.assign({ grid: 4, font: hf, tc: '#ffffff', sc: ac, side: 'left', dc: ink, pal: PK('#fff', hd, ac, st, lt) }, B0, { first: 1.3 })),
    TP(id + '-fd3', 'Bottom Dark Fade', cat, 'fade', Object.assign({ grid: 2, font: hf, tc: '#ffffff', sc: ac, numc: ac, fadec: hd, fa: .95, pos: 'bottom', dc: ink, pal: PK('#fff', ac, ac, st, hd) }, B0)),
    TP(id + '-nc2', 'Notebook Bright', cat, 'notecard', Object.assign({ grid: 6, font: hf, tc: hd, sc: '#333333', numc: stDark ? st : hd, pos: 'bottom', pal: PK('#fff', hd, st, hd, lt) }, B0))
  );
});

/* ---------- v27: bottom / top sheet, floating tiles, chalkboard, neon night ---------- */
LAYOUTS.sheet = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, top = t.pos === 'top', R = t.round || 70;
  const pp = tonePin(p, t), r = measT(c, pp, X, t.tw || 840, Math.round(area * .3), t.start || 190), sh = r.h + 170;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); if (band) domainBand(c, t, band);
  c.save(); c.beginPath(); c.rect(0, 0, W, area); c.clip();
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 36; c.shadowOffsetY = top ? 10 : -10; c.fillStyle = pl.p; c.beginPath();
  if (top) c.roundRect(0, -R, W, sh + R, [0, 0, R, R]); else c.roundRect(0, area - sh, W, sh + R, [R, R, 0, 0]);
  c.fill(); c.restore();
  const y0 = top ? 0 : area - sh;
  c.fillStyle = hexA(pl.a, .3); c.beginPath(); c.roundRect(W / 2 - 60, top ? sh - 34 : y0 + 24, 120, 10, 5); c.fill();
  putT(c, pp, X, r, top ? 34 + (sh - 100 - r.h) / 2 : y0 + 50 + (sh - 80 - r.h) / 2);
};
LAYOUTS.tiles = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, top = t.pos !== 'bottom', m = t.fm || 44, g = t.gap == null ? 22 : t.gap, rc = t.rc || 34;
  if (t.grad) { const gr = c.createLinearGradient(0, 0, W * .4, H); gr.addColorStop(0, t.grad[0]); gr.addColorStop(1, t.grad[1]); c.fillStyle = gr; } else c.fillStyle = pl.bg;
  c.fillRect(0, 0, W, H); pat(c, t.pat, pl.bg, 0, 0, W, H);
  const pp = tonePin(p, t), r = measT(c, pp, X, t.tw || 860, Math.round(area * .3), t.start || 190), th = r.h + 110;
  const a = { x: m, y: top ? th : m, w: W - 2 * m, h: area - th - m };
  gcells(a, p.list.length, g).forEach((q, k) => {
    shadowed(c, () => c.roundRect(q.x, q.y, q.w, q.h, rc), '#ffffff', 24, 10, .28);
    clipDraw(c, () => c.roundRect(q.x, q.y, q.w, q.h, rc), () => cover(c, p.list[k], q.x, q.y, q.w, q.h));
  });
  if (band) domainBand(c, t, band);
  putT(c, pp, X, r, (top ? 0 : area - th) + (th - r.h) / 2);
};
LAYOUTS.chalk = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, m = 34;
  c.fillStyle = pl.bg; c.fillRect(0, 0, W, H);
  const rnd = rng(11); for (let i = 0; i < 2400; i++) { c.fillStyle = 'rgba(255,255,255,' + (.03 + rnd() * .05).toFixed(3) + ')'; c.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 6, 1 + rnd() * 2); }
  const pp = tonePin(p, t), r = measT(c, pp, X, t.tw || 800, Math.round(area * .3), t.start || 200), th = r.h + 130;
  const a = { x: m + 40, y: th, w: W - 2 * (m + 40), h: area - th - m - 40 };
  photos(c, p, Object.assign({}, t, { gap: 14, gc: '#f4f1e8' }), a);
  c.strokeStyle = '#f4f1e8'; c.lineWidth = 8; c.strokeRect(a.x, a.y, a.w, a.h);
  c.save(); c.strokeStyle = hexA(pl.a, .85); c.lineWidth = 4; c.setLineDash([18, 12]); c.strokeRect(m + 10, m + 10, W - 2 * (m + 10), th - 60); c.restore();
  c.strokeStyle = pl.b; c.lineWidth = 24; c.strokeRect(12, 12, W - 24, area - 12);
  if (band) domainBand(c, t, band);
  putT(c, pp, X, r, m + 10 + (th - 60 - r.h) / 2);
};
V245.forEach(([cat, id, hf, hd, ac, st, lt], i) => {
  const B0 = { up: false, hup: true, first: 1.6 }, ink = inkOn(st), stDark = lum(st) < 150, dk = shade(hd, -.55), neon = lum(ac) > 120 ? ac : st;
  const sub = stDark ? st : '#555555', num = stDark ? st : hd;
  TPLS_NEW.push(
    TP(id + '-sh1', 'Bottom Sheet', cat, 'sheet', Object.assign({ grid: 1, font: hf, tc: hd, sc: sub, numc: num, dc: '#ffffff', pal: PK('#fff', hd, st, hd, '#ffffff') }, B0)),
    TP(id + '-sh2', 'Top Sheet', cat, 'sheet', Object.assign({ grid: 4, pos: 'top', font: hf, tc: hd, sc: sub, numc: num, dc: '#ffffff', pal: PK('#fff', st, hd, hd, lt) }, B0)),
    TP(id + '-sh3', 'Round Sheet', cat, 'sheet', Object.assign({ grid: 2, round: 110, font: hf, tc: '#ffffff', sc: ac, numc: ac, dc: ink, pal: PK('#fff', ac, st, st, hd) }, B0)),
    TP(id + '-ti1', 'Floating Tiles', cat, 'tiles', Object.assign({ grid: 4, font: hf, tc: hd, sc: sub, numc: num, dc: '#ffffff', pal: PK(lt, hd, st, hd, lt) }, B0)),
    TP(id + '-ti2', 'Gradient Tiles', cat, 'tiles', Object.assign({ grid: 6, grad: [hd, shade(hd, -.35)], font: hf, tc: '#ffffff', sc: ac, numc: ac, dc: ink, pal: PK(hd, ac, st, st, hd) }, B0)),
    TP(id + '-ti3', 'Pastel Tiles', cat, 'tiles', Object.assign({ grid: 9, rc: 28, gap: 16, font: hf, tc: hd, sc: '#444444', numc: num, dc: '#ffffff', pal: PK(shade(st, .78), hd, st, hd, lt) }, B0)),
    TP(id + '-ch1', 'Chalkboard', cat, 'chalk', Object.assign({ grid: 4, font: 'Amatic SC', tc: '#f6f1e4', sc: ac, numc: ac, dc: '#f6f1e4', pal: PK(dk, ac, '#8b5e3c', '#3b2a1a', '#f4f1e8') }, B0, { first: 1.5 })),
    TP(id + '-nn1', 'Neon Night', cat, 'whiteframe', Object.assign({ grid: 3, pos: 'top', font: hf, fx: 'neon', fxo: { gl: { color: neon, v: 30 }, ol: { color: neon, v: 3 } }, tc: '#ffffff', sc: neon, numc: neon, dc: '#ffffff', pal: PK('#0b0b14', neon, neon, '#14141f', '#0b0b14') }, B0))
  );
});

/* ---------- v28: "Sticker" category: black headline with a thick white (or coloured) outline over dense photo collages ----------
   Inspired by boards where the title is a huge black sticker-style headline. "stack" = every line justified to the same width;
   "collage" + a smaller title-case last group (Decor Ideas ...); "boxlines" = one solid label box per line. */
const BS_TAIL = { up: [1, 1, 1, 0], s: [1, 1, 1, .62], nl: [0, 0, 0, 1] };
const BSP = (k, a) => PK('#fff', a || '#ffe600', a || '#ffe600', k || '#111111', '#fff');
const BS = (id, n, lay, o) => TP(id, n, 'Sticker', lay, Object.assign({ first: 1, font: 'Anton', tc: '#111111', fx: 'sticker', up: true, dc: '#ffffff', pal: BSP() }, o));
TPLS_NEW.push(
 BS('bs-st1', 'Black on White', 'stack', { grid: 6, fxo: SK('#ffffff', '#111111'), sample: '28 Best DIY Christmas Craft Ideas To Copy In 2026' }),
 BS('bs-st2', 'Black on Yellow', 'stack', { grid: 9, font: 'Archivo Black', fxo: SK('#ffe600', '#111111'), sample: 'Fall Table Decor 2026' }),
 BS('bs-st3', 'Black on Pink', 'stack', { grid: 4, fxo: SK('#ff8fc7', '#111111'), sample: '29 Trio Halloween Costumes' }),
 BS('bs-st4', 'White on Black', 'stack', { grid: 6, tc: '#ffffff', fxo: SK('#111111', '#ffffff'), sample: '27 Super Cute Coffee Station Decor Ideas' }),
 BS('bs-st5', 'Red on White', 'stack', { grid: 9, tc: '#d1232a', font: 'Archivo Black', fxo: SK('#ffffff', '#111111'), sample: '17 Super Cute Christmas Tree Decor Ideas' }),
 BS('bs-st6', 'Navy on White', 'stack', { grid: 4, tc: '#14325c', fxo: SK('#ffffff', '#14325c'), sample: '25 Stunning Jar Ideas' }),
 BS('bs-st7', 'Black on Mint', 'stack', { grid: 6, fxo: SK('#9bf0c8', '#111111'), sample: '15 Super Cute Downstairs Bathroom Decor Ideas' }),
 BS('bs-st8', 'Black on Orange', 'stack', { grid: 9, font: 'Archivo Black', fxo: SK('#ffb347', '#111111'), sample: '15 Pumpkin Crafts Ideas' }),
 BS('bs-cl1', 'Sticker Tail', 'collage', { grid: 4, up: false, first: 1.7, mix: BS_TAIL, fxo: SK('#ffffff', '#111111'), sample: '27 Best Countertop Coffee Station Decor Ideas' }),
 BS('bs-cl2', 'Sticker Tail Top', 'collage', { grid: 3, up: false, first: 1.7, font: 'Archivo Black', pos: 'top', mix: BS_TAIL, fxo: SK('#ffffff', '#111111'), sample: '23 Amazing Bathroom Countertop Decor Ideas' }),
 BS('bs-cl3', 'Yellow Tail', 'collage', { grid: 6, up: false, first: 1.7, pos: 'bottom', mix: BS_TAIL, fxo: SK('#ffe600', '#111111'), sample: '21 Easy Autumn Dough Bowl Centerpieces' }),
 BS('bs-cl4', 'Pink Number Pop', 'collage', { grid: 9, up: false, first: 1.9, mix: Object.assign({}, BS_TAIL, { c: ['#e0457b'] }), fxo: SK('#ffffff', '#111111'), sample: '13 Best Early 2000 Halloween Costumes' }),
 BS('bs-cl5', 'Blue Number Pop', 'collage', { grid: 4, up: false, first: 1.9, font: 'Archivo Black', mix: Object.assign({}, BS_TAIL, { c: ['#1d6fa5'] }), fxo: SK('#ffffff', '#111111'), sample: '18 Modern Christmas Tray Decor Ideas' }),
 BS('bs-bx1', 'White Labels', 'boxlines', { grid: 4, fx: 'none', first: 1.2, font: 'Archivo Black', br: 8, pal: PK('#fff', '#111111', '#111111', '#111111', '#ffffff'), sample: 'How To Style Around TV' }),
 BS('bs-bx2', 'Yellow Labels', 'boxlines', { grid: 6, fx: 'none', first: 1.2, br: 8, pal: PK('#fff', '#111111', '#111111', '#111111', '#ffe600'), sample: '30 Classy Fall Table Centerpieces' }),
 BS('bs-bx3', 'Black Labels', 'boxlines', { grid: 4, fx: 'none', tc: '#ffffff', first: 1.2, br: 8, pal: PK('#fff', '#ffffff', '#ffffff', '#111111', '#111111'), sample: '16 Stunning Kitchen Table Centerpieces' }),
 BS('bs-bx4', 'Pink Labels', 'boxlines', { grid: 9, fx: 'none', first: 1.2, font: 'Archivo Black', br: 8, pal: PK('#fff', '#111111', '#111111', '#111111', '#ff8fc7'), sample: '27 Themed Charcuterie Boards' })
);

/* ---------- v29: number band, paint blob, cream panel, editorial script, number stamp, serif two-colour stacks, spot variants ----------
   Inspired by: a red band across a photo grid with a huge number on the left and a hierarchy of lines on the right;
   a white paint blob over a 3x3 collage; a cream panel with a thin inner border over a 12-photo collage;
   a dark-veiled photo with an editorial mix of thin serif capitals, small spaced words and a flowing script;
   a giant outlined number over a translucent white panel; a display-serif headline in two colours with a thick white outline. */
function colGrid(a, m, g, cols) {
  const rows = Math.ceil(m / cols), ch = (a.h - g * (rows - 1)) / rows, out = [];
  for (let r = 0; r < rows; r++) { const cnt = Math.floor(m / rows) + (r < m % rows ? 1 : 0), cw = (a.w - g * (cnt - 1)) / cnt; for (let j = 0; j < cnt; j++) out.push({ x: a.x + j * (cw + g), y: a.y + r * (ch + g), w: cw, h: ch }); }
  return out;
}
LAYOUTS.numband = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band, n = p.list.length, g = 10, sn = splitNum(p), base = sn ? sn.pp : p, tk = base.tokens, m = tk.length;
  const acc = t.sc || '#ffd23f', main = X.tcol;
  const j = tk.findIndex((x, i) => i >= 2 && LIST_NOUN.test(String(x.t).replace(/[^a-z]/gi, '')));
  const tail = m < 4 ? m : (j >= 2 ? j : Math.max(2, m - 2));
  const toks = tk.map((x, i) => {
    const u = (x.s || 1) / ((!sn && i === 0 && m > 1) ? (t.first || 1) : 1);
    if (m < 3) return Object.assign({}, x, { s: 1.1 * u, c: x.c || (i ? acc : main), nl: i > 0, up: true });
    if (i === 0) return Object.assign({}, x, { s: .55 * u, c: x.c || main, nl: false, up: true });
    if (i === 1) return Object.assign({}, x, { s: 1.45 * u, c: x.c || acc, nl: true, up: true });
    if (i >= tail) return Object.assign({}, x, { s: .6 * u, c: x.c || acc, nl: i === tail, up: true });
    return Object.assign({}, x, { s: .95 * u, c: x.c || main, nl: i === 2, up: true });
  });
  const pad = 40, numW = sn ? 330 : 0, gap = sn ? 30 : 0, tw = W - 2 * pad - numW - gap;
  const pp = Object.assign({}, base, { tokens: toks }), r = measT(c, pp, X, tw, Math.round(area * .22), 130), bh = Math.max(r.h + 90, sn ? 250 : 0);
  const top = n === 1 ? 0 : Math.ceil(n / 3), by = n === 1 ? Math.round((area - bh) / 2) : Math.round((area - bh) * top / n);
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, area);
  if (n === 1) cover(c, p.list[0], 0, 0, W, area);
  else {
    const cols = k => k <= 3 ? k : (k === 4 ? 2 : 3);
    colGrid({ x: 0, y: 0, w: W, h: by - g }, top, g, cols(top)).forEach((q, k) => cover(c, p.list[k], q.x, q.y, q.w, q.h));
    colGrid({ x: 0, y: by + bh + g, w: W, h: area - by - bh - g }, n - top, g, cols(n - top)).forEach((q, k) => cover(c, p.list[top + k], q.x, q.y, q.w, q.h));
  }
  if (band) domainBand(c, t, band);
  c.fillStyle = pl.a; c.fillRect(0, by, W, bh);
  const cx = pad + numW + gap + tw / 2, ty = by + (bh - r.h) / 2;
  putT(c, pp, X, r, ty, cx);
  if (m >= 4 && tail < m) {                                   // dashed line above the small last group
    let yy = ty + p.ty;
    for (const l of r.lines) { if (l.words[0] && l.words[0].i === tail) { c.save(); c.setLineDash([14, 10]); c.strokeStyle = hexA(acc, .9); c.lineWidth = 3; c.beginPath(); c.moveTo(cx - tw / 2, yy + 4); c.lineTo(cx + tw / 2, yy + 4); c.stroke(); c.restore(); break; } yy += l.h; }
  }
  if (sn) {
    p.boxes.forEach(b => { b.i += 1; });
    const num = sn.num.t, fs = fitText(c, num, X.f.n, numW, bh * 1.1, 40) * Math.max(.4, (sn.num.s || 1) / (t.first || 1)); c.font = X.f.w + ' ' + fs + 'px ' + X.f.s;
    c.fillStyle = sn.num.c || t.nc || '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(num, pad + numW / 2, by + bh / 2 + fs * .36);
    p.boxes.push({ i: 0, x: pad, y: by + 20, w: numW, h: bh - 40 });
  }
};
function blobPath(c, cx, cy, rx, ry, seed, ex) {
  const r = rng(seed), n = 140, ph = [r() * 6.28, r() * 6.28, r() * 6.28], e = 2 / (ex || 2.6);
  for (let i = 0; i <= n; i++) {
    const a = i / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), k = 1 + .02 * Math.sin(3 * a + ph[0]) + .012 * Math.sin(5 * a + ph[1]) + .008 * Math.sin(8 * a + ph[2]);
    const x = cx + Math.sign(ca) * Math.pow(Math.abs(ca), e) * rx * k, y = cy + Math.sign(sa) * Math.pow(Math.abs(sa), e) * ry * k; if (i) c.lineTo(x, y); else c.moveTo(x, y);
  }
  c.closePath();
}
LAYOUTS.blob = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band;
  photos(c, p, Object.assign({}, t, { gap: t.gap == null ? 8 : t.gap }), { x: 0, y: 0, w: W, h: area }); if (band) domainBand(c, t, band);
  const pp = tonePin(p, t), r = measT(c, pp, X, t.tw || 600, Math.round(area * .36), t.start || 170);
  const cx = W / 2, cy = area / 2 + (t.dy || 0), rx = Math.min(W * .45, maxLine(r) / 2 * 1.1 + 70), ry = Math.min(area * .36, r.h / 2 + 118);
  c.save(); c.shadowColor = 'rgba(0,0,0,.22)'; c.shadowBlur = 26; c.fillStyle = pl.p; c.beginPath(); blobPath(c, cx, cy, rx, ry, t.seed || 5); c.fill(); c.restore();
  const oy = cy + r.h / 2 + 44, tick = Math.min(rx * .5, 200);
  c.strokeStyle = pl.a; c.fillStyle = pl.a; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx - tick, oy); c.lineTo(cx - 36, oy); c.moveTo(cx + 36, oy); c.lineTo(cx + tick, oy); c.stroke();
  c.beginPath(); c.moveTo(cx, oy + 14); c.bezierCurveTo(cx - 26, oy - 4, cx - 14, oy - 22, cx, oy - 8); c.bezierCurveTo(cx + 14, oy - 22, cx + 26, oy - 4, cx, oy + 14); c.fill();
  putT(c, pp, X, r, cy - r.h / 2 - 12);
};
LAYOUTS.panel = (c, p, o, t, X) => {
  const pl = t.pal, band = t.band === false ? 0 : 112, area = H - band;
  photos(c, p, Object.assign({}, t, { gap: t.gap == null ? 10 : t.gap }), { x: 0, y: 0, w: W, h: area }); if (band) domainBand(c, t, band);
  const pp0 = tonePin(p, t), pp = Object.assign({}, pp0, { tokens: pp0.tokens.map(tk => Object.assign({}, tk, { ls: t.ls == null ? 3 : t.ls })) });
  const pw = Math.round(W * (t.pw || .74)), r = measT(c, pp, X, pw - 150, Math.round(area * .62), t.start || 150), ph = r.h + 170, px = (W - pw) / 2, py = Math.round((area - ph) / 2) + (t.dy || 0);
  shadowed(c, () => c.rect(px, py, pw, ph), pl.p, 34, 14, .3);
  c.strokeStyle = hexA(pl.a, .9); c.lineWidth = 3; c.strokeRect(px + 24, py + 24, pw - 48, ph - 48);
  if (t.dbl) { c.lineWidth = 1.5; c.strokeRect(px + 36, py + 36, pw - 72, ph - 72); }
  putT(c, pp, X, r, py + (ph - r.h) / 2);
};
const CONN_RE = /^(of|a|an|the|for|to|with|in|on|at|by|and|your|you|my|our|from|that|this|are|is)$/i;
LAYOUTS.editorial = (c, p, o, t, X) => {
  const band = t.band === false ? 0 : 112, area = H - band;
  photos(c, p, t, { x: 0, y: 0, w: W, h: area });
  c.fillStyle = hexA(t.veil || '#2a1f16', t.va == null ? .38 : t.va); c.fillRect(0, 0, W, area);
  if (band) domainBand(c, t, band);
  const F1 = FONTS[fontIdx(t.f1 || t.font)] || FONTS[0], F2 = FONTS[fontIdx(t.f2 || 'Great Vibes')] || FONTS[0];
  const tk = p.tokens, n = tk.length, st = n > 1 && tk[0] && isNumT(tk[0].t) ? 1 : 0, role = new Array(n).fill('main');
  if (n - st >= 3) for (let i = st + 1; i < n - 1; i++) role[i] = CONN_RE.test(tk[i].t) ? 'conn' : 'script';
  if (st) role[0] = 'num';
  const toks = tk.map((x, i) => {
    const k = role[i], o2 = {}, mine = x.fi == null, u = (x.s || 1) / (i === 0 && n > 1 ? (t.first || 1) : 1);
    if (k === 'num') { o2.s = 2.5 * u; o2.up = false; if (mine) { o2.ff = F1.s; o2.fw = F1.w; } }
    else if (k === 'conn') { o2.s = .34 * u; o2.up = true; o2.ls = 8; if (mine) { o2.ff = F1.s; o2.fw = F1.w; } }
    else if (k === 'script') { o2.s = 1.4 * u; o2.up = false; o2.ls = 0; if (mine) { o2.ff = F2.s; o2.fw = F2.w; } if (t.sc && !x.c) o2.c = t.sc; }
    else { o2.s = u; o2.up = true; o2.ls = t.ls == null ? 2 : t.ls; if (mine) { o2.ff = F1.s; o2.fw = F1.w; } }
    o2.nl = i > 0 && role[i - 1] !== k;
    return Object.assign({}, x, o2);
  });
  const pp = Object.assign({}, p, { tokens: toks }), r = measT(c, pp, X, t.tw || 860, Math.round(area * .84), t.start || 170);
  putT(c, pp, X, r, (area - r.h) / 2);
};
LAYOUTS.numstamp = (c, p, o, t, X) => {
  const band = t.band === false ? 0 : 112, area = H - band, sn = splitNum(p);
  photos(c, p, t, { x: 0, y: 0, w: W, h: area }); if (band) domainBand(c, t, band);
  const nfx = mkFx('sticker', { ol: { color: t.ncol || '#ffffff', v: 22 }, sh: { v: 10 } });
  const toks = p.tokens.map((tk, i) => i === 0 && sn ? Object.assign({}, tk, { s: (t.ns || 3.1) * (tk.s || 1) / (t.first || 1), fx: nfx, nl: true, up: false }) : Object.assign({}, tk, { up: true, nl: (sn && i === 1) ? true : tk.nl }));
  const pp = Object.assign({}, p, { tokens: toks }), r = measT(c, pp, X, t.tw || 880, Math.round(area * .8), t.start || 170), y = (area - r.h) / 2 + (t.dy || 0);
  const l0 = sn && r.lines.length > 1 ? r.lines[0].h * .6 : 0;
  c.fillStyle = hexA(t.pc || '#ffffff', t.pa == null ? .7 : t.pa); c.fillRect(30, y + l0 - 20, W - 60, r.h - l0 + 40);
  putT(c, pp, X, r, y);
};
const SERIFS = ['Playfair Display', 'Cormorant Garamond', 'Bodoni Moda', 'Cinzel', 'Prata', 'DM Serif Display', 'Marcellus', 'Lora', 'Abril Fatface', 'Cormorant'];
const SCRIPTS = ['Great Vibes', 'Dancing Script', 'Allura', 'Sacramento', 'Parisienne', 'Satisfy', 'Yellowtail', 'Playball', 'Cookie', 'Tangerine'];
V245.forEach(([cat, id, hf, hd, ac, st, lt], i) => {
  const serif = SERIFS[i % SERIFS.length], script = SCRIPTS[i % SCRIPTS.length], dk = shade(hd, -.45), stDark = lum(st) < 150, num = stDark ? st : hd;
  TPLS_NEW.push(
    TP(id + '-nb1', 'Number Band', cat, 'numband', { grid: 6, font: hf, tc: '#ffffff', sc: '#ffd23f', up: false, first: 1, dc: '#ffffff', pal: PK('#fff', hd, ac, dk, '#fff') }),
    TP(id + '-nb2', 'Number Band Bright', cat, 'numband', { grid: 9, font: hf, tc: stDark ? '#ffffff' : '#111111', sc: stDark ? '#ffe14d' : hd, up: false, first: 1, dc: '#ffffff', pal: PK('#fff', st, ac, dk, '#fff') }),
    TP(id + '-bl1', 'Paint Blob', cat, 'blob', { grid: 9, font: hf, tc: hd, sc: stDark ? st : '#555555', numc: num, up: false, hup: true, first: 1.5, seed: 5, dc: '#ffffff', pal: PK('#fff', stDark ? st : hd, ac, hd, '#fbf8f0') }),
    TP(id + '-bl2', 'Paint Blob Serif', cat, 'blob', { grid: 12, font: serif, tc: hd, sc: '#555555', numc: num, up: false, hup: false, first: 1.4, seed: 9, dc: '#ffffff', pal: PK('#fff', hd, ac, hd, '#ffffff') }),
    TP(id + '-pn1', 'Cream Panel', cat, 'panel', { grid: 12, font: serif, tc: '#1a1a1a', sc: '#444444', numc: '#1a1a1a', up: false, hup: true, first: 1.2, dc: '#ffffff', pal: PK('#fff', '#1a1a1a', '#1a1a1a', '#111111', '#f4f1ea') }),
    TP(id + '-pn2', 'Double Line Panel', cat, 'panel', { grid: 9, font: serif, dbl: true, tc: hd, sc: stDark ? st : '#555555', numc: num, up: false, hup: true, first: 1.2, dc: '#ffffff', pal: PK('#fff', hd, hd, hd, lt) }),
    TP(id + '-ed1', 'Editorial Script', cat, 'editorial', { grid: 1, font: serif, f1: serif, f2: script, fx: 'shadow', tc: '#f6efe3', sc: '#ffffff', up: false, first: 1, veil: '#2a1f16', va: .38, dc: '#f6efe3', pal: PK('#fff', '#fff', '#fff', '#2a1f16', '#fff') }),
    TP(id + '-ed2', 'Editorial Light', cat, 'editorial', { grid: 2, font: serif, f1: serif, f2: script, tc: '#2a1f16', sc: hd, up: false, first: 1, veil: '#ffffff', va: .6, dc: '#ffffff', pal: PK('#fff', '#fff', '#fff', '#2a1f16', '#fff') }),
    TP(id + '-spa', 'Spot Serif', cat, 'spot', { grid: 2, font: serif, tc: '#ffffff', first: 1.9, va: .34, up: true, dc: '#ffffff', pal: PK('#fff', st, st, dk, '#fff') }),
    TP(id + '-spb', 'Spot Frame', cat, 'spot', { grid: 4, font: serif, tc: '#ffffff', first: 1.9, va: .38, up: true, dc: '#ffffff', pal: PK('#fff', '#ffffff', ac, dk, '#fff') }),
    TP(id + '-ns', 'Number Stamp', cat, 'numstamp', { grid: 2, font: 'Anton', tc: '#111111', up: true, first: 1, ncol: '#ffffff', dc: '#ffffff', pal: PK('#fff', '#fff', '#fff', hd, '#fff') })
  );
});
/* the "Sticker" category: display-serif two-colour stacks (thick white outline), black / white alternating bars with the number next to the first word, number stamps */
TPLS_NEW.push(
 BS('bs-sr1', 'Red & Black Serif', 'stack', { grid: 1, font: 'Abril Fatface', tc: '#8b0a12', mix: { c: ['#111111', '#8b0a12', '#8b0a12', '#111111'] }, fxo: { ol: { color: '#ffffff', v: 14 } }, pal: BSP('#000000'), sample: '30+ Christmas Tree Ideas 2026' }),
 BS('bs-sr2', 'Green & Black Serif', 'stack', { grid: 1, font: 'DM Serif Display', tc: '#1f4a29', mix: { c: ['#111111', '#1f4a29', '#1f4a29', '#111111'] }, fxo: { ol: { color: '#ffffff', v: 14 } }, pal: BSP('#000000'), sample: 'Kitchen Island Pendant Lights Tips' }),
 BS('bs-sr3', 'Navy & Red Serif', 'stack', { grid: 2, font: 'Yeseva One', tc: '#14325c', mix: { c: ['#c0262d', '#14325c', '#14325c', '#c0262d'] }, fxo: { ol: { color: '#ffffff', v: 14 } }, pal: BSP('#000000'), sample: '20 Christmas Mantel Ideas 2026' }),
 BS('bs-sr4', 'Brown & Black Serif', 'stack', { grid: 4, font: 'Rozha One', tc: '#7a3e12', mix: { c: ['#111111', '#7a3e12', '#7a3e12', '#111111'] }, fxo: { ol: { color: '#ffffff', v: 14 } }, pal: BSP('#000000'), sample: '27 Cozy Thanksgiving Table Decor Ideas 2026' }),
 BS('bs-bj1', 'Bars Black White', 'stripes', { grid: 4, join: true, fx: 'none', tc: '#ffffff', first: 1.9, pal: PK('#fff', '#111111', '#ffffff', '#111111', '#ffffff'), sample: '20 Prettiest Homemade Christmas Decor That Looks Expensive' }),
 BS('bs-bj2', 'Bars Heavy', 'stripes', { grid: 6, join: true, fx: 'none', font: 'Archivo Black', tc: '#ffffff', first: 1.8, pal: PK('#fff', '#111111', '#ffffff', '#111111', '#ffffff'), sample: '15 Cozy Fall Porch Decor Ideas That Look Expensive' }),
 BS('bs-bj3', 'Bars Black Yellow', 'stripes', { grid: 4, join: true, fx: 'none', tc: '#ffffff', first: 1.9, pal: PK('#fff', '#111111', '#ffe600', '#111111', '#ffe600'), sample: '25 Easy Dollar Tree Crafts To Make At Home' }),
 BS('bs-bj4', 'Bars Navy', 'stripes', { grid: 9, join: true, fx: 'none', tc: '#ffffff', first: 1.8, pal: PK('#fff', '#14325c', '#ffffff', '#14325c', '#ffffff'), sample: '18 Best Beach Vacation Spots For Families' }),
 BS('bs-bj5', 'Bars Red', 'stripes', { grid: 4, join: true, fx: 'none', font: 'Archivo Black', tc: '#ffffff', first: 1.8, pal: PK('#fff', '#b3261e', '#ffffff', '#b3261e', '#ffffff'), sample: '12 Easy Dinner Recipes For Busy Weeknights' }),
 BS('bs-bj6', 'Bars Green', 'stripes', { grid: 6, join: true, fx: 'none', tc: '#ffffff', first: 1.9, pal: PK('#fff', '#1f4a29', '#ffffff', '#1f4a29', '#ffffff'), sample: '15 Simple Macrame Christmas Ornament Ideas For Beginners' }),
 BS('bs-ns1', 'Number Stamp', 'numstamp', { grid: 2, fx: 'none', ncol: '#ffffff', sample: '17 Death To My 20s Party Ideas' }),
 BS('bs-ns2', 'Number Stamp Yellow', 'numstamp', { grid: 4, fx: 'none', ncol: '#ffe600', pc: '#ffffff', sample: '25 Stunning Jar Ideas For Fall' })
);

/* ---------- v15: make sure every niche has designs for every grid size (1, 2, 3, 4, 6, 9, 12) ----------
   Missing combinations are filled with the same looks re-gridded, so the "grid" filter always shows something. */
(function () {
  const GRIDS = [1, 2, 3, 4, 6, 9, 12], MIN = 3;
  const PREF = ['collage', 'boxlines', 'numbadge', 'tapelines', 'frame', 'corner', 'oval', 'block', 'ribbon', 'card', 'spot', 'diag', 'scrap', 'arch', 'circle', 'stack', 'stripes', 'cloud', 'brush'];
  const base = TPLS_NEW.slice(), cats = [...new Set(base.map(t => t.cat))];
  const ok = (t, g) => !(t.lay === 'arch' && g > 6) && !(t.lay === 'numbadge' && g > 9);
  cats.forEach(c => {
    const mine = base.filter(t => t.cat === c);
    GRIDS.forEach(g => {
      const have = () => TPLS_NEW.filter(t => t.cat === c && t.grid === g);
      if (have().length >= MIN) return;
      const used = new Set(have().map(t => t.lay));
      const cand = mine.filter(t => t.grid !== g && ok(t, g)).sort((a, b) => PREF.indexOf(a.lay) - PREF.indexOf(b.lay));
      [true, false].forEach(distinct => cand.forEach(t => {
        if (have().length >= MIN) return;
        if (TPLS_NEW.some(x => x.id === t.id + '-g' + g)) return;
        if (distinct && used.has(t.lay)) return;
        used.add(t.lay);
        TPLS_NEW.push(Object.assign({}, t, { id: t.id + '-g' + g, n: t.n + ' ' + g, grid: g }));
      }));
    });
  });
})();


/* ---------- v26: "Moments" (holidays and seasons) ----------
   12 moments x 15 designs (two or three for every photo count 1 to 12), each with its own colours, font and a subtle motif pattern
   (snowflakes, eggs, plaid, bats, stars, flowers, confetti, clovers, sun, leaves, hearts) drawn on the coloured surfaces. */
const MOTIFS = {
  snow: (c, x, y, r) => { c.lineWidth = Math.max(2, r / 5); c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } },
  hearts: (c, x, y, r) => { c.beginPath(); c.moveTo(x, y + r * .9); c.bezierCurveTo(x - r * 1.5, y - r * .1, x - r * .7, y - r * 1.1, x, y - r * .4); c.bezierCurveTo(x + r * .7, y - r * 1.1, x + r * 1.5, y - r * .1, x, y + r * .9); c.fill(); },
  stars: (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); },
  clover: (c, x, y, r) => { [[0, -.5], [-.5, .25], [.5, .25]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a * r, y + b * r, r * .55, 0, 7); c.fill(); }); c.lineWidth = Math.max(2, r / 5); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + r * .2); c.lineTo(x + r * .3, y + r * 1.1); c.stroke(); },
  flowers: (c, x, y, r) => { for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; c.beginPath(); c.arc(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .42, 0, 7); c.fill(); } },
  sun: (c, x, y, r) => { c.beginPath(); c.arc(x, y, r * .45, 0, 7); c.fill(); c.lineWidth = Math.max(2, r / 6); c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7); c.lineTo(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05); c.stroke(); } },
  leaf: (c, x, y, r) => { c.beginPath(); c.ellipse(x, y, r * .5, r, 0, 0, 7); c.fill(); c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + r); c.lineTo(x, y + r * 1.35); c.stroke(); },
  egg: (c, x, y, r) => { c.beginPath(); c.ellipse(x, y, r * .72, r, 0, 0, 7); c.fill(); },
  bats: (c, x, y, r) => { c.beginPath(); c.moveTo(x, y + r * .25); c.quadraticCurveTo(x - r * .5, y - r * .9, x - r * 1.3, y - r * .3); c.quadraticCurveTo(x - r * .9, y + r * .1, x - r * .6, y + r * .05); c.quadraticCurveTo(x - r * .3, y + r * .5, x, y + r * .3); c.quadraticCurveTo(x + r * .3, y + r * .5, x + r * .6, y + r * .05); c.quadraticCurveTo(x + r * .9, y + r * .1, x + r * 1.3, y - r * .3); c.quadraticCurveTo(x + r * .5, y - r * .9, x, y + r * .25); c.fill(); },
  confetti: (c, x, y, r, col, hsh) => { if (hsh % 3 === 0) { c.beginPath(); c.arc(x, y, r * .5, 0, 7); c.fill(); } else c.fillRect(x - r, y - r * .35, r * 2, r * .7); },
  plaid: null
};
/* called by pat() for the motif kinds: the pattern is drawn in the colour that contrasts with the surface, very soft */
function patMotif(c, kind, ink, x, y, w, h) {
  const dark = lum(ink) < 140, col = hexA(ink, dark ? .1 : .14);
  c.save(); c.fillStyle = col; c.strokeStyle = col;
  if (kind === 'plaid') {
    for (let xx = x; xx < x + w; xx += 100) c.fillRect(xx, y, 34, h);
    c.fillStyle = hexA(ink, dark ? .07 : .1); for (let yy = y; yy < y + h; yy += 100) c.fillRect(x, yy, w, 34);
  } else {
    const fn = MOTIFS[kind], r = kind === 'confetti' ? 9 : 20, step = r * 3.6, free = ['snow', 'stars', 'leaf', 'confetti', 'sun', 'flowers'].includes(kind);
    for (let j = 0, yy = y + step * .6; yy < y + h + step; yy += step, j++) for (let xx = x + (j % 2 ? step * .5 : 0) + step * .4; xx < x + w + step; xx += step) {
      const hsh = ((Math.floor(xx) * 73856093) ^ (Math.floor(yy) * 19349663)) >>> 0, ang = (hsh % 628) / 100;
      c.save(); c.translate(xx + ((hsh >> 3) % 17) - 8, yy + ((hsh >> 5) % 17) - 8); c.rotate(free ? ang : (ang % 0.8) - 0.4); fn(c, 0, 0, r, col, hsh); c.restore();
    }
  }
  c.restore();
}
const MOMENT_LIST = ['Christmas', 'Easter', "Father's Day", 'Halloween', 'Independence Day', 'Memorial Day', "Mother's Day", "New Year's Eve", "St Patrick's Day", 'Summer', 'Thanksgiving', "Valentine's Day"];
/* [moment, id, headline font, header colour, accent, stripe, light, motif, sample title] */
const MOMENTS = [
 ['Christmas', 'xm', 'Lilita One', '#0f4c2e', '#f5d76e', '#c0392b', '#fff8f0', 'snow', '20 Easy Christmas Cookie Recipes For The Holidays'],
 ['Easter', 'ea', 'Fredoka', '#7c5cbf', '#ffe28a', '#f78fb3', '#fffaf0', 'egg', '15 Cute Easter Basket Ideas To Make This Year'],
 ["Father's Day", 'fd', 'Oswald', '#1f3a5f', '#e8c872', '#b5651d', '#f4efe6', 'plaid', "12 Thoughtful Father's Day Gift Ideas He Will Love"],
 ['Halloween', 'ha', 'Bangers', '#1a1025', '#ff8c1a', '#7c3aed', '#fff4e0', 'bats', '25 Spooky Halloween Decor Ideas For Your Porch'],
 ['Independence Day', 'id', 'Anton', '#14325c', '#ffffff', '#c0262d', '#f5f7fb', 'stars', '15 Patriotic 4th Of July Recipes For A Crowd'],
 ['Memorial Day', 'md', 'Alfa Slab One', '#1f2a44', '#e8e8e8', '#b3262d', '#f4f4f0', 'stars', '15 Easy Memorial Day Cookout Ideas'],
 ["Mother's Day", 'mo', 'Playfair Display', '#b83b6b', '#ffe3ec', '#f4a6c0', '#fff4f7', 'flowers', "18 Sweet Mother's Day Brunch Ideas She Will Love"],
 ["New Year's Eve", 'ny', 'Bodoni Moda', '#0d0d14', '#f5d76e', '#c9a227', '#f6f1e4', 'confetti', "10 Fun New Year's Eve Party Ideas"],
 ["St Patrick's Day", 'sp', 'Lilita One', '#136f3a', '#ffe27a', '#0b4a25', '#f0fff4', 'clover', "12 Lucky St Patrick's Day Treats To Make"],
 ['Summer', 'su', 'Fredoka', '#0891b2', '#fde047', '#fb7185', '#fffbea', 'sun', '20 Refreshing Summer Drink Recipes To Cool Off'],
 ['Thanksgiving', 'tg', 'Alfa Slab One', '#7a3e12', '#f6b73c', '#b5400f', '#fff4e0', 'leaf', '15 Cozy Thanksgiving Table Ideas For Fall'],
 ["Valentine's Day", 'vd', 'Playfair Display', '#9b1239', '#ffd1dc', '#ff5c8a', '#fff1f5', 'hearts', "15 Romantic Valentine's Day Dinner Ideas"]
];
MOMENTS.forEach(([mom, id, hf, hd, ac, st, lt, pt, sample]) => {
  const ink = inkOn(st), stDark = lum(st) < 150, serif = 'Playfair Display';
  const mk = (code, name, lay, o) => TP('mo-' + id + '-' + code, mom + ' ' + name, 'Moments', lay, Object.assign({ moment: mom, sample, font: hf, tc: '#ffffff', sc: ac, numc: ac, dc: ink, up: false, hup: true, first: 1.7, pat: pt }, o));
  const lightTxt = { tc: hd, sc: stDark ? st : '#555555', numc: stDark ? st : hd, dc: '#ffffff' };
  TPLS_NEW.push(
    mk('h1', 'Number Header', 'headnum', { grid: 1, edge: 'zigzag', first: 1.9, pal: PK('#fff', hd, ac, st, '#fff') }),
    mk('m1', 'Masthead', 'masthead', Object.assign({ grid: 1, font: serif, hup: false, first: 1.4, pal: PK(lt, hd, st, hd, lt) }, lightTxt)),
    mk('r1', 'Round Photo', 'roundphoto', Object.assign({ grid: 1, pos: 'top', first: 1.7, pal: PK(lt, hd, st, hd, '#fff') }, lightTxt, { sc: '#333333' })),
    mk('b2', 'Bookend Bars', 'bookend', { grid: 2, sc: ink, numc: ac, dc: '#ffffff', first: 1.5, pal: PK(lt, hd, st, hd, lt) }),
    mk('w2', 'Light Frame', 'whiteframe', Object.assign({ grid: 2, pos: 'bottom', font: serif, hup: false, first: 1.5, pal: PK(lt, hd, st, hd, lt) }, lightTxt)),
    mk('w3', 'Night Frame', 'whiteframe', { grid: 3, pos: 'top', tc: ac, sc: '#ffffff', first: 1.6, pal: PK(hd, ac, st, st, hd) }),
    mk('s3', 'Side Panel', 'sidepanel', { grid: 3, side: 'right', first: 1.3, pal: PK('#fff', hd, ac, st, lt) }),
    mk('h4', 'Scallop Header', 'headnum', { grid: 4, edge: 'scallop', first: 1.9, pal: PK('#fff', hd, ac, st, '#fff') }),
    mk('f4', 'Dark Fade', 'fade', { grid: 4, pos: 'top', fadec: hd, fa: .95, first: 1.7, pat: null, pal: PK('#fff', ac, ac, st, hd) }),
    mk('h6', 'Big Header', 'headnum', { grid: 6, edge: 'flat', th: .46, start: 290, first: 2.3, pal: PK('#fff', hd, ac, st, '#fff') }),
    mk('x6', 'Center Sticker', 'sticker2', { grid: 6, tc: stDark ? st : hd, sc: '#111111', pos: 'center', pat: null, dc: '#ffffff', first: 1.25, pal: PK('#fff', st, hd, hd, '#ffffff') }),
    mk('x9', 'Number Sticker', 'sticker2', { grid: 9, tc: stDark ? st : hd, sc: '#111111', pos: 'top', pat: null, dc: '#ffffff', first: 1.25, pal: PK('#fff', hd, st, hd, '#ffffff') }),
    mk('b9', 'Bright Bookend', 'bookend', { grid: 9, tc: ink, sc: ac, numc: hd, dc: '#ffffff', first: 1.5, pal: PK(lt, st, hd, hd, lt) }),
    mk('b12', 'Band 12', 'midband', Object.assign({ grid: 12, first: 1.25, pal: PK('#fff', hd, st, hd, lt) }, lightTxt)),
    mk('x12', 'Round Sticker 12', 'sticker2', { grid: 12, tc: stDark ? st : hd, sc: '#111111', pos: 'center', round: 70, veil: '#000000', va: .12, pat: null, dc: '#ffffff', first: 1.25, pal: PK('#fff', st, hd, hd, '#ffffff') })
  );
});


/* v28: two sticker-headline designs for every moment (outline in the moment's accent colour when it is light enough) */
MOMENTS.forEach(([mom, id, hf, hd, ac, st, lt, pt, sample]) => {
  const ol = lum(ac) > 150 ? ac : '#ffffff';
  const mk = (code, name, lay, o) => TP('mo-' + id + '-' + code, mom + ' ' + name, 'Moments', lay, Object.assign({ moment: mom, sample, first: 1, font: 'Anton', tc: '#111111', fx: 'sticker', up: true, dc: '#ffffff', pal: PK('#fff', ac, ac, hd, '#fff') }, o));
  TPLS_NEW.push(
    mk('s9', 'Bold Sticker', 'stack', { grid: 9, fxo: SK(ol, '#111111') }),
    mk('s4', 'Sticker Tail', 'collage', { grid: 4, up: false, first: 1.7, mix: BS_TAIL, fxo: SK(ol, '#111111') })
  );
});
