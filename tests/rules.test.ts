import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { TECHNIQUES } from '../src/data/techniques';
import { newNote } from '../src/lib/review';

// Necesita el emulador: npm run test:rules
let env: RulesTestEnvironment;
const profile = { name: 'Ana', belt: 'Blanco', degree: 3, avatar: '', role: 'alumno', beltSince: '2025-06-01' };
const session = { type: 'Clase', date: '2027-01-10', duration: 90, rpe: 6, techniques: ['Americana'], notes: '', focus: 'codos' };
const day = { date: '2027-01-10', protein: 3, veg: 2, water: 6, sleep: 7 };
const db = (uid?: string) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();

beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-rolo', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 } });
});
afterAll(() => env?.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (c) => {
    const f = c.firestore();
    await setDoc(doc(f, 'users/ana'), profile);
    await setDoc(doc(f, 'users/profe'), { ...profile, role: 'profesor' });
    await setDoc(doc(f, 'users/ana/nutrition/2027-01-10'), day);
    await setDoc(doc(f, 'users/ana/private/settings'), { trainDays: [0], weightKg: 80 });
    await setDoc(doc(f, 'users/ana/techniques/americana'), newNote('Americana', TECHNIQUES, '2027-01-10'));
    await setDoc(doc(f, 'users/ana/sessions/s1'), session);
  });
});

describe('dueña de los datos', () => {
  it('guarda clase y fichas juntas', async () => {
    const f = db('ana');
    const b = writeBatch(f);
    b.set(doc(f, 'users/ana/sessions/s2'), session);
    const n = newNote('Spider', TECHNIQUES, '2027-01-10');
    b.set(doc(f, `users/ana/techniques/${n.id}`), { ...n, tips: [{ date: '2027-01-10', text: 'x' }] });
    await assertSucceeds(b.commit());
  });
  it('guarda comida, ajustes y clases previas', async () => {
    const f = db('ana');
    await assertSucceeds(setDoc(doc(f, 'users/ana/nutrition/2027-01-11'), { ...day, date: '2027-01-11' }));
    await assertSucceeds(setDoc(doc(f, 'users/ana/private/settings'), { trainDays: [0, 2], weightKg: 79.5 }));
    await assertSucceeds(updateDoc(doc(f, 'users/ana'), { priorSessions: 40 }));
  });
  it('no puede guardar valores inválidos ni hacerse profesora', async () => {
    const f = db('ana');
    await assertFails(setDoc(doc(f, 'users/ana/nutrition/2027-01-11'), { ...day, date: '2027-01-11', protein: 99 }));
    await assertFails(setDoc(doc(f, 'users/ana/nutrition/2027-01-12'), day));
    await assertFails(setDoc(doc(f, 'users/ana/techniques/x'), { ...newNote('x', [], '2027-01-10'), id: 'x', extra: 1 }));
    await assertFails(updateDoc(doc(f, 'users/ana'), { priorSessions: -1 }));
    await assertFails(updateDoc(doc(f, 'users/ana'), { role: 'profesor' }));
    await assertFails(getDoc(doc(f, 'rateLimits/ana_organize')));
  });
});

const PRIVATE = ['nutrition/2027-01-10', 'private/settings', 'techniques/americana'];
describe('otras personas', () => {
  it('nadie más lee el cuaderno, la comida ni el peso, tampoco un profesor', async () => {
    for (const who of ['profe', 'otro', undefined]) for (const p of PRIVATE) await assertFails(getDoc(doc(db(who), `users/ana/${p}`)));
  });
  it('el profesor sí ve las clases; otro alumno no', async () => {
    await assertSucceeds(getDoc(doc(db('profe'), 'users/ana/sessions/s1')));
    await assertFails(getDoc(doc(db('otro'), 'users/ana/sessions/s1')));
    await assertFails(setDoc(doc(db('profe'), 'users/ana/sessions/s1'), session));
  });
});
