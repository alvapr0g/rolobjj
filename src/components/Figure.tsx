import { along, between, bodyMatrix, footAngle, Frame, gaze, joints, layers, Point, Pose, Rig, rig, shade, tube } from '../lib/figure';
import { Dojo } from './Scenery';

type Who = 'a' | 'b';
type LimbId = 'nh' | 'fh' | 'nf' | 'ff';

/** Dibuja a las dos personas como en una lámina de animación. Tú vas de kimono azul; el rival, de blanco. */
export function Figure({ frames, t = 0, label, className = '', small, bare }: { frames: Frame[]; t?: number; label?: string; className?: string; small?: boolean; bare?: boolean }) {
  const i = Math.min(Math.floor(t), Math.max(0, frames.length - 2));
  const k = frames.length > 1 ? t - i : 0;
  const from = frames[i], to = frames[i + 1] ?? from;
  const rigs: Record<Who, Rig> = k === 0
    ? { a: rig(from.a), b: rig(from.b) }
    : { a: between(from.a, to.a, k), b: between(from.b, to.b, k) };
  const tall = Math.min(rigs.a.head[1], rigs.b.head[1]) < 68;
  const order = layers(k < 0.5 ? from : to);
  return (
    <svg viewBox={!small ? '20 12 290 174' : tall ? '24 16 272 162' : '56 56 216 124'} className={`figure ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {!small && !bare && <Dojo />}
      {!small && <FocusLines strength={Math.sin(Math.PI * k)} />}
      {!small && (['a', 'b'] as const).map((w) => <ellipse key={w} cx={(rigs[w].hip[0] * 2 + rigs[w].nf.end[0] + rigs[w].ff.end[0]) / 4} cy={177} rx={44} ry={4} className="an-shadow" />)}
      {order.map((id) => {
        const [who, part] = id.split('.') as [Who, 'body' | LimbId];
        const r = rigs[who];
        if (part === 'body') return <Body key={id} r={r} who={who} look={rigs[who === 'a' ? 'b' : 'a'].head} small={small} />;
        return <Limb key={id} r={r} who={who} part={part} small={small} />;
      })}
    </svg>
  );
}

/** Una sola persona, para las escenas de la app. */
export function Solo({ pose, look, className = '', viewBox = '40 20 170 162' }: { pose: Pose; look?: Point; className?: string; viewBox?: string }) {
  const r = rig(pose);
  const ahead: Point = look ?? [r.head[0] + r.front[0] * 60, r.head[1] + r.front[1] * 60];
  return (
    <svg viewBox={viewBox} className={`figure ${className}`} aria-hidden="true">
      <Limb r={r} who="a" part="ff" /><Limb r={r} who="a" part="fh" />
      <Body r={r} who="a" look={ahead} /><Limb r={r} who="a" part="nf" /><Limb r={r} who="a" part="nh" />
    </svg>
  );
}

const ARM = [8.6, 7.2, 7.8], LEG = [11, 9, 9.4];

function Limb({ r, who, part, small }: { r: Rig; who: Who; part: LimbId; small?: boolean }) {
  const leg = part[1] === 'f', far = part[0] === 'f';
  const [root, mid, end] = joints(r[part]);
  const cuff = along(mid, end, leg ? 0.8 : 0.7);
  const cloth: Point[] = [root, mid, cuff], w = leg ? LEG : ARM;
  const dir = Math.atan2(end[1] - mid[1], end[0] - mid[0]) * 180 / Math.PI;
  const bare = tube([cuff, end], [4, 3.6]);
  return (
    <g className={`an-${who}${far ? ' an-far' : ''}`}>
      <path d={bare} className="an-skin an-ink" />
      {leg
        ? <path d="M-4.5 -3C-6 0 -5 3.6 -2 3.8L10 3.8C13.5 3.6 13 .6 10 -.4L3.5 -3.4C1 -4.6 -3 -5 -4.5 -3Z" transform={`translate(${end[0].toFixed(1)} ${end[1].toFixed(1)}) rotate(${footAngle(r[part]).toFixed(1)}) ${Math.cos(footAngle(r[part]) * Math.PI / 180) < 0 ? 'scale(1 -1)' : ''}`} className="an-skin an-ink" />
        : <g transform={`translate(${end[0].toFixed(1)} ${end[1].toFixed(1)}) rotate(${dir.toFixed(1)})`}>
            <path d="M-4 -4.4C0 -5.6 5.6 -5 6.4 -1.6C7 2 5 5 .6 5C-2.4 5 -4.6 3.4 -4 -4.4Z" className="an-skin an-ink" />
            {!small && <path d="M1.6 -1.6L6 -1.2M1.8 1.4L5.8 1.5" className="an-line" />}
          </g>}
      <path d={bare} className="an-skin" />
      <path d={tube(cloth, w)} className="an-gi an-ink" />
      <path d={tube(cloth, w)} className="an-gi" />
      <path d={shade(cloth, w)} className="an-gi-shade" />
      {!small && <path d={folds(cloth, w)} className="an-line" />}
      {part === 'nf' && <Belt r={r} who={who} small={small} />}
    </g>
  );
}

/** Costura del puño y dos pliegues en la articulación. */
function folds([root, mid, cuff]: Point[], w: number[]): string {
  const dx = cuff[0] - mid[0], dy = cuff[1] - mid[1], l = Math.hypot(dx, dy) || 1;
  const n: Point = [-dy / l, dx / l], hem = along(mid, cuff, 0.84);
  const bx = root[0] - mid[0], by = root[1] - mid[1], m = Math.hypot(bx, by) || 1;
  const inner: Point = [bx / m + dx / l, by / m + dy / l];
  const p = (a: number, b: number) => `${a.toFixed(1)} ${b.toFixed(1)}`;
  const line = `M${p(hem[0] + n[0] * w[2], hem[1] + n[1] * w[2])}L${p(hem[0] - n[0] * w[2], hem[1] - n[1] * w[2])}`;
  if (Math.hypot(...inner) < 0.5) return line;
  const at = (k: number, u: Point) => `M${p(mid[0] + inner[0] * w[1] * 0.75, mid[1] + inner[1] * w[1] * 0.75)}L${p(mid[0] + u[0] * k - inner[0], mid[1] + u[1] * k - inner[1])}`;
  return line + at(6, [bx / m, by / m]) + at(6, [dx / l, dy / l]);
}

/** Cinturón y faldón del kimono, por encima del muslo cercano. */
function Belt({ r, who, small }: { r: Rig; who: Who; small?: boolean }) {
  const lying = Math.abs(r.u[0]);
  return (
    <g transform={bodyMatrix(r, r.hip)}>
      <path d="M-10.5 11L-12.5 -5L-3 -7L2 0L5 -7.5L13 -4L10.5 11Z" className="an-gi an-ink" />
      <path d="M-10.5 11L-12.5 -5L-3 -7L-5 11Z" className="an-gi-shade" />
      <path d="M-11 13.4L11 12.4L11 7.4L-11 8.2Z" className={`an-belt-${who} an-ink`} />
      {!small && <g transform={`translate(5 9.5) rotate(${lying > 0.6 ? 24 : 0})`}>
        <path d="M0 0L-5.5 -13L-1.8 -14.5L2 -1Z M0 0L6 -12L9.4 -10L3 1Z" className={`an-belt-${who} an-ink`} />
        <path d="M-4.6 -10.8L-5.5 -13L-1.8 -14.5L-1 -12.2Z" className="an-tip" />
        <circle r={3} className={`an-belt-${who} an-ink`} />
      </g>}
    </g>
  );
}

function Body({ r, who, look, small }: { r: Rig; who: Who; look: Point; small?: boolean }) {
  return (
    <g className={`an-${who}`}>
      <g transform={bodyMatrix(r, r.hip)}>
        <path d="M-4.4 46L-4 60L5 60L5.4 46Z" className="an-skin an-ink" />
        <path d="M-4.4 46L-4 56L5 54L5.4 46Z" className="an-skin-shade" />
        <path d="M-10.5 -4C-13 12 -13.5 28 -11.5 41C-10.5 48 -6 52 -3 52.5L5 51C10 48 13.5 42 13 34C12.5 22 10.5 10 11 -4Z" className="an-gi an-ink" />
        <path d="M-10.5 -4C-13 12 -13.5 28 -11.5 41C-10.5 48 -6 52 -3 52.5C-8 40 -6 14 -4 -4Z" className="an-gi-shade" />
        <path d="M2 51.5L5.5 51C9 49 11.8 45 12.6 40L7 29Z" className="an-skin an-line" />
        <path d="M-2.6 53L2.6 52L9.6 29L9 10L4 10L4.6 28Z" className="an-lapel an-line" />
        {!small && <path d="M-8 34L-2 30M-9 25L-3 23M9 22L6.4 18" className="an-line" />}
      </g>
      <g transform={`${bodyMatrix(r, r.head)} scale(1.14 -1.14) rotate(${(-gaze(r, look)).toFixed(1)})`}><Head who={who} small={small} /></g>
    </g>
  );
}

/** Cabeza en tres cuartos, mirando hacia +x. */
function Head({ who, small }: { who: Who; small?: boolean }) {
  return (
    <>
      {who === 'a'
        ? <path d="M-3 -13L-11 -16L-9.5 -11L-17 -9.5L-11.5 -5L-16.5 0L-10 .5L-12 6.5L-3 6Z" className="an-hair an-ink" />
        : <path d="M-8 -9C-13 -8 -17 -12 -14.5 -16C-12 -19.5 -6.5 -17.5 -6 -13Z M-9 -6L-10 6L-3 7Z" className="an-hair an-ink" />}
      <path d="M-8 -5C-7 -13 9 -13 10 -4L10.4 2L9 6.4L5.4 11L2.4 11.2L-4 7.4L-8 3Z" className="an-skin an-ink" />
      <path d="M-8 3L-4 7.4L2.4 11.2L5.4 11L1 7L-3 1Z" className="an-skin-shade" />
      <path d="M-7.6 -.6C-10.6 -1.6 -10.4 4.6 -6.6 4.2" className="an-skin an-line" />
      <ellipse cx={2.2} cy={1.4} rx={2.3} ry={2.9} className="an-white" /><ellipse cx={8} cy={1.4} rx={1.5} ry={2.7} className="an-white" />
      <ellipse cx={2.9} cy={1.6} rx={1.55} ry={2.5} className="an-iris" /><ellipse cx={8.4} cy={1.6} rx={1.05} ry={2.4} className="an-iris" />
      {!small && <><circle cx={3.4} cy={.5} r={.7} className="an-white" /><circle cx={8.7} cy={.5} r={.5} className="an-white" />
        <path d="M-.6 -.6L.6 -1.8L4.6 -1.3M6.4 -1.2L9.8 -1.6" className="an-lash" />
        <path d="M-.8 -4.2L4.4 -2.9M6.6 -2.9L9.8 -4" className="an-brow" />
        <path d="M6.4 4.6L7 5.6M4.2 8L7 7.7" className="an-line" /></>}
      {who === 'a'
        ? <><path d="M-9.4 3L-10 -5C-10 -13 -4 -17 2 -16L8.4 -19.5L7.4 -14.6L14.4 -13L11.4 -9.4L12.6 -2.4L9 -5.4L7.8 -.6L4.6 -5.6L1.6 -.8L-.4 -5L-4.4 1.6L-6.4 -1Z" className="an-hair an-ink" />
            <path d="M-6 -8C-4 -12.5 1 -13.4 4.6 -12.4L3 -10.4L.6 -11.2L-1 -9L-3 -10Z" className="an-shine" /></>
        : <><path d="M-9.4 4L-10 -5C-9.6 -13.5 -3 -16 3.4 -15.2C9 -14.6 12 -10 11 -4.2L8.8 -8.4C4 -9.4 -1.6 -8.6 -3.4 -4L-5.4 1Z" className="an-hair an-ink" />
            <path d="M-5 -9C-2 -13 4 -13.4 7.6 -11C3 -11.6 -1 -11 -4 -7.6Z" className="an-shine" /></>}
    </>
  );
}

/** Líneas de velocidad: aparecen solo mientras el movimiento viaja de una clave a la siguiente. */
const RAYS = Array.from({ length: 34 }, (_, i) => {
  const a = (i / 34) * Math.PI * 2 + Math.sin(i * 7.3) * 0.07, w = 0.012 + (Math.sin(i * 3.7) + 1) * 0.014, r = 104 + Math.sin(i * 5.1) * 16;
  const p = (ang: number, d: number) => `${(165 + Math.cos(ang) * d * 1.35).toFixed(0)} ${(108 + Math.sin(ang) * d * 0.8).toFixed(0)}`;
  return `M${p(a, r)}L${p(a - w, 460)}L${p(a + w, 460)}Z`;
}).join('');
function FocusLines({ strength }: { strength: number }) {
  return strength < 0.05 ? null : <g clipPath="inset(0)"><path d={RAYS} className="an-rays" opacity={(strength * 0.8).toFixed(2)} /></g>;
}

export function Legend() {
  return (
    <p className="flex gap-4 text-[0.9375rem] text-soft" aria-hidden="true">
      <span className="flex items-center gap-1.5"><span className="size-3.5 rounded-full border-2 border-[var(--line-ink)] bg-[var(--gi-a)]" />Tú</span>
      <span className="flex items-center gap-1.5"><span className="size-3.5 rounded-full border-2 border-[var(--line-ink)] bg-[var(--gi-b)]" />Rival</span>
    </p>
  );
}
