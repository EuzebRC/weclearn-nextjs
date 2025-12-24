import fs from 'fs/promises';
import path from 'path';
import { isKebabCase, normalizeSlug } from './slug';

const dataDir = path.join(process.cwd(), 'data');

async function ensureDataDir() {
  try {
    await fs.mkdir(dataDir, { recursive: true });
  } catch (e) {
    // ignore
  }
}

export async function readJson<T>(fileName: string, fallback: T): Promise<T> {
  await ensureDataDir();
  const file = path.join(dataDir, `${fileName}.json`);
  try {
    const raw = await fs.readFile(file, 'utf8');
    return JSON.parse(raw) as T;
  } catch (err) {
    // if file doesn't exist or invalid, write fallback
    await writeJson(fileName, fallback);
    return fallback;
  }
}

export async function writeJson(fileName: string, data: any): Promise<void> {
  await ensureDataDir();
  const file = path.join(dataDir, `${fileName}.json`);
  await fs.writeFile(file, JSON.stringify(data, null, 2), 'utf8');
}

function newId() {
  if (typeof (global as any).crypto?.randomUUID === 'function') return (global as any).crypto.randomUUID();
  // fallback
  return 'id-' + Math.random().toString(36).slice(2, 10);
}

type Page = {
  id: string;
  name: string;
  slug: string;
  status: 'draft' | 'published';
  design?: any;
  createdAt: string;
  updatedAt: string;
};

type Section = {
  id: string;
  pageId: string;
  type: string;
  order: number;
  props: any;
  createdAt: string;
  updatedAt?: string;
};

type Template = {
  id: string;
  name: string;
  type: string;
  props: any;
  thumbnail?: string;
  cssHref?: string;
  createdAt: string;
};

// Pages
export async function listPages(): Promise<Page[]> {
  const pages = await readJson<Page[]>('pages', []);
  // newest first
  return pages.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
}

export async function createPage({ name, slug }: { name: string; slug?: string }): Promise<Page> {
  if (!name) throw new Error('name is required');
  if (!slug) slug = normalizeSlug(name);
  slug = normalizeSlug(slug);
  if (!isKebabCase(slug)) throw new Error('slug must be lowercase kebab-case');

  const pages = await readJson<Page[]>('pages', []);
  if (pages.find((p) => p.slug === slug)) throw new Error('slug already exists');

  const now = new Date().toISOString();
  const page: Page = { id: newId(), name, slug, status: 'draft', createdAt: now, updatedAt: now, design: {} };
  pages.push(page);
  await writeJson('pages', pages);
  return page;
}

export async function getPageById(id: string): Promise<Page | undefined> {
  const pages = await readJson<Page[]>('pages', []);
  return pages.find((p) => p.id === id);
}

export async function getPageBySlug(slug: string): Promise<Page | undefined> {
  const pages = await readJson<Page[]>('pages', []);
  return pages.find((p) => p.slug === slug);
}

export async function updatePage(id: string, patch: Partial<Pick<Page, 'name' | 'slug' | 'status' | 'design'>>): Promise<Page> {
  const pages = await readJson<Page[]>('pages', []);
  const idx = pages.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error('page not found');

  if (patch.slug) {
    const normalized = normalizeSlug(patch.slug);
    if (!isKebabCase(normalized)) throw new Error('slug must be lowercase kebab-case');
    const conflict = pages.find((p) => p.slug === normalized && p.id !== id);
    if (conflict) throw new Error('slug already exists');
    pages[idx].slug = normalized;
  }
  if (patch.name !== undefined) pages[idx].name = patch.name as string;
  if (patch.status !== undefined) pages[idx].status = patch.status as 'draft' | 'published';
  if (patch.design !== undefined) pages[idx].design = patch.design as any;
  pages[idx].updatedAt = new Date().toISOString();
  await writeJson('pages', pages);
  return pages[idx];
}

export async function deletePage(id: string): Promise<void> {
  const pages = await readJson<Page[]>('pages', []);
  const filtered = pages.filter((p) => p.id !== id);
  await writeJson('pages', filtered);
  // also remove sections belonging to this page
  const sections = await readJson<Section[]>('sections', []);
  const remaining = sections.filter((s) => s.pageId !== id);
  await writeJson('sections', remaining);
}

// Sections
export async function listSections(pageId?: string): Promise<Section[]> {
  const sections = await readJson<Section[]>('sections', []);
  const filtered = pageId ? sections.filter((s) => s.pageId === pageId) : sections;
  return filtered.sort((a, b) => a.order - b.order);
}

export async function addSection(pageId: string, { type, props = {} }: { type: string; props?: any }): Promise<Section> {
  if (!pageId) throw new Error('pageId is required');
  if (!type) throw new Error('type is required');

  const sections = await readJson<Section[]>('sections', []);
  const pageSections = sections.filter((s) => s.pageId === pageId);
  const maxOrder = pageSections.reduce((max, s) => Math.max(max, s.order), -1);
  const now = new Date().toISOString();
  const section: Section = { id: newId(), pageId, type, order: maxOrder + 1, props, createdAt: now, updatedAt: now };
  sections.push(section);
  await writeJson('sections', sections);
  return section;
}

export async function updateSection(sectionId: string, patch: Partial<Pick<Section, 'props' | 'order' | 'type'>>): Promise<Section> {
  const sections = await readJson<Section[]>('sections', []);
  const idx = sections.findIndex((s) => s.id === sectionId);
  if (idx === -1) throw new Error('section not found');
  if (patch.props !== undefined) sections[idx].props = patch.props as any;
  if (patch.order !== undefined) sections[idx].order = patch.order as number;
  if (patch.type !== undefined) sections[idx].type = patch.type as string;
  sections[idx].updatedAt = new Date().toISOString();
  await writeJson('sections', sections);
  return sections[idx];
}

export async function deleteSection(sectionId: string): Promise<void> {
  const sections = await readJson<Section[]>('sections', []);
  const filtered = sections.filter((s) => s.id !== sectionId);
  await writeJson('sections', filtered);
}

export async function reorderSection(sectionId: string, direction: 'up' | 'down'): Promise<void> {
  const sections = await readJson<Section[]>('sections', []);
  const idx = sections.findIndex((s) => s.id === sectionId);
  if (idx === -1) throw new Error('section not found');
  const section = sections[idx];
  const pageSections = sections.filter((s) => s.pageId === section.pageId).sort((a, b) => a.order - b.order);
  const pos = pageSections.findIndex((s) => s.id === sectionId);
  if (pos === -1) throw new Error('section not found in page');
  let targetPos = direction === 'up' ? pos - 1 : pos + 1;
  if (targetPos < 0 || targetPos >= pageSections.length) return; // no-op

  // swap orders
  const targetSection = pageSections[targetPos];
  const tmp = section.order;
  section.order = targetSection.order;
  targetSection.order = tmp;

  // write back: we need to replace the items in sections array
  const updated = sections.map((s) => {
    if (s.id === section.id) return section;
    if (s.id === targetSection.id) return targetSection;
    return s;
  });
  await writeJson('sections', updated);
}

// Templates
export async function listTemplates(): Promise<Template[]> {
  return await readJson<Template[]>('templates', []);
}

export async function updateTemplate(templateId: string, patch: Partial<Pick<Template, 'name' | 'props' | 'thumbnail' | 'cssHref'>>): Promise<Template> {
  const templates = await readJson<Template[]>('templates', []);
  const idx = templates.findIndex((t) => t.id === templateId);
  if (idx === -1) throw new Error('template not found');
  if (patch.name !== undefined) templates[idx].name = patch.name as string;
  if (patch.props !== undefined) templates[idx].props = patch.props as any;
  if ((patch as any).thumbnail !== undefined) templates[idx].thumbnail = (patch as any).thumbnail;
  if ((patch as any).cssHref !== undefined) (templates[idx] as any).cssHref = (patch as any).cssHref;
  await writeJson('templates', templates);
  return templates[idx];
}

export async function seedTemplatesIfEmpty(): Promise<Template[]> {
  const templates = await readJson<Template[]>('templates', []);
  if (templates.length > 0) return templates;

  const now = new Date().toISOString();
  const newTemplates: Template[] = [];

  // hero templates (rich content matching templet-html)
  for (let i = 1; i <= 5; i++) {
    newTemplates.push({
      id: newId(),
      name: `Hero ${i}`,
      type: 'hero',
      props: {
        badge: '🚀 Welcome to WECLEARN • Worldwide E-Learning Campus',
        headline: i === 1 ? 'The best E‑Learning &\nCertification Platform.' : `Hero headline ${i}`,
        subtitle:
          'Discover endless learning possibilities with us. From UK degree progression through vocationally related pathways to professional certifications like PMP, PHRi, CIPS, and IT courses, we’re your gateway to educational excellence.',
        primaryCtaText: 'Explore Certifications',
        primaryCtaHref: '#categories',
        secondaryCtaText: 'Tech Support Opportunities',
        secondaryCtaHref: '#categories',
        imageSrc: '/images/hero.svg',
        stats: [
          { value: '73+', label: 'Legacy site pages' },
          { value: '4', label: 'Certification tracks' },
          { value: '100%', label: 'Mobile-first redesign' },
        ],
      },
      thumbnail: '/templates/thumbs/hero.svg',
      cssHref: '/templates/weclearn.css',
      createdAt: now,
    });
  }
  // testimonials (rich items)
  for (let i = 1; i <= 5; i++) {
    newTemplates.push({
      id: newId(),
      name: `Testimonial ${i}`,
      type: 'testimonialsMarquee',
      props: {
        items: [
          { quote: 'IELTS prep lessons were clear and the mock tests boosted my score.', author: 'Grace U.', role: 'Student', stars: 5 },
          { quote: 'I finally understood cloud basics and started Azure confidently.', author: 'Jean P.', role: 'IT Support', stars: 5 },
        ],
      },
      thumbnail: '/templates/thumbs/testimonial.svg',
      cssHref: '/templates/weclearn.css',
      createdAt: now,
    });
  }
  // faqs
  for (let i = 1; i <= 5; i++) {
    newTemplates.push({
      id: newId(),
      name: `FAQ ${i}`,
      type: 'paragraph',
      props: { text: `Q${i}: Question ${i}?\nA: Answer ${i}` },
      thumbnail: '/templates/thumbs/faq.svg',
      cssHref: '/templates/weclearn.css',
      createdAt: now,
    });
  }

  // Templates extracted from templet-html/index.html
  newTemplates.push({
    id: newId(),
    name: 'Hero — WECLEARN',
    type: 'hero',
    props: {
      badge: '🚀 Welcome to WECLEARN • Worldwide E-Learning Campus',
      title: 'The best E‑Learning &\nCertification Platform.',
      subtitle:
        'Discover endless learning possibilities with us. From UK degree progression through vocationally related pathways to professional certifications like PMP, PHRi, CIPS, and IT courses, we’re your gateway to educational excellence.',
      primaryCtaText: 'Explore Certifications',
      primaryCtaHref: '#categories',
      secondaryCtaText: 'Tech Support Opportunities',
      secondaryCtaHref: '#categories',
      imageSrc: '/images/hero.svg',
    },
    cssHref: '/templates/weclearn.css',
    thumbnail: '/templates/thumbs/hero-weclearn.svg',
    createdAt: now,
  });

  newTemplates.push({
    id: newId(),
    name: 'Categories Overview',
    type: 'container',
    props: {
      columns: 3,
      rows: 1,
      children: [
        { id: newId(), type: 'heading', props: { text: 'Categories of subject to explore' } },
        { id: newId(), type: 'paragraph', props: { text: "Explore categories of subjects and learn from certified experts. Earn dual accreditation from the Government of Rwanda and prestigious professional bodies through our accredited higher learning institutions." } },
        { id: newId(), type: 'container', props: { columns: 3, children: [
          { id: newId(), type: 'paragraph', props: { text: 'PMI® Professional Course' } },
          { id: newId(), type: 'paragraph', props: { text: 'HRCI® Professional Course' } },
          { id: newId(), type: 'paragraph', props: { text: 'CIPS® Professional Course' } },
        ] } }
      ]
    },
    cssHref: '/templates/weclearn.css',
    thumbnail: '/templates/thumbs/categories-overview.svg',
    createdAt: now,
  });

  newTemplates.push({
    id: newId(),
    name: 'How It Works — Steps',
    type: 'container',
    props: {
      columns: 1,
      rows: 1,
      children: [
        { id: newId(), type: 'heading', props: { text: 'How it works at WEC' } },
        { id: newId(), type: 'paragraph', props: { text: 'A Guide to Get started' } },
        { id: newId(), type: 'container', props: { columns: 3, children: [
          { id: newId(), type: 'heading', props: { text: 'Register at WEC' } },
          { id: newId(), type: 'heading', props: { text: 'View the Categories of courses' } },
          { id: newId(), type: 'heading', props: { text: 'Explore Skills and Certifications' } },
        ] } }
      ]
    },
    cssHref: '/templates/weclearn.css',
    thumbnail: '/templates/thumbs/how-it-works.svg',
    createdAt: now,
  });

  newTemplates.push({
    id: newId(),
    name: 'Testimonials Marquee',
    type: 'testimonialsMarquee',
    props: {
      items: [
        { quote: 'IELTS prep lessons were clear and the mock tests boosted my score.', name: 'Grace U.', role: 'Student', stars: 5 },
        { quote: 'I finally understood cloud basics and started Azure confidently.', name: 'Jean P.', role: 'IT Support', stars: 5 },
        { quote: 'Great trainers and very professional communication throughout.', name: 'Diane K.', role: 'Operations', stars: 5 },
      ]
    },
    cssHref: '/templates/weclearn.css',
    thumbnail: '/templates/thumbs/testimonials-marquee.svg',
    createdAt: now,
  });

  newTemplates.push({
    id: newId(),
    name: 'Course Cards Grid',
    type: 'container',
    props: {
      columns: 3,
      children: [
        { id: newId(), type: 'paragraph', props: { text: 'PMI® Professional Course' } },
        { id: newId(), type: 'paragraph', props: { text: 'HRCI® Professional Course' } },
        { id: newId(), type: 'paragraph', props: { text: 'CIPS® Professional Course' } },
      ]
    },
    cssHref: '/templates/weclearn.css',
    thumbnail: '/templates/thumbs/course-cards-grid.svg',
    createdAt: now,
  });

  await writeJson('templates', newTemplates);
  return newTemplates;
}

export default {
  readJson,
  writeJson,
  listPages,
  createPage,
  getPageById,
  getPageBySlug,
  updatePage,
  listSections,
  addSection,
  updateSection,
  deleteSection,
  deletePage,
  reorderSection,
  listTemplates,
  seedTemplatesIfEmpty,
  updateTemplate,
};
