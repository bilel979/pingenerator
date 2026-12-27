/* collage.js - outfit-board / flat-lay collage ("Flat Lay" templates).
   Best with cut-out product pictures (transparent PNG, see cutout.js). Pictures that still have a white background are drawn with
   "multiply" so the white disappears on any light background. Only the title and the domain are written (like the other templates).
   Uses helpers from index.html (lay, drawRich, titleBox, FONTS, fontIdx, firstScale) and LAYOUTS from templates.js. */

/* where the items go: x y w h as fractions of the pin. The first n slots are used (n = number of images, up to 9). */
const FLAT_MASTER = [
  [.02, .24, .45, .69],    // 0 tall piece (jeans, dress)
  [.28, .07, .34, .38],    // 1 big top (cardigan)
  [.06, .02, .24, .25],    // 2 top
  [.62, .36, .36, .27],    // 3 bag
  [.46, .60, .42, .16],    // 4 shoes
  [.48, .75, .30, .17],    // 5 cap
  [.62, .22, .34, .095],   // 6 sunglasses
  [.78, .78, .19, .10],    // 7 hair clip
  [.80, .30, .14, .08]     // 8 earrings
];
const FLAT_ZONE_TOPRIGHT = [.62, .025, .35, .16];
const FLAT_SMALL = {
  1: { s: [[.10, .20, .80, .66]], z: [.10, .03, .80, .15] },
  2: { s: [[.03, .22, .52, .68], [.46, .34, .50, .52]], z: [.10, .03, .80, .15] },
  3: { s: [[.03, .22, .46, .70], [.42, .20, .55, .36], [.46, .58, .50, .32]], z: [.50, .03, .46, .15] },
  4: { s: [[.02, .22, .44, .70], [.40, .20, .56, .30], [.44, .52, .30, .22], [.50, .72, .46, .20]], z: [.50, .03, .46, .15] },
  5: { s: [[.02, .22, .44, .70], [.30, .20, .66, .30], [.48, .50, .48, .18], [.46, .68, .28, .23], [.76, .70, .20, .20]], z: [.34, .03, .62, .15] }
};

function flatPlan(n, flip) {
  n = Math.max(1, Math.min(9, n));
  let slots, zone;
  if (n <= 5) { slots = FLAT_SMALL[n].s.map(a => a.slice()); zone = FLAT_SMALL[n].z.slice(); }
  else { slots = FLAT_MASTER.slice(0, n).map(a => a.slice()); zone = FLAT_ZONE_TOPRIGHT.slice(); }
  if (flip) { slots.forEach(a => { a[0] = 1 - a[0] - a[2]; }); zone[0] = 1 - zone[0] - zone[2]; }
  const REF = 1.5, g = 1 + Math.max(0, H / W - REF) * 0.4;       // reference board is 2:3; a 9:16 pin gets slightly bigger items
  const item = a => { const w = a[2] * W * g, h = a[3] * W * REF * g, cx = (a[0] + a[2] / 2) * W, cy = (0.01 + (a[1] + a[3] / 2) * 0.955) * H; const m = 14; return { x: Math.max(m, Math.min(W - m - w, cx - w / 2)), y: Math.max(m, Math.min(H - 130 - h, cy - h / 2)), w, h }; };
  const box = a => ({ x: a[0] * W, y: (0.01 + a[1] * 0.955) * H, w: a[2] * W, h: a[3] * 0.955 * H });
  return { slots: slots.map(item), zone: box(zone) };
}

/* give every slot the picture that fills it best: start by shape, then swap pairs while the total picture area grows */
function flatAssign(items, slots) {
  const dim = im => [im.naturalWidth || im.width || 1, im.naturalHeight || im.height || 1];
  const gain = (ii, si) => { const [iw, ih] = dim(items[ii]), r = slots[si], k = Math.min(r.w / iw, r.h / ih); return iw * ih * k * k; };
  const order = slots.map((s, i) => i).sort((a, b) => slots[b].w * slots[b].h - slots[a].w * slots[a].h);
  const left = items.map((_, i) => i), res = new Array(slots.length);
  order.forEach(si => {
    const sa = slots[si].w / slots[si].h;
    let best = left[0], bd = 1e9;
    left.forEach(ii => { const [iw, ih] = dim(items[ii]), d = Math.abs(Math.log(iw / ih / sa)); if (d < bd) { bd = d; best = ii; } });
    res[si] = best; left.splice(left.indexOf(best), 1);
  });
  for (let pass = 0, again = true; again && pass < 20; pass++) {
    again = false;
    for (let a = 0; a < res.length; a++) for (let b = a + 1; b < res.length; b++) {
      if (gain(res[a], a) + gain(res[b], b) < gain(res[b], a) + gain(res[a], b) - 1) { const t = res[a]; res[a] = res[b]; res[b] = t; again = true; }
    }
  }
  return res;
}

function flatHeart(c, x, y, s, col) {
  c.save(); c.strokeStyle = col; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath();
  c.moveTo(x, y + s * .55); c.bezierCurveTo(x - s * 1.2, y - s * .2, x - s * .5, y - s, x, y - s * .35);
  c.bezierCurveTo(x + s * .5, y - s, x + s * 1.2, y - s * .2, x, y + s * .55); c.stroke(); c.restore();
}
function flatSpark(c, x, y, s, col) {
  c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s);
  c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); c.restore();
}

LAYOUTS.flatlay = (c, p, o, t, X) => {
  /* background */
  c.fillStyle = t.bg || '#f3eee8'; c.fillRect(0, 0, W, H);
  if (t.tex === 'kraft') {
    let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 3200; i++) { c.fillStyle = r() < .5 ? 'rgba(80,50,20,.07)' : 'rgba(255,255,255,.16)'; c.fillRect(r() * W, r() * H, 2 + r() * 3, 1 + r() * 2); }
  }
  if (t.frame) { c.strokeStyle = t.frame; c.lineWidth = 3; c.strokeRect(26, 26, W - 52, H - 190); c.lineWidth = 1.5; c.strokeRect(40, 40, W - 80, H - 218); }
  /* pictures */
  const items = p.list.slice(0, 9).filter(Boolean), plan = flatPlan(items.length, t.flip);
  const pick = flatAssign(items, plan.slots);
  const zOrder = items.length >= 6 ? [1, 2, 0, 3, 4, 5, 6, 7, 8] : plan.slots.map((s, i) => i);
  zOrder.forEach(si => {
    if (si >= plan.slots.length) return;
    const im = items[pick[si]], r = plan.slots[si];
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    if (!iw || !ih) return;
    const k = Math.min(r.w / iw, r.h / ih), dw = iw * k, dh = ih * k;
    c.save();
    if (!im.__cut) c.globalCompositeOperation = 'multiply';
    else if (t.sh !== false) { c.shadowColor = 'rgba(0,0,0,.20)'; c.shadowBlur = 16; c.shadowOffsetY = 7; }
    c.drawImage(im, r.x + (r.w - dw) / 2, r.y + (r.h - dh) / 2, dw, dh);
    c.restore();
  });
  /* title: first word in a script font, the rest in small spaced capitals */
  const F1 = FONTS[fontIdx(t.f1 || t.font)] || FONTS[0], F2 = FONTS[fontIdx(t.f2 || 'Cormorant Garamond')] || FONTS[0];
  const base = p.tokens.length > 1 ? (t.first || firstScale || 1) : 1;
  const toks = p.tokens.map((tk, i) => i === 0
    ? Object.assign({}, tk, { ff: F1.s, fw: F1.w, up: false, ls: 0, s: (tk.s || 1) / base })
    : Object.assign({}, tk, { ff: F2.s, fw: F2.w, up: true, ls: t.ls == null ? 2.5 : t.ls, s: 0.26 * (tk.s || 1), nl: i === 1 ? true : tk.nl }));
  const pp = Object.assign({}, p, { tokens: toks }), z = plan.zone;
  const r = lay(c, pp, F1.s, z.w, z.h, 150, false);
  drawRich(c, r, pp, z.y + (z.h - r.h) / 2, X.tcol, z.x + z.w / 2, 'center');
  const b = titleBox(p);
  if (b && t.rule !== false) {
    c.save(); c.globalAlpha = .55; c.strokeStyle = X.tcol; c.lineWidth = 3;
    c.beginPath(); c.moveTo(b.x + b.w * .12, b.y + b.h + 12); c.lineTo(b.x + b.w * .88, b.y + b.h + 12); c.stroke(); c.restore();
    if (t.deco === 'heart') flatHeart(c, b.x + b.w / 2, b.y + b.h + 46, 15, X.tcol);
    if (t.deco === 'sparkle') { flatSpark(c, b.x + b.w * .06, b.y + b.h + 44, 16, X.tcol); flatSpark(c, b.x + b.w * .94, b.y + b.h + 40, 11, X.tcol); }
  }
};

/* ---- sample cut-outs for the template previews (simple silhouettes, transparent background) ---- */
function flatItem(kind, col) {
  const S = { jeans: [330, 600], cardigan: [560, 520], top: [300, 360], bag: [500, 400], shoes: [520, 230], cap: [420, 300], glasses: [480, 160], clip: [300, 140], rings: [220, 220] }[kind];
  const cv = document.createElement('canvas'); cv.width = S[0]; cv.height = S[1];
  const c = cv.getContext('2d'), w = S[0], h = S[1], dark = shade(col, -.25), light = shade(col, .25);
  c.lineJoin = 'round'; c.lineWidth = 4; c.fillStyle = col; c.strokeStyle = dark;
  if (kind === 'jeans') {
    c.beginPath(); c.moveTo(20, 4); c.lineTo(310, 4); c.lineTo(326, h - 4); c.lineTo(188, h - 4); c.lineTo(166, 190); c.lineTo(146, h - 4); c.lineTo(6, h - 4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = dark; c.fillRect(20, 4, 290, 26); c.strokeStyle = light; c.beginPath(); c.moveTo(166, 30); c.lineTo(166, 190); c.stroke();
  } else if (kind === 'cardigan') {
    c.beginPath(); c.roundRect(130, 50, 300, 450, 30); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(130, 80); c.lineTo(10, 330); c.lineTo(80, 360); c.lineTo(160, 200); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(430, 80); c.lineTo(550, 330); c.lineTo(480, 360); c.lineTo(400, 200); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = light; c.beginPath(); c.moveTo(250, 50); c.lineTo(310, 220); c.lineTo(370, 50); c.closePath(); c.fill();
    c.fillStyle = dark; [250, 320, 390].forEach(y => { c.beginPath(); c.arc(280, y, 9, 0, 7); c.fill(); });
  } else if (kind === 'top') {
    c.beginPath(); c.moveTo(70, 4); c.lineTo(100, 4); c.lineTo(110, 90); c.quadraticCurveTo(150, 130, 190, 90); c.lineTo(200, 4); c.lineTo(230, 4);
    c.lineTo(250, 120); c.lineTo(270, h - 6); c.lineTo(30, h - 6); c.lineTo(50, 120); c.closePath(); c.fill(); c.stroke();
  } else if (kind === 'bag') {
    c.strokeStyle = dark; c.lineWidth = 16; c.beginPath(); c.arc(250, 150, 115, Math.PI, 0); c.stroke(); c.lineWidth = 4;
    c.beginPath(); c.moveTo(60, 130); c.lineTo(440, 130); c.lineTo(485, h - 8); c.lineTo(15, h - 8); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d9b25a'; c.fillRect(235, 125, 30, 60);
  } else if (kind === 'shoes') {
    c.beginPath(); c.moveTo(10, 170); c.quadraticCurveTo(20, 40, 140, 70); c.quadraticCurveTo(300, 120, 440, 130); c.quadraticCurveTo(515, 140, 510, 190); c.lineTo(10, 190); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fbfbf8'; c.beginPath(); c.roundRect(4, 176, 512, 44, 20); c.fill(); c.stroke();
  } else if (kind === 'cap') {
    c.beginPath(); c.moveTo(30, 200); c.quadraticCurveTo(40, 20, 210, 14); c.quadraticCurveTo(380, 20, 390, 200); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = dark; c.beginPath(); c.ellipse(210, 210, 200, 60, 0, 0, 7); c.fill();
  } else if (kind === 'glasses') {
    c.fillStyle = '#4a3226'; c.beginPath(); c.roundRect(10, 20, 200, 110, 34); c.fill(); c.beginPath(); c.roundRect(270, 20, 200, 110, 34); c.fill();
    c.strokeStyle = '#4a3226'; c.lineWidth = 12; c.beginPath(); c.moveTo(210, 55); c.quadraticCurveTo(240, 35, 270, 55); c.stroke();
  } else if (kind === 'clip') {
    c.fillStyle = '#e7c46a'; c.strokeStyle = '#b8902f'; c.beginPath(); c.roundRect(8, 30, 284, 80, 24); c.fill(); c.stroke();
    c.strokeStyle = '#b8902f'; for (let x = 28; x < 280; x += 28) { c.beginPath(); c.moveTo(x, 110); c.lineTo(x, 132); c.stroke(); }
  } else if (kind === 'rings') {
    c.strokeStyle = '#d4a63a'; c.lineWidth = 16; c.beginPath(); c.arc(60, 70, 40, 0, 7); c.stroke(); c.beginPath(); c.arc(150, 140, 46, 0, 7); c.stroke();
  }
  cv.__cut = true;
  return cv;
}
const FLAT_COLORWAYS = [
  ['#6f93bd', '#e9d8bf', '#f5efe6', '#9b5f35', '#efe6dc', '#7a4a2a', '#4a3226', '#e7c46a', '#d4a63a'],
  ['#a9744a', '#f3ead9', '#ffffff', '#6b4a35', '#efe9df', '#5b3b2a', '#4a3226', '#e7c46a', '#d4a63a'],
  ['#2f4f6f', '#d9a7b4', '#f7dfe6', '#8a3b5a', '#f1d9cf', '#a0526e', '#4a3226', '#e7c46a', '#d4a63a'],
  ['#4a6a4a', '#d7c9a7', '#eef0e4', '#7a5a3a', '#e6e2d6', '#4a5d43', '#4a3226', '#e7c46a', '#d4a63a']
];
function flatSamples(n, k) {
  const kinds = ['jeans', 'cardigan', 'top', 'bag', 'shoes', 'cap', 'glasses', 'clip', 'rings'], cw = FLAT_COLORWAYS[k % FLAT_COLORWAYS.length];
  return Array.from({ length: n }, (_, i) => flatItem(kinds[i % 9], cw[i % 9]));
}

/* ---- the templates ---- */
const FL = (id, n, grid, f1, f2, tc, bg, x) => Object.assign({ id, n, cat: 'Flat Lay', lay: 'flatlay', grid, font: f1, f1, f2, tc, dc: tc, df: f2, bg, fx: 'none', up: false, first: 1.6, bc: null, deco: 'heart' }, x || {});
const TPLS_FLAT = [
  FL('fl-casual', 'Casual Beige', 9, 'Great Vibes', 'Cormorant Garamond', '#6b4a35', '#f3eee8'),
  FL('fl-white', 'Clean White', 9, 'Dancing Script', 'Montserrat', '#8a3b3b', '#ffffff', { flip: true, ls: 4 }),
  FL('fl-blush', 'Blush Board', 8, 'Allura', 'Josefin Sans', '#a03d5f', '#fbe8ee', { deco: 'sparkle', ls: 4 }),
  FL('fl-sage', 'Sage Board', 7, 'Sacramento', 'Lora', '#46603f', '#e8eee2', { flip: true }),
  FL('fl-noir', 'Night Board', 9, 'Parisienne', 'Cinzel', '#f1dcb0', '#1d1b1f', { deco: 'sparkle', sh: false }),
  FL('fl-kraft', 'Kraft Paper', 6, 'Caveat', 'Oswald', '#4a3320', '#e6d5bb', { tex: 'kraft', ls: 4 }),
  FL('fl-sky', 'Sky Board', 9, 'Yellowtail', 'Raleway', '#2c4a7a', '#e7effb', { flip: true, ls: 4 }),
  FL('fl-gold', 'Gold Frame', 9, 'Playball', 'Cormorant Garamond', '#8a6a2a', '#faf6ee', { frame: 'rgba(184,144,47,.8)', deco: 'sparkle' }),
  FL('fl-trio', 'Mini Board (5 items)', 5, 'Great Vibes', 'Cormorant Garamond', '#6b4a35', '#f3eee8'),
  FL('fl-duo', 'Duo Pick (3 items)', 3, 'Allura', 'Josefin Sans', '#a03d5f', '#fbe8ee', { ls: 4 })
];

/* =====================================================================
   v21 - "Home Finds" product boards (Amazon storefront style): a big serif header on top,
   the products (cut-outs) laid out on a clean grid below. Works with 1 to 12 pictures.
   ===================================================================== */
function homeSlots(n, y0, y1) {
  n = Math.max(1, Math.min(12, n));
  const cols = n <= 2 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n / cols), m = 26, g = 18;
  const cw = (W - 2 * m - g * (cols - 1)) / cols, ch = (y1 - y0 - g * (rows - 1)) / rows, out = [];
  for (let r = 0; r < rows; r++) {
    const inRow = r === rows - 1 ? n - cols * (rows - 1) : cols, x0 = (W - (inRow * cw + (inRow - 1) * g)) / 2;
    for (let k = 0; k < inRow; k++) out.push({ x: x0 + k * (cw + g), y: y0 + r * (ch + g), w: cw, h: ch });
  }
  return out;
}
LAYOUTS.homeboard = (c, p, o, t, X) => {
  c.fillStyle = t.bg || '#f8f6f2'; c.fillRect(0, 0, W, H);
  const items = p.list.slice(0, 12).filter(Boolean); if (!items.length) return;
  const F1 = X.f, F2 = X.f;      /* one font: the one chosen in the Font list / pin editor */
  const zh = Math.round(H * (t.zh || .19)), z = { x: 50, y: 46, w: W - 100, h: zh };
  const slots = homeSlots(items.length, z.y + z.h + 40, H - 150), pick = flatAssign(items, slots);
  slots.forEach((r, si) => {
    const im = items[pick[si]], iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; if (!iw || !ih) return;
    const k = Math.min(r.w / iw, r.h / ih), dw = iw * k, dh = ih * k;
    c.save();
    if (!im.__cut) c.globalCompositeOperation = 'multiply';
    else if (t.sh !== false) { c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = 14; c.shadowOffsetY = 6; }
    c.drawImage(im, r.x + (r.w - dw) / 2, r.y + (r.h - dh) / 2, dw, dh);
    c.restore();
  });
  /* title: first word (or the number) in big spaced capitals, the rest smaller on the next line(s) */
  const base = p.tokens.length > 1 ? (t.first || firstScale || 1) : 1;
  const toks = p.tokens.map((tk, i) => {
    const o2 = i === 0 ? { up: true, ls: t.ls == null ? 5 : t.ls, s: (tk.s || 1) / base } : { up: false, ls: 0, s: (t.rest || .42) * (tk.s || 1), nl: i === 1 ? true : tk.nl };
    const F = i === 0 ? F1 : F2; if (tk.fi == null) { o2.ff = F.s; o2.fw = F.w; }
    return Object.assign({}, tk, o2);
  });
  const pp = Object.assign({}, p, { tokens: toks }), r = lay(c, pp, F1.s, z.w, z.h, 170, false);
  drawRich(c, r, pp, z.y + (z.h - r.h) / 2, X.tcol, W / 2, 'center');
  const b = titleBox(p);
  if (b && t.rule !== false) { c.save(); c.globalAlpha = .4; c.strokeStyle = X.tcol; c.lineWidth = 2; c.beginPath(); c.moveTo(W * .3, b.y + b.h + 20); c.lineTo(W * .7, b.y + b.h + 20); c.stroke(); c.restore(); }
};

/* sample products for the template previews */
function homeItem(kind, col) {
  const S = { lamp: [240, 430], pillow: [380, 340], vase: [300, 380], box: [440, 300], chair: [430, 440], basket: [420, 360], board: [480, 320], book: [300, 390] }[kind] || [300, 300];
  const cv = document.createElement('canvas'); cv.width = S[0]; cv.height = S[1];
  const c = cv.getContext('2d'), w = S[0], h = S[1], dk = shade(col, -.3), lt = shade(col, .35);
  c.lineJoin = 'round'; c.lineWidth = 4; c.fillStyle = col; c.strokeStyle = dk;
  if (kind === 'lamp') {
    c.fillStyle = lt; c.beginPath(); c.moveTo(w * .18, 8); c.lineTo(w * .82, 8); c.lineTo(w * .97, h * .3); c.lineTo(w * .03, h * .3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#c9a24a'; c.fillRect(w / 2 - 7, h * .3, 14, h * .55); c.beginPath(); c.ellipse(w / 2, h - 26, w * .3, 22, 0, 0, 7); c.fill();
  } else if (kind === 'pillow') {
    c.fillStyle = lt; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 28); c.fill(); c.stroke();
    c.strokeStyle = col; c.lineWidth = 8; for (let x = 44; x < w - 30; x += 34) { c.beginPath(); c.moveTo(x, 24); c.lineTo(x, h - 24); c.stroke(); }
  } else if (kind === 'vase') {
    c.fillStyle = '#e8f0e4'; c.beginPath(); c.moveTo(w * .3, h * .55); c.quadraticCurveTo(w * .05, h * .9, w * .3, h - 6); c.lineTo(w * .7, h - 6); c.quadraticCurveTo(w * .95, h * .9, w * .7, h * .55); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = col; [[.3, .3], [.55, .2], [.72, .38], [.5, .42]].forEach(([a, b]) => { c.beginPath(); c.arc(w * a, h * b, w * .17, 0, 7); c.fill(); });
  } else if (kind === 'box') {
    c.fillStyle = col; c.beginPath(); c.roundRect(6, 40, w - 12, h - 60, 16); c.fill(); c.stroke();
    c.strokeStyle = dk; c.lineWidth = 2; for (let x = 30; x < w - 10; x += 24) { c.beginPath(); c.moveTo(x, 50); c.lineTo(x, h - 30); c.stroke(); }
    c.fillStyle = '#c9a24a'; c.fillRect(w / 2 - 14, 30, 28, 36);
  } else if (kind === 'chair') {
    c.fillStyle = lt; c.beginPath(); c.roundRect(60, 10, w - 120, h * .5, 30); c.fill(); c.stroke();
    c.fillStyle = col; c.beginPath(); c.roundRect(10, h * .35, 90, h * .45, 24); c.fill(); c.stroke(); c.beginPath(); c.roundRect(w - 100, h * .35, 90, h * .45, 24); c.fill(); c.stroke();
    c.fillStyle = lt; c.beginPath(); c.roundRect(60, h * .55, w - 120, h * .28, 18); c.fill(); c.stroke();
    c.fillStyle = col; c.fillRect(20, h * .8, w - 40, h * .18); c.strokeRect(20, h * .8, w - 40, h * .18);
  } else if (kind === 'basket') {
    c.strokeStyle = dk; c.lineWidth = 14; c.beginPath(); c.arc(w * .25, h * .28, 40, Math.PI, 0); c.stroke(); c.beginPath(); c.arc(w * .75, h * .28, 40, Math.PI, 0); c.stroke(); c.lineWidth = 4;
    c.fillStyle = col; c.beginPath(); c.moveTo(20, h * .3); c.lineTo(w - 20, h * .3); c.lineTo(w - 50, h - 8); c.lineTo(50, h - 8); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = 2; for (let y = h * .42; y < h - 20; y += 36) { c.beginPath(); c.moveTo(34, y); c.lineTo(w - 34, y); c.stroke(); }
  } else if (kind === 'board') {
    c.fillStyle = col; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 18); c.fill(); c.stroke();
    c.strokeStyle = dk; c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(20, 8 + i * (h - 16) / 6); c.lineTo(w - 20, 8 + i * (h - 16) / 6); c.stroke(); }
  } else {
    c.fillStyle = col; c.fillRect(10, 10, w - 20, h - 20); c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = lt; c.fillRect(30, 60, w - 60, h * .5); c.fillStyle = '#fff'; c.fillRect(40, h - 80, w - 80, 14);
  }
  cv.__cut = true; return cv;
}
const HOME_CW = [
  ['#d9c9a8', '#efe6d6', '#8a9a6b', '#d9b783', '#9bb3c9', '#b98a55', '#9a6a3a', '#4f6b4a'],
  ['#c9d3b3', '#f1efe4', '#d9a7b4', '#c9a27a', '#e6e2d6', '#a9744a', '#8b5e3c', '#6b705c'],
  ['#e8b4bc', '#fbe8ee', '#f3c9c4', '#e0c3a0', '#f1d9cf', '#c99a6e', '#b78a5e', '#a0526e'],
  ['#9bb3c9', '#dfe8f3', '#2f4f6f', '#b8a58a', '#c9d6e6', '#9c7a52', '#7a5a3a', '#2f4f6f']
];
function homeSamples(n, k) {
  const kinds = ['book', 'lamp', 'vase', 'pillow', 'box', 'chair', 'board', 'basket'], cw = HOME_CW[(k || 0) % HOME_CW.length];
  return Array.from({ length: n }, (_, i) => homeItem(kinds[i % 8], cw[i % 8]));
}
const HB = (id, n, grid, f1, f2, tc, bg, x) => Object.assign({ id, n, cat: 'Home Decor', lay: 'homeboard', grid, font: f1, f1, f2, tc, dc: tc, df: f2, bg, fx: 'none', up: false, first: 1.8, bc: null, sample: 'Amazon Cozy Home Finds', hk: 0 }, x || {});
const TPLS_HOME = [
  HB('hb-ivory', 'Ivory Finds', 9, 'Bodoni Moda', 'Cormorant Garamond', '#1a1a1a', '#f8f6f2'),
  HB('hb-sage', 'Sage Finds', 9, 'Playfair Display', 'Lora', '#33402b', '#eef0e6', { hk: 1 }),
  HB('hb-blush', 'Blush Finds', 6, 'Prata', 'Josefin Sans', '#6a3b3b', '#fbeae6', { hk: 2 }),
  HB('hb-navy', 'Navy Finds', 9, 'Cinzel', 'Cormorant Garamond', '#12203f', '#f2f5fa', { hk: 3 }),
  HB('hb-cream', 'Cream Finds 12', 12, 'Playfair Display', 'Cormorant Garamond', '#4a3320', '#f6efe3', { hk: 1 }),
  HB('hb-mocha', 'Mocha Finds', 6, 'DM Serif Display', 'Lora', '#3b2a20', '#e9dfd2', { hk: 0 }),
  HB('hb-trio', 'Trio Finds', 3, 'Bodoni Moda', 'Cormorant Garamond', '#1a1a1a', '#ffffff', { hk: 2 }),
  HB('hb-fashion', 'Fashion Finds', 9, 'Bodoni Moda', 'Josefin Sans', '#1a1a1a', '#f6f2ee', { cat: 'Fashion', samp: 'outfit', sample: 'Amazon Fall Fashion Finds' }),
  HB('hb-beauty', 'Beauty Finds', 6, 'Playfair Display', 'Josefin Sans', '#6a1d3a', '#fdf1f4', { cat: 'Beauty', samp: 'outfit', sample: 'Amazon Beauty Must Haves' })
];
