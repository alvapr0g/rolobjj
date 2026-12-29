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
export type Rig = {
  /** Eje del torso hacia la cabeza y eje hacia el pecho: la ropa y la cara se dibujan sobre ellos. */
  u: Point; front: Point;
  hip: Point; neck: Point; head: Point; nh: Limb; fh: Limb; nf: Limb; ff: Limb;
};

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
    u, front, hip: p.hip, neck: at(TORSO), head: at(TORSO + HEAD, 3),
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
  if (from.d !== to.d) {
    // El giro se ve como un giro: el ancho del cuerpo se estrecha y se abre hacia el otro lado.
    const turn = mix(from.d, to.d, t), s = Math.sign(turn || 1) * Math.max(0.3, Math.abs(turn));
    mid.front = [-mid.u[1] * s, mid.u[0] * s];
  }
  return mid;
}

const n = (v: number) => v.toFixed(1);
/** Raíz, codo o rodilla, y extremo. */
export function joints({ root, end, bend, len }: Limb): [Point, Point, Point] {
  const dx = end[0] - root[0], dy = end[1] - root[1];
  const dist = Math.hypot(dx, dy) || 1;
  const h = Math.sqrt(Math.max(0, len * len - (dist / 2) ** 2)) * bend;
  return [root, [(root[0] + end[0]) / 2 + (-dy / dist) * h, Math.min(FLOOR, (root[1] + end[1]) / 2 + (dx / dist) * h)], end];
}
export const limbPath = (l: Limb) => 'M' + joints(l).map((p) => `${n(p[0])} ${n(p[1])}`).join('L');

export const along = (p: Point, q: Point, t: number) => mixPoint(p, q, t);
const side = (p: Point, q: Point): Point => {
  const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
  return [-dy / l, dx / l];
};
/** Volumen de una manga o pierna: tramos que se afinan, unidos por articulaciones redondas. */
export function tube(points: Point[], widths: number[]): string {
  let d = '';
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i], w = widths[i];
    if (i < points.length - 1) {
      const q = points[i + 1], v = widths[i + 1], [a, b] = side(points[i], q);
      d += `M${n(x + a * w)} ${n(y + b * w)}L${n(q[0] + a * v)} ${n(q[1] + b * v)}L${n(q[0] - a * v)} ${n(q[1] - b * v)}L${n(x - a * w)} ${n(y - b * w)}Z`;
    }
    if (i < points.length - 1 || points.length === 1) d += `M${n(x - w)} ${n(y)}a${w} ${w} 0 1 0 ${2 * w} 0a${w} ${w} 0 1 0 ${-2 * w} 0Z`;
  }
  return d;
}
/** Sombra plana de animación: la mitad de cada tramo que mira al suelo. */
export function shade(points: Point[], widths: number[]): string {
  let d = '';
  for (let i = 0; i < points.length - 1; i++) {
    const p = points[i], q = points[i + 1];
    let [a, b] = side(p, q);
    if (b < 0 || (Math.abs(b) < 0.12 && a > 0)) { a = -a; b = -b; }
    const w = widths[i], v = widths[i + 1], k = 0.2;
    d += `M${n(p[0] + a * w)} ${n(p[1] + b * w)}L${n(q[0] + a * v)} ${n(q[1] + b * v)}L${n(q[0] + a * v * k)} ${n(q[1] + b * v * k)}L${n(p[0] + a * w * k)} ${n(p[1] + b * w * k)}Z`;
  }
  return d;
}
/** Dirección del pie: hacia delante si pisa, siguiendo la canilla si la rodilla está en el suelo. */
export function footAngle(l: Limb): number {
  const [, knee, end] = joints(l);
  const s = side(knee, end), front = l.bend >= 0 ? -1 : 1;
  const dx = end[0] - knee[0], dy = end[1] - knee[1], len = Math.hypot(dx, dy) || 1;
  const flat = end[1] > FLOOR - 14 ? Math.min(1, (dx / len) ** 2 * 1.4) : 0.15;
  let x = s[0] * front * (1 - flat) + (dx / len) * flat, y = s[1] * front * (1 - flat) + (dy / len) * flat;
  if (end[1] > FLOOR - 6) y = Math.min(y, 0.05);
  if (Math.hypot(x, y) < 0.05) { x = dx / len; y = 0; }
  return (Math.atan2(y, x) * 180) / Math.PI;
}
/** Matriz SVG para dibujar en coordenadas del cuerpo: x hacia el pecho, y hacia la cabeza. */
export const bodyMatrix = (r: Rig, at: Point) => `matrix(${[r.front[0], r.front[1], r.u[0], r.u[1], at[0], at[1]].map((v) => v.toFixed(3)).join(' ')})`;
/** Cuánto gira la cabeza para mirar al otro, en grados y dentro de lo que permite un cuello. */
export function gaze(r: Rig, target: Point): number {
  const dx = target[0] - r.head[0], dy = target[1] - r.head[1];
  const f = dx * r.front[0] + dy * r.front[1], up = dx * r.u[0] + dy * r.u[1];
  const l = Math.hypot(f, up) || 1;
  return Math.max(-32, Math.min(32, (Math.atan2(up, Math.abs(f)) * 180) / Math.PI * Math.max(0, f / l + 0.4)));
}

/** Orden de dibujo de las piezas, de atrás hacia delante. */
export function layers({ top, behind }: Layer): string[] {
  const low = top === 'a' ? 'b' : 'a';
  const all = ['a.ff', 'a.fh', 'b.ff', 'b.fh', `${low}.body`, `${low}.nf`, `${top}.body`, `${top}.nf`, `${low}.nh`, `${top}.nh`];
  if (!behind) return all;
  return ['a.ff', 'a.nf', ...all.filter((x) => x !== 'a.ff' && x !== 'a.nf')];
}
