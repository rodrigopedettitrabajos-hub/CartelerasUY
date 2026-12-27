// Service worker mínimo para que el buscador se pueda instalar como app.
// Siempre pide la versión nueva a la red; si no hay conexión, muestra la última que se abrió.
// No toca las consultas a los cines (Movie, Life, Grupocine): esas van directo.
const CACHE = 'buscador-v3';
const PROPIOS = ['./movie-buscador.html', './manifest.webmanifest', './iconos/icono-192.png', './iconos/icono-512.png', './fuentes/big-shoulders-display.woff2'];
// Cloudflare Pages sirve movie-buscador.html en /movie-buscador (redirige): se reconocen las dos formas, y la copia se guarda
// sin la marca de "redirigida", porque el navegador no acepta abrir una página con esa marca desde lo guardado
const BUSCADOR = /\/movie-buscador(\.html)?$/;
const limpia = (r) => (r.redirected ? new Response(r.body, { status: r.status, headers: r.headers }) : r);
const guardar = (c, p) => fetch(p, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(p + ' ' + r.status); return c.put(p, limpia(r)); });
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(PROPIOS.map((p) => guardar(c, p)))).catch(() => {})); self.skipWaiting(); });
// al activarse borra solo sus propias versiones viejas ("buscador-…"): en el mismo sitio de GitHub Pages puede haber otras páginas con lo suyo guardado
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k.startsWith('buscador-')).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // lo de otros sitios no pasa por acá
  e.respondWith(fetch(e.request).then((r) => {
    const esBuscador = BUSCADOR.test(u.pathname);
    if (r.ok && (esBuscador || PROPIOS.some((p) => u.pathname.endsWith(p.slice(1))))) { const copia = limpia(r.clone()); caches.open(CACHE).then((c) => c.put(esBuscador ? './movie-buscador.html' : e.request, copia)); }
    return r;
  // sin conexión: el buscador (o la portada, que lleva a él) sale de lo guardado; otra página (p. ej. privacidad) no se reemplaza por el buscador
  }).catch(() => caches.match(BUSCADOR.test(u.pathname) || /\/(index\.html)?$/.test(u.pathname) ? './movie-buscador.html' : e.request).then((r) => r || Response.error())));
});
