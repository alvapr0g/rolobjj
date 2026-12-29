import { describe, expect, it } from 'vitest';
import { cleanOrganized } from '../server/organize';
import { ACADEMIES, searchAcademies } from '../src/data/academies';
import { LINKS } from '../src/data/links';
import { POSITIONS, SCENES } from '../src/data/scenes';
import { TECHNIQUES } from '../src/data/techniques';
import { between, limbPath } from '../src/lib/figure';
import { habitsMet, proteinTarget } from '../src/lib/nutrition';
import { computeProgress, masteredIds, weeklyCounts } from '../src/lib/progress';
import { applyRecall, dueNotes, LADDER, newNote, notesFromSession, techniqueId } from '../src/lib/review';
import { TrainingSession } from '../src/types';

const session = (date: string): TrainingSession => ({ id: date, date, type: 'Clase', duration: 60, rpe: 6, techniques: [], notes: '', focus: '' });

describe('repaso', () => {
  it('reconoce técnicas del catálogo sin importar tildes ni mayúsculas', () => {
    expect(techniqueId('triangle choke', TECHNIQUES)).toBe('triangle');
    expect(techniqueId('Guardia Araña', TECHNIQUES)).toBe('mia-guardia-arana');
  });

  it('una clase crea fichas para mañana y conserva los tips y el avance que ya había', () => {
    const prev = { ...newNote('Americana', TECHNIQUES, '2027-01-01'), level: 2 as const, step: 3, due: '2027-02-01', tips: [{ date: '2027-01-01', text: 'viejo' }] };
    const [a, b] = notesFromSession({ date: '2027-01-30', techniques: ['Americana', 'Spider'] }, { Americana: ' nuevo ' }, new Map([[prev.id, prev]]), TECHNIQUES);
    expect(a).toMatchObject({ level: 2, step: 3, due: '2027-02-01', lastSeen: '2027-01-30' });
    expect(a.tips.map((t) => t.text)).toEqual(['nuevo', 'viejo']);
    expect(b).toMatchObject({ custom: true, step: 0, due: '2027-01-31', tips: [] });
  });

  it('espacia los repasos si la recuerda y vuelve al inicio si no', () => {
    let n = newNote('Americana', TECHNIQUES, '2027-01-01');
    n = applyRecall(n, 'la-tengo', '2027-01-02');
    expect(n).toMatchObject({ step: 1, due: '2027-01-05' });
    expect(applyRecall(n, 'a-medias', '2027-01-05')).toMatchObject({ step: 1, due: '2027-01-08' });
    expect(applyRecall(n, 'nada', '2027-01-05')).toMatchObject({ step: 0, due: '2027-01-06' });
    for (let i = 0; i < 20; i++) n = applyRecall(n, 'la-tengo', '2027-01-05');
    expect(n.step).toBe(LADDER.length - 1);
  });

  it('ordena los pendientes del más atrasado al más nuevo', () => {
    const at = (id: string, due: string) => ({ ...newNote(id, [], '2027-01-01'), due });
    expect(dueNotes([at('b', '2027-01-05'), at('a', '2027-01-03'), at('c', '2027-01-06')], '2027-01-05').map((n) => n.name)).toEqual(['a', 'b']);
  });
});

describe('progreso', () => {
  it('suma clases previas y cuenta lo que me sale o validó el profesor', () => {
    const mastered = masteredIds(new Set(['upa']), [{ id: 'triangle', level: 2 }, { id: 'rnc', level: 1 }]);
    const p = computeProgress({ belt: 'Blanco', beltSince: '2026-01-01', priorSessions: 40 }, [session('2026-02-01'), session('2025-01-01')], mastered, TECHNIQUES);
    expect(p).toMatchObject({ sessionsCompleted: 41, sessionsRequired: 120, techMastered: 2, next: 'Azul' });
  });
  it('funciona con perfiles antiguos sin clases previas', () => {
    expect(computeProgress({ belt: 'Blanco', beltSince: '2026-01-01' }, [], new Set(), TECHNIQUES).sessionsCompleted).toBe(0);
  });
  it('agrupa por semana de lunes a domingo', () => {
    const w = weeklyCounts(['2026-12-27', '2026-12-28', '2026-12-30'].map(session), 2, new Date(2026, 11, 30));
    expect(w).toEqual([{ start: '2026-12-21', count: 1 }, { start: '2026-12-28', count: 2 }]);
  });
});

describe('comida', () => {
  it('calcula proteína y hábitos', () => {
    expect(proteinTarget(80)).toEqual({ day: 130, meal: 33 });
    expect(proteinTarget(0)).toBeNull();
    expect(habitsMet({ date: '2027-01-01', protein: 4, veg: 3, water: 9, sleep: 0 })).toBe(2);
  });
});

describe('respuesta de la IA', () => {
  it('descarta basura, duplicados y textos largos', () => {
    const r = cleanOrganized({ techniques: [{ name: 'Upa', tip: 5 }, { name: 'Upa', tip: '' }, null, { tip: 'x' }, { name: 'a'.repeat(99), tip: 'b'.repeat(999) }], focus: ['x'] });
    expect(r.techniques).toHaveLength(2);
    expect(r.techniques[0]).toEqual({ name: 'Upa', tip: '' });
    expect(r.techniques[1].name).toHaveLength(60);
    expect(r.techniques[1].tip).toHaveLength(300);
    expect(r.focus).toBe('');
    expect(cleanOrganized(null)).toEqual({ techniques: [], focus: '' });
  });
});

describe('técnicas animadas', () => {
  it('toda técnica tiene su lugar en el mapa y sus enlaces existen', () => {
    const ids = new Set(TECHNIQUES.map((t) => t.id));
    expect(Object.keys(LINKS).sort()).toEqual([...ids].sort());
    for (const l of Object.values(LINKS)) if (l.next) expect(ids.has(l.next.id)).toBe(true);
  });
  it('cada fundamento del blanco tiene un cuadro de inicio y uno por clave', () => {
    for (const t of TECHNIQUES.filter((x) => x.level === 'Blanco')) expect([t.id, SCENES[t.id]?.length]).toEqual([t.id, t.keys!.length + 1]);
  });
  it('se puede avanzar desde cualquier posición', () => {
    for (const p of POSITIONS) expect(Object.values(LINKS).some((l) => l.from === p.id)).toBe(true);
  });
  it('los dibujos nunca se salen del lienzo ni atraviesan el suelo, tampoco a mitad de camino', () => {
    for (const [id, frames] of Object.entries(SCENES)) for (let i = 0; i < frames.length - 1; i++) for (let t = 0; t <= 1; t += 0.1) for (const who of ['a', 'b'] as const) {
      const r = between(frames[i][who], frames[i + 1][who], t);
      const nums = [r.head, r.hip, ...(['nh', 'fh', 'nf', 'ff'] as const).flatMap((k) => limbPath(r[k]).slice(1).split('L').map((x) => x.split(' ').map(Number)))];
      for (const [x, y] of nums) {
        expect(Number.isFinite(x) && x > 14 && x < 316, `${id} ${i} ${who} x=${x}`).toBe(true);
        expect(y > 18 && y <= 173, `${id} ${i} ${who} y=${y}`).toBe(true);
      }
    }
  });
});

describe('academias', () => {
  it('todas tienen dirección, fuente, nombre único y caen dentro de Chile', () => {
    expect(new Set(ACADEMIES.map((a) => a.name)).size).toBe(ACADEMIES.length);
    for (const a of ACADEMIES) {
      const [lon, lat] = a.coordinates;
      expect(lon > -76 && lon < -66 && lat > -56 && lat < -17, a.name).toBe(true);
      expect(a.address && a.source.startsWith('https://'), a.name).toBeTruthy();
    }
  });

  it('busca por ciudad, región o nombre sin tildes', () => {
    expect(searchAcademies('chiloe').map((a) => a.name)).toContain('Centro de entrenamiento Valhalla Chiloé');
    expect(searchAcademies('valhalla castro')).toHaveLength(1);
    expect(searchAcademies('  ')).toHaveLength(ACADEMIES.length);
    expect(searchAcademies('zzz')).toEqual([]);
  });
});
