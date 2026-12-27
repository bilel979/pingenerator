// Downloads the Google Fonts listed in renderer/fonts-list.js (latin subset) into renderer/fonts
// so the app works offline. Runs on "npm install" and before "npm run build". Needs internet once.
const fs = require('fs'), path = require('path'), https = require('https');
const OUT = path.join(__dirname, '..', 'renderer', 'fonts');
const GF = new Function(fs.readFileSync(path.join(__dirname, '..', 'renderer', 'fonts-list.js'), 'utf8') + ';return GF;')();
const LIST = GF.map(([name, w]) => [name, w !== 400 ? String(w) : null]);
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
function get(url, bin) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': UA } }, r => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { r.resume(); return resolve(get(r.headers.location, bin)); }
      if (r.statusCode !== 200) { r.resume(); return reject(new Error('HTTP ' + r.statusCode)); }
      const chunks = [];
      r.on('data', d => chunks.push(d));
      r.on('end', () => { const b = Buffer.concat(chunks); resolve(bin ? b : b.toString('utf8')); });
    }).on('error', reject);
  });
}
async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  let css = '', ok = 0;
  for (const [name, w] of LIST) {
    const file = name.replace(/\s+/g, '-') + '-' + (w || 400) + '.woff2';
    const fp = path.join(OUT, file);
    try {
      if (!fs.existsSync(fp)) {
        const url = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(name).replace(/%20/g, '+') + (w ? ':wght@' + w : '') + '&display=swap';
        const text = await get(url);
        const re = /\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/g;
        let m, src = null;
        while ((m = re.exec(text))) {
          if (m[1] === 'latin') { const u = /url\((https:[^)]+)\)/.exec(m[2]); if (u) src = u[1]; }
        }
        if (!src) throw new Error('latin file not found');
        fs.writeFileSync(fp, await get(src, true));
      }
      css += "@font-face{font-family:'" + name + "';font-style:normal;font-weight:" + (w || 400) + ";font-display:swap;src:url('" + file + "') format('woff2');}\n";
      ok++;
    } catch (e) {
      console.warn('[fonts] skipped ' + name + ': ' + e.message);
    }
  }
  fs.writeFileSync(path.join(OUT, 'fonts.css'), css);
  console.log('[fonts] ' + ok + '/' + LIST.length + ' fonts ready');
}
main().catch(e => console.warn('[fonts] ' + e.message));
