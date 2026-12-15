// Life: la página ya abre en el complejo y día elegidos (los pone el buscador en la dirección).
// Esto marca el horario elegido para que lo toques vos. No lo toca ni compra.
(async () => {
  const C = window.mddComun, e = C.leer();
  if (e === null) return;
  if (!e || !/^\d{1,2}:\d{2}$/.test(e.h || '') || typeof e.t !== 'string' || e.t.length > 60) { C.aviso('La elección del buscador no es válida.', false); return; }
  // se lee al empezar la carga (Life borra el #… enseguida); los horarios aparecen después
  while (!document.body) await C.dormir(50);
  const quiero = C.norm(e.t).split(' ').filter((w) => w && w !== 'cena');
  let btn = null;
  for (let i = 0; i < 80 && !btn; i++) {
    const cands = [...document.querySelectorAll('button')].filter((b) => C.norm(b.textContent).startsWith(e.h.padStart(5, '0')));
    btn = cands.length === 1 ? cands[0] : cands.find((b) => { const w = C.norm(b.textContent).split(/[\s.]+/); return quiero.every((q) => w.includes(q)); }) || null;
    if (!btn) await C.dormir(250);
  }
  if (!btn) { C.aviso(`No encontré la función de las ${C.esc(e.h)} (${C.esc(e.t)}). Revisá el complejo y el día.`, false); return; }
  btn.style.outline = '4px solid #fff'; btn.style.outlineOffset = '3px'; btn.style.boxShadow = '0 0 0 8px rgba(230,167,42,.6)';
  btn.scrollIntoView({ block: 'center', behavior: 'smooth' });
  C.aviso(`Tu función está marcada: <b>${C.esc(e.h)} · ${C.esc(e.t)}</b>. Tocala para elegir los asientos.`);
})();
