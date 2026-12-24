// Life: la página ya abre en el complejo y día elegidos (los pone el buscador en la dirección).
// Esto marca el horario elegido para que lo toques vos. No lo toca ni compra.
(async () => {
  const C = window.mddComun, e = C.leer();
  if (e === null) return;
  // el formato se muestra en el cartel: corto y solo con letras, números y signos comunes
  if (!e || !/^\d{1,2}:\d{2}$/.test(e.h || '') || typeof e.t !== 'string' || e.t.length > 60 || !/^[\p{L}\p{N} .+\-()\/,]*$/u.test(e.t)) { C.aviso('La elección del buscador no es válida.', false); return; }
  // se lee al empezar la carga (Life borra el #… enseguida); los horarios aparecen después
  while (!document.body) await C.dormir(50);
  if (!(await C.confirmar(`<b>${C.esc(e.h)}</b> · ${C.esc(e.t)}`))) return;   // si no se llegó desde CartelerasUY, se pregunta antes de marcar nada
  const hora = e.h.padStart(5, '0'), quiero = C.norm(e.t).split(/[\s.,()\/]+/).filter((w) => w && w !== 'cena');
  const palabras = (b) => C.norm(b.textContent).slice(hora.length).split(/[\s.,()\/]+/).filter((w) => w && w !== 'cena');
  // palabras que cambian la sala o el precio: si la función marcada tiene una que no pediste (o le falta algo de lo pedido), se avisa
  const MARCA = /^(vip|iv|imax|xd|3d|4d|4dx|mx4d|dbox|premium|screenx|atmos)$/;
  const otraCosa = (b) => { const w = palabras(b); return !quiero.every((q) => w.includes(q)) || w.some((x) => MARCA.test(x) && !quiero.includes(x)); };
  // solo botones a la vista; primero el que tiene exactamente las mismas palabras ("2D Sub" no es "2D Sub VIP")
  const buscar = () => {
    const cands = [...document.querySelectorAll('button')].filter((b) => b.offsetParent !== null && C.norm(b.textContent).startsWith(hora));
    return cands.find((b) => { const w = palabras(b); return w.length === quiero.length && quiero.every((q) => w.includes(q)); })
      || (cands.length === 1 ? cands[0] : cands.find((b) => !otraCosa(b)) || cands.find((b) => quiero.every((q) => palabras(b).includes(q)))) || null;
  };
  let tocada = false;   // la persona ya tocó la función: Life pasa a los asientos y no hay nada más que marcar ni avisar
  const marcar = (b) => { b.style.outline = '4px solid #fff'; b.style.outlineOffset = '3px'; b.style.boxShadow = '0 0 0 8px rgba(230,167,42,.6)'; b.addEventListener('click', () => { tocada = true; }); };
  let btn = null;
  for (let i = 0; i < 80 && !btn; i++) { btn = buscar(); if (!btn) await C.dormir(250); }
  if (!btn) { C.aviso(`No encontré la función de las ${C.esc(e.h)} (${C.esc(e.t)}). Revisá el complejo y el día.`, false); return; }
  marcar(btn);
  btn.scrollIntoView({ block: 'center', behavior: 'smooth' });
  const cartel = () => !otraCosa(btn) ? C.aviso(`Tu función está marcada: <b>${C.esc(e.h)} · ${C.esc(e.t)}</b>. Tocala para elegir los asientos.`)
    : C.aviso(`A las ${C.esc(e.h)} ya no está la función ${C.esc(e.t)}. Marqué la que hay a esa hora: fijate si te sirve.`, false);
  cartel();
  // Life a veces vuelve a dibujar los horarios: durante unos segundos se mira si la marca sigue y, si no, se marca de nuevo
  const donde = location.href;
  for (let i = 0; i < 12; i++) {
    await C.dormir(500);
    if (tocada || location.href !== donde) return;   // ya eligió la función o cambió de página: el cartel dijo lo suyo
    if (btn && btn.isConnected && btn.offsetParent !== null) continue;
    btn = buscar();
    if (tocada || location.href !== donde) return;
    if (btn) { marcar(btn); cartel(); }   // puede ser otra función que la primera: el cartel dice cuál quedó marcada
  }
  // los horarios ya no están a la vista (la persona siguió a los asientos o cambió de día): el cartel se va, sin dar un error que no es
  if (!btn && !tocada) document.getElementById('mddAviso')?.remove();
})();
