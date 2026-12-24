// Grupocine: elige el complejo de la función y abre directo su mapa de asientos. No toca el carrito ni paga.
(async () => {
  const C = window.mddComun, e = C.leer();
  if (e === null) return;
  if (!e || !Number.isInteger(e.g) || e.g <= 0 || !Number.isInteger(e.x) || e.x <= 0 || !/^\d{1,2}:\d{2}$/.test(e.h || '')) { C.aviso('La elección del buscador no es válida.', false); return; }
  const actual = (() => { try { return JSON.parse(localStorage.getItem('selectedComplejo') || 'null'); } catch { return null; } })();
  let complejos;
  C.aviso('Buscando tu función…');
  try { complejos = await fetch('/api/complejos', { signal: AbortSignal.timeout(8000) }).then((r) => r.json()); } catch { C.aviso('No pude leer los complejos de Grupocine. Elegí la función a mano.', false); return; }
  const cx = Array.isArray(complejos) && complejos.find((c) => c && c.id === e.x);
  if (!cx) { C.aviso('No encontré ese complejo en Grupocine. Elegí la función a mano.', false); return; }
  if (!(await C.confirmar(`<b>${C.esc(cx.nombre)}</b> · ${C.esc(e.h)}`))) return;
  if (actual?.id !== cx.id) {
    // con entradas de otro complejo en el carrito no se cambia nada: Grupocine pide confirmarlo
    // cualquier carrito que no esté claramente vacío cuenta como "hay entradas" (no importa con qué forma lo guarde Grupocine)
    let carrito = null; try { carrito = JSON.parse(localStorage.getItem('grupocine-cart') || 'null'); } catch { carrito = 'ilegible'; }
    // vacío de verdad: nada, una lista sin nada, o un objeto que adentro solo tiene eso (por ejemplo {"items":[]} con su número de versión)
    const vacio = (v, clave = '') => v == null || v === false || v === 0 || v === ''
      || (typeof v === 'string' && /^[\[{]/.test(v.trim()) && (() => { try { return vacio(JSON.parse(v)); } catch { return false; } })())
      || (typeof v !== 'object' && /version|fecha|time|updated|expir/i.test(clave))
      || (Array.isArray(v) && v.every((x) => vacio(x)))
      || (typeof v === 'object' && !Array.isArray(v) && Object.entries(v).every(([k, x]) => vacio(x, k)));
    if (!vacio(carrito)) { C.aviso(`Tenés entradas de otro complejo en el carrito. Cambiá a mano a <b>${C.esc(cx.nombre)}</b> y elegí la función de las ${C.esc(e.h)}.`, false); return; }
    localStorage.setItem('selectedComplejo', JSON.stringify(cx));   // lo mismo que hace su selector de complejo
  }
  C.aviso('Abriendo el mapa de asientos de tu función…');
  location.replace(`/funcion/${e.g}`);
})();
