import { ReactNode, Suspense, lazy, useEffect, useState } from 'react';
import { Apple, BookOpen, CalendarCheck, LucideIcon, Plus, Route } from 'lucide-react';
import { AppProvider, useAppContext } from './context';
import { Avatar } from './components/Avatar';
import { CaminoView } from './components/CaminoView';
import { ComidaView } from './components/ComidaView';
import { CuadernoView } from './components/CuadernoView';
import { HoyView } from './components/HoyView';
import { LandingView } from './components/LandingView';
import { LogView } from './components/LogView';
import { MapaView } from './components/MapaView';
import { PerfilView } from './components/PerfilView';
import { RepasoView } from './components/RepasoView';
import { transition } from './lib/motion';
import { nextBelt } from './lib/progress';
import { TrainingSession, ViewState } from './types';

const ProfessorDashboard = lazy(() => import('./components/ProfessorDashboard').then((m) => ({ default: m.ProfessorDashboard })));
const AcademiesView = lazy(() => import('./components/AcademiesView').then((m) => ({ default: m.AcademiesView })));

const VIEWS: ViewState[] = ['hoy', 'repaso', 'cuaderno', 'mapa', 'comida', 'camino', 'perfil', 'profesor', 'academias'];
const TABS: { view: ViewState; label: string; icon: LucideIcon }[] = [
  { view: 'hoy', label: 'Hoy', icon: CalendarCheck },
  { view: 'cuaderno', label: 'Cuaderno', icon: BookOpen },
  { view: 'comida', label: 'Comida', icon: Apple },
  { view: 'camino', label: 'Camino', icon: Route },
];

/** La vista vive en la URL (#camino) para que funcione el botón atrás del teléfono. */
function useView(): [ViewState, (v: ViewState) => void] {
  const read = () => {
    const v = window.location.hash.slice(1) as ViewState;
    return VIEWS.includes(v) ? v : 'hoy';
  };
  const [view, setView] = useState<ViewState>(read);
  useEffect(() => {
    let last = read();
    const onHash = () => {
      const next = read();
      const direction = Math.sign(VIEWS.indexOf(next) - VIEWS.indexOf(last)) as -1 | 0 | 1;
      last = next;
      transition(() => { setView(next); window.scrollTo(0, 0); }, direction);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return [view, (v) => { window.location.hash = v; }];
}

function Message({ children }: { children: ReactNode }) {
  return <div role="status" className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center"><Wordmark />{children}</div>;
}
function Wordmark() {
  return <span className="text-2xl font-[850] tracking-tight" style={{ fontStretch: '125%' }}>ROLO</span>;
}

function AppContent() {
  const { authUser, authLoading, profile, dataError, setDataError, logout, isDemo } = useAppContext();
  const [view, navigate] = useView();
  const [log, setLog] = useState<{ session?: TrainingSession } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);
  const next = profile ? nextBelt(profile.belt) : null;
  useEffect(() => { document.documentElement.dataset.next = next ?? 'Negro'; if (!profile) delete document.documentElement.dataset.next; }, [next, profile]);

  if (authLoading) return <Message>Cargando…</Message>;
  if (!authUser) return <LandingView />;
  if (!profile) {
    return (
      <Message>
        {dataError ? <><p role="alert" className="max-w-sm text-danger">{dataError}</p><button onClick={() => logout()} className="btn btn-quiet">Cerrar sesión</button></> : 'Preparando tu perfil…'}
      </Message>
    );
  }

  // Un alumno nunca puede abrir el panel, aunque escriba la dirección.
  const current: ViewState = view === 'profesor' && profile.role !== 'profesor' ? 'hoy' : view;
  const tab = current === 'repaso' ? 'hoy' : current === 'mapa' ? 'cuaderno' : current;
  const openLog = () => setLog({});

  const content = () => {
    switch (current) {
      case 'repaso': return <RepasoView onNavigate={navigate} />;
      case 'cuaderno': return <CuadernoView />;
      case 'mapa': return <MapaView />;
      case 'comida': return <ComidaView />;
      case 'camino': return <CaminoView onNavigate={navigate} onEdit={(session) => setLog({ session })} />;
      case 'perfil': return <PerfilView key={profile.uid} onNavigate={navigate} onSaved={setToast} />;
      case 'profesor': return <ProfessorDashboard />;
      case 'academias': return <AcademiesView />;
      default: return <HoyView onNavigate={navigate} onLog={openLog} />;
    }
  };

  return (
    <div className="flex min-h-dvh">
      <aside className="app-side sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line p-5 md:flex">
        <div className="px-3 pb-8 pt-3"><Wordmark /></div>
        <nav aria-label="Principal" className="flex flex-col gap-1">
          {TABS.map((t) => (
            <a key={t.view} href={`#${t.view}`} aria-current={tab === t.view ? 'page' : undefined}
              className="flex min-h-12 items-center gap-3 rounded-lg px-3 font-semibold text-soft hover:text-ink aria-[current]:bg-sheet aria-[current]:text-accent">
              <t.icon size={21} aria-hidden="true" />{t.label}
            </a>
          ))}
        </nav>
        <button onClick={openLog} className="btn btn-main mt-6"><Plus size={20} aria-hidden="true" />Registrar clase</button>
        <a href="#perfil" aria-current={current === 'perfil' ? 'page' : undefined} className="mt-auto flex items-center gap-3 rounded-lg p-2 font-semibold hover:bg-sheet aria-[current]:bg-sheet">
          <Avatar name={profile.name} src={profile.avatar} className="size-10" /><span className="truncate">{profile.name}</span>
        </a>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        <header className="flex items-center justify-between px-5 pt-[max(0.75rem,env(safe-area-inset-top))] md:hidden">
          <Wordmark />
          <a href="#perfil" aria-label="Perfil" className="grid size-11 place-items-center"><Avatar name={profile.name} src={profile.avatar} className="size-9 text-sm" /></a>
        </header>
        {isDemo && <p className="mx-5 mt-2 rounded-lg bg-well px-3 py-2 text-[0.9375rem] md:mx-10 md:mt-5">Demo con datos inventados. Toca lo que quieras, nada sale de este dispositivo.</p>}
        {dataError && (
          <div role="alert" className="mx-5 mt-3 flex items-center justify-between gap-3 rounded-lg border border-danger px-3 py-1 text-danger">
            {dataError}<button onClick={() => setDataError(null)} className="min-h-11 font-semibold underline">Cerrar</button>
          </div>
        )}
        <main className="flex-1"><Suspense fallback={<p role="status" className="p-10 text-center text-soft">Cargando…</p>}>{content()}</Suspense></main>
      </div>

      <nav aria-label="Principal" className="app-bar fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-center border-t border-line bg-sheet px-1 pb-[env(safe-area-inset-bottom)] md:hidden">
        {TABS.slice(0, 2).map((t) => <Tab key={t.view} {...t} active={tab === t.view} />)}
        <button onClick={openLog} aria-label="Registrar clase" className="press mx-auto grid size-14 place-items-center rounded-xl bg-accent text-on-accent"><Plus size={28} aria-hidden="true" /></button>
        {TABS.slice(2).map((t) => <Tab key={t.view} {...t} active={tab === t.view} />)}
      </nav>

      {log && <LogView session={log.session} onClose={() => setLog(null)} onSaved={(m) => { setLog(null); setToast(m); }} />}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-5 bottom-24 z-50 flex justify-center md:bottom-8">
        {toast && <p className="arrive rounded-lg bg-ink px-4 py-3 font-medium text-page">{toast}</p>}
      </div>
    </div>
  );
}

function Tab({ view, label, icon: Icon, active }: { view: ViewState; label: string; icon: LucideIcon; active: boolean }) {
  return (
    <a href={`#${view}`} aria-current={active ? 'page' : undefined} className={`flex h-18 flex-col items-center justify-center gap-1 text-sm font-semibold ${active ? 'text-accent' : 'text-soft'}`}>
      <Icon size={22} strokeWidth={active ? 2.5 : 2} aria-hidden="true" />{label}
    </a>
  );
}

export default function App() {
  return <AppProvider><AppContent /></AppProvider>;
}
