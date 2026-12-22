/* Pago de ejemplo, código de entrada y puerta. No se cobra, no se envía y no se guarda nada. */
window.PAGO = ({ $, $$, t, loc, hhmm, pedido, alPagar }) => {
  const caja = $('#caja'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const espera = ms => new Promise(r => setTimeout(r, quieto ? Math.min(ms, 250) : ms));
  const eur = n => new Intl.NumberFormat(loc(), { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
  let turno = 0, p; /* turno cambia al cerrar y corta lo que estuviera en marcha; p es el pedido */

  const qr = filas => {
    const n = filas.length; let d = '';
    filas.forEach((f, y) => { for (let x = 0; x < n; x++) if (f >> (n - 1 - x) & 1) d += `M${x} ${y}h1v1h-1z`; });
    return `<svg viewBox="-3 -3 ${n + 6} ${n + 6}" shape-rendering="crispEdges" role="img" aria-label="QR"><path d="${d}"/></svg>`;
  };
  const dentroDe = dias => { const d = new Date(); d.setDate(d.getDate() + dias); return new Intl.DateTimeFormat(loc(), { day: 'numeric', month: 'long' }).format(d); };
  const tarjeta = n => `<div class="tarjeta"><span>${t('Tarjeta de ejemplo')}</span><b>${n}</b><span class="rp-fila"><span>ANA EJEMPLO</span><span>12/30</span></span></div>`;
  const plazo = i => { const x = Math.round(p.precio / 3 * 100) / 100; return i < 2 ? x : p.precio - 2 * x; }; /* el último ajusta los céntimos */
  const DETALLE = {
    visa: () => tarjeta('4242 4242 4242 4242'),
    mastercard: () => tarjeta('5555 5555 5555 4444'),
    klarna: () => `<ol class="plazos">${[0, 30, 60].map((d, i) => `<li><b>${eur(plazo(i))}</b><span>${d ? dentroDe(d) : t('Hoy')}</span></li>`).join('')}</ol>`,
    mbway: () => `<div class="aviso"><img src="img/icono.svg" width="44" height="44" alt=""><p><b>Volea Factory</b><br>${t('Pide')} ${eur(p.precio)}. ${t('Te llega este aviso al móvil y lo aceptas.')}</p></div>`
  };
  const metodo = () => {
    const m = $('[name="metodo"]:checked').value, k = m === 'klarna';
    $('#c-det').innerHTML = DETALLE[m]();
    $('#c-pagar-t').textContent = `${t('Pagar')} ${eur(k ? plazo(0) : p.precio)}${k ? ' ' + t('hoy') : ''}`;
  };
  const lector = (e, txt) => { $('#lector').dataset.e = e; $('#l-txt').textContent = txt; $('#escena').classList.toggle('abierta', e === 'ok'); };
  const muestra = (paso, titulo) => {
    $('#c-pago').hidden = paso !== 'pago'; $('#c-pase').hidden = paso !== 'pase';
    caja.setAttribute('aria-labelledby', titulo); caja.scrollTop = 0; $('#' + titulo).focus({ preventScroll: true });
  };
  const verPase = () => {
    const [num, filas] = CODIGOS[p.semilla % CODIGOS.length], cod = `${num.slice(0, 3)} ${num.slice(3)}`;
    $('#t-qr').innerHTML = $('#l-qr').innerHTML = qr(filas); $('#t-cod').textContent = cod;
    $('#t-pista').textContent = p.pista; $('#t-dia').textContent = `${p.dia}, ${hhmm(p.hora)}`;
    $('#t-val').textContent = `${hhmm(p.hora - 15)} – ${hhmm(p.hora + p.dur)}`;
    $('#p-wa').href = 'https://wa.me/?text=' + encodeURIComponent(`${t('¿Jugamos?')} ${p.pista}, ${p.dia.toLowerCase()}, ${hhmm(p.hora)}. ${t('Código de entrada (demo):')} ${cod}`);
    $('#c-pase-t').textContent = t('Pagado. Este es tu código.');
    $('#c-abrir').textContent = t('Acercar al lector'); $('#c-abrir').disabled = false;
    lector('espera', t('Acerca tu código')); muestra('pase', 'c-pase-t');
  };
  const abre = pagado => {
    p = pedido();
    $('#c-hora').textContent = hhmm(p.hora); $('#c-pista').textContent = p.pista;
    $('#c-dia').textContent = `${p.dia}, ${p.dur} min`; $('#c-total').textContent = eur(p.precio);
    $('#c-pagar').disabled = false; $('#c-pagar').classList.remove('va'); metodo();
    caja.showModal(); history.pushState({ caja: 1 }, ''); /* el botón «atrás» del móvil cierra la caja */
    if (pagado) verPase(); else muestra('pago', 'c-tit');
  };
  const paga = async () => {
    const yo = turno, b = $('#c-pagar'); b.disabled = true; b.classList.add('va');
    $('#c-pagar-t').textContent = $('#c-voz').textContent = t('Comprobando el pago');
    await espera(1700); if (yo !== turno) return;
    alPagar(); verPase();
  };
  const vuela = async () => {
    const o = $('#t-qr').getBoundingClientRect(), f = $('#l-qr').getBoundingClientRect(), v = $('#t-qr').cloneNode(true);
    v.removeAttribute('id'); v.classList.add('vuela');
    Object.assign(v.style, { left: o.left + 'px', top: o.top + 'px', width: o.width + 'px', height: o.height + 'px' }); caja.append(v);
    v.animate([{ transform: 'none' }, { transform: `translate(${f.left - o.left}px, ${f.top - o.top}px) scale(${f.width / o.width})` }], { duration: 800, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    await espera(800); v.remove();
  };
  const puerta = async () => {
    if ($('#lector').dataset.e === 'ok') return caja.close();
    const yo = turno, b = $('#c-abrir'); b.disabled = true;
    if (caja.scrollTop > 20) { caja.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }); await espera(450); }
    if (!quieto && yo === turno) await vuela();
    if (yo !== turno) return;
    lector('lee', t('Leyendo')); await espera(1100); if (yo !== turno) return;
    lector('ok', t('Adelante')); $('#c-pase-t').textContent = $('#c-voz').textContent = t('Puerta abierta. A jugar.');
    b.textContent = t('Terminar'); b.disabled = false; b.focus({ preventScroll: true });
  };

  $$('[name="metodo"]').forEach(r => r.addEventListener('change', metodo));
  $('#c-pagar').addEventListener('click', paga);
  $('#c-abrir').addEventListener('click', puerta);
  $('#c-cerrar').addEventListener('click', () => caja.close());
  $('#p-cod').addEventListener('click', () => abre(true));
  $('#ver-ejemplo').addEventListener('click', () => abre());
  caja.addEventListener('close', () => { turno++; $('#c-voz').textContent = ''; if (history.state?.caja) history.back(); });
  addEventListener('popstate', () => { if (caja.open) caja.close(); });
  return { abre };
};
