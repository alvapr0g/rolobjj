import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useAppContext } from '../context';
import { SessionType, TrainingSession } from '../types';
import { addDays, parseISODate, toISODate } from '../lib/dates';
import { aiAvailable, callApi } from '../lib/api';
import { useDraft } from '../lib/draft';
import { visibleTechniques } from '../lib/progress';
import { normalize } from '../lib/review';
import { Choices, ErrorNote, Panel, useSave } from './ui';

const TYPES: { value: SessionType; label: string }[] = [
  { value: 'Clase', label: 'Clase' }, { value: 'Rolling', label: 'Rolling' }, { value: 'Drilling', label: 'Drilling' },
];
const EFFORT = [{ value: 3, label: 'Suave' }, { value: 6, label: 'Medio' }, { value: 8, label: 'Fuerte' }, { value: 10, label: 'Al límite' }];
const nearestEffort = (rpe: number) => EFFORT.reduce((a, b) => (Math.abs(b.value - rpe) < Math.abs(a.value - rpe) ? b : a)).value;

type Organized = { techniques: { name: string; tip: string }[]; focus: string };

export function LogView({ session, onClose, onSaved }: { session?: TrainingSession; onClose: () => void; onSaved: (message: string) => void }) {
  const { authUser, profile, sessions, techniques, today, addSession, updateSession, deleteSession, getIdToken, isDemo } = useAppContext();
  const { saving, error, setError, run } = useSave();
  const [form, setForm, clearDraft] = useDraft(`rolo-borrador-${authUser?.uid}-${session?.id ?? 'nueva'}`, {
    type: session?.type ?? ('Clase' as SessionType),
    date: session?.date ?? today,
    duration: session?.duration ?? sessions[0]?.duration ?? 60,
    rpe: session?.rpe ?? 6,
    notes: session?.notes ?? '',
    focus: session?.focus ?? '',
    techniques: session?.techniques ?? ([] as string[]),
    tips: {} as Record<string, string>,
  }, (f) => Boolean(session || f.notes.trim() || f.focus.trim() || f.techniques.length));
  const [query, setQuery] = useState('');
  const [ai, setAi] = useState(false);
  const [organizing, setOrganizing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = (update: Partial<typeof form>) => setForm({ ...form, ...update });

  useEffect(() => { if (!isDemo) aiAvailable().then(setAi); }, [isDemo]);

  const yesterday = toISODate(addDays(parseISODate(today), -1));
  const options = useMemo(() => {
    const chosen = new Set(form.techniques.map(normalize));
    const q = normalize(query);
    const catalog = profile ? visibleTechniques(profile.belt, techniques).map((t) => t.name) : [];
    const recent = [...new Set(sessions.flatMap((s) => s.techniques))];
    const pool = q ? [...new Set([...catalog, ...recent])].filter((n) => normalize(n).includes(q)) : recent;
    return pool.filter((n) => !chosen.has(normalize(n))).slice(0, 5);
  }, [query, form.techniques, profile, techniques, sessions]);
  const isNew = query.trim() !== '' && ![...options, ...form.techniques].some((n) => normalize(n) === normalize(query));

  const addTechnique = (name: string) => {
    const n = name.trim().slice(0, 60);
    if (n && form.techniques.length < 12) set({ techniques: [...form.techniques, n] });
    setQuery('');
  };

  const organize = async () => {
    setOrganizing(true);
    setError(null);
    try {
      const r = await callApi<Organized>('/api/organize-notes', await getIdToken(), { text: form.notes });
      const tips = { ...form.tips };
      r.techniques.forEach((t) => { if (t.tip && !tips[t.name]) tips[t.name] = t.tip; });
      set({
        techniques: [...new Set([...form.techniques, ...r.techniques.map((t) => t.name)])].slice(0, 12),
        tips, focus: form.focus || r.focus,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo ordenar.');
    } finally {
      setOrganizing(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!Number.isInteger(form.duration) || form.duration < 1 || form.duration > 480) return setError('La duración debe estar entre 1 y 480 minutos.');
    if (!form.date || form.date > today) return setError('Elige la fecha de la clase, de hoy hacia atrás.');
    const { tips, ...rest } = form;
    const data = { ...rest, notes: form.notes.trim(), focus: form.focus.trim() };
    if (await run(() => (session ? updateSession(session.id, data, tips) : addSession(data, tips)))) {
      clearDraft();
      onSaved(session ? 'Cambios guardados' : 'Clase guardada. Una puntada más en tu cinturón.');
    }
  };

  const remove = async () => {
    if (session && await run(() => deleteSession(session.id))) {
      clearDraft();
      onSaved('Clase eliminada');
    }
  };

  return (
    <Panel title={session ? 'Editar clase' : 'Registrar clase'} onClose={onClose}
      footer={
        <button form="log" type="submit" disabled={saving} className="btn btn-main w-full">{saving ? 'Guardando…' : session ? 'Guardar cambios' : 'Guardar clase'}</button>
      }>
      <form id="log" onSubmit={submit} className="flex flex-col gap-7">
        {!session && <p className="text-soft">Con guardar ya cuenta. Lo demás es opcional, y si cierras a la mitad no se pierde.</p>}

        <div className="flex flex-col gap-4">
          <Choices label="Qué hiciste" options={TYPES} value={form.type} onChange={(type) => set({ type })} />
          <div>
            <Choices label="Cuándo" options={[{ value: today, label: 'Hoy' }, { value: yesterday, label: 'Ayer' }]} value={form.date} onChange={(date) => set({ date })} />
            <label className="mt-2 flex items-center gap-3 text-soft">Otro día
              <input type="date" value={form.date} max={today} onChange={(e) => set({ date: e.target.value })} className="field max-w-48" />
            </label>
          </div>
        </div>

        <div>
          <label htmlFor="notes" className="mb-2 block font-semibold">Cuéntame la clase</label>
          <textarea id="notes" rows={4} maxLength={1000} value={form.notes} onChange={(e) => set({ notes: e.target.value })} className="field"
            placeholder="Como salga. Puedes dictarlo con el micrófono de tu teclado." />
          {ai && (
            <button type="button" onClick={organize} disabled={organizing || form.notes.trim().length < 10} className="btn btn-quiet mt-2">
              <Sparkles size={18} aria-hidden="true" />{organizing ? 'Ordenando…' : 'Sacar técnicas y tips con IA'}
            </button>
          )}
        </div>

        <div>
          <label htmlFor="tech" className="mb-2 block font-semibold">Técnicas que vieron</label>
          {form.techniques.length > 0 && (
            <ul className="mb-3 flex flex-col gap-2">
              {form.techniques.map((name) => (
                <li key={name} className="rounded-lg bg-sheet p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{name}</span>
                    <button type="button" aria-label={`Quitar ${name}`} onClick={() => set({ techniques: form.techniques.filter((t) => t !== name) })}
                      className="-my-1 grid size-11 place-items-center rounded-lg hover:bg-well"><X size={18} aria-hidden="true" /></button>
                  </div>
                  <input value={form.tips[name] ?? ''} maxLength={300} aria-label={`Tip de ${name}`} placeholder="El detalle que no quiero olvidar"
                    onChange={(e) => set({ tips: { ...form.tips, [name]: e.target.value } })} className="field mt-1" />
                </li>
              ))}
            </ul>
          )}
          <input id="tech" value={query} maxLength={60} autoComplete="off" onChange={(e) => setQuery(e.target.value)} className="field" placeholder="Busca o escribe una nueva"
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTechnique(options[0] ?? query); } }} />
          <div className="mt-2 flex flex-wrap gap-2">
            {options.map((n) => <button key={n} type="button" onClick={() => addTechnique(n)} className="chip">{n}</button>)}
            {isNew && <button type="button" onClick={() => addTechnique(query)} className="chip">Añadir “{query.trim()}”</button>}
          </div>
        </div>

        <div>
          <label htmlFor="focus" className="mb-2 block font-semibold">Una sola cosa para la próxima clase</label>
          <input id="focus" value={form.focus} maxLength={200} onChange={(e) => set({ focus: e.target.value })} className="field" placeholder="Por ejemplo: codos adentro" />
        </div>

        <div className="flex flex-col gap-4">
          <Choices label="Qué tan duro fue" options={EFFORT} value={nearestEffort(form.rpe)} onChange={(rpe) => set({ rpe })} />
          <div>
            <Choices label="Cuánto duró" options={[60, 90, 120].map((v) => ({ value: v, label: `${v} min` }))} value={form.duration} onChange={(duration) => set({ duration })} />
            <label className="mt-2 flex items-center gap-3 text-soft">Otros minutos
              <input type="number" inputMode="numeric" min={1} max={480} value={form.duration || ''} onChange={(e) => set({ duration: parseInt(e.target.value, 10) || 0 })} className="field max-w-28" />
            </label>
          </div>
        </div>

        {session && (
          confirmDelete ? (
            <div className="flex flex-wrap items-center gap-3">
              <p>¿Eliminar esta clase? Los tips quedan en tu cuaderno.</p>
              <button type="button" onClick={remove} disabled={saving} className="btn border border-danger text-danger">Eliminar clase</button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="btn btn-quiet">Conservar</button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmDelete(true)} className="btn-text self-start text-danger">Eliminar clase</button>
          )
        )}
        <ErrorNote>{error}</ErrorNote>
      </form>
    </Panel>
  );
}
