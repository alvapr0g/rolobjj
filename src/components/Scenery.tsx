/** El mundo de ROLO: un tatami con la cordillera al fondo. Todo son planos de color, como un fondo de animación. */
const FAR = 'M0 74L34 52L52 60L88 28L112 48L132 40L170 66L204 44L236 14L262 38L284 30L322 62L350 48L382 70L420 40L448 56L480 74V120H0Z';
const SNOW = 'M88 28L112 48L104 52L97 46L90 55L82 45L70 52L74 41ZM236 14L262 38L252 44L244 36L236 48L226 38L214 44L218 32ZM420 40L448 56L436 58L426 52L417 60L408 52Z';
const NEAR = 'M0 96L46 78L90 92L140 74L196 94L250 80L300 96L352 78L410 94L480 96V130H0Z';
const CLOUD = 'M0 40C2 30 14 28 19 32C20 18 36 12 46 20C52 4 78 2 86 18C96 10 112 16 112 28C122 24 134 30 134 40Z';

export function Dojo() {
  return (
    <g aria-hidden="true">
      <rect x={-600} y={0} width={1530} height={130} className="sc-sky" /><rect x={-600} y={62} width={1530} height={70} className="sc-sky-low" />
      {[-460, 20, 500].map((x) => (
        <g key={x} transform={`translate(${x} 24)`}>
          <path d={CLOUD} transform="translate(30 6)" className="sc-cloud" /><path d={CLOUD} transform="translate(300 -4) scale(1.15)" className="sc-cloud" />
          <path d={FAR} className="sc-far" /><path d={SNOW} className="sc-snow" /><path d={NEAR} className="sc-near" />
        </g>
      ))}
      {[-430, -210, 10, 230, 450, 670].map((x) => <rect key={x} x={x + 40} y={0} width={9} height={130} className="sc-wood" />)}
      <rect x={-600} y={0} width={1530} height={20} className="sc-wood" /><rect x={-600} y={122} width={1530} height={9} className="sc-wood" />
      <rect x={-600} y={131} width={1530} height={22} className="sc-wall" />
      <rect x={-600} y={152} width={1530} height={34} className="sc-mat" />
      <path d={[-9, -7, -5, -3, -1, 1, 3, 5, 7, 9].map((i) => `M${165 + i * 50} 152L${165 + i * 74} 186`).join('') + 'M-600 164H930'} className="sc-seam" />
    </g>
  );
}

export type Hour = 'dia' | 'tarde' | 'noche';
export const hourNow = (h = new Date().getHours()): Hour => (h < 6 || h >= 20 ? 'noche' : h >= 17 ? 'tarde' : 'dia');

/** Cielo y cordillera para cabeceras. Se ancla abajo y se recorta a los lados. */
export function Horizon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 960 190" preserveAspectRatio="xMidYMax slice" className={`pointer-events-none absolute inset-x-0 bottom-0 w-full ${className}`} aria-hidden="true">
      <g className="cloud-slow"><path d={CLOUD} transform="translate(560 -6) scale(2.6)" className="sc-cloud" /><path d={CLOUD} transform="translate(-60 92) scale(1.2)" className="sc-cloud" /></g>
      <g className="cloud-fast"><path d={CLOUD} transform="translate(300 78) scale(1.5)" className="sc-cloud-2" /><path d={CLOUD} transform="translate(800 70) scale(1.7)" className="sc-cloud-2" /></g>
      {[0, 479].map((x) => <g key={x} transform={`translate(${x} 70)`}><path d={FAR} className="sc-far" /><path d={SNOW} className="sc-snow" /><path d={NEAR} className="sc-near" /></g>)}
    </svg>
  );
}

const STARS = Array.from({ length: 40 }, (_, i) => [(i * 137.5) % 100, (i * i * 7.3 + i * 23.7) % 62, 1 + (i % 3) * 0.6]);
export function Stars() {
  return <div aria-hidden="true" className="stars">{STARS.map(([x, y, s], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: s, height: s }} />)}</div>;
}
