/** Llama a la API de ROLO con la sesión de la persona. Lanza un Error con mensaje en español. */
export async function callApi<T>(path: string, token: string | null, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  }).catch(() => { throw new Error('Sin conexión. Inténtalo cuando tengas señal.'); });
  if (!(res.headers.get('content-type') || '').includes('application/json')) throw new Error('El servicio de IA no está disponible ahora.');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo completar.');
  return data;
}

let ai: Promise<boolean> | undefined;
/** ¿El servidor tiene la IA configurada? Si no, no se muestran sus botones. */
export const aiAvailable = () =>
  (ai ??= fetch('/api/health').then((r) => r.json()).then((d) => d.ai === true).catch(() => { ai = undefined; return false; }));
