import { Frame, Layer, Point, Pose } from '../lib/figure';

/**
 * Posturas y secuencias. "a" eres tú, "b" es tu rival. Lienzo de 320 x 190, suelo en y = 176.
 * Cada secuencia tiene cuatro cuadros: el inicio y uno por cada clave de la técnica.
 */
type Nums = [number, number, number, number, number, number, number, number, number, number, number, number];
const p = (...v: Nums): Pose => ({ hip: [v[0], v[1]], a: v[2], d: v[3], nh: [v[4], v[5]], fh: [v[6], v[7]], nf: [v[8], v[9]], ff: [v[10], v[11]] });
const f = (a: Pose, b: Pose, top: Layer['top'] = 'b', behind = false): Frame => ({ a, b, top, behind });
const swap = (x: Frame): Frame => ({ a: x.b, b: x.a, top: x.top === 'a' ? 'b' : 'a' });
const flipPose = (x: Pose): Pose => {
  const m = ([px, py]: Point): Point => [320 - px, py];
  return { hip: m(x.hip), a: 180 - x.a, d: -x.d as 1 | -1, nh: m(x.nh), fh: m(x.fh), nf: m(x.nf), ff: m(x.ff) };
};
const flip = (x: Frame): Frame => ({ ...x, a: flipPose(x.a), b: flipPose(x.b) });

// ---------- Posiciones ----------
const pie = f(p(112, 104, 82, 1, 160, 70, 158, 80, 96, 170, 128, 170), p(200, 104, 98, -1, 152, 74, 154, 84, 216, 170, 184, 170));
const guardiaAbajo = f(p(148, 162, 178, 1, 138, 128, 134, 134, 208, 126, 206, 132), p(184, 137, 124, -1, 126, 146, 132, 148, 218, 170, 214, 170));
const guardiaArriba = swap(guardiaAbajo);
const paso = f(p(214, 112, 122, -1, 186, 116, 180, 122, 232, 170, 200, 170), p(140, 162, 178, 1, 128, 134, 122, 136, 190, 128, 184, 138), 'a');
const lateralArriba = f(p(198, 144, 166, -1, 116, 160, 162, 164, 256, 170, 240, 170), p(172, 164, 180, 1, 168, 138, 160, 142, 226, 170, 216, 170), 'a', true);
const lateralAbajo = f(lateralArriba.b, lateralArriba.a, 'b');
const montadaArriba = f(p(160, 142, 112, -1, 112, 136, 118, 140, 194, 170, 190, 170), p(180, 164, 180, 1, 122, 134, 126, 138, 236, 170, 228, 170), 'a');
const montadaAbajo = swap(montadaArriba);
const espaldaArriba = f(p(204, 160, 84, -1, 172, 126, 170, 134, 142, 150, 146, 146), p(174, 162, 74, -1, 162, 126, 160, 134, 116, 170, 126, 170), 'a');
const espaldaAbajo = swap(espaldaArriba);

export type PositionId =
  | 'pie' | 'guardia-abajo' | 'guardia-arriba' | 'paso' | 'lateral-arriba' | 'lateral-abajo'
  | 'montada-arriba' | 'montada-abajo' | 'espalda-arriba' | 'espalda-abajo';

export const POSITIONS: { id: PositionId; name: string; goal: string; frame: Frame }[] = [
  { id: 'pie', name: 'De pie', goal: 'Lleva la pelea al suelo en tus términos', frame: pie },
  { id: 'guardia-abajo', name: 'Tu guardia', goal: 'Barre, finaliza o levántate', frame: guardiaAbajo },
  { id: 'guardia-arriba', name: 'Dentro de su guardia', goal: 'Postura primero, luego abre', frame: guardiaArriba },
  { id: 'paso', name: 'Su guardia abierta', goal: 'Pasa sus piernas y fija la cadera', frame: paso },
  { id: 'lateral-arriba', name: 'Control lateral', goal: 'Estabiliza antes de atacar', frame: lateralArriba },
  { id: 'lateral-abajo', name: 'Te tienen en lateral', goal: 'Marcos, espacio y recupera guardia', frame: lateralAbajo },
  { id: 'montada-arriba', name: 'Montada', goal: 'Peso bajo y ataca los brazos', frame: montadaArriba },
  { id: 'montada-abajo', name: 'Te montaron', goal: 'Codos adentro y sal por un lado', frame: montadaAbajo },
  { id: 'espalda-arriba', name: 'Tienes la espalda', goal: 'Mantén los ganchos y busca el cuello', frame: espaldaArriba },
  { id: 'espalda-abajo', name: 'Te tomaron la espalda', goal: 'Protege el cuello antes que nada', frame: espaldaAbajo },
];
export const positionById = (id: PositionId) => POSITIONS.find((x) => x.id === id)!;

const with_ = (x: Pose, o: Partial<Pose>): Pose => ({ ...x, ...o });
const montadaFinal = flip(montadaArriba);

// ---------- Secuencias de los fundamentos ----------
export const SCENES: Record<string, Frame[]> = {
  'double-leg': [
    pie,
    f(p(122, 126, 58, 1, 178, 100, 176, 108, 100, 170, 146, 170), pie.b, 'a'),
    f(p(158, 138, 42, 1, 214, 132, 212, 138, 116, 170, 182, 170), p(204, 104, 122, -1, 166, 104, 170, 110, 218, 170, 198, 170), 'a'),
    f(p(172, 140, 18, 1, 214, 142, 220, 150, 118, 170, 140, 170), p(222, 162, 2, -1, 236, 130, 240, 136, 178, 126, 172, 134), 'a'),
  ],
  'single-leg': [
    pie,
    f(p(128, 128, 56, 1, 184, 128, 182, 136, 104, 170, 152, 170), pie.b, 'a'),
    f(p(136, 110, 72, 1, 178, 104, 176, 114, 114, 170, 152, 170), p(212, 104, 104, -1, 170, 68, 174, 76, 158, 118, 216, 170), 'a'),
    f(p(134, 112, 58, 1, 192, 104, 190, 112, 108, 170, 156, 170), p(238, 160, 38, -1, 296, 168, 292, 168, 186, 118, 196, 168), 'a'),
  ],
  'guard-pull': [
    pie,
    f(p(128, 112, 102, 1, 158, 82, 160, 90, 186, 112, 124, 170), p(204, 106, 112, -1, 150, 82, 152, 90, 220, 170, 188, 170), 'a'),
    f(p(142, 160, 146, 1, 146, 112, 142, 118, 196, 124, 192, 130), p(210, 116, 134, -1, 146, 108, 148, 114, 230, 170, 206, 170), 'a'),
    guardiaAbajo,
  ],
  'technical-standup': [
    f(p(112, 162, 122, 1, 124, 138, 128, 128, 164, 170, 158, 170), p(232, 104, 98, -1, 190, 86, 192, 94, 248, 170, 216, 170)),
    f(p(112, 162, 126, 1, 58, 168, 126, 104, 152, 170, 172, 156), p(232, 104, 98, -1, 190, 86, 192, 94, 248, 170, 216, 170)),
    f(p(112, 138, 148, 1, 58, 168, 112, 92, 154, 170, 176, 138), p(234, 104, 98, -1, 192, 86, 194, 94, 250, 170, 218, 170)),
    f(p(94, 110, 72, 1, 146, 82, 140, 92, 122, 170, 60, 170), p(234, 104, 98, -1, 192, 86, 194, 94, 250, 170, 218, 170)),
  ],
  'guard-break': [
    guardiaArriba,
    f(p(186, 137, 92, -1, 150, 134, 146, 138, 220, 170, 216, 170), with_(guardiaArriba.b, { nh: [122, 132], fh: [118, 136] }), 'a'),
    f(p(200, 118, 104, -1, 162, 118, 158, 124, 230, 170, 182, 170), with_(guardiaArriba.b, { nf: [214, 118], ff: [212, 124] }), 'a'),
    paso,
  ],
  'knee-slice': [
    paso,
    f(p(204, 124, 150, -1, 128, 128, 124, 146, 236, 170, 182, 170), with_(paso.b, { nh: [152, 116], nf: [196, 152], ff: [192, 158] }), 'a'),
    f(p(176, 138, 152, -1, 110, 142, 112, 158, 210, 164, 222, 170), with_(paso.b, { nh: [146, 122], nf: [200, 166], ff: [196, 146] }), 'a'),
    lateralArriba,
  ],
  toreando: [
    paso,
    f(p(216, 112, 136, -1, 172, 124, 168, 130, 234, 170, 204, 170), with_(paso.b, { nf: [196, 116], ff: [192, 122] }), 'a'),
    f(p(172, 112, 150, -1, 172, 138, 160, 144, 194, 170, 142, 170), with_(paso.b, { nf: [202, 166], ff: [206, 170] }), 'a'),
    lateralArriba,
  ],
  triangle: [
    guardiaAbajo,
    f(with_(guardiaAbajo.a, { nh: [128, 128], fh: [122, 132], nf: [206, 116], ff: [200, 118] }), p(184, 138, 142, -1, 122, 152, 146, 164, 218, 170, 214, 170)),
    f(p(156, 156, 184, 1, 132, 126, 136, 130, 198, 104, 186, 96), p(190, 140, 150, -1, 118, 146, 166, 166, 222, 170, 218, 170), 'a'),
    f(p(160, 150, 192, 1, 134, 128, 138, 130, 146, 96, 180, 90), p(192, 142, 154, -1, 118, 148, 170, 166, 224, 170, 220, 170), 'a'),
  ],
  'armbar-guard': [
    guardiaAbajo,
    f(with_(guardiaAbajo.a, { nh: [138, 142], fh: [144, 138] }), p(184, 138, 130, -1, 116, 148, 146, 162, 218, 170, 214, 170)),
    f(p(158, 152, 190, 1, 128, 140, 124, 144, 192, 98, 204, 118), p(192, 137, 124, -1, 116, 142, 160, 150, 226, 170, 222, 170), 'a'),
    f(p(158, 134, 208, 1, 122, 132, 118, 136, 206, 88, 210, 102), p(200, 137, 112, -1, 124, 120, 190, 146, 234, 170, 230, 170), 'a'),
  ],
  'scissor-sweep': [
    guardiaAbajo,
    f(p(146, 162, 168, 1, 140, 122, 136, 128, 192, 136, 196, 166), p(180, 136, 136, -1, 126, 130, 128, 136, 214, 170, 210, 170)),
    f(p(148, 160, 158, 1, 134, 108, 138, 116, 202, 128, 208, 170), p(180, 128, 134, -1, 130, 114, 132, 120, 216, 168, 212, 170), 'a'),
    montadaFinal,
  ],
  'hip-bump': [
    guardiaAbajo,
    f(p(146, 162, 140, 1, 100, 170, 138, 114, 196, 168, 190, 170), p(186, 137, 102, -1, 150, 130, 146, 136, 220, 170, 216, 170), 'a'),
    f(p(152, 150, 78, 1, 196, 92, 184, 122, 190, 170, 184, 170), p(192, 138, 78, -1, 158, 122, 236, 168, 226, 170, 222, 170), 'a'),
    montadaFinal,
  ],
  upa: [
    montadaAbajo,
    f(with_(montadaAbajo.a, { nh: [124, 142], fh: [130, 144], nf: [206, 170], ff: [202, 170] }), montadaAbajo.b),
    f(p(168, 134, 214, 1, 116, 124, 122, 128, 206, 170, 202, 170), p(148, 112, 142, -1, 78, 128, 114, 118, 186, 138, 182, 140)),
    guardiaArriba,
  ],
  'shrimp-escape': [
    lateralAbajo,
    f(with_(lateralAbajo.a, { nh: [138, 128], fh: [160, 136], nf: [208, 170], ff: [204, 170] }), with_(lateralAbajo.b, { hip: [198, 138], a: 158 })),
    f(p(166, 161, 184, 1, 142, 128, 152, 134, 206, 170, 196, 140), p(204, 140, 154, -1, 122, 164, 170, 160, 252, 170, 244, 170)),
    guardiaAbajo,
  ],
  'elbow-escape': [
    montadaAbajo,
    f(with_(montadaAbajo.a, { nh: [152, 138], fh: [156, 140], nf: [214, 170], ff: [208, 170] }), montadaAbajo.b),
    f(p(158, 162, 190, 1, 160, 142, 156, 144, 186, 146, 214, 170), p(174, 138, 116, -1, 122, 132, 126, 136, 208, 170, 204, 170)),
    guardiaAbajo,
  ],
  'kimura-side': [
    lateralArriba,
    f(with_(lateralArriba.a, { nh: [158, 158], fh: [148, 150] }), with_(lateralArriba.b, { nh: [160, 160] }), 'a', true),
    f(p(196, 138, 158, -1, 152, 142, 146, 136, 254, 170, 240, 170), with_(lateralArriba.b, { a: 172, nh: [154, 142] }), 'a', true),
    f(p(186, 134, 164, -1, 116, 134, 122, 128, 244, 170, 230, 170), with_(lateralArriba.b, { a: 164, nh: [112, 132] }), 'a', true),
  ],
  americana: [
    montadaArriba,
    f(p(160, 142, 134, -1, 102, 156, 106, 160, 194, 170, 190, 170), with_(montadaArriba.b, { nh: [100, 160] }), 'a'),
    f(p(158, 142, 146, -1, 100, 162, 128, 154, 192, 170, 188, 170), with_(montadaArriba.b, { nh: [100, 166] }), 'a'),
    f(p(160, 142, 146, -1, 116, 164, 128, 146, 194, 170, 190, 170), with_(montadaArriba.b, { nh: [118, 168] }), 'a'),
  ],
  'back-take': [
    f(p(216, 126, 142, -1, 150, 118, 156, 124, 242, 170, 226, 170), p(172, 142, 168, -1, 112, 168, 124, 168, 206, 170, 200, 170), 'a'),
    f(p(208, 122, 156, -1, 130, 126, 136, 134, 238, 170, 222, 170), p(172, 142, 168, -1, 112, 168, 124, 168, 206, 170, 200, 170), 'a'),
    f(p(190, 126, 160, -1, 126, 130, 132, 138, 224, 164, 214, 170), p(172, 144, 164, -1, 112, 168, 124, 168, 206, 170, 200, 170), 'a'),
    espaldaArriba,
  ],
  rnc: [
    espaldaArriba,
    f(with_(espaldaArriba.a, { nh: [170, 112], fh: [176, 130] }), with_(espaldaArriba.b, { nh: [170, 118] }), 'a'),
    f(with_(espaldaArriba.a, { nh: [178, 106], fh: [186, 92] }), with_(espaldaArriba.b, { nh: [174, 114], fh: [170, 118] }), 'a'),
    f(p(204, 162, 66, -1, 190, 106, 196, 94, 140, 146, 144, 142), p(174, 162, 58, -1, 184, 116, 180, 120, 116, 166, 124, 170), 'a'),
  ],
  'back-escape': [
    espaldaAbajo,
    f(with_(espaldaAbajo.a, { nh: [172, 116], fh: [170, 122] }), with_(espaldaAbajo.b, { nh: [174, 112] })),
    f(p(160, 163, 24, -1, 178, 128, 174, 134, 104, 170, 112, 170), p(206, 162, 48, -1, 196, 128, 200, 134, 150, 152, 158, 166), 'a'),
    flip(guardiaArriba),
  ],
  'side-control': [
    f(p(206, 130, 154, -1, 120, 158, 160, 160, 258, 170, 242, 170), lateralArriba.b, 'a', true),
    lateralArriba,
    f(with_(lateralArriba.a, { nh: [196, 164], fh: [112, 162] }), with_(lateralArriba.b, { nf: [214, 170], ff: [206, 168] }), 'a', true),
    f(p(224, 144, 166, -1, 142, 160, 188, 164, 282, 170, 266, 170), p(198, 164, 176, 1, 194, 138, 186, 142, 252, 170, 242, 170), 'a', true),
  ],
};

// ---------- Tú, a solas: cabeceras y portada ----------
export const MOODS = {
  listo: p(120, 112, 84, 1, 158, 86, 150, 74, 96, 172, 142, 172),
  sentado: p(112, 160, 82, 1, 146, 150, 148, 142, 152, 171, 140, 171),
  arriba: p(116, 106, 88, 1, 146, 20, 96, 92, 102, 172, 134, 172),
} satisfies Record<string, Pose>;
