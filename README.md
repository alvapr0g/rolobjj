# ROLO

Bitácora de Jiu-Jitsu Brasileño para no olvidar lo que se vio en clase: anota cada entrenamiento en un minuto,
repasa las técnicas justo antes de que se borren y mira el avance hacia el próximo cinturón.

**Stack:** React 19 + Vite + Tailwind 4 · Firebase Auth + Firestore · Express / Netlify Functions · Gemini (opcional).

## Cómo funciona
- **Hoy:** una sola cosa que hacer ahora, la semana y los tres hábitos de comida.
- **Registrar clase:** solo hace falta guardar. Si se cierra a la mitad, queda un borrador en el dispositivo.
- **Repaso espaciado:** cada técnica vuelve a 1, 3, 7, 16, 35 y 90 días, en tandas de tres (`src/lib/review.ts`).
- **Cuaderno:** biblioteca, técnicas propias y tips; la búsqueda también mira los tips.
- **Mapa y técnicas animadas:** 20 fundamentos dibujados con maniquíes (`src/data/scenes.ts`), y de cada técnica, de dónde sale y a dónde llega (`src/data/links.ts`).
- **Comida:** proteína, verdura y agua, sin contar calorías. Meta de proteína de 1,6 g/kg.
- **Camino:** el cinturón suma una puntada por clase. Una técnica cuenta como dominada si el alumno la marca "Me sale en rolling" o si un profesor la valida.
- **Sin señal:** la app abre y guarda en el dispositivo, y sincroniza al volver la conexión.
- **Roles:** todos nacen como `alumno`; el profesor valida técnicas y ve perfiles y clases, nunca el cuaderno, la comida ni el peso.

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # completa los valores
npm run dev                  # http://localhost:3000 (usa los datos reales de Firebase)
```

Para trabajar sin tocar datos reales (requiere Java 11 o superior):

```bash
npm run emu       # emuladores de Auth y Firestore
npm run dev:emu   # en otra terminal
```

Otros comandos: `npm test` (lógica), `npm run test:rules` (reglas de seguridad), `npm run build:demo` (demo en un solo HTML, `dist-demo/index.html`).

### 1. Firebase
1. En la consola de Firebase → **Authentication → Sign-in method**: habilita *Correo/contraseña* y *Google*.
2. **Authentication → Settings → Authorized domains**: añade `rolobjj.netlify.app` (y tu dominio propio, si lo hay). Sin esto el login falla en producción.
3. Publica las reglas y los índices **antes** de desplegar la web; sin las reglas nuevas, el cuaderno, la comida y los ajustes no se guardan:
   ```bash
   npm i -g firebase-tools
   firebase deploy --only firestore
   ```
   (`firebase.json` ya apunta a la base de datos `ai-studio-rolobjjtracker-…`.)
4. **Hacer profesor a alguien:** crea su cuenta en la app y, en Firestore → `users/{uid}`, cambia el campo `role` a `profesor`. Los clientes no pueden cambiar su propio rol (lo impiden las reglas).

> La `apiKey` de `firebase-applet-config.json` es pública por diseño. Lo que protege los datos son `firestore.rules` y los dominios autorizados.

### 2. Variables de entorno del servidor (Netlify → Site settings → Environment variables)
| Variable | Para qué |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | JSON de una cuenta de servicio (Firebase → Configuración → Cuentas de servicio). Permite a la API leer Firestore. |
| `GEMINI_API_KEY` | Análisis con IA (opcional; sin ella la API responde 503). |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Alertas al profesor (opcional). |

### 3. Despliegue
- **Netlify** (`netlify.toml` incluido): compila con `npm run build:netlify` (web + función precompilada en `netlify/functions/api.cjs`) y sirve `/api/*` con esa función.
- **Cloud Run / Render / Railway:** `npm run build && npm start` (Express sirve `dist/` y `/api`).

El recorrido de pantallas y el sistema de movimiento están en [docs/diseno.md](docs/diseno.md).

## Datos en Firestore
```
users/{uid}                    perfil, cinturón, clases previas
users/{uid}/sessions/{id}      clases
users/{uid}/techniques/{id}    tips, nivel y próximo repaso   (solo el dueño)
users/{uid}/nutrition/{fecha}  hábitos y sueño                (solo el dueño)
users/{uid}/private/settings   días de entrenamiento y peso   (solo el dueño)
validations, classes, alerts   uso del profesor
rateLimits                     uso del servidor
```

## Seguridad
- Toda la API, salvo `/api/health`, exige sesión. Las alertas solo las ven los profesores.
- El análisis de ritmo envía a la IA solo números. "Sacar técnicas y tips" envía el texto de esa clase, únicamente al tocar el botón.
- Límites por usuario: 5 análisis por hora y 20 ordenados por día, compartidos entre instancias mediante Firestore.

## Pendiente
- Las academias (`src/data/academies.ts`) cubren Chile y se mantienen a mano; faltan Arica, Atacama, Los Ríos y Aysén.
- Antes de abrirla a otras personas: política de privacidad revisada, borrado de cuenta desde la app y roles por academia (hoy un profesor ve a todos los alumnos).
