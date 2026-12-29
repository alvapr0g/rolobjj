import geoUrl from 'world-atlas/countries-110m.json?url';
import { Search } from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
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

const CHILE: [number, number, number] = [71, 37, 0];
const CHILE_SCALE = 440;
const CLOSE_SCALE = 1000;

export function AcademiesView() {
  const [rotation, setRotation] = useState<[number, number, number]>(CHILE);
  const mapRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Academy | null>(null);
  const scale = selected ? CLOSE_SCALE : CHILE_SCALE;
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => searchAcademies(query), [query]);
  const regions = useMemo(() => [...new Set(filtered.map((a) => a.region))], [filtered]);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !dragStart) return;
    const drag = 60 / scale; // el mapa sigue al dedo también de cerca
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    setRotation((prev) => [prev[0] + dx * drag, Math.max(-90, Math.min(90, prev[1] - dy * drag)), prev[2]]);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    setDragStart(null);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const focusOn = (a: Academy) => {
    setSelected(a);
    mapRef.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    setRotation([-a.coordinates[0], -a.coordinates[1], 0]);
  };
  const showAll = () => { setSelected(null); setRotation(CHILE); };

  return (
    <div className="w-full max-w-7xl mx-auto flex-1 overflow-y-auto pb-32 md:pb-12 p-6 flex flex-col gap-6 bg-page h-full">
      <div className="flex justify-between items-center mt-4">
        <h1 className="text-3xl font-bold text-ink tracking-tight">Academias</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start h-full">
        <div className="w-full lg:w-1/2 flex flex-col gap-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-soft" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar academia por ciudad, región o nombre"
              placeholder="Ciudad, región o academia..."
              className="w-full bg-sheet border border-transparent rounded-xl py-4 pl-11 pr-4 text-[13px] text-ink focus:outline-none focus:border-accent/50 transition-colors placeholder:text-soft"
            />
          </div>

          {/* Globe Simulation */}
          <div ref={mapRef} className="relative w-full max-w-[320px] lg:max-w-md aspect-square mx-auto my-2 touch-none" role="img" aria-label={`Mapa de Chile con ${filtered.length} academias`}>
            {/* Globe */}
            <div 
              className="w-full h-full rounded-full border border-accent/20 bg-well relative overflow-hidden flex items-center justify-center  cursor-grab active:cursor-grabbing"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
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
                <Sphere stroke="var(--line)" strokeWidth={1} fill="transparent" id="sphere" />
                <Graticule stroke="var(--line)" strokeWidth={1} />
                <Geographies geography={geoUrl}>
                  {({ geographies }) =>
                    geographies.map((geo) => (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill="var(--line)"
                        stroke="var(--page)"
                        strokeWidth={0.5}
                        style={{
                          default: { outline: "none" },
                          hover: { fill: "var(--soft)", outline: "none", transition: "all 0.2s" },
                          pressed: { outline: "none" },
                        }}
                      />
                    ))
                  }
                </Geographies>
                
                {/* Markers */}
                {filtered.filter((a) => a !== selected).map((a) => (
                  <Marker key={a.name} coordinates={a.coordinates}>
                    <circle r={3} fill="var(--accent)" stroke="var(--page)" strokeWidth={1} />
                  </Marker>
                ))}
                {selected && (
                  <Marker coordinates={selected.coordinates}>
                    <circle r={13} fill="var(--accent)" opacity={0.25} />
                    <circle r={6} fill="var(--accent)" stroke="var(--page)" strokeWidth={2} />
                  </Marker>
                )}
              </ComposableMap>
            </div>
          </div>

          {!selected && <p className="text-center text-soft">Arrastra para mover el mapa</p>}
          {selected && (
            <div className="text-center" aria-live="polite">
              <p className="font-semibold">{selected.name}</p>
              <button onClick={showAll} className="btn-text">Ver todo Chile</button>
            </div>
          )}
         </div>

        <div className="w-full lg:w-1/2">
          <h2 className="text-sm font-bold text-soft mb-4" aria-live="polite">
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
                      <li key={a.name} className="rounded-[20px] border border-line bg-sheet p-5">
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
    </div>
  );
}
