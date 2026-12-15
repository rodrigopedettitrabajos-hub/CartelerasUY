// Grupocine: elige el complejo de la función y abre directo su mapa de asientos. No toca el carrito ni paga.
(async () => {
  const C = window.mddComun, e = C.leer();
  if (e === null) return;
  if (!e || !Number.isInteger(e.g) || e.g <= 0 || !Number.isInteger(e.x) || e.x <= 0 || !/^\d{1,2}:\d{2}$/.test(e.h || '')) { C.aviso('La elección del buscador no es válida.', false); return; }
  const actual = (() => { try { return JSON.parse(localStorage.getItem('selectedComplejo') || 'null'); } catch { return null; } })();
  let complejos;
  try { complejos = await fetch('/api/complejos').then((r) => r.json()); } catch { C.aviso('No pude leer los complejos de Grupocine. Elegí la función a mano.', false); return; }
  const cx = Array.isArray(complejos) && complejos.find((c) => c && c.id === e.x);
  if (!cx) { C.aviso('No encontré ese complejo en Grupocine. Elegí la función a mano.', false); return; }
  if (!(await C.confirmar(`<b>${C.esc(cx.nombre)}</b> · ${C.esc(e.h)}`))) return;
  if (actual?.id !== cx.id) {
    // con entradas de otro complejo en el carrito no se cambia nada: Grupocine pide confirmarlo
    let carrito = []; try { carrito = JSON.parse(localStorage.getItem('grupocine-cart') || '[]'); } catch {}
    if (Array.isArray(carrito) && carrito.length) { C.aviso(`Tenés entradas de otro complejo en el carrito. Cambiá a mano a <b>${C.esc(cx.nombre)}</b> y elegí la función de las ${C.esc(e.h)}.`, false); return; }
    localStorage.setItem('selectedComplejo', JSON.stringify(cx));   // lo mismo que hace su selector de complejo
  }
  C.aviso('Abriendo el mapa de asientos de tu función…');
  location.replace(`/funcion/${e.g}`);
})();
