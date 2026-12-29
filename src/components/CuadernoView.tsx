import { FormEvent, useMemo, useState } from 'react';
import { ChevronRight, Trash2 } from 'lucide-react';
import { useAppContext } from '../context';
import { parseISODate, relativeDay } from '../lib/dates';
import { visibleTechniques } from '../lib/progress';
import { LEVEL_LABEL, MAX_TIPS, newNote, normalize, techniqueId } from '../lib/review';
import { Position, TechLevel, TechNote } from '../types';
import { thumbnail } from '../data/links';
import { Figure } from './Figure';
import { NotebookTabs } from './MapaView';
import { TechniquePlayer } from './TechniquePlayer';
import { Choices, ErrorNote, Page, Panel, TipText, useSave } from './ui';

const POSITIONS: { value: Position; label: string }[] = [
  { value: 'De pie', label: 'De pie' }, { value: 'Pases', label: 'Pases' }, { value: 'Guardia', label: 'Guardia' },
  { value: 'Control', label: 'Control y escapes' }, { value: 'Leg locks', label: 'Piernas' },
];
type Filter = Position | 'todas' | 'mias';

export function CuadernoView() {
  const { profile, techniques, notes, validatedIds, today } = useAppContext();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('todas');
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const rows = useMemo(() => {
    const byId = new Map(notes.map((n) => [n.id, n]));
    const catalog = profile ? visibleTechniques(profile.belt, techniques) : [];
    const custom = notes.filter((n) => !catalog.some((t) => t.id === n.id));
    return [
      ...catalog.map((t) => ({ id: t.id, name: t.name, position: t.position, info: `${t.kind} ${t.tags.join(' ')} ${t.description}`, note: byId.get(t.id) })),
      ...custom.map((n) => ({ id: n.id, name: n.name, position: n.position, info: '', note: n as TechNote | undefined })),
    ];
  }, [notes, profile, techniques]);

  const q = normalize(query);
  const shown = rows.filter((r) =>
    (filter === 'todas' || (filter === 'mias' ? r.note : r.position === filter)) &&
    (!q || normalize(`${r.name} ${r.position} ${r.info} ${r.note?.tips.map((t) => t.text).join(' ') ?? ''}`).includes(q)));
  const open = rows.find((r) => r.id === openId);

  return (
    <Page title="Cuaderno" intro="Tus técnicas con los detalles que tú anotaste. La búsqueda también mira dentro de tus tips.">
      <NotebookTabs active="cuaderno" />
      <div className="mt-5 flex flex-col gap-3">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar en el cuaderno" placeholder="Triángulo, codos, media guardia…" className="field md:max-w-md" />
        <Choices<Filter> label="Filtrar" hideLabel value={filter} onChange={setFilter}
          options={[{ value: 'todas', label: 'Todas' }, { value: 'mias', label: 'Las que he visto' }, ...POSITIONS]} />
      </div>

      {shown.length === 0 && (
        <p className="mt-8 text-soft">{filter === 'mias' && !q ? 'Aquí aparecerán las técnicas de las clases que registres.' : 'No hay nada con esa búsqueda. Si es una técnica nueva, añádela abajo.'}</p>
      )}
      <div className="mt-7 flex flex-col gap-8">
        {POSITIONS.map((p) => {
          const group = shown.filter((r) => r.position === p.value);
          if (!group.length) return null;
          return (
            <section key={p.value} aria-labelledby={`p-${p.value}`}>
              <h2 id={`p-${p.value}`} className="mb-2 text-xl">{p.label}</h2>
              <ul className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
                {group.map((r) => (
                  <li key={r.id} className="border-b border-line">
                    <button onClick={() => setOpenId(r.id)} className="row">
                      {thumbnail(r.id) && <Figure frames={[thumbnail(r.id)!]} small className="w-20 shrink-0 rounded bg-sheet" />}
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-snug">{r.name}</span>
                        <span className="block truncate text-[0.9375rem] text-soft">
                          {r.note?.tips[0]?.text ?? (r.note ? `${LEVEL_LABEL[r.note.level]}, ${relativeDay(r.note.lastSeen, parseISODate(today))}` : 'Todavía no la registras')}
                        </span>
                      </span>
                      <LevelMark level={r.note?.level} />
                      <ChevronRight size={18} className="nudge shrink-0 text-soft" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <button onClick={() => setAdding(true)} className="btn btn-quiet mt-8">Añadir una técnica mía</button>

      {open && (
        <TechniquePanel key={open.id} id={open.id} name={open.name} note={open.note} validated={validatedIds.has(open.id)} onClose={() => setOpenId(null)} onOpen={setOpenId} />
      )}
      {adding && <NewTechnique initial={query} onClose={(id) => { setAdding(false); if (id) setOpenId(id); }} />}
    </Page>
  );
}

/** Tres cintas: vista, practicada, me sale. */
function LevelMark({ level }: { level?: TechLevel }) {
  return (
    <span className="flex shrink-0 gap-0.5" role="img" aria-label={level === undefined ? 'Sin registrar' : LEVEL_LABEL[level]}>
      {[0, 1, 2].map((i) => <span key={i} className={`h-7 w-1.5 rounded-sm ${level !== undefined && i <= level ? 'bg-accent' : 'bg-line'}`} />)}
    </span>
  );
}

function TechniquePanel({ id, name, note, validated, onClose, onOpen }: { id: string; name: string; note?: TechNote; validated: boolean; onClose: () => void; onOpen: (id: string) => void }) {
  const { techniques, sessions, today, saveNote, deleteNote } = useAppContext();
  const [tip, setTip] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { saving, error, run } = useSave();
  const tech = techniques.find((t) => t.id === id);
  const current = note ?? newNote(name, techniques, today);
  const history = sessions.filter((s) => s.techniques.some((t) => techniqueId(t, techniques) === id));

  const addTip = async (e: FormEvent) => {
    e.preventDefault();
    const text = tip.trim();
    if (text && await run(() => saveNote({ ...current, tips: [{ date: today, text }, ...current.tips].slice(0, MAX_TIPS) }))) setTip('');
  };

  return (
    <Panel title={name} onClose={onClose}>
      <div className="flex flex-col gap-7">
        {tech && <p className="max-w-prose text-soft">{tech.description}</p>}
        {validated && <p className="font-semibold text-accent">Validada por tu profesor</p>}

        {tech && <TechniquePlayer id={id} onOpen={onOpen} />}

        <section aria-labelledby="t-tips">
          <h3 id="t-tips" className="mb-2 text-lg">Mis tips</h3>
          <form onSubmit={addTip} className="flex gap-2">
            <input value={tip} maxLength={300} onChange={(e) => setTip(e.target.value)} aria-label="Nuevo tip" placeholder="Un detalle o un enlace de video" className="field" />
            <button disabled={saving || !tip.trim()} className="btn btn-main">Añadir</button>
          </form>
          <ul className="mt-3 flex flex-col gap-2">
            {current.tips.map((t, i) => (
              <li key={`${t.date}-${i}`} className="flex items-start justify-between gap-2 rounded-lg bg-tape py-2 pl-4 pr-1 text-[#17202e]">
                <span className="py-1.5"><span className="font-medium"><TipText>{t.text}</TipText></span> <span className="block text-sm">{relativeDay(t.date, parseISODate(today))}</span></span>
                <button aria-label={`Borrar tip: ${t.text}`} disabled={saving} className="grid size-11 shrink-0 place-items-center"
                  onClick={() => run(() => saveNote({ ...current, tips: current.tips.filter((_, j) => j !== i) }))}><Trash2 size={17} aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        </section>

        <Choices label="Cómo voy con ella" value={note ? note.level : (-1 as number)}
          options={([0, 1, 2] as TechLevel[]).map((l) => ({ value: l as number, label: LEVEL_LABEL[l] }))}
          onChange={(level) => run(() => saveNote({ ...current, level: level as TechLevel }))} />

        <section aria-labelledby="t-clases">
          <h3 id="t-clases" className="mb-2 text-lg">Clases en que la viste</h3>
          {history.length === 0 ? <p className="text-soft">Ninguna registrada todavía.</p> : (
            <ul className="flex flex-col gap-3">
              {history.slice(0, 5).map((s) => (
                <li key={s.id}><span className="font-semibold">{parseISODate(s.date).toLocaleDateString('es', { day: 'numeric', month: 'long' })}</span>{s.notes && <span className="block text-soft">{s.notes}</span>}</li>
              ))}
            </ul>
          )}
        </section>

        {note?.custom && (confirmDelete ? (
          <div className="flex flex-wrap items-center gap-3">
            <p>¿Borrar la técnica y sus tips?</p>
            <button onClick={async () => { if (await run(() => deleteNote(id))) onClose(); }} className="btn border border-danger text-danger">Borrar técnica</button>
            <button onClick={() => setConfirmDelete(false)} className="btn btn-quiet">Conservar</button>
          </div>
        ) : <button onClick={() => setConfirmDelete(true)} className="btn-text self-start text-danger">Borrar técnica</button>)}
        <ErrorNote>{error}</ErrorNote>
      </div>
    </Panel>
  );
}

function NewTechnique({ initial, onClose }: { initial: string; onClose: (id?: string) => void }) {
  const { techniques, notes, today, saveNote } = useAppContext();
  const [name, setName] = useState(initial);
  const [position, setPosition] = useState<Position>('Guardia');
  const { saving, error, run } = useSave();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const note = newNote(name, techniques, today, position);
    // Si ya existe, se abre la que hay en vez de pisar sus tips.
    if (notes.some((n) => n.id === note.id) || await run(() => saveNote(note))) onClose(note.id);
  };
  return (
    <Panel title="Añadir técnica" onClose={() => onClose()} footer={<button form="nueva" disabled={saving} className="btn btn-main w-full">Añadir técnica</button>}>
      <form id="nueva" onSubmit={submit} className="flex flex-col gap-6">
        <label className="block"><span className="mb-2 block font-semibold">Nombre</span>
          <input value={name} required maxLength={60} onChange={(e) => setName(e.target.value)} className="field" /></label>
        <Choices label="Desde dónde se hace" options={POSITIONS} value={position} onChange={setPosition} />
        <ErrorNote>{error}</ErrorNote>
      </form>
    </Panel>
  );
}
