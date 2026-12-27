const { app, BrowserWindow, ipcMain, dialog, shell, net } = require('electron');
const path = require('path');
const fs = require('fs');

/* A small splash window appears at once while the main window loads (the main window stays hidden until the app is ready). */
let splash = null, mainWin = null, shown = false;
function showMain() {
  if (shown) return; shown = true;
  if (mainWin && !mainWin.isDestroyed()) mainWin.show();
  if (splash && !splash.isDestroyed()) { splash.close(); }
  splash = null;
}
function createSplash() {
  splash = new BrowserWindow({
    width: 380, height: 300, frame: false, resizable: false, maximizable: false, minimizable: false, alwaysOnTop: true, center: true, show: false, skipTaskbar: true,
    backgroundColor: '#faf7f5', title: 'Pin Generator', icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false }
  });
  splash.loadFile(path.join(__dirname, 'renderer', 'splash.html'));
  splash.once('ready-to-show', () => { if (splash && !splash.isDestroyed()) splash.show(); });
}
function createWindow() {
  const win = new BrowserWindow({
    width: 1200, height: 850, minWidth: 900, minHeight: 600, show: false,
    backgroundColor: '#faf7f5', autoHideMenuBar: true, title: 'Pin Generator',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  mainWin = win;
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  ipcMain.once('app-ready', showMain);                       // the page says it has finished starting
  win.webContents.once('did-fail-load', showMain);
  setTimeout(showMain, 20000);                               // never leave the user waiting
  win.on('closed', () => { mainWin = null; });
}

ipcMain.handle('save-file', async (e, name, buf) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const r = await dialog.showSaveDialog(win, {
    defaultPath: path.join(app.getPath('pictures'), path.basename(name)),
    filters: [{ name: 'JPEG image', extensions: ['jpg'] }]
  });
  if (r.canceled || !r.filePath) return { canceled: true };
  await fs.promises.writeFile(r.filePath, Buffer.from(buf));
  return { canceled: false, path: r.filePath };
});

ipcMain.handle('save-folder', async (e, files) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const r = await dialog.showOpenDialog(win, {
    title: 'Choose a folder for your pins',
    defaultPath: app.getPath('pictures'),
    properties: ['openDirectory', 'createDirectory']
  });
  if (r.canceled || !r.filePaths.length) return { canceled: true };
  const dir = r.filePaths[0];
  for (const f of files) {
    // names like "images/photo.jpg" create the sub-folder; every segment is sanitized (no ../)
    const parts = String(f.name).split('/').map(x => path.basename(x)).filter(Boolean);
    if (!parts.length) continue;
    const fp = path.join(dir, ...parts);
    await fs.promises.mkdir(path.dirname(fp), { recursive: true });
    await fs.promises.writeFile(fp, Buffer.from(f.data));
  }
  shell.openPath(dir);
  return { canceled: false, dir };
});

/* ---------- WordPress import (v11) ---------- */
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

function normBase(u) {
  u = String(u || '').trim();
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  const x = new URL(u);
  if (!/^https?:$/.test(x.protocol)) throw new Error('Invalid site address.');
  return x.origin + x.pathname.replace(/\/+$/, '');
}

async function getJson(url) {
  const r = await net.fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'application/json' } });
  if (!r.ok) throw new Error('The site answered HTTP ' + r.status + ' (is the WordPress REST API enabled?)');
  const text = await r.text();
  let json;
  try { json = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (e) { throw new Error('The site did not return WordPress data. Check the address.'); }
  return { json, total: +r.headers.get('x-wp-total') || 0, pages: +r.headers.get('x-wp-totalpages') || 1 };
}

// tries /wp-json/... first, then the ?rest_route= form (works when pretty permalinks are off)
async function wpApi(base, route, params) {
  const qs = new URLSearchParams(params).toString();
  const urls = [
    base + '/wp-json/wp/v2/' + route + '?' + qs,
    base + '/?rest_route=' + encodeURIComponent('/wp/v2/' + route) + '&' + qs
  ];
  let first;
  for (const u of urls) {
    try { return await getJson(u); } catch (e) { first = first || e; }
  }
  throw first;
}

const unEsc = s => String(s || '').replace(/&amp;|&#0?38;|&#x26;/gi, '&').replace(/&quot;/g, '"');
function attr(tag, name) {
  const m = new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', 'i').exec(tag);
  return m ? unEsc(m[1] !== undefined ? m[1] : m[2]) : null;
}
function bestSrcset(v) {
  let best = null, bw = -1;
  String(v || '').split(/,\s+/).forEach(part => {
    const [u, d] = part.trim().split(/\s+/);
    if (!u) return;
    const w = parseFloat(d) || 0;
    if (w >= bw) { bw = w; best = u; }
  });
  return best;
}
const stripSize = u => u.replace(/-\d{2,5}x\d{2,5}(?=\.(?:jpe?g|png|webp|avif)(?:\?.*)?$)/i, '');
const imgKey = u => stripSize(u.split('?')[0]).replace(/-scaled(?=\.\w+$)/i, '').toLowerCase();
const SKIP = /gravatar\.com|\/emoji|s\.w\.org|\/plugins\/|\.svg(\?|$)|\.gif(\?|$)|avatar|\/themes\//i;

// returns [{url, fallback}] : url = full-size guess, fallback = exactly what the page uses
function extractImages(html, base) {
  const out = [];
  const re = /<img\b[^>]*>/gi;
  let m;
  while ((m = re.exec(html || ''))) {
    const tag = m[0];
    if (/\bclass\s*=\s*["'][^"']*avatar/i.test(tag)) continue;
    const w = +attr(tag, 'width') || 0, h = +attr(tag, 'height') || 0;
    if (w && h && Math.max(w, h) < 250) continue;
    const orig = attr(tag, 'data-orig-file');
    const srcset = bestSrcset(attr(tag, 'srcset') || attr(tag, 'data-srcset') || attr(tag, 'data-lazy-srcset'));
    let src = attr(tag, 'data-lazy-src') || attr(tag, 'data-src') || attr(tag, 'src');
    if (src && /^data:/i.test(src)) src = null;
    const chosen = orig || srcset || src;
    if (!chosen) continue;
    let abs;
    try { abs = new URL(chosen, base + '/').href; } catch (e) { continue; }
    if (SKIP.test(abs)) continue;
    out.push({ url: orig ? abs : stripSize(abs), fallback: abs });
  }
  return out;
}

ipcMain.handle('wp-posts', async (e, site, page, search) => {
  try {
    const base = normBase(site);
    const p = { per_page: 20, page: Math.max(1, +page || 1), _embed: 'wp:featuredmedia', _fields: 'id,date,link,title,_links,_embedded' };
    if (search) p.search = search;
    const { json, total, pages } = await wpApi(base, 'posts', p);
    if (!Array.isArray(json)) throw new Error('Unexpected answer from the site.');
    const posts = json.map(x => {
      const m = x._embedded && x._embedded['wp:featuredmedia'] && x._embedded['wp:featuredmedia'][0];
      const sz = m && m.media_details && m.media_details.sizes;
      const thumb = (sz && ((sz.medium && sz.medium.source_url) || (sz.thumbnail && sz.thumbnail.source_url))) || (m && m.source_url) || null;
      return { id: x.id, date: x.date, link: x.link, title: (x.title && x.title.rendered) || '(no title)', thumb };
    });
    return { ok: true, posts, total, pages };
  } catch (err) {
    return { ok: false, error: err.message || String(err) };
  }
});

ipcMain.handle('wp-post-images', async (e, site, id) => {
  try {
    const base = normBase(site);
    const pid = parseInt(id, 10);
    if (!pid) throw new Error('Invalid post.');
    const post = (await wpApi(base, 'posts/' + pid, { _fields: 'id,title,link,featured_media,content,excerpt' })).json;
    const list = [], seen = new Set();
    const add = (url, fallback) => {
      const k = imgKey(url);
      if (seen.has(k)) return;
      seen.add(k); list.push({ url, fallback: fallback || url });
    };
    // 1) featured image first
    if (post.featured_media) {
      try {
        const m = (await wpApi(base, 'media/' + post.featured_media, { _fields: 'source_url,mime_type' })).json;
        if (m && m.source_url && /^image\//.test(m.mime_type || 'image/')) add(m.source_url);
      } catch (err) { /* no featured image */ }
    }
    // 2) every image inside the post content
    extractImages(post.content && post.content.rendered, base).forEach(i => add(i.url, i.fallback));
    // 3) nothing found: use the images attached to the post
    if (!list.length) {
      try {
        const media = (await wpApi(base, 'media', { parent: pid, per_page: 100, media_type: 'image', _fields: 'source_url,mime_type' })).json;
        (media || []).forEach(m => m.source_url && add(m.source_url));
      } catch (err) { /* ignore */ }
    }
    const excerpt = String((post.excerpt && post.excerpt.rendered) || '').replace(/<[^>]+>/g, ' ').replace(/&#8217;|&rsquo;/g, "'").replace(/&#8211;|&ndash;/g, '-').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&hellip;|\[&hellip;\]/g, '').replace(/\s+/g, ' ').trim();
    return { ok: true, title: post.title && post.title.rendered, link: post.link, excerpt, images: list };
  } catch (err) {
    return { ok: false, error: err.message || String(err) };
  }
});

async function fetchImage(u, site) {
  const x = new URL(u);
  if (!/^https?:$/.test(x.protocol)) throw new Error('Invalid image address.');
  let referer; try { referer = new URL(normBase(site)).origin + '/'; } catch (e) { referer = x.origin + '/'; }
  const r = await net.fetch(u, { headers: { 'User-Agent': UA, 'Accept': 'image/avif,image/webp,image/*,*/*;q=0.8', 'Referer': referer } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const type = (r.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!type.startsWith('image/')) throw new Error('Not an image');
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > 40 * 1024 * 1024) throw new Error('Image too large');
  let name = 'image.jpg';
  try { name = decodeURIComponent(path.basename(x.pathname)) || name; } catch (e) { name = path.basename(x.pathname) || name; }
  return { name, type, data: buf };
}

ipcMain.handle('wp-download', async (e, url, fallback, site) => {
  try {
    try { return { ok: true, ...(await fetchImage(url, site)) }; }
    catch (e1) {
      if (fallback && fallback !== url) return { ok: true, ...(await fetchImage(fallback, site)) };
      throw e1;
    }
  } catch (err) {
    return { ok: false, error: err.message || String(err) };
  }
});

/* ---------- Calendar / CSV export (v14) ---------- */
ipcMain.handle('save-text', async (e, name, text) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const r = await dialog.showSaveDialog(win, {
    defaultPath: path.join(app.getPath('documents'), path.basename(name)),
    filters: [{ name: 'CSV file', extensions: ['csv'] }]
  });
  if (r.canceled || !r.filePath) return { canceled: true };
  await fs.promises.writeFile(r.filePath, String(text), 'utf8');
  return { canceled: false, path: r.filePath };
});


/* ---------- free AI titles (v13.1) ---------- */
// The renderer sends only the provider name, an optional key/model and the prompt.
// The service addresses are fixed here, so the page can never make the app call another server.
async function aiHttp(url, opts) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 45000);
  try { return await net.fetch(url, Object.assign({ signal: ctl.signal }, opts)); }
  catch (e) { throw new Error(e && e.name === 'AbortError' ? 'The AI service took too long to answer.' : 'Could not reach the AI service (' + ((e && e.message) || e) + ').'); }
  finally { clearTimeout(t); }
}
async function aiJson(r) { const t = await r.text(); try { return JSON.parse(t); } catch (e) { return { raw: t }; } }
function aiErr(j, r) { const m = j && ((j.error && (j.error.message || j.error)) || j.message); return 'HTTP ' + r.status + (m ? ': ' + String(m).slice(0, 220) : ''); }
const AI_HARD = /embed|whisper|guard|moderation|tts|audio|image|imagen|veo|transcribe|rerank|aqa|live/i;
const AI_SOFT = /preview|exp|vision|robotics|computer|learnlm/i;

async function geminiTitles(key, model, prompt) {
  const base = 'https://generativelanguage.googleapis.com/v1beta';
  const headers = { 'Content-Type': 'application/json', 'x-goog-api-key': key };
  const body = JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.95, maxOutputTokens: 2800 } });
  const run = async m => {
    const r = await aiHttp(base + '/models/' + encodeURIComponent(m.replace(/^models\//, '')) + ':generateContent', { method: 'POST', headers, body });
    const j = await aiJson(r);
    if (!r.ok) { const e = new Error(aiErr(j, r)); e.status = r.status; throw e; }
    const parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
    const out = parts.map(p => p.text || '').join('');
    if (!out.trim()) throw new Error('The AI returned no text (the request may have been blocked).');
    return { text: out, model: m };
  };
  if (model) { try { return await run(model); } catch (e) { if (e.status !== 404 && e.status !== 400) throw e; } }
  const lr = await aiHttp(base + '/models?pageSize=200', { headers: { 'x-goog-api-key': key } });
  const lj = await aiJson(lr);
  if (!lr.ok) throw new Error(aiErr(lj, lr));
  const score = n => (/flash-lite/i.test(n) ? 5 : /flash/i.test(n) ? 4 : /gemini/i.test(n) ? 2 : 1) - (AI_SOFT.test(n) ? 3 : 0);
  const names = (lj.models || [])
    .filter(m => /generateContent/.test((m.supportedGenerationMethods || []).join(',')) && /gemini|gemma/i.test(m.name) && !AI_HARD.test(m.name))
    .map(m => m.name.replace(/^models\//, '')).sort((a, b) => score(b) - score(a));
  if (!names.length) throw new Error('No usable Gemini model was found for this key.');
  let last;
  for (const n of names.slice(0, 3)) { try { return await run(n); } catch (e) { last = e; if (e.status === 401 || e.status === 403) throw e; } }
  throw last;
}

async function oaiTitles(base, key, model, prompt, kind) {
  const headers = { 'Content-Type': 'application/json' }; if (key) headers.Authorization = 'Bearer ' + key;
  const run = async m => {
    const r = await aiHttp(base + '/chat/completions', { method: 'POST', headers, body: JSON.stringify({ model: m, messages: [{ role: 'user', content: prompt }], temperature: 0.95, max_tokens: 2800 }) });
    const j = await aiJson(r);
    if (!r.ok) { const e = new Error(aiErr(j, r)); e.status = r.status; throw e; }
    const out = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!out || !String(out).trim()) throw new Error('The AI returned no text.');
    return { text: String(out), model: m };
  };
  if (model) { try { return await run(model); } catch (e) { if (e.status !== 400 && e.status !== 404) throw e; } }
  const lr = await aiHttp(base + '/models', { headers });
  const lj = await aiJson(lr);
  if (!lr.ok) throw new Error(aiErr(lj, lr));
  let ids = (lj.data || lj.models || []).map(m => m.id || m.name).filter(Boolean).filter(id => !AI_HARD.test(id));
  if (kind === 'openrouter') { const free = ids.filter(id => /:free$/.test(id)); if (free.length) ids = free; }
  const pref = id => (/llama|gemma|mistral|qwen|deepseek|gpt-oss|phi/i.test(id) ? 2 : 0) + (/instruct|instant|chat|8b|7b|3b|small|mini|flash/i.test(id) ? 1 : 0) - (AI_SOFT.test(id) ? 1 : 0);
  ids.sort((a, b) => pref(b) - pref(a));
  if (!ids.length) throw new Error(kind === 'ollama' ? 'No model is installed in Ollama. Run: ollama pull llama3.2' : 'No usable model was found for this key.');
  let last;
  for (const id of ids.slice(0, 4)) { try { return await run(id); } catch (e) { last = e; if (e.status === 401 || e.status === 403) throw e; } }
  throw last;
}

const AI_BASE = { groq: 'https://api.groq.com/openai/v1', openrouter: 'https://openrouter.ai/api/v1', ollama: 'http://localhost:11434/v1' };
ipcMain.handle('ai-titles', async (e, cfg) => {
  cfg = cfg || {};
  try {
    const prompt = String(cfg.prompt || '').slice(0, 4000);
    if (!prompt) throw new Error('Nothing to generate.');
    const key = String(cfg.key || '').trim().slice(0, 300), model = String(cfg.model || '').trim().slice(0, 120);
    let r;
    if (cfg.provider === 'gemini') {
      if (!key) throw new Error('Paste your free Gemini key first.');
      r = await geminiTitles(key, model, prompt);
    } else if (AI_BASE[cfg.provider]) {
      if (cfg.provider !== 'ollama' && !key) throw new Error('Paste your free key first.');
      r = await oaiTitles(AI_BASE[cfg.provider], key, model, prompt, cfg.provider);
    } else throw new Error('Unknown AI provider.');
    return { ok: true, text: r.text, model: r.model };
  } catch (err) {
    let m = err.message || String(err);
    if (cfg.provider === 'ollama' && /Could not reach/.test(m)) m += ' Is Ollama running? (ollama.com)';
    return { ok: false, error: m };
  }
});

/* ---------- Amazon storefront import (v14.1) ---------- */
// You browse your own storefront in a normal window (sign in, solve Amazon's checks, open a list, scroll).
// Pressing "Grab images" only reads the images that are already on that page. Nothing is crawled automatically.
const AMZ_HOST = /(?:^|\.)(?:amazon\.(?:com|co\.uk|de|fr|it|es|ca|com\.au|co\.jp|in|com\.mx|com\.br|nl|se|pl|ae|sa|sg|eg|com\.tr)|amzn\.to|a\.co)$/i;
let amzWin = null;

function amzUrl(u) {
  u = String(u || '').trim();
  if (!u) throw new Error('Paste your storefront address first.');
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  const x = new URL(u);
  if (!AMZ_HOST.test(x.hostname)) throw new Error('Only Amazon addresses can be opened here.');
  x.protocol = 'https:';
  return x.href;
}

function amzCreate() {
  const w = new BrowserWindow({
    width: 1100, height: 860, minWidth: 700, minHeight: 500, backgroundColor: '#ffffff',
    title: 'Amazon storefront - open a list, scroll down, then press "Grab images" in Pin Generator',
    autoHideMenuBar: true,
    webPreferences: { partition: 'persist:amazon', sandbox: true, contextIsolation: true, nodeIntegration: false }
  });
  w.webContents.setUserAgent(UA);
  w.webContents.session.setPermissionRequestHandler((wc, perm, cb) => cb(false));
  w.webContents.setWindowOpenHandler(({ url }) => {
    try { if (AMZ_HOST.test(new URL(url).hostname)) w.loadURL(url); else shell.openExternal(url); } catch (e) { /* ignore */ }
    return { action: 'deny' };
  });
  w.webContents.on('will-navigate', (ev, url) => {
    try { if (!AMZ_HOST.test(new URL(url).hostname)) { ev.preventDefault(); shell.openExternal(url); } } catch (e) { ev.preventDefault(); }
  });
  w.on('closed', () => { if (amzWin === w) amzWin = null; });
  return w;
}

// runs INSIDE the Amazon page: collects the product images and the list links that are on screen.
// It skips the owner's profile picture and everything after a "More from ..." heading (other lists of the store).
function amzPage() {
  const out = { url: location.href, title: document.title, blocked: false, kind: 'other', lists: [], items: [] };
  const path = location.pathname;
  out.kind = /\/shop\/[^/]+\/list\//.test(path) ? 'list' : /\/shop\/[^/]+\/idea\//.test(path) ? 'idea' : /^\/shop\/[^/]+\/?$/.test(path) ? 'storefront' : 'other';
  const body = (document.body && document.body.innerText) || '';
  if (/Enter the characters you see below|Type the characters you see in this image|automated access|Robot Check/i.test(body.slice(0, 3000)) || document.querySelector('form[action*="validateCaptcha"]')) out.blocked = true;
  const HOST = /(?:^|\.)(?:media-amazon\.com|images-amazon\.com|ssl-images-amazon\.com)$/i;
  const BADPATH = /sprite|sash|nav|logo|icon|prime|badge|play|button|loader|pixel|transparent|blank|flag|arrow|star|rating|avatar|spinner|check|caret|swatch/i;
  const clean = x => String(x || '').replace(/\s+/g, ' ').trim();
  const asinOf = h => {
    h = String(h || '');
    const m = h.match(/\/(?:dp|gp\/product|gp\/aw\/d|exec\/obidos\/ASIN)\/([A-Z0-9]{10})/i) || h.match(/[?&]asin=([A-Z0-9]{10})/i);
    return m ? m[1].toUpperCase() : '';
  };
  const pickSrcset = v => {
    const parts = String(v || '').split(',').map(x => x.trim().split(/\s+/)).filter(a => a[0]);
    if (!parts.length) return '';
    parts.sort((a, b) => (parseFloat(b[1]) || 0) - (parseFloat(a[1]) || 0));
    return parts[0][0];
  };
  // first "More from <name>" style heading: nothing after it belongs to this list
  let cutoff = null;
  const CUT = /^\s*(more from|more by|related lists|you might also like|explore more|similar lists)\b/i;
  document.querySelectorAll('h1,h2,h3,h4,h5,h6,span,div,p,a').forEach(e => {
    if (cutoff || e.children.length > 2) return;
    const t = e.textContent || '';
    if (t.length < 90 && CUT.test(t)) cutoff = e;
  });
  const afterCut = el => !!cutoff && cutoff !== el && !cutoff.contains(el) && !!(cutoff.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
  const WHO = /profile|avatar|byline|creator|influencer-?(header|image|photo|pic)|storefront-?header|owner/i;
  const isProfile = img => {
    const alt = (img.getAttribute('alt') || '') + ' ' + (img.getAttribute('aria-label') || '');
    if (/profile|avatar|influencer photo|photo of/i.test(alt)) return true;
    for (let e = img, i = 0; e && i < 5; e = e.parentElement, i++) {
      if (WHO.test((e.className && e.className.baseVal === undefined ? e.className : '') + ' ' + (e.id || ''))) return true;
    }
    const r = img.getBoundingClientRect();
    if (r.width && r.width <= 240) {
      for (let e = img, i = 0; e && i < 3; e = e.parentElement, i++) {
        const br = getComputedStyle(e).borderRadius || '';
        if (/50%|^(\d+(\.\d+)?)px$/.test(br)) {
          const n = parseFloat(br);
          if (/%/.test(br) ? n >= 40 : n >= r.width / 2 - 2) return true;
        }
      }
    }
    return false;
  };
  const seen = new Set();
  document.querySelectorAll('img').forEach(img => {
    if (out.kind === 'storefront') return;            // the storefront page only lists the lists
    if (afterCut(img) || isProfile(img)) return;
    const cands = [img.currentSrc, img.src, img.getAttribute('data-src'), img.getAttribute('data-lazy-src'), pickSrcset(img.getAttribute('srcset') || img.getAttribute('data-srcset'))];
    let src = cands.find(x => x && !/^data:/i.test(x)) || '';
    const dyn = img.getAttribute('data-a-dynamic-image');
    if (dyn) { try { const o = JSON.parse(dyn), ks = Object.keys(o).sort((a, b) => (o[b][0] || 0) - (o[a][0] || 0)); if (ks[0]) src = ks[0]; } catch (e) { /* ignore */ } }
    if (!src) return;
    let u; try { u = new URL(src, location.href); } catch (e) { return; }
    if (!HOST.test(u.hostname)) return;
    const p = u.pathname, product = /\/images\/I\//.test(p);
    if (!product && (out.kind === 'list' || !/\/images\/S\//.test(p))) return;   // on a list only real product pictures count
    if (!product && BADPATH.test(p)) return;
    if (/\.(gif|svg)$/i.test(p)) return;
    const shown = src === img.currentSrc || src === img.src;   // a lazy placeholder (1x1) says nothing about the real size
    const w = shown ? (img.naturalWidth || +img.getAttribute('width') || img.width || 0) : 0, h = shown ? (img.naturalHeight || +img.getAttribute('height') || img.height || 0) : 0;
    if (w && h && Math.max(w, h) < (product ? 90 : 250)) return;
    const base = p.replace(/\._[^/]*?_(?=\.[a-z0-9]+$)/i, '');
    if (seen.has(base)) return;
    seen.add(base);
    const a = img.closest('a'), link = a ? a.href : '', holder = img.closest('[data-asin]');
    const da = holder ? clean(holder.getAttribute('data-asin')) : '';
    const asin = asinOf(link) || (/^[A-Z0-9]{10}$/i.test(da) ? da.toUpperCase() : '');
    const box = img.closest('li,article,[role="listitem"],[data-asin],[class*="tile" i],[class*="card" i],[class*="product" i]') || (a && a.parentElement);
    let title = clean(img.getAttribute('alt'));
    if (title.length < 8 || /^(product|image|photo|picture)/i.test(title)) title = clean(a && (a.getAttribute('aria-label') || a.getAttribute('title')));
    if (title.length < 8 && box) { const t = box.querySelector('h1,h2,h3,h4,[class*="title" i],[class*="name" i]'); title = clean(t && t.innerText); }
    if (title.length < 8 && box) title = clean(((box.innerText || '').split('\n').find(x => x.trim().length >= 8)) || '');
    out.items.push({ img: u.href, base: u.origin + base, asin, link, title: title.slice(0, 220), w, h });
  });
  const ls = new Set();
  document.querySelectorAll('a[href]').forEach(a => {
    const m = a.href.match(/\/shop\/([^/?#]+)\/(list|idea)\/([A-Za-z0-9_-]+)/);
    if (!m || ls.has(m[2] + m[3])) return;
    ls.add(m[2] + m[3]);
    let name = clean(a.getAttribute('aria-label') || a.getAttribute('title') || a.innerText);
    const im = a.querySelector('img');
    if (!name && im) name = clean(im.getAttribute('alt'));
    const th = im ? (im.currentSrc || im.src || im.getAttribute('data-src') || '') : '';
    out.lists.push({ kind: m[2], id: m[3], name: name.slice(0, 80) || (m[2] === 'list' ? 'List' : 'Idea'), url: a.href, thumb: /^https?:/i.test(th) ? th : '' });
  });
  out.items = out.items.slice(0, 400);
  return out;
}

// runs INSIDE the page: scrolls down step by step so the lazy-loaded products appear (about 10 s at most)
async function amzScroll() {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let last = -1, same = 0;
  for (let i = 0; i < 22; i++) {
    window.scrollBy(0, Math.round(window.innerHeight * 0.85));
    await sleep(450);
    const h = document.documentElement.scrollHeight;
    if (h === last) { if (++same >= 3) break; } else { same = 0; last = h; }
  }
  window.scrollTo(0, 0);
  await sleep(300);
  return true;
}

// reads ONE page of your storefront in a background window (same sign-in as the visible window). One page per click, no crawling.
let amzScanBusy = false;
async function amzScan(url) {
  const u = amzUrl(url);
  const w = new BrowserWindow({
    show: false, x: -12000, y: -12000, width: 1100, height: 900, skipTaskbar: true, focusable: false, paintWhenInitiallyHidden: true,
    webPreferences: { partition: 'persist:amazon', sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false }
  });
  try {
    w.webContents.setUserAgent(UA);
    w.webContents.session.setPermissionRequestHandler((wc, perm, cb) => cb(false));
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    w.webContents.on('will-navigate', (ev, nu) => { try { if (!AMZ_HOST.test(new URL(nu).hostname)) ev.preventDefault(); } catch (e) { ev.preventDefault(); } });
    w.showInactive();
    const run = (async () => {
      try { await w.loadURL(u); }
      catch (err) { if (!/ERR_ABORTED/.test(String((err && err.message) || err))) throw new Error('Could not open the page (' + ((err && err.message) || err) + ').'); }
      await new Promise(r => setTimeout(r, 2500));
      await w.webContents.executeJavaScript('(' + amzScroll.toString() + ')()', true);
      return w.webContents.executeJavaScript('(' + amzPage.toString() + ')()', true);
    })();
    const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('Amazon took too long to answer.')), 70000));
    return await Promise.race([run, timeout]);
  } finally {
    try { if (!w.isDestroyed()) w.destroy(); } catch (e) { /* ignore */ }
  }
}

ipcMain.handle('amz-scan', async (e, url) => {
  if (amzScanBusy) return { ok: false, error: 'Another Amazon page is still loading. Wait a moment.' };
  amzScanBusy = true;
  try { const r = await amzScan(url); return Object.assign({ ok: true }, r); }
  catch (err) { return { ok: false, error: err.message || String(err) }; }
  finally { amzScanBusy = false; }
});

ipcMain.handle('amz-open', async (e, url) => {
  try {
    const u = amzUrl(url);
    if (!amzWin || amzWin.isDestroyed()) amzWin = amzCreate();
    amzWin.show(); amzWin.focus();
    try { await amzWin.loadURL(u); }
    catch (err) { if (!/ERR_ABORTED/.test(String((err && err.message) || err))) throw new Error('Could not open the page (' + ((err && err.message) || err) + ').'); }
    return { ok: true };
  } catch (err) { return { ok: false, error: err.message || String(err) }; }
});

ipcMain.handle('amz-grab', async () => {
  if (!amzWin || amzWin.isDestroyed()) return { ok: false, error: 'The Amazon window is closed. Press "Open storefront window" first.' };
  try {
    const r = await amzWin.webContents.executeJavaScript('(' + amzPage.toString() + ')()', true);
    return Object.assign({ ok: true }, r);
  } catch (err) { return { ok: false, error: 'Could not read the page: ' + (err.message || err) }; }
});

ipcMain.handle('amz-close', async () => {
  if (amzWin && !amzWin.isDestroyed()) amzWin.close();
  amzWin = null;
  return { ok: true };
});

app.whenReady().then(() => { createSplash(); createWindow(); });
app.on('window-all-closed', () => app.quit());
