import fs from 'node:fs';
import path from 'node:path';

const SPEC_URL = process.env.AISA_SPEC_URL || 'https://aisa-api-dev.onrender.com/openapi.json';
const OUT_DIR = path.join(process.cwd(), 'docs', 'contracts');
const queries = process.argv.slice(2).filter(a => !a.startsWith('--'));
const EXACT = process.argv.includes('--exact');
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
let SPEC = null;

const sleep = ms => new Promise(r => setTimeout(r, ms));
const say = m => console.error(m);

async function loadSpec() {
  for (let i = 1; i <= 4; i++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 70000);
    try {
      say('Fetching OpenAPI, attempt ' + i + '/4 (a sleeping server can take up to 50 seconds)...');
      const res = await fetch(SPEC_URL, { signal: ctrl.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (e) {
      say('  attempt failed: ' + (e && e.message ? e.message : e));
      await sleep(3000);
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

const clean = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const stem = s => {
  let c = clean(s);
  if (c.endsWith('ies') && c.length > 4) c = c.slice(0, -3) + 'y';
  else if (c.endsWith('s') && c.length > 3) c = c.slice(0, -1);
  return c;
};
const close = (a, b) => !!a && !!b && (a === b || (a.length >= 3 && b.length >= 3 && (a.includes(b) || b.includes(a))) || (a.length >= 4 && b.length >= 4 && a.slice(0, 4) === b.slice(0, 4)));
const segsOf = p => p.split('/').filter(s => s && !s.startsWith('{') && s.toLowerCase() !== 'api' && !/^v\d+$/i.test(s));

function deref(ref) {
  const parts = String(ref).replace(/^#\//, '').split('/').map(x => decodeURIComponent(x).replace(/~1/g, '/').replace(/~0/g, '~'));
  let cur = SPEC;
  for (const p of parts) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
}

function emptyNode() {
  return { types: [], props: {}, required: [], items: null, enum: null, format: null, desc: '', example: undefined, def: undefined, nullable: false, pattern: null, name: '' };
}

function merge(dst, src) {
  for (const t of src.types) if (!dst.types.includes(t)) dst.types.push(t);
  Object.assign(dst.props, src.props);
  for (const r of src.required) if (!dst.required.includes(r)) dst.required.push(r);
  if (!dst.items && src.items) dst.items = src.items;
  for (const k of ['enum', 'format', 'desc', 'pattern', 'name']) if (!dst[k] && src[k]) dst[k] = src[k];
  if (dst.example === undefined) dst.example = src.example;
  if (dst.def === undefined) dst.def = src.def;
  if (src.nullable) dst.nullable = true;
}

function norm(s, stack = []) {
  const n = emptyNode();
  if (!s || typeof s !== 'object') { n.types.push('any'); return n; }
  if (s.$ref) {
    const nm = String(s.$ref).split('/').pop();
    if (stack.includes(s.$ref)) { n.types.push('object'); n.name = nm; n.desc = '(recursive reference)'; return n; }
    const r = norm(deref(s.$ref), stack.concat(s.$ref));
    if (!r.name) r.name = nm;
    return r;
  }
  n.desc = s.description || '';
  n.format = s.format || null;
  n.pattern = s.pattern || null;
  n.enum = Array.isArray(s.enum) ? s.enum : (s.const !== undefined ? [s.const] : null);
  n.example = s.example !== undefined ? s.example : (Array.isArray(s.examples) ? s.examples[0] : undefined);
  n.def = s.default;
  n.nullable = s.nullable === true;
  const t = Array.isArray(s.type) ? s.type : (s.type ? [s.type] : []);
  for (const x of t) { if (x === 'null') n.nullable = true; else n.types.push(x); }
  if (Array.isArray(s.allOf)) for (const p of s.allOf) merge(n, norm(p, stack));
  for (const key of ['anyOf', 'oneOf']) {
    if (Array.isArray(s[key])) for (const v of s[key]) merge(n, norm(v, stack));
  }
  if (s.properties && typeof s.properties === 'object') {
    for (const [k, v] of Object.entries(s.properties)) n.props[k] = norm(v, stack);
  }
  if (Array.isArray(s.required)) for (const r of s.required) if (!n.required.includes(r)) n.required.push(r);
  if (s.items) n.items = norm(s.items, stack);
  if (Object.keys(n.props).length && !n.types.includes('object')) n.types.push('object');
  if (n.items && !n.types.includes('array')) n.types.push('array');
  return n;
}

function label(n) {
  let base;
  if (n.items) base = 'array of ' + label(n.items);
  else base = n.types.length ? n.types.join(' or ') : (Object.keys(n.props).length ? 'object' : 'any');
  if (n.format) base += ' (' + n.format + ')';
  if (n.nullable) base += ' or null';
  return base;
}

function notes(n) {
  const o = [];
  if (n.enum) o.push('enum: ' + n.enum.map(v => JSON.stringify(v)).join(', '));
  if (n.pattern) o.push('pattern: ' + n.pattern);
  if (n.def !== undefined) o.push('default: ' + JSON.stringify(n.def));
  if (n.desc) o.push(String(n.desc).replace(/\s+/g, ' ').slice(0, 120));
  return o.join('; ').replace(/\|/g, '/');
}

function flatten(n, prefix, depth, out) {
  for (const [k, v] of Object.entries(n.props)) {
    const p = prefix + k;
    out.push([p, label(v), n.required.includes(k) ? 'yes' : 'no', notes(v)]);
    if (depth < 4) {
      if (Object.keys(v.props).length) flatten(v, p + '.', depth + 1, out);
      else if (v.items && Object.keys(v.items.props).length) flatten(v.items, p + '[].', depth + 1, out);
    }
  }
}

function table(n) {
  const out = [];
  if (!Object.keys(n.props).length && n.items && Object.keys(n.items.props).length) flatten(n.items, '[].', 1, out);
  else flatten(n, '', 0, out);
  if (!out.length) return '(no fields; type: ' + label(n) + ')\n';
  return '| field | type | required | notes |\n|---|---|---|---|\n' + out.map(r => '| ' + r.join(' | ') + ' |').join('\n') + '\n';
}

const MONEY = /amount|price|cost|total|balance|value|payable|receivable|advance|discount|qty|quantity|limit|profit|paid|due/i;
function ex(n, key = '', depth = 0) {
  if (n.example !== undefined) return n.example;
  if (n.enum && n.enum.length) return n.enum[0];
  if (n.def !== undefined && n.def !== null) return n.def;
  if (depth > 5) return null;
  const hasProps = Object.keys(n.props).length > 0;
  const t = n.types[0];
  if (hasProps || t === 'object') {
    const o = {};
    for (const [k, v] of Object.entries(n.props)) o[k] = ex(v, k, depth + 1);
    return o;
  }
  if (n.items || t === 'array') return n.items ? [ex(n.items, key, depth + 1)] : [];
  if (t === 'integer' || t === 'number') return 1;
  if (t === 'boolean') return true;
  if (t === 'string') {
    if (n.format === 'date') return '2026-12-11';
    if (n.format === 'date-time') return '2026-12-11T10:00:00';
    if (n.format === 'uuid') return '00000000-0000-0000-0000-000000000000';
    if (MONEY.test(key)) return '1250.00';
    return 'string';
  }
  return null;
}

function pickMedia(content) {
  if (!content || typeof content !== 'object') return null;
  const keys = Object.keys(content);
  if (!keys.length) return null;
  const k = keys.find(x => x.includes('json')) || keys[0];
  return { type: k, media: content[k] || {} };
}

function mediaExample(media, node) {
  if (media.example !== undefined) return { v: media.example, real: true };
  if (media.examples && typeof media.examples === 'object') {
    const first = Object.values(media.examples)[0];
    if (first) {
      const o = first.$ref ? deref(first.$ref) : first;
      if (o && o.value !== undefined) return { v: o.value, real: true };
    }
  }
  if (node.example !== undefined) return { v: node.example, real: true };
  return { v: ex(node), real: false };
}

function block(media) {
  const node = norm(media.schema);
  const e = mediaExample(media, node);
  let js = JSON.stringify(e.v, null, 2);
  if (js === undefined) js = 'null';
  if (js.length > 3000) js = js.slice(0, 3000) + '\n... (truncated)';
  return table(node) + '\n' + (e.real ? 'Example from API:' : 'Example (generated placeholder, trust the table):') + '\n```json\n' + js + '\n```\n';
}

function paramsOf(pathItem, op) {
  const all = [].concat(pathItem.parameters || [], op.parameters || []);
  return all.map(p => (p && p.$ref ? deref(p.$ref) : p)).filter(p => p && (p.in === 'path' || p.in === 'query'));
}

function opMd(method, p, pathItem, op) {
  let s = '### ' + method.toUpperCase() + ' ' + p + '\n';
  const title = op.summary || op.operationId || '';
  if (title) s += title + '\n';
  if (op.description) s += String(op.description).replace(/\s+/g, ' ').slice(0, 300) + '\n';
  s += '\n';
  const ps = paramsOf(pathItem, op);
  if (ps.length) {
    s += '**Parameters**\n\n| name | in | type | required | notes |\n|---|---|---|---|---|\n';
    s += ps.map(x => { const n = norm(x.schema); return '| ' + [x.name, x.in, label(n), x.required ? 'yes' : 'no', notes(n)].join(' | ') + ' |'; }).join('\n') + '\n\n';
  }
  const rb = op.requestBody && op.requestBody.$ref ? deref(op.requestBody.$ref) : op.requestBody;
  if (rb) {
    const m = pickMedia(rb.content);
    if (m) s += '**Request body** (' + m.type + (rb.required ? ', required' : '') + ')\n\n' + block(m.media) + '\n';
  }
  const resp = op.responses || {};
  const codes = Object.keys(resp);
  for (const c of codes.filter(x => /^2/.test(x))) {
    let r = resp[c];
    if (r && r.$ref) r = deref(r.$ref);
    const m = r ? pickMedia(r.content) : null;
    s += '**Response ' + c + '**' + (m ? ' (' + m.type + ')' : '') + '\n\n';
    s += m ? block(m.media) + '\n' : ((r && r.description ? r.description : '(no body)') + '\n\n');
  }
  const errs = codes.filter(x => !/^2/.test(x));
  if (errs.length) s += '**Other responses:** ' + errs.join(', ') + ' (errors use {"error": {"code","message","fields"}})\n\n';
  return s;
}

function moduleList(paths) {
  const m = new Map();
  for (const p of Object.keys(paths)) {
    const s = segsOf(p)[0] || '(root)';
    m.set(s, (m.get(s) || 0) + 1);
  }
  return [...m.entries()].map(([k, v]) => '- ' + k + ' (' + v + ' paths)').join('\n');
}

function tagsOf(item) {
  const t = new Set();
  for (const m of METHODS) if (item[m] && Array.isArray(item[m].tags)) item[m].tags.forEach(x => t.add(x));
  return [...t];
}

function findPaths(paths, q) {
  const qs = stem(q);
  const entries = Object.entries(paths); if (EXACT) { return entries.filter(([p]) => clean(segsOf(p)[0] || '') === clean(q)).sort((x, y) => x[0].localeCompare(y[0])); }
  let hit = entries.filter(([p, item]) => {
    const first = segsOf(p)[0];
    return (first && close(stem(first), qs)) || tagsOf(item).some(t => close(stem(t), qs));
  });
  if (!hit.length) hit = entries.filter(([p]) => segsOf(p).some(s => close(stem(s), qs)));
  return hit.sort((a, b) => a[0].localeCompare(b[0]));
}

async function main() {
  const spec = await loadSpec();
  if (!spec) {
    say('Could not download the OpenAPI file. Open https://aisa-api-dev.onrender.com/docs in your browser, wait for it to load, then run this again.');
    return;
  }
  SPEC = spec;
  const paths = spec.paths || {};
  fs.mkdirSync(OUT_DIR, { recursive: true });

  if (spec.info && spec.info.description) {
    fs.writeFileSync(path.join(OUT_DIR, '_rules.md'), '# API rules and error codes (from the top of /docs)\n\n' + spec.info.description + '\n', 'utf8');
    say('Saved API rules and error codes to docs/contracts/_rules.md');
  }

  if (!queries.length) {
    console.log('Usage: node scripts/contract.mjs <module> [<module> ...]\n\nAvailable modules:\n' + moduleList(paths));
    return;
  }

  let md = '# API contract: ' + queries.join(', ') + '\n\n';
  md += 'Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.\n';
  md += 'Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).\n\n';
  let found = 0;

  for (const q of queries) {
    const hits = findPaths(paths, q);
    if (!hits.length) {
      console.log('No paths matched "' + q + '". Available modules:\n' + moduleList(paths) + '\n');
      continue;
    }
    found += hits.length;
    md += '## Module: ' + q + '\n\n';
    for (const [p, item] of hits) {
      for (const m of METHODS) if (item[m]) md += opMd(m, p, item, item[m]);
    }
  }

  if (!found) return;
  console.log(md);
  const file = path.join(OUT_DIR, queries.map(clean).join('-') + '.md');
  fs.writeFileSync(file, md, 'utf8');
  say('Saved: ' + path.relative(process.cwd(), file));
}

main().catch(e => say('Unexpected problem: ' + (e && e.message ? e.message : e)));