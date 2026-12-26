// Intermediario para el Buscador: reenvía SOLO las consultas públicas de cartelera de Life Cinemas
// y les agrega el permiso (CORS) para que el buscador las pueda leer. No guarda nada, no compra nada.
const LIFE = 'https://www.lifecinemas.com.uy';
const PERMITIDAS = ['/api/movie', '/api/complex/active'];   // solo lectura de cartelera y complejos
const MAPA = /^\/api\/seat\/schedule\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;   // mapa de una sala (solo lectura, como su web)
const ORIGENES = ['https://rodrigopedettitrabajos-hub.github.io', 'https://cartelerasuy.pages.dev'];   // la web del buscador: la dirección vieja y la nueva
const CACHE = { mapa: 30, cartelera: 120 };   // segundos en la caché de Cloudflare: los mapas se llenan más rápido

// pedido a Life, pasando por la caché de Cloudflare (la cartelera la comparten el buscador y el control de abajo)
const pedirLife = (path, segundos) => fetch(LIFE + path, {
  headers: { 'Accept': 'application/json', 'User-Agent': 'CartelerasUY/1.0' },
  cf: { cacheTtl: segundos, cacheEverything: true },
});

// Funciones reales: los id de función que hay en la cartelera de Life. Solo se piden mapas de esas,
// así un id inventado no llega a Life ni se salta la caché. Se guardan en memoria 60 s; si llega un id
// que no está y la lista tiene más de 20 s, se vuelve a leer una vez (puede ser una función recién publicada).
// Si esa lectura falla, se sigue con la lista anterior mientras tenga menos de 10 minutos: un mal momento
// de la cartelera de Life no apaga todos los mapas. Tras una falla no se insiste por 20 s.
const LISTA_SIRVE = 600;   // segundos que la última lista buena sirve cuando Life no deja leer una nueva
let funciones = null;   // { at, ids: Set }
let leyendo = null;
let fallo = 0;          // cuándo falló la última lectura de la cartelera
async function leerFunciones() {
  const r = await pedirLife('/api/movie', CACHE.cartelera);
  if (!r.ok) throw new Error('cartelera ' + r.status);
  const j = await r.json();
  const ids = new Set();
  for (const m of Array.isArray(j?.data) ? j.data : []) for (const s of Array.isArray(m?.schedules) ? m.schedules : []) if (s?.id) ids.add(String(s.id).toLowerCase());
  if (!ids.size) throw new Error('cartelera vacía');   // contestó 200 sin funciones: no pisa la última lista buena
  funciones = { at: Date.now(), ids };
  return funciones;
}
async function esFuncionReal(id, ahora = Date.now()) {
  const vieja = (seg) => !funciones || ahora - funciones.at > seg * 1000;
  const toca = vieja(60) || (!funciones.ids.has(id) && vieja(20));
  if (toca && (vieja(LISTA_SIRVE) || ahora - fallo > 20_000)) {
    leyendo ??= leerFunciones().finally(() => { leyendo = null; });
    try { await leyendo; } catch (e) { fallo = ahora; if (vieja(LISTA_SIRVE)) throw e; }
  }
  return funciones.ids.has(id);
}

export default {
  async fetch(req, env = {}) {
    const url = new URL(req.url);
    const origen = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGENES.includes(origen) ? origen : ORIGENES[0],
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Vary': 'Origin',
    };
    const responder = (texto, status) => new Response(texto, { status, headers: { ...cors, 'Content-Type': 'text/plain; charset=utf-8' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const mapa = url.pathname.match(MAPA);
    if (req.method !== 'GET' || !(PERMITIDAS.includes(url.pathname) || mapa)) return responder('No permitido', 404);

    // límite por persona (IP): frena a un script que pida sin parar. Si el límite no está configurado, no se aplica.
    if (env.LIMITE) {
      const { success } = await env.LIMITE.limit({ key: req.headers.get('CF-Connecting-IP') || 'sin-ip' });
      if (!success) return new Response('Demasiadas consultas. Probá en un minuto.', { status: 429, headers: { ...cors, 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '60' } });
    }

    if (mapa) {
      let real;
      try { real = await esFuncionReal(mapa[1]); } catch { return responder('No pude revisar la cartelera de Life', 503); }
      if (!real) return responder('Esa función no está en la cartelera de Life', 400);   // 400 y no 404: el buscador no apaga los mapas por esto
    }

    const segundos = mapa ? CACHE.mapa : CACHE.cartelera;
    const r = await pedirLife(url.pathname, segundos);
    const headers = { ...cors, 'Content-Type': 'application/json; charset=utf-8' };
    if (r.ok) headers['Cache-Control'] = `public, max-age=${mapa ? 20 : 60}`;   // un error de Life no queda guardado en el navegador
    return new Response(r.body, { status: r.status, headers });
  },
};
