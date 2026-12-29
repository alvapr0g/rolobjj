import { Fragment } from 'react';
import { beltPath, between, Frame, layers, limbPath, Rig, rig, torsoPath } from '../lib/figure';

/** Dibuja a las dos personas. Azul (o el color de tu próximo cinturón) eres tú. */
export function Figure({ frames, t = 0, label, className = '', small }: { frames: Frame[]; t?: number; label?: string; className?: string; small?: boolean }) {
  const i = Math.min(Math.floor(t), Math.max(0, frames.length - 2));
  const k = frames.length > 1 ? t - i : 0;
  const from = frames[i], to = frames[i + 1] ?? from;
  const rigs: Record<string, Rig> = k === 0
    ? { a: rig(from.a), b: rig(from.b) }
    : { a: between(from.a, to.a, k), b: between(from.b, to.b, k) };
  const tall = Math.min(rigs.a.head[1], rigs.b.head[1]) < 68;
  return (
    <svg viewBox={!small ? '20 18 290 168' : tall ? '24 22 272 156' : '56 56 216 124'} className={`figure ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d="M-400 178H800" className="fig-floor" />
      {layers(k < 0.5 ? from : to).map((id) => {
        const [who, part] = id.split('.') as ['a' | 'b', 'body' | 'nh' | 'fh' | 'nf' | 'ff'];
        const r = rigs[who];
        if (part === 'body') {
          return (
            <Fragment key={id}>
              <path d={torsoPath(r)} className="fig-edge" strokeWidth={23} />
              <path d={torsoPath(r)} className={`fig-${who}`} strokeWidth={19} />
              <path d={beltPath(r)} className={`fig-belt-${who}`} />
              <circle cx={r.head[0]} cy={r.head[1]} r={11} className={`fig-head-${who}`} />
            </Fragment>
          );
        }
        const d = limbPath(r[part]);
        const w = part[1] === 'f' ? 12 : 9;
        return <Fragment key={id}><path d={d} className="fig-edge" strokeWidth={w + 3} /><path d={d} className={`fig-${who}${part[0] === 'f' ? ' fig-far' : ''}`} strokeWidth={w} /></Fragment>;
      })}
    </svg>
  );
}

export function Legend() {
  return (
    <p className="flex gap-4 text-[0.9375rem] text-soft" aria-hidden="true">
      <span className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-accent" />Tú</span>
      <span className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-[var(--rival)]" />Rival</span>
    </p>
  );
}
