import { useMemo } from 'react';
import { Check } from 'lucide-react';
import { useAppContext } from '../context';
import { computeProgress, weekDays } from '../lib/progress';
import { parseISODate, relativeDay } from '../lib/dates';
import { BATCH, dueNotes } from '../lib/review';
import { ViewState } from '../types';
import { BeltStrip } from './BeltStrip';
import { HabitCounters } from './ComidaView';
import { Solo } from './Figure';
import { Banner } from './ui';
import { MOODS } from '../data/scenes';

const DAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

export function HoyView({ onNavigate, onLog }: { onNavigate: (v: ViewState) => void; onLog: () => void }) {
  const { profile, sessions, mastered, notes, techniques, settings, today } = useAppContext();
  const s = useMemo(() => {
    const date = parseISODate(today);
    const week = weekDays(sessions, date);
    return {
      week,
      weekday: (date.getDay() + 6) % 7,
      trained: week.filter(Boolean).length,
      due: dueNotes(notes, today).length,
      last: sessions[0],
      focus: sessions.find((x) => x.focus),
    };
  }, [sessions, notes, today]);
  if (!profile) return null;

  const progress = computeProgress(profile, sessions, mastered, techniques);
  const trainsToday = settings.trainDays.includes(s.weekday);
  const doneToday = s.week[s.weekday];
  const name = profile.name.split(' ')[0];
  const title = doneToday ? `Ya entrenaste, ${name}` : trainsToday ? `Hoy entrenas, ${name}` : `Hoy descansas, ${name}`;
  const batch = Math.min(s.due, BATCH);
  const goal = settings.trainDays.length;

  return (
    <div className="pb-10">
      <Banner art={<Solo pose={doneToday ? MOODS.arriba : trainsToday ? MOODS.listo : MOODS.sentado} viewBox={doneToday ? '60 0 110 178' : '62 14 110 164'} className="-ml-10 h-52 shrink-0 self-end md:h-72" />}>
        <h1 className="text-[1.9rem] md:text-5xl">{title}</h1>
        <p className="mt-2 font-medium">
          {goal > 0 ? `Llevas ${s.trained} de ${goal} ${goal === 1 ? 'día' : 'días'} esta semana.` : `Llevas ${s.trained} ${s.trained === 1 ? 'día' : 'días'} esta semana.`}
        </p>
      </Banner>

      <div className="relative -mt-3"><BeltStrip belt={profile.belt} degree={profile.degree} progress={progress} /></div>

      <div className="mx-auto max-w-5xl px-5 md:px-10">
        <p className="mt-3 text-[0.9375rem] text-soft">
          {progress.next
            ? `Cada puntada es una clase: ${progress.sessionsCompleted} de ${progress.sessionsRequired} en camino al ${progress.next.toLowerCase()}.`
            : 'Cinturón negro. Sigue entrenando.'}
        </p>
        {!profile.beltConfirmed && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl bg-tape p-5 text-[#17202e]">
            <p className="max-w-prose font-medium">Este cinturón parte de cero. Dile a ROLO tus grados, desde cuándo lo tienes y cuántas clases llevas.</p>
            <button onClick={() => onNavigate('perfil')} className="btn bg-[#17202e] text-white">Completar mi cinturón</button>
          </div>
        )}

        <div className="mt-7 grid items-start gap-5 md:grid-cols-[1.15fr_1fr] md:gap-8">
          <div className="flex flex-col gap-5">
            <section className="rounded-xl bg-accent p-5 text-on-accent md:p-6" aria-labelledby="ahora">
              {!doneToday && trainsToday ? (
                <>
                  <h2 id="ahora" className="text-xl">{s.focus ? `Hoy prueba esto: ${lower(s.focus.focus)}` : 'Al salir de clase, anótala'}</h2>
                  <p className="mt-2">{s.focus ? `Lo anotaste ${relativeDay(s.focus.date, parseISODate(today))}. Al salir, cuéntame cómo fue.` : 'Un minuto basta. Mientras más fresca, mejor.'}</p>
                  <LightButton onClick={onLog}>Registrar clase</LightButton>
                </>
              ) : batch > 0 ? (
                <>
                  <h2 id="ahora" className="text-xl">Repasa {batch === 1 ? 'una técnica' : `${batch} técnicas`}</h2>
                  <p className="mt-2">Dos minutos, sin tatami. Recordarlas hoy es lo que evita que se borren.</p>
                  <LightButton onClick={() => onNavigate('repaso')}>Empezar repaso</LightButton>
                </>
              ) : sessions.length === 0 ? (
                <>
                  <h2 id="ahora" className="text-xl">Empieza por tu última clase</h2>
                  <p className="mt-2">Anota lo que recuerdes. Desde ahí, ROLO te ayuda a que no se te olvide.</p>
                  <LightButton onClick={onLog}>Registrar clase</LightButton>
                </>
              ) : (
                <>
                  <h2 id="ahora" className="text-xl">Estás al día</h2>
                  <p className="mt-2">No hay repasos pendientes. Descansar también es entrenar.</p>
                </>
              )}
            </section>

            {!doneToday && trainsToday && batch > 0 && (
              <button onClick={() => onNavigate('repaso')} className="btn btn-quiet self-start">Repasar {batch === 1 ? 'una técnica' : `${batch} técnicas`} antes de ir</button>
            )}

            <section aria-labelledby="semana">
              <h2 id="semana" className="mb-3 text-lg">Tu semana</h2>
              <ul className="grid grid-cols-7 gap-1.5">
                {DAYS.map((day, i) => {
                  const planned = settings.trainDays.includes(i);
                  const state = s.week[i] ? 'entrenaste' : planned ? 'planificado' : 'libre';
                  return (
                    <li key={day} aria-label={`${day}: ${state}`}
                      className={`flex h-16 flex-col items-center justify-center gap-1 rounded-lg font-semibold
                        ${s.week[i] ? 'bg-accent text-on-accent' : planned ? 'border-2 border-dashed border-accent' : 'bg-well text-soft'}
                        ${i === s.weekday ? 'ring-2 ring-ink ring-offset-2 ring-offset-page' : ''}`}>
                      <span aria-hidden="true">{day === 'miércoles' ? 'X' : day[0].toUpperCase()}</span>
                      {s.week[i] && <Check size={16} strokeWidth={3} aria-hidden="true" />}
                    </li>
                  );
                })}
              </ul>
            </section>

            {s.last && (
              <section aria-labelledby="ultima">
                <h2 id="ultima" className="text-lg">Tu última clase, {relativeDay(s.last.date, parseISODate(today))}</h2>
                {s.last.techniques.length > 0 && <p className="mt-1">{s.last.techniques.join(', ')}</p>}
                {s.last.notes && <p className="mt-1 max-w-prose text-soft">{s.last.notes}</p>}
                <button onClick={() => onNavigate('camino')} className="btn-text">Ver todas las clases</button>
              </section>
            )}
          </div>

          <section aria-labelledby="comida" className="sheet">
            <h2 id="comida" className="mb-1 text-lg">Comida de hoy</h2>
            <HabitCounters />
            <button onClick={() => onNavigate('comida')} className="btn-text mt-1">Ver semana e ideas</button>
          </section>
        </div>
      </div>
    </div>
  );
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function LightButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return <button onClick={onClick} className="btn mt-5 w-full bg-on-accent text-accent hover:opacity-90 sm:w-auto">{children}</button>;
}
