/**
 * Academias de jiu jitsu en Chile, de norte a sur. Revisadas en diciembre de 2026 con fuentes públicas (campo `source`).
 * Solo entran las que tienen dirección publicada. Para sumar una, agrega una línea en su región.
 */
export type Academy = {
  name: string;
  region: string;
  city: string;
  address: string;
  /** [longitud, latitud] */
  coordinates: [number, number];
  /** Solo si la fuente lo dice. */
  style?: 'Gi' | 'No-Gi' | 'Gi · No-Gi';
  source: string;
  /** El punto del mapa es el centro de la comuna, no la puerta. La dirección sí es la publicada. */
  approx?: true;
};

type Row = Omit<Academy, 'region'>;
const QE = 'https://quieroentrenar.cl/listado/';
const BOTH = 'Gi · No-Gi' as const;

const BY_REGION: Record<string, Row[]> = {
  'Tarapacá': [
    { name: 'El Octágono', city: 'Iquique', address: 'Av. Francisco Bilbao 3696', coordinates: [-70.1357, -20.2307], source: 'https://eloctagono.cl/bjj/', approx: true },
  ],
  'Antofagasta': [
    { name: 'Caes de Rua (Casa Central)', city: 'Antofagasta', address: 'Baquedano 477, 3° piso', coordinates: [-70.39822, -23.64836], style: BOTH, source: QE + 'adulto/antofagasta/academia-caes-de-rua-casa-central/' },
  ],
  'Coquimbo': [
    { name: 'Academia Salinas-Dojo', city: 'La Serena', address: 'Brasil 635', coordinates: [-71.24776, -29.90091], style: 'No-Gi', source: QE + 'adulto/la-serena/academia-salinas-dojo/' },
    { name: 'Juku Kokoro', city: 'Coquimbo', address: 'Santiago Trigo 485, Estadio Francisco Sánchez Rumoroso', coordinates: [-71.33819, -29.96542], style: BOTH, source: QE + 'adulto/coquimbo/juku-kokoro/' },
  ],
  'Valparaíso': [
    { name: 'JJ Del Valle', city: 'Quillota', address: 'Pasaje Veracruz 2045, Villa El Alba', coordinates: [-71.23228, -32.86407], style: BOTH, source: QE + 'adulto/quillota/jj-del-valle/' },
    { name: 'Lycans Team BJJ', city: 'Quillota', address: 'Av. 21 de Mayo 322', coordinates: [-71.24101, -32.87187], style: BOTH, source: QE + 'adulto/quillota/lycans-team-bjj-dojo-lycans/' },
    { name: 'Cicero Costha Quillota', city: 'Quillota', address: 'Rafael Ariztía 220, local 09', coordinates: [-71.24022, -32.8772], style: BOTH, source: QE + 'adulto/quillota/cicero-costha-jiujitsu-quillota/' },
    { name: 'COHAB Quillota', city: 'Quillota', address: 'Juan Bautista Alberdi 1950, local 15', coordinates: [-71.26331, -32.89635], style: 'Gi', source: QE + 'adulto/quillota/cohab-quillota/' },
    { name: 'Reñaca Jiu-Jitsu', city: 'Viña del Mar', address: 'Av. José Manuel Balmaceda 287, Reñaca', coordinates: [-71.54151, -32.97239], style: 'Gi', source: QE + 'con-instalacion-propia/vina-del-mar/renaca-jiu-jiutsu/' },
    { name: 'Club Rino', city: 'Limache', address: 'Palmira Romano Norte 724', coordinates: [-71.26601, -32.98687], style: BOTH, source: QE + 'con-instalacion-propia/limache/club-rino/' },
    { name: 'Full Fitness Viña', city: 'Viña del Mar', address: 'Raúl Toro 144G', coordinates: [-71.51388, -32.9993], style: BOTH, source: QE + 'adulto/vina-del-mar/full-fitness-vina/' },
    { name: 'RVG Studio', city: 'Viña del Mar', address: 'Av. Valparaíso 553, 3° piso', coordinates: [-71.55512, -33.02444], style: BOTH, source: QE + 'con-instalacion-propia/vina-del-mar/rvg-studio/' },
    { name: 'COHAB Viña del Mar', city: 'Viña del Mar', address: 'Arlegui 1242, Gimnasio ABVM', coordinates: [-71.54395, -33.02521], style: BOTH, source: QE + 'adulto/vina-del-mar/cohab-jiujitsu-vina-del-mar/' },
    { name: 'Rustik Brazilian Jiu-Jitsu', city: 'Valparaíso', address: 'Blanco 1117, 4° piso, YMCA', coordinates: [-71.62403, -33.042], style: BOTH, source: QE + 'adulto/valparaiso/rustik-brazilian-jiu-jitsu/' },
    { name: 'Cicero Costha Valparaíso', city: 'Valparaíso', address: 'Victoria 2338', coordinates: [-71.61212, -33.04811], style: BOTH, source: QE + 'adulto/valparaiso/cicero-costha-valparaiso/' },
    { name: 'Han-Moo Academy', city: 'Quilpué', address: 'Calle Cinco 278', coordinates: [-71.47475, -33.04372], style: BOTH, source: QE + 'con-instalacion-propia/quilpue/han-moo-academy/' },
    { name: 'Hamarr Jiu-Jitsu (Dojo Baquedano)', city: 'Quilpué', address: 'Baquedano 790, Kenpo Box Gym', coordinates: [-71.44288, -33.04612], style: BOTH, source: QE + 'adulto/quilpue/hamarr-jiu-jitsu-dojo-baquedano/' },
    { name: 'Hamarr Jiu-Jitsu (Casa Central)', city: 'Quilpué', address: 'Blanco Encalada 1329', coordinates: [-71.43449, -33.04667], style: BOTH, source: QE + 'adulto/quilpue/hamarr-jiu-jitsu-casa-central/' },
    { name: 'Academia Vigna Jiu-Jitsu', city: 'Quilpué', address: 'Alcalde Subercaseaux 1750', coordinates: [-71.43907, -33.05746], style: BOTH, source: QE + 'con-instalacion-propia/quilpue/jiujitsu-quilpue-academia-vigna-jiu-jitsu/' },
    { name: 'Hamarr Jiu-Jitsu (Villa Alemana)', city: 'Villa Alemana', address: 'San Martín esquina Santa Rita', coordinates: [-71.37263, -33.04828], style: BOTH, source: QE + 'adulto/villa-alemana/hamarr-jiu-jitsu-sede-villa-alemana/' },
    { name: 'Armylock Peñablanca', city: 'Villa Alemana', address: 'Av. Nueva Hipódromo 900, Peñablanca', coordinates: [-71.35763, -33.05588], style: BOTH, source: QE + 'adulto/villa-alemana/armylock-penablanca/' },
    { name: 'EDJ San Antonio', city: 'San Antonio', address: 'Sauce 485', coordinates: [-71.6217, -33.5933], source: 'https://www.edjchile.cl/sedes/', approx: true },
  ],
  'Metropolitana': [
    { name: 'Rage Fight Team', city: 'Lo Barnechea', address: 'Blvd. Jardín de los Pájaros Norte 4666', coordinates: [-70.54412, -33.32538], style: BOTH, source: QE + 'clases-a-domicilio/lo-barnechea/rage-fight-team-striking-y-bjj/' },
    { name: 'Dorko Huechuraba (EDJ)', city: 'Huechuraba', address: 'Av. El Guanaco Norte 1493', coordinates: [-70.634, -33.368], source: 'https://www.edjchile.cl/sedes/', approx: true },
    { name: 'Club Deportivo Victoria Real', city: 'Conchalí', address: 'Puntiagudo 5672', coordinates: [-70.67538, -33.37695], style: BOTH, source: QE + 'adulto/conchali/club-deportivo-victoria-real/' },
    { name: 'JOV Fight', city: 'Conchalí', address: 'Av. Independencia 4553, galpón J', coordinates: [-70.67833, -33.38655], style: BOTH, source: QE + 'adulto/conchali/jov-fight-gimnasio-elite-centro-de-entrenamiento/' },
    { name: 'Loyalty Fitness Club', city: 'Conchalí', address: 'Roma 2695', coordinates: [-70.67859, -33.40076], style: BOTH, source: QE + 'con-instalacion-propia/conchali/loyalty-fitness-club/' },
    { name: 'ROW Fitness & Fight Sports', city: 'Vitacura', address: 'Av. Presidente Kennedy 9040', coordinates: [-70.54629, -33.38862], style: 'No-Gi', source: QE + 'descuento-a-estudiantes/vitacura/row-fitness-fight-sports/' },
    { name: 'COHAB Recoleta', city: 'Recoleta', address: 'Av. Recoleta 2746, local 18B', coordinates: [-70.64359, -33.40245], style: BOTH, source: QE + 'con-instalacion-propia/recoleta/cohab-recoleta-jiujitsu/' },
    { name: '93 Volts Gym', city: 'Recoleta', address: 'Palestina 54, piso 4', coordinates: [-70.64646, -33.4322], style: 'Gi', source: QE + 'adulto/recoleta/93-volts-gym/' },
    { name: 'Global Jiu Jitsu Las Condes', city: 'Las Condes', address: 'Av. Las Condes 11281, local 101-C', coordinates: [-70.567, -33.408], style: BOTH, source: 'https://globaljiujitsu.cl/', approx: true },
    { name: 'EDJ Las Condes', city: 'Las Condes', address: 'Av. Apoquindo 7446', coordinates: [-70.567, -33.408], source: 'https://www.edjchile.cl/sedes/', approx: true },
    { name: 'Harlem Gym', city: 'Las Condes', address: 'Tomás Moro 1691', coordinates: [-70.55441, -33.42674], style: BOTH, source: QE + 'con-instalacion-propia/las-condes/harlem-gym-las-condes/' },
    { name: 'Alliance Santiago', city: 'Providencia', address: 'Av. Hernando de Aguirre 162, oficina 204', coordinates: [-70.60077, -33.41953], style: BOTH, source: QE + 'con-instalacion-propia/providencia/alliance-santiago-jiu-jitsu-team/' },
    { name: 'La Familia BJJ', city: 'Providencia', address: 'Holanda 100, oficina 015', coordinates: [-70.6093, -33.4314], style: BOTH, source: 'https://lafamiliabjj.cl/', approx: true },
    { name: 'Global Jiu Jitsu Bilbao', city: 'Providencia', address: 'Av. Tobalaba 4067, local 101', coordinates: [-70.6093, -33.4314], style: BOTH, source: 'https://bilbao.globaljiujitsu.cl/', approx: true },
    { name: 'HTK Center', city: 'Ñuñoa', address: 'José Domingo Cañas 1563', coordinates: [-70.61541, -33.45622], style: BOTH, source: 'https://htkcenter.cl/bjj-jiu-jitsu-nunoa' },
    { name: 'Academia BJJF Chile', city: 'Santiago Centro', address: 'Av. Libertador Bernardo O’Higgins 2489, piso 3', coordinates: [-70.67023, -33.44824], style: BOTH, source: 'https://bjjf.cl/' },
    { name: 'König Training Gym', city: 'Quinta Normal', address: 'Patria Nueva 628, 2° piso', coordinates: [-70.69117, -33.43884], style: 'Gi', source: QE + 'adulto/quinta-normal/konig-training-gym/' },
    { name: 'Los Guerreros de Quinta Normal', city: 'Quinta Normal', address: 'Pasaje N 2480', coordinates: [-70.7155, -33.41425], style: BOTH, source: QE + 'adulto/quinta-normal/los-guerreros-de-quinta-normal-kiai-karate-jutsu/' },
    { name: 'Academia MMK Gym', city: 'Peñalolén', address: 'Av. Consistorial 2610', coordinates: [-70.5471, -33.48427], style: BOTH, source: QE + 'con-instalacion-propia/penalolen/academia-mmk-gym/' },
    { name: 'UFC Gym Plaza Oeste', city: 'Cerrillos', address: 'Av. Américo Vespucio 1501', coordinates: [-70.71344, -33.51696], style: BOTH, source: QE + 'con-instalacion-propia/cerrillos/ufc-gym-chile-ufc-plaza-oeste/' },
    { name: 'Briceño Combat Academy', city: 'La Granja', address: 'José Santos González Vera 20', coordinates: [-70.6315, -33.55296], style: 'Gi', source: QE + 'adulto/la-granja/briceno-combat-academy/' },
    { name: 'Equipo Weichafe', city: 'La Florida', address: 'Av. Vicuña Mackenna 10688', coordinates: [-70.58582, -33.55616], style: BOTH, source: QE + 'adulto/la-florida/equipo-weichafe/' },
    { name: 'Brazilian Jiu-Jitsu El Bosque', city: 'El Bosque', address: 'Av. Jorge Luco 247, Colegio Stella Maris', coordinates: [-70.67445, -33.55682], style: BOTH, source: QE + 'adulto/el-bosque/club-deportivo-social-y-cultural-brazilian-jiu-jitsu-el-bosque/' },
    { name: 'Fighting Spirit Club', city: 'El Bosque', address: 'Santa Sara 12081, Gimnasio Sportmax', coordinates: [-70.67766, -33.56828], style: 'Gi', source: QE + 'adulto/el-bosque/fighting-spirit-club/' },
    { name: 'Dojo Buin', city: 'Buin', address: 'San Martín 373', coordinates: [-70.73586, -33.73405], style: BOTH, source: QE + 'adulto/buin/dojo-buin/' },
  ],
  'O’Higgins': [
    { name: 'Manzur Bros Rancagua', city: 'Rancagua', address: 'Hermanos Amunátegui 524, Fittlab Center', coordinates: [-70.71862, -34.17898], style: BOTH, source: QE + 'adulto/rancagua/jiu-jitsu-manzur-bros-sede-rancagua/' },
  ],
  'Maule': [
    { name: 'Alliance Curicó', city: 'Curicó', address: 'Callejón El Pino 511', coordinates: [-71.20983, -34.98545], style: BOTH, source: QE + 'con-instalacion-propia/curico/alliance-gc-jiu-jitsu-team-curico/' },
    { name: 'Kaizen Grappling Arts', city: 'Talca', address: '7 Norte 1675', coordinates: [-71.6554, -35.4264], source: 'https://www.beltchecker.com/a/kga', approx: true },
  ],
  'Ñuble': [
    { name: 'EDJ Chillán', city: 'Chillán', address: 'Yerbas Buenas 470', coordinates: [-72.1033, -36.6067], source: 'https://www.edjchile.cl/sedes/', approx: true },
  ],
  'Biobío': [
    { name: 'Team Rivera MMA', city: 'Talcahuano', address: 'Balmaceda 725', coordinates: [-73.11326, -36.72778], style: BOTH, source: QE + 'adulto/talcahuano/team-rivera-mma/' },
    { name: 'Alliance Concepción', city: 'Talcahuano', address: 'Av. Jorge Alessandri 3715, Pianura Center', coordinates: [-73.06169, -36.78808], style: BOTH, source: 'https://www.alliancejiujitsu.cl/' },
    { name: 'RF Concepción', city: 'Concepción', address: 'Galvarino 681', coordinates: [-73.03977, -36.81976], style: BOTH, source: QE + 'adulto/concepcion/rfconcepcion-equipo-sanhueza/' },
    { name: 'Club Strikebox Origen', city: 'Concepción', address: 'General Cruz 594', coordinates: [-73.05595, -36.81992], style: BOTH, source: QE + 'descuento-a-estudiantes/concepcion/club-strikebox-origen/' },
    { name: 'Cicero Costha Concepción', city: 'Concepción', address: 'Las Heras 646, 2° piso', coordinates: [-73.05324, -36.82273], style: BOTH, source: QE + 'descuento-a-estudiantes/concepcion/cicero-costha-sede-concepcion/' },
    { name: 'Dojo Trawün', city: 'Concepción', address: 'Maipú 941', coordinates: [-73.04823, -36.82298], style: BOTH, source: QE + 'descuento-a-estudiantes/concepcion/dojo-trawun/' },
    { name: 'Academia OneKick', city: 'Concepción', address: 'O’Higgins 165', coordinates: [-73.05629, -36.83008], style: BOTH, source: QE + 'adulto/concepcion/academia-onekick/' },
    { name: 'Sukha Jiu Jitsu', city: 'San Pedro de la Paz', address: 'Pucará Poniente 2145, Andalué', coordinates: [-73.0947, -36.85545], style: BOTH, source: QE + 'adulto/san-pedro-de-la-paz/sukha-jiu-jitsu/' },
  ],
  'La Araucanía': [
    { name: 'Elemental Dojo / Ares JJ', city: 'Temuco', address: 'Matta 0601, Polideportivo Rufino Bernedo', coordinates: [-72.57822, -38.72682], style: BOTH, source: QE + 'adulto/temuco/elemental-dojo-ares-jj-chile/' },
    { name: 'TTP Jiu-Jitsu', city: 'Temuco', address: 'Av. Alemania 350, 4° piso', coordinates: [-72.60659, -38.73619], style: BOTH, source: QE + 'adulto/temuco/ttp-jiu-jitsu-temuco/' },
    { name: 'Oni Academy', city: 'Temuco', address: 'Manuel Montt 1027, 2° piso, local 200', coordinates: [-72.58735, -38.7386], style: BOTH, source: QE + 'adulto/temuco/oni-academy-ed/' },
    { name: 'Caes de Rua Temuco', city: 'Temuco', address: 'Manuel Montt 1070, 2° piso', coordinates: [-72.58673, -38.73899], style: BOTH, source: QE + 'adulto/temuco/caes-de-rua-sede-temuco/' },
    { name: 'Dojo Kairos', city: 'Temuco', address: 'Av. San Martín 438, 2° piso', coordinates: [-72.59626, -38.74188], style: 'No-Gi', source: QE + 'descuento-a-estudiantes/temuco/dojo-kairos/' },
  ],
  'Los Lagos': [
    { name: 'AUCA Jiujitsu', city: 'Osorno', address: 'Bernardo O’Higgins 530, Dojo Aguilar', coordinates: [-73.13654, -40.57222], style: BOTH, source: QE + 'adulto/osorno/auca-jiujitsu-osorno/' },
    { name: 'GM Zona Sur', city: 'Osorno', address: 'Av. Manuel Rodríguez 1053, galpón trasero', coordinates: [-73.13191, -40.57752], style: BOTH, source: QE + 'adulto/osorno/gm-zona-sur-sede-osorno/' },
    { name: 'APEX Submission Puerto Varas', city: 'Puerto Varas', address: 'Colón con Federico Errázuriz', coordinates: [-72.9854, -41.3195], style: BOTH, source: 'https://apexsubmission.com/', approx: true },
    // Es el mismo local que "Centro Deportivo Integral (CDI)" en otras guías.
    { name: 'APEX Submission Puerto Montt', city: 'Puerto Montt', address: 'Illapel 10, Torre Costanera, piso 5', coordinates: [-72.93455, -41.47369], style: BOTH, source: 'https://apexsubmission.com/' },
    { name: 'Academia SFC Chile', city: 'Puerto Montt', address: 'Rancagua 256, Mall Paseo Costanera', coordinates: [-72.93626, -41.47255], style: 'No-Gi', source: QE + 'con-instalacion-propia/puerto-montt/academia-sfc-chile/' },
    { name: 'Alliance Puerto Montt', city: 'Puerto Montt', address: 'Av. Dresden 67', coordinates: [-72.8758, -41.48219], style: BOTH, source: 'https://bjjsquare.com/es/gimnasios/alliance-jiu-jitsu-puerto-montt-puerto-montt' },
    { name: 'Centro de entrenamiento Valhalla Chiloé', city: 'Castro, Chiloé', address: 'Av. Galvarino Riveros 816', coordinates: [-73.771343, -42.4749935], source: 'https://www.google.com/maps/search/?api=1&query=Centro+de+entrenamiento+Valhalla+Chilo%C3%A9' },
    { name: 'Indómitos Jiu Jitsu Chiloé', city: 'Castro, Chiloé', address: 'Magallanes 387', coordinates: [-73.7624, -42.4801], source: 'https://www.google.com/maps/search/jiu+jitsu+Castro+Chilo%C3%A9', approx: true },
    { name: 'Academia de Jiu Jitsu y Grappling Quellón', city: 'Quellón, Chiloé', address: 'El Pudú 484', coordinates: [-73.6167, -43.1167], source: 'https://www.google.com/maps/search/jiu+jitsu+Quell%C3%B3n', approx: true },
  ],
  'Magallanes': [
    { name: 'Alliance Punta Arenas', city: 'Punta Arenas', address: 'Pedro Sarmiento de Gamboa 677', coordinates: [-70.9171, -53.1638], style: 'Gi', source: 'https://redformativa.cl/organizacion/alliance-punta-arenas/', approx: true },
    { name: 'Cicero Costha Punta Arenas', city: 'Punta Arenas', address: 'Maipú 1039', coordinates: [-70.9171, -53.1638], source: 'https://redformativa.cl/organizacion/cicero-costha-punta-arenas/', approx: true },
  ],
};

export const ACADEMIES: Academy[] = Object.entries(BY_REGION).flatMap(([region, rows]) => rows.map((r) => ({ ...r, region })));

const norm = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Busca cada palabra en nombre, ciudad, dirección y región, sin importar tildes. */
export function searchAcademies(query: string): Academy[] {
  const words = norm(query).split(/\s+/).filter(Boolean);
  return ACADEMIES.filter((a) => {
    const text = norm([a.name, a.city, a.address, a.region, 'Chile'].join(' '));
    return words.every((w) => text.includes(w));
  });
}

export const directionsUrl = (a: Academy) =>
  'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${a.name}, ${a.address}, ${a.city}, Chile`);
