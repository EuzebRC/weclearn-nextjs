import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'data');

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function readJson(filename) {
  const fp = path.join(dataDir, filename);
  const txt = await fs.readFile(fp, 'utf8');
  return JSON.parse(txt);
}

async function writeJson(filename, obj) {
  const fp = path.join(dataDir, filename);
  await fs.writeFile(fp, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}

async function main() {
  const templates = await readJson('templates.json');
  let pages = await readJson('pages.json');
  let sections = await readJson('sections.json');

  const templateSlugs = new Set(templates.map(t => slugify(t.name)));
  const templateCss = new Set(templates.map(t => t.cssHref).filter(Boolean));

  const pagesToRemove = new Set();

  for (const p of pages) {
    if (p.status && p.status !== 'draft') continue; // keep published pages
    const slug = (p.slug || '').toLowerCase();
    if (templateSlugs.has(slug)) {
      pagesToRemove.add(p.id);
      continue;
    }
    const css = p.design && p.design.importedTemplateCss;
    if (css && templateCss.has(css)) {
      pagesToRemove.add(p.id);
    }
  }

  if (pagesToRemove.size === 0) {
    console.log('No seeded template pages found to remove.');
    return;
  }

  const beforePages = pages.length;
  const beforeSections = sections.length;

  pages = pages.filter(p => !pagesToRemove.has(p.id));
  sections = sections.filter(s => !pagesToRemove.has(s.pageId));

  await writeJson('pages.json', pages);
  await writeJson('sections.json', sections);

  console.log(`Removed ${beforePages - pages.length} pages and ${beforeSections - sections.length} sections.`);
  console.log('Removed page IDs:', Array.from(pagesToRemove).slice(0, 200));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
