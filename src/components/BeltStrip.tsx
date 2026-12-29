import { CSSProperties, useState } from 'react';
import { Belt } from '../types';
import { Progress, STITCH_ROWS } from '../lib/progress';

const CLOTH: Record<Belt, string> = { Blanco: '#fdfdfb', Azul: '#1f56ab', Morado: '#6a3a94', Marrón: '#6b3f20', Negro: '#1b1d21' };
/** Hilo del color del próximo cinturón; sobre telas oscuras se aclara para que se vea. */
const THREAD: Record<Belt, string> = { Blanco: '#1c4f9f', Azul: '#e2c4fb', Morado: '#f0bf94', Marrón: '#ffffff', Negro: '#ffffff' };

let sewn = false;
const order = (n: number) => ({ '--n': n }) as CSSProperties;

/** El cinturón de la persona: cada clase cose una puntada; los grados van en la punta. */
export function BeltStrip({ belt, degree, progress }: { belt: Belt; degree: number; progress: Progress }) {
  // La costura completa se anima una sola vez por visita.
  const [sew] = useState(() => { const first = !sewn; sewn = true; return first; });
  const total = progress.sessionsRequired;
  const done = Math.min(progress.sessionsCompleted, total);
  const rows = STITCH_ROWS[belt];
  const light = belt === 'Blanco';
  const style = {
    '--cloth': CLOTH[belt],
    '--thread': THREAD[belt],
    '--hole': light ? '#c9d0d6' : 'rgb(255 255 255 / 0.24)',
    '--bar': belt === 'Negro' ? '#b3231c' : '#15181d',
  } as CSSProperties;
  const label = total
    ? `Cinturón ${belt.toLowerCase()}, ${degree} ${degree === 1 ? 'grado' : 'grados'}. ${progress.sessionsCompleted} de ${total} clases.`
    : `Cinturón ${belt.toLowerCase()}, ${degree} grados.`;

  return (
    <div className={`belt ${sew ? 'sew' : ''}`} role="img" aria-label={label} style={style}>
      <div className="belt-cloth belt-stitches" style={{ gridTemplateRows: `repeat(${rows}, 1fr)`, gridAutoColumns: '1fr' }}>
        {Array.from({ length: total }, (_, i) => (
          <i key={i} style={sew && i < done ? order(i) : undefined} className={i < done ? (i === done - 1 ? 'done last' : 'done') : ''} />
        ))}
      </div>
      <div className="belt-bar">
        {Array.from({ length: Math.max(4, degree) }, (_, i) => <span key={i} className={i < degree ? 'tape' : 'free'} style={order(i)} />)}
      </div>
      <div className="belt-cloth belt-tail" />
    </div>
  );
}
