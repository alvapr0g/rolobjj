import { createContext, ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { store } from '@store';
import { AuthUser, DEFAULT_SETTINGS, NewSession, ProfileUpdate } from './data/store';
import { TECHNIQUES } from './data/techniques';
import { toISODate } from './lib/dates';
import { emptyDay } from './lib/nutrition';
import { masteredIds } from './lib/progress';
import { notesFromSession } from './lib/review';
import { NutritionDay, Settings, Student, TechNote, TrainingSession, UserProfile } from './types';

const EMPTY = {
  profile: null as UserProfile | null,
  sessions: [] as TrainingSession[],
  sessionsLoaded: false,
  validatedIds: new Set<string>(),
  notes: [] as TechNote[],
  nutrition: [] as NutritionDay[],
  settings: DEFAULT_SETTINGS as Settings,
};

/** Fecha local de hoy; se actualiza al volver a la app, porque en el teléfono queda abierta varios días. */
function useToday() {
  const [today, setToday] = useState(toISODate);
  useEffect(() => {
    const refresh = () => setToday(toISODate());
    document.addEventListener('visibilitychange', refresh);
    const timer = setInterval(refresh, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      clearInterval(timer);
    };
  }, []);
  return today;
}

function useAppState() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [data, setData] = useState(EMPTY);
  const [students, setStudents] = useState<Student[]>([]);
  const [dataError, setDataError] = useState<string | null>(null);
  const today = useToday();
  const latest = useRef(data);
  latest.current = data;

  useEffect(
    () =>
      store.onAuth((user) => {
        setAuthUser(user);
        setAuthLoading(false);
      }),
    [],
  );

  useEffect(() => {
    if (!authUser) return;
    const { uid } = authUser;
    const set = (update: Partial<typeof EMPTY>) => setData((d) => ({ ...d, ...update }));
    const stops = [
      store.watchProfile(authUser, (profile) => set({ profile }), setDataError),
      store.watchSessions(uid, (sessions) => set({ sessions, sessionsLoaded: true }), setDataError),
      store.watchValidated(uid, (validatedIds) => set({ validatedIds }), setDataError),
      store.watchNotes(uid, (notes) => set({ notes }), setDataError),
      store.watchNutrition(uid, (nutrition) => set({ nutrition }), setDataError),
      store.watchSettings(uid, (settings) => set({ settings }), setDataError),
    ];
    return () => {
      stops.forEach((stop) => stop());
      setData(EMPTY);
      setDataError(null);
    };
  }, [authUser]);

  const role = data.profile?.role;
  useEffect(() => (role === 'profesor' ? store.watchStudents(setStudents, setDataError) : undefined), [role]);

  const actions = useMemo(() => {
    const uid = authUser?.uid ?? '';
    const notesFor = (session: NewSession, tips: Record<string, string>) =>
      notesFromSession(session, tips, new Map(latest.current.notes.map((n) => [n.id, n])), TECHNIQUES);
    return {
      updateProfile: (update: ProfileUpdate) => store.updateProfile(uid, update),
      addSession: (s: NewSession, tips: Record<string, string>) => store.addSession(uid, s, notesFor(s, tips)),
      updateSession: (id: string, s: NewSession, tips: Record<string, string>) => store.updateSession(uid, id, s, notesFor(s, tips)),
      deleteSession: (id: string) => store.deleteSession(uid, id),
      saveNote: (note: TechNote) => store.saveNote(uid, note),
      deleteNote: (id: string) => store.deleteNote(uid, id),
      saveNutrition: (day: NutritionDay) => store.saveNutrition(uid, day),
      saveSettings: (settings: Settings) => store.saveSettings(uid, settings),
      validateTechniqueForStudents: (ids: string[], techniqueId: string, type: string) => store.validateTechnique(uid, ids, techniqueId, type),
    };
  }, [authUser]);

  return useMemo(
    () => ({
      authUser, authLoading, dataError, students, today, ...data, ...actions,
      setDataError,
      techniques: TECHNIQUES,
      isDemo: store.isDemo,
      mastered: masteredIds(data.validatedIds, data.notes),
      nutritionToday: data.nutrition.find((d) => d.date === today) ?? emptyDay(today),
      signInEmail: store.signInEmail,
      signUpEmail: store.signUpEmail,
      signInGoogle: store.signInGoogle,
      resetPassword: store.resetPassword,
      logout: store.logout,
      getIdToken: store.getIdToken,
    }),
    [authUser, authLoading, dataError, students, today, data, actions],
  );
}

const AppContext = createContext<ReturnType<typeof useAppState> | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  return <AppContext.Provider value={useAppState()}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
}
