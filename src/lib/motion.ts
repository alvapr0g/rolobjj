import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

type Doc = Document & { startViewTransition?: (update: () => void) => { finished: Promise<void> } };

/** Cambio de pantalla con continuidad: lo que está en ambas (el cinturón, la barra) no parpadea. */
export function transition(update: () => void, direction: -1 | 0 | 1 = 0) {
  const doc = document as Doc;
  if (!doc.startViewTransition || reducedMotion() || document.hidden) return update();
  document.documentElement.dataset.dir = String(direction);
  doc.startViewTransition(() => flushSync(update)).finished.catch(() => undefined);
}

const MOVE = 1000;
const HOLD = 950;

/**
 * Reproduce una secuencia de `steps` cuadros. `t` va de 0 a steps - 1; los enteros son las claves.
 * Se detiene en cada clave para poder leerla. Solo pide cuadros mientras se mueve.
 */
export function useSequence(steps: number, { autoplay = false, loop = false, onEnd }: { autoplay?: boolean; loop?: boolean; onEnd?: () => void } = {}) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const raf = useRef(0);
  const value = useRef(0);
  const halted = useRef(false);
  const end = useRef(onEnd);
  end.current = onEnd;

  const set = useCallback((v: number) => { value.current = v; setT(v); }, []);
  const stop = useCallback(() => { halted.current = true; cancelAnimationFrame(raf.current); setPlaying(false); }, []);

  const run = useCallback((from: number, to: number, hold: boolean, done?: () => void) => {
    cancelAnimationFrame(raf.current);
    if (from === to) { setPlaying(false); return done?.(); }
    if (reducedMotion()) { set(to); setPlaying(false); return done?.(); }
    setPlaying(true);
    const dir = Math.sign(to - from);
    let a = from;
    let b = dir > 0 ? Math.floor(from) + 1 : Math.ceil(from) - 1;
    let start = 0;
    let lead = hold ? 350 : 0;
    const frame = (now: number) => {
      start ||= now;
      const elapsed = now - start - lead;
      if (elapsed >= 0) {
        const k = Math.min(1, elapsed / (hold ? MOVE : 500));
        if (value.current !== b) set(a + (b - a) * ease(k));
        if (k === 1) {
          set(b);
          if (b === to) { setPlaying(false); return done?.(); }
          a = b; b += dir; start = now; lead = hold ? HOLD : 0;
        }
      }
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
  }, [set]);

  const play = useCallback(() => {
    halted.current = false;
    const last = steps - 1;
    const from = value.current >= last ? 0 : value.current;
    set(from);
    run(from, last, true, () => end.current?.());
  }, [run, set, steps]);
  const goTo = useCallback((step: number) => run(value.current, step, false), [run]);
  const scrub = useCallback((v: number) => { stop(); set(v); }, [set, stop]);

  useEffect(() => {
    if (autoplay && !reducedMotion()) play();
    return () => cancelAnimationFrame(raf.current);
  }, [autoplay, play]);

  // En bucle: espera al final y vuelve a empezar, salvo que la hayan pausado o ya no se vea.
  useEffect(() => {
    if (!loop || playing || t < steps - 1 || reducedMotion()) return;
    const timer = setInterval(() => { if (!document.hidden && !halted.current && window.scrollY < window.innerHeight) play(); }, 2200);
    return () => clearInterval(timer);
  }, [loop, playing, t, steps, play]);

  return { t, playing, play, stop, goTo, scrub };
}
