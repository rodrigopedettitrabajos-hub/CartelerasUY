# Buscador Movie · Changelog

La versión se ve al lado del título del buscador. Para publicar una nueva:
1. Cambiá el número en `<meta name="version" content="...">` dentro de `movie-buscador.html`.
2. Anotá los cambios acá arriba de todo.
3. Corré `node test-core.mjs`.

Formato: `MAYOR.MENOR.ARREGLO` — MAYOR si cambia la forma de usarlo, MENOR si suma algo, ARREGLO si solo corrige.

## 2.46.0 — 2026-12-27
Seis arreglos de diseño:
- El nombre del logo va en un solo color, el del cine elegido (antes la "Y" tenía franjas en degradé). El balde de pop sigue igual.
- Sin emojis: los botones del asistente quedan con su dibujo, y el sol, la luna, las tildes y la estrella del mapa son dibujos propios.
- Al compartir el link se ven imagen, título y descripción (`iconos/compartir.png`).
- Los datos separados por puntos medios ahora son frases ("Aventura de 2 h 7 min (127 min), calificada +13").
- Los títulos usan Big Shoulders Display, servida desde `fuentes/` (licencia OFL) y guardada para abrir sin conexión.
- Los grises del texto toman el tono de cada cine, en claro y oscuro (contraste de 5:1 o más).

## 2.45.1 — 2026-12-26
Lo que había quedado sin cubrir en la auditoría:
- Movie: si el navegador rechaza el candado entre pestañas, se usa uno propio. Dos pestañas nunca tienen dos compras de prueba abiertas.
- Un doble clic en "Continuar sin la extensión" ya no cambia la sala de atrás, y un doble toque en Buscar, en el asistente, ya no repite la búsqueda ni tapa la lista.
- El tutorial tiene lugar para mostrar los resultados y la sala en celulares chicos, aunque no hayas buscado nada.
- Las páginas de privacidad y de "no encontrada" se leen mejor con lector de pantalla.

## 2.45.0 — 2026-12-26
Auditoría completa con dos pasadas (39 fallas distintas, todas arregladas):

Movie, nunca más de una compra de prueba abierta:
- La dirección vieja (github.io) ya no lee salas de Movie: avisa y manda a la nueva. Con las dos abiertas a la vez podía haber dos compras.
- Si Movie tarda mucho en abrir una compra, o la página se cierra o se recarga en ese momento, se espera un minuto y se cancela de nuevo antes de abrir otra. El aviso dice que Movie está tardando.
- Con el guardado del navegador lleno se hace lugar para anotar la compra abierta.

Life y Grupocine:
- Nunca más de 3 mapas de Life a la vez, tampoco cuando el mapa llega de a poco. Un mapa cortado o colgado también cuenta para frenar.
- "Life pidió esperar" se dice solo cuando Life lo pidió; si está caído, "Life no está respondiendo".
- Si Grupocine contesta mal, se avisa y se puede reintentar (antes decía que no tenía películas). Un día u hora que no existe no se muestra, tampoco en Movie.
- El intermediario de Life no tira la última lista buena cuando la cartelera llega vacía (hay que volver a publicarlo en Cloudflare).

Uso:
- Un toque en un horario justo al terminar de contar abre la función que estaba en ese lugar; antes se perdía.
- Si no se pudo leer una sala, hay Reintentar y también Continuar.
- Asistente: Reintentar si el cine no responde al entrar; cada paso arranca desde arriba; en el celular lo elegido va en un renglón; en Grupocine los complejos aparecen aunque vayas rápido; en Life no pregunta cómo pagás; un doble toque en Saltar no lo vuelve a abrir.
- El aviso de la extensión y el tutorial no quedan tapados al achicar la ventana.
- Si pasa la medianoche con una sala abierta, se cierra y se dice por qué.
- "¿Qué hay para ver?" vuelve a prender el tipo de sala o idioma apagado, y avisa si la función no acepta tus formas de pago.
- "Torre de los Profesionales" no se corta, Continuar no queda pegado al borde y el tutorial no tapa lo que explica en pantallas chicas.
- La página de privacidad nombra los asientos sugeridos.

## 2.44.0 — 2026-12-26
Mini tutorial en la primera pantalla del asistente:
- Los tres botones van en fila, del mismo tamaño y en este orden: Busco una película, No sé qué ver, Próximos estrenos. Cada uno muestra con un dibujo y sus pasos qué pasa al tocarlo.
- Recuadro nuevo «Cómo ver los mejores asientos»: los tres pasos y qué significa cada marca del mapa.
- En el celular cada botón ocupa un renglón, con el dibujo al costado.

## 2.43.0 — 2026-12-26
- El aviso de que falta la extensión muestra su logo y un dibujo de los dos pasos: elegís acá y la web del cine queda completa. El dibujo usa tu elección de verdad (complejo, día, hora, pago y entradas en Movie; el horario marcado en Life; el mapa de asientos en Grupocine).
- El cartel de arriba también lleva el logo de la extensión.

## 2.42.0 — 2026-12-26
- Si te falta la extensión, al tocar **Continuar en…** aparece un aviso antes de ir al cine: explica por qué hace falta, qué cambia con y sin ella en esa cadena, y deja instalarla o continuar igual. Tiene "No volver a mostrar este aviso".
- No aparece en el celular (ahí no hay extensiones), con la extensión instalada, ni cuando el cine no informó la página de la película (la extensión tampoco podría completarla).

## 2.41.0 — 2026-12-26
**Dirección nueva: https://cartelerasuy.pages.dev/** (Cloudflare Pages). La de GitHub sigue andando y muestra un aviso con la nueva. Las preferencias y la app instalada quedan atadas a cada dirección: en la nueva se eligen e instalan de nuevo.

- App instalada: abre sin conexión también en Cloudflare, que sirve la página sin el ".html".
- Nadie puede mostrar la página adentro de otro sitio: en la dirección nueva lo corta además el servidor (`_headers`).
- El `.zip` de la extensión se baja de la misma dirección en la que estás.

**Intermediario de Life** (`intermediario-life/worker.js`; publicado en Cloudflare el 26/12/2026, versión 0d989008)
- Acepta también la dirección nueva.

**Extensión 1.2.3** (hay que subirla a la Chrome Web Store)
- Reconoce la dirección nueva. Hasta que se actualice, ahí el buscador dice que falta instalarla y la extensión pregunta antes de completar.

## 2.40.2 — 2026-12-24
- **Complejo** ya no se recorta: tiene un renglón entero y **Entradas** va abajo, alineado con "Hasta". Antes "Movie Punta Carretas" se leía "Movie Punta C".
- El desplegable de complejos ya no repite el nombre de la cadena, que está elegida arriba: dice "Punta Carretas", no "Movie Punta Carretas". Igual en «¿Qué hay para ver?».
- «¿Qué hay para ver?» en el celular: Complejo usa el lugar que deja Horario, y en pantallas angostas van uno abajo del otro.
- Notebooks de pantalla baja: el panel va un poco más apretado, así Complejo y Entradas siguen a la vista arriba del botón.

## 2.40.1 — 2026-12-24
Lo que la auditoría de la 2.39.0 había dejado sin hacer o a medias.

- Life: después de que Life pide esperar, ya no sale ni un mapa más (salía uno de los que estaban en la cola).
- Celulares de 320 px: la cabecera pasa de 3 renglones a 2 (Actualizar va al lado de "N películas · actualizado…"). En los demás celulares, el botón de tema y Actualizar miden 44 px de ancho donde hay lugar; también los atajos de fecha ("Hoy") y el botón de buscar.
- Mapa de Life que no se puede leer: aviso rojo con ícono, como los demás errores (antes iba en una caja gris).
- Los avisos de los resultados también se le dicen a quien usa lector de pantalla.
- Detalles parejos: tiras y pestañas con el mismo radio que campos y botones; la sala al costado, el espacio "Acá se abre la sala" y el cartel de la extensión con el mismo radio que los paneles; la tira "Ranking / Por complejo / Por día" y "Contar asientos" con la misma altura; el enlace a la web del cine igual en Próximos estrenos que en los resultados (con flecha); los afiches arrancan alineados con el resto del panel.
- Limpieza (no cambia lo que se ve): el "dejar la búsqueda en cero" estaba copiado en cuatro lugares y ahora es una sola función; una ayuda de fecha y un texto repetidos quedaron una sola vez; el enlace a Grupocine ya no lleva dos datos que nadie leía.
- Pruebas: el lector de mapas de Life (nunca más de 3 a la vez, freno de 30 segundos) pasó al núcleo y ahora lo prueba GitHub en cada cambio.

**Intermediario de Life** (`intermediario-life/worker.js`; publicado en Cloudflare el 24/12/2026, versión 76d2baa9)
- Si la cartelera de Life falla una vez, los mapas siguen saliendo con la última lista buena (hasta 10 minutos) en vez de contestar error a todos. Tras una falla no insiste por 20 segundos.

**Extensión 1.2.2** (hay que subirla a la Chrome Web Store; reemplaza a la 1.2.1, que no llegó a subirse)
- Movie usa las mismas ayudas que Life y Grupocine (cartel, lectura de la elección y pregunta "¿Completar?"): estaban escritas dos veces.

## 2.40.0 — 2026-12-24
Auditoría completa (código, seguridad y diseño) y pruebas "a romper" con varios agentes sobre cines falsos. Todo lo encontrado, arreglado:

**Movie: nunca dos compras de prueba**
- La compra de prueba se anota **al abrirla** (antes, recién si fallaba la cancelación): si la pestaña se cierra o se cuelga con una abierta, la siguiente la cancela antes de abrir otra.
- Navegadores sin candado entre pestañas (iPhone viejo): ahora hay uno propio, guardado en el navegador. Y si el candado del navegador falla, se sigue con la cola de la pestaña.
- Una respuesta "200" de Movie que no confirma la cancelación ya no cuenta como cancelada.
- La búsqueda de Movie ya no lista (ni cuenta) funciones que empezaron hace más de 10 minutos, igual que Life y Grupocine.
- Si Movie no contesta las formas de pago, se corta a las 8 fallas seguidas en vez de pedir una por función (eran más de 200 consultas).

**Datos guardados y datos raros**
- Lo guardado en el navegador (funciones, asientos, formas de pago, carteleras, compra abierta) se usa solo si tiene la forma esperada y su hora no está en el futuro. Un dato roto o cambiado a mano ya no se dibuja tal cual ni traba la página.
- Un dato roto de un cine (fecha imposible, horario sin forma, texto donde va un número, 400.000 columnas en una sala) descarta solo esa función o esa sala, no toda la lista.
- Los errores se muestran con palabras propias ("no respondió a tiempo", "el cine está con problemas"): nunca el error técnico del navegador ni lo que mande el servidor.
- Palabras larguísimas sin espacios se cortan dentro de su caja.

**Fechas y hora**
- "Hoy" es el día de Uruguay aunque el aparato tenga otra zona horaria.
- Con la página abierta, cada 30 segundos salen de la lista las funciones que ya empezaron; al pasar la medianoche se corren solos "Hoy", los 7 días y "Faltan N días".

**Asistente**
- Se abre a los 1,5 segundos aunque el cine tarde en contestar, y dice "Cargando" (no "No pude leer") mientras espera.
- Grupocine: si la película elegida sale de la cartelera mientras el asistente está abierto, avisa y pide elegir otra (antes buscaba **otra película** sin decir nada).
- Ya no trae las funciones de la última película por abrirse solo: recién al elegirla.
- Si el cine no respondió, lo dice (antes: "Ninguna película coincide con eso"). El buscador de películas ignora tildes.
- El avance "Cargando datos… 112 de 112" ya no queda escrito sobre otra película.

**Avisos con fuerza**
- Salas que no se pudieron leer: recuadro rojo con **Reintentar** (antes, "15 sin datos" en gris).
- "Frené el conteo" se ve siempre, también con una mejor opción a la vista.
- Cartelera caída o cargando: el aviso va donde van los afiches (en el celular antes no se veía).
- "¿Qué hay para ver?": si falla, recuadro con Reintentar; con la cartelera de emergencia de Movie ya no dice "No hay funciones".
- Sala de una función que no se vende por la web: lo dice. Sala que tarda: explica la espera.
- Life: una mala racha de mapas ya no los apaga hasta recargar; con 429 o errores seguidos espera 30 segundos en vez de insistir.

**Diseño (auditoría: 15/20)**
- Bordes de los campos con contraste 3:1; foco visible en + y − de Life; pestaña elegida visible en Life claro; asiento ocupado, acompañante, barra de ideales y texto de ayuda con el contraste mínimo en modo claro.
- Celular: todo lo que se toca mide al menos 44 px; los filtros ya no saltan cuando llegan los afiches.
- Notebook: al escribir, el buscador de películas usa todo el renglón.
- Life en lista angosta: "107 libres de 177" en un mismo renglón. Al buscar con Enter el foco sigue a la pestaña nueva.
- Tutorial: Escape y las flechas andan después de un clic afuera; al cerrarlo quedás donde estabas (pestaña y paso); si se achica la ventana vuelve a marcar algo que se ve.

**Extensión 1.2.1** (no se subió a la tienda: la reemplaza la 1.2.2)
- Elige la función del formato exacto ("2D Esp" no es "2D Esp VIP") y, si a esa hora quedó otra sala, lo avisa en vez de decir "Listo".
- La cantidad de entradas espera a que el número cambie y avisa si quedó de más o de menos.
- Recargar la página de Movie no vuelve a completar todo; una elección de un día que ya pasó no se completa.
- Life pregunta antes de marcar si no se llegó desde CartelerasUY, y vuelve a marcar si Life redibuja los horarios.
- Grupocine: aviso "Buscando tu función…", límite de 8 segundos y más cuidado con el carrito. Se saca la dirección vieja `/buscamoviecine/`.

**Puntajes y app instalada**
- `puntajes.mjs`: los títulos no pueden colarse como órdenes en el registro de GitHub; topes de tamaño y de cantidad; si TMDB no encuentra ninguna película no se borran los puntajes que había; MDBList caído ya no agota los 10 minutos; sin fecha de estreno ya no es "1970".
- `sw.js`: sin conexión, la página de privacidad ya no muestra el buscador; al actualizarse borra solo sus propias versiones guardadas.
- Pruebas nuevas en `test-core.mjs` para todo lo anterior que es regla.

**Segunda vuelta de pruebas** (seis agentes volvieron a probar los arreglos antes de publicar; lo que encontraron también quedó arreglado)
- Una búsqueda guardada con salas contadas se recupera al recargar (un arreglo de la primera vuelta la borraba, y en Movie obligaba a repetir las compras de prueba). Una sala guardada rota se saltea sola, sin tirar las demás.
- Al cerrarse, una pestaña cancela solo la compra de prueba que abrió ella, no la que está usando otra pestaña.
- El corte de formas de pago de Movie es por búsqueda (una búsqueda vieja que sigue fallando ya no deja a la nueva sin formas de pago). Una respuesta rara ({} o vacía) cuenta como falla, con aviso y Reintentar.
- Life: el freno de 30 segundos también vale cuando el mapa no contesta o se cuelga, y no se borra con Actualizar ni con otra búsqueda. Reintentar dice cuánto falta en vez de no hacer nada.
- Cuando una función empieza y sale de la lista, quedás en la página en que estabas (volvía a la página 1). Pasada la medianoche la semana sigue teniendo 7 días.
- Aviso de salas sin leer: las funciones de Movie sin entrada común se avisan aparte (reintentar no las arregla). "Frené el conteo" se borra cuando el conteo siguiente sale bien.
- Asistente: ya no queda trabado en "Cargando la cartelera…" al cambiar de cine y tocar Siguiente; al cambiar de cine en la primera pregunta dice "Cargando"; cambiar de cine muchas veces no te saca de la lista de películas.
- Próximos estrenos conserva lo que escribiste en el buscador cuando llega la cartelera o se cierra el tutorial. Escribir mientras carga la cartelera muestra "Cargando", no "Ninguna película coincide".
- Lista en pantalla angosta: "Montevideo Shopping" y "Nuevocentro" entran enteros; Life muestra "140 libres de 177"; "✓ Grupocine" entero en celulares de 360 px; el resumen del asistente va en un renglón.
- Datos raros: el día de la función nunca dice "undefined"; nombres de complejo, sala o forma de pago que no son texto quedan vacíos (no "[object Object]"); horas y fechas imposibles guardadas se descartan; nunca "Infinity libres"; un afiche que no es una dirección https no se pone en la página.
- Ficha del afiche en ventanas angostas y bajas: va al costado y se angosta para entrar, nunca encima. Tutorial: el recuadro sigue al botón cuando se cambia el tamaño de la ventana y vuelve a mirar que lo marcado esté en pantalla.
- «¿Qué hay para ver?» tocado mientras carga la cartelera: dice "Cargando" y se abre sola cuando llega (antes no pasaba nada).
- Extensión: acepta días como "24/12" y complejos con "&" o "/"; "4D E-Motion" ya no da un "Ojo" falso; avisa si la función elegida es VIP (u otra sala especial) y no la pediste; en Life no muestra un error cuando tocás la función marcada; el carrito vacío de Grupocine se reconoce en más formas.
- Puntajes: si de golpe se pierde más de la mitad de las películas que ya tenían puntaje, queda lo anterior; una parte de Wikipedia que falla no tira las demás. Si los servicios se cuelgan, corta a los 5 minutos y queda lo anterior (antes lo cortaba GitHub a los 10, sin explicación). La duración siempre se guarda como número.
- Extensión: no acepta fechas a más de 60 días.
- Prueba nueva: la página no puede usar nada del núcleo que el núcleo no le pase (así se coló el primer error de esta lista).

## 2.39.0 — 2026-12-23
- Pestaña **Próximos estrenos** al lado de "En cartelera": lo que anuncia cada cine, ordenado por fecha de estreno, con cuántos días faltan, de qué trata y enlace a la web del cine. Si un estreno ya tiene funciones publicadas, un botón lleva a buscarlas.
- El asistente suma la opción **Próximos estrenos** en la primera pregunta, y el tutorial la explica.
- Notebooks: "Buscar película" y "¿Qué hay para ver?" van en un solo renglón, así Complejo y Entradas siguen a la vista.
- Pruebas nuevas en `test-core.mjs`.

## 2.38.0 — 2026-12-23
- Puntaje de **Letterboxd** (sobre 5) junto a los otros, con su ícono y enlace a la película. Sale de MDBList, con la misma clave.

## 2.37.0 — 2026-12-23
- Rotten Tomatoes: se muestran las dos notas, la de **críticas** (tomate o mancha) y la del **público** (balde de pop, parado desde 60 % o volcado si es menos). La del público sale de MDBList, con la clave `MDBLIST_KEY`; sin ella se ve solo la de críticas.

## 2.36.3 — 2026-12-23
- Puntajes: los estrenos ya muestran su nota. OMDb demora en cargarlas, así que lo que le falta se toma del archivo diario de IMDb y, para Rotten Tomatoes, de Wikipedia o Wikidata.
- La nota de Rotten Tomatoes abre la página de la película (antes, el buscador del sitio).

## 2.36.2 — 2026-12-23
- Ficha: las calificaciones van abajo de los complejos, cada una con su ícono (cartel de IMDb; tomate rojo desde 60 % o mancha verde si es menos, para Rotten Tomatoes). Los mismos íconos en los resultados y en "¿Qué hay para ver?".
- Ficha: después de desplazar los afiches vuelve a aparecer con solo mover el mouse.

## 2.36.1 — 2026-12-23
- Puntajes: se compara también cuánto dura la película. "La casa" (Life) mostraba la nota de otra con el mismo nombre. Además encuentra las de título muy común, como "King".
- Life: si no se encuentra la duración, se calcula con la hora de fin de sus funciones y dice "aprox.".

## 2.36.0 — 2026-12-23
- Puntajes de **IMDb** y **Rotten Tomatoes** en la ficha del afiche, en los resultados y en "¿Qué hay para ver?" (ahí cada nota lleva a su sitio). Si una película no se encuentra con seguridad, no se muestra nada; si se encontró pero nadie la puntuó, dice "Todavía sin nota".
- Los busca GitHub una vez por día (`puntajes.mjs` y `.github/workflows/puntajes.yml`) y los deja en la rama `datos`: la página solo lee ese archivo y los visitantes no consultan a esos servicios.
- Life: cuando la película se encuentra, también se muestra la duración, que Life no publica.
- Aviso, privacidad y README al día. Pruebas nuevas en `test-core.mjs`.

## 2.35.0 — 2026-12-23
- Panel de la izquierda: al dejar el mouse sobre un afiche (o llegar con el teclado) aparece una ficha con duración, género, calificación, dirección, complejos y de qué trata. Life solo publica género y complejos: ahí se avisa que no da la duración. No hace consultas nuevas a los cines.
- La duración se ve en horas y minutos, y también en minutos: "2 h 55 min (175 min)". Igual en los resultados y en "¿Qué hay para ver?".
- El tutorial lo cuenta.

## 2.34.2 — 2026-12-21
- Tutorial al día: explica qué son los "ideales", el botón **Reintentar** cuando un cine no responde, el botón **Continuar** de la sala, que "¿Qué hay para ver?" pasa a mañana si hoy ya no quedan funciones y que la extensión también se instala desde la sala. El paso "La sala" ahora también sale en el celular.
- README: cómo se abren hoy el tutorial y el asistente.

## 2.34.1 — 2026-12-21
- Computadora: el espacio de la sala vuelve a verse siempre a la derecha, antes de tocar un horario, y explica para qué es. En la 2.34.0 aparecía recién al abrir una sala.

## 2.34.0 — 2026-12-21
Arreglos de la auditoría visual y de código de la 2.33.0.
- Computadora: al abrir una sala, **Continuar** queda siempre a la vista (con el cartel de la extensión arriba se salía de la pantalla).
- Notebooks: el cartel de la extensión ocupa una sola línea y los afiches del panel son más bajos, así Complejo y Entradas se ven al entrar (antes los tapaba el botón).
- "¿Qué hay para ver?": si hoy ya no quedan funciones, pasa sola a mañana y lo avisa. Si volvés a tocar Hoy, hay un botón para ver las de mañana.
- Resultados: la lista usa todo el ancho hasta que abrís una sala, y se ven más funciones sin bajar. Al abrirla, el horario que tocaste queda en su lugar.
- Panel: los nombres de las películas van en dos líneas.
- Textos: se explica qué son los "ideales"; "Formas de pago que sirven en todas"; lugares para silla de ruedas y acompañante con palabras; en Life, "asientos 3 y 1, juntos".
- El cartel de la extensión ya no se repite en el asistente: queda arriba de la página, y en la sala, al lado de Continuar, hay un enlace para instalarla (ahora también en Life).
- Asientos: si abrís una sala cuando lo contado ya venció (10 minutos), la lista lo borra y avisa en el momento. Los totales de arriba también se actualizan al abrir una sala.
- Movie: si una compra de prueba no se puede cancelar, el freno dura como mucho 15 minutos también en la pestaña que la abrió (antes había que recargar).
- "No respondió" sale solo si el complejo no contestó nada; si faltó alguna película dice "Lista incompleta en…". Grupocine vuelve a pedir solo lo que falló.
- Fechas: si el día elegido cae entre dos días con funciones, también se avisa y se muestran todos. Al cambiar de complejo vuelven las fechas que habías pedido.
- Pruebas nuevas en `test-core.mjs`.

## 2.33.0 — 2026-12-21
- Sorpresa en el logo: al tocar el balde de pop, el pop baja un bocado y caen migas. Al cuarto queda vacío y a los 2 segundos se llena solo. Anda también en el asistente. Con "reducir movimiento" activado en el equipo, el pop baja sin animación ni migas.

## 2.32.1 — 2026-12-21
- El botón **?** (tutorial) queda al lado del cartel "¿Es tu primera vez? Probá el tutorial →": antes la flecha apuntaba al botón de claro/oscuro.

## 2.32.0 — 2026-12-21
Arreglos de la auditoría de la 2.31.1.
- Notebooks: los afiches ya no tapan las pestañas Cuándo / Sala / Pago. Si la pantalla es baja se ve una fila entera, el panel se desplaza adentro y el botón para seguir queda siempre a la vista.
- Grupocine: **Actualizar** vuelve a pedir las funciones (antes podía mostrar las guardadas hace hasta 15 minutos).
- Si un complejo no responde, un aviso lo dice con su nombre y un botón **Reintentar**, en la búsqueda, el asistente y "¿Qué hay para ver?". Esa lista incompleta no se guarda.
- Formas de pago: una que no estaba en la película anterior aparece marcada. Si elegiste solo algunas ("ninguna" y marcar, o en el asistente), se respeta. Lo marcado en versiones anteriores arranca de cero una vez.
- Asientos: lo contado hace más de 10 minutos se borra con un aviso, y la sala se vuelve a leer al abrirla.
- Movie: si una compra de prueba no se puede cancelar, todas las pestañas lo saben y ninguna abre otra hasta cancelarla (como mucho 15 minutos: Movie la libera sola).
- Life: una función sin mapa ya no apaga los mapas de las demás; "con lugar" pasó a "con ideales", que es lo que cuenta; el asistente, el tutorial y la casilla "Mostrar mejores asientos" funcionan igual que en Grupocine, y está "Solo con N ideales".
- Fechas: al elegir otra película vuelven los 7 días y tus fechas (antes quedaban los límites de la anterior). Si no hay funciones en las fechas elegidas, se avisa antes de mostrar todas.
- El asistente abre aunque la última película elegida ya no esté en cartelera.
- Salas muy anchas: el mapa se achica para entrar en el panel.
- Modo claro: "★ Mejor" y el número 1 del ranking se leen mejor.
- Pruebas nuevas de estas reglas en `test-core.mjs`; estilos y código sin uso borrados.

## 2.31.1 — 2026-12-16
- Fechas escritas con el teclado (por ejemplo 20122026) en Desde/Hasta y en el asistente: ya no se rompen mientras escribís el año. El navegador avisaba un cambio por cada cifra (año 0002, 0020…) y la página lo corregía en medio de la escritura; ahora espera a que termines o salgas del campo.
- Una fecha escrita fuera de los días que se pueden elegir (por ejemplo 01/12 o 29/12) se lleva al primer o último día permitido, con un aviso a la vista debajo de las fechas. Antes el navegador la dejaba pasar al escribirla.

## 2.31.0 — 2026-12-16
- La extensión **CartelerasUY – Completar** ya está en la Chrome Web Store (no listada). El cartel de arriba y el del asistente tienen el botón **Instalar (1 clic)**, que abre la tienda, y un enlace "Cómo funciona". El panel de la extensión arranca con **Instalar desde la Chrome Web Store** y 3 pasos (en Edge: "Permitir extensiones de otras tiendas").
- La instalación a mano con el .zip ("Cargar descomprimida") queda como alternativa, plegada al final del panel.
- Tutorial y README actualizados. La detección de la extensión instalada no cambia: la versión de la tienda es la misma 1.2.0.

## 2.30.5 — 2026-12-16
Arreglos de la auditoría de la 2.30.4.
- Ranking: una sala que no se pudo leer queda junto a las contadas (antes se iba a la última página y en su lugar entraba una función sin contar).
- Con "Solo con N ideales" marcado, contar los asientos ya no te devuelve a la página 1 cuando se esconde una función.
- Prueba nueva en `test-core.mjs`: Movie cuenta solo las 15 de la página; Life y Grupocine, todo lo filtrado (la paginación pasó al bloque core).
- Mapa de la sala: la ★ de "Las mejores" es más grande y lleva un aro, para que no se confunda con "Ideal libre".
- Celular: el paginador dice solo "Página 1 de 8" y los botones no se parten; los números de la sala quedan en una fila (3) o en 2 + 2 (4), sin uno suelto.
- Computadora: la cartelera de afiches muestra solo filas enteras (antes la segunda fila quedaba cortada).
- Espacio entre "Encontré N funciones…" y el aviso de fechas; los textos dicen "Siguiente: buscar funciones", como el botón.

## 2.30.4 — 2026-12-16
- Resultados, parte de arriba ordenada: las vistas a la izquierda y el estado ("16 salas contadas", "Contar asientos") junto con "Solo con 2 ideales" a la derecha; la mejor opción va en un recuadro con el título en negrita (igual que "Mejor para…" en la sala) y "Sirven en todas" queda pegado debajo, sin el hueco de antes.
- Avisos con borde parejo en todo el recuadro (sin la barra gruesa a la izquierda).

## 2.30.3 — 2026-12-16
- Resultados: los avisos (funciones ocultas, más fechas después, sin datos…) van a la derecha del título de la película, en el lugar que quedaba vacío. Si el espacio es angosto (celular o con la sala abierta al costado) bajan debajo del título como antes.
- Ventana de la sala: el botón "Cerrar" ya no se corta en dos renglones.

## 2.30.2 — 2026-12-16
- Mapa de la sala: "las mejores" (las libres del centro de la zona ideal, casi tan bien ubicadas como la mejor libre) se pintan en verde lleno con una ★, tienen su lugar en la leyenda y se listan en un recuadro "★ Las mejores" arriba de "Libres en zona ideal". Solo aparecen cuando se distinguen del resto de las ideales.

## 2.30.1 — 2026-12-16
- Ranking: las mejores tienen además el fondo verde suave y la etiqueta "★ Mejor" al lado de la hora.
- Computadora: el panel de la izquierda entra entero en la pantalla, así los filtros y "Siguiente: buscar funciones" se ven sin bajar. La cartelera de afiches (3 columnas) se achica lo que haga falta y se desplaza adentro; si hay lugar muestra 2 filas. Los títulos de los afiches van en una línea (el nombre completo aparece al pasar el mouse) y el rótulo "Película publicada" ya no ocupa lugar.

## 2.30.0 — 2026-12-16
- Resultados: el orden de las vistas es **Ranking mejores lugares**, Por complejo, Por día, y el Ranking viene elegido por defecto.
- Ranking: "las mejores" (las que igualan a la primera en ideales y libres) se marcan con el número en verde y una barra verde a la izquierda, y el título dice "Las 2 mejores en verde". Si todas las contadas son iguales no se marca ninguna, porque no hay nada que destacar (antes las 3 primeras siempre iban en verde).
- Tutorial actualizado: cadena, "¿Qué hay para ver?", los pasos Cuándo / Sala / Pago, fechas de 7 días, Movie cuenta de a 15, Ranking por defecto, avisos, modo claro/oscuro.

## 2.29.0 — 2026-12-16
- Movie: "Contar asientos" y "Mostrar mejores asientos" cuentan solo las 15 funciones de la página que estás viendo (cada sala de Movie lleva ~1 s porque abre y cancela una compra de prueba; cientos tardaban minutos). Al pasar de página, si "Mostrar mejores asientos" está marcado, se cuentan las 15 nuevas. El Ranking ordena lo que ya se contó.
- Life y Grupocine siguen contando todo lo filtrado (leen varias salas a la vez, sin abrir compras).

## 2.28.2 — 2026-12-16
Avisos que no pasan desapercibidos.
- Todos los avisos van en un recuadro con ícono ⚠, borde de color y lo importante en negrita: amarillo para atención, rojo para errores ("no respondió", venta online deshabilitada), gris para lo informativo (funciones ocultas por filtros).
- Textos más cortos: "Sin funciones esta semana. Te muestro sus primeros 7 días: del … al …" y "Hay más fechas después: 24/12, 25/12".
- En los resultados los avisos van arriba de la lista (antes quedaban al final).
- Aplica al panel, a los resultados y al asistente.

## 2.28.1 — 2026-12-16
- Movie: no se muestran los contenidos de "Más Cultura" (ópera y ballet grabados, marcados así en la cartelera de Movie). No aparecen en la cartelera, el asistente ni "¿Qué hay para ver?", y no se consultan. "Más Música" y los eventos especiales siguen.

## 2.28.0 — 2026-12-16
Fechas limitadas a una semana (las carteleras cambian cada semana). Vale para el panel y el asistente.
- Se muestran las funciones de los próximos 7 días (hoy incluido). "Todas" (en el asistente, "Toda la semana") son esos 7 días; los campos Desde / Hasta no dejan ir más allá, y un rango guardado que se pasaba se recorta.
- Películas especiales: si una película no tiene funciones en esos 7 días pero sí más adelante, se muestran los 7 días desde su primera función, con un aviso ("Esta película no tiene funciones en los próximos 7 días. Te muestro su primera semana…").
- Si una película tiene funciones después de la semana, se avisa en el panel, en los resultados y en el asistente ("También tiene funciones más adelante (24/12, 25/12)").
- Movie: ya no se piden formas de pago de funciones que quedan fuera de la semana (menos consultas).
- Debajo de Desde / Hasta, sin fecha elegida se ve el primer y el último día de la semana (antes decía "sin límite").
- Lógica nueva `semanaDe` en el bloque core, con prueba en `test-core.mjs`.

## 2.27.0 — 2026-12-16
Lista de funciones paginada.
- La lista muestra 15 funciones por página, con **‹ Anterior** y **Siguiente ›** abajo y "16–30 de 80 · página 2 de 6". Vale para Por complejo, Por día y Ranking; en Ranking la numeración sigue entre páginas (la página 2 arranca en 16).
- Si un complejo o un día queda partido entre dos páginas, en la siguiente su título dice "(sigue)" y su resumen sigue contando todas sus funciones.
- La página vuelve a la 1 cuando cambia la lista (filtros, fechas, entradas, vista); mientras se cuentan asientos no se mueve. Al cambiar de página se sube al principio de los resultados.

## 2.26.1 — 2026-12-16
La búsqueda completa espera a que termines de elegir los filtros.
- «Siguiente: buscar funciones» solo trae las funciones y sus formas de pago (lo necesario para armar las pestañas Sala y Pago). La lista y el conteo de asientos ("Mostrar mejores asientos") arrancan recién al tocar **Ver funciones** en el último paso, y solo para las funciones que pasan los filtros de sala y pago. Antes, con la casilla marcada, se empezaban a contar todas las salas apenas se buscaba (en Movie, abriendo y cancelando una compra por sala), aunque después se filtraran.
- Mientras elegís, los resultados muestran cuántas funciones se encontraron y que falta tocar Ver funciones.

## 2.26.0 — 2026-12-16
Filtros del panel en 3 pasos, para no tener que bajar hasta el final.
- El panel de búsqueda ahora tiene 3 pestañas: **1 · Cuándo** (complejo, entradas, fechas y "Mostrar mejores asientos"), **2 · Sala** (tipo de sala e idioma) y **3 · Pago** (formas de pago). Abajo de cada una van **Anterior** y **Siguiente**; también se puede tocar la pestaña (o usar las flechas del teclado).
- "Siguiente: buscar funciones" busca y pasa solo a Sala. Sala y Pago se habilitan después de buscar, porque sus opciones salen de las funciones encontradas. Si hay un solo tipo de sala y un idioma, Sala se saltea; en Life, Pago dice "no aplica".
- Debajo del nombre de cada pestaña se ve lo elegido ("Hoy · 2 ent.", "3 de 4", "todas") y los pasos ya hechos llevan ✓. En Sala y Pago se ve cuántas funciones quedan con esos filtros.
- "Ver funciones" (último paso) lleva a los resultados; en el celular baja hasta ellos.
- Arreglo: al cambiar de complejo quedaban a la vista los chips de tipo de sala de la búsqueda anterior.
- Arreglo: un tipo de sala o idioma apagado en otra película ya no esconde todas las funciones de una película que tiene uno solo (antes no había forma de volver a prenderlo, porque el filtro no se mostraba).
- El tutorial arranca en la pestaña Cuándo y explica los pasos.

## 2.25.6 — 2026-12-16
Arreglos de la auditoría de código.
- Movie: el candado de "una sola compra de prueba abierta" ahora vale también entre pestañas (y entre la app instalada y el navegador), con Web Locks. Antes, con la página abierta dos veces, cada una podía abrir su compra al mismo tiempo. Prueba nueva en `test-core.mjs`.
- Asientos: los rangos ("Fila 6: 7–9") se arman por lugares pegados en la fila, no por número. Life numera desde el centro alternando lados (… 4 2 1 3 5 …) y "2–3" podía juntar dos asientos con otro en el medio; ahora se ve "2 · 3" (tramos separados) o "4, 2, 1, 3" (pegados, en el orden de la fila). Los tramos separados por un pasillo u ocupados se separan con "·".
- El asistente se abre al entrar aunque no cargue la cartelera (sin conexión o con el cine caído). Antes no aparecía y saltaba más tarde, al tocar Actualizar.
- Life: nunca más de 3 mapas a la vez, sumando "Contar" y "Ver sala" (antes "Ver sala" durante el conteo hacía una cuarta).
- GitHub controla en cada envío que `CartelerasUY-Completar.zip` sea igual a la carpeta `extension/`.
- Seguridad: la página no se deja mostrar dentro de otro sitio (iframe); si alguien la mete, se abre sola como página propia.
- Seguridad: el workflow de pruebas de GitHub corre con permiso de solo lectura.
- Intermediario de Life (`intermediario-life/worker.js`, se publica aparte en Cloudflare): ya no acepta el origen "null" (lo puede mandar cualquier página dentro de un iframe aislado; efecto: abriendo el archivo local, Life no carga), solo pide mapas de funciones que están en la cartelera de Life, límite de 300 consultas por minuto por IP, y los errores de Life no quedan guardados en el navegador. Nuevo `wrangler.toml` para publicarlo.

## 2.25.5 — 2026-12-16
- Sin recuadro de foco en los títulos que reciben el foco para el lector de pantalla ("¿Ya sabés qué querés ver?", "¿Qué hay para ver?", el título de cada película). Los botones y campos siguen mostrando su borde al usar el teclado.

## 2.25.4 — 2026-12-16
- Asistente: al cambiar de cine mientras carga, los botones de "¿En qué cine?" y lo de arriba ya no se mueven (antes la pantalla se vaciaba un instante y volvía); las opciones quedan atenuadas hasta que termina de cargar.
- Asistente: arranca con tu rango de fechas guardado, no con el día que dejó un horario de "¿Qué hay para ver?" (auditoría).

## 2.25.3 — 2026-12-16
- Fechas "Desde" y "Hasta" con el mismo diseño que el resto del panel: fondo, borde, esquinas, letra y altura iguales a Complejo y Entradas (38 px); el calendario sigue el tema claro/oscuro; sin fecha, "dd/mm/aaaa" se ve apagado; tocar cualquier parte del campo abre el calendario.

## 2.25.2 — 2026-12-16
- Arreglo: al cambiar de cadena (o tocar Actualizar) desde "¿Qué hay para ver?", la app reabría la última película usada en esa cadena y salía de la vista. Ahora se queda en la vista con el mismo día y horario (y, con Actualizar, el mismo complejo). Fuera de la vista, cambiar de cadena sigue reabriendo tu última película.

## 2.25.1 — 2026-12-16
- "¿Qué hay para ver?" queda elegido al cambiar de cadena: pasás a la cartelera de Life o Grupocine (o volvés a Movie) sin salir de la vista, con el mismo día y horario.

## 2.25.0 — 2026-12-16
Arreglos de las auditorías (código y diseño) de "¿Qué hay para ver?":
- De noche, si Movie cerró la venta online, lo dice (antes: "No hay funciones ese día").
- Tocar un horario aplica ese día solo a esa búsqueda: tu rango de fechas guardado vuelve al elegir otra película.
- "Actualizar" vuelve a traer y dibujar la vista.
- Tocar dos horarios seguidos ya no abre un instante la sala equivocada: gana el último.
- Movie: lo que trae cada película en cada complejo sirve para toda la semana durante 10 min: cambiar de día no repite consultas y "Todos" solo pide los complejos que faltan (de a 6).
- En la computadora la lista usa también el ancho del panel de sala mientras no haya una abierta.
- En el celular los días van en dos renglones, todos visibles.
- Se quitó el enlace repetido "¿No sabés cuál?" del paso 1 del asistente.
- Prueba nueva: hora de cada función en Uruguay y filtro de día, complejo y horario.

## 2.24.2 — 2026-12-16
- El asistente se abre siempre al entrar, salvo que el usuario marque "No mostrar al entrar" (antes no se abría si se recuperaba una búsqueda guardada).

## 2.24.1 — 2026-12-16
- Asistente, pregunta de entrada: el selector de cadena es grande y ocupa todo el ancho, con el título "¿En qué cine?" y una ✓ en la elegida; debajo, "¿Qué querés hacer?". Se quitó el espacio vacío bajo el título.

## 2.24.0 — 2026-12-16
- Asistente: arranca con "¿Ya sabés qué querés ver?" y dos opciones: "No sé qué ver" (abre ¿Qué hay para ver?) o "Busco una película" (los pasos de siempre). "Volver" en el primer paso regresa a esta pregunta.
- ¿Qué hay para ver?: cada complejo más visible (ícono de ubicación con el color de la cadena, nombre en negrita, cuántas funciones tiene y una línea entre complejos). Si la columna es angosta (celular o panel de sala abierto), el complejo va arriba de sus horarios.

## 2.23.1 — 2026-12-16
- "¿Qué hay para ver?" más prolijo: horarios agrupados por complejo (mismo orden en todas las películas), todos del mismo ancho en una grilla, con formato y libres en renglones propios; afiche de tamaño fijo. En el celular los horarios usan todo el ancho, debajo del título. Libres en verde, pocos en ámbar y sin lugar atenuado.

## 2.23.0 — 2026-12-16
- Nuevo "¿Qué hay para ver?": todas las películas de la cadena en un día (Hoy … 7 días), con filtro de horario y complejo; cada película con sus horarios. Tocar un horario abre la búsqueda de esa película, ese día y ese complejo, con la sala abierta. También desde el asistente ("¿No sabés cuál?").
- Life y Grupocine no hacen consultas nuevas (ya tienen todo); Movie hace una por película en el complejo elegido (con "Todos", una por película y complejo, de a 4). Se guarda 10 minutos.

## 2.22.1 — 2026-12-15
Arreglos de la auditoría:
- Life: el ranking y "Mejor opción" ya no ponen arriba salas cuyo mapa todavía no se leyó (contaban todos sus libres como ideales).
- Movie: las formas de pago guardadas valen 3 horas dentro del día (una promo puede cerrarse en el día).
- Movie: la lectura de salas (cola única, compra de prueba y cancelación) pasó a la lógica pura y tiene prueba propia con una API falsa: nunca dos compras abiertas, cada compra se cancela, no se abre otra si una no se pudo cancelar.
- Movie: el reintento con formas de pago nuevas solo corre si falló al abrir la compra (antes, ante cualquier error).
- Life: los mapas se leen de a 3 por el intermediario, para que Life no lo frene.
- El aviso "Listo: N funciones contadas" ya no cuenta salas que quedaron sin leer.
- README al día; se quitó la guía PDF vieja del repo; las pruebas corren solas en GitHub con cada cambio.

## 2.22.0 — 2026-12-15
- Life: mapa de la sala, zona ideal y mejores asientos (como Grupocine), leídos de la misma consulta pública que usa su web (`/api/seat/schedule/{id}`), varias salas a la vez y sin abrir compras. Necesita la versión nueva del intermediario (`intermediario-life/worker.js`); mientras no esté, Life sigue mostrando libres y totales.
- Prueba con un mapa real de Life en `fixtures/life-seats.json`.

## 2.21.0 — 2026-12-15
- Movie: las formas de pago de cada función se guardan por día (el día arranca a las 10:00). La cartelera se sigue pidiendo siempre, pero solo se consultan las funciones nuevas o las que fallaron. Si una entrada guardada quedó vieja, al leer la sala se pide de nuevo y se reintenta una vez, sin abrir nunca dos compras a la vez.

## 2.20.2 — 2026-12-15
- Movie, mejores asientos: cada sala se muestra apenas se lee (la cancelación sigue atrás) y se quitó la pausa entre salas. En la prueba: primera sala 0,9 → 0,6 s y 18 salas 17,7 → 15,8 s. Sigue habiendo una sola compra abierta a la vez.

## 2.20.1 — 2026-12-15
- Redibujo liviano: al tocar + / − o un filtro solo cambian las filas que difieren. Con 189 funciones y CPU lenta: de ~90 ms a ~25 ms por cambio.
- Escala de títulos más marcada (ventanas y logo 22 px).

## 2.20.0 — 2026-12-15
Arreglos de la auditoría de diseño (impeccable):
- Modo claro: los verdes de texto ("ideales", zona ideal, "listo") ahora se leen bien (contraste ≥ 5:1).
- Primera visita más tranquila: el cartel de la extensión es el protagonista; el botón Extensión ya no brilla y el ? brilla solo si no está el cartel.
- Títulos un escalón más grandes (película, ventanas, "Tu elección").
- El brillo respira dos veces y queda fijo (antes no paraba nunca).
- Enlaces del pie más fáciles de tocar.

## 2.19.1 — 2026-12-15
- Celular: la barra de arriba ya no queda cortada. Logo, ☀/☾, ?, Asistente y Actualizar entran en una fila, con botones redondos parejos; debajo va el aviso del tutorial o la fecha de actualización.

## 2.19.0 — 2026-12-15
- **Modo claro y oscuro.** Botón ☀ / ☾ arriba. Arranca como el sistema (celular o PC) y, si lo cambiás, queda guardado. En modo claro los colores de cada cine se oscurecen para que se lean bien sobre blanco.

## 2.18.3 — 2026-12-15
- La primera vez aparece, al lado del **?**, el aviso "¿Es tu primera vez? Probá el tutorial". Se va cuando abrís el tutorial.
- La casilla "Contar asientos al buscar" ahora se llama **Mostrar mejores asientos**.

## 2.18.1 — 2026-12-15
- La extensión pasa a llamarse **CartelerasUY – Completar** (1.2.0, con íconos 16/48/128), lista para la Chrome Web Store. El zip ahora es `CartelerasUY-Completar.zip`.
- Página de privacidad: `privacidad.html`.

## 2.18.0 — 2026-12-15
- Sin la extensión (en computadora) se avisa bien visible: un cartel arriba de la página y en el paso 1 del asistente, con el botón **Cómo instalarla**, y el botón Extensión brilla. Con la extensión instalada, o en el celular, no aparece.

## 2.17.2 — 2026-12-15
- Asistente: la rueda del mouse mueve siempre la lista del asistente (también sobre el título y el pie) y nunca la página de atrás. Con cualquier ventana abierta, la página de atrás queda quieta.

## 2.17.1 — 2026-12-15
- Enlace **Aviso** al pie: proyecto personal sin relación con los cines, no recopila datos, confirmar siempre en la web del cine, y cómo se cuentan los asientos en Movie.

## 2.17.0 — 2026-12-15
- Ícono nuevo: una popera con franjas blancas y azules (colores de Uruguay) y borde dorado. Lo usan la pestaña del navegador, la app instalable y la extensión (1.1.2).
- El ícono de la pestaña ya no cambia de color con la cadena.

## 2.16.3 — 2026-12-15
- Logo: "Carteleras" toma el color del cine elegido (rosa Movie, dorado Life, rojo Grupocine).

## 2.16.2 — 2026-12-15
- Logo: la Y de CartelerasUY lleva las franjas blancas y azules de la bandera de Uruguay.

## 2.16.1 — 2026-12-15
- Logo: la U de CartelerasUY es un tarro de pop (toma el color de la cadena elegida). Los lectores de pantalla siguen leyendo "CartelerasUY".

## 2.16.0 — 2026-12-15
- **El programa pasa a llamarse CartelerasUY** (título, app instalable y repo). La dirección nueva es https://rodrigopedettitrabajos-hub.github.io/CartelerasUY/
- Extensión 1.1.1: reconoce la dirección nueva (y la vieja).

## 2.15.1 — 2026-12-15
- La lista de películas muestra 2 filas de afiches (y asoma la tercera para indicar que hay más); el resto se ve deslizando. Los filtros quedan más arriba.

## 2.15.0 — 2026-12-15
- El tutorial ya no arranca solo al entrar: el botón **?** brilla (efecto de respiración) hasta que lo tocás. Con "reducir movimiento" activado brilla fijo, sin animación.
- El botón Extensión muestra el ✓ en verde cuando está instalada.

## 2.14.2 — 2026-12-15
- Asistente: **Siguiente** también queda a la derecha en el paso 1, donde no hay botón Atrás.

## 2.14.1 — 2026-12-15
- Asistente en el celular: **Siguiente** queda a la derecha y **Atrás** a la izquierda.

## 2.14.0 — 2026-12-15
- **Se puede instalar como app** (Android y computadora): ícono propio, se abre a pantalla completa sin la barra del navegador. En Chrome aparece el botón **Instalar app** arriba, o en el menú ⋮ → *Instalar app*.
- Si no hay conexión, la app abre la última versión que usaste (los datos de los cines siempre se piden en vivo).
- La barra del celular toma el color de la cadena elegida.

## 2.13.1 — 2026-12-15
- El botón Extensión y su explicación aparecen también en Life y Grupocine (la extensión ya sirve en las tres cadenas); el tutorial lo explica según la cadena.
- Life: la cartelera queda guardada 2 min en el navegador; recargar no la vuelve a pedir.
- Listas con cientos de funciones: el navegador solo dibuja las filas visibles.
- Etiquetas de sala: "Cena" en vez de "CENA" (las siglas como VIP o 2D siguen en mayúscula).
- Promos que piden más de 10 entradas lo explican ("pide 12 o más; acá el máximo es 10").
- Limpieza de nombres internos de versiones viejas.

## 2.13.0 — 2026-12-15
- **Continuar en Life** abre la película ya en el complejo y el día elegidos (Life los toma de la dirección), también en el celular. Con la extensión, además queda marcado el horario: solo hay que tocarlo.
- **Continuar en Grupocine**, con la extensión, abre directo el mapa de asientos de esa función en ese complejo (elige el complejo como lo hace su propio selector; si el carrito tiene entradas de otro complejo, no cambia nada y avisa).
- Extensión 1.1.0: suma Life y Grupocine. Nunca toca comprar ni el pago.

## 2.12.4 — 2026-12-15
- Life: cada función aparecía dos veces (su API repite algunas con el mismo id: 303 funciones, 237 distintas para Avengers) y al tocar una se marcaban las dos. Ahora queda una sola; lo mismo vale para Movie y Grupocine si alguna vez pasa.

## 2.12.3 — 2026-12-15
- Movie: si cerró la venta online (pasa de noche: su API dice "Venta online deshabilitada"), el buscador lo dice en vez de "no tiene funciones publicadas".

## 2.12.2 — 2026-12-15
- **Grupocine carga mucho más rápido la primera vez:** la cartelera aparece en ~1 s (2 consultas) y dónde se da cada película se completa atrás, sin tocar lo que estés haciendo. Buscar una película antes de que termine pide solo sus funciones (~2 s en vez de ~8 s).

## 2.12.1 — 2026-12-14
- **Grupocine: ahora se marcan las sillas de ruedas y los acompañantes.** Su API manda el tipo como número (1 movilidad reducida, 2 acompañante) y antes no se reconocía; la ubicación se confirmó contra su propia web y una sala real.
- Grupocine: la cartelera queda guardada en el navegador 15 min; recargar la página es instantáneo en vez de ~8 s.
- Asistente, paso 3: los complejos sin funciones en las fechas elegidas aparecen apagados.
- Tocar + / − varias veces seguidas redibuja la lista una sola vez (más fluido con muchas funciones).
- La misma forma de pago escrita con distinta mayúscula aparece una sola vez.
- Life: en cada fila se resaltan los lugares libres.

## 2.12.0 — 2026-12-14
Auditoría completa (ponytail, impeccable, auditoría de seguridad y 5 agentes de prueba).
- **Seguridad:** el total de asientos de Life y las fechas del asistente ya no pueden inyectar código; política de seguridad de contenido (CSP) que solo deja conectar con Movie, el intermediario de Life y Grupocine; se quitó la opción de cambiar la dirección del intermediario de Life.
- **Cambiar de cadena mientras carga** ya no deja la cartelera de otra cadena (ni abre compras de Movie estando en Life).
- **Datos raros de las APIs:** una película o función con datos rotos se descarta sola en vez de tumbar la cartelera o la búsqueda; números que llegan como texto se leen bien; un resultado roto ya no queda guardado.
- **Grupocine:** la cartelera queda guardada 15 min y muestra el avance; avisa si alguna consulta falló; abrir una sala que se está contando ya no da un error falso; no lista películas sin funciones futuras.
- **Formas de pago:** una sola regla para tope y mínimo (el 2X1 muestra "desde 2"); Life ya no muestra filtro de pago.
- Cada cadena guarda su propia caché y su forma de pago preferida; la cantidad de entradas se recuerda bien al recargar.
- Textos según la cadena: pie de página, tutorial, asistente y avisos; plurales ("1 función").
- **Accesibilidad:** avisos dentro de las ventanas abiertas, foco que vuelve al botón de cadena, colores forzados de Windows, contorno de foco visible en Life, Esc en el tutorial ya no cierra la sala.
- **Celular:** el ajuste en horizontal ahora sí aplica; textos muy largos no rompen el ancho; botones táctiles de 44 px.
- Al cruzar el ancho del panel lateral con la sala abierta, la sala ya no queda vieja ni vacía.
- Asistente: el paso 1 ya no tiene los chips de complejo (el complejo se elige en el paso 3); cada película sigue diciendo dónde se da.
- Extensión 1.0.2: si el enlace no viene del buscador publicado, pide un toque antes de completar.

## 2.11.3 — 2026-12-14
- El asistente ya no se abre solo si mientras cargaba la cartelera elegiste una película o buscaste.

## 2.11.2 — 2026-12-14
- Grupocine: nombres de fila también en salas cuyos asientos vienen con espacios (Ejido).

## 2.11.1 — 2026-12-14
- Grupocine: contar asientos lee varias salas a la vez (no abre compras), mucho más rápido.
- Grupocine: las salas cuyos asientos solo traen número (Punta del Este, Ejido) muestran el número de fila.
- Títulos con mayúscula después de un punto. Al cambiar de cadena ya no queda a la vista la lista anterior mientras carga.

## 2.11.0 — 2026-12-14
- **Grupocine**, tercera cadena (Torre de los Profesionales, Punta Carretas, Ejido, Las Piedras, Punta del Este, Rivera). Su API deja leer desde otras páginas, así que no necesita intermediario.
- En Grupocine se ven los mapas de sala, con zonas ideales y mejor bloque, leyéndolos con una consulta simple: no se abren compras.
- Formas de pago de Grupocine (Común, 2X1 BROU…), respetando la cantidad mínima que piden algunas promos (el 2X1 pide 2 entradas).
- Colores de Grupocine: rojo y negro.

## 2.10.0 — 2026-12-14
- Colores según la cadena: con Life todo pasa a negro y dorado, como su web (botones dorados con texto oscuro, ícono de la pestaña dorado). Movie sigue en rosa.
- Con Life se ocultan el botón Extensión y "Contar asientos al buscar", que son solo de Movie.

## 2.9.0 — 2026-12-14
- Asistente, paso 1: selector Movie / Life Cinemas, chips para elegir primero el complejo (se ven solo sus películas y ese complejo queda elegido para la búsqueda) y, debajo de cada película, en qué complejos está.
- Los afiches que no cargan ya no se ven rotos.

## 2.8.1 — 2026-12-14
- Los filtros de tipo de sala e idioma son de cada cadena: lo que ocultaste en Movie ya no esconde funciones de Life.

## 2.8.0 — 2026-12-14
- **Life Cinemas**, además de Movie: arriba de la lista de películas se elige la cadena. Life se lee a través de un intermediario propio en Cloudflare (`life-buscador.aukan3d.workers.dev`), porque Life no deja que otra página lea su cartelera.
- En Life, cada función ya trae cuántos lugares quedan: no hace falta contar asientos ni abrir compras de prueba. La sala muestra libres y ocupación, y el botón **Continuar en Life**. Life no publica el mapa de la sala ni las formas de pago desde afuera.
- Cada cadena recuerda lo suyo: película, complejo, formas de pago y lo marcado en el asistente.
- El título pasa a "cine · días disponibles".

## 2.7.0 — 2026-12-14
Auditorías (ponytail e impeccable) y pruebas con 3 usuarios simulados (computadora, celular, caos y velocidad).

**Más rápido**
- Los complejos se consultan a la vez y las formas de pago empiezan apenas llega cada uno. Son 10 consultas en paralelo en lugar de 6: medido contra la API real de Movie, ~25 % menos tiempo.
- Un pedido colgado frena como mucho ~12 s (antes ~48 s).
- "Reintentar" vuelve a pedir solo lo que falló (antes, todo).
- El asistente reutiliza lo que el panel o la caché ya tenían (0 pedidos).
- Contar asientos tiene una pausa más corta entre salas.

**Seguridad**
- Si Movie no deja cancelar una compra de prueba, se reintenta. Si sigue fallando, se frenan las lecturas y se avisa. Nunca hay dos compras abiertas.
- Extensión 1.0.1: valida lo que recibe y escapa todo lo que muestra (un enlace armado a mano podía meter código en la página de Movie).

**Arreglos**
- Ninguna función queda en "contando…" si cambia la búsqueda.
- La sala se cierra si cambiás de película, de complejo o buscás de nuevo. Al girar la tablet se reabre en el modo correcto.
- "Tu elección" se actualiza si cambiás las formas de pago.
- El asistente recuerda lo que marcaste en el paso 4 y no vuelve a contar las salas ya contadas.
- Datos guardados rotos o con otro formato ya no traban la app.
- Recargar enseguida ya no pierde lo recién traído.
- En el asistente, Hoy, Mañana y Finde esperan a saber qué días hay funciones ("Revisando…"). Un doble toque ya no saltea pasos.
- "Pausar" del tutorial funciona con el dedo. Cada paso dura según lo largo de su texto. Se pausa si entrás con el teclado.
- Botón Atrás del celular: cierra la ventana abierta en vez de salir de la página.
- Celular en horizontal: asistente y sala más compactos. Botones táctiles de 44 px.
- Con Movie caída, el paso de la fecha avisa y deja elegir igual (antes quedaba "Revisando…").
- Doble toque en "Continuar en Movie" ya no abre dos pestañas. Ya no copia sin avisar y anuncia que abre otra pestaña.
- "Actualizar" conserva los asientos contados.

**Diseño y accesibilidad**
- El mapa ya no tapa la cabecera de la sala (antes, en el celular, "Cerrar" a veces no respondía).
- Filas apagadas con buen contraste. Los asientos de la zona ideal tienen además un punto (se distinguen sin ver colores).
- Las formas de pago extra de cada fila van en gris: el rosa queda para acciones y selección.
- La extensión se detecta aunque el archivo esté renombrado, con una ayuda para usarla con el archivo local. Los textos ya no prometen que elige asientos.

## 2.6.1 — 2026-12-14
- El tutorial tiene un paso "La extensión" (solo en la computadora) que explica para qué sirve. Si ya está instalada, lo dice.
- Nuevo botón **Extensión** en la cabecera (pasa a "✓ Extensión" cuando está instalada) que abre el panel de instalación. En el celular no aparece.

## 2.6.0 — 2026-12-14
- **Extensión "Completar en Movie"** (para Chrome o Edge en la computadora), en lugar del marcador. Con la extensión instalada, el botón grande **Continuar en Movie** abre Movie con complejo, día, hora, forma de pago y entradas ya marcados. Nunca toca COMPRAR ni paga.
- La página detecta si la extensión está instalada. Si no está, "Tu elección" explica que hace falta y abre un panel con la descarga y los 4 pasos para instalarla.
- En el celular no se ofrece la extensión, porque los navegadores del celular no la aceptan: se marca a mano con la lista de "Tu elección".
- Se quitó el marcador.

## 2.5.0 — 2026-12-14
**Nuevo**
- **Marcador "Completar en Movie".** Se instala una vez arrastrándolo a la barra de favoritos (en "Tu elección" de cada sala está el botón para instalarlo). En la página de Movie completa complejo, día, hora, forma de pago y cantidad. Nunca toca COMPRAR ni paga, y te recuerda qué asientos elegir. "Continuar en Movie" ahora lleva la elección en la dirección.
- En "Tu elección" se elige con qué forma de pago comprar (Movie pide una sola) y se recuerda para la próxima.
- **Asistente, paso 4:** tipo de sala, idioma y formas de pago arrancan desmarcados (lo que no marques vale todo; "Limpiar" quita lo marcado). Si con lo marcado no queda ninguna función, avisa: "No hay salas disponibles con esa selección".
- **Fechas limitadas a los días con funciones.** En el asistente, "Hoy", "Mañana" y "Este finde" se apagan si no hay funciones (por ejemplo, en un estreno), se dice desde y hasta cuándo hay, y "Elegir fechas" no deja salir de ese rango. En el panel, Desde y Hasta y los atajos hacen lo mismo.

## 2.4.0 — 2026-12-14
**Nuevo**
- Botón grande **Continuar en Movie** al pie de cada sala. Abre la película en movie.com.uy y deja a la vista "Tu elección" (complejo, día, hora, entradas, forma de pago y asientos recomendados), con "Copiar la elección". Movie guarda la compra en su propia pestaña y no deja que otra página le complete los datos, así que se marcan a mano en ese orden.

**Arreglos de las auditorías y de las pruebas con usuarios simulados**
- Nunca hay dos compras abiertas a la vez: todas las lecturas de sala van en una sola fila, aunque abras "Ver sala" mientras cuenta.
- Si recargás o cerrás la página en medio de una lectura, la compra se cancela igual.
- Cambiar de complejo durante una búsqueda o un conteo los corta. Ya no se mezclan complejos.
- Saltar el asistente corta su carga de fondo y conserva la película elegida. Actualizar descarta lo precargado.
- Si Movie no responde, se dice eso (antes decía "no tiene funciones").
- Al achicar la ventana con la sala al costado, la sala se cierra y se reabre bien. Ya no aparece un mapa de otro complejo mientras se lee la sala.
- "Mejor opción" es siempre la primera del Ranking.
- Al volver con datos guardados no se abre el asistente encima. En el celular baja directo a los resultados.
- Teclado y lector de pantalla: el foco ya no se pierde (Contar/Detener, Buscar, Reintentar, al cerrar el asistente, al terminar el tutorial). Foco visible en botones rosas. Se anuncian los cambios de filtros. Las filas dicen día y complejo.
- Tutorial: lo de atrás no se puede tocar mientras está abierto. Esc cierra de a una capa. Con "movimiento reducido" arranca pausado. Pausar ya no se pierde al navegar. Textos correctos en el celular y al abrirlo con "?".
- Asistente: Enter en el buscador elige la primera película (antes daba error). "Ninguna" en formas de pago y la ayuda arriba. Enter y Espacio funcionan igual en todas las opciones.
- Celular: cabecera más baja, formas de pago completas en las filas, columna de Ranking más ancha. Se ve el avance al buscar desde el asistente.
- Textos: "Movie no respondió", "Fila 10", "hasta 4". Se avisa si "Hasta" queda antes que "Desde" y si no hay ninguna forma de pago marcada. Entradas fuera de 1–10 se corrigen en el campo.
- Reintentar conserva los asientos ya contados. Guardar en caché ya no falla al cambiar de película rápido. Solo se reintentan errores de red o del servidor.
- Limpieza: código repetido o sin uso eliminado.

## 2.3.2 — 2026-12-14
- El avance de la búsqueda dice "Cargando datos… N de M" (antes "Revisando formas de pago…"), igual en el panel y en el asistente.

## 2.3.1 — 2026-12-14
- Arreglo: si en el asistente se tocaba Buscar antes de que terminara la carga anticipada, arrancaba una segunda búsqueda en paralelo y la lista seguía diciendo "Tocá Buscar funciones…", como si no pasara nada. Ahora Buscar espera esa misma carga, muestra "Buscando funciones…" con barrita y porcentaje, y no repite pedidos.
- Toda búsqueda muestra "Buscando funciones…" en la lista apenas empieza.

## 2.3.0 — 2026-12-14
- Nuevo: botón **"¿No sabés lo que es IV?"** junto a "Tipo de sala" (en el asistente y en el panel), cuando la película tiene funciones Infinity Vision. Abre una explicación corta: qué es el sello, qué exige a la sala, cómo aparece (2D IV, 3D IV, 4D IV) y cuándo conviene.

## 2.2.0 — 2026-12-14
- Nuevo: **tutorial guiado** en la primera visita. Resalta cada parte de la página (película, filtros, contar asientos, resultados, sala, asistente) con una explicación corta y avanza solo, con una barrita de tiempo por paso. Se pausa al pasar el mouse; se puede ir adelante y atrás (también con las flechas) o saltarlo (Esc). Al terminar abre el asistente.
- Botón **?** en la cabecera para volver a verlo.

## 2.1.1 — 2026-12-14
- Barrita de carga con porcentaje en todo lo que avanza de a pasos: buscar funciones, contar asientos y la carga del asistente. El lector de pantalla también lee el porcentaje.
- Arreglo: la barra de búsqueda compartía estilo con la mini barra de ideales y quedaba de 54 px.

## 2.1.0 — 2026-12-14
- Nuevo paso opcional en el asistente: **¿QUÉ SALA Y CÓMO PAGÁS?** con los tipos de sala, idiomas y formas de pago reales de esa película (filtrados por el complejo y las fechas elegidas), con botón "Todas" en cada grupo.
- Al elegir la película el asistente empieza a traer sus funciones en segundo plano; al tocar Buscar usa esos datos y no repite los pedidos.

## 2.0.1 — 2026-12-14
- Accesibilidad del asistente: al cambiar de paso el foco va al título, que se anuncia como "Paso N de 4"; las opciones de una sola elección (fecha, complejo, contar) son grupos de opción única y se recorren con las flechas.
- Las fechas elegidas se muestran también en texto ("mar 15 dic") debajo de los campos, sin depender del idioma del navegador.
- Color de las cabeceras como variable.

## 2.0.0 — 2026-12-14
- Nuevo: **asistente de bienvenida** al entrar, en 4 pasos grandes: BUSCÁ TU PELI → ELEGÍ LA FECHA (Hoy, Mañana, Este finde, Toda la cartelera o fechas a elección) → ¿CUÁNTOS VAN Y DÓNDE? → ¿CONTAMOS LOS ASIENTOS? Al tocar Buscar hace la búsqueda y deja todo en el panel.
- Arriba se ve lo ya elegido y se puede tocar para volver a ese paso.
- "Saltar e ir al panel", casilla "No mostrar al entrar" y botón **Asistente** en la cabecera para abrirlo cuando quieras.

## 1.9.0 — 2026-12-14
- Nuevo: filtros de **tipo de sala** (2D, 3D, 4D, Infinity Vision, VIP y sus combinaciones) e **idioma** (Subtitulada / Español), con la cantidad de funciones de cada uno. Aparecen después de buscar, filtran al instante y "Contar asientos" cuenta solo lo visible. Se recuerda lo que apagaste; un tipo nuevo aparece prendido.
- Arreglo: "función/funciones" bien escrito en todos lados.

## 1.8.0 — 2026-12-14
- Nuevo: **rango de fechas** (Desde / Hasta) con atajos Hoy, Mañana, Finde y Todas. Filtra lo ya traído, así que cambiarlo es instantáneo; "Contar asientos" cuenta solo las funciones dentro del rango. Se recuerda, y si el rango ya pasó se limpia solo.

## 1.7.1 — 2026-12-14
- Arreglo: el panel de la sala ahora queda fijo a la derecha al bajar por la lista. Antes quedaba arriba del todo y había que subir para verlo.

## 1.7.0 — 2026-12-14
- Nuevo: **tiempo de gracia**. Las funciones, formas de pago y asientos ya pedidos se guardan en el navegador. Si recargás la página o volvés a elegir la misma película y complejo, se muestran al instante sin volver a pedir nada.
  - Funciones y formas de pago: 30 minutos.
  - Asientos: 10 minutos (después esas salas quedan sin contar).
  - Se muestra de cuándo son los datos. "Buscar" y "Actualizar" siempre traen datos nuevos.
- Se guardan como máximo las últimas 5 búsquedas; lo vencido se borra solo.

## 1.6.1 — 2026-12-14
- En pantallas anchas la columna de la sala está reservada desde el principio (con un aviso), así la lista no se achica al abrir una sala.
- Mientras carga una sala, el panel muestra un esqueleto con la misma forma: no cambia de tamaño al llegar los datos.
- Barra de herramientas con lugares fijos (selector, botón o progreso, filtro y resumen): la cabecera no salta mientras cuenta ni al terminar.
- Espaciado más parejo; barra lateral un poco más angosta.

## 1.6.0 — 2026-12-14
- La página usa todo el ancho de la pantalla.
- En pantallas anchas (desde 1180 px), "Ver sala" abre un **panel a la derecha** que acompaña el scroll; la lista sigue visible y la función elegida queda resaltada. Tocar otro horario cambia el panel sin cerrarlo. Esc o Cerrar lo cierran y el foco vuelve a la fila.
- En pantallas chicas y celular sigue abriéndose como ventana.
- Las filas se compactan según el ancho disponible de la lista (no de la ventana), así entran bien con el panel abierto.

## 1.5.0 — 2026-12-14
- Nuevo: resultados en **lista**, una fila por función con columnas alineadas (hora, formato y sala, libres, ideales con barra, mejor lugar para tu grupo, Ver sala). Reemplaza las pastillas.
- Nuevo: selector **Por complejo / Por día / Ranking** (se recuerda). Por complejo: los complejos ordenados por su mejor función y, dentro, las funciones de más a menos ideales; las sin ideales y sin datos quedan al final en gris. Antes de contar, ordena por fecha y hora.
- Las formas de pago que sirven en todas las funciones se muestran una vez arriba; en cada fila solo las que difieren.
- En celular cada fila se acomoda en tres líneas, sin huecos.
- Nuevo: favicon.

## 1.4.0 — 2026-12-14
- Nuevo: casilla **"Contar asientos al buscar"** debajo de Buscar: al terminar la búsqueda arranca el conteo solo (se recuerda para la próxima).
- Nuevo: filtro **"Solo con N libres en zona ideal"** cuando hay salas contadas; oculta los horarios sin lugar ideal para tu grupo y dice cuántos ocultó. Los horarios todavía sin contar siguen visibles.
- Arreglo: cada pedido a la API tiene un límite de 15 segundos; si la API no responde, esa función queda "sin datos" y el conteo sigue.

## 1.3.1 — 2026-12-14
- Mapa más simple: solo libre, ocupado, zona ideal (relleno verde si está libre, contorno verde si está ocupado), silla de ruedas y acompañante. Las zonas buena, regular y a evitar se siguen usando por dentro para elegir el mejor lugar, pero no se pintan.
- El mejor bloque y el resumen dicen "zona ideal" o "fuera de la zona ideal".

## 1.3.0 — 2026-12-14
- Nuevo: **zonas de la sala**. Cada asiento se pinta según su ubicación, esté libre u ocupado: ideal (centro, a unos dos tercios de la pantalla), buena, regular y a evitar (primeras filas y puntas).
- Nuevo: libres con relleno y ocupados solo con contorno del color de su zona.
- Nuevo: **mejor bloque para tu grupo** en cada sala (fila y asientos), marcado con borde blanco en el mapa.
- Nuevo: lista de asientos libres en zona ideal, por fila (o en zona buena si no queda ninguno ideal).
- Nuevo: cada horario muestra cuántos libres hay en zona ideal, y al terminar de contar indica la mejor función para tu grupo.
- Accesibilidad: el foco del teclado ya no se pierde mientras cuenta; los horarios se leen completos con los libres; el progreso y el resultado se anuncian; ocupados con contraste ≥3:1; silla de ruedas y acompañante con marca propia, no solo color.
- Rendimiento: el mapa abierto solo se vuelve a dibujar si cambia algo.
- Colores del mapa como variables.

## 1.2.0 — 2026-12-14
- Nuevo: **Contar asientos** de todas las funciones filtradas, de a una por vez (abre y cancela una compra de 1 entrada; no se paga nada).
- Nuevo: cada horario muestra los asientos libres en color (verde: entran juntos; amarillo: no juntos; rojo: no alcanza).
- Nuevo: mapa de la sala al tocar un horario, con libres, ocupados, silla de ruedas y acompañante, mejor bloque de asientos juntos y filas con lugar para tu grupo.
- Nuevo: al terminar de contar, indica la función con más lugar.
- Tests del conteo de la sala.

## 1.1.0 — 2026-12-14
- Arreglo: al cambiar de película durante una búsqueda ya no se mezclan los horarios de otra.
- Arreglo: un día cuya consulta falló se muestra como "Sin datos" con botón Reintentar, en vez de "sin lugar".
- Arreglo: el tope de cada forma de pago muestra el rango real (ej. "máx 2–4").
- Accesibilidad: películas y formas de pago usables con teclado, etiquetas en los campos, avisos de progreso, contraste AA en todos los textos.
- Resultados más compactos: formas de pago comunes una vez por día y horarios como pastillas.
- Celular: películas en una fila deslizable y salto automático a los resultados.
- Tests de la lógica de filtrado (`test-core.mjs`).

## 1.0.0 — 2026-12-14
- Primera versión: elegir película, complejo, cantidad de entradas y formas de pago, y ver qué días y funciones sirven.
