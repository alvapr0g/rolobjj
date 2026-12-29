/**
 * Maniquíes articulados en 2D. Cada postura guarda solo cadera, ángulo del torso, manos y pies;
 * codos y rodillas se resuelven con cinemática inversa, así las proporciones no cambian al animar.
 * n = lado cercano a quien mira, f = lado lejano.
 */
export type Point = [number, number];
export type Pose = {
  hip: Point;
  /** Ángulo del torso en grados, de cadera a cuello: 90 de pie, 180 acostado con la cabeza a la izquierda. */
  a: number;
  /** Hacia dónde mira el pecho: con el torso vertical, 1 = derecha y -1 = izquierda. */
  d: number;
  nh: Point; fh: Point; nf: Point; ff: Point;
};
/** Quién va delante, y si las dos piernas de A quedan detrás del rival (control lateral). */
export type Layer = { top: 'a' | 'b'; behind?: boolean };
export type Frame = { a: Pose; b: Pose } & Layer;

const TORSO = 50, HEAD = 18, ARM = 25, LEG = 34;
export const GROUND = 176;
/** Codos y rodillas se apoyan en el tatami, no lo atraviesan. */
const FLOOR = GROUND - 6;

type Limb = { root: Point; end: Point; bend: number; len: number };
export type Rig = { hip: Point; neck: Point; head: Point; nh: Limb; fh: Limb; nf: Limb; ff: Limb };

function limb(root: Point, target: Point, len: number, prefer: Point): Limb {
  const dx = target[0] - root[0], dy = target[1] - root[1];
  const dist = Math.hypot(dx, dy) || 1;
  const reach = Math.min(dist, len * 2 - 0.5);
  const end: Point = [root[0] + (dx / dist) * reach, root[1] + (dy / dist) * reach];
  const bend = (-dy * prefer[0] + dx * prefer[1]) >= 0 ? 1 : -1;
  return { root, end, bend, len };
}

export function rig(p: Pose): Rig {
  const r = (p.a * Math.PI) / 180;
  const u: Point = [Math.cos(r), -Math.sin(r)];
  const front: Point = [-u[1] * p.d, u[0] * p.d];
  const at = (k: number, f = 0): Point => [p.hip[0] + u[0] * k + front[0] * f, p.hip[1] + u[1] * k + front[1] * f];
  const shoulder = at(TORSO - 6);
  const knee: Point = [front[0] + u[0] * 0.6, front[1] + u[1] * 0.6];
  const elbow: Point = [-front[0] - u[0] * 0.5, -front[1] - u[1] * 0.5];
  return {
    hip: p.hip, neck: at(TORSO), head: at(TORSO + HEAD, 3),
    nh: limb(shoulder, p.nh, ARM, elbow), fh: limb(shoulder, p.fh, ARM, elbow),
    nf: limb(p.hip, p.nf, LEG, knee), ff: limb(p.hip, p.ff, LEG, knee),
  };
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixPoint = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

/** Postura intermedia. El lado hacia el que dobla cada articulación también se interpola, para que no salte. */
export function between(from: Pose, to: Pose, t: number): Rig {
  const mid = rig({
    hip: mixPoint(from.hip, to.hip, t), a: mix(from.a, to.a, t), d: t < 0.5 ? from.d : to.d,
    nh: mixPoint(from.nh, to.nh, t), fh: mixPoint(from.fh, to.fh, t), nf: mixPoint(from.nf, to.nf, t), ff: mixPoint(from.ff, to.ff, t),
  });
  const p = rig(from), q = rig(to);
  for (const k of ['nh', 'fh', 'nf', 'ff'] as const) mid[k].bend = mix(p[k].bend, q[k].bend, t);
  if (from.d !== to.d) mid.head = mixPoint(rig({ ...from, hip: mid.hip, a: mix(from.a, to.a, t) }).head, rig({ ...to, hip: mid.hip, a: mix(from.a, to.a, t) }).head, t);
  return mid;
}

const n = (v: number) => v.toFixed(1);
export function limbPath({ root, end, bend, len }: Limb): string {
  const dx = end[0] - root[0], dy = end[1] - root[1];
  const dist = Math.hypot(dx, dy) || 1;
  const h = Math.sqrt(Math.max(0, len * len - (dist / 2) ** 2)) * bend;
  const jx = (root[0] + end[0]) / 2 + (-dy / dist) * h, jy = Math.min(FLOOR, (root[1] + end[1]) / 2 + (dx / dist) * h);
  return `M${n(root[0])} ${n(root[1])}L${n(jx)} ${n(jy)}L${n(end[0])} ${n(end[1])}`;
}
export const torsoPath = (r: Rig) => `M${n(r.hip[0])} ${n(r.hip[1])}L${n(r.neck[0])} ${n(r.neck[1])}`;
/** Cinturón: un trazo corto que cruza el torso cerca de la cadera. */
export function beltPath(r: Rig): string {
  const ux = (r.neck[0] - r.hip[0]) / TORSO, uy = (r.neck[1] - r.hip[1]) / TORSO;
  const x = r.hip[0] + ux * 9, y = r.hip[1] + uy * 9;
  return `M${n(x - uy * 9)} ${n(y + ux * 9)}L${n(x + uy * 9)} ${n(y - ux * 9)}`;
}

/** Orden de dibujo de las piezas, de atrás hacia delante. */
export function layers({ top, behind }: Layer): string[] {
  const low = top === 'a' ? 'b' : 'a';
  const all = ['a.ff', 'a.fh', 'b.ff', 'b.fh', `${low}.body`, `${low}.nf`, `${top}.body`, `${top}.nf`, `${low}.nh`, `${top}.nh`];
  if (!behind) return all;
  return ['a.ff', 'a.nf', ...all.filter((x) => x !== 'a.ff' && x !== 'a.nf')];
}
