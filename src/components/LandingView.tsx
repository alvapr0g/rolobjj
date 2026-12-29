import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SCENES } from '../data/scenes';
import { TECHNIQUES } from '../data/techniques';
import { LADDER } from '../lib/review';
import { useSequence } from '../lib/motion';
import { AuthPanel, Mode, PrivacyPanel } from './AuthPanel';
import { BeltStrip } from './BeltStrip';
import { Figure } from './Figure';
import { MapExplorer } from './MapaView';

const SAMPLE = { next: 'Azul', sessionsCompleted: 74, sessionsRequired: 120, techMastered: 0, techTotal: 0, percent: 0, monthsInBelt: 0 } as const;
const HERO = 'scissor-sweep';

export function LandingView() {
  const [auth, setAuth] = useState<Mode | null>(null);
  const [privacy, setPrivacy] = useState(false);
  const start = () => setAuth('signup');

  return (
    <div className="overflow-x-clip">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] md:px-10 md:pt-6">
        <span className="text-2xl font-[850] tracking-tight" style={{ fontStretch: '125%' }}>ROLO</span>
        <button type="button" onClick={() => setAuth('login')} className="btn btn-quiet">Entrar</button>
      </header>

      <main>
        {/* 1. Qué es y qué gano: la promesa junto a una técnica en movimiento. */}
        <section className="mx-auto grid max-w-6xl items-center gap-6 px-5 pb-8 pt-7 md:grid-cols-2 md:gap-12 md:px-10 md:pb-14 md:pt-14">
          <div>
            <h1 className="text-[2.5rem] leading-[1.05] md:text-6xl">
              {['Lo viste en clase.', 'Que no se', 'te olvide.'].map((line, i) => (
                <span key={line} className="hero-line"><span style={{ '--n': i } as React.CSSProperties}>{line}</span></span>
              ))}
            </h1>
            <p className="mt-4 max-w-prose text-lg text-soft">Tu bitácora de Jiu-Jitsu: anota la clase en un minuto, mira la técnica en movimiento y repásala justo antes de que se borre.</p>
            <button type="button" onClick={start} className="btn btn-main mt-6 w-full sm:w-auto">Crear mi bitácora</button>
          </div>
          <HeroFigure />
        </section>

        {/* 2. El cinturón cruza la página y se desliza al bajar: la meta. */}
        <div className="belt-drift -mr-16"><BeltStrip belt="Blanco" degree={3} progress={SAMPLE} /></div>

        {/* 3. Cómo funciona: tres momentos reales, en orden. */}
        <section className="mx-auto max-w-6xl px-5 py-14 md:px-10 md:py-24" aria-labelledby="como">
          <h2 id="como" className="max-w-2xl text-3xl md:text-5xl">Una clase, tres momentos</h2>
          <ol className="mt-8 grid gap-10 md:mt-12 md:grid-cols-3 md:gap-8">
            <li className="reveal">
              <p className="rounded-lg bg-tape px-4 py-4 text-lg font-medium text-[#17202e]">“Tirar de la manga primero, cortar con las piernas después”</p>
              <h3 className="mt-5 text-xl">1. Al salir, la anotas</h3>
              <p className="mt-1.5 text-soft">Como te salga, escrito o dictado. Con tocar guardar ya cuenta.</p>
            </li>
            <li className="reveal">
              <div className="flex h-[5.75rem] items-end gap-1.5" role="img" aria-label={`Repasos a los ${LADDER.join(', ')} días`}>
                {LADDER.map((d, i) => (
                  <span key={d} className="flex flex-1 items-start justify-center rounded-t bg-accent pt-1.5 font-semibold text-on-accent" style={{ height: `${38 + i * 12.4}%` }}>{d}</span>
                ))}
              </div>
              <h3 className="mt-5 text-xl">2. ROLO te la recuerda</h3>
              <p className="mt-1.5 text-soft">Vuelve a 1, 3, 7, 16, 35 y 90 días. De a tres técnicas, dos minutos.</p>
            </li>
            <li className="reveal">
              <div className="flex h-[5.75rem] flex-col justify-center gap-2.5 rounded-lg bg-white px-4" aria-hidden="true">
                {[9, 9, 8].map((n, row) => (
                  <span key={row} className="flex gap-2">{Array.from({ length: 12 }, (_, i) => <span key={i} className={`h-1 flex-1 rounded-full ${i < n ? 'bg-[#1c4f9f]' : 'bg-[#c9d0d6]'}`} />)}</span>
                ))}
              </div>
              <h3 className="mt-5 text-xl">3. Tu cinturón avanza</h3>
              <p className="mt-1.5 text-soft">Cada clase cose una puntada. El cinturón lo decide tu profesor; el camino lo ves aquí.</p>
            </li>
          </ol>
        </section>

        {/* 4. La prueba es el producto: se puede usar aquí mismo. */}
        <section className="bg-well py-14 md:py-24" aria-labelledby="prueba">
          <div className="mx-auto max-w-6xl px-5 md:px-10">
            <h2 id="prueba" className="max-w-2xl text-3xl md:text-5xl">Pruébalo: ¿dónde estás?</h2>
            <p className="mb-8 mt-3 max-w-prose text-soft md:text-lg">Elige una técnica y mira a dónde te lleva. Desde ahí, encadena la siguiente.</p>
            <MapExplorer limit={4} />
          </div>
        </section>

        {/* 5. Lo que rodea al entrenamiento. */}
        <section className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-2 md:gap-16 md:px-10 md:py-24">
          <div className="reveal">
            <h2 className="text-2xl md:text-3xl">Comer mejor, sin contar calorías</h2>
            <p className="mt-3 max-w-prose text-soft">Proteína, verduras y agua. Tocas + cuando pasa y sigues con tu día. Si indicas tu peso, ROLO calcula tu proteína de referencia.</p>
          </div>
          <div className="reveal">
            <h2 className="text-2xl md:text-3xl">Tus notas son tuyas</h2>
            <p className="mt-3 max-w-prose text-soft">El cuaderno, la comida y tu peso solo los ves tú. Funciona sin señal y puedes descargar una copia cuando quieras.</p>
            <button type="button" onClick={() => setPrivacy(true)} className="btn-text mt-1">Cómo se usan mis datos</button>
          </div>
        </section>

        {/* 6. Cierre: una sola acción. */}
        <section className="bg-accent text-on-accent">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-14 md:flex-row md:items-center md:justify-between md:px-10 md:py-20">
            <h2 className="text-3xl md:text-5xl">Empieza por tu última clase</h2>
            <button type="button" onClick={start} className="btn bg-on-accent text-accent hover:opacity-90">Crear mi bitácora<ArrowRight size={18} className="nudge" aria-hidden="true" /></button>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] text-soft md:px-10">
        <p>ROLO, bitácora de Jiu-Jitsu Brasileño</p>
        <div className="flex gap-6">
          <button type="button" onClick={() => setPrivacy(true)} className="btn-text">Privacidad</button>
          <button type="button" onClick={() => setAuth('login')} className="btn-text">Entrar</button>
        </div>
      </footer>

      {auth && <AuthPanel initial={auth} onClose={() => setAuth(null)} onPrivacy={() => setPrivacy(true)} />}
      {privacy && <PrivacyPanel onClose={() => setPrivacy(false)} />}
    </div>
  );
}

function HeroFigure() {
  const frames = SCENES[HERO];
  const tech = TECHNIQUES.find((t) => t.id === HERO)!;
  const { t, playing, play, stop } = useSequence(frames.length, { autoplay: true, loop: true });
  const step = Math.round(t);
  return (
    <figure>
      <div className="stage"><Figure frames={frames} t={t} label={`Animación de la técnica ${tech.name}`} /></div>
      <figcaption className="mt-3 flex items-start justify-between gap-4">
        <span><strong>{tech.name}</strong><span className="block min-h-[3em] text-soft">{step === 0 ? 'Empieza en guardia cerrada' : tech.keys![step - 1]}</span></span>
        <button type="button" onClick={playing ? stop : play} className="btn-text shrink-0">{playing ? 'Pausar' : 'Reproducir'}</button>
      </figcaption>
    </figure>
  );
}
