// Pure numeric logic, shared by the UI and node --test.
export const MAX_INPUT = 1000000;
export function clampNumber(value, min = 0, max = MAX_INPUT) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}
// Percentages and scores: first clamp to 0..1,000,000, then to 0..100.
export function clampPercent(value) { return Math.round(clampNumber(clampNumber(value), 0, 100)); }
export function clampText(value, max = 100000) {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

const METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
const FIELD_TYPES = ['string', 'number', 'boolean', 'object', 'array'];
function sanitizeField(f, fallbackId) {
  const o = f && typeof f === 'object' ? f : {};
  return {
    id: clampText(o.id, 100) || fallbackId,
    name: clampText(o.name, 300),
    type: FIELD_TYPES.includes(o.type) ? o.type : 'string',
    description: clampText(o.description, 5000),
  };
}
function sanitizeFields(list, prefix) {
  const arr = Array.isArray(list) ? list.slice(0, 100) : [];
  return arr.map((f, i) => sanitizeField(f, `${prefix}-${i + 1}`));
}
// Stored documents are never trusted as-is: wrong types, oversized lists and
// megabyte strings are repaired to a safe, renderable document.
export function sanitizeDoc(doc) {
  const d = doc && typeof doc === 'object' ? doc : {};
  const criteria = Array.isArray(d.acceptanceCriteria)
    ? d.acceptanceCriteria.slice(0, 200).map((c) => clampText(c, 5000))
    : [''];
  const rawEndpoints = Array.isArray(d.endpoints) ? d.endpoints.slice(0, 100) : [];
  const endpoints = rawEndpoints.map((ep, i) => {
    const e = ep && typeof ep === 'object' ? ep : {};
    return {
      id: clampText(e.id, 100) || `ep-${i + 1}`,
      path: clampText(e.path, 1000),
      method: METHODS.includes(e.method) ? e.method : 'GET',
      summary: clampText(e.summary, 5000),
      inputs: sanitizeFields(e.inputs, `in-${i + 1}`),
      outputs: sanitizeFields(e.outputs, `out-${i + 1}`),
    };
  });
  return {
    title: clampText(d.title, 500),
    goal: clampText(d.goal),
    audience: clampText(d.audience, 5000),
    acceptanceCriteria: criteria.length ? criteria : [''],
    endpoints: endpoints.length ? endpoints : [{
      id: 'ep-1', path: '', method: 'GET', summary: '',
      inputs: [{ id: 'in-1', name: '', type: 'string', description: '' }],
      outputs: [{ id: 'out-1', name: '', type: 'string', description: '' }],
    }],
  };
}
export function slugify(value) {
  const s = clampText(value, 500).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  return s || 'spec';
}
