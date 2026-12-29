import { useEffect, useMemo, useState } from 'react';
import { Check, Pencil } from 'lucide-react';
import { useAppContext } from '../context';
import { aiAvailable, callApi } from '../lib/api';
import { parseISODate } from '../lib/dates';
import { computeProgress, techniquesForBelt, weeklyCounts } from '../lib/progress';
import { TrainingSession, ViewState } from '../types';
import { MOODS } from '../data/scenes';
import { BeltStrip } from './BeltStrip';
import { Solo } from './Figure';
import { Banner } from './ui';

const WEEKS = 16;
const duration = (months: number) => {
  if (months < 1) return 'menos de un mes';
  const y = Math.floor(months / 12), m = months % 12;
  return [y && `${y} ${y === 1 ? 'año' : 'años'}`, m && `${m} ${m === 1 ? 'mes' : 'meses'}`].filter(Boolean).join(' y ');
};
const longDate = (iso: string) => parseISODate(iso).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });

export function CaminoView({ onNavigate, onEdit }: { onNavigate: (v: ViewState) => void; onEdit: (s: TrainingSession) => void }) {
  const { profile, sessions, mastered, validatedIds, techniques, settings, today, isDemo, getIdToken } = useAppContext();
  const [shown, setShown] = useState(8);
  const [ai, setAi] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  useEffect(() => { if (!isDemo) aiAvailable().then(setAi); }, [isDemo]);
  const weeks = useMemo(() => weeklyCounts(sessions, WEEKS, parseISODate(today)), [sessions, today]);
  if (!profile) return null;

  const progress = computeProgress(profile, sessions, mastered, techniques);
  const required = techniquesForBelt(profile.belt, techniques);
  const goal = settings.trainDays.length;
  const top = Math.max(goal, 3, ...weeks.map((w) => w.count));
  const year = today.slice(0, 4);
  const thisYear = sessions.filter((s) => s.date.startsWith(year)).length;
  const onGoal = weeks.filter((w) => goal > 0 && w.count >= goal).length;

  const analyze = async () => {
    setAnalyzing(true);
    try {
      setAnalysis((await callApi<{ analysis: string }>('/api/analyze-performance', await getIdToken())).analysis);
    } catch (e) {
      setAnalysis(e instanceof Error ? e.message : 'No se pudo analizar.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="pb-10">
      <Banner art={<Solo pose={MOODS.arriba} viewBox="60 0 110 178" className="-ml-10 h-48 shrink-0 self-end md:h-72" />}>
        <h1 className="text-3xl md:text-5xl">{progress.next ? `Camino al ${progress.next.toLowerCase()}` : 'Cinturón negro'}</h1>
        <p className="mt-2 font-medium">Llevas {duration(progress.monthsInBelt)} en el {profile.belt.toLowerCase()}, con {profile.degree} {profile.degree === 1 ? 'grado' : 'grados'}.</p>
      </Banner>
      <div className="relative -mt-3"><BeltStrip belt={profile.belt} degree={profile.degree} progress={progress} /></div>

      <div className="mx-auto grid max-w-5xl gap-9 px-5 pt-7 md:grid-cols-2 md:gap-x-10 md:px-10">
        {progress.next && (
          <section aria-labelledby="falta">
            <h2 id="falta" className="text-xl">Qué te falta</h2>
            <Bar label="Clases" value={progress.sessionsCompleted} total={progress.sessionsRequired} />
            <Bar label="Fundamentos que te salen" value={progress.techMastered} total={progress.techTotal} />
            <p className="mt-4 max-w-prose text-[0.9375rem] text-soft">Son metas de referencia de ROLO para que veas avance. Los grados y el cinturón los decide tu profesor.</p>
            <button onClick={() => onNavigate('perfil')} className="btn-text">Ajustar grados, fecha o clases previas</button>
          </section>
        )}

        <section aria-labelledby="constancia">
          <h2 id="constancia" className="text-xl">Constancia</h2>
          <p className="mt-1 text-soft">{thisYear} {thisYear === 1 ? 'clase registrada' : 'clases registradas'} en {year}.{goal > 0 && ` Cumpliste tu meta en ${onGoal} de las últimas ${WEEKS} semanas.`}</p>
          <div className="relative mt-4 flex h-32 items-end gap-1" role="img" aria-label={`Clases por semana, de la más antigua a la actual: ${weeks.map((w) => w.count).join(', ')}`}>
            {goal > 0 && <span className="absolute inset-x-0 border-t-2 border-dashed border-soft" style={{ bottom: `${(goal / top) * 100}%` }} />}
            {weeks.map((w, i) => (
              <span key={w.start} title={`Semana del ${parseISODate(w.start).toLocaleDateString('es', { day: 'numeric', month: 'short' })}: ${w.count}`}
                className={`rise flex-1 rounded-t ${w.count ? 'bg-accent' : 'bg-line'}`} style={{ animationDelay: `${i * 22}ms`, height: w.count ? `${(w.count / top) * 100}%` : '4px' }} />
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-[0.9375rem] text-soft">
            <span>{parseISODate(weeks[0].start).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</span>
            {goal > 0 && <span>Línea: tu meta de {goal}</span>}
            <span>Esta semana</span>
          </div>
          {ai && (
            <div className="mt-4">
              <button onClick={analyze} disabled={analyzing} className="btn btn-quiet">{analyzing ? 'Analizando…' : 'Leer mi ritmo con IA'}</button>
              {analysis && <p className="mt-3 max-w-prose" aria-live="polite">{analysis}</p>}
            </div>
          )}
        </section>

        {required.length > 0 && (
          <section aria-labelledby="fundamentos">
            <h2 id="fundamentos" className="text-xl">Fundamentos del {profile.belt.toLowerCase()}</h2>
            <p className="mt-1 text-soft">Márcalos en el cuaderno como “Me sale en rolling”.</p>
            <ul className="mt-3">
              {[...required].sort((a, b) => Number(mastered.has(a.id)) - Number(mastered.has(b.id))).map((t) => (
                <li key={t.id} className={`flex items-center gap-3 py-1.5 ${mastered.has(t.id) ? 'text-soft' : ''}`}>
                  <span className={`grid size-5 shrink-0 place-items-center rounded ${mastered.has(t.id) ? 'bg-accent text-on-accent' : 'border-2 border-line'}`}>
                    {mastered.has(t.id) && <Check size={14} strokeWidth={3} aria-label="Te sale" />}
                  </span>
                  {t.name}{validatedIds.has(t.id) && <span className="text-[0.9375rem]">(validada)</span>}
                </li>
              ))}
            </ul>
            <button onClick={() => onNavigate('cuaderno')} className="btn-text">Abrir cuaderno</button>
          </section>
        )}

        <section aria-labelledby="historial">
          <h2 id="historial" className="text-xl">Tus clases</h2>
          {sessions.length === 0 && <p className="mt-2 text-soft">Todavía no registras ninguna.</p>}
          <ul className="mt-2 divide-y divide-line">
            {sessions.slice(0, shown).map((s) => (
              <li key={s.id} className="flex items-start gap-2 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold first-letter:uppercase">{longDate(s.date)}</p>
                  <p className="text-[0.9375rem] text-soft">{s.type}, {s.duration} min</p>
                  {s.techniques.length > 0 && <p>{s.techniques.join(', ')}</p>}
                  {s.notes && <p className="text-soft">{s.notes}</p>}
                </div>
                <button onClick={() => onEdit(s)} aria-label={`Editar clase del ${longDate(s.date)}`} className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-well"><Pencil size={17} aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
          {sessions.length > shown && <button onClick={() => setShown(shown + 20)} className="btn btn-quiet mt-2">Ver más clases</button>}
        </section>
      </div>
    </div>
  );
}

function Bar({ label, value, total }: { label: string; value: number; total: number }) {
  const pct = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div className="mt-4">
      <div className="flex justify-between gap-3"><span className="font-semibold">{label}</span><span>{value} de {total}</span></div>
      <div className="mt-1.5 h-3 overflow-hidden rounded bg-line" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(value, total)}>
        <div className="fill h-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
