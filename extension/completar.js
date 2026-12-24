// Extensión "CartelerasUY – Completar": corre sola cuando se abre la página de una película en movie.com.uy
// desde el buscador (con #mdd=... en la dirección). Completa complejo, día, hora, forma de pago y
// cantidad. NUNCA toca COMPRAR ni paga: eso lo hace la persona.
(async () => {
  // el cartel, la lectura de la elección y la pregunta "¿Completar?" son los mismos de Life y Grupocine (comun.js)
  const C = window.mddComun, { esc, dormir, norm } = C;
  C.borde = '#d10073';   // el color de Movie
  const aviso = (msg, ok) => C.aviso(msg, ok);
  const e = C.leer();
  if (e === null) return;   // sin elección del buscador: no hace nada
  // la elección se usa una sola vez: se saca de la dirección para que recargar la página no vuelva a completar todo
  try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
  if (e === false) { aviso('No pude leer la elección del buscador.', false); return; }
  // validar lo que viene en la dirección: solo textos cortos y una cantidad de 1 a 10
  const texto = (v) => typeof v === 'string' && v.length <= 120;
  if (!e || !['c', 'd', 'f', 'h', 't'].every((k) => texto(e[k])) || (e.p != null && !texto(e.p)) || (e.a != null && !texto(e.a))
      || !Number.isInteger(e.q) || e.q < 1 || e.q > 10 || !/^\d{4}-\d{2}-\d{2}$/.test(e.f) || !/^\d{1,2}:\d{2}$/.test(e.h)) {
    aviso('La elección del buscador no es válida.', false); return;
  }
  // complejo y día se muestran en la pregunta "¿Completar…?": solo letras, números y signos comunes, y cortos (que nadie pueda escribir ahí un mensaje)
  if (![e.c, e.d].every((v) => v.length <= 60 && /^[\p{L}\p{N} ,.·'()\-\/&°+]*$/u.test(v))) { aviso('La elección del buscador no es válida.', false); return; }
  // una elección de un día que ya pasó no se completa (un enlace viejo elegiría "Jueves 24" de otra semana)
  const hoyUy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Montevideo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  if (e.f < hoyUy) { aviso('Esta elección es de un día que ya pasó. Volvé a CartelerasUY y elegí de nuevo.', false); return; }
  // tampoco una de dentro de varios meses: Movie muestra solo los próximos días, y "Jueves 24" sería el de esta semana
  if (e.f > new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10)) { aviso('La elección del buscador no es válida.', false); return; }
  const visible = (x) => x && x.offsetParent !== null;
  // formato de la función: primero la que tiene exactamente las mismas palabras ("2D Esp" no es "2D Esp VIP"); si no hay, la que las contiene
  const pedidas = norm(e.t).split(/[\s.\-]+/).filter(Boolean);   // cortado igual que el texto de Movie: "4D E-Motion" son 4d, e, motion
  const palabras = (txt) => norm(txt.slice(e.h.length)).split(/[\s.\-]+/).filter(Boolean);
  const fmtIgual = (txt) => { const w = palabras(txt); return w.length === pedidas.length && pedidas.every((p) => w.includes(p)); };
  const fmtOk = (txt) => { const w = palabras(txt); return pedidas.every((p) => w.includes(p)); };
  // palabras que cambian la sala o el precio: si la función elegida tiene una que no pediste (o le falta algo de lo pedido), se avisa
  const MARCA = /^(vip|iv|imax|xd|3d|4d|4dx|mx4d|dbox|premium|cena|screenx|atmos)$/;
  const otraCosa = (txt) => !fmtOk(txt) || palabras(txt).some((w) => MARCA.test(w) && !pedidas.includes(w));
  let otraSala = '';   // la función elegida a esa hora no es del formato pedido: se elige, pero se avisa
  const esperar = async (fn, ms = 8000) => { for (let t = 0; t < ms; t += 200) { const v = fn(); if (v) return v; await dormir(200); } return null; };
  const elegir = async (sel, fn, que) => {
    if (!sel) throw new Error(`no encontré la lista para elegir ${que}`);
    const o = await esperar(() => [...sel.options].find((o) => fn(o.text.trim(), o)));
    if (!o) throw new Error(`no encontré ${que}`);
    sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true }));
    await dormir(600);
  };
  const diaOk = (t) => !!norm(t) && (norm(t).includes(norm(e.d)) || norm(e.d).includes(norm(t)));   // una opción vacía no es ningún día
  const pagoOk = (t) => norm(t) === norm(e.p);
  // la función: misma hora y mismo formato; si a esa hora hay una sola, alcanza con la hora
  const horaEn = (textos) => {
    const h = textos.filter((t) => t.startsWith(e.h));
    const igual = h.find(fmtIgual) || (h.length === 1 ? h[0] : h.find((t) => !otraCosa(t)) || h.find(fmtOk));
    otraSala = igual && pedidas.length && !fmtIgual(igual) && otraCosa(igual) ? igual : '';
    return igual;
  };

  if (e.a != null && !/^[\p{L}\p{N} ,.·:()\u2013\-]*$/u.test(e.a)) { aviso('La elección del buscador no es válida.', false); return; }
  // solo se completa sin preguntar si se llegó desde el buscador publicado; si no (otro sitio o el archivo local), se pide un toque
  if (!(await C.confirmar(`<b>${esc(e.c)}</b> · ${esc(e.d)} · ${esc(e.h)} · ${e.q} entrada${e.q > 1 ? 's' : ''}`))) return;
  aviso('Completando tu elección…');
  try {
    let caja;
    // la página puede tardar: se espera hasta 12 s a que aparezca el formulario de escritorio o la lista de horarios del celular
    const formRapido = () => [...document.querySelectorAll('mv-quick-checkout-detail')].find(visible);
    const hay = await esperar(() => formRapido() || [...document.querySelectorAll('.mv-show')].find(visible), 12000);
    if (!hay) throw new Error('no apareció el formulario de Movie (puede que la película ya no esté en cartelera)');
    const rapido = formRapido();
    const dmy = e.f.split('-').reverse().join('/');   // 2026-12-17 → 17/12/2026
    if (rapido) {
      // escritorio: formulario ¿Dónde? ¿Cuándo? ¿A qué hora? Forma de pago
      const s = () => [...rapido.querySelectorAll('select')].filter(visible).slice(1);
      await elegir(s()[0], (t) => norm(t) === norm(e.c), 'el complejo ' + e.c);
      await elegir(s()[1], (t, o) => diaOk(t) || o.value === dmy, 'el día ' + e.d);
      await elegir(s()[2], (t) => t === horaEn([...s()[2].options].map((o) => o.text.trim())), `la función de las ${e.h} (${e.t})`);
      if (e.p) await elegir(s()[3], pagoOk, 'la forma de pago ' + e.p);
      caja = rapido;
    } else {
      // celular: lista de horarios por complejo; tocar uno abre la ventana de compra
      const fecha = [...document.querySelectorAll('select.date')].find(visible);
      if (fecha) await elegir(fecha, (t) => [...fecha.options].some((o) => o.value === dmy && o.text.trim() === t), 'el día ' + e.d);
      const bloque = await esperar(() => [...document.querySelectorAll('.mv-show')].find((b) => norm(b.querySelector('h5')?.textContent) === norm(e.c)));
      if (!bloque) throw new Error('no encontré el complejo ' + e.c);
      const links = [...bloque.querySelectorAll('ul.show-date a')], txt = (x) => x.textContent.replace(/\s+/g, ' ').trim();
      const a = links.find((x) => txt(x) === horaEn(links.map(txt)));
      if (!a) throw new Error(`no encontré la función de las ${e.h} (${e.t})`);
      a.scrollIntoView({ block: 'center' }); a.click();
      caja = await esperar(() => [...document.querySelectorAll('mv-checkout-modal')].find((x) => visible(x.querySelector('select'))));
      if (!caja) throw new Error('no se abrió la ventana de compra');
      if (e.p) await elegir(caja.querySelector('select'), pagoOk, 'la forma de pago ' + e.p);
    }
    // cantidad con los botones − y +
    // el campo de cantidad es el que tiene un número; después de cada toque se espera a que el número cambie (si no cambia, no se insiste)
    const numero = (x) => /^\d+$/.test(String(x.value).trim());
    const inp = [...caja.querySelectorAll('input')].find((x) => x.type !== 'hidden' && visible(x) && numero(x));   // un campo escondido con un número no es la cantidad
    const btn = (signos) => [...caja.querySelectorAll('button')].find((b) => signos.includes(b.textContent.trim()));
    const mas = btn(['+']), menos = btn(['-', '−']);
    for (let i = 0; i < 12 && inp && +inp.value !== e.q; i++) {
      const antes = inp.value, b = +inp.value < e.q ? mas : menos;
      if (!b) break;
      b.click();
      if (!(await esperar(() => inp.value !== antes, 1500))) break;
    }
    const comprar = [...caja.querySelectorAll('button')].find((b) => /COMPRAR/i.test(b.textContent));
    if (comprar) { comprar.style.outline = '4px solid #ffd54f'; comprar.style.outlineOffset = '3px'; comprar.scrollIntoView({ block: 'center' }); }
    const n = inp ? +inp.value : NaN;
    const ojoCant = !inp ? ` <b>Ojo:</b> no encontré dónde poner la cantidad: marcá ${e.q} a mano.`
      : n < e.q ? ` <b>Ojo:</b> quedaron ${n} de ${e.q} entradas (puede ser el tope de esa forma de pago). Revisalo.`
      : n > e.q ? ` <b>Ojo:</b> quedaron ${n} entradas y pediste ${e.q}: bajalas a mano.` : '';
    const ojoSala = otraSala ? ` <b>Ojo:</b> a las ${esc(e.h)} ya no está la función ${esc(e.t)}; quedó elegida <b>${esc(otraSala.slice(0, 60))}</b>. Fijate si te sirve.` : '';
    aviso(`<b>${ojoCant || ojoSala ? 'Casi listo.' : 'Listo.'}</b> Revisá y tocá <b>COMPRAR</b>.${ojoSala}${ojoCant}${e.a ? `<br>En los asientos elegí: <b>${esc(e.a)}</b>` : ''}`, ojoCant || ojoSala ? false : undefined);   // con un "Ojo" el cartel va en rojo
  } catch (err) {
    aviso(`No pude completar todo: ${esc(err.message)}. Lo que falta marcalo a mano.`, false);   // todo texto que venga de la dirección se escapa al mostrarlo
  }
})();
