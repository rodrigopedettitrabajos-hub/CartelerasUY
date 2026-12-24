// Busca los puntajes (IMDb y Rotten Tomatoes) y la duración de las películas en cartelera y los deja en puntajes.json.
// Lo corre GitHub una vez por día (.github/workflows/puntajes.yml): la página solo lee el resultado, así las claves no se ven
// y ningún visitante hace consultas a estos servicios.
// Uso: OMDB_KEY=... TMDB_KEY=... node puntajes.mjs puntajes.json
//   1. cartelera de los 3 cines (una consulta por cine)
//   2. TMDB: del título en español al código de IMDb (y la duración, que Life no publica)
//   3. OMDb: puntajes de IMDb y Rotten Tomatoes (con los estrenos demora semanas)
//   4. MDBList (opcional, MDBLIST_KEY): Rotten Tomatoes de críticas y de público, y Letterboxd
//   5. lo que OMDb todavía no tiene: IMDb, de su archivo público diario; Rotten Tomatoes, de Wikipedia o Wikidata
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { gunzipSync } from 'node:zlib';

const html = readFileSync(new URL('./movie-buscador.html', import.meta.url), 'utf8');
const ctx = {}; vm.createContext(ctx); vm.runInContext(html.match(/<script id="core">([\s\S]*?)<\/script>/)[1], ctx);
export const { claveTitulo, minutosLife } = ctx.MovieCore;   // la misma que usa la página para encontrar cada película
const GUARDAR_DIAS = 10;   // si un cine o un servicio falla, se mantiene lo último que se supo durante este tiempo

const anio = (f) => { if (f == null || f === '' || f === 0) return null; const a = new Date(f).getFullYear(); return a > 1900 ? a : null; };   // sin fecha no es 1970
// Lo que viene de afuera (títulos, mensajes de error) se escribe en el registro de GitHub en una sola línea y sin "::",
// que es como GitHub reconoce sus órdenes: un título raro no puede hacerse pasar por una.
export const limpio = (s) => String(s ?? '').replace(/[\r\n\u2028\u2029]+/g, ' ').replace(/::/g, ': :').slice(0, 200);
const MAX_PELIS = 150;   // las tres carteleras juntas son unas 40: más que esto es un dato roto, y no se le piden cientos de consultas a nadie
const lista = (x) => (Array.isArray(x) ? x : String(x || '').split(',')).map((n) => String(n).trim()).filter(Boolean);
const ESCENARIO = /ballet|[oó]pera/i;   // funciones filmadas de teatro: no tienen puntaje y se confunden con películas

// las tres carteleras → [{ titulo, anio, directores, min }], sin repetir
export function juntarCartelera({ movie, life, grupo }) {
  const t = new Map();
  const sumar = (titulo, genero, fecha, directores, min) => {
    if (typeof titulo !== 'string' || !claveTitulo(titulo) || ESCENARIO.test(genero || '') || /^royal (ballet|opera)/i.test(titulo)) return;
    const k = claveTitulo(titulo), v = t.get(k) || { clave: k, titulo: titulo.trim(), anio: null, directores: [], min: null };
    v.anio ??= anio(fecha); v.min ??= min || null;
    v.directores = [...new Set([...v.directores, ...directores])];
    t.set(k, v);
  };
  const minutos = (v) => (Number(v) > 1 ? Number(v) : null);   // Movie pone 1 cuando todavía no sabe la duración
  for (const c of (Array.isArray(movie?.items) ? movie.items : []).map((x) => x?.content)) if (c && !/mas cultura/i.test(c.stripe || '')) sumar(c.title, c.genre, c.releaseDate, lista(c.director), minutos(c.duration));
  for (const p of Array.isArray(grupo) ? grupo : []) if (p) sumar(p.nombre, p.genero, p.fecha_estreno, lista(p.director), minutos(p.duracion));
  for (const m of Array.isArray(life?.data) ? life.data : []) if (m?.schedules?.length) sumar(m.name, m.genre, m.releaseDate, [], minutosLife(m.schedules));
  if (t.size > MAX_PELIS) console.log(`::warning::Las carteleras suman ${t.size} películas: se buscan solo las primeras ${MAX_PELIS}`);
  return [...t.values()].slice(0, MAX_PELIS);
}

// Cuál de los resultados de TMDB es la película del cine. Ante la duda, ninguna: mejor sin puntaje que con el de otra.
export function elegirPelicula(peli, candidatas) {
  const dirs = new Set(peli.directores.map(claveTitulo));
  const c = candidatas.map((x) => ({
    x,
    titulo: x.titulos.some((n) => claveTitulo(n) === peli.clave),
    dir: x.directores.some((n) => dirs.has(claveTitulo(n))),
    lejos: peli.anio && x.anio ? Math.abs(peli.anio - x.anio) : 99,
  }));
  const conDir = c.filter((o) => o.dir && (o.titulo || o.lejos <= 1)).sort((a, b) => b.titulo - a.titulo || a.lejos - b.lejos);
  if (conDir.length) return conDir[0].x;
  // sin director para comparar (Life) alcanza el título si es la única de esos años y dura parecido; si el director no coincide, tiene que ser del mismo año
  const dura = (o) => !peli.min || !o.x.min || Math.abs(peli.min - o.x.min) <= 12;
  const porTitulo = c.filter((o) => o.titulo && o.lejos <= (dirs.size ? 1 : 3) && dura(o));
  return porTitulo.length === 1 ? porTitulo[0].x : null;
}

export function leerOmdb(j) {
  const imdb = parseFloat(j?.imdbRating), rt = parseInt((Array.isArray(j?.Ratings) ? j.Ratings : []).find((r) => r?.Source === 'Rotten Tomatoes')?.Value, 10);
  return { imdb: imdb > 0 ? imdb : null, rt: rt >= 0 ? rt : null };
}

// "39% of 370 critics", "approval rating of 96%" o la plantilla {{RT prose|93|...}} en el artículo de la película
// saca las notas al pie (<ref…/> y <ref…>…</ref>) recorriendo el texto una sola vez: con una expresión regular, un artículo
// con miles de "<ref" sin cerrar tardaba minutos
function sinNotas(texto) {
  const partes = texto.split('<ref');
  return partes[0] + partes.slice(1).map((p) => {
    const tag = p.indexOf('>');
    if (tag < 0) return '';
    if (p[tag - 1] === '/') return p.slice(tag + 1);
    const fin = p.indexOf('</ref>');
    return fin < 0 ? p.slice(tag + 1) : p.slice(fin + 6);
  }).join('');
}
export function rtDeWikipedia(texto) {
  const t = sinNotas(String(texto || '').slice(0, 600000)).replace(/\{\{\s*cite[^{}]*\}\}/gi, '');
  const m = t.match(/\{\{\s*(?:RT|Rotten Tomatoes) prose\s*\|\s*(\d{1,3})\s*\|/i) || t.match(/\[\[Rotten Tomatoes(?:\|[^\]]{0,200})?\]\][^.\n]{0,160}?\b(\d{1,3})(?:%|\s*percent)/);
  return m && +m[1] <= 100 ? +m[1] : null;
}
// en Wikidata la nota puede estar varias veces: vale la de fecha más nueva
export function rtDeWikidata(claims) {
  const l = (claims?.P444 || []).filter((c) => c.qualifiers?.P447?.some((q) => q.datavalue?.value?.id === 'Q105584') && /^\d{1,3}\s*%$/.test(c.mainsnak?.datavalue?.value || ''))
    .map((c) => ({ rt: parseInt(c.mainsnak.datavalue.value, 10), dia: c.qualifiers.P585?.[0]?.datavalue?.value?.time || '' })).sort((a, b) => b.dia.localeCompare(a.dia));
  return l.length && l[0].rt <= 100 ? l[0].rt : null;
}

// Wikimedia pide ir despacio: 3 consultas en total para todas las películas, y si dice "esperá", se espera
async function wiki(host, q) {
  const url = `https://${host}/w/api.php?${new URLSearchParams({ ...q, format: 'json', formatversion: '2', maxlag: '5' })}`;
  for (let i = 0; ; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': 'movie-scores-script/1.0' }, signal: AbortSignal.timeout(20000) });
    const j = r.ok ? await r.json() : null;
    if (j && !j.error) return j;
    if (i >= 3) throw new Error(`${host}: ${j?.error?.code || 'HTTP ' + r.status}`);
    await new Promise((s) => setTimeout(s, Math.min(30, (Number(r.headers.get('retry-after')) || 5) + 1) * 1000));
  }
}
// código de IMDb → { rt, pagina } (la página exacta en Rotten Tomatoes, para el enlace)
async function buscarWiki(todos) {
  const res = new Map();
  for (let i = 0; i < todos.length; i += 40) {   // Wikidata acepta hasta 50 por consulta; si una parte falla, las otras quedan
    try { for (const [k, v] of await buscarWikiParte(todos.slice(i, i + 40))) res.set(k, v); }
    catch (e) { console.log(`::warning::Wikipedia no respondió para ${Math.min(40, todos.length - i)} películas (${limpio(e.message)})`); }
  }
  return res;
}
async function buscarWikiParte(ids) {
  const res = new Map();
  const s = await wiki('www.wikidata.org', { action: 'query', list: 'search', srlimit: '50', srsearch: 'haswbstatement:' + ids.map((i) => 'P345=' + i).join('|') });
  const qs = s.query.search.map((x) => x.title);
  if (!qs.length) return res;
  const { entities } = await wiki('www.wikidata.org', { action: 'wbgetentities', ids: qs.join('|'), props: 'claims|sitelinks' });
  const de = (c) => c?.mainsnak?.datavalue?.value, articulos = new Map();
  for (const e of Object.values(entities)) {
    const id = (e.claims?.P345 || []).map(de).find((x) => ids.includes(x)), pagina = de(e.claims?.P1258?.[0]);
    if (!id) continue;
    res.set(id, { rt: rtDeWikidata(e.claims), pagina: /^m\/[\w-]+$/.test(pagina || '') ? pagina : null });
    if (e.sitelinks?.enwiki?.title) articulos.set(e.sitelinks.enwiki.title, id);
  }
  if (articulos.size) {
    const w = await wiki('en.wikipedia.org', { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: [...articulos.keys()].join('|') });
    for (const p of w.query.pages) { const id = articulos.get(p.title), rt = rtDeWikipedia(p.revisions?.[0]?.slots?.main?.content); if (id && rt !== null) res.get(id).rt = rt; }
  }
  return res;
}
// MDBList: una consulta por película, de a una por segundo. Es el único que trae el puntaje del público
export function leerMdblist(j) {
  const de = (...n) => { const v = Number((Array.isArray(j?.ratings) ? j.ratings : []).find((r) => n.includes(r?.source) && r.value !== null && r.value !== '')?.value ?? NaN); return v > 0 && v <= 100 ? Math.round(v) : null; };
  const lb = (Array.isArray(j?.ratings) ? j.ratings : []).find((r) => r?.source === 'letterboxd'), nota = Number(lb?.value ?? NaN);
  return { rt: de('tomatoes'), publico: de('popcorn', 'tomatoesaudience'), lb: nota > 0 && nota <= 5 ? nota : null, lbPagina: /^\/film\/[\w-]+\/$/.test(lb?.url || '') ? lb.url : null };
}
async function buscarMdblist(ids) {
  const res = new Map(), clave = process.env.MDBLIST_KEY;
  if (!clave) { console.log('::warning::Falta la clave MDBLIST_KEY: no se actualizan el puntaje del público ni Letterboxd'); return res; }
  // si MDBList está caído no se le insiste: 3 fallas seguidas o 4 minutos en total, y se sigue con lo que haya (la corrida tiene 10 minutos)
  const fin = Date.now() + 4 * 60e3;
  let seguidas = 0;
  for (const id of ids) {
    if (seguidas >= 3 || Date.now() > fin) { console.log('::warning::MDBList no está respondiendo: quedan los puntajes del público y de Letterboxd de la corrida anterior'); break; }
    try { res.set(id, leerMdblist(await pedir(`https://api.mdblist.com/imdb/movie/${id}/?${new URLSearchParams({ apikey: clave })}`))); seguidas = 0; }
    catch (e) { seguidas++; console.log(`::warning::${limpio(id)}: ${limpio(e.message)}`); }
    await new Promise((s) => setTimeout(s, 1000));
  }
  return res;
}
// archivo público de IMDb (uso personal y no comercial), se actualiza todos los días: código, nota, votos
export function leerNotasImdb(tsv, ids) {
  const buscados = new Set(ids), res = new Map();
  for (const l of tsv.split('\n')) { const [id, nota] = l.split('\t', 2); if (buscados.has(id) && parseFloat(nota) > 0) res.set(id, parseFloat(nota)); }
  return res;
}
async function buscarImdb(ids) {
  const r = await fetch('https://datasets.imdbws.com/title.ratings.tsv.gz', { signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  // el archivo pesa unos 8 MB y abierto unos 30: con tope, para que un archivo roto o enorme no deje sin memoria a la corrida
  return leerNotasImdb(gunzipSync(Buffer.from(await r.arrayBuffer()), { maxOutputLength: 300 * 1024 * 1024 }).toString('utf8'), ids);
}

async function pedir(url, headers = {}) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'CartelerasUY/1.0', ...headers }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) { if (i >= 1) throw new Error(new URL(url).host + ': ' + e.message); await new Promise((s) => setTimeout(s, 2000)); }   // sin la dirección completa: lleva la clave
  }
}

async function buscar(peli, tmdb, omdb) {
  const ids = new Map();
  // la búsqueda por año encuentra las de título muy común ("King"), que si no quedan tapadas por otras más conocidas
  const consultas = [{ language: 'es-MX' }, { language: 'es-ES' }, ...(peli.anio ? [{ language: 'es-MX', year: peli.anio }] : [])];
  for (const q of consultas) for (const r of ((await tmdb('search/movie', { query: peli.titulo, ...q })).results || []).slice(0, 8)) {
    if (!ids.has(r.id)) ids.set(r.id, { id: r.id, anio: anio(r.release_date), titulos: [] });
    ids.get(r.id).titulos.push(r.title, r.original_title);
  }
  const cerca = (x) => (peli.anio && x.anio ? Math.abs(peli.anio - x.anio) : 99);
  const candidatas = [...ids.values()].sort((a, b) => cerca(a) - cerca(b)).slice(0, 6);
  for (const x of candidatas) {
    const d = await tmdb('movie/' + x.id, { append_to_response: 'credits' });
    x.directores = (d.credits?.crew || []).filter((p) => p.job === 'Director').map((p) => p.name);
    x.min = Number(d.runtime) > 0 ? Math.round(Number(d.runtime)) : null; x.imdbId = /^tt\d+$/.test(d.imdb_id || '') ? d.imdb_id : null; x.original = d.original_title;
  }
  const x = elegirPelicula(peli, candidatas);
  if (!x) return null;
  return { id: x.imdbId, original: x.original, min: x.min, ...(x.imdbId ? leerOmdb(await omdb(x.imdbId)) : { imdb: null, rt: null }) };
}

async function main(archivo) {
  const { OMDB_KEY, TMDB_KEY } = process.env;
  if (!OMDB_KEY || !TMDB_KEY) { console.log('::warning::Faltan las claves OMDB_KEY y TMDB_KEY: no se actualizan los puntajes'); return; }
  // TMDB da dos claves: la corta va en la dirección y la larga ("token de lectura") en el encabezado
  const token = TMDB_KEY.startsWith('eyJ');
  const tmdb = (ruta, q) => pedir(`https://api.themoviedb.org/3/${ruta}?${new URLSearchParams(token ? q : { ...q, api_key: TMDB_KEY })}`, token ? { Authorization: 'Bearer ' + TMDB_KEY } : {});
  const omdb = async (id) => { const j = await pedir(`https://www.omdbapi.com/?${new URLSearchParams({ i: id, apikey: OMDB_KEY })}`); if (j.Response === 'False' && !/not found|incorrect imdb/i.test(j.Error || '')) throw new Error('OMDb: ' + j.Error); return j; };

  let previo = {};
  try { previo = JSON.parse(readFileSync(archivo, 'utf8')).pelis || {}; } catch {}
  const cine = (nombre, url) => pedir(url).catch((e) => { console.log(`::warning::${nombre} no respondió (${limpio(e.message)})`); return null; });
  const [movie, life, grupo] = await Promise.all([
    cine('Movie', 'https://api.movie.com.uy/api/billboard/cinema/weekly'),
    cine('Life', 'https://life-buscador.aukan3d.workers.dev/api/movie'),
    cine('Grupocine', 'https://grupocine.com.uy/api/peliculas'),
  ]);
  const hoy = new Date().toISOString().slice(0, 10), limite = new Date(Date.now() - GUARDAR_DIAS * 864e5).toISOString().slice(0, 10);
  const pelis = Object.fromEntries(Object.entries(previo).filter(([, v]) => v.visto >= limite));
  let bien = 0, fallas = 0, encontradas = 0;
  const cartelera = juntarCartelera({ movie, life, grupo }), empezo = Date.now();
  for (const p of cartelera) {
    // TMDB u OMDb colgados: GitHub corta el trabajo a los 10 minutos; mejor cortar antes y decir por qué (queda lo de ayer)
    if (Date.now() - empezo > 5 * 60e3) throw new Error('Los servicios de puntajes tardan demasiado: queda lo anterior');
    try {
      const r = await buscar(p, tmdb, omdb);
      if (r) { pelis[p.clave] = { ...r, visto: hoy }; encontradas++; } else delete pelis[p.clave];
      bien++;
      if (!r) console.log('no encontrada:', limpio(p.titulo));
    } catch (e) { fallas++; console.log(`::warning::${limpio(p.titulo)}: ${limpio(e.message)}`); }
  }
  if (!bien) throw new Error('No se pudo leer ninguna película: queda lo anterior');
  // TMDB contestó pero sin encontrar ninguna (clave vencida, servicio roto): no se borran los puntajes que ya había
  if (!encontradas && Object.keys(previo).length) throw new Error('No se encontró ninguna película: queda lo anterior');
  // lo mismo si se pierde de golpe más de la mitad de las que ayer tenían puntaje y hoy siguen en cartelera (servicio a medias)
  const tenian = cartelera.filter((p) => previo[p.clave]), perdidas = tenian.filter((p) => !pelis[p.clave]);
  if (tenian.length >= 4 && perdidas.length > tenian.length / 2) throw new Error(`Hoy no se encontraron ${perdidas.length} de las ${tenian.length} películas que ya tenían puntaje: queda lo anterior`);
  const deHoy = Object.entries(pelis).filter(([, v]) => v.visto === hoy && v.id), ids = [...new Set(deHoy.map(([, v]) => v.id))];
  const extra = (nombre, f) => (ids.length ? f(ids) : Promise.resolve(new Map())).catch((e) => { console.log(`::warning::${nombre} no respondió (${limpio(e.message)})`); return new Map(); });
  const [notas, wikis, mdb] = await Promise.all([extra('El archivo de IMDb', buscarImdb), extra('Wikipedia', buscarWiki), extra('MDBList', buscarMdblist)]);
  for (const [k, v] of deHoy) {
    const antes = previo[k]?.id === v.id ? previo[k] : {}, w = wikis.get(v.id), l = mdb.get(v.id), omdb = `${v.imdb ?? '-'}/${v.rt ?? '-'}`;
    v.imdb = notas.get(v.id) ?? v.imdb ?? antes.imdb ?? null;   // el archivo de IMDb está más al día que OMDb
    v.rt = l?.rt ?? v.rt ?? w?.rt ?? antes.rt ?? null;
    v.publico = l?.publico ?? antes.publico ?? null;
    v.lb = l?.lb ?? antes.lb ?? null;
    v.lbPagina = l?.lbPagina ?? antes.lbPagina ?? null;
    v.rtPagina = w?.pagina ?? antes.rtPagina ?? null;
    console.log(`${limpio(k)} → ${limpio(v.original)} (${v.id}) IMDb ${v.imdb ?? '-'} RT ${v.rt ?? '-'} público ${v.publico ?? '-'} Letterboxd ${v.lb ?? '-'} (OMDb decía ${omdb}) ${v.min ?? '-'} min ${v.rtPagina || ''}`);
  }
  writeFileSync(archivo, JSON.stringify({ at: new Date().toISOString(), pelis }, null, 1) + '\n');
  console.log(`${bien} películas revisadas, ${fallas} con error`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv[2] || 'puntajes.json');
