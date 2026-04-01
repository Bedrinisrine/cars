/**
 * Prefixes API origin for `/uploads/...` paths when the app is hosted separately from the backend.
 * Set `VITE_API_URL` (origin only) or `VITE_API_BASE_URL` (…/api) in production.
 */
export function mediaUrl(src) {
  if (src == null || src === '') return '';
  const s = String(src);
  if (/^https?:\/\//i.test(s) || s.startsWith('data:') || s.startsWith('blob:')) return s;
  let base = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
  if (!base) {
    const b = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
    base = b.replace(/\/api$/i, '');
  }
  return s.startsWith('/') ? `${base}${s}` : `${base}/${s}`;
}
