import { ReactNode, useEffect, useRef, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { reducedMotion } from '../lib/motion';
import { Horizon, hourNow, Stars } from './Scenery';

/** Diálogo nativo: pantalla completa en el teléfono, ventana centrada en el computador. */
export function Panel({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = ''; };
  }, []);
  // Sale por donde entró antes de desmontarse.
  const close = () => {
    const el = ref.current;
    if (!el || el.classList.contains('closing')) return;
    if (reducedMotion()) return onClose();
    el.classList.add('closing');
    setTimeout(onClose, 180);
  };
  return (
    <dialog ref={ref} className="panel" aria-label={title} onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => { if (e.target === ref.current) close(); }}>
      <div className="flex h-dvh flex-col md:h-auto md:max-h-[88dvh]">
        <header className="flex items-center justify-between gap-4 px-5 pb-3 pt-[max(1rem,env(safe-area-inset-top))]">
          <h2 className="text-2xl">{title}</h2>
          <button type="button" onClick={close} aria-label="Cerrar" className="-mr-2 grid size-11 place-items-center rounded-lg hover:bg-well">
            <X aria-hidden="true" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 pb-6">{children}</div>
        {footer && <footer className="border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</footer>}
      </div>
    </dialog>
  );
}

export function Choices<T extends string | number>({ label, options, value, onChange, hideLabel }: {
  label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; hideLabel?: boolean;
}) {
  return (
    <fieldset>
      <legend className={hideLabel ? 'sr-only' : 'mb-2 font-semibold'}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)} className="chip">{o.label}</button>
        ))}
      </div>
    </fieldset>
  );
}

export function Counter({ label, value, goal, unit, max, onChange }: {
  label: string; value: number; goal: number; unit: string; max: number; onChange: (v: number) => void;
}) {
  const met = value >= goal;
  return (
    <div className="flex items-center gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-tight">{label}</p>
        <p className="text-[0.9375rem] text-soft" aria-live="polite">{value} de {goal} {unit}{met ? ', listo' : ''}</p>
        <div className="mt-1.5 flex gap-1" aria-hidden="true">
          {Array.from({ length: goal }, (_, i) => (
            <span key={i} className="h-1.5 max-w-8 flex-1 overflow-hidden rounded-full bg-line">{i < value && <span className="fill block h-full bg-accent" />}</span>
          ))}
        </div>
      </div>
      <button type="button" aria-label={`Quitar uno: ${label}`} disabled={value <= 0} onClick={() => onChange(value - 1)}
        className="grid size-11 place-items-center rounded-lg border border-line press disabled:opacity-40"><Minus size={18} aria-hidden="true" /></button>
      <button type="button" aria-label={`Sumar uno: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}
        className="grid size-12 place-items-center press rounded-lg bg-accent text-on-accent hover:bg-accent-strong disabled:opacity-40"><Plus size={22} aria-hidden="true" /></button>
    </div>
  );
}

/** Ejecuta un guardado mostrando progreso y error. */
export function useSave() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (work: () => Promise<void>, message = 'No se pudo guardar. Revisa tu conexión e inténtalo otra vez.') => {
    setSaving(true);
    setError(null);
    try {
      await work();
      return true;
    } catch {
      setError(message);
      return false;
    } finally {
      setSaving(false);
    }
  };
  return { saving, error, setError, run };
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return children ? <p role="alert" className="rounded-lg border border-danger px-3.5 py-2.5 text-danger">{children}</p> : null;
}

/** Los tips pueden llevar enlaces, por ejemplo a un video. */
export function TipText({ children }: { children: string }) {
  return children.split(/(https?:\/\/[^\s]+)/).map((part, i) =>
    /^https?:\/\//.test(part)
      ? <a key={i} href={part} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-2">{/youtu\.?be/.test(part) ? 'Ver video' : 'Abrir enlace'}</a>
      : part);
}

/** Cabecera con cielo: es la misma cordillera en toda la app, y cambia con la hora. */
export function Banner({ children, art }: { children: ReactNode; art?: ReactNode }) {
  const hour = hourNow();
  return (
    <div className="sky" data-hour={hour}>
      {hour === 'noche' && <Stars />}
      <Horizon className="h-24 md:h-28" />
      <div className="mx-auto flex max-w-5xl items-end justify-between px-5 md:px-10">
        <div className="min-w-0 flex-1 relative z-10 pb-20 pt-6 md:pb-36 md:pt-10">{children}</div>
        {art}
      </div>
    </div>
  );
}

export function Page({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <>
      <Banner><h1 className="text-3xl md:text-5xl">{title}</h1></Banner>
      <div className="mx-auto w-full max-w-5xl px-5 pb-10 pt-5 md:px-10 md:pt-7">
        {intro && <p className="max-w-prose text-soft">{intro}</p>}
        <div className="mt-5">{children}</div>
      </div>
    </>
  );
}
