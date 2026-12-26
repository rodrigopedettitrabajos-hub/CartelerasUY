// Ayudas compartidas de "CartelerasUY – Completar" para los tres cines. Nunca compra ni paga.
window.mddComun = {
  borde: '#e6a72a',   // color del borde y del botón del cartel (Movie pone el suyo)
  aviso(msg, ok) {
    let d = document.getElementById('mddAviso');
    if (!d) {
      d = document.createElement('div'); d.id = 'mddAviso';
      d.style.cssText = 'position:fixed;z-index:99999;left:50%;bottom:20px;transform:translateX(-50%);max-width:min(560px,92vw);padding:14px 18px;border-radius:12px;font:15px/1.4 system-ui,sans-serif;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.5);cursor:pointer';
      d.onclick = () => d.remove();
      (document.body || document.documentElement).appendChild(d);
    }
    d.style.background = ok === false ? '#b3261e' : '#1d1d1d';
    d.style.border = '2px solid ' + (ok === false ? '#ff8a80' : this.borde);
    d.innerHTML = msg;
    return d;
  },
  esc: (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
  dormir: (ms) => new Promise((r) => setTimeout(r, ms)),
  norm: (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(),
  // la elección viaja en #mdd=… (base64url de un JSON)
  leer() {
    const m = location.hash.match(/mdd=([A-Za-z0-9_-]+)/);
    if (!m || window.__mddHecho) return null;
    window.__mddHecho = true;
    try { const b = atob(m[1].replace(/-/g, '+').replace(/_/g, '/')); return JSON.parse(new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0)))) ?? false; } catch { return false; }   // null = no hay elección; false = hay una, pero no se puede leer
  },
  // sin venir del buscador publicado (otro sitio o el archivo local), se pide un toque antes de hacer nada
  async confirmar(resumen) {
    if (/^https:\/\/(cartelerasuy\.pages\.dev|rodrigopedettitrabajos-hub\.github\.io)\//.test(document.referrer)) return true;
    const si = await new Promise((res) => {
      const d = this.aviso(`¿Completar esta elección? ${resumen}<br><button type="button" id="mddSi" style="margin-top:8px;padding:6px 14px;border-radius:8px;border:0;background:#e6a72a;color:#111;font:inherit;cursor:pointer">Completar</button> <button type="button" id="mddNo" style="padding:6px 14px;border-radius:8px;border:1px solid #888;background:none;color:#fff;font:inherit;cursor:pointer">No</button>`);
      d.onclick = null; d.style.cursor = 'default';
      d.querySelector('#mddSi').onclick = () => res(true);
      d.querySelector('#mddNo').onclick = () => { d.remove(); res(false); };
    });
    const d = document.getElementById('mddAviso'); if (d) { d.onclick = () => d.remove(); d.style.cursor = 'pointer'; }
    return si;
  }
};
