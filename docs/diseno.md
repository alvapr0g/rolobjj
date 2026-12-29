# ROLO: experiencia y movimiento

ROLO es para alguien que entrena, se distrae con facilidad y quiere recordar. Cada pantalla propone una sola acción principal.

## Mundo visual

ROLO se ve como una serie de animación que pasa en un tatami frente a la cordillera. Tú vas de kimono azul y el rival de blanco, con tinta oscura, color plano y una sola sombra por color. Títulos en Dela Gothic One, lectura en Archivo.

- **Cielo:** la cabecera de cada pantalla muestra la misma cordillera y cambia con la hora: día, tarde o noche.
- **Personaje:** en Hoy espera sentado si descansas, en guardia si entrenas y con el puño arriba si ya fuiste.
- **Líneas de velocidad:** salen solo mientras la técnica viaja de una clave a la siguiente.
- **Dibujo:** todo es SVG generado por código (`Figure.tsx`, `Scenery.tsx`). Los pasos siguen en `src/data/scenes.ts`; cambiar el dibujo no los toca.

## Navegación

| Lugar | Pregunta que responde | Acción principal |
|---|---|---|
| Portada (sin sesión) | ¿Qué es esto y me sirve? | Crear mi bitácora |
| Hoy | ¿Qué hago ahora? | Registrar clase o repasar |
| Cuaderno, Lista | ¿Cómo era esa técnica? | Abrir la técnica |
| Cuaderno, Mapa | Estoy aquí, ¿qué puedo hacer? | Elegir la siguiente técnica |
| Comida | ¿Voy bien hoy? | Tocar + |
| Camino | ¿Cuánto he avanzado? | Ver qué falta |
| Perfil | Mis datos y mis días | Guardar |

En el teléfono el menú va abajo, con Registrar al centro, al alcance del pulgar. En el computador pasa a la izquierda. Las tareas cortas (registrar, ver una técnica, entrar) abren un panel: pantalla completa en el teléfono, ventana en el computador.

## Portada, sección por sección

| Sección | Propósito | Lo que domina | Interacción | Paso a la siguiente |
|---|---|---|---|---|
| Inicio | Prometer una cosa: no olvidar | El titular; al lado, una técnica en movimiento | Crear cuenta, pausar la animación | El cinturón asoma al pie y se desliza al bajar |
| Tres momentos | Explicar el ciclo anotar, repasar, avanzar | Una pieza real de la app por paso | Ninguna, se lee | Termina en el cinturón; lo siguiente es probar |
| Pruébalo | Demostrar con el producto | El dibujo grande | Elegir posición y encadenar técnicas | Fondo distinto que marca el cambio de tema |
| Comida y privacidad | Resolver dudas | Dos textos cortos | Abrir cómo se usan los datos | Prepara la decisión |
| Cierre | Decidir | Un bloque de color con un botón | Crear cuenta | Pie de página |

No hay testimonios porque todavía no existen. En su lugar, el mapa se puede usar sin cuenta. Cuando haya opiniones reales, van después de "Pruébalo".

El formulario de acceso pide lo mínimo, muestra los errores junto al botón y permite ver la contraseña.

## Movimiento

Regla: algo se mueve si enseña una técnica, muestra qué cambió o de dónde viene una pantalla.

| Nombre | Valor | Uso |
|---|---|---|
| `--fast` | 140 ms | Presionar, pasar el cursor, salir |
| `--base` | 260 ms | Entradas, cambio de pantalla |
| `--slow` | 620 ms | Barras y puntadas |
| `--out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Todo lo que llega |
| `--in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Lo que viaja de un lugar a otro |

- **Carga:** el cinturón se cose de izquierda a derecha y luego se ajustan los grados. Ocurre una vez por visita; después solo se cose la puntada nueva. En la portada, el titular sube línea por línea.
- **Cambio de pantalla:** el contenido avanza en el sentido del menú. El cinturón es el mismo objeto en Hoy y en Camino, así que viaja entre ambos.
- **Al bajar:** solo en la portada. Los pasos aparecen y el cinturón se desliza, el único efecto de parallax.
- **Técnicas:** un segundo por movimiento y casi un segundo de pausa en cada clave. Se puede pausar, saltar a una clave o arrastrar a mano.
- **Cursor:** las flechas avanzan 4 px y los botones cambian de tono. No hay cursor personalizado: estorba para tocar y leer.
- **Al tocar:** los botones ceden un 3 %, los contadores se llenan, los paneles salen por donde entraron.
- **Movimiento reducido:** si el sistema lo pide, no hay animaciones automáticas y las técnicas se ven clave por clave.

Rendimiento: se animan casi siempre `transform` y `opacity`, no se agregó ninguna librería y los dibujos son SVG generados por código.

## Dibujar una técnica

Cada cuadro guarda cadera, ángulo del torso, manos y pies de las dos personas; codos y rodillas se calculan (`src/lib/figure.ts`). Una secuencia lleva el cuadro inicial más uno por cada clave de la técnica. `npm test` revisa que ningún cuadro, ni los intermedios, salga del lienzo o atraviese el suelo.
