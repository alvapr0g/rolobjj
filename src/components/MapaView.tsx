import { useMemo, useRef, useState } from 'react';
import { ArrowRight, Undo2 } from 'lucide-react';
import { useAppContext } from '../context';
import { LINKS, thumbnail } from '../data/links';
import { positionById, PositionId, POSITIONS, SCENES } from '../data/scenes';
import { Frame } from '../lib/figure';
import { reducedMotion, useSequence } from '../lib/motion';
import { visibleTechniques } from '../lib/progress';
import { Technique } from '../types';
import { Figure, Legend } from './Figure';
import { Page } from './ui';

export function MapaView() {
  return (
    <Page title="Mapa" intro="Elige dónde estás y encadena. Cada técnica te lleva a la siguiente posición.">
      <NotebookTabs active="mapa" />
      <div className="mt-6"><MapExplorer /></div>
    </Page>
  );
}

export function NotebookTabs({ active }: { active: 'cuaderno' | 'mapa' }) {
  return (
    <nav aria-label="Vistas del cuaderno" className="inline-flex rounded-lg bg-well p-1">
      {([['cuaderno', 'Lista'], ['mapa', 'Mapa']] as const).map(([v, label]) => (
        <a key={v} href={`#${v}`} aria-current={active === v ? 'page' : undefined}
          className="inline-flex min-h-11 items-center rounded-md px-5 font-semibold text-soft aria-[current]:bg-sheet aria-[current]:text-accent">{label}</a>
      ))}
    </nav>
  );
}

type Move = { tech: Technique; from: PositionId; run: number };

/** Explorador de posiciones. También se usa en la portada, sin cuenta, con `limit`. */
export function MapExplorer({ start = 'guardia-abajo', limit }: { start?: PositionId; limit?: number }) {
  const { profile, techniques } = useAppContext();
  const [position, setPosition] = useState<PositionId>(start);
  const [move, setMove] = useState<Move | null>(null);
  const [trail, setTrail] = useState<Move[]>([]);
  const [finished, setFinished] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  /** En el teléfono la lista queda debajo del dibujo: al elegir, volvemos a él. */
  const show = () => stage.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });

  const options = useMemo(() => {
    const visible = visibleTechniques(profile?.belt ?? 'Blanco', techniques);
    return visible
      .filter((t) => LINKS[t.id]?.from === position && (!limit || SCENES[t.id]))
      .sort((a, b) => Number(Boolean(SCENES[b.id])) - Number(Boolean(SCENES[a.id])));
  }, [profile, techniques, position, limit]);
  const here = positionById(position);

  const choose = (tech: Technique) => {
    const next = { tech, from: position, run: Date.now() };
    setMove(next);
    setTrail((x) => [...x, next].slice(-6));
    setFinished(false);
    show();
  };
  const arrive = () => {
    const to = move && LINKS[move.tech.id].to;
    if (to) setPosition(to);
    else setFinished(true);
  };
  const jump = (id: PositionId) => { setPosition(id); setMove(null); setTrail([]); setFinished(false); show(); };
  const undo = () => {
    const last = trail[trail.length - 1];
    if (!last) return;
    setPosition(last.from); setMove(null); setTrail(trail.slice(0, -1)); setFinished(false);
  };

  return (
    <div className="grid items-start gap-6 md:grid-cols-[1.25fr_1fr] md:gap-8">
      <div className="min-w-0">
        <div ref={stage} className="stage scroll-my-4">
          {move
            ? <MovePlayer key={move.run} tech={move.tech} onEnd={arrive} />
            : <><Figure key={position} frames={[here.frame]} label={here.name} className="fig-in" /><p className="caption font-normal text-soft">Elige una técnica para verla</p></>}
        </div>
        <div className="mt-2 flex items-center justify-between gap-4">
          <Legend />
          {trail.length > 0 && <button type="button" onClick={undo} className="btn-text"><Undo2 size={17} aria-hidden="true" />Volver un paso</button>}
        </div>
        {trail.length > 0 && (
          <p className="mt-1 text-[0.9375rem] text-soft">Tu cadena: {trail.map((m) => m.tech.name).join(', luego ')}</p>
        )}
      </div>

      <div aria-live="polite" className="min-w-0">
        {finished && move ? (
          <>
            <h2 className="text-2xl">Finalización</h2>
            <p className="mt-1 text-soft">Terminaste con {move.tech.name}.{LINKS[move.tech.id].next && ` ${LINKS[move.tech.id].next!.when}, tienes otra opción.`}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {(() => {
                const next = techniques.find((t) => t.id === LINKS[move.tech.id].next?.id);
                return next && <button type="button" onClick={() => { setPosition(LINKS[next.id].from); setMove({ tech: next, from: position, run: Date.now() }); setTrail((x) => [...x, { tech: next, from: position, run: 0 }].slice(-6)); setFinished(false); }} className="btn btn-main">Probar {next.name}</button>;
              })()}
              <button type="button" onClick={() => jump(position)} className="btn btn-quiet">Volver a {here.name.toLowerCase()}</button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-2xl">{here.name}</h2>
            <p className="mt-1 text-soft">{here.goal}.</p>
            <ul className="mt-3">
              {options.slice(0, limit).map((t) => {
                const to = LINKS[t.id].to;
                return (
                  <li key={t.id} className="border-b border-line">
                    <button type="button" onClick={() => choose(t)} className="row group">
                      <Figure frames={[thumbnail(t.id)!]} small className="w-20 shrink-0 rounded bg-sheet" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-snug">{t.name}</span>
                        <span className="block text-[0.9375rem] text-soft">{to === position ? 'Te mantienes ahí' : to ? `Llegas a: ${positionById(to).name.toLowerCase()}` : 'Finalización'}</span>
                      </span>
                      <ArrowRight size={18} className="nudge shrink-0 text-soft" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      <section className="min-w-0 md:col-span-2" aria-labelledby="posiciones">
        <h2 id="posiciones" className="mb-3 text-lg">¿Dónde estás?</h2>
        <ul className="strip">
          {POSITIONS.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => jump(p.id)} aria-pressed={position === p.id} className="spot">
                <Figure frames={[p.frame]} small className="w-full" /><span>{p.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function MovePlayer({ tech, onEnd }: { tech: Technique; onEnd: () => void }) {
  const link = LINKS[tech.id];
  const from = positionById(link.from).frame;
  const frames: Frame[] = SCENES[tech.id] ?? [from, from];
  const { t } = useSequence(frames.length, { autoplay: true, onEnd });
  const step = Math.round(t);
  // Con movimiento reducido no hay reproducción automática: se avanza con el botón.
  const still = t === 0 && reducedMotion();
  return (
    <>
      <Figure frames={frames} t={still ? frames.length - 1 : t} label={tech.name} />
      <div className="caption">
        <p>{SCENES[tech.id] ? (step > 0 && tech.keys?.[step - 1]) || tech.name : `${tech.name}, todavía sin dibujo paso a paso`}</p>
        {still && <button type="button" onClick={onEnd} className="btn btn-main">Continuar</button>}
      </div>
    </>
  );
}
