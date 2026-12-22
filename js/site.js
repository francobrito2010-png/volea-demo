/* Volea Factory — demo de Franco Brito. Datos de ejemplo: cámbialos aquí. */
(() => {
  const CLUB = {
    tenis: { nombre: 'Tenis', pistas: 4, dur: 60, precio: 16, inicio: 8 * 60 },
    padel: { nombre: 'Pádel', pistas: 6, dur: 90, precio: 24, inicio: 8 * 60 },
    cierre: 23 * 60
  };
  /* x, y: punto de la foto donde se posa la lupa (0–1) */
  const ZONAS = {
    tenis: [
      { n: 'Red', x: .553, y: .4, v: '91,4', u: 'cm', t: 'Es la altura en el centro. En los postes sube hasta 1,07 m.' },
      { n: 'Saque', x: .417, y: .576, v: '6,40', u: 'm', t: 'Es la distancia de la red a la línea de saque. La pelota tiene que botar antes.' },
      { n: 'Pasillo', x: .44, y: .85, v: '1,37', u: 'm', t: 'Es lo que gana la pista por cada lado cuando jugáis dobles.' },
      { n: 'Fondo', x: .256, y: .747, v: '23,77', u: 'm', t: 'Es el largo total. La marca pequeña señala el centro para sacar.' }
    ],
    padel: [
      { n: 'Red', x: .56, y: .48, v: '88', u: 'cm', t: 'Es la altura en el centro, un poco más baja que en tenis.' },
      { n: 'Cristal', x: .24, y: .8, v: '3', u: 'm', t: 'Es la altura del cristal del fondo. Deja que bote y juega el rebote.' },
      { n: 'Saque', x: .344, y: .664, v: '6,95', u: 'm', t: 'Es la distancia de la red a la línea de saque. Se saca por debajo de la cintura.' },
      { n: 'Malla', x: .68, y: .62, v: '10 × 20', u: 'm', t: 'Es el tamaño de la pista: menos que correr y más que pensar.' }
    ]
  };

  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const PT = window.PT || {};
  let lang = ls.get('volea-idioma') || (navigator.language || '').slice(0, 2);
  if (lang !== 'pt') lang = 'es';
  const t = s => lang === 'pt' ? PT[s] || s : s;
  const loc = () => lang === 'pt' ? 'pt-PT' : 'es-ES';
  const hhmm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const may = s => s[0].toUpperCase() + s.slice(1);

  const est = { dep: 'tenis', dia: 0, hora: null, zona: 0 };
  const fecha = i => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; };
  const nomDia = i => i === 0 ? t('Hoy') : i === 1 ? t('Mañana') : may(new Intl.DateTimeFormat(loc(), { weekday: 'long', day: 'numeric' }).format(fecha(i)));

  /* Ocupación inventada pero estable: misma fecha y hora, mismo resultado */
  const libres = (dep, dia, h) => {
    const ahora = new Date();
    if (dia === 0 && h <= ahora.getHours() * 60 + ahora.getMinutes()) return [];
    const base = Math.round(fecha(dia).getTime() / 864e5), punta = h >= 18 * 60 && h < 21 * 60;
    return Array.from({ length: CLUB[dep].pistas }, (_, k) => k + 1).filter(k => {
      let x = Math.imul(base * 31 + h * 7 + k * 101 + (dep === 'padel' ? 5 : 0), 2654435761) >>> 0; x ^= x >>> 15;
      return x % 100 > (punta ? 78 : 45);
    });
  };
  const turnos = dep => { const c = CLUB[dep], r = []; for (let h = c.inicio; h + c.dur <= CLUB.cierre; h += c.dur) r.push(h); return r; };
  const proxima = dep => { for (let d = 0; d < 7; d++) for (const h of turnos(dep)) { const l = libres(dep, d, h); if (l.length) return { dia: d, hora: h, pista: l[0] }; } };
  const primera = dia => turnos(est.dep).find(h => libres(est.dep, dia, h).length);

  /* ---------- Pintado ---------- */
  const pDias = () => {
    $('#dias').innerHTML = Array.from({ length: 7 }, (_, i) => `<button type="button" data-i="${i}" aria-pressed="${i === est.dia}" aria-label="${nomDia(i)}"${primera(i) == null ? ' disabled' : ''}>${i === 0 ? t('Hoy') : new Intl.DateTimeFormat(loc(), { weekday: 'short' }).format(fecha(i)).replace('.', '')}<b>${fecha(i).getDate()}</b></button>`).join('');
  };
  const pHoras = () => {
    const n = CLUB[est.dep].pistas;
    $('#horas').innerHTML = turnos(est.dep).map(h => {
      const l = libres(est.dep, est.dia, h).length;
      return `<button type="button" data-h="${h}" aria-pressed="${h === est.hora}" ${l ? '' : 'disabled'} aria-label="${hhmm(h)}, ${l ? l + ' ' + t(l === 1 ? 'pista libre' : 'pistas libres') : t('completo')}">${hhmm(h)}<i>${Array.from({ length: n }, (_, k) => `<span${k < l ? '' : ' class="no"'}></span>`).join('')}</i></button>`;
    }).join('');
  };
  const pMovil = () => {
    const c = CLUB[est.dep], l = libres(est.dep, est.dia, est.hora);
    $('#p-dep').textContent = t(c.nombre);
    $('#p-pista').textContent = `${t('Pista')} ${l[0]}`;
    $('#p-hora').textContent = hhmm(est.hora);
    $('#p-dia').textContent = nomDia(est.dia);
    $('#p-dur').textContent = `${c.dur} min`;
    $('#p-precio').textContent = `${c.precio} €`;
    $('#p-res').textContent = `${t(c.nombre)}, ${nomDia(est.dia).toLowerCase()}, ${hhmm(est.hora)}. ${t('Pista')} ${l[0]}.`;
    $('#p-lista').hidden = true; $('#p-reserva').hidden = false;
  };
  const pProx = () => {
    const p = proxima(est.dep);
    $('.js-pista-prox').textContent = `${t('Pista')} ${p.pista}`;
    $('.js-hora-prox').textContent = hhmm(p.hora);
    $('.js-dia-prox').textContent = nomDia(p.dia);
  };
  const pZona = mover => {
    const zs = ZONAS[est.dep], z = zs[est.zona];
    $('#zonas').innerHTML = zs.map((q, i) => `<button type="button" class="rp-pill" data-z="${i}" aria-pressed="${i === est.zona}">${t(q.n)}</button>`).join('');
    $('#z-num').innerHTML = `${z.v}<span class="rp-uni">${z.u}</span>`; $('#z-txt').textContent = t(z.t);
    const f = $(`.maqueta__foto[data-deporte="${est.dep}"]`);
    f.dataset.x = z.x; f.dataset.y = z.y;
    if (mover) f.dispatchEvent(new PointerEvent('pointerleave'));
  };
  const elige = (dia, hora) => { est.dia = dia; est.hora = hora; pDias(); pHoras(); pMovil(); };
  const deporte = d => {
    est.dep = d; est.zona = 0; document.body.dataset.dep = d;
    $$('[data-seg]').forEach(s => { s.querySelectorAll('[data-d]').forEach(b => b.dataset.d === d ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); s.dispatchEvent(new Event('rp-pon')); });
    const p = proxima(d); elige(p.dia, p.hora); pProx(); pZona(true);
  };

  /* ---------- Idioma ---------- */
  const idioma = () => {
    document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'es';
    $$('[data-t]').forEach(e => { e.dataset.es ??= e.textContent.trim(); e.textContent = t(e.dataset.es); });
    $$('[data-tl]').forEach(e => { e.dataset.esl ??= e.getAttribute('aria-label'); e.setAttribute('aria-label', t(e.dataset.esl)); });
    $$('[data-ta]').forEach(e => { e.dataset.esa ??= e.alt; e.alt = t(e.dataset.esa); });
    const b = $('#idioma'); b.textContent = lang === 'pt' ? 'ES' : 'PT'; b.lang = lang === 'pt' ? 'es' : 'pt';
    b.setAttribute('aria-label', lang === 'pt' ? 'Cambiar a español' : 'Mudar para português');
    document.title = t('Volea Factory — Club de tenis y pádel');
  };

  /* ---------- Pelota: mantener pulsada para confirmar ---------- */
  const bola = $('#bola'); let t0 = 0, raf = 0;
  const suelta = () => { cancelAnimationFrame(raf); raf = 0; bola.classList.remove('on'); bola.style.setProperty('--p', 0); };
  const pago = PAGO({
    $, $$, t, loc, hhmm,
    pedido: () => { const c = CLUB[est.dep]; return { pista: `${t(c.nombre)}, ${t('Pista').toLowerCase()} ${libres(est.dep, est.dia, est.hora)[0]}`, dia: nomDia(est.dia), hora: est.hora, dur: c.dur, precio: c.precio, semilla: est.hora / 30 * 7 + fecha(est.dia).getDate() * 5 + (est.dep === 'padel' ? 11 : 0) }; },
    alPagar: () => { $('#p-reserva').hidden = true; $('#p-lista').hidden = false; }
  });
  const confirma = () => { suelta(); pago.abre(); };
  const paso = now => { const p = Math.min(1, Math.max(0, (now - t0) / 900)); bola.style.setProperty('--p', p); if (p < 1) raf = requestAnimationFrame(paso); else confirma(); };
  const aprieta = () => { if (raf) return; bola.classList.add('on'); t0 = performance.now(); raf = requestAnimationFrame(paso); };
  bola.addEventListener('pointerdown', aprieta);
  ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(e => bola.addEventListener(e, suelta));
  /* Teclado y lectores de pantalla: basta con activar el botón */
  bola.addEventListener('click', e => { if (e.detail === 0) confirma(); });
  bola.addEventListener('contextmenu', e => e.preventDefault());

  /* ---------- Eventos ---------- */
  const foco = s => $(s)?.focus({ preventScroll: true });
  $$('[data-seg]').forEach(s => s.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) deporte(b.dataset.d); }));
  $('#dias').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.i, x = $('#dias').scrollLeft;
    elige(i, libres(est.dep, i, est.hora).length ? est.hora : primera(i));
    $('#dias').scrollLeft = x; foco(`#dias [data-i="${i}"]`);
  });
  $('#horas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; elige(est.dia, +b.dataset.h); foco(`#horas [data-h="${b.dataset.h}"]`); });
  $('#zonas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; est.zona = +b.dataset.z; pZona(true); foco(`#zonas [data-z="${est.zona}"]`); });
  $('[data-prox]').addEventListener('click', () => { const p = proxima(est.dep); elige(p.dia, p.hora); });
  $('#p-otra').addEventListener('click', () => { pMovil(); bola.focus({ preventScroll: true }); });
  $('#idioma').addEventListener('click', () => { lang = lang === 'pt' ? 'es' : 'pt'; ls.set('volea-idioma', lang); idioma(); pProx(); pZona(); elige(est.dia, est.hora); });

  /* La cabecera se aclara al pasar sobre secciones negras */
  const top = $('.top'), oscuras = new Set();
  const o = new IntersectionObserver(es => { es.forEach(e => oscuras[e.isIntersecting ? 'add' : 'delete'](e.target)); top.toggleAttribute('data-tema', oscuras.size > 0); if (oscuras.size) top.dataset.tema = 'oscuro'; }, { rootMargin: `-36px 0px -${Math.max(0, innerHeight - 37)}px 0px` });
  $$('.noche, .pie').forEach(s => o.observe(s));

  if (innerWidth <= 820) $$('[data-rp-lupa]').forEach(e => { e.dataset.d = 124; });
  idioma(); deporte('tenis');
})();
