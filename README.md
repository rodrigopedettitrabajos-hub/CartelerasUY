# buscamoviecine

Buscador de películas en Movie (Montevideo): muestra en qué días y funciones de [movie.com.uy](https://www.movie.com.uy/home) hay lugar para tu forma de pago, tipo de sala y cantidad de entradas, y cuáles son los mejores asientos libres de cada sala.

> Herramienta personal, no oficial de Movie. No compra nada: para comprar, cada función tiene un enlace a la web oficial.

## Cómo usarlo

**En línea:** https://rodrigopedettitrabajos-hub.github.io/buscamoviecine/ (funciona también en el celular).

**Sin internet de por medio:** abrí **`movie-buscador.html`** con doble clic en cualquier navegador (Chrome, Edge, Firefox). No hay que instalar nada: los datos se piden en vivo a la web de Movie.

La primera vez, un **tutorial guiado** muestra cada parte de la página (avanza solo y se puede saltar; el botón **?** lo vuelve a mostrar). Después se abre un asistente de cinco pasos:

1. **Buscá tu peli**
2. **Elegí la fecha**: Hoy, Mañana, Este finde, Toda la cartelera o fechas a elección.
3. **¿Cuántos van y dónde?**: cantidad de entradas y complejo.
4. **¿Qué sala y cómo pagás?** (opcional): tipo de sala, idioma y formas de pago.
5. **¿Contamos los asientos?**

Después todo se ajusta desde el panel.

La guía completa, con capturas, está en **`Buscador Movie - Como funciona.pdf`**.

## Qué hace

- **Funciones:** filtra por **fecha**, **complejo**, **tipo de sala** (2D, 3D, 4D, Infinity Vision, VIP), **idioma** y **forma de pago**, teniendo en cuenta el tope de entradas de cada promo.
- **Vistas:** muestra los resultados **Por complejo**, **Por día** o como **Ranking**.
- **Conteo de asientos:** cuenta los asientos de cada función y cuántos están en la **zona ideal** de la sala (centro, a unos dos tercios de la pantalla).
- **Mejor lugar:** indica el mejor lugar para tu grupo, con fila y asientos.
- **Mapa de la sala:** abre el mapa de cada función, con libres, ocupados, zona ideal, silla de ruedas y acompañante.
- **Tiempo de gracia:** guarda lo ya pedido en el navegador durante un tiempo (30 min las funciones, 10 min los asientos).

### Cómo se cuentan los asientos

El conteo hace lo mismo que la web cuando tocás "Siguiente": abre una compra de 1 entrada, lee la sala y **la cancela enseguida**. Va de a una función por vez, así que nunca hay más de una entrada retenida, y solo por un segundo o dos. No se paga nada.

## Archivos

| Archivo | Qué es |
|---|---|
| `movie-buscador.html` | El buscador completo, en un solo archivo, sin dependencias. |
| `index.html` | Redirige al buscador (para la dirección corta de GitHub Pages). |
| `test-core.mjs` | Tests de la lógica (filtros, zonas de la sala, mejor bloque, tipos de sala). |
| `CHANGELOG.md` | Historial de versiones. |
| `Buscador Movie - Como funciona.pdf` | Guía de uso con capturas. |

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

## Completar en Movie (extensión, solo computadora)
`Completar-en-Movie-extension.zip` (el código está en `extension/`). Se instala una vez: descomprimir, abrir `chrome://extensions`, prender el Modo de desarrollador y tocar "Cargar descomprimida". Con la extensión instalada, **Continuar en Movie** abre la película con complejo, día, hora, forma de pago y entradas ya marcados. Nunca compra ni paga. En el celular no aplica: los navegadores del celular no aceptan extensiones de este tipo.

## Life Cinemas
Arriba de la lista de películas se elige la cadena: Movie, Life Cinemas o Grupocine. Life no deja que otra página lea su cartelera, así que se lee a través de un intermediario propio en Cloudflare Workers (`life-buscador.aukan3d.workers.dev`; código en `intermediario-life/worker.js`). Solo reenvía la cartelera y los complejos; no compra ni guarda nada. Cada función de Life ya trae cuántos lugares quedan.

## Grupocine
Tercera cadena. Su API (`grupocine.com.uy/api`) deja leer desde otras páginas, así que se consulta directo. Los mapas de sala se leen sin abrir compras.


## Instalarlo como app
En Android, abrí la página en Chrome y tocá **Instalar app** (arriba) o ⋮ → *Instalar app*. Queda con ícono propio y se abre a pantalla completa.
