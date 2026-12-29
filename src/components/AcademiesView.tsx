import geoUrl from 'world-atlas/countries-110m.json?url';
import nearUrl from 'world-atlas/countries-50m.json?url';
import { Minus, Plus, Search } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  Sphere,
  Graticule,
  Marker
} from 'react-simple-maps';

import { type Academy, directionsUrl, searchAcademies } from '../data/academies';
import { reducedMotion } from '../lib/motion';
import { Page } from './ui';

const CHILE: [number, number, number] = [71, 37, 0];
const CHILE_SCALE = 440;
const CLOSE_SCALE = 9000;
const MIN_SCALE = 150, MAX_SCALE = 90000, STEP = 1.9;
const clamp = (v: number) => Math.max(MIN_SCALE, Math.min(MAX_SCALE, v));
/** De cerca se usa la costa detallada, y solo Chile con sus vecinos. */
const NEAR_IDS = new Set(['152', '032', '604', '068', '858', '076', '600']);

export function AcademiesView() {
  const [rotation, setRotation] = useState<[number, number, number]>(CHILE);
  const [scale, setScale] = useState(CHILE_SCALE);
  const mapRef = useRef<HTMLDivElement>(null);
  const cards = useRef(new Map<string, HTMLLIElement>());
  const [selected, setSelected] = useState<Academy | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const live = useRef({ scale, rotation });
  live.current = { scale, rotation };
  const tween = useRef(0);
  useEffect(() => () => cancelAnimationFrame(tween.current), []);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => searchAcademies(query), [query]);
  const regions = useMemo(() => [...new Set(filtered.map((a) => a.region))], [filtered]);

  /** Viaja a una escala y a un centro, acercando de forma pareja. */
  const fly = (to: number, center?: [number, number, number]) => {
    cancelAnimationFrame(tween.current);
    const from = live.current, target = clamp(to), end = center ?? from.rotation;
    if (reducedMotion()) { setScale(target); setRotation(end); return; }
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / (center ? 700 : 260)), e = 1 - (1 - k) ** 3;
      setScale(from.scale * (target / from.scale) ** e);
      setRotation([0, 1, 2].map((i) => from.rotation[i] + (end[i] - from.rotation[i]) * e) as [number, number, number]);
      if (k < 1) tween.current = requestAnimationFrame(tick);
    };
    tween.current = requestAnimationFrame(tick);
  };
  const pan = (dx: number, dy: number) => {
    const drag = 57.3 / live.current.scale * (320 / (mapRef.current?.clientWidth || 320));
    setRotation((r) => [r[0] + dx * drag / Math.max(0.2, Math.cos(r[1] * Math.PI / 180)), Math.max(-90, Math.min(90, r[1] - dy * drag)), r[2]]);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    cancelAnimationFrame(tween.current);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  /** Un dedo mueve; dos dedos acercan o alejan. */
  const handlePointerMove = (e: React.PointerEvent) => {
    const all = pointers.current, was = all.get(e.pointerId);
    if (!was) return;
    const now = { x: e.clientX, y: e.clientY };
    // Se captura al mover y no al tocar, para que un toque sobre un punto lo elija.
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
    const other = [...all].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const before = Math.hypot(was.x - other.x, was.y - other.y), after = Math.hypot(now.x - other.x, now.y - other.y);
      if (before > 0) setScale((s) => clamp(s * after / before));
      pan((now.x - was.x) / 2, (now.y - was.y) / 2);
    } else pan(now.x - was.x, now.y - was.y);
    all.set(e.pointerId, now);
  };
  const handlePointerUp = (e: React.PointerEvent) => { pointers.current.delete(e.pointerId); };

  // React registra la rueda como pasiva; aquí hace falta frenar el desplazamiento de la página.
  useEffect(() => {
    const el = mapRef.current;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnimationFrame(tween.current);
      setScale((s) => clamp(s * Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * (e.ctrlKey ? 0.012 : 0.0035))));
    };
    el?.addEventListener('wheel', onWheel, { passive: false });
    return () => el?.removeEventListener('wheel', onWheel);
  }, []);
  const handleKey = (e: React.KeyboardEvent) => {
    const move: Record<string, [number, number]> = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] };
    if (e.key === '+' || e.key === '=') zoomIn();
    else if (e.key === '-') fly(scale / STEP);
    else if (move[e.key]) pan(...move[e.key]);
    else return;
    e.preventDefault();
  };

  const focusOn = (a: Academy) => {
    setSelected(a);
    // En computador el mapa queda fijo y la lista se mueve hasta la ficha; en el teléfono se sube al mapa.
    const wide = window.matchMedia('(min-width: 1024px)').matches;
    const target = wide ? cards.current.get(a.name) : mapRef.current;
    target?.scrollIntoView({ block: wide ? 'center' : 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    fly(Math.max(CLOSE_SCALE, live.current.scale), [-a.coordinates[0], -a.coordinates[1], 0]);
  };
  const showAll = () => { setSelected(null); fly(CHILE_SCALE, CHILE); };
  /** Acerca hacia donde estás mirando; si ahí no hay academias, hacia la más próxima. */
  const zoomIn = () => {
    const to = clamp(scale * STEP), [x, y] = rotation;
    const gap = (a: Academy) => Math.hypot((a.coordinates[0] + x) * Math.cos(y * Math.PI / 180), a.coordinates[1] + y);
    const closest = filtered.reduce<Academy | null>((best, a) => (!best || gap(a) < gap(best) ? a : best), null);
    const hidden = closest && gap(closest) * to / 57.3 > 110;
    fly(to, hidden ? [-closest.coordinates[0], -closest.coordinates[1], 0] : undefined);
  };
  const near = scale > 900;
  /** Un nombre por ciudad, solo de cerca y sin que se pisen. */
  const labels = useMemo(() => {
    if (scale < 3000) return [];
    const placed: Academy[] = [];
    for (const a of filtered) {
      const clash = placed.some((b) => b.city === a.city || (Math.abs(a.coordinates[1] - b.coordinates[1]) * scale / 57.3 < 18 && Math.abs(a.coordinates[0] - b.coordinates[0]) * scale / 70 < 96));
      if (!clash) placed.push(a);
    }
    return placed;
  }, [filtered, scale]);

  return (
    <Page title="Academias">
      <div className="flex flex-col items-start gap-8 lg:flex-row">
        <div className="flex w-full flex-col gap-4 lg:sticky lg:top-6 lg:w-1/2">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-soft" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar academia por ciudad, región o nombre"
              placeholder="Ciudad, región o academia..."
              className="field pl-11"
            />
          </div>

          <div className="relative">
            <div ref={mapRef} tabIndex={0} role="application" aria-label={`Mapa con ${filtered.length} academias. Flechas para moverte, más y menos para acercar o alejar.`}
              className="stage aspect-square w-full cursor-grab touch-none select-none active:cursor-grabbing sm:aspect-[4/3] lg:aspect-square"
              style={{ background: 'var(--sky-low)' }}
              onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp}
              onDoubleClick={() => fly(scale * STEP)} onKeyDown={handleKey}>
              <ComposableMap
                projection="geoOrthographic"
                projectionConfig={{
                  rotate: rotation,
                  scale
                }}
                width={320}
                height={320}
                style={{ width: "100%", height: "100%" }}
              >
                <Sphere stroke="var(--line-ink)" strokeWidth={1.5} fill="var(--sky-low)" id="sphere" />
                {!near && <Graticule stroke="var(--cloud-2)" strokeWidth={0.6} />}
                <Geographies geography={near ? nearUrl : geoUrl}>
                  {({ geographies }) =>
                    geographies.filter((geo) => !near || NEAR_IDS.has(String(geo.id))).map((geo) => (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill={String(geo.id) === '152' ? 'var(--mat)' : 'var(--sheet)'}
                        stroke="var(--line-ink)"
                        strokeWidth={0.8}
                        tabIndex={-1}
                        style={{
                          default: { outline: "none" },
                          hover: { outline: "none" },
                          pressed: { outline: "none" },
                        }}
                      />
                    ))
                  }
                </Geographies>
                
                {filtered.filter((a) => a !== selected).map((a) => (
                  <Marker key={a.name} coordinates={a.coordinates} onClick={() => focusOn(a)} style={{ default: { cursor: 'pointer', outline: 'none' }, hover: { cursor: 'pointer', outline: 'none' }, pressed: { outline: 'none' } }} tabIndex={-1}>
                    <circle r={near ? 11 : 6} fill="transparent" /><circle r={near ? 5.5 : 3.2} fill="var(--accent)" stroke="#fff" strokeWidth={1.2} />
                  </Marker>
                ))}
                {labels.map((a) => (
                  <Marker key={`c-${a.city}`} coordinates={a.coordinates} tabIndex={-1} style={{ default: { pointerEvents: 'none' } }}>
                    <text y={18} textAnchor="middle" fontSize={11} fontWeight={700} fill="#171a3a" stroke="#fff" strokeWidth={3} paintOrder="stroke">{a.city}</text>
                  </Marker>
                ))}
                {selected && (
                  <Marker coordinates={selected.coordinates} style={{ default: { outline: 'none' } }} tabIndex={-1}>
                    <path d="M0 0C-4 -8 -11 -11 -11 -19A11 11 0 0 1 11 -19C11 -11 4 -8 0 0Z" fill="var(--tape)" stroke="#171a3a" strokeWidth={2} /><circle cy={-19} r={4} fill="#171a3a" />
                  </Marker>
                )}
              </ComposableMap>
            </div>
            <div className="absolute right-3 top-3 flex flex-col gap-2">
              <button type="button" onClick={zoomIn} disabled={scale >= MAX_SCALE * 0.99} aria-label="Acercar" className="btn btn-sun size-12 min-h-0 p-0"><Plus size={22} aria-hidden="true" /></button>
              <button type="button" onClick={() => fly(scale / STEP)} disabled={scale <= MIN_SCALE * 1.01} aria-label="Alejar" className="btn btn-sun size-12 min-h-0 p-0"><Minus size={22} aria-hidden="true" /></button>
            </div>
          </div>

          {!selected && <p className="text-center text-soft">Arrastra para moverte y junta o separa dos dedos para acercarte</p>}
          {selected && (
            <div className="text-center" aria-live="polite">
              <div className={filtered.includes(selected) ? 'lg:sr-only' : undefined}>
                <p className="font-semibold">{selected.name}</p>
                <p className="text-soft">{selected.address}, {selected.city}</p>
              </div>
              <button onClick={showAll} className="btn-text">Ver todo Chile</button>
            </div>
          )}
         </div>

        <div className="w-full lg:w-1/2">
          <h2 className="mb-4 text-xl" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'academia' : 'academias'}
          </h2>
          {filtered.length === 0 ? (
            <p className="text-soft text-sm">No encontramos academias con “{query}”.</p>
          ) : (
            <div className="flex flex-col gap-8">
              {regions.map((region) => (
                <section key={region} aria-label={region}>
                  <h3 className="mb-3 text-lg font-bold text-ink">{region}</h3>
                  <ul className="flex flex-col gap-3">
                    {filtered.filter((a) => a.region === region).map((a) => (
                      <li key={a.name} ref={(el) => { if (el) cards.current.set(a.name, el); else cards.current.delete(a.name); }}
                        aria-current={selected === a || undefined}
                        className="rounded-xl border-2 border-transparent bg-sheet p-4 transition-colors aria-[current]:border-tape">
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="font-bold text-ink">{a.name}</h4>
                          {a.style && <span className="shrink-0 rounded-full border border-line px-3 py-1 text-sm text-soft">{a.style}</span>}
                        </div>
                        <p className="mt-1 text-soft">{a.address}, {a.city}</p>
                        <div className="mt-1 flex flex-wrap gap-x-6">
                          <button onClick={() => focusOn(a)} aria-pressed={selected === a} className="btn-text">Ver en el mapa</button>
                          <a href={directionsUrl(a)} target="_blank" rel="noreferrer" className="btn-text">Cómo llegar</a>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              <p className="text-sm text-soft">Direcciones tomadas de sitios públicos en diciembre de 2026. Confirma el horario con la academia antes de ir.</p>
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
