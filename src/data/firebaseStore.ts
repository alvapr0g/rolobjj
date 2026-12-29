import {
  createUserWithEmailAndPassword, onAuthStateChanged, sendEmailVerification, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, signOut,
} from 'firebase/auth';
import {
  Query, QuerySnapshot, collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc,
  updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { toISODate } from '../lib/dates';
import { Belt, NutritionDay, TechNote, TrainingSession } from '../types';
import { DEFAULT_SETTINGS, OnError, Store } from './store';

const user = (uid: string, ...path: string[]) => doc(db, 'users', uid, ...path);
const col = (uid: string, name: string) => collection(db, 'users', uid, name);

let pendingName: string | null = null;

function watch<T>(q: Query, map: (s: QuerySnapshot) => T, cb: (v: T) => void, onError: OnError, message: string) {
  return onSnapshot(q, (s) => cb(map(s)), () => onError(message));
}

/**
 * Sin señal, Firestore guarda el cambio en el teléfono pero la promesa no se resuelve hasta
 * que el servidor confirma. No hacemos esperar a la persona: si no hay conexión, seguimos.
 */
function settle(write: Promise<void>): Promise<void> {
  const offline = new Promise<void>((resolve) => {
    const check = () => (navigator.onLine ? setTimeout(resolve, 4000) : resolve());
    setTimeout(check, 300);
  });
  return Promise.race([write, offline]);
}

export const store: Store = {
  isDemo: false,

  onAuth: (cb) => onAuthStateChanged(auth, cb),
  async signInEmail(email, password) {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  },
  async signUpEmail(name, email, password) {
    pendingName = name.trim();
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    sendEmailVerification(cred.user).catch(() => undefined);
  },
  async signInGoogle() {
    await signInWithPopup(auth, googleProvider);
  },
  resetPassword: (email) => sendPasswordResetEmail(auth, email.trim()),
  logout: () => signOut(auth),
  getIdToken: async () => auth.currentUser?.getIdToken() ?? null,

  // El perfil se crea en el primer acceso, siempre como alumno.
  watchProfile: (u, cb, onError) =>
    onSnapshot(
      user(u.uid),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          cb({
            uid: u.uid,
            name: d.name ?? 'Atleta',
            belt: d.belt ?? 'Blanco',
            degree: d.degree ?? 0,
            avatar: d.avatar ?? '',
            role: d.role === 'profesor' ? 'profesor' : 'alumno',
            beltSince: d.beltSince ?? toISODate(),
            priorSessions: d.priorSessions ?? 0,
            beltConfirmed: d.priorSessions !== undefined,
            email: u.email ?? undefined,
          });
        } else if (!snap.metadata.fromCache) {
          const name = pendingName || u.displayName || u.email?.split('@')[0] || 'Atleta';
          setDoc(user(u.uid), {
            name: name.slice(0, 60), belt: 'Blanco', degree: 0, avatar: '', role: 'alumno',
            beltSince: toISODate(), createdAt: serverTimestamp(),
          }).catch(() => onError('No se pudo crear tu perfil. Revisa las reglas de Firestore.'));
        }
      },
      () => onError('No se pudo cargar tu perfil. Revisa tu conexión.'),
    ),

  watchSessions: (uid, cb, onError) =>
    watch(
      query(col(uid, 'sessions'), orderBy('date', 'desc'), limit(1000)),
      (s) =>
        s.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id, type: x.type, date: x.date, duration: x.duration, rpe: x.rpe,
            techniques: x.techniques ?? [], notes: x.notes ?? '', focus: x.focus ?? '',
          } as TrainingSession;
        }),
      cb, onError, 'No se pudieron cargar tus clases.',
    ),

  watchValidated: (uid, cb, onError) =>
    watch(
      query(collection(db, 'validations'), where('studentId', '==', uid)),
      (s) => new Set(s.docs.map((d) => d.data().techniqueId as string)),
      cb, onError, 'No se pudieron cargar tus validaciones.',
    ),

  watchNotes: (uid, cb, onError) =>
    watch(query(col(uid, 'techniques')), (s) => s.docs.map((d) => ({ ...d.data(), id: d.id }) as TechNote),
      cb, onError, 'No se pudo cargar tu cuaderno de técnicas.'),

  watchNutrition: (uid, cb, onError) =>
    watch(query(col(uid, 'nutrition'), orderBy('date', 'desc'), limit(60)), (s) => s.docs.map((d) => d.data() as NutritionDay),
      cb, onError, 'No se pudo cargar tu registro de comida.'),

  watchSettings: (uid, cb, onError) =>
    onSnapshot(user(uid, 'private', 'settings'), (s) => cb({ ...DEFAULT_SETTINGS, ...s.data() }),
      () => onError('No se pudieron cargar tus ajustes.')),

  watchStudents: (cb, onError) =>
    watch(
      query(collection(db, 'users'), where('role', '==', 'alumno')),
      (s) =>
        s.docs
          .map((d) => ({
            uid: d.id,
            name: (d.data().name as string) ?? 'Alumno',
            belt: (d.data().belt as Belt) ?? 'Blanco',
            avatar: (d.data().avatar as string) ?? '',
          }))
          .sort((a, b) => a.name.localeCompare(b.name, 'es')),
      cb, onError, 'No se pudo cargar la lista de alumnos.',
    ),

  updateProfile: (uid, update) => settle(updateDoc(user(uid), update)),

  addSession(uid, session, notes) {
    const batch = writeBatch(db);
    batch.set(doc(col(uid, 'sessions')), { ...session, createdAt: serverTimestamp() });
    notes.forEach((n) => batch.set(user(uid, 'techniques', n.id), n));
    return settle(batch.commit());
  },
  updateSession(uid, id, session, notes) {
    const batch = writeBatch(db);
    batch.update(user(uid, 'sessions', id), session);
    notes.forEach((n) => batch.set(user(uid, 'techniques', n.id), n));
    return settle(batch.commit());
  },
  deleteSession: (uid, id) => settle(deleteDoc(user(uid, 'sessions', id))),
  saveNote: (uid, note) => settle(setDoc(user(uid, 'techniques', note.id), note)),
  deleteNote: (uid, id) => settle(deleteDoc(user(uid, 'techniques', id))),
  saveNutrition: (uid, day) => settle(setDoc(user(uid, 'nutrition', day.date), day)),
  saveSettings: (uid, settings) => settle(setDoc(user(uid, 'private', 'settings'), settings)),

  async validateTechnique(professorUid, studentIds, techniqueId, sessionType) {
    const batch = writeBatch(db);
    studentIds.forEach((studentId) =>
      batch.set(doc(db, 'validations', `${studentId}_${techniqueId}`), {
        studentId, techniqueId, status: 'Validada por instructor', validatedBy: professorUid, updatedAt: serverTimestamp(),
      }),
    );
    batch.set(doc(collection(db, 'classes')), {
      professorId: professorUid, techniqueId, sessionType, attendees: studentIds, date: toISODate(), createdAt: serverTimestamp(),
    });
    await batch.commit();
  },
};
