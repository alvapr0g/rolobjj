import { useState } from 'react';
import { useAppContext } from '../context';
import { applyRecall, BATCH, dueNotes, Recall } from '../lib/review';
import { TechNote, ViewState } from '../types';
import { ErrorNote, Page, useSave } from './ui';

const ANSWERS: { value: Recall; label: string; hint: string }[] = [
  { value: 'nada', label: 'Se me borró', hint: 'Vuelve mañana' },
  { value: 'a-medias', label: 'A medias', hint: 'Vuelve pronto' },
  { value: 'la-tengo', label: 'La tengo', hint: 'Vuelve más tarde' },
];

export function RepasoView({ onNavigate }: { onNavigate: (v: ViewState) => void }) {
  const { notes, techniques, sessions, today, saveNote } = useAppContext();
  const [batch, setBatch] = useState<TechNote[]>(() => dueNotes(notes, today).slice(0, BATCH));
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const { saving, error, run } = useSave();
  const pending = dueNotes(notes, today);

  // Al entrar directo a esta pantalla, las fichas pueden llegar después del primer render.
  if (batch.length === 0 && pending.length > 0) setBatch(pending.slice(0, BATCH));

  const note = batch[index];
  if (!note) {
    return (
      <Page title={batch.length ? 'Listo por hoy' : 'Nada que repasar'}>
        <p className="max-w-prose">
          {batch.length
            ? `Repasaste ${batch.length === 1 ? 'una técnica' : `${batch.length} técnicas`}. Volverán a aparecer justo antes de que se te olviden.`
            : 'Cuando registres una clase con técnicas, aparecerán aquí al día siguiente y luego cada vez más espaciadas.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={() => onNavigate('hoy')} className="btn btn-main">Volver a Hoy</button>
          {batch.length > 0 && pending.length > 0 && (
            <button onClick={() => { setBatch(pending.slice(0, BATCH)); setIndex(0); }} className="btn btn-quiet">Repasar otra tanda</button>
          )}
        </div>
      </Page>
    );
  }

  const tech = techniques.find((t) => t.id === note.id);
  const inClass = sessions.find((s) => s.techniques.includes(note.name) && s.notes);
  const answer = async (recall: Recall) => {
    if (await run(() => saveNote(applyRecall(note, recall, today)))) {
      setOpen(false);
      setIndex(index + 1);
    }
  };

  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-5 pb-6 pt-6 md:px-10 md:pt-10">
      <p className="text-soft">Técnica {index + 1} de {batch.length}</p>
      <h1 className="mt-1 text-4xl md:text-5xl">{note.name}</h1>
      <p className="mt-4 max-w-prose text-lg">Cierra los ojos y hazla en tu cabeza: ¿qué agarras primero?, ¿dónde va tu cadera?, ¿cómo termina?</p>

      {open ? (
        <div className="mt-6 flex flex-col gap-6">
          {note.tips.length > 0 && (
            <section aria-labelledby="mis-tips">
              <h2 id="mis-tips" className="mb-2 text-lg">Lo que anotaste</h2>
              <ul className="flex flex-col gap-2">
                {note.tips.slice(0, 3).map((t, i) => <li key={i} className="rounded-lg bg-tape px-4 py-3 font-medium text-[#17202e]">{t.text}</li>)}
              </ul>
            </section>
          )}
          {tech?.keys && (
            <section aria-labelledby="claves">
              <h2 id="claves" className="mb-2 text-lg">Las tres claves</h2>
              <ol className="list-decimal space-y-1.5 pl-5">{tech.keys.map((k) => <li key={k}>{k}</li>)}</ol>
            </section>
          )}
          {!tech?.keys && tech && <p>{tech.description}</p>}
          {inClass && <section aria-labelledby="de-clase"><h2 id="de-clase" className="mb-1 text-lg">De esa clase</h2><p className="text-soft">{inClass.notes}</p></section>}
          {!tech && !note.tips.length && !inClass && <p className="text-soft">Todavía no tienes tips de esta técnica. Pregúntale a tu profe en la próxima clase y anótalo en el cuaderno.</p>}
        </div>
      ) : null}

      <div className="mt-8">
        {open ? (
          <fieldset>
            <legend className="mb-3 font-semibold">¿Cuánto recordabas?</legend>
            <div className="grid grid-cols-3 gap-2">
              {ANSWERS.map((a) => (
                <button key={a.value} disabled={saving} onClick={() => answer(a.value)}
                  className="flex min-h-18 flex-col items-center justify-center rounded-lg border border-line bg-sheet px-1 py-2 text-center hover:border-accent">
                  <span className="font-semibold">{a.label}</span><span className="text-sm text-soft">{a.hint}</span>
                </button>
              ))}
            </div>
          </fieldset>
        ) : (
          <button onClick={() => setOpen(true)} className="btn btn-main w-full sm:w-auto">Ver mis notas</button>
        )}
        <div className="mt-3"><ErrorNote>{error}</ErrorNote></div>
      </div>
    </div>
  );
}
