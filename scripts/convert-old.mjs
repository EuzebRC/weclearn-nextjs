import fs from 'fs/promises';
import path from 'path';

const oldDir = path.join(process.cwd(), 'old-version', 'weclearn');
const templatesFile = path.join(process.cwd(), 'data', 'templates.json');
const thumbsDir = path.join(process.cwd(), 'public', 'templates', 'thumbs');
const uploadsOld = '/uploads/old';

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 40);
}

async function ensureDir(dir) {
  try {
    await fs.mkdir(dir, { recursive: true });
  } catch (e) {}
}

function textFromHtml(html) {
  // very small sanitizer: remove scripts/styles and tags
  const withoutScripts = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  const withoutStyles = withoutScripts.replace(/<style[\s\S]*?<\/style>/gi, '');
  const text = withoutStyles.replace(/<[^>]+>/g, ' ');
  return text.replace(/\s+/g, ' ').trim();
}

async function run() {
  await ensureDir(thumbsDir);
  // read existing templates.json
  let templatesRaw = await fs.readFile(templatesFile, 'utf8');
  let templates = [];
  try {
    templates = JSON.parse(templatesRaw);
  } catch (e) {
    console.error('Failed to parse templates.json:', e.message);
    process.exit(1);
  }

  const files = await fs.readdir(oldDir);
  for (const f of files) {
    const p = path.join(oldDir, f);
    const stat = await fs.stat(p);
    if (stat.isDirectory()) continue;
    if (!f.endsWith('.html')) continue;

    const nameBase = path.basename(f, '.html');
    const html = await fs.readFile(p, 'utf8');

    // extract <title>
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    const title = (titleMatch && titleMatch[1].trim()) || nameBase;

    // extract first h1/h2/h3
    const hMatch = html.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i);
    const heading = (hMatch && hMatch[1].replace(/<[^>]+>/g, '').trim()) || title;

    // extract first paragraph
    const pMatch = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    const para = (pMatch && pMatch[1].replace(/<[^>]+>/g, '').trim()) || textFromHtml(html).slice(0, 300);

    // extract first image src
    const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
    let img = imgMatch ? imgMatch[1] : null;
    if (img && img.startsWith('image/')) img = uploadsOld + '/' + img.split('/').slice(1).join('/');
    else if (img && img.startsWith('./image/')) img = uploadsOld + '/' + img.split('/').slice(2).join('/');
    else if (img && !img.startsWith('http')) img = uploadsOld + '/' + path.basename(img);

    const id = 'tpl-legacy-' + slugify(nameBase);
    // avoid duplicates
    if (templates.some((t) => t.id === id)) {
      console.log('Skipping existing', id);
      continue;
    }

    const tpl = {
      id,
      name: `Legacy — ${title}`,
      type: 'container',
      props: {
        columns: 1,
        children: [
          { id: id + '-h', type: 'heading', props: { text: heading } },
          { id: id + '-p', type: 'paragraph', props: { text: para } },
        ],
      },
      thumbnail: `/templates/thumbs/${id}.svg`,
      cssHref: '/templates/weclearn.css',
      createdAt: new Date().toISOString(),
    };

    if (img) {
      tpl.props.children.push({ id: id + '-img', type: 'image', props: { src: img, alt: heading } });
    }

    // add a CTA button to contact
    tpl.props.children.push({ id: id + '-btn', type: 'button', props: { text: 'Contact us', href: '/contact' } });

    templates.push(tpl);

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#ffffff"/><text x="60" y="60" font-family="Inter, Arial" font-size="28" font-weight="700" fill="#0f172a">${tpl.name}</text></svg>`;
    await fs.writeFile(path.join(thumbsDir, `${id}.svg`), svg, 'utf8');
    console.log('Added template', id);
  }

  await fs.writeFile(templatesFile, JSON.stringify(templates, null, 2), 'utf8');
  console.log('Wrote templates.json with', templates.length, 'templates');
}

run().catch((err) => { console.error(err); process.exit(1); });
