import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { useAppContext } from '../context';
import { BELTS } from '../lib/progress';
import { toISODate } from '../lib/dates';
import { Belt, ViewState } from '../types';
import { Avatar } from './Avatar';
import { ErrorNote, Page, useSave } from './ui';

const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

/** Reduce la foto a 256 px y la comprime para que quepa en el documento de Firestore. */
async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const side = Math.min(bitmap.width, bitmap.height);
  canvas.getContext('2d')!.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
  return canvas.toDataURL('image/jpeg', 0.8);
}

export function PerfilView({ onNavigate, onSaved }: { onNavigate: (v: ViewState) => void; onSaved: (m: string) => void }) {
  const ctx = useAppContext();
  const { profile, settings, today, isDemo, updateProfile, saveSettings, logout } = ctx;
  const { saving, error, setError, run } = useSave();
  const fileInput = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(() => ({
    name: profile?.name ?? '', belt: profile?.belt ?? ('Blanco' as Belt), degree: profile?.degree ?? 0,
    beltSince: profile?.beltSince ?? today, priorSessions: profile?.priorSessions ?? 0, avatar: profile?.avatar ?? '',
  }));
  if (!profile) return null;

  const onImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const avatar = await compressImage(file);
      setForm((f) => ({ ...f, avatar }));
    } catch {
      setError('No se pudo leer esa imagen. Prueba con una foto JPG o PNG.');
    }
  };

  const changeBelt = (belt: Belt) =>
    setForm(belt === profile.belt
      ? { ...form, belt, degree: profile.degree, beltSince: profile.beltSince, priorSessions: profile.priorSessions }
      : { ...form, belt, degree: 0, beltSince: today, priorSessions: 0 });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return setError('Escribe tu nombre.');
    if (!form.beltSince || form.beltSince > today) return setError('La fecha del cinturón no puede ser futura.');
    if (!(form.priorSessions >= 0 && form.priorSessions <= 2000)) return setError('Las clases previas deben estar entre 0 y 2000.');
    if (await run(() => updateProfile({ ...form, name }))) onSaved('Perfil guardado');
  };

  const toggleDay = (d: number) => {
    const trainDays = settings.trainDays.includes(d) ? settings.trainDays.filter((x) => x !== d) : [...settings.trainDays, d].sort();
    run(() => saveSettings({ ...settings, trainDays }));
  };

  const download = () => {
    const { sessions, notes, nutrition } = ctx;
    const { avatar: _avatar, uid: _uid, ...me } = profile;
    const url = URL.createObjectURL(new Blob([JSON.stringify({ perfil: me, ajustes: settings, clases: sessions, tecnicas: notes, comida: nutrition }, null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `rolo-${toISODate()}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <Page title="Perfil" intro={profile.email}>
      <div className="grid items-start gap-9 md:grid-cols-2 md:gap-10">
        <form onSubmit={submit} className="flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <Avatar name={form.name || 'Atleta'} src={form.avatar} className="size-18 text-2xl" />
            <button type="button" onClick={() => fileInput.current?.click()} className="btn btn-quiet">Cambiar foto</button>
            {form.avatar && <button type="button" onClick={() => setForm({ ...form, avatar: '' })} className="btn-text">Quitar</button>}
            <input ref={fileInput} type="file" accept="image/*" onChange={onImage} className="hidden" aria-label="Subir foto" />
          </div>
          <Field label="Nombre"><input value={form.name} maxLength={60} required autoComplete="name" onChange={(e) => setForm({ ...form, name: e.target.value })} className="field" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Cinturón">
              <select value={form.belt} onChange={(e) => changeBelt(e.target.value as Belt)} className="field">{BELTS.map((b) => <option key={b}>{b}</option>)}</select>
            </Field>
            <Field label="Grados">
              <select value={form.degree} onChange={(e) => setForm({ ...form, degree: Number(e.target.value) })} className="field">
                {Array.from({ length: form.belt === 'Negro' ? 7 : 5 }, (_, d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Desde cuándo tienes este cinturón">
            <input type="date" value={form.beltSince} max={today} required onChange={(e) => setForm({ ...form, beltSince: e.target.value })} className="field" />
          </Field>
          <Field label="Clases en este cinturón antes de usar ROLO" hint="Un aproximado sirve. Así tu cinturón no parte de cero.">
            <input type="number" inputMode="numeric" min={0} max={2000} value={form.priorSessions} onChange={(e) => setForm({ ...form, priorSessions: parseInt(e.target.value, 10) || 0 })} className="field max-w-36" />
          </Field>
          <ErrorNote>{error}</ErrorNote>
          <button disabled={saving} className="btn btn-main self-start">{saving ? 'Guardando…' : 'Guardar perfil'}</button>
        </form>

        <div className="flex flex-col gap-9">
          <section aria-labelledby="dias">
            <h2 id="dias" className="text-xl">Días que entrenas</h2>
            <p className="mt-1 text-soft">Son tu meta semanal. Se guardan al tocarlos.</p>
            <div className="mt-3 grid grid-cols-7 gap-1.5">
              {DAYS.map((d, i) => <button key={d} type="button" aria-pressed={settings.trainDays.includes(i)} onClick={() => toggleDay(i)} className="chip px-0">{d}</button>)}
            </div>
          </section>
          <section aria-labelledby="datos">
            <h2 id="datos" className="text-xl">Tus datos</h2>
            <p className="mt-1 max-w-prose text-soft">El cuaderno, la comida y tu peso solo los ves tú. Un profesor de ROLO puede ver tu perfil y tus clases.</p>
            <button onClick={download} className="btn btn-quiet mt-3">Descargar una copia</button>
          </section>
          <section aria-label="Más" className="flex flex-col items-start">
            {profile.role === 'profesor' && <button onClick={() => onNavigate('profesor')} className="btn-text">Panel del profesor</button>}
            <button onClick={() => onNavigate('academias')} className="btn-text">Academias</button>
            <button onClick={() => logout()} className="btn-text text-danger">{isDemo ? 'Reiniciar la demo' : 'Cerrar sesión'}</button>
          </section>
        </div>
      </div>
    </Page>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block font-semibold">{label}</span>{children}{hint && <span className="mt-1 block text-[0.9375rem] text-soft">{hint}</span>}</label>;
}
