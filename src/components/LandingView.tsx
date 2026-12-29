import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { MOODS, SCENES } from '../data/scenes';
import { TECHNIQUES } from '../data/techniques';
import { LADDER } from '../lib/review';
import { useSequence } from '../lib/motion';
import { AuthPanel, Mode, PrivacyPanel } from './AuthPanel';
import { BeltStrip } from './BeltStrip';
import { Figure, Solo } from './Figure';
import { Logo } from './Logo';
import { MapExplorer } from './MapaView';
import { Horizon, hourNow, Stars } from './Scenery';

const SAMPLE = { next: 'Azul', sessionsCompleted: 74, sessionsRequired: 120, techMastered: 0, techTotal: 0, percent: 0, monthsInBelt: 0 } as const;
const HERO = 'scissor-sweep';

export function LandingView() {
  const [auth, setAuth] = useState<Mode | null>(null);
  const [privacy, setPrivacy] = useState(false);
  const hour = hourNow();
  const start = () => setAuth('signup');

  return (
    <div className="overflow-x-clip">
      <main>
        {/* 1. La promesa, dentro del mundo: cielo, cordillera y una técnica en movimiento. */}
        <section className="sky" data-hour={hour}>
          {hour === 'noche' && <Stars />}
          <Horizon className="h-[46%] md:h-[58%]" />
          <header className="mx-auto flex max-w-6xl items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] md:px-10 md:pt-6">
            <Logo />
            <button type="button" onClick={() => setAuth('login')} className="btn btn-quiet">Entrar</button>
          </header>
          <div className="mx-auto grid max-w-6xl gap-2 px-5 pt-7 md:grid-cols-[1fr_1.1fr] md:gap-8 md:px-10 md:pt-12">
            <div className="relative z-10 md:pb-44">
              <h1 className="text-[2.35rem] leading-[1.08] md:text-6xl">
                {['Lo viste en clase.', 'Que no se', 'te olvide.'].map((line, i) => (
                  <span key={line} className="hero-line"><span style={{ '--n': i } as React.CSSProperties}>{line}</span></span>
                ))}
              </h1>
              <p className="mt-4 max-w-md text-lg font-medium">Anota tu clase de Jiu-Jitsu en un minuto, mira la técnica en movimiento y repásala justo antes de que se borre.</p>
              <button type="button" onClick={start} className="btn btn-sun mt-6 w-full text-lg sm:w-auto">Crear mi bitácora</button>
            </div>
            <HeroFigure />
          </div>
        </section>

        {/* 2. El cinturón cruza la página y se desliza al bajar: la meta. */}
        <div className="belt-drift relative -mr-16 -mt-1"><BeltStrip belt="Blanco" degree={3} progress={SAMPLE} /></div>

        {/* 3. Cómo funciona: tres momentos reales, en orden. */}
        <section className="mx-auto max-w-6xl px-5 py-14 md:px-10 md:py-24" aria-labelledby="como">
          <h2 id="como" className="max-w-2xl text-3xl md:text-5xl">Una clase, tres momentos</h2>
          <ol className="mt-8 grid gap-4 md:mt-12 md:grid-cols-[1.15fr_1fr_1fr] md:gap-5">
            <li className="reveal">
              <div className="panel-manga h-72 bg-tape">
                <p className="bubble absolute left-4 right-4 top-4 z-10 px-4 py-3 text-lg font-semibold leading-snug">Tirar de la manga primero, cortar con las piernas después</p>
                <Solo pose={MOODS.sentado} viewBox="60 70 110 112" className="absolute bottom-0 left-1/2 h-44 -translate-x-1/2" />
              </div>
              <h3 className="mt-4 text-xl">1. Al salir, la anotas</h3>
              <p className="mt-1.5 text-soft">Como te salga, escrito o dictado. Con tocar guardar ya cuenta.</p>
            </li>
            <li className="reveal">
              <div className="panel-manga sky h-72" data-hour="tarde" role="img" aria-label={`Repasos a los ${LADDER.join(', ')} días`}>
                <div className="absolute inset-x-3 bottom-0 flex h-full items-end gap-1.5">
                  {LADDER.map((d, i) => (
                    <span key={d} className="shout flex flex-1 items-start justify-center rounded-t-md bg-[#171a3a] pt-2 text-lg text-white" style={{ height: `${26 + i * 10}%` }}>{d}</span>
                  ))}
                </div>
                <Solo pose={MOODS.listo} viewBox="62 14 110 164" className="absolute bottom-[25%] left-0 h-44" />
              </div>
              <h3 className="mt-4 text-xl">2. ROLO te la recuerda</h3>
              <p className="mt-1.5 text-soft">Vuelve a 1, 3, 7, 16, 35 y 90 días. De a tres técnicas, dos minutos.</p>
            </li>
            <li className="reveal">
              <div className="panel-manga sky h-72" data-hour="dia">
                <Horizon className="h-[70%]" />
                <Solo pose={MOODS.arriba} viewBox="60 0 110 178" className="absolute bottom-0 left-1/2 h-64 -translate-x-1/2" />
              </div>
              <h3 className="mt-4 text-xl">3. Tu cinturón avanza</h3>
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
        <section className="sky" data-hour="tarde">
          <Horizon className="h-1/2" />
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 pb-36 pt-14 md:flex-row md:items-center md:justify-between md:px-10 md:pb-52 md:pt-20">
            <h2 className="text-3xl md:text-5xl">Empieza por tu última clase</h2>
            <button type="button" onClick={start} className="btn btn-sun text-lg">Crear mi bitácora<ArrowRight size={18} className="nudge" aria-hidden="true" /></button>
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
    <figure className="flex flex-col justify-end">
      <figcaption className="bubble z-10 mx-auto mt-4 flex min-h-20 w-full max-w-md items-center justify-between gap-4 py-2 pl-5 pr-3">
        <span className="leading-snug"><strong>{tech.name}</strong><span className="block">{step === 0 ? 'Empieza en guardia cerrada' : tech.keys![step - 1]}</span></span>
        <button type="button" onClick={playing ? stop : play} className="inline-flex min-h-11 shrink-0 items-center px-2 font-bold underline underline-offset-4">{playing ? 'Pausar' : 'Repetir'}</button>
      </figcaption>
      <Figure bare frames={frames} t={t} label={`Animación de la técnica ${tech.name}`} className="hero-fight" />
    </figure>
  );
}
