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
  const page: Page = { id: newId(), name, slug, status: 'draft', createdAt: now, updatedAt: now };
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

export async function updatePage(id: string, patch: Partial<Pick<Page, 'name' | 'slug' | 'status'>>): Promise<Page> {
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
  pages[idx].updatedAt = new Date().toISOString();
  await writeJson('pages', pages);
  return pages[idx];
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

export async function seedTemplatesIfEmpty(): Promise<Template[]> {
  const templates = await readJson<Template[]>('templates', []);
  if (templates.length > 0) return templates;

  const now = new Date().toISOString();
  const newTemplates: Template[] = [];

  // hero templates
  for (let i = 1; i <= 5; i++) {
    newTemplates.push({ id: newId(), name: `Hero ${i}`, type: 'hero', props: { headline: `Hero headline ${i}`, cta: 'Get started' }, createdAt: now });
  }
  // testimonials
  for (let i = 1; i <= 5; i++) {
    newTemplates.push({ id: newId(), name: `Testimonial ${i}`, type: 'testimonial', props: { author: `User ${i}`, quote: `This is testimonial ${i}` }, createdAt: now });
  }
  // faqs
  for (let i = 1; i <= 5; i++) {
    newTemplates.push({ id: newId(), name: `FAQ ${i}`, type: 'faq', props: { q: `Question ${i}?`, a: `Answer ${i}` }, createdAt: now });
  }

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
  reorderSection,
  listTemplates,
  seedTemplatesIfEmpty,
};
