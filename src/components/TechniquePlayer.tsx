import { ArrowUpRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useAppContext } from '../context';
import { LINKS, videoUrl } from '../data/links';
import { positionById, SCENES } from '../data/scenes';
import { useSequence } from '../lib/motion';
import { Figure, Legend } from './Figure';

/** Lámina animada de una técnica: se reproduce, se avanza por claves o se mueve a mano. */
export function TechniquePlayer({ id, onOpen }: { id: string; onOpen?: (id: string) => void }) {
  const { techniques } = useAppContext();
  const tech = techniques.find((t) => t.id === id);
  const link = LINKS[id];
  if (!tech || !link) return null;
  return (
    <section aria-label={`Cómo se ve: ${tech.name}`}>
      {SCENES[id] ? <Sequence id={id} name={tech.name} keys={tech.keys ?? []} /> : (
        <>
          <div className="stage"><Figure frames={[positionById(link.from).frame]} label={`Posición de partida: ${positionById(link.from).name}`} /></div>
          <p className="mt-2 text-[0.9375rem] text-soft">Aquí ves la posición de partida. Esta técnica todavía no tiene el paso a paso dibujado.</p>
        </>
      )}
      <a href={videoUrl(id, tech.name)} target="_blank" rel="noreferrer" className="btn btn-quiet mt-4 w-full sm:w-auto">
        {link.video ? 'Ver video en YouTube' : 'Buscar videos en YouTube'}<ArrowUpRight size={18} aria-hidden="true" />
      </a>
      <Path id={id} onOpen={onOpen} />
    </section>
  );
}

function Sequence({ id, name, keys }: { id: string; name: string; keys: string[] }) {
  const frames = SCENES[id];
  const last = frames.length - 1;
  const { t, playing, play, stop, goTo, scrub } = useSequence(frames.length, { autoplay: true });
  const step = Math.round(t);
  return (
    <>
      <div className="stage">
        <Figure frames={frames} t={t} label={`${name}: ${step === 0 ? 'posición de partida' : keys[step - 1]}`} />
        <button type="button" onClick={playing ? stop : play} aria-label={playing ? 'Pausar' : t >= last ? 'Repetir' : 'Reproducir'}
          className="absolute bottom-3 right-3 grid size-12 place-items-center rounded-full bg-accent text-on-accent hover:bg-accent-strong">
          {playing ? <Pause size={20} aria-hidden="true" /> : t >= last ? <RotateCcw size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
        </button>
      </div>
      <div className="mt-2 flex items-center gap-4">
        <input type="range" min={0} max={last} step={0.01} value={t} onChange={(e) => scrub(Number(e.target.value))}
          aria-label="Mover la técnica a mano" aria-valuetext={step === 0 ? 'Inicio' : `Clave ${step}`} className="scrub flex-1" />
        <Legend />
      </div>
      <ol className="mt-2">
        {keys.map((k, i) => (
          <li key={k}>
            <button type="button" onClick={() => goTo(i + 1)} aria-current={step === i + 1 ? 'step' : undefined} className="key-step">
              <span className="key-number">{i + 1}</span>{k}
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-[0.9375rem] text-soft">Es un esquema simplificado. Los agarres finos míralos en el video y con tu profesor.</p>
    </>
  );
}

function Path({ id, onOpen }: { id: string; onOpen?: (id: string) => void }) {
  const { techniques } = useAppContext();
  const { from, to, next } = LINKS[id];
  const nextTech = next && techniques.find((t) => t.id === next.id);
  return (
    <div className="mt-6">
      <h3 className="mb-3 text-lg">De dónde sales y a dónde llegas</h3>
      <div className="grid grid-cols-2 gap-3">
        <Spot caption="Partes en" position={from} />
        {to ? <Spot caption="Terminas en" position={to} /> : (
          <div className="flex flex-col justify-center rounded-lg bg-accent p-3 text-on-accent"><span className="text-[0.9375rem]">Terminas en</span><span className="wide text-lg">Finalización</span></div>
        )}
      </div>
      {next && nextTech && (
        <div className="mt-3">
          <p className="text-soft">{next.when}:</p>
          {onOpen ? <button type="button" onClick={() => onOpen(next.id)} className="btn-text">{nextTech.name}</button> : <p className="font-semibold">{nextTech.name}</p>}
        </div>
      )}
    </div>
  );
}

function Spot({ caption, position }: { caption: string; position: Parameters<typeof positionById>[0] }) {
  const p = positionById(position);
  return (
    <div className="rounded-lg bg-sheet p-3">
      <Figure frames={[p.frame]} small className="w-full" />
      <p className="mt-1 text-[0.9375rem] text-soft">{caption}</p>
      <p className="font-semibold leading-tight">{p.name}</p>
    </div>
  );
}
