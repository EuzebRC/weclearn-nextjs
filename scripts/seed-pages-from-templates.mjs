import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'data');

function slugify(text) {
  return String(text)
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
  const pages = await readJson('pages.json');
  const sections = await readJson('sections.json');

  const existingSlugs = new Set(pages.map(p => p.slug));

  let addedPages = 0;
  let addedSections = 0;

  for (const tpl of templates) {
    // create a page for each template if a page with same slug doesn't exist
    const base = tpl.name || tpl.id || 'template';
    const slug = slugify(base || tpl.id);
    if (existingSlugs.has(slug)) continue;

    const pageId = randomUUID();
    const now = new Date().toISOString();

    const page = {
      id: pageId,
      name: slug,
      slug,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
      design: {
        importedTemplateCss: tpl.cssHref || tpl.cssHref === null ? tpl.cssHref : (tpl.cssHref || '/templates/weclearn.css')
      }
    };

    pages.push(page);
    existingSlugs.add(slug);
    addedPages++;

    // create a section representing the template
    const section = {
      id: randomUUID(),
      pageId,
      type: tpl.type || 'container',
      order: 0,
      props: tpl.props || {},
      createdAt: now,
      updatedAt: now
    };

    sections.push(section);
    addedSections++;
  }

  await writeJson('pages.json', pages);
  await writeJson('sections.json', sections);

  console.log(`Added ${addedPages} pages and ${addedSections} sections from ${templates.length} templates.`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
