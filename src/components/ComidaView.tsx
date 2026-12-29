import { useState } from 'react';
import { useAppContext } from '../context';
import { addDays, parseISODate, toISODate } from '../lib/dates';
import { GOALS, HABITS, habitsMet, proteinTarget } from '../lib/nutrition';
import { Choices, Counter, Page } from './ui';

export function HabitCounters() {
  const { nutritionToday, saveNutrition, setDataError } = useAppContext();
  return (
    <div className="divide-y divide-line">
      {HABITS.map((h) => (
        <Counter key={h.key} label={h.label} unit={h.unit} goal={GOALS[h.key]} max={h.max} value={nutritionToday[h.key]}
          onChange={(v) => saveNutrition({ ...nutritionToday, [h.key]: v }).catch(() => setDataError('No se pudo guardar tu registro de comida.'))} />
      ))}
    </div>
  );
}

const IDEAS = [
  { title: 'Dos o tres horas antes de clase', text: 'Un plato normal que ya conozcas: arroz, papa o pasta con pollo, huevo o legumbres. Poca grasa y fritura.' },
  { title: 'Si queda menos de una hora', text: 'Algo chico y fácil: un plátano, una tostada con miel o un yogur. Mejor eso que entrenar con hambre.' },
  { title: 'Después de clase', text: 'Agua y tu comida con proteína. Si llegas sin ganas de cocinar: huevos con pan, atún con arroz o yogur con avena.' },
  { title: 'Para no depender de la memoria', text: 'Deja una proteína lista para tres días y la botella de agua junto al bolso del kimono.' },
];

export function ComidaView() {
  const { nutrition, nutritionToday, saveNutrition, settings, saveSettings, today, setDataError } = useAppContext();
  const [weight, setWeight] = useState<string | null>(null);
  const target = proteinTarget(settings.weightKg);
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = toISODate(addDays(parseISODate(today), i - 6));
    const day = nutrition.find((d) => d.date === date);
    return { date, met: habitsMet(day), logged: Boolean(day) };
  });

  const saveWeight = () => {
    const kg = Math.round(parseFloat((weight ?? '').replace(',', '.')) * 10) / 10;
    if (kg >= 30 && kg <= 300) saveSettings({ ...settings, weightKg: kg }).catch(() => setDataError('No se pudo guardar tu peso.'));
    setWeight(null);
  };

  return (
    <Page title="Comida" intro="Tres hábitos, sin contar calorías. Toca + cuando pase y listo.">
      <div className="grid items-start gap-5 md:grid-cols-2 md:gap-8">
        <div className="flex flex-col gap-5">
          <section className="sheet" aria-label="Registro de hoy">
            <HabitCounters />
            <div className="mt-4 border-t border-line pt-4">
              <Choices label="Cuánto dormiste" value={nutritionToday.sleep} options={[5, 6, 7, 8, 9].map((v) => ({ value: v, label: v === 5 ? '5 h o menos' : v === 9 ? '9 h o más' : `${v} h` }))}
                onChange={(sleep) => saveNutrition({ ...nutritionToday, sleep }).catch(() => setDataError('No se pudo guardar tu sueño.'))} />
            </div>
          </section>

          <section aria-labelledby="semana-comida">
            <h2 id="semana-comida" className="mb-3 text-lg">Últimos siete días</h2>
            <ul className="grid grid-cols-7 gap-1.5">
              {week.map((d) => (
                <li key={d.date} className="flex flex-col items-center gap-1.5"
                  aria-label={`${parseISODate(d.date).toLocaleDateString('es', { weekday: 'long' })}: ${d.logged ? `${d.met} de 3 hábitos` : 'sin anotar'}`}>
                  <span className="flex h-20 w-full flex-col-reverse gap-1 rounded-lg bg-well p-1" aria-hidden="true">
                    {[0, 1, 2].map((i) => <span key={i} className={`flex-1 rounded ${i < d.met ? 'rise bg-accent' : ''}`} />)}
                  </span>
                  <span className="text-[0.9375rem] text-soft" aria-hidden="true">{parseISODate(d.date).toLocaleDateString('es', { weekday: 'short' }).slice(0, 3)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[0.9375rem] text-soft">Un bloque por cada hábito cumplido.</p>
          </section>
        </div>

        <div className="flex flex-col gap-7">
          <section className="sheet" aria-labelledby="proteina">
            <h2 id="proteina" className="text-lg">Tu proteína</h2>
            {target && weight === null ? (
              <>
                <p className="mt-2">Unos <strong>{target.day} g al día</strong>, o {target.meal} g en cada una de tus cuatro comidas. Como referencia, 100 g de pollo cocido aportan unos 30 g.</p>
                <p className="mt-2 text-[0.9375rem] text-soft">
                  Calculado con {settings.weightKg.toLocaleString('es')} kg y 1,6 g por kilo, dentro del rango de{' '}
                  <a className="underline" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153" target="_blank" rel="noreferrer">1,4 a 2,0 g que recomienda la ISSN</a> para quienes entrenan.
                </p>
                <button onClick={() => setWeight(String(settings.weightKg))} className="btn-text">Cambiar peso</button>
              </>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); saveWeight(); }} className="mt-2">
                <label htmlFor="peso">¿Cuánto pesas? Solo lo ves tú.</label>
                <div className="mt-2 flex gap-2">
                  <input id="peso" inputMode="decimal" required value={weight ?? ''} onChange={(e) => setWeight(e.target.value)} placeholder="kg" className="field max-w-28" />
                  <button className="btn btn-main">Calcular</button>
                </div>
              </form>
            )}
          </section>

          <section aria-labelledby="ideas">
            <h2 id="ideas" className="mb-3 text-lg">Comer para entrenar</h2>
            <dl className="flex flex-col gap-4">
              {IDEAS.map((i) => <div key={i.title}><dt className="font-semibold">{i.title}</dt><dd className="max-w-prose text-soft">{i.text}</dd></div>)}
            </dl>
            <p className="mt-5 max-w-prose text-[0.9375rem] text-soft">Es una guía general. Si tienes una condición de salud, sobre todo renal, o tomas medicación, revisa la cantidad de proteína con tu médico o nutricionista.</p>
          </section>
        </div>
      </div>
    </Page>
  );
}
