import { FormEvent, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAppContext } from '../context';
import { authErrorMessage } from '../lib/authErrors';
import { BeltStrip } from './BeltStrip';
import { Panel } from './ui';

type Mode = 'login' | 'signup' | 'reset';

const inputClass = 'field';
const labelClass = 'mb-1.5 block font-semibold';

export function LoginView() {
  const { signInEmail, signUpEmail, signInGoogle, resetPassword } = useAppContext();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
    setInfo(null);
  };

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await fn();
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'signup') {
      if (name.trim().length < 2) return setError('Escribe tu nombre (mínimo 2 caracteres).');
      if (password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.');
    }
    run(async () => {
      if (mode === 'login') await signInEmail(email, password);
      else if (mode === 'signup') await signUpEmail(name, email, password);
      else {
        await resetPassword(email);
        setInfo('Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.');
      }
    });
  };

  const title = mode === 'login' ? 'Entra a tu cuenta' : mode === 'signup' ? 'Crea tu cuenta' : 'Recupera tu contraseña';
  const submitLabel = mode === 'login' ? 'Entrar' : mode === 'signup' ? 'Crear cuenta' : 'Enviar enlace';

  const sample = { next: 'Azul', sessionsCompleted: 74, sessionsRequired: 120, techMastered: 0, techTotal: 0, percent: 0, monthsInBelt: 0 } as const;

  return (
    <main className="flex min-h-dvh flex-col pb-10">
      <div className="mx-auto w-full max-w-5xl px-5 pt-10 md:px-10 md:pt-16">
        <p className="text-5xl font-[850] tracking-tight md:text-8xl" style={{ fontStretch: '125%' }}>ROLO</p>
      </div>
      <div className="mt-6"><BeltStrip belt="Blanco" degree={3} progress={sample} /></div>

      <div className="mx-auto grid w-full max-w-5xl gap-8 px-5 pt-7 md:grid-cols-[1.2fr_1fr] md:gap-16 md:px-10 md:pt-12">
        <section aria-label="Qué es ROLO">
          <h1 className="text-2xl md:text-4xl">Lo que viste en clase, sin que se te olvide</h1>
          <p className="mt-3 max-w-prose text-soft md:text-lg">Anota cada entrenamiento en un minuto. ROLO te recuerda las técnicas justo antes de que se borren y cose tu avance hacia el próximo cinturón.</p>
        </section>

        <section className="sheet md:p-7" aria-labelledby="login-title">
          <h2 id="login-title" className="mb-5 text-xl">{title}</h2>
          {mode !== 'reset' && (
            <>
              <button type="button" disabled={busy} onClick={() => run(signInGoogle)} className="btn btn-quiet w-full">
                <svg className="size-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continuar con Google
              </button>
              <p className="my-4 text-center text-soft">o con tu correo</p>
            </>
          )}
          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
            {mode === 'signup' && (
              <div>
                <label htmlFor="name" className={labelClass}>Nombre</label>
                <input id="name" autoComplete="name" maxLength={60} required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
              </div>
            )}
            <div>
              <label htmlFor="email" className={labelClass}>Correo</label>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            </div>
            {mode !== 'reset' && (
              <div>
                <label htmlFor="password" className={labelClass}>Contraseña</label>
                <div className="relative">
                  <input id="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required value={password}
                    onChange={(e) => setPassword(e.target.value)} placeholder={mode === 'signup' ? 'Mínimo 8 caracteres' : ''} className={`${inputClass} pr-12`} />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center text-soft">
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            )}
            <div aria-live="polite">
              {error && <p role="alert" className="rounded-lg border border-danger px-3 py-2 text-danger">{error}</p>}
              {info && <p role="status" className="rounded-lg bg-well px-3 py-2">{info}</p>}
            </div>
            <button type="submit" disabled={busy} className="btn btn-main w-full">{busy ? 'Un momento…' : submitLabel}</button>
          </form>

          <div className="mt-3 flex flex-col items-start">
            {mode === 'login' && <button type="button" onClick={() => switchMode('reset')} className="btn-text">Olvidé mi contraseña</button>}
            <button type="button" onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')} className="btn-text">{mode === 'login' ? 'Crear una cuenta' : 'Ya tengo cuenta'}</button>
            <button type="button" onClick={() => setShowPrivacy(true)} className="btn-text text-soft">Cómo se usan mis datos</button>
          </div>
        </section>
      </div>

      {showPrivacy && (
        <Panel title="Tus datos" onClose={() => setShowPrivacy(false)}>
          <div className="flex max-w-prose flex-col gap-3">
            <p>ROLO guarda tu correo, tu nombre, tu cinturón, tus clases, tu cuaderno de técnicas y tu registro de comida, sueño y peso. Se almacenan en Firebase, de Google.</p>
            <p>El cuaderno, la comida, el sueño y el peso solo los ves tú. Un profesor de ROLO puede ver tu perfil y tus clases, con sus notas.</p>
            <p>Si usas “Leer mi ritmo con IA”, se envían solo números. Si usas “Sacar técnicas y tips con IA”, se envía el texto que escribiste sobre esa clase. Nada de esto ocurre si no tocas el botón.</p>
            <p className="text-soft">Texto informativo: antes de ofrecer ROLO a otras personas, conviene revisarlo con un profesional.</p>
          </div>
        </Panel>
      )}
    </main>
  );
}
