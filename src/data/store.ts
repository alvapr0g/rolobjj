import {
  NutritionDay, Settings, Student, TechNote, TrainingSession, UserProfile,
} from '../types';

/**
 * Contrato entre la interfaz y los datos. La app usa Firebase (firebaseStore.ts);
 * la demo usa datos de ejemplo guardados en el navegador (demoStore.ts).
 */
export type AuthUser = { uid: string; email: string | null; displayName: string | null };
export type Unsubscribe = () => void;
export type OnError = (message: string) => void;
export type NewSession = Omit<TrainingSession, 'id'>;
export type ProfileUpdate = Partial<Pick<UserProfile, 'name' | 'belt' | 'degree' | 'avatar' | 'beltSince' | 'priorSessions'>>;

export interface Store {
  isDemo: boolean;

  onAuth(cb: (user: AuthUser | null) => void): Unsubscribe;
  signInEmail(email: string, password: string): Promise<void>;
  signUpEmail(name: string, email: string, password: string): Promise<void>;
  signInGoogle(): Promise<void>;
  resetPassword(email: string): Promise<void>;
  logout(): Promise<void>;
  getIdToken(): Promise<string | null>;

  watchProfile(user: AuthUser, cb: (p: UserProfile) => void, onError: OnError): Unsubscribe;
  watchSessions(uid: string, cb: (s: TrainingSession[]) => void, onError: OnError): Unsubscribe;
  watchValidated(uid: string, cb: (ids: Set<string>) => void, onError: OnError): Unsubscribe;
  watchNotes(uid: string, cb: (n: TechNote[]) => void, onError: OnError): Unsubscribe;
  watchNutrition(uid: string, cb: (d: NutritionDay[]) => void, onError: OnError): Unsubscribe;
  watchSettings(uid: string, cb: (s: Settings) => void, onError: OnError): Unsubscribe;
  watchStudents(cb: (s: Student[]) => void, onError: OnError): Unsubscribe;

  updateProfile(uid: string, update: ProfileUpdate): Promise<void>;
  /** Guarda la clase y sus fichas de técnica en una sola operación. */
  addSession(uid: string, session: NewSession, notes: TechNote[]): Promise<void>;
  updateSession(uid: string, id: string, session: NewSession, notes: TechNote[]): Promise<void>;
  deleteSession(uid: string, id: string): Promise<void>;
  saveNote(uid: string, note: TechNote): Promise<void>;
  deleteNote(uid: string, id: string): Promise<void>;
  saveNutrition(uid: string, day: NutritionDay): Promise<void>;
  saveSettings(uid: string, settings: Settings): Promise<void>;
  validateTechnique(professorUid: string, studentIds: string[], techniqueId: string, sessionType: string): Promise<void>;
}

export const DEFAULT_SETTINGS: Settings = { trainDays: [0, 2, 4], weightKg: 0 };
