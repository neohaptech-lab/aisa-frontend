import fs from 'node:fs';
import path from 'node:path';

const files = process.argv.slice(2);
if (!files.length) {
  console.log('Usage: node scripts/compact.mjs <file.md> [...]');
  process.exit(0);
}

for (const f of files) {
  try {
    if (!fs.existsSync(f)) { console.log('Not found: ' + f); continue; }
    const before = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
    if (before.startsWith('<!-- compact -->')) { console.log(path.basename(f) + ': already compact'); continue; }
    let t = before;
    t = t.replace(/Example \(generated placeholder, trust the table\):\n```json\n[\s\S]*?\n```\n\n?/g, '');
    t = t.replace(/\*\*Other responses:\*\*[^\n]*\n\n?/g, '');
    const seen = new Map();
    let n = 0;
    t = t.replace(/\| field \| type \| required \| notes \|\n\|---\|---\|---\|---\|\n(?:\|[^\n]*\n)+/g, m => {
      if (m.split('\n').length < 12) return m;
      if (seen.has(m)) return '(same fields as table #' + seen.get(m) + ')\n';
      n += 1;
      seen.set(m, n);
      return '[table #' + n + ']\n' + m;
    });
    t = t.replace(/(\(same fields as table #\d+\)\n)\nExample[^\n]*:\n```json\n[\s\S]*?\n```\n/g, '$1');
    t = t.replace(/\n{3,}/g, '\n\n');
    t = '<!-- compact -->\n' + t;
    fs.writeFileSync(f, t, 'utf8');
    console.log(path.basename(f) + ': ' + Math.round(before.length / 1024) + ' KB -> ' + Math.round(t.length / 1024) + ' KB');
  } catch (e) {
    console.log('Skipped ' + f + ': ' + (e && e.message ? e.message : e));
  }
}