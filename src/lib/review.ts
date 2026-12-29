import { Position, TechLevel, TechNote, Technique, TrainingSession } from '../types';
import { addDays, parseISODate, toISODate } from './dates';

/** Días hasta el siguiente repaso en cada peldaño. */
export const LADDER = [1, 3, 7, 16, 35, 90];
/** Repasos por tanda: pocos, para que siempre se puedan terminar. */
export const BATCH = 3;
export const MAX_TIPS = 40;

export type Recall = 'nada' | 'a-medias' | 'la-tengo';

const plus = (iso: string, days: number) => toISODate(addDays(parseISODate(iso), days));

export const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export function techniqueId(name: string, catalog: Technique[]): string {
  const n = normalize(name);
  const known = catalog.find((t) => normalize(t.name) === n);
  if (known) return known.id;
  return 'mia-' + (n.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'tecnica');
}

export function newNote(name: string, catalog: Technique[], date: string, position: Position = 'Control'): TechNote {
  const id = techniqueId(name, catalog);
  const known = catalog.find((t) => t.id === id);
  return {
    id,
    name: known?.name ?? name.trim().slice(0, 60),
    position: known?.position ?? position,
    custom: !known,
    tips: [],
    level: 0,
    step: 0,
    due: plus(date, LADDER[0]),
    lastSeen: date,
  };
}

/** Fichas que hay que guardar al registrar una clase: crea las nuevas y añade los tips. */
export function notesFromSession(
  session: Pick<TrainingSession, 'date' | 'techniques'>,
  tips: Record<string, string>,
  existing: Map<string, TechNote>,
  catalog: Technique[],
): TechNote[] {
  return session.techniques.map((name) => {
    const prev = existing.get(techniqueId(name, catalog));
    const base = prev ?? newNote(name, catalog, session.date);
    const text = (tips[name] ?? '').trim().slice(0, 300);
    return {
      ...base,
      lastSeen: base.lastSeen > session.date ? base.lastSeen : session.date,
      tips: text ? [{ date: session.date, text }, ...base.tips].slice(0, MAX_TIPS) : base.tips,
    };
  });
}

export function applyRecall(note: TechNote, recall: Recall, today: string): TechNote {
  if (recall === 'nada') return { ...note, step: 0, due: plus(today, LADDER[0]) };
  const step = recall === 'la-tengo' ? Math.min(note.step + 1, LADDER.length - 1) : note.step;
  return { ...note, step, due: plus(today, LADDER[step]) };
}

/** Repasos pendientes, primero los más atrasados. */
export function dueNotes(notes: TechNote[], today: string): TechNote[] {
  return notes.filter((n) => n.due <= today).sort((a, b) => a.due.localeCompare(b.due) || a.step - b.step);
}

export const LEVEL_LABEL: Record<TechLevel, string> = {
  0: 'La vi en clase',
  1: 'La practico',
  2: 'Me sale en rolling',
};
