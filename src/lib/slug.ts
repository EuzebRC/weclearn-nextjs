export function isKebabCase(s: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
}

export function normalizeSlug(s: string) {
  return s.trim().toLowerCase().replace(/[^a-z0-9\-]+/g, '-').replace(/-+/g, '-').replace(/(^-|-$)/g, '');
}
