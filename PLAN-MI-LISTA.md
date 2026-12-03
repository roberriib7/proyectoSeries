# Plan: "Mi lista" (series por ver) + perfil + plan semanal

## Idea
- **Favoritos** = series que ya me gustan.
- **Mi lista** = series que quiero ver. Con ellas se genera un perfil de gustos y un plan semanal para verlas.

Regla: hacerlo simple, con lo que ya usamos (`fetch`, `forEach`, `filter`, `reduce`, `localStorage`, `innerHTML`, funciones de renderizar), pero que se vea muy bien.

## Datos de la API (TVMaze)
- Serie: `https://api.tvmaze.com/shows?page=0` (lo que ya usamos). Cada serie tiene `averageRuntime` (minutos por capítulo).
- Capítulos de una serie: `https://api.tvmaze.com/shows/ID/episodes`. Cada capítulo tiene `season`, `number`, `name` y `runtime`.

---

## Parte 1 — Botón "Mi lista" en la ventana modal
- [x] En la modal ([js/index.js](js/index.js), `renderizarEnVentanaModal`), al lado de la estrella, botón:
  - "+ Mi lista" si no está
  - "✓ En mi lista" si ya está
- [x] Array `miLista` en localStorage (clave `'miLista'`), solo con ids, igual que `favoritos`.
- [x] Función `alternarMiLista(id)`: copia de `alternarFavorito` (añade/quita y devuelve si ha quedado dentro).
- [x] En el listener de clics de la modal: si se pulsa el botón, `alternarMiLista` y cambiar el texto del botón.
- [x] Enlace "Mi lista" en el header (menú de PC y menú de móvil) de **todas** las páginas.

## Parte 2 — Página nueva `milista.html` + `js/milista.js`
Misma estructura que `favoritos.html` (header, título con la raya amarilla, footer, scripts `menu.js` y `milista.js`).
Al cargar: `fetch` de las series → `filter` con los ids de `miLista` → se pinta todo.

### 2A — Tus series
- [x] Mismas tarjetas que en favoritos (copiar `renderizarFavoritos`).
- [x] Botón en cada tarjeta para quitarla de la lista.
- [x] Mensaje si la lista está vacía + botón "Ir al catálogo".

### 2B — Tu perfil de espectador
- [x] Contar géneros con `forEach` y un objeto contador: `{ Drama: 3, Comedy: 1, ... }`.
- [x] Una barra de progreso por género: un div con `style="width: X%"` y fondo amarillo, con el nombre y el %.
- [x] Frase grande con el género que más sale: *"Eres un **60% Drama**"*.
- [x] 3 tarjetas de estadísticas (como las de favoritos):
  - Total de series
  - Nota media
  - Horas totales para verlo todo

### 2C — Plan semanal
- [x] Formulario:
  - `input type="number"`: horas al día
  - 7 checkboxes: L M X J V S D
  - Botón "Generar plan"
- [x] Al pulsar "Generar plan":
  1. Para cada serie de la lista, `fetch` a `/shows/ID/episodes` (bucle `for...of` con `await`).
  2. Juntar todos los capítulos en un array: la **cola**.
  3. Recorrer los días marcados: a cada día meterle capítulos mientras quepan en `horas * 60` minutos, quitándolos de la cola.
  4. Pintar **7 columnas** (una por día). Cada capítulo es una cajita: *"Under the Dome · T1E3 · 60 min"*.
  5. Los días no marcados salen en gris con el texto "Descanso".
- [x] Frase encima del plan: *"Al ritmo de 2h/día terminarás tu lista en **6 semanas**"* = minutos totales / minutos por semana.
- [x] Guardar las horas y los días en localStorage para que el formulario se acuerde.

## Toques visuales (lo que hace que parezca más de lo que es)
- Barras de géneros + frase "Eres un 60% Drama".
- Las 7 columnas del plan; cada serie con un color de borde distinto según su posición en la lista.
- Frase de "terminarás en X semanas".
- Animación `aparecer` (la que ya tenemos) en las tarjetas y en las columnas del plan.
- Modo claro: usar las variables de colores para que también funcione.

## Orden de trabajo
1. Parte 1 (botón + localStorage + enlace en el header)
2. Parte 2A (página y tarjetas)
3. Parte 2B (perfil)
4. Parte 2C (plan semanal)
