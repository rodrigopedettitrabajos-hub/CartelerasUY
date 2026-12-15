// Intermediario para el Buscador: reenvía SOLO las consultas públicas de cartelera de Life Cinemas
// y les agrega el permiso (CORS) para que el buscador las pueda leer. No guarda nada, no compra nada.
const LIFE = 'https://www.lifecinemas.com.uy';
const PERMITIDAS = ['/api/movie', '/api/complex/active'];   // solo lectura de cartelera y complejos
const MAPA = /^\/api\/seat\/schedule\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;   // mapa de una sala (solo lectura, como su web)
const ORIGENES = ['https://rodrigopedettitrabajos-hub.github.io', 'null'];   // la web del buscador y el archivo local

export default {
  async fetch(req) {
    const url = new URL(req.url);
    const origen = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGENES.includes(origen) ? origen : ORIGENES[0],
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Vary': 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const esMapa = MAPA.test(url.pathname);
    if (req.method !== 'GET' || !(PERMITIDAS.includes(url.pathname) || esMapa)) {
      return new Response('No permitido', { status: 404, headers: cors });
    }
    // caché en Cloudflare: 2 minutos la cartelera, 30 segundos los mapas (se llenan más rápido)
    const r = await fetch(LIFE + url.pathname, {
      headers: { 'Accept': 'application/json', 'User-Agent': 'CartelerasUY/1.0' },
      cf: { cacheTtl: esMapa ? 30 : 120, cacheEverything: true },
    });
    return new Response(r.body, {
      status: r.status,
      headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=${esMapa ? 20 : 60}` },
    });
  },
};
