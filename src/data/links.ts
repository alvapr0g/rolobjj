import { Frame } from '../lib/figure';
import { PositionId, positionById, SCENES } from './scenes';

/** Dónde empieza cada técnica, dónde terminas (null = finalización) y qué intentar si no sale. */
export type TechniqueLink = { from: PositionId; to: PositionId | null; next?: { id: string; when: string }; video?: string };

export const LINKS: Record<string, TechniqueLink> = {
  'double-leg': { from: 'pie', to: 'lateral-arriba', next: { id: 'single-leg', when: 'Si solo alcanzas una pierna' }, video: 'jpMC5KHJkdU' },
  'single-leg': { from: 'pie', to: 'paso', next: { id: 'double-leg', when: 'Si acerca la pierna libre, toma las dos' }, video: 'TCk1ArODtn0' },
  'guard-pull': { from: 'pie', to: 'guardia-abajo', next: { id: 'scissor-sweep', when: 'Cuando quede de rodillas frente a ti' }, video: 'JDJYWBbzspQ' },
  'osoto-gari': { from: 'pie', to: 'lateral-arriba' },
  uchimata: { from: 'pie', to: 'lateral-arriba' },
  'technical-standup': { from: 'guardia-abajo', to: 'pie', next: { id: 'single-leg', when: 'Si al levantarte conservas su pierna' }, video: '4yc0Swz_El0' },
  'guard-break': { from: 'guardia-arriba', to: 'paso', next: { id: 'knee-slice', when: 'Apenas se abra y tengas una rodilla al centro' }, video: 'XpnIA7J-e2E' },
  'knee-slice': { from: 'paso', to: 'lateral-arriba', next: { id: 'toreando', when: 'Si bloquea tu rodilla, sal y rodea' }, video: 'O3qz2eeQm8c' },
  toreando: { from: 'paso', to: 'lateral-arriba', next: { id: 'knee-slice', when: 'Si mete una rodilla entre los dos' }, video: 'jmLZz0FYCcM' },
  'over-under': { from: 'paso', to: 'lateral-arriba' },
  'stack-pass': { from: 'paso', to: 'lateral-arriba' },
  'leg-drag': { from: 'paso', to: 'lateral-arriba' },
  triangle: { from: 'guardia-abajo', to: null, next: { id: 'armbar-guard', when: 'Si levanta la postura y estira el brazo' }, video: 'OM9x-NPEPhE' },
  'armbar-guard': { from: 'guardia-abajo', to: null, next: { id: 'triangle', when: 'Si saca el codo y le queda un brazo adentro' }, video: 'iAwSyyVVOUY' },
  'scissor-sweep': { from: 'guardia-abajo', to: 'montada-arriba', next: { id: 'hip-bump', when: 'Si se echa hacia atrás para no caer' }, video: '63LRiI9Qn2o' },
  'hip-bump': { from: 'guardia-abajo', to: 'montada-arriba', next: { id: 'scissor-sweep', when: 'Si vuelve a inclinarse hacia ti' }, video: 'i1nF4q96kV0' },
  'dlr-sweep': { from: 'guardia-abajo', to: 'paso' },
  'z-guard': { from: 'guardia-abajo', to: 'guardia-abajo' },
  'butterfly-sweep': { from: 'guardia-abajo', to: 'montada-arriba' },
  omoplata: { from: 'guardia-abajo', to: null },
  upa: { from: 'montada-abajo', to: 'guardia-arriba', next: { id: 'elbow-escape', when: 'Si apoya la mano y frena el giro' }, video: '01Fe3N1vZMY' },
  'elbow-escape': { from: 'montada-abajo', to: 'guardia-abajo', next: { id: 'upa', when: 'Si carga todo su peso hacia adelante' }, video: 'RvVX2kSTd8g' },
  'shrimp-escape': { from: 'lateral-abajo', to: 'guardia-abajo', next: { id: 'technical-standup', when: 'Si queda espacio de sobra, ponte de pie' }, video: 'sL_NqnM-LQI' },
  'side-control': { from: 'lateral-arriba', to: 'lateral-arriba', next: { id: 'kimura-side', when: 'Si separa el brazo del cuerpo' }, video: 'VF8GrJdysv0' },
  'kimura-side': { from: 'lateral-arriba', to: null, next: { id: 'side-control', when: 'Si esconde el brazo, asegura de nuevo' }, video: 'bOFdBUif0nA' },
  americana: { from: 'montada-arriba', to: null, next: { id: 'back-take', when: 'Si gira de costado para escapar' }, video: '5M1wkbaOYUM' },
  'cross-collar': { from: 'montada-arriba', to: null },
  'back-take': { from: 'lateral-arriba', to: 'espalda-arriba', next: { id: 'rnc', when: 'Con los dos ganchos puestos' }, video: 'N_rQ0kuir6E' },
  rnc: { from: 'espalda-arriba', to: null, next: { id: 'back-take', when: 'Si pierdes un gancho, recupera el control' }, video: 'p4mUFJyV2zk' },
  'back-escape': { from: 'espalda-abajo', to: 'guardia-arriba', next: { id: 'guard-break', when: 'Al quedar dentro de su guardia' }, video: 'b0JnuRT_SvU' },
  'straight-ankle': { from: 'paso', to: null },
  kneebar: { from: 'paso', to: null },
  'toe-hold': { from: 'paso', to: null },
  'inside-heel-hook': { from: 'paso', to: null },
  'outside-heel-hook': { from: 'paso', to: null },
};

export const videoUrl = (id: string, name: string) =>
  LINKS[id]?.video
    ? `https://www.youtube.com/watch?v=${LINKS[id].video}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} jiu jitsu`)}`;

/** Dibujo pequeño para listas: el momento más reconocible, o la posición de partida si no hay secuencia. */
export function thumbnail(id: string): Frame | undefined {
  return SCENES[id]?.[2] ?? (LINKS[id] && positionById(LINKS[id].from).frame);
}
