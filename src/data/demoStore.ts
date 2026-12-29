import { TECHNIQUES } from './techniques';
import { addDays, startOfWeek, toISODate } from '../lib/dates';
import { newNote } from '../lib/review';
import { NutritionDay, Settings, TechNote, TrainingSession, UserProfile } from '../types';
import { AuthUser, Store } from './store';

/** Datos de ejemplo para probar la app sin cuenta. Se guardan solo en este navegador. */
type Data = { profile: UserProfile; sessions: TrainingSession[]; notes: TechNote[]; nutrition: NutritionDay[]; settings: Settings };

const KEY = 'rolo-demo-v1';
const USER: AuthUser = { uid: 'demo', email: null, displayName: 'Alvi' };
const ago = (n: number) => toISODate(addDays(new Date(), -n));

function seed(): Data {
  const monday = startOfWeek();
  const today = toISODate();
  const plan: [string[], string, string][] = [
    [['Escape de cadera (shrimp)', 'Escape codo-rodilla de montada'], 'Me aplastan cuando dejo los codos abiertos.', 'Codos adentro antes de moverme'],
    [['Scissor Sweep', 'Hip Bump Sweep'], 'Si no baja la postura con la tijera, le cambio al hip bump.', 'Tirar primero, cortar después'],
    [['Knee Slice Pass', 'Mantener control lateral'], 'Pasé dos veces, pero perdí la esgrima en la segunda.', 'Ganar la esgrima antes de cortar'],
    [['Triangle Choke', 'Armbar desde guardia cerrada'], 'Me falta ángulo en el triángulo.', 'Mirar hacia su oreja'],
  ];
  const sessions: TrainingSession[] = [];
  for (let w = 0; w < 15; w++) {
    [0, 2, 4].forEach((day, i) => {
      const date = toISODate(addDays(monday, day - w * 7));
      if (date >= today || (w * 3 + i) % 7 === 5) return;
      const [techniques, notes, focus] = plan[(w * 3 + 2 - i) % plan.length];
      sessions.push({ id: `s${w}-${i}`, type: i === 2 ? 'Rolling' : 'Clase', date, duration: i === 2 ? 60 : 90, rpe: 5 + ((w + i) % 4), techniques, notes, focus });
    });
  }
  sessions.sort((a, b) => b.date.localeCompare(a.date));

  const note = (name: string, level: 0 | 1 | 2, step: number, dueIn: number, tip: string, seen: number): TechNote => ({
    ...newNote(name, TECHNIQUES, ago(seen)), level, step, due: ago(-dueIn), tips: tip ? [{ date: ago(seen), text: tip }] : [],
  });
  return {
    profile: { uid: 'demo', name: 'Alvi', belt: 'Blanco', degree: 3, avatar: '', role: 'alumno', beltSince: ago(560), priorSessions: 42, beltConfirmed: true },
    sessions,
    notes: [
      note('Scissor Sweep', 1, 1, 0, 'Tirar de la manga hacia mi cadera antes de cortar con las piernas.', 4),
      note('Triangle Choke', 1, 0, -1, 'Agarrarme la espinilla, no el pie, mientras acomodo el ángulo.', 6),
      note('Knee Slice Pass', 0, 0, 0, 'Sin la esgrima me toma la espalda. Primero el brazo.', 2),
      note('Escape de cadera (shrimp)', 2, 3, 9, 'El marco va en el cuello, no en el pecho.', 8),
      note('Upa (escape de montada)', 2, 3, 12, 'Puentear sobre el hombro, no hacia arriba.', 20),
      note('Mantener control lateral', 2, 2, 4, 'Rodilla pegada a su cadera.', 10),
      note('Americana', 2, 3, 15, '', 30),
      note('Hip Bump Sweep', 1, 1, 2, 'Funciona cuando él postura hacia atrás.', 4),
      note('Armbar desde guardia cerrada', 1, 1, 3, 'Pie en la cadera para girar.', 6),
    ],
    nutrition: Array.from({ length: 12 }, (_, i) => ({
      date: ago(i), protein: i === 0 ? 2 : 2 + ((i * 3) % 4), veg: i === 0 ? 1 : 2 + (i % 3), water: i === 0 ? 3 : 5 + ((i * 2) % 5), sleep: i === 0 ? 7 : 6 + (i % 3),
    })),
    settings: { trainDays: [0, 2, 4], weightKg: 80 },
  };
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* sin almacenamiento: la demo vive en memoria */ }
  return seed();
}

let data = load();
const listeners = new Set<() => void>();
function change(update: Partial<Data>) {
  data = { ...data, ...update };
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* ver load() */ }
  listeners.forEach((l) => l());
}
function sub(run: () => void) {
  listeners.add(run);
  run();
  return () => void listeners.delete(run);
}
const put = (notes: TechNote[]) => [...data.notes.filter((n) => !notes.some((x) => x.id === n.id)), ...notes];
const byDate = (s: TrainingSession[]) => [...s].sort((a, b) => b.date.localeCompare(a.date));
let onUser: (u: AuthUser | null) => void = () => undefined;
const remember = () => { try { return localStorage.getItem('rolo-demo-dentro'); } catch { return null; } };
function enter(inside: boolean) {
  try { localStorage.setItem('rolo-demo-dentro', inside ? '1' : '0'); } catch { /* ver load() */ }
  onUser(inside ? USER : null);
}
const noop = async () => undefined;

export const store: Store = {
  isDemo: true,
  onAuth: (cb) => { onUser = cb; cb(remember() === '1' ? USER : null); return () => undefined; },
  signInEmail: async () => enter(true), signUpEmail: async () => enter(true), signInGoogle: async () => enter(true), resetPassword: noop,
  /** En la demo, salir = volver a la portada con los datos de ejemplo. */
  logout: async () => { change(seed()); enter(false); },
  getIdToken: async () => null,
  watchProfile: (_u, cb) => sub(() => cb(data.profile)),
  watchSessions: (_u, cb) => sub(() => cb(data.sessions)),
  watchValidated: (_u, cb) => { cb(new Set()); return () => undefined; },
  watchNotes: (_u, cb) => sub(() => cb(data.notes)),
  watchNutrition: (_u, cb) => sub(() => cb(data.nutrition)),
  watchSettings: (_u, cb) => sub(() => cb(data.settings)),
  watchStudents: (cb) => { cb([]); return () => undefined; },
  updateProfile: async (_u, p) => change({ profile: { ...data.profile, ...p } }),
  addSession: async (_u, s, notes) => change({ sessions: byDate([{ ...s, id: `n${Date.now()}` }, ...data.sessions]), notes: put(notes) }),
  updateSession: async (_u, id, s, notes) => change({ sessions: byDate(data.sessions.map((x) => (x.id === id ? { ...s, id } : x))), notes: put(notes) }),
  deleteSession: async (_u, id) => change({ sessions: data.sessions.filter((s) => s.id !== id) }),
  saveNote: async (_u, n) => change({ notes: put([n]) }),
  deleteNote: async (_u, id) => change({ notes: data.notes.filter((n) => n.id !== id) }),
  saveNutrition: async (_u, d) => change({ nutrition: [d, ...data.nutrition.filter((x) => x.date !== d.date)] }),
  saveSettings: async (_u, settings) => change({ settings }),
  validateTechnique: noop,
};
