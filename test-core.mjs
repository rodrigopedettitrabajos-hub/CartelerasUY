// Prueba la lógica de filtrado de movie-buscador.html sin navegador.
// Uso: node test-core.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('./movie-buscador.html', import.meta.url), 'utf8');
const core = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const ctx = {}; vm.createContext(ctx); vm.runInContext(core, ctx);
const plain = (x) => JSON.parse(JSON.stringify(x));
const diasDisponibles = (...a) => plain(ctx.MovieCore.diasDisponibles(...a));
const topes = (...a) => ctx.MovieCore.topes(...a);
const { resumenSala: rs, juntos: js, nivel } = ctx.MovieCore;
const juntos = (...a) => plain(js(...a));
const { mejorBloque: mb, vacios: vc, tramos, puntaje, zonaDe } = ctx.MovieCore;
const mejorBloque = (...a) => plain(mb(...a));
const vacios = (...a) => plain(vc(...a));
const resumenSala = (j) => plain(rs(j));

const show = (date, label, hour, pays, extra = {}) =>
  ({ date, label, cinema: 'Movie Montevideo', hour, fmt: '2D Sub', pays, failed: false, ...extra });
const P = (name, max) => ({ name, max });

const shows = [
  show('16/12/2026', 'Miércoles 16 de diciembre', '21:00', [P('Débito', 0), P('2x1 Itaú', 4)]),
  show('16/12/2026', 'Miércoles 16 de diciembre', '15:00', [P('Débito', 0), P('2x1 Itaú', 4), P('2x1 Antel', 2)]),
  show('17/12/2026', 'Jueves 17 de diciembre', '18:00', [P('Débito', 0)]),
  show('18/12/2026', 'Viernes 18 de diciembre', '18:00', [], { failed: true }),
  show('09/01/2027', 'Sábado 9 de enero', '18:00', [P('2x1 Itaú', 4)])
];

// tope igual a la cantidad: entra (4 entradas con 2x1 de tope 4)
let r = diasDisponibles(shows, new Set(['2x1 Itaú']), 4);
assert.deepEqual(r.days.map((d) => d.date), ['16/12/2026', '09/01/2027'], 'tope == cantidad entra; cruce de año ordenado');
assert.deepEqual(r.missing, ['Jueves 17 de diciembre']);
assert.deepEqual(r.unknown, ['Viernes 18 de diciembre'], 'una función que falló no cuenta como "sin lugar"');

// tope menor que la cantidad: no entra
r = diasDisponibles(shows, new Set(['2x1 Itaú']), 5);
assert.equal(r.days.length, 0);

// tope 0 = sin tope
r = diasDisponibles(shows, new Set(['Débito']), 10);
assert.deepEqual(r.days.map((d) => d.date), ['16/12/2026', '17/12/2026']);

// comunes del día una sola vez, extras por horario, horarios ordenados
r = diasDisponibles(shows, new Set(['Débito', '2x1 Itaú', '2x1 Antel']), 2);
const mie = r.days[0];
assert.deepEqual(mie.common, ['Débito', '2x1 Itaú']);
assert.deepEqual(mie.cines[0].times.map((t) => [t.hour, t.extra]), [['15:00', ['2x1 Antel']], ['21:00', []]]);

// etiqueta de tope: rango cuando varía, vacío cuando no tiene tope
const t = topes([...shows, show('19/12/2026', 'x', '10:00', [P('2x1 Itaú', 2)])]);
assert.equal(t.get('2x1 Itaú'), 'hasta 2–4');
assert.equal(t.get('Débito'), '');
assert.equal(t.get('2x1 Antel'), 'hasta 2');

// sala: f libre, o ocupado, w silla, c acompañante, _ pasillo
const seat = (ch) => ch === '_' ? { blankSpace: true } :
  { blankSpace: false, status: ch === 'o' ? 1 : 0, originalStatus: ch === 'w' ? 'Special' : ch === 'c' ? 'Companion' : 'Empty' };
const sala = (rows, extra = {}) => ({ areaLayout: [[{ description: 'SALA 6', rows: rows.map(([n, str]) => ({ physicalName: n, seats: [...str].map(seat) })) }]], webSaleDisabled: false, ...extra });

const r1 = resumenSala(sala([[null, '____'], ['1', 'ff_fff'], ['2', 'ofof_ff'], ['3', 'wwcc_oo']]));
assert.deepEqual([r1.total, r1.libres, r1.ocupados, r1.silla, r1.acomp], [17, 9, 4, 2, 2], 'conteos');
assert.equal(r1.filas.length, 3, 'las filas solo de pasillo no se dibujan');
assert.deepEqual(juntos(r1, 3), { mejor: 3, filas: 1 }, 'el pasillo corta el bloque');
assert.deepEqual(juntos(r1, 2), { mejor: 3, filas: 3 - 1 }, 'fila 3 no tiene libres comunes');
assert.equal(nivel(r1, 3), 'ok');
assert.equal(nivel(r1, 4), 'mid', 'hay 9 libres pero no 4 juntos');
assert.equal(nivel(r1, 10), 'bad', 'menos libres que entradas');
assert.equal(nivel(resumenSala(sala([['1', 'ffff']], { webSaleDisabled: true })), 1), 'bad', 'sin venta web');

// zonas: el centro a 2/3 de la sala es lo mejor; la primera fila y las puntas, lo peor
assert.equal(zonaDe(puntaje(0.5, 0.65)), 'A');
assert.equal(zonaDe(puntaje(0.5, 0)), 'C', 'primera fila al centro: regular');
assert.equal(zonaDe(puntaje(0.02, 0)), 'D', 'primera fila en la punta: evitar');
assert.ok(puntaje(0.5, 1) > puntaje(0.5, 0.1), 'atrás es mejor que adelante');
assert.ok(puntaje(0.5, 0.65) > puntaje(0.3, 0.65), 'centro es mejor que costado');

// tramos: por posición en la fila, no por número (v2.25.6)
const T = (...p) => tramos(p.map(([k, id]) => ({ k, id: String(id) })));
assert.equal(T([0, 3], [4, 7], [5, 8], [6, 9], [9, 12]), '3 · 7–9 · 12');
assert.equal(T([0, 'A1'], [1, 'A2']), 'A1, A2');
assert.equal(T([3, 2], [5, 3]), '2 · 3', 'Life: 2 y 3 con el 1 ocupado en el medio no van juntos');
assert.equal(T([2, 4], [3, 2], [4, 1], [5, 3]), '4, 2, 1, 3', 'Life: pegados, en el orden de la fila');
assert.equal(T([0, 9], [1, 8], [2, 7]), '7–9', 'números seguidos al revés también son un tramo');

// sala de 10 filas, todo libre salvo el centro de la fila 7 (índice 6)
const filasSala = Array.from({ length: 10 }, (_, i) => [String(i + 1), i === 6 ? 'ffffoooofff' : 'fffffffffff']);
const r2 = resumenSala(sala(filasSala.map(([n, str]) => [n, str])));
const b2 = mejorBloque(r2, 2);
assert.ok(b2.ids.every((id, i) => r2.filas[b2.ri].cells[b2.k + i] === 'f'), 'el mejor bloque solo usa asientos libres');
assert.ok(['6', '8'].includes(b2.fila), 'elige la fila vecina a la ideal, al centro: ' + b2.fila);
assert.equal(b2.zona, 'A');
assert.equal(mejorBloque(r2, 12), null, 'no hay 12 juntos en filas de 11');
const libresA = vacios(r2, 'A');
assert.ok(libresA.length > 0 && libresA.every((x) => x.n > 0));
assert.ok(!libresA.some((x) => x.fila === '1'), 'la fila 1 nunca es ideal');
assert.equal(r2.zonas.A.libres + r2.zonas.B.libres + r2.zonas.C.libres + r2.zonas.D.libres, r2.libres, 'cada libre tiene zona');

// las mejores (v2.30.2): libres ideales casi tan buenas como la mejor libre; null si no se distinguen
const mej = plain(ctx.MovieCore.mejores(r2));
assert.ok(mej && mej.n > 0 && mej.n < r2.zonas.A.libres, 'marca solo una parte de las ideales libres');
assert.ok(mej.claves.every((c) => { const [ri, k] = c.split(':').map(Number); return r2.filas[ri].cells[k] === 'f' && r2.filas[ri].z[k] === 'A'; }), 'las mejores son libres de la zona ideal');
const mej2 = plain(ctx.MovieCore.mejores(r2, 2)), bq = mejorBloque(r2, 2);
assert.ok(bq.ids.every((_, i) => mej2.claves.includes(bq.ri + ':' + (bq.k + i))), 'el mejor bloque para el grupo va entre las mejores');
const llena = resumenSala(sala(Array.from({ length: 10 }, (_, i) => [String(i + 1), 'ooooooooooo'])));
assert.equal(ctx.MovieCore.mejores(llena), null, 'sin ideales libres no hay mejores');

// guardar y recuperar una sala da el mismo resultado
const { compactar, rehidratar } = ctx.MovieCore;
const vuelta = plain(rehidratar(JSON.parse(JSON.stringify(compactar(rs(sala(filasSala)))))));
const original = plain(rs(sala(filasSala)));
assert.deepEqual(vuelta, original, 'compactar → JSON → rehidratar conserva todo');
assert.ok(JSON.stringify(compactar(rs(sala(filasSala)))).length < JSON.stringify(original).length / 2, 'lo guardado ocupa menos de la mitad');

// tipo de sala e idioma
const { tipoSala } = ctx.MovieCore;
assert.deepEqual(plain(tipoSala('2D IV Sub')), { tipo: '2D IV', idioma: 'Sub' });
assert.deepEqual(plain(tipoSala('4D IV Esp IV')), { tipo: '4D IV', idioma: 'Esp' }, 'IV repetido cuenta una vez');
assert.deepEqual(plain(tipoSala('2D Sub VIP')), { tipo: '2D VIP', idioma: 'Sub' });
assert.deepEqual(plain(tipoSala('3D Esp')), { tipo: '3D', idioma: 'Esp' });
assert.deepEqual(plain(tipoSala('')), { tipo: 'Otro', idioma: '' });

console.log('OK: todas las pruebas pasaron');

// ---- mínimo de entradas por forma de pago (ej. 2X1 de Grupocine pide 2)
{
  const P2 = (name, max, min) => ({ name, max, min });
  const sh = [{ date: '16/12/2026', label: 'Miércoles 16 de diciembre', hour: '20:00', cinema: 'X', cinemaId: '1', session: 'a', fmt: '2D', pays: [P2('Común', 0, 0), P2('2X1 BROU', 0, 2)] }];
  assert.equal(diasDisponibles(sh, new Set(['2X1 BROU']), 1).days.length, 0, '2X1 con 1 entrada no sirve');
  assert.equal(diasDisponibles(sh, new Set(['2X1 BROU']), 2).days.length, 1, '2X1 con 2 entradas sirve');
}
// ---- mapa de Grupocine → resumen (pasillos, libres, ocupados, reservados, nombres de fila y números)
{
  const resumenGrupo = (...a) => JSON.parse(JSON.stringify(ctx.MovieCore.resumenGrupo(...a)));
  const S = (Number, State) => ({ Number, State });
  const d = { funcion: { sala: { nombre: '4', asientos: [{ fila: 2, numero: '1', tipo: 'MOVILIDAD_REDUCIDA' }] } },
    asientos: { Res: { MapInfo: { rows: [
      { seats: [S('', 0), S('A3', 1), S('A2', 1), S('A1', 2)] },
      { seats: [S('B4', 1), S('B3', 3), S('B2', 1), S('B1', 4)] }
    ] } } } };
  const r = resumenGrupo(d);
  assert.equal(r.total, 7); assert.equal(r.libres, 3, 'libres: A3, A2, B2 (B4 es silla de ruedas)'); assert.equal(r.silla, 1);
  assert.equal(r.sala, 'Sala 4');
  assert.deepEqual(r.filas.map((f) => f.nombre), ['A', 'B']);
  assert.deepEqual(r.filas[0].cells, [' ', 'f', 'f', 'o']);
  assert.deepEqual(r.filas[0].ids.slice(1), ['3', '2', '1']);
}
console.log('OK: pruebas de Grupocine');
{
  const resumenGrupo = (...a) => JSON.parse(JSON.stringify(ctx.MovieCore.resumenGrupo(...a)));
  const d = { funcion: { sala: { nombre: '2', asientos: [] } }, asientos: { Res: { MapInfo: { rows: [
    { Id: '7', seats: [{ Number: '   2', State: 1 }, { Number: '   1', State: 2 }] } ] } } } };
  const r = resumenGrupo(d);
  assert.equal(r.filas[0].nombre, '7', 'sin letra: número de fila');
  assert.deepEqual(r.filas[0].ids, ['2', '1']);
}
console.log('OK: filas sin letra');
// ---- v2.12: datos raros
{
  const { sirve, topes: tp, resumenGrupo: rg, resumenSala: rs } = ctx.MovieCore;
  assert.equal(sirve({ max: 0, min: 2 }, 1), false); assert.equal(sirve({ max: 0, min: 2 }, 2), true); assert.equal(sirve({ max: 4 }, 5), false);
  assert.equal(tp([{ pays: [{ name: '2X1', max: 0, min: 2 }] }]).get('2X1'), 'desde 2');
  assert.equal(tp([{ pays: [{ name: '2X1', max: 4, min: 2 }] }]).get('2X1'), 'desde 2, hasta 4');
  assert.equal(tp([{ pays: [{ name: 'X', max: -1 }] }]).get('X'), '', 'tope negativo = sin tope');
  const r = JSON.parse(JSON.stringify(rg({ asientos: { Res: { MapInfo: { rows: [{ seats: [{ Number: 'A1', State: '1' }, { Number: 'A2', State: '2' }] }] } } } })));
  assert.equal(r.libres, 1, 'State "1" como texto cuenta como libre');
  assert.equal(rg({}).total, 0, 'mapa vacío');
  assert.equal(rs({ areaLayout: null, webSaleDisabled: 'false' }).ventaWeb, true, 'webSaleDisabled "false" = con venta web');
}
console.log('OK: datos raros (v2.12)');
{
  const r = JSON.parse(JSON.stringify(ctx.MovieCore.resumenGrupo({ funcion: { sala: { asientos: [{ fila: 1, numero: '3', etiqueta: '1', tipo: 1 }, { fila: 1, numero: '2', tipo: 2 }] } },
    asientos: { Res: { MapInfo: { rows: [{ Id: '1', seats: [{ Number: '3', State: 1 }, { Number: '2', State: 1 }, { Number: '1', State: 1 }] }] } } } })));
  assert.equal(r.silla, 1, 'tipo 1 (número) = movilidad reducida'); assert.equal(r.acomp, 1, 'tipo 2 = acompañante');
  assert.equal(r.filas[0].cells[2], 'w', 'la silla va en la columna 3 (asiento 1), como en la web de Grupocine');
}
console.log('OK: asientos especiales de Grupocine con datos reales');
{
  const { tipoSala: ts, topes: tp } = ctx.MovieCore;
  assert.equal(ts('2D Sub VIP Cena').tipo, '2D Cena VIP', 'siglas en mayúscula, palabras normales');
  assert.equal(tp([{ pays: [{ name: 'Grupo', max: 0, min: 12 }] }]).get('Grupo'), 'pide 12 o más (acá el máximo es 10)');
}
console.log('OK: etiquetas (v2.13.1)');
{
  // mapa real de Life (Tres Cruces, 15/12/2026): fila 1 junto a la pantalla, columnas al revés, UNAVAILABLE = pasillo
  const d = JSON.parse(readFileSync(new URL('./fixtures/life-seats.json', import.meta.url), 'utf8'));
  const r = plain(ctx.MovieCore.resumenLife(d));
  assert.equal(r.libres, 118, 'libres = AVAILABLE'); assert.equal(r.total, 175, 'sin contar los UNAVAILABLE');
  assert.equal(r.filas[0].nombre, '1', 'la primera fila es la de la pantalla');
  assert.equal(r.filas[0].cells.join(''), '      fffffffffff', 'la columna 1 queda a la derecha');
  assert.equal(r.filas[12].cells.join(''), '    of     ffffoo', 'la última fila, con su hueco');
  assert.equal(plain(ctx.MovieCore.resumenLife({})).total, 0, 'respuesta vacía: sala sin mapa');
}
console.log('OK: mapa de Life (v2.22)');
{
  // Regla de Movie: nunca más de una compra de prueba abierta, y toda compra abierta se cancela.
  const falsa = (fallas = {}) => {
    const st = { abiertas: new Set(), max: 0, adds: 0, cancels: 0, orden: [] };
    const espera = () => new Promise((r) => setTimeout(r, Math.random() * 5));
    return { st, post: async (path, b) => {
      await espera();
      if (path === 'checkout/tickets/add') {
        if (fallas.add?.(st)) throw new Error('add 500');
        st.adds++; st.abiertas.add(b.userSessionId); st.max = Math.max(st.max, st.abiertas.size); st.orden.push('add');
      } else if (path === 'checkout/order/cancel/promo') {
        if (fallas.cancel?.(st)) throw new Error('cancel 500');
        if (fallas.respuesta) return fallas.respuesta(st);   // contesta 200 pero sin cancelar
        if (st.abiertas.delete(b.userSessionId)) st.cancels++; st.orden.push('cancel');
        return { resultCode: 0, errorDescription: null };   // lo que contesta Movie de verdad (también si esa compra no existía)
      }
      return {};
    }, api: async () => { await espera(); if (fallas.seats?.(st)) throw new Error('seats 500'); st.orden.push('seats');
      return { areaLayout: [[{ rows: [{ physicalName: 'A', seats: [{ id: '1', status: 0 }, { id: '2', status: 1 }] }] }]] }; } };
  };
  let n = 0; const uuid = () => 'u' + (++n), sleep = async () => {};
  const show = { cinemaId: '001', session: '9', normal: { id: 'N', internalId: 'x', unitPrice: 100, normalTicketTypeCode: 'N', normalTicketTypePriceInCents: 100 } };
  const nuevo = (f) => { const F = falsa(f); return { F, L: ctx.MovieCore.crearLectorMovie({ post: F.post, api: F.api, uuid, sleep, client: {} }) }; };

  { // 12 lecturas pedidas a la vez, con fallas al azar en cada paso
    const { F, L } = nuevo({ add: () => Math.random() < 0.2, seats: () => Math.random() < 0.2 });
    await Promise.all(Array.from({ length: 12 }, () => L.enCola(() => L.leer(show)).catch(() => {})));
    assert.equal(F.st.max <= 1, true, 'nunca dos compras abiertas'); assert.equal(F.st.abiertas.size, 0, 'no queda ninguna abierta');
    assert.equal(F.st.adds, F.st.cancels, 'cada compra abierta se cancela');
  }
  { // dos pestañas (dos lectores) con la misma API y un candado compartido, como Web Locks: tampoco hay dos abiertas
    const F = falsa({ seats: () => Math.random() < 0.2 });
    let cola = Promise.resolve();
    const entrePestanas = (fn) => { const p = cola.then(fn); cola = p.catch(() => {}); return p; };
    const [A, B] = [1, 2].map(() => ctx.MovieCore.crearLectorMovie({ post: F.post, api: F.api, uuid, sleep, client: {}, entrePestanas }));
    await Promise.all(Array.from({ length: 12 }, (_, i) => (i % 2 ? A : B)).map((L) => L.enCola(() => L.leer(show)).catch(() => {})));
    assert.equal(F.st.max, 1, 'nunca dos compras abiertas entre pestañas'); assert.equal(F.st.abiertas.size, 0);
    // sin candado compartido sí se pisarían: la prueba de arriba tiene sentido
    const G = falsa(); const [C, D] = [1, 2].map(() => ctx.MovieCore.crearLectorMovie({ post: G.post, api: G.api, uuid, sleep, client: {} }));
    await Promise.all(Array.from({ length: 12 }, (_, i) => (i % 2 ? C : D)).map((L) => L.enCola(() => L.leer(show)).catch(() => {})));
    assert.equal(G.st.max, 2, 'sin candado, dos pestañas abren dos a la vez');
  }
  { // falla al abrir: se marca para el reintento; falla al leer: no
    const a = nuevo({ add: () => true }); const e1 = await a.L.leer(show).catch((e) => e); assert.equal(e1.enAlta, true);
    const b = nuevo({ seats: () => true }); const e2 = await b.L.leer(show).catch((e) => e); assert.equal(!!e2.enAlta, false); assert.equal(b.F.st.cancels, 1, 'cancela aunque falle la lectura');
  }
  { // se muestra el resultado antes de cancelar
    const { F, L } = nuevo(); let visto = null; await L.leer(show, () => { visto = F.st.orden.join(','); });
    assert.equal(visto, 'add,seats', 'alLeer corre antes del cancel'); assert.equal(F.st.orden.at(-1), 'cancel');
  }
  { // si no se puede cancelar, no se abre ninguna otra hasta poder
    let romper = true; const { F, L } = nuevo({ cancel: () => romper });
    await assert.rejects(L.leer(show), /no pude cancelar/); assert.ok(L.pendiente(), 'queda anotada');
    await assert.rejects(L.leer(show), /compra sin cancelar/); assert.equal(F.st.adds, 1, 'no abrió otra');
    romper = false; await L.leer(show); assert.equal(F.st.max, 1); assert.equal(F.st.abiertas.size, 0);
  }
  { // dos pestañas y una cancelación que no sale: la otra pestaña la ve, la cancela primero y recién ahí abre (v2.32)
    let romper = true, guardada = null, cola = Promise.resolve();
    const F = falsa({ cancel: () => romper });
    const entrePestanas = (fn) => { const p = cola.then(fn); cola = p.catch(() => {}); return p; };
    const compartida = { leer: () => guardada, guardar: (id) => { guardada = id; } };
    const [A, B] = [1, 2].map(() => ctx.MovieCore.crearLectorMovie({ post: F.post, api: F.api, uuid, sleep, client: {}, entrePestanas, compartida }));
    await assert.rejects(A.enCola(() => A.leer(show)), /no pude cancelar/); assert.ok(guardada, 'queda a la vista de las otras pestañas');
    await assert.rejects(B.enCola(() => B.leer(show)), /compra sin cancelar/); assert.equal(F.st.adds, 1, 'la otra pestaña no abre nada');
    romper = false; await B.enCola(() => B.leer(show));
    assert.equal(F.st.max, 1, 'nunca dos abiertas'); assert.equal(F.st.abiertas.size, 0); assert.equal(guardada, null);
  }
  { // no se puede cancelar nunca: ninguna pestaña abre otra hasta los 15 minutos (Movie la libera sola); reintentar no renueva la hora (v2.34)
    const { LIBERA_MOVIE } = ctx.MovieCore;
    let hora = 0, guardada = null, romper = true;
    const F = falsa({ cancel: () => romper });
    const compartida = { leer: () => (guardada && hora - guardada.at < LIBERA_MOVIE ? guardada.id : null), guardar: (id) => { guardada = id ? { id, at: hora } : null; } };
    const [A, B] = [1, 2].map(() => ctx.MovieCore.crearLectorMovie({ post: F.post, api: F.api, uuid, sleep, client: {}, compartida, ahora: () => hora }));
    await assert.rejects(A.leer(show), /no pude cancelar/);
    hora = LIBERA_MOVIE - 1;
    await assert.rejects(A.leer(show), /compra sin cancelar/); await assert.rejects(B.leer(show), /compra sin cancelar/);
    assert.equal(F.st.adds, 1, 'antes de los 15 minutos nadie abre otra'); assert.equal(guardada.at, 0, 'la hora es la de la compra, no la del reintento');
    hora = LIBERA_MOVIE; romper = false;
    await A.leer(show); assert.equal(F.st.adds, 2, 'pasados los 15 minutos vuelve a leer, sin recargar la página');
  }
  { // la pestaña muere con la compra abierta (se cuelga, o se cierra y la cancelación de salida no llega): la que sigue
    // la ve anotada, la cancela primero y recién ahí abre la suya (v2.40)
    let guardada = null, cola = Promise.resolve();
    const F = falsa();
    const entrePestanas = (fn) => { const p = cola.then(fn); cola = p.catch(() => {}); return p; };
    const compartida = { leer: () => guardada, guardar: (id) => { guardada = id; } };
    const colgada = { post: F.post, api: () => new Promise(() => {}) };   // la pestaña A abre la compra y no vuelve nunca
    const A = ctx.MovieCore.crearLectorMovie({ post: colgada.post, api: colgada.api, uuid, sleep, client: {}, compartida });
    const B = ctx.MovieCore.crearLectorMovie({ post: F.post, api: F.api, uuid, sleep, client: {}, entrePestanas, compartida });
    A.leer(show).catch(() => {}); await new Promise((r) => setTimeout(r, 30));
    assert.equal(F.st.abiertas.size, 1, 'A dejó una compra abierta'); assert.ok(guardada, 'anotada al abrir, no recién cuando falla cancelar');
    await B.enCola(() => B.leer(show));
    assert.equal(F.st.max, 1, 'la pestaña siguiente no abre una segunda'); assert.equal(F.st.abiertas.size, 0, 'y la huérfana queda cancelada'); assert.equal(guardada, null);
  }
  { // Movie tarda tanto en abrir que el pedido se corta, contesta que canceló y recién después la abre: se espera un
    // minuto y se cancela de nuevo antes de abrir otra, también desde otra pestaña (v2.45)
    const { ESPERA_ALTA } = ctx.MovieCore;
    let hora = 0, guardada = null, tardar = true, adds = 0; const abiertas = new Set(); let max = 0;
    const post = async (path, b) => {
      if (!path.includes('tickets/add')) { abiertas.delete(b.userSessionId); return { resultCode: 0 }; }
      adds++;
      if (tardar) { hora += 15e3; setTimeout(() => abiertas.add(b.userSessionId), 5); throw new Error('sin respuesta'); }
      abiertas.add(b.userSessionId); max = Math.max(max, abiertas.size); return {};
    };
    const api = async () => ({ areaLayout: [[{ rows: [{ physicalName: 'A', seats: [{ id: '1', status: 0 }] }] }]] });
    const compartida = { leer: () => guardada?.id || null, noAntes: () => guardada?.noAntes || 0, guardar: (id, noAntes) => { guardada = id ? { id, noAntes } : null; } };
    const [A, B] = [1, 2].map(() => ctx.MovieCore.crearLectorMovie({ post, api, uuid, sleep, client: {}, compartida, ahora: () => hora }));
    await assert.rejects(A.leer(show), /tardó demasiado/); assert.ok(A.pendiente(), 'queda anotada aunque la cancelación haya dicho que sí');
    await new Promise((r) => setTimeout(r, 20)); assert.equal(abiertas.size, 1, 'Movie la abrió después');
    tardar = false;
    await assert.rejects(A.leer(show), /compra sin cancelar/); await assert.rejects(B.leer(show), /compra sin cancelar/); assert.equal(adds, 1, 'en ese minuto nadie abre otra');
    hora += ESPERA_ALTA;
    await B.leer(show); assert.equal(max, 1, 'nunca dos abiertas'); assert.equal(abiertas.size, 0, 'la que apareció tarde queda cancelada');
  }
  { // la pestaña se cierra o se recarga mientras Movie todavía está abriendo: la que sigue espera antes de cancelar y abrir (v2.45)
    const { ESPERA_ALTA } = ctx.MovieCore;
    let hora = 0, guardada = null; const abiertas = new Set(); let max = 0, adds = 0;
    const abrir = (id) => { abiertas.add(id); max = Math.max(max, abiertas.size); };
    const api = async () => ({ areaLayout: [[{ rows: [{ physicalName: 'A', seats: [{ id: '1', status: 0 }] }] }]] });
    const compartida = { leer: () => guardada?.id || null, noAntes: () => guardada?.noAntes || 0, guardar: (id, noAntes) => { guardada = id ? { id, noAntes } : null; } };
    let tarde; const muerta = async (path, b) => { tarde = b.userSessionId; return new Promise(() => {}); };
    const viva = async (path, b) => { if (path.includes('tickets/add')) { adds++; abrir(b.userSessionId); } else abiertas.delete(b.userSessionId); return { resultCode: 0 }; };
    const A = ctx.MovieCore.crearLectorMovie({ post: muerta, api, uuid, sleep, client: {}, compartida, ahora: () => hora });
    const B = ctx.MovieCore.crearLectorMovie({ post: viva, api, uuid, sleep, client: {}, compartida, ahora: () => hora });
    A.leer(show).catch(() => {}); await new Promise((r) => setTimeout(r, 5));
    hora = 2e3; await assert.rejects(B.leer(show), /compra sin cancelar/); assert.equal(B.esperando(), true); assert.equal(adds, 0, 'no se abre otra mientras no se sabe');
    abrir(tarde);   // Movie termina de abrir la primera
    hora = ESPERA_ALTA; await B.leer(show); assert.equal(max, 1, 'nunca dos abiertas'); assert.equal(abiertas.size, 0);
  }
  { // al cerrarse, una pestaña cancela solo la compra que abrió ella: la anotada por otra pestaña la está usando esa otra (v2.40)
    let guardada = 'f'.repeat(32);   // otra pestaña tiene una compra abierta
    const F = falsa();
    const L = ctx.MovieCore.crearLectorMovie({ post: F.post, api: F.api, uuid, sleep, client: {}, compartida: { leer: () => guardada, guardar: (id) => { guardada = id; } } });
    assert.equal(L.pendiente(), guardada, 'la ve (antes de abrir otra, la cancela)'); assert.equal(L.propia(), null, 'pero no es suya: al cerrarse no la toca');
  }
  { // Movie contesta 200 pero sin cancelar (vacío, o con error adentro): no cuenta como cancelada y no se abre otra (v2.40)
    for (const respuesta of [() => null, () => ({ resultCode: 7, errorDescription: 'x' }), () => ({ success: false }), () => 'ok']) {
      const { F, L } = nuevo({ respuesta });
      await assert.rejects(L.leer(show), /no pude cancelar/); await assert.rejects(L.leer(show), /compra sin cancelar/);
      assert.equal(F.st.adds, 1, 'no abrió otra'); assert.equal(F.st.max, 1);
    }
  }
  { // el candado del navegador rechaza: dos pestañas se coordinan con el anotado en el guardado (v2.45.1)
    const { conReserva, candadoGuardado } = ctx.MovieCore;
    const F = falsa(); let v = null; const guardado = { leer: () => v, guardar: (x) => { v = x; } }, pausa = (ms) => new Promise((r) => setTimeout(r, ms / 20));
    const [A, B] = ['a', 'b'].map((yo) => ctx.MovieCore.crearLectorMovie({ post: F.post, api: F.api, uuid, sleep, client: {}, entrePestanas: conReserva(() => Promise.reject(new Error('denegado')), candadoGuardado({ guardado, sleep: pausa, yo })) }));
    await Promise.all(Array.from({ length: 8 }, (_, i) => (i % 2 ? A : B)).map((L) => L.enCola(() => L.leer(show))));
    assert.equal(F.st.max, 1, 'nunca dos abiertas'); assert.equal(F.st.adds, 8); assert.equal(F.st.abiertas.size, 0);
    let n = 0; await assert.rejects(conReserva((fn) => fn(), () => { n++; })(async () => { throw new Error('de la lectura'); }), /de la lectura/); assert.equal(n, 0, 'un error de la lectura no se repite con la reserva');
  }
  { // el candado entre pestañas rechaza (navegador raro): la lectura sigue con la cola de la pestaña, no queda colgada (v2.40)
    const F = falsa();
    const L = ctx.MovieCore.crearLectorMovie({ post: F.post, api: F.api, uuid, sleep, client: {}, entrePestanas: () => Promise.reject(new Error('locks no anda')) });
    const r = await L.enCola(() => L.leer(show)); assert.equal(r.total, 2); assert.equal(F.st.abiertas.size, 0);
    // un error de la lectura misma no se repite por eso
    const G = falsa({ add: () => true });
    const M = ctx.MovieCore.crearLectorMovie({ post: G.post, api: G.api, uuid, sleep, client: {}, entrePestanas: (fn) => fn() });
    await assert.rejects(M.enCola(() => M.leer(show)), /add 500/);
  }
  { // sin Web Locks: candado anotado en lo guardado del navegador; dos pestañas tampoco abren dos a la vez (v2.40)
    const { candadoGuardado } = ctx.MovieCore;
    let caja = null; const guardado = { leer: () => caja, guardar: (v) => { caja = v; } };
    const pausa = (ms) => new Promise((r) => setTimeout(r, ms / 20));
    const F = falsa();
    const [A, B] = ['a', 'b'].map((yo) => ctx.MovieCore.crearLectorMovie({ post: F.post, api: F.api, uuid, sleep, client: {}, entrePestanas: candadoGuardado({ guardado, sleep: pausa, yo }) }));
    await Promise.all(Array.from({ length: 10 }, (_, i) => (i % 2 ? A : B)).map((L) => L.enCola(() => L.leer(show))));
    assert.equal(F.st.max, 1, 'nunca dos abiertas'); assert.equal(F.st.adds, 10); assert.equal(caja, null, 'el candado se suelta');
    // candado de una pestaña que murió: vence solo
    let hora = 1e6; caja = { yo: 'muerta', at: hora };
    const c = candadoGuardado({ guardado, sleep: async () => { hora += 30e3; }, yo: 'c', ahora: () => hora });
    assert.equal(await c(async () => 'leyó'), 'leyó');
    // el navegador no deja guardar nada: no hay candado, pero la lectura sale
    const sinGuardar = candadoGuardado({ guardado: { leer: () => null, guardar() {} }, sleep: pausa, yo: 'd' });
    assert.equal(await sinGuardar(async () => 7), 7);
  }
}
console.log('OK: Movie nunca tiene dos compras abiertas (v2.22.1)');
{
  // Lo guardado en el navegador no se cree a ciegas, y un dato roto del cine no tira la sala entera (v2.40)
  const { rehidratar, compactar, resumenSala, resumenGrupo, resumenLife } = ctx.MovieCore;
  const buena = resumenSala({ areaLayout: [[{ description: 'SALA 1', rows: [{ physicalName: 'A', seats: [{ status: 0 }, null, { blankSpace: true }, { status: 1 }] }, null, { physicalName: 'B' }] }, null]] });
  assert.equal(buena.total, 2, 'un asiento o una fila en null se saltean'); assert.equal(buena.libres, 1);
  const mala = { ...compactar(buena), libres: '<img src=x onerror=alert(1)>', total: '9"><b>', sala: 5, ventaWeb: 'no' };
  mala.filas[0].c = 'f<o>'; mala.filas[0].ids = ['<i>', 3]; mala.filas[0].nombre = { toString: () => 'A' };
  const r = rehidratar(mala);
  assert.equal(r.libres, 0); assert.equal(r.total, 0); assert.equal(typeof r.sala, 'string'); assert.equal(r.ventaWeb, true);
  assert.equal(r.filas[0].cells.join(''), 'f o ', 'casillas: solo f, o, w, c o pasillo');
  assert.equal(r.filas[0].ids.join('|'), '<i>|3||', 'un id por casilla, siempre texto (se escapa al dibujar)'); assert.equal(r.filas[0].ids.every((x) => typeof x === 'string'), true);
  assert.throws(() => rehidratar({ filas: 5 }), 'forma rota: tira error y quien llama borra lo guardado');
  const enorme = rehidratar({ total: 1e999, libres: 1e999, filas: [{ nombre: 'A', c: 'f'.repeat(1500000), best: 1e999 }, ...Array.from({ length: 5000 }, () => ({ nombre: 'B', c: 'f' }))] });
  assert.equal(enorme.total, 0, 'un número infinito guardado no se muestra como "Infinity libres"'); assert.equal(enorme.filas[0].best, 0);
  assert.ok(enorme.filas.length <= 200 && enorme.filas[0].cells.length <= 200, 'una sala guardada disparatada se corta: no traba la pestaña');
  const g = resumenGrupo({ asientos: { Res: { MapInfo: { rows: [{ Id: 1, seats: [{ Number: 7, State: 1 }, null, { Number: 'A2', State: 2 }] }, null] } } } });
  assert.equal(g.total, 2, 'Grupocine: número de asiento como número y asiento null'); assert.equal(g.libres, 1);
  const t0 = Date.now();
  const l = resumenLife({ data: { columns: 400000, seats: [{ column: 1, rowNumber: 1, status: 'AVAILABLE' }, { column: 400000, rowNumber: 1, status: 'AVAILABLE' }, { column: 2, rowNumber: 9e9, status: 'AVAILABLE' }] } });
  assert.equal(l.total, 1, 'Life: columnas o filas disparatadas se ignoran'); assert.ok(Date.now() - t0 < 500, 'y no cuelgan la pestaña');
}
{
  // El resto de la página usa del núcleo solo lo que el núcleo le pasa. En la 2.40.0 de prueba, una constante del núcleo
  // usada afuera sin pasarla (GRACIA_ASIENTOS) hacía que una búsqueda guardada con salas contadas se borrara al recargar.
  const pagina = html.split('</script>').find((x) => x.includes('} = window.MovieCore;'));
  const traidos = new Set(pagina.match(/const \{([^}]*)\} = window\.MovieCore;/)[1].split(',').map((x) => x.trim()));
  const exportados = new Set(core.match(/root\.MovieCore = \{([^}]*)\}/)[1].split(',').map((x) => x.trim()));
  for (const n of traidos) assert.ok(exportados.has(n), `la página pide "${n}" al núcleo y el núcleo no lo exporta`);
  const delNucleo = [...core.matchAll(/^  (?:const|let|function|async function) ([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
  const sinTextos = pagina.replace(/\/\/[^\n]*/g, '').replace(/'(?:[^'\\\n]|\\.)*'/g, "''");   // sin comentarios ni textos entre comillas simples
  for (const n of delNucleo) {
    if (traidos.has(n) || !new RegExp(`(?<![\\w$.'\"-])${n.replace(/\$/g, '\\$')}(?![\\w$:'\"-])`).test(sinTextos)) continue;
    assert.ok(new RegExp(`(?:const|let|var|function)\\s+${n}\\b`).test(pagina), `la página usa "${n}", que existe solo dentro del núcleo: hay que exportarlo y traerlo`);
  }
}
console.log('OK: datos guardados o rotos (v2.40)');
{
  // "¿Qué hay para ver?": hora de cada función (Uruguay, UTC−3) y filtro de día, complejo y horario
  const { msFuncion, enHorario } = ctx.MovieCore;
  const movie = { date: '16/12/2026', hour: '20:30', cinemaId: '001' };
  assert.equal(new Date(msFuncion(movie)).toISOString(), '2026-12-16T23:30:00.000Z', 'Movie: 20:30 en Uruguay = 23:30 UTC');
  assert.equal(msFuncion({ ms: 123 }), 123, 'Life/Grupocine ya traen ms');
  assert.ok(Number.isNaN(msFuncion({ date: 'x', hour: '' })), 'dato raro: NaN, no una fecha inventada');
  const antes = Date.UTC(2026, 11, 16, 12);   // 9:00 en Uruguay
  assert.equal(enHorario(movie, { dia: '2026-12-16', ahora: antes }), true);
  assert.equal(enHorario(movie, { dia: '2026-12-17', ahora: antes }), false, 'otro día');
  assert.equal(enHorario(movie, { dia: '2026-12-16', cine: '002', ahora: antes }), false, 'otro complejo');
  assert.equal(enHorario(movie, { dia: '2026-12-16', desde: '20', ahora: antes }), true, '20:30 entra en "desde las 20"');
  assert.equal(enHorario(movie, { dia: '2026-12-16', desde: '22', ahora: antes }), false, '20:30 no entra en "desde las 22"');
  assert.equal(enHorario({ ...movie, hour: '00:15', date: '17/12/2026' }, { dia: '2026-12-17', desde: '22', ahora: antes }), false, 'la de las 00:15 es del día siguiente y antes de las 22');
  const empezada = Date.UTC(2026, 11, 16, 23, 45);   // 20:45: empezó hace 15 min
  assert.equal(enHorario(movie, { dia: '2026-12-16', ahora: empezada }), false, 'empezada hace más de 10 min: no entra');
  assert.equal(enHorario(movie, { dia: '2026-12-16', ahora: Date.UTC(2026, 11, 16, 23, 35) }), true, 'empezada hace 5 min: entra');
}
console.log('OK: ¿Qué hay para ver? (v2.25)');

// Intermediario de Life (intermediario-life/worker.js): solo mapas de funciones reales y límite por IP
{
  const ID = '0a1b2c3d-1111-2222-3333-444455556666', OTRO = 'ffffffff-1111-2222-3333-444455556666';
  const pedidos = [];
  let lifeCae = false, carteleraCae = false;
  globalThis.fetch = async (u) => {
    pedidos.push(String(u).replace('https://www.lifecinemas.com.uy', ''));
    if (lifeCae || (carteleraCae && String(u).endsWith('/api/movie'))) return new Response('error', { status: 500 });
    if (String(u).endsWith('/api/movie')) return Response.json({ success: true, data: [{ name: 'Peli', schedules: [{ id: ID }] }] });
    return Response.json({ success: true, data: { seats: [] } });
  };
  let n = 0;
  const nuevo = async () => (await import(`./intermediario-life/worker.js?v=${++n}`)).default;
  const pedir = (w, path, env, ip = '1.1.1.1') => w.fetch(new Request('https://x.workers.dev' + path, { headers: { 'CF-Connecting-IP': ip, Origin: 'https://rodrigopedettitrabajos-hub.github.io' } }), env);

  let w = await nuevo();
  let r = await pedir(w, `/api/seat/schedule/${ID}`);
  assert.equal(r.status, 200, 'mapa de una función de la cartelera: pasa');
  assert.equal(r.headers.get('Cache-Control'), 'public, max-age=20');
  assert.deepEqual(pedidos, ['/api/movie', `/api/seat/schedule/${ID}`]);
  pedidos.length = 0;
  r = await pedir(w, `/api/seat/schedule/${OTRO}`);
  assert.equal(r.status, 400, 'id inventado: se corta (400, no 404, para que el buscador no apague los mapas)');
  assert.ok(!pedidos.some((p) => p.includes(OTRO)), 'el id inventado nunca llega a Life');
  pedidos.length = 0;
  for (let i = 0; i < 5; i++) await pedir(w, `/api/seat/schedule/${OTRO}`);
  assert.equal(pedidos.length, 0, 'ids inventados seguidos no vuelven a leer la cartelera (hasta 20 s)');
  assert.equal((await pedir(w, '/api/otra')).status, 404, 'otras rutas: no permitido');
  assert.equal((await pedir(w, '/api/movie')).status, 200, 'cartelera: pasa');

  w = await nuevo(); lifeCae = true;
  r = await pedir(w, `/api/seat/schedule/${ID}`);
  assert.equal(r.status, 503, 'sin cartelera no se puede revisar: no pasa');
  r = await pedir(w, '/api/movie');
  assert.equal(r.status, 500); assert.equal(r.headers.get('Cache-Control'), null, 'un error de Life no se guarda en el navegador');
  lifeCae = false;

  // la cartelera de Life falla un rato: los mapas siguen saliendo con la última lista buena (hasta 10 minutos)
  {
    const reloj = Date.now; let t = reloj();
    Date.now = () => t;
    try {
      w = await nuevo();
      assert.equal((await pedir(w, `/api/seat/schedule/${ID}`)).status, 200);
      t += 61e3; carteleraCae = true; pedidos.length = 0;
      assert.equal((await pedir(w, `/api/seat/schedule/${ID}`)).status, 200, 'la cartelera falla una vez: el mapa sale igual con la lista anterior');
      assert.deepEqual(pedidos, ['/api/movie', `/api/seat/schedule/${ID}`]);
      pedidos.length = 0;
      for (let i = 0; i < 5; i++) assert.equal((await pedir(w, `/api/seat/schedule/${ID}`)).status, 200);
      assert.ok(!pedidos.includes('/api/movie'), 'tras la falla no se insiste con la cartelera por 20 s');
      assert.equal((await pedir(w, `/api/seat/schedule/${OTRO}`)).status, 400, 'un id inventado sigue sin pasar');
      t += 21e3; pedidos.length = 0;
      await pedir(w, `/api/seat/schedule/${ID}`);
      assert.equal(pedidos[0], '/api/movie', 'pasados los 20 s se vuelve a probar');
      t += 600e3;
      assert.equal((await pedir(w, `/api/seat/schedule/${ID}`)).status, 503, 'una lista de más de 10 minutos ya no sirve');
      carteleraCae = false; t += 21e3;
      assert.equal((await pedir(w, `/api/seat/schedule/${ID}`)).status, 200, 'cuando Life vuelve, todo sigue');
    } finally { Date.now = reloj; carteleraCae = false; }
  }

  r = await w.fetch(new Request('https://x.workers.dev/api/movie', { headers: { Origin: 'null' } }));
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), 'https://rodrigopedettitrabajos-hub.github.io', 'el origen null ya no se acepta');
  for (const [origen, pasa] of [['https://cartelerasuy.pages.dev', true], ['https://rodrigopedettitrabajos-hub.github.io', true], ['https://prueba.cartelerasuy.pages.dev', false], ['https://cartelerasuy.pages.dev.otro.com', false]]) {
    r = await w.fetch(new Request('https://x.workers.dev/api/movie', { headers: { Origin: origen } }));
    assert.equal(r.headers.get('Access-Control-Allow-Origin') === origen, pasa, `origen ${origen}: ${pasa ? 'pasa' : 'no pasa'}`);
  }

  // Life contesta 200 pero sin funciones: no pisa la última lista buena (v2.45)
  {
    const reloj = Date.now, red = globalThis.fetch; let t = reloj();
    Date.now = () => t;
    try {
      w = await nuevo();
      assert.equal((await pedir(w, `/api/seat/schedule/${ID}`)).status, 200);
      for (const rara of [{ success: false, data: [] }, { success: true, data: null }, null]) {
        t += 61e3;
        globalThis.fetch = async (u) => (String(u).endsWith('/api/movie') ? Response.json(rara) : red(u));
        assert.equal((await pedir(w, `/api/seat/schedule/${ID}`)).status, 200, 'una cartelera vacía no apaga los mapas');
      }
    } finally { Date.now = reloj; globalThis.fetch = red; }
  }

  let usados = 0;
  const env = { LIMITE: { limit: async ({ key }) => { assert.equal(key, '9.9.9.9'); return { success: ++usados <= 2 }; } } };
  assert.equal((await pedir(w, '/api/movie', env, '9.9.9.9')).status, 200);
  assert.equal((await pedir(w, '/api/movie', env, '9.9.9.9')).status, 200);
  r = await pedir(w, '/api/movie', env, '9.9.9.9');
  assert.equal(r.status, 429, 'pasado el límite: 429'); assert.equal(r.headers.get('Retry-After'), '60');
}
console.log('OK: intermediario de Life');

// semana: 7 días desde hoy; una película especial muestra la semana de su primera función (v2.28)
{
  const { semanaDe } = ctx.MovieCore;
  let v = plain(semanaDe(['2026-12-16', '2026-12-22', '2026-12-23', '2027-01-09'], '2026-12-16'));
  assert.deepEqual(v, { desde: '2026-12-16', hasta: '2026-12-22', especial: false, despues: ['2026-12-23', '2027-01-09'] });
  v = plain(semanaDe(['2027-01-09', '2027-01-10', '2027-01-20'], '2026-12-16'));
  assert.deepEqual(v, { desde: '2027-01-09', hasta: '2027-01-15', especial: true, despues: ['2027-01-20'] }, 'especial: arranca en su primera función');
  v = plain(semanaDe(['2026-12-15', '2026-12-28'], '2026-12-30'));
  assert.deepEqual(v, { desde: '2026-12-30', hasta: '2027-01-05', especial: false, despues: [] }, 'cruza el año y descarta fechas pasadas');
}
console.log('OK: semana de 7 días (v2.28)');

// Movie cuenta solo las 15 de la página; Life y Grupocine, todo lo filtrado (v2.30.5)
{
  const { POR_PAGINA, cortarPagina, aContarDe } = ctx.MovieCore;
  assert.equal(POR_PAGINA, 15);
  assert.deepEqual(plain(cortarPagina(112, 0)), [0, 15, 8, 0]);
  assert.deepEqual(plain(cortarPagina(112, 7)), [105, 112, 8, 7], 'última página, incompleta');
  assert.deepEqual(plain(cortarPagina(20, 5)), [15, 20, 2, 1], 'una página que ya no existe va a la última');
  assert.deepEqual(plain(cortarPagina(0, 0)), [0, 0, 1, 0]);
  const todas = Array.from({ length: 112 }, (_, i) => 'k' + i);
  const [d, h] = cortarPagina(todas.length, 1), pag = todas.slice(d, h);
  const movie = aContarDe({ id: '1' }, todas, pag);
  assert.equal(movie.length, 15, 'Movie: nunca más de una página de compras de prueba');
  assert.ok(movie.length <= POR_PAGINA && movie.every((k) => pag.includes(k)));
  assert.deepEqual(plain(aContarDe({ id: '1' }, ['k3', 'k20'], ['k3', 'k99'])), ['k3'], 'Movie: solo lo de la página que sigue visible');
  assert.equal(aContarDe({ life: true }, todas, pag).length, 112, 'Life: todo lo filtrado');
  assert.equal(aContarDe({ grupo: true }, todas, pag).length, 112, 'Grupocine: todo lo filtrado');
}
console.log('OK: Movie cuenta solo la página (v2.30.5)');

// Lo que el buscador recuerda: formas de pago, fechas y asientos leídos (v2.32)
{
  const { pagosElegidos, recordarPagos, ajustarRango, vencida } = ctx.MovieCore;
  const A = ['Débito', 'Antel'], B = ['Débito', 'Antel', 'Itaú'];
  assert.deepEqual(plain(pagosElegidos(null, B)), B, 'sin nada guardado: todas');
  let g = recordarPagos(null, A, new Set(['Débito']));   // apagó Antel
  assert.deepEqual(plain(pagosElegidos(g, B)), ['Débito', 'Itaú'], 'una forma de pago nueva aparece marcada');
  g = recordarPagos(null, A, new Set(), 'solo'); g = recordarPagos(g, A, new Set(['Antel']));   // "ninguna" y después Antel
  assert.deepEqual(plain(pagosElegidos(g, B)), ['Antel'], 'solo Antel sigue siendo solo Antel');
  g = recordarPagos(g, ['Débito'], new Set(['Débito']));
  assert.deepEqual(plain(pagosElegidos(g, B)), ['Débito', 'Antel'], 'no se olvida lo elegido en otra película');
  assert.deepEqual(plain(pagosElegidos(['Débito'], B)), B, 'el formato viejo se ignora');

  const F = ['2026-12-22', '2026-12-23'];
  assert.deepEqual(plain(ajustarRango('2026-12-21', '2026-12-21', F)), { desde: '', hasta: '', vacio: true }, 'hoy sin funciones: todas, y se avisa');
  assert.deepEqual(plain(ajustarRango('2026-12-26', '2026-12-27', F)), { desde: '', hasta: '', vacio: true }, 'finde sin funciones');
  assert.deepEqual(plain(ajustarRango('2026-12-21', '2026-12-23', F)), { desde: '2026-12-22', hasta: '2026-12-23', vacio: false });
  assert.deepEqual(plain(ajustarRango('2026-12-23', '2026-12-24', ['2026-12-22', '2026-12-25'])), { desde: '', hasta: '', vacio: true }, 'día sin funciones en el medio: también se avisa');
  assert.deepEqual(plain(ajustarRango('', '', F)), { desde: '', hasta: '', vacio: false });
  assert.deepEqual(plain(ajustarRango('2026-12-21', '2026-12-21', [])), { desde: '2026-12-21', hasta: '2026-12-21', vacio: false }, 'sin datos: no se toca');

  assert.equal(vencida(0, 10 * 60e3), false, 'a los 10 minutos todavía vale'); assert.equal(vencida(0, 10 * 60e3 + 1), true);
  assert.equal(vencida(new Date(0), 11 * 60e3), true, 'acepta fechas'); assert.equal(vencida(undefined, 1), true, 'sin hora: vencida');
}
console.log('OK: pagos, fechas y asientos recordados (v2.32)');

// "¿Qué hay para ver?": un complejo caído no es lo mismo que una película que no respondió (v2.34)
{
  const { sinRespuesta } = ctx.MovieCore, p = (cine, ok) => ({ cine, ok });
  assert.deepEqual(plain(sinRespuesta([p('A', true), p('A', false), p('B', false), p('B', false), p('C', true)])), { caidos: ['B'], parciales: ['A'] });
  assert.deepEqual(plain(sinRespuesta([])), { caidos: [], parciales: [] });
}
console.log('OK: complejos sin respuesta (v2.34)');

// Duración en horas y minutos (v2.35)
{
  const { duracionTxt } = ctx.MovieCore;
  assert.equal(duracionTxt(175), '2 h 55 min (175 min)');
  assert.equal(duracionTxt('120'), '2 h (120 min)');
  assert.equal(duracionTxt(45), '45 min');
  for (const v of [0, null, undefined, '', 'sin dato', -5]) assert.equal(duracionTxt(v), '', 'sin dato no se muestra');
}
console.log('OK: duración (v2.35)');

// Puntajes: ante la duda, ninguno (v2.36)
{
  const { claveTitulo, juntarCartelera, elegirPelicula, leerOmdb, rtDeWikipedia, rtDeWikidata, leerNotasImdb, leerMdblist } = await import('./puntajes.mjs');
  assert.equal(claveTitulo('¡DUNA: Parte Tres!'), claveTitulo('Duna - parte tres'));
  assert.equal(claveTitulo('La Sirvienta'), 'la sirvienta');
  const l = juntarCartelera({
    movie: { items: [{ content: { title: 'Duna: Parte Tres', genre: 'Acción', releaseDate: '2026-12-16T00:00:00', director: ['Denis Villeneuve'] } }, { content: { title: 'Royal Opera: Tosca', genre: 'Opera' } }, { content: { title: 'Muestra', stripe: 'Mas Cultura' } }] },
    life: { data: [{ name: 'DUNA: PARTE TRES', genre: 'Acción', schedules: [{}] }, { name: 'Sin funciones', schedules: [] }] },
    grupo: null,
  });
  assert.deepEqual(plain(l), [{ clave: 'duna parte tres', titulo: 'Duna: Parte Tres', anio: 2026, directores: ['Denis Villeneuve'], min: null }], 'una sola vez, sin óperas ni Más Cultura, aunque falte un cine');
  const peli = (directores, anio = 2026) => ({ clave: 'la casa', anio, directores }), x = (id, anio, dir, titulo = 'La casa') => ({ id, anio, directores: [dir], titulos: [titulo] });
  assert.equal(elegirPelicula(peli(['Álex Montoya']), [x(1, 2026, 'Otra Persona'), x(2, 2024, 'Alex Montoya')]).id, 2, 'manda el director');
  assert.equal(elegirPelicula(peli([]), [x(1, 2025, 'A'), x(2, 2024, 'B')]), null, 'dos iguales y sin director: ninguna');
  assert.equal(elegirPelicula(peli([]), [x(1, 1990, 'A'), x(2, 2024, 'B')]).id, 2);
  assert.equal(elegirPelicula(peli([]), [x(1, 2026, 'A', 'La casa del terror')]), null, 'título parecido no alcanza');
  assert.equal(elegirPelicula(peli(['A']), [x(1, 2026, 'A', 'The House')]).id, 1, 'mismo director y año con otro título');
  // caso real: "La casa" en Life (107 min) no es la española de 2024 (81 min)
  assert.equal(elegirPelicula({ ...peli([]), min: 107 }, [{ ...x(1, 2024, 'A'), min: 81 }]), null, 'mismo título pero dura otra cosa');
  assert.equal(elegirPelicula({ ...peli([]), min: 107 }, [{ ...x(1, 2024, 'A'), min: 81 }, { ...x(2, 2025, 'B'), min: 98 }]).id, 2);
  assert.equal(ctx.MovieCore.minutosLife([{ startDate: 1e12 }, { startDate: 1e12, endDate: 1e12 + 107 * 60e3 }]), 107); assert.equal(ctx.MovieCore.minutosLife(null), null);
  assert.deepEqual(leerOmdb({ imdbRating: '7.5', Ratings: [{ Source: 'Rotten Tomatoes', Value: '0%' }] }), { imdb: 7.5, rt: 0 });
  assert.deepEqual(leerOmdb({ imdbRating: 'N/A', Ratings: [] }), { imdb: null, rt: null });
  // Rotten Tomatoes desde Wikipedia: textos reales
  assert.equal(rtDeWikipedia('On review aggregator [[Rotten Tomatoes]], 39% of 370 critics gave the film a positive review'), 39);
  assert.equal(rtDeWikipedia('website [[Rotten Tomatoes]], the film holds an approval rating of 96% based on 25 reviews'), 96);
  assert.equal(rtDeWikipedia('===Critical response===\n{{RT prose|93|8.2|288|John Malkovich'), 93);
  assert.equal(rtDeWikipedia("<ref>{{cite web|title=Sinks to MCU's Lowest [[Rotten Tomatoes]] Score at 45%}}</ref> Sin nota."), null, 'los títulos de las citas no cuentan');
  assert.equal(rtDeWikipedia(undefined), null);
  const rt = (v, dia, quien = 'Q105584') => ({ mainsnak: { datavalue: { value: v } }, qualifiers: { P447: [{ datavalue: { value: { id: quien } } }], P585: [{ datavalue: { value: { time: dia } } }] } });
  assert.equal(rtDeWikidata({ P444: [rt('45%', '+2026-12-17'), rt('39%', '+2026-12-21'), rt('5.0/10', '+2026-12-22'), rt('38/100', '+2026-12-22', 'Q150248')] }), 39, 'la más nueva, y solo la de Rotten Tomatoes');
  assert.equal(rtDeWikidata({}), null);
  assert.deepEqual(leerMdblist({ ratings: [{ source: 'imdb', value: 6.7 }, { source: 'tomatoes', value: 39 }, { source: 'popcorn', value: 84 }, { source: 'letterboxd', value: 2.7, url: '/film/two-pianos/' }] }), { rt: 39, publico: 84, lb: 2.7, lbPagina: '/film/two-pianos/' });
  assert.deepEqual(leerMdblist({ ratings: [{ source: 'tomatoes', value: null }, { source: 'popcorn', value: 0 }, { source: 'letterboxd', value: 54, url: '//otro.sitio' }] }), { rt: null, publico: null, lb: null, lbPagina: null }, 'vacío o 0 es "sin nota"');
  assert.deepEqual(leerMdblist({}), { rt: null, publico: null, lb: null, lbPagina: null });
  assert.deepEqual([...leerNotasImdb('tconst\taverageRating\tnumVotes\ntt1\t7.5\t100\ntt2\t5.0\t9\n', ['tt1', 'tt3'])], [['tt1', 7.5]]);
  // v2.40: datos raros de afuera
  const { limpio } = await import('./puntajes.mjs');
  assert.equal(limpio('::error::rompo\nel registro'), ': :error: :rompo el registro', 'un título no puede hacerse pasar por una orden de GitHub');
  assert.equal(limpio('x'.repeat(500)).length, 200);
  assert.equal(rtDeWikipedia('<ref name="a" /> En [[Rotten Tomatoes]] tiene 81% <ref>otra</ref>'), 81, 'las notas al pie se sacan igual que antes');
  const t0 = Date.now();
  assert.equal(rtDeWikipedia('<ref '.repeat(200000) + '[[Rotten Tomatoes]] 55%'), null);
  assert.ok(Date.now() - t0 < 2000, 'un artículo con miles de <ref sin cerrar no traba la corrida');
  const raras = juntarCartelera({ movie: { items: [{ content: { title: 'Sin Fecha', releaseDate: null, duration: 1 } }] }, life: { data: 'roto' }, grupo: null });
  assert.equal(raras[0].anio, null, 'sin fecha de estreno no es 1970');
  assert.equal(raras[0].min, null, 'duración 1 = todavía no se sabe');
  assert.equal(juntarCartelera({ movie: { items: Array.from({ length: 400 }, (_, i) => ({ content: { title: 'Peli ' + i } })) } }).length, 150, 'una cartelera gigante no dispara cientos de consultas');
}
console.log('OK: puntajes (v2.36)');

// Próximos estrenos: solo fechas futuras, por fecha y sin repetir (v2.39)
{
  const { ordenarEstrenos } = ctx.MovieCore, p = (title, estreno) => ({ title, estreno });
  const l = ordenarEstrenos([p('Shrek 5', '2027-06-30'), p('Duna', '2026-12-16'), p('Hoy', '2026-12-24'), p('La Bola Negra', '2027-01-07'), p('Angry Birds 3', '2027-01-07'), p('SHREK 5', '2027-06-30'), p('Sin fecha', ''), p('Rara', undefined)], '2026-12-24');
  assert.deepEqual(plain(l.map((m) => m.title)), ['Angry Birds 3', 'La Bola Negra', 'Shrek 5']);
}
{ // v2.40: una fecha que no existe no es un estreno
  const l = ctx.MovieCore.ordenarEstrenos([{ title: 'A', estreno: '2027-99-99' }, { title: 'B', estreno: '2027-02-30' }, { title: 'C', estreno: '2027-02-28' }, { title: 'D', estreno: 20270301 }], '2026-12-24');
  assert.equal(l.map((m) => m.title).join(), 'C');
}
console.log('OK: próximos estrenos (v2.39)');

// Mapas de Life: nunca más de 3 a la vez y freno de 30 s (regla del proyecto; v2.40.1)
{
  const { crearLectorLife } = ctx.MovieCore;
  const sala = JSON.parse(readFileSync(new URL('./fixtures/life-seats.json', import.meta.url), 'utf8'));
  const resp = (status, cuerpo = sala) => ({ status, ok: status >= 200 && status < 300, json: async () => cuerpo });
  const falla = (p, texto) => p.then(() => assert.fail('tenía que fallar: ' + texto), (e) => { assert.match(e.message, texto); return e; });

  // 1) 20 mapas pedidos juntos (como "Contar" y "Ver sala" a la vez): nunca más de 3 en vuelo
  {
    let vuelo = 0, max = 0, hechos = 0;
    const L = crearLectorLife({ pedir: async () => { max = Math.max(max, ++vuelo); await new Promise((r) => setTimeout(r, 5)); vuelo--; hechos++; return resp(200); } });
    const rs = await Promise.all(Array.from({ length: 20 }, (_, i) => L.leer('id' + i)));
    assert.equal(max, 3, 'nunca más de 3 mapas de Life a la vez');
    assert.equal(hechos, 20); assert.ok(rs.every((r) => r.total > 0), 'cada pedido devuelve su sala');
    // un pedido que falla devuelve su turno: los que siguen no quedan esperando para siempre
    let n = 0;
    const M = crearLectorLife({ pedir: async () => { if (++n <= 2) throw new Error('sin red'); return resp(200); } });
    const res = await Promise.allSettled(Array.from({ length: 6 }, () => M.leer('x')));
    assert.equal(res.filter((r) => r.status === 'fulfilled').length, 4, 'tras dos pedidos sin red, los demás siguen');
  }

  // 1b) el mapa llega de a poco después del encabezado: el turno se devuelve recién con el mapa entero (v2.45)
  {
    let bajando = 0, max = 0;
    const L = crearLectorLife({ pedir: async () => ({ status: 200, ok: true, json: async () => { max = Math.max(max, ++bajando); await new Promise((r) => setTimeout(r, 5)); bajando--; return sala; } }) });
    await Promise.all(Array.from({ length: 12 }, (_, i) => L.leer('id' + i)));
    assert.equal(max, 3, 'tampoco hay más de 3 mapas bajando a la vez');
  }

  // 1c) el mapa que se corta o se cuelga a la mitad cuenta como falla: a la tercera se frena (v2.45)
  {
    let pedidos = 0;
    const L = crearLectorLife({ ahora: () => 1e6, pedir: async () => { pedidos++; return { status: 200, ok: true, json: async () => { throw new Error('cortado'); } }; } });
    await Promise.allSettled(Array.from({ length: 20 }, (_, i) => L.leer('id' + i)));
    assert.ok(pedidos <= 5, 'no sigue pidiendo las 20'); assert.equal(L.falta(), 30e3); assert.match(L.motivo(), /no está respondiendo/);
  }

  // 2) freno: un 429 frena 30 s enseguida y no sale ni un pedido más hasta que pasan
  {
    let t = 1e6, pedidos = 0, estado = 429;
    const L = crearLectorLife({ ahora: () => t, pedir: async () => { pedidos++; return resp(estado); } });
    await falla(L.leer('a'), /demasiadas consultas/);
    assert.equal(L.falta(), 30e3, 'quedan 30 s de freno');
    await falla(L.leer('b'), /pidió esperar/); await falla(L.leer('c'), /pidió esperar/);
    assert.equal(pedidos, 1, 'con el freno puesto no sale ningún pedido');
    t += 29e3; await falla(L.leer('d'), /pidió esperar/); assert.equal(L.falta(), 1e3);
    t += 1001; estado = 200;
    assert.ok((await L.leer('e')).total > 0, 'pasados los 30 s vuelve a leer'); assert.equal(L.falta(), 0);
  }

  // 3) freno: 3 fallas seguidas (error del servidor, sin respuesta o colgado) también frenan; una lectura buena en el medio las borra
  {
    let t = 1e6, pedidos = 0; const guion = [];
    const L = crearLectorLife({ ahora: () => t, pedir: async () => { pedidos++; const g = guion.shift(); if (g === 'red') throw new Error('sin respuesta'); return resp(g); } });
    guion.push(500, 'red', 200, 503, 'red');
    await falla(L.leer('a'), /problemas/); await falla(L.leer('b'), /sin respuesta/);
    assert.ok((await L.leer('c')).total > 0); await falla(L.leer('d'), /problemas/); await falla(L.leer('e'), /sin respuesta/);
    assert.equal(L.falta(), 0, 'dos fallas, una buena y dos fallas más: todavía no frena');
    guion.push(500);
    await falla(L.leer('f'), /problemas/);
    assert.equal(L.falta(), 30e3, 'a la tercera falla seguida frena 30 s');
    await falla(L.leer('g'), /no está respondiendo/);   // Life no pidió nada: está caído
    assert.equal(pedidos, 6);
    L.otraVez();
    assert.equal(L.falta(), 30e3, 'una búsqueda nueva o Actualizar no sacan el freno');
  }

  // 4) frenado mientras 20 esperan su turno: los que estaban en la cola no salen
  {
    let t = 1e6, pedidos = 0;
    const L = crearLectorLife({ ahora: () => t, pedir: async () => { pedidos++; await new Promise((r) => setTimeout(r, 5)); return resp(429); } });
    const res = await Promise.allSettled(Array.from({ length: 20 }, (_, i) => L.leer('id' + i)));
    assert.ok(res.every((r) => r.status === 'rejected'));
    assert.equal(pedidos, 3, 'Life pidió esperar con 3 en vuelo y 17 en la cola: salen solo esos 3');
  }

  // 5) sin mapa (403 o 404): con 3 seguidas se entiende que Life no deja leer ninguno; no es una falla y no frena
  {
    const guion = [404, 200, 403, 404, 404];
    const L = crearLectorLife({ pedir: async () => resp(guion.shift()) });
    assert.equal((await falla(L.leer('a'), /no permite leer el mapa/)).sinMapa, true);
    await L.leer('b');
    await falla(L.leer('c'), /no permite/); await falla(L.leer('d'), /no permite/);
    assert.equal(L.hayMapa(), true, 'dos sin mapa después de una buena: todavía se intenta');
    await falla(L.leer('e'), /no permite/);
    assert.equal(L.hayMapa(), false, 'tres seguidas sin mapa: Life queda con libres y totales');
    assert.equal(L.falta(), 0);
    L.otraVez(); assert.equal(L.hayMapa(), true, 'cada búsqueda prueba de nuevo');
  }

  // 6) respuestas raras: una sala vacía o un error cualquiera no se toman como sala
  {
    const guion = [resp(200, {}), resp(418)];
    const L = crearLectorLife({ pedir: async () => guion.shift() });
    await falla(L.leer('a'), /no devolvió la sala/); await falla(L.leer('b'), /no respondió/);
  }
}
console.log('OK: mapas de Life de a 3 y con freno (v2.40.1)');

// fechas que existen (v2.45): Grupocine llegó a mostrar 31 de febrero y 25:99 con datos raros
{
  const { fechaReal } = ctx.MovieCore;
  for (const v of ['2026-12-26', '2028-02-29']) assert.equal(fechaReal(v), true, v);
  for (const v of ['2026-02-31', '2026-02-29', '2026-00-10', '2026-13-01', '2026-12-00', '2026-12-99', '', null]) assert.equal(fechaReal(v), false, String(v));
}
console.log('OK: fechas que existen (v2.45)');
