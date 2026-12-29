export const MAX_NOTES = 1000;

export type Organized = { techniques: { name: string; tip: string }[]; focus: string };

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

/** La respuesta de la IA no es de fiar: se recorta a la forma y tamaños que aceptan las reglas. */
export function cleanOrganized(raw: unknown): Organized {
  const r = (raw ?? {}) as { techniques?: unknown; focus?: unknown };
  const seen = new Set<string>();
  const techniques = (Array.isArray(r.techniques) ? r.techniques : [])
    .map((t) => ({ name: text(t?.name, 60), tip: text(t?.tip, 300) }))
    .filter((t) => t.name && !seen.has(t.name) && seen.add(t.name))
    .slice(0, 8);
  return { techniques, focus: text(r.focus, 200) };
}
