# CartelerasUY

Buscador de funciones de cine en Uruguay (Movie, Life Cinemas y Grupocine): muestra en qué días y funciones hay lugar para tu forma de pago, tipo de sala y cantidad de entradas, y cuáles son los mejores asientos libres de cada sala.

> Herramienta personal, no oficial de ningún cine. No compra nada: para comprar, cada función tiene un enlace a la web oficial.

## Cómo usarlo

**En línea:** https://cartelerasuy.pages.dev/ (funciona también en el celular). La dirección anterior, https://rodrigopedettitrabajos-hub.github.io/CartelerasUY/, sigue andando y avisa de la mudanza. Las dos se publican solas con cada cambio en `main`: Cloudflare Pages (proyecto `cartelerasuy`, sin compilación, sin versiones de prueba por rama) y GitHub Pages. `_headers` y `404.html` son para Cloudflare.

**Sin internet de por medio:** abrí **`movie-buscador.html`** con doble clic en cualquier navegador (Chrome, Edge, Firefox). No hay que instalar nada: los datos se piden en vivo a la web de Movie.

El botón **?** abre un **tutorial guiado** que muestra cada parte de la página (avanza solo y se puede saltar). Al entrar se abre un asistente (salvo que marques "No mostrar al entrar"), que primero pregunta en qué cine y si ya sabés qué ver. **No sé qué ver** muestra todas las películas de un día; **Próximos estrenos** muestra lo que anuncia el cine, por fecha (también está como pestaña al lado de "En cartelera"); **Busco una película** sigue en cinco pasos:

1. **Buscá tu peli**
2. **Elegí la fecha**: Hoy, Mañana, Este finde, Toda la semana o fechas a elección.
3. **¿Cuántos van y dónde?**: cantidad de entradas y complejo.
4. **¿Qué sala y cómo pagás?** (opcional): tipo de sala, idioma y formas de pago.
5. **¿Contamos los asientos?**

Después todo se ajusta desde el panel.

## Qué hace

- **Funciones:** filtra por **fecha**, **complejo**, **tipo de sala** (2D, 3D, 4D, Infinity Vision, VIP), **idioma** y **forma de pago**, teniendo en cuenta el tope de entradas de cada promo.
- **Vistas:** muestra los resultados **Por complejo**, **Por día** o como **Ranking**.
- **Conteo de asientos:** cuenta los asientos de cada función y cuántos están en la **zona ideal** de la sala (centro, a unos dos tercios de la pantalla).
- **Mejor lugar:** indica el mejor lugar para tu grupo, con fila y asientos.
- **Mapa de la sala:** abre el mapa de cada función, con libres, ocupados, zona ideal, silla de ruedas y acompañante.
- **Tiempo de gracia:** guarda lo ya pedido en el navegador durante un tiempo (30 min las funciones, 10 min los asientos). En Movie, las formas de pago de cada función se guardan 3 horas dentro del día (el día arranca a las 10:00), así las búsquedas siguientes solo piden lo nuevo.

### Cómo se cuentan los asientos

El conteo hace lo mismo que la web cuando tocás "Siguiente": abre una compra de 1 entrada, lee la sala y **la cancela enseguida**. Va de a una función por vez, así que nunca hay más de una entrada retenida, y solo por un segundo o dos. No se paga nada. Esta regla tiene su propia prueba en `test-core.mjs`.

## Archivos

| Archivo | Qué es |
|---|---|
| `movie-buscador.html` | El buscador completo, en un solo archivo, sin dependencias. |
| `index.html` | Redirige al buscador (para la dirección corta de GitHub Pages). |
| `test-core.mjs` | Tests de la lógica (filtros, zonas de la sala, mejor bloque, tipos de sala, mapa de Life y la regla de una sola compra abierta en Movie). Corren solos en GitHub con cada cambio. |
| `puntajes.mjs` | Busca los puntajes de IMDb, Letterboxd y Rotten Tomatoes. Lo corre GitHub una vez por día y guarda el resultado en la rama `datos`. |
| `fixtures/` | Datos reales de prueba (un mapa de sala de Life). |
| `intermediario-life/worker.js` | Código del intermediario de Life en Cloudflare. |
| `CHANGELOG.md` | Historial de versiones. |

## Tests

Con [Node.js](https://nodejs.org/) instalado:

```bash
node test-core.mjs
```

## Versiones

La versión actual se ve al lado del título del buscador y está en `<meta name="version">` dentro del HTML. Para publicar una nueva:

1. Cambiá ese número.
2. Anotá los cambios en `CHANGELOG.md`.
3. Corré los tests.

Formato: `MAYOR.MENOR.ARREGLO`.

## CartelerasUY – Completar (extensión, solo computadora)
Se instala con un clic desde la Chrome Web Store (publicada como "no listada": solo se llega con el enlace): https://chromewebstore.google.com/detail/hlokpnhinoiikkkcfcikcpmlnjolncbf . El código está en `extension/`. Alternativa sin la tienda: `CartelerasUY-Completar.zip` → descomprimir, abrir `chrome://extensions`, prender el Modo de desarrollador y tocar "Cargar descomprimida". Con la extensión instalada, **Continuar en Movie** abre la película con complejo, día, hora, forma de pago y entradas ya marcados. Nunca compra ni paga. En el celular no aplica: los navegadores del celular no aceptan extensiones de este tipo.

## Life Cinemas
Arriba de la lista de películas se elige la cadena: Movie, Life Cinemas o Grupocine. Life no deja que otra página lea su cartelera, así que se lee a través de un intermediario propio en Cloudflare Workers (`life-buscador.aukan3d.workers.dev`; código en `intermediario-life/worker.js`). Solo reenvía la cartelera, los complejos y el mapa de cada sala (lecturas públicas, las mismas que usa la web de Life); no compra ni guarda nada. Los mapas se leen de a 3 para no cargar a Life. Si el intermediario no deja leer mapas, Life muestra solo libres y totales.

## Grupocine
Tercera cadena. Su API (`grupocine.com.uy/api`) deja leer desde otras páginas, así que se consulta directo. Los mapas de sala se leen sin abrir compras.


## Puntajes
`.github/workflows/puntajes.yml` corre todos los días a las 6:20 y también a mano (Actions → puntajes → *Run workflow*). Necesita dos claves gratuitas guardadas como *secrets* del repo: `OMDB_KEY` (omdbapi.com) y `TMDB_KEY` (themoviedb.org). Con una tercera, `MDBLIST_KEY` (mdblist.com, 1.000 consultas por día), se suman el puntaje del público de Rotten Tomatoes y el de Letterboxd. Los estrenos que OMDb todavía no tiene se completan con el archivo diario de IMDb y con Wikipedia/Wikidata, que no piden clave. Sin las claves no falla: la página se ve sin puntajes. Es para uso personal y no comercial; para otro uso hay que pedir permiso a IMDb y Rotten Tomatoes.

## Instalarlo como app
En Android, abrí la página en Chrome y tocá **Instalar app** (arriba) o ⋮ → *Instalar app*. Queda con ícono propio y se abre a pantalla completa.
