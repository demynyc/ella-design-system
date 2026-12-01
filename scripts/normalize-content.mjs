// Rewrites content/ JSON files with their keys in the dashboard's field order,
// so the dashboard's first save of a file only changes what was edited
// (it writes keys in the order the form lists them).
//
//   node scripts/normalize-content.mjs          rewrite files
//   node scripts/normalize-content.mjs --check  list files that would change

import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { adminConfig } from './admin.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const siteConfig = JSON.parse(await readFile(join(ROOT, 'site.config.json'), 'utf8'));
const config = await adminConfig(siteConfig);
const check = process.argv.includes('--check');

function order(value, fields) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !fields) return value;
  const out = {};
  for (const f of fields) if (f.name in value) out[f.name] = shape(value[f.name], f);
  for (const k of Object.keys(value)) if (!(k in out)) out[k] = value[k]; // keys the form doesn't know: keep, at the end
  return out;
}

function shape(value, f) {
  if (f.widget === 'object') return order(value, f.fields);
  if (f.widget === 'list' && Array.isArray(value)) {
    if (f.types) {
      const typeKey = f.typeKey || 'type';
      return value.map((item) => {
        const t = item && f.types.find((x) => x.name === item[typeKey]);
        if (!t) return item;
        const o = order(item, t.fields);
        return { [typeKey]: item[typeKey], ...o };
      });
    }
    if (f.fields) return value.map((item) => order(item, f.fields));
  }
  return value;
}

const jobs = [];
for (const c of config.collections) {
  if (c.files) for (const file of c.files) jobs.push([join(ROOT, file.file), file.fields]);
  if (c.folder) {
    const dir = join(ROOT, c.folder);
    for (const n of (await readdir(dir)).filter((x) => x.endsWith('.json'))) jobs.push([join(dir, n), c.fields]);
  }
}

let changed = 0;
for (const [path, fields] of jobs) {
  const before = await readFile(path, 'utf8');
  const after = JSON.stringify(order(JSON.parse(before), fields), null, 2) + '\n';
  if (after !== before) {
    changed++;
    console.log((check ? 'would change ' : 'normalized ') + relative(ROOT, path));
    if (!check) await writeFile(path, after);
  }
}
console.log(changed ? `${changed} file(s) ${check ? 'need normalizing' : 'normalized'}.` : 'All content files already in dashboard order.');
if (check && changed) process.exitCode = 1;
