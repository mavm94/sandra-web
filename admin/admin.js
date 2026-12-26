/* Panel de administración. Edita data/content.json y lo guarda en GitHub como un commit. */
(() => {
const REPO = { dueno: 'mavm94', repo: 'sandra-web', rama: 'main', archivo: 'data/content.json' };

const $ = id => document.getElementById(id), root = document.documentElement;
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const copia = o => JSON.parse(JSON.stringify(o));
const icono = d => `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { sube: icono('M10 16V4M5 9l5-5 5 5'), baja: icono('M10 4v12M5 11l5 5 5-5'), quita: icono('M4 6h12M8 6V4h4v2M6 6l.7 10h6.6L14 6') };
/* el almacenamiento del navegador puede no estar disponible */
const lee = (s, k) => { try { return s.getItem(k); } catch { return null; } };
const pon = (s, k, v) => { try { v == null ? s.removeItem(k) : s.setItem(k, v); } catch {} };

let D = null, base = null, sha = null, tab = 'portada', job = null, nivel = 0, relacion = null, abiertos = new Set(), ocupado = false;
const llave = { get: () => lee(sessionStorage, 'llave') || lee(localStorage, 'llave') || '', set(t, fija) { pon(sessionStorage, 'llave', t || null); pon(localStorage, 'llave', fija && t ? t : null); } };

/* ---------- estado ---------- */
const txt = o => JSON.stringify(o);
const cambiado = () => !!D && txt(D) !== txt(base);
function estado(t, clase) {
  const e = $('est'), m = cambiado();
  e.className = clase || (m ? 'mod' : '');
  e.textContent = t || (m ? 'Cambios sin publicar' : 'Todo publicado');
  $('pub').disabled = ocupado || !m; $('desc').disabled = ocupado || !m;
}
let tEnvio;
function toca() {
  pon(localStorage, 'borrador', cambiado() ? txt({ base, D }) : null);
  estado(); clearTimeout(tEnvio); tEnvio = setTimeout(envia, 220);
}

/* ---------- vista previa ---------- */
const web = $('web'); let lista = false, ancho = 1280;
function envia() {
  if (!lista || !D) return;
  const vis = D.empleos.filter(e => e.visible !== false), foco = tab === 'hemeroteca' ? vis.findIndex(e => e.id === relacion) : job != null ? vis.indexOf(D.empleos[job]) : -1;
  web.contentWindow.postMessage({ tipo: 'contenido', datos: copia(D), nivel, foco: foco >= 0 ? foco : null }, '*');
  document.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === nivel));
}
function encaja() {
  const c = $('caja'), w = c.clientWidth, h = c.clientHeight; if (!w) return;
  const k = Math.min(1, w / ancho), alto = ancho === 390 ? Math.min(844, h / k) : h / k;
  Object.assign(web.style, { width: ancho + 'px', height: alto + 'px', transform: `scale(${k}) translateX(-50%)` });
}
new ResizeObserver(encaja).observe($('caja'));
addEventListener('message', e => { if (e.source === web.contentWindow && e.data?.tipo === 'listo') { lista = true; envia(); } });
$('prev').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.n) { nivel = +b.dataset.n; envia(); }
  else { ancho = +b.dataset.t; document.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); encaja(); }
});
if (innerWidth <= 960) document.querySelector('[data-t="390"]').click();
$('ver').onclick = () => { const v = document.body.classList.toggle('ver'); $('ver').setAttribute('aria-pressed', v); $('ver').textContent = v ? 'Volver a editar' : 'Vista previa'; encaja(); };

/* ---------- piezas de formulario: data-p es la ruta dentro del contenido ---------- */
const coge = p => p.split('.').reduce((o, k) => o?.[k], D);
const fija = (p, v) => { const k = p.split('.'), u = k.pop(); k.reduce((o, x) => o[x] ??= {}, D)[u] = v; };
const id = p => 'c-' + p.replace(/\./g, '-');
const campo = (p, t, ay = '', o = {}) => `<label class="f" for="${id(p)}"><span>${t}</span>${o.filas
  ? `<textarea id="${id(p)}" data-p="${p}" rows="${o.filas}"${o.lineas ? ' data-lineas' : ''}>${esc(o.lineas ? (coge(p) || []).join('\n') : coge(p))}</textarea>`
  : `<input id="${id(p)}" data-p="${p}" type="${o.tipo || 'text'}" value="${esc(coge(p))}"${o.req ? ' data-req' : ''} autocomplete="off">`}${ay ? `<small>${ay}</small>` : ''}</label>`;
const rango = (p, t, a, b, ay, u = '') => `<label class="r" for="${id(p)}"><span>${t}</span><output for="${id(p)}">${esc(coge(p))}${u}</output><input id="${id(p)}" data-p="${p}" data-u="${u}" type="range" min="${a}" max="${b}" value="${esc(coge(p))}"><small>${ay}</small></label>`;
const inter = (p, t) => `<label class="sw"><input type="checkbox" role="switch" id="${id(p)}" data-p="${p}"${coge(p) !== false ? ' checked' : ''}><span>${t}</span></label>`;

/* ---------- apartados ---------- */
const TABS = { portada: 'Portada', nube: 'Nube de puntos', experiencias: 'Experiencias', hemeroteca: 'Hemeroteca', conexion: 'Conexión' };
const vistas = {
  portada: () => `<h2>Portada</h2><p class="exp">Lo primero que se ve al entrar.</p>
${campo('portada.nombre', 'Nombre', 'En el móvil se parte en dos líneas por el primer espacio.', { req: 1 })}
${campo('portada.frase', 'Frase bajo el nombre', 'Mejor si cabe en una línea: unas 60 letras.', { filas: 2 })}
${campo('portada.boton', 'Botón de abajo')}
<div class="dos">${campo('portada.botonContacto', 'Botón de contacto')}${campo('portada.correo', 'Correo de contacto', 'Si lo dejas vacío, el botón no sale.', { tipo: 'email' })}</div>
${campo('experiencia.titulo', 'Título de la página de experiencia')}`,

  nube: () => `<h2>Nube de puntos</h2><p class="exp">La red que rodea el nombre y los círculos que se pueden pulsar.</p>
<div class="caja">${rango('nube.puntos', 'Cantidad de puntos', 100, 1000, 'Con más de 700 puede ir lenta en móviles antiguos.')}
${rango('nube.conexiones', 'Líneas entre puntos', 0, 5, '0 deja los puntos sueltos.')}
${rango('nube.brillan', 'Puntos que brillan', 0, 60, 'Se encienden y se apagan poco a poco.', ' %')}
${rango('nube.giro', 'Velocidad de giro', 0, 60, '0 la deja quieta hasta que alguien la arrastra.')}
<div class="col"><label><input type="color" id="${id('nube.color1')}" data-p="nube.color1" value="${esc(coge('nube.color1'))}">Color principal</label><label><input type="color" id="${id('nube.color2')}" data-p="nube.color2" value="${esc(coge('nube.color2'))}">Segundo color</label></div>
${rango('nube.mezcla', 'Puntos del color principal', 0, 100, 'El resto usa el segundo color.', ' %')}</div>
<div class="caja">${rango('nube.circulos', 'Círculos a la vez', 0, 12, 'Van rotando al azar. En el móvil salen 5 como máximo.')}</div>
<h3>Qué aparece en los círculos</h3><p class="exp ay" style="margin:2px 0 16px">Los elementos se crean dentro de cada experiencia. Aquí eliges cuáles salen en la portada.</p>
${D.empleos.map((e, i) => e.elementos.length ? `<div class="gr"><h3>${esc(e.nombre || 'Sin nombre')}${e.visible === false ? '<span class="et">Oculta</span>' : ''}</h3>${e.elementos.map((x, k) => inter(`empleos.${i}.elementos.${k}.nube`, esc(x.etiqueta || 'Sin etiqueta') + (x.visible === false ? '<span class="et">Oculto</span>' : ''))).join('')}</div>` : '').join('')}`,

  experiencias: () => job != null ? ficha(job) : `<h2>Experiencias</h2><p class="exp">Salen en este orden, la más reciente arriba.</p>
${D.empleos.length ? `<ul class="lista">${D.empleos.map((e, i) => `<li class="${e.visible === false ? 'off' : ''}"><button class="op" data-a="abre" data-i="${i}"><b>${esc(e.nombre || 'Sin nombre')}${e.visible === false ? '<span class="et">Oculta</span>' : ''}</b><small>${esc([e.fechas, e.cargo].filter(Boolean).join(', ')) || 'Sin fechas'}</small></button>${mueve('empleos', i, D.empleos.length, e.nombre)}</li>`).join('')}</ul>` : '<p style="margin-bottom:16px">Todavía no hay ninguna. Añade la primera y aparecerá en la web al publicar.</p>'}
<button class="b p" data-a="nueva">Añadir experiencia</button>`,

  hemeroteca: () => `<div class="fila" style="margin-bottom:20px"><div class="e"><h2>Hemeroteca</h2><p class="ay" style="font-size:16px">Artículos de prensa. Cada uno sale dentro de su experiencia.</p></div><button class="b p" data-a="articulo">Añadir artículo</button></div>
${D.hemeroteca.length ? D.hemeroteca.map((x, i) => { const p = 'hemeroteca.' + i, q = id(p + '.experiencia'), hay = D.empleos.some(e => e.id === x.experiencia); return `<div class="caja">
${campo(p + '.enlace', 'Enlace', '', { tipo: 'url', req: 1 })}
<label class="f" for="${q}"><span>Experiencia</span><select id="${q}" data-p="${p}.experiencia"><option value="">Elige una experiencia</option>${D.empleos.map(e => `<option value="${esc(e.id)}"${e.id === x.experiencia ? ' selected' : ''}>${esc([e.nombre || 'Sin nombre', e.fechas].filter(Boolean).join(', ') + (e.visible === false ? ' (oculta)' : ''))}</option>`).join('')}</select><small data-sin${hay ? ' hidden' : ''}>Hasta que elijas una, el artículo no sale en la web.</small></label>
${campo(p + '.titular', 'Titular', 'Opcional. Si lo dejas vacío, se ve el nombre del medio.')}
<div class="fila" style="margin-bottom:14px"><button class="b no" data-a="quita" data-l="hemeroteca" data-i="${i}">Eliminar</button></div></div>`; }).join('') : '<p>Todavía no hay artículos. Añade el primero con su enlace.</p>'}`,

  conexion: () => `<h2>Conexión con GitHub</h2><p class="exp">El panel guarda los cambios en <b>${REPO.dueno}/${REPO.repo}</b> con una llave de acceso tuya.</p>
${llave.get() ? `<div class="caja"><p style="margin-bottom:14px"><b>Este navegador tiene una llave guardada.</b></p><div class="fila" style="padding-bottom:14px"><button class="b" data-a="prueba">Comprobar</button><button class="b no" data-a="olvida">Olvidar la llave</button></div></div>` : `<ol class="pasos"><li><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">Crea una llave en GitHub</a> (se llama «fine-grained token»).</li><li>En «Repository access» elige «Only select repositories» y marca <b>${REPO.repo}</b>.</li><li>En «Permissions», pon <b>Contents</b> en «Read and write».</li><li>Genera la llave, cópiala y pégala aquí.</li></ol>
<label class="f" for="tk"><span>Llave de acceso</span><input id="tk" type="password" autocomplete="off" spellcheck="false"><small>Solo se envía a GitHub. No se guarda en la web ni en el repositorio.</small></label>
<label class="sw" style="margin-bottom:14px"><input type="checkbox" role="switch" id="fijo"><span>Recordarla en este navegador. Actívalo solo en tu equipo.</span></label>
<button class="b p" data-a="conecta">Conectar</button>`}
<h3 style="margin:36px 0 4px">Copia de seguridad</h3><p class="ay" style="margin-bottom:14px">Todo el contenido en un archivo. También sirve para trabajar sin llave.</p>
<div class="fila"><button class="b" data-a="baja">Descargar contenido</button><label class="b" for="arch" style="cursor:pointer">Cargar un archivo</label><input id="arch" type="file" accept=".json,application/json" hidden></div>`
};
const mueve = (lista, i, n, nombre) => { const q = esc(nombre || 'elemento'); return `<button class="i" data-a="sube" data-l="${lista}" data-i="${i}" aria-label="Subir ${q}"${i ? '' : ' disabled'}>${I.sube}</button><button class="i" data-a="baja1" data-l="${lista}" data-i="${i}" aria-label="Bajar ${q}"${i < n - 1 ? '' : ' disabled'}>${I.baja}</button><button class="i" data-a="quita" data-l="${lista}" data-i="${i}" aria-label="Eliminar ${q}">${I.quita}</button>`; };

function ficha(i) {
  const p = 'empleos.' + i, e = D.empleos[i];
  return `<div class="fila" style="margin-bottom:10px"><button class="b" data-a="vuelve">Todas las experiencias</button><span class="e"></span>${inter(p + '.visible', 'Visible en la web')}</div>
<h2 id="tit" style="margin-bottom:18px">${esc(e.nombre || 'Nueva experiencia')}</h2>
${campo(p + '.nombre', 'Empresa', '', { req: 1 })}
<div class="f"><span>Logo</span><div class="logo">${e.logo ? `<div class="lv${e.logoModo === 'color' ? ' co' : ''}"><img src="${e.logoModo === 'color' ? e.logo : e.logoBlanco}" alt="Logo de ${esc(e.nombre)}"></div>` : ''}<div class="fila"><label class="b" for="lg" tabindex="0">${e.logo ? 'Cambiar logo' : 'Subir logo'}</label><input id="lg" type="file" accept="image/*" hidden>${e.logo ? '<button class="b no" data-a="sinlogo">Quitar</button>' : ''}</div></div>
${e.logo ? `<fieldset class="modo"><legend>Cómo se ve</legend>${[['blanco', 'En blanco'], ['color', 'Con sus colores, sobre blanco']].map(([k, n]) => `<label><input type="radio" name="modo" id="modo-${k}" value="${k}" data-p="${p}.logoModo"${e.logoModo === k ? ' checked' : ''}>${n}</label>`).join('')}</fieldset>` : '<small>PNG, SVG o JPG. Mejor con fondo transparente o blanco.</small>'}</div>
<div class="dos">${campo(p + '.fechas', 'Fechas', 'Tal como se leerán: 2024 – 2026.')}${campo(p + '.lugar', 'Lugar')}</div>
${campo(p + '.cargo', 'Cargo')}
${campo(p + '.tareas', 'Qué hacía', 'Una tarea por línea.', { filas: 5, lineas: 1 })}
${campo(p + '.cifra', 'Dato destacado', 'Sale en azul. Por ejemplo: Más de 130 compradores de 25 países.')}
<div class="caja"><div class="fila"><h3 class="e">Dentro de esta experiencia</h3><button class="b" data-a="nuevo">Añadir elemento</button></div><p class="ay" style="margin:0 0 14px">Ferias, proyectos o logros. Cada uno es un botón que abre su ficha.</p>
${e.elementos.map((x, k) => { const q = `${p}.elementos.${k}`; return `<details class="el" data-k="${k}"${abiertos.has(x) ? ' open' : ''}><summary><span>${esc(x.etiqueta || 'Sin etiqueta')}</span>${x.visible === false ? '<span class="et" style="margin:0">Oculto</span>' : ''}</summary><div>
<div class="dos">${campo(q + '.etiqueta', 'Texto del botón', 'Corto: dos o tres palabras.', { req: 1 })}${campo(q + '.cifra', 'Dato destacado')}</div>${campo(q + '.titulo', 'Título de la ficha')}${campo(q + '.texto', 'Texto de la ficha', '', { filas: 3 })}
${inter(q + '.visible', 'Visible en la web')}${inter(q + '.nube', 'Sale en la nube de la portada')}<div class="fila">${mueve(p + '.elementos', k, e.elementos.length, x.etiqueta)}</div></div></details>`; }).join('')}</div>
<button class="b no" data-a="quita" data-l="empleos" data-i="${i}">Eliminar esta experiencia</button>`;
}

function dibuja(foco) {
  $('nav').innerHTML = Object.entries(TABS).map(([k, n]) => `<button data-tab="${k}" aria-current="${k === tab}">${n}</button>`).join('');
  $('ed').innerHTML = vistas[tab]();
  $('ed').querySelectorAll('details.el').forEach(d => d.addEventListener('toggle', () => { const x = D.empleos[job]?.elementos[d.dataset.k]; if (x) d.open ? abiertos.add(x) : abiertos.delete(x); }));
  if (foco) $(foco)?.focus();
}
function va(t, j = null) { tab = t; job = j; if (t === 'portada' || t === 'nube') nivel = 0; if (t === 'experiencias' || t === 'hemeroteca') nivel = 1; relacion = null; dibuja(); document.querySelector('main').scrollTop = 0; envia(); }

/* ---------- cambios ---------- */
$('ed').addEventListener('input', e => {
  const c = e.target, p = c.dataset.p; if (!p) return;
  let v = c.type === 'checkbox' ? c.checked : c.type === 'range' ? +c.value : 'lineas' in c.dataset ? c.value.split('\n').map(s => s.trim()).filter(Boolean) : c.value;
  fija(p, v); c.classList.toggle('mal', 'req' in c.dataset && !v.trim());
  if (c.type === 'range') c.parentElement.querySelector('output').textContent = v + (c.dataset.u || '');
  if (p.endsWith('.nombre') && $('tit')) $('tit').textContent = v || 'Nueva experiencia';
  if (p.endsWith('.etiqueta')) c.closest('details').querySelector('summary span').textContent = v || 'Sin etiqueta';
  if (tab === 'hemeroteca') { const x = D.hemeroteca[p.split('.')[1]]; relacion = x.experiencia; nivel = 1; if (p.endsWith('.experiencia')) c.parentElement.querySelector('[data-sin]').hidden = !!v; }
  if (p === 'experiencia.titulo') nivel = 1; else if (tab === 'portada') nivel = 0;
  toca();
});
$('ed').addEventListener('change', e => {
  if (e.target.id === 'arch') return importa(e.target.files[0]);
  if (e.target.type === 'url') { const v = e.target.value.trim(), n = v && !/^[a-z][a-z0-9+.-]*:/i.test(v) ? 'https://' + v : v; e.target.value = n; fija(e.target.dataset.p, n); e.target.classList.toggle('mal', !enlace(n)); toca(); }
  if (e.target.id === 'lg') return sube(e.target.files[0]);
  if (e.target.name === 'modo') return dibuja(e.target.id);
  if (e.target.dataset.p?.endsWith('.visible')) dibuja(e.target.id);
});
$('nav').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) va(b.dataset.tab); });
$('ed').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const { a, l } = b.dataset, i = +b.dataset.i, L = l && coge(l);
  if (a === 'abre') va('experiencias', i);
  else if (a === 'vuelve') va('experiencias');
  else if (a === 'nueva') { D.empleos.unshift({ id: 'e' + Date.now().toString(36), nombre: '', fechas: '', cargo: '', lugar: '', cifra: '', tareas: [], logo: '', logoBlanco: '', logoModo: 'blanco', visible: true, elementos: [] }); toca(); va('experiencias', 0); $('c-empleos-0-nombre').focus(); }
  else if (a === 'sinlogo') { const e = D.empleos[job], v = [e.logo, e.logoBlanco]; e.logo = e.logoBlanco = ''; toca(); dibuja(); avisa('Logo quitado', 'Deshacer', () => { [e.logo, e.logoBlanco] = v; toca(); dibuja(); }); }
  else if (a === 'articulo') { D.hemeroteca.unshift({ enlace: '', titular: '', experiencia: '' }); toca(); dibuja('c-hemeroteca-0-enlace'); }
  else if (a === 'nuevo') { const x = { etiqueta: '', titulo: '', cifra: '', texto: '', visible: true, nube: true }, E = D.empleos[job].elementos; E.push(x); abiertos.add(x); toca(); dibuja(`c-empleos-${job}-elementos-${E.length - 1}-etiqueta`); }
  else if (a === 'sube' || a === 'baja1') { const k = i + (a === 'sube' ? -1 : 1); [L[i], L[k]] = [L[k], L[i]]; toca(); dibuja(); const q = [...$('ed').querySelectorAll(`[data-a="${a}"][data-l="${l}"][data-i="${k}"]`)][0]; (q && !q.disabled ? q : $('ed').querySelector(`[data-l="${l}"][data-i="${k}"]:not(:disabled)`))?.focus(); }
  else if (a === 'quita') { const [x] = L.splice(i, 1), n = x.nombre || x.etiqueta || x.titular || (l === 'hemeroteca' ? 'Artículo' : 'Elemento'); if (l === 'empleos') job = null; toca(); dibuja(); avisa(`«${n}» eliminado`, 'Deshacer', () => { L.splice(Math.min(i, L.length), 0, x); toca(); dibuja(); }); }
  else if (a === 'conecta') { const t = $('tk').value.trim(); if (!t) return $('tk').classList.add('mal'), $('tk').focus(); llave.set(t, $('fijo').checked); prueba(true); }
  else if (a === 'prueba') prueba();
  else if (a === 'olvida') { llave.set(''); dibuja(); avisa('Llave olvidada en este navegador. Para anularla del todo, bórrala en GitHub.'); }
  else if (a === 'baja') { const u = URL.createObjectURL(new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' })), k = Object.assign(document.createElement('a'), { href: u, download: 'content.json' }); k.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
});
let tAv;
function avisa(t, boton, fn) { clearTimeout(tAv); $('avt').textContent = t; $('avb').textContent = boton || 'Cerrar'; $('avb').onclick = () => { $('av').hidden = true; fn?.(); }; $('av').hidden = false; tAv = setTimeout(() => $('av').hidden = true, boton ? 10000 : 7000); }

/* ---------- logos: se recortan, se reducen y se prepara una versión blanca para el fondo negro ---------- */
$('ed').addEventListener('keydown', e => { if (e.target.htmlFor && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); $(e.target.htmlFor).click(); } });
async function sube(f) {
  const e = D.empleos[job]; if (!f || !e) return;
  try {
    const url = await new Promise((ok, no) => { const r = new FileReader; r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
    const m = new Image; m.src = url; await m.decode();
    const w0 = m.naturalWidth || 600, h0 = m.naturalHeight || 300, k = Math.min(/svg/.test(f.type) ? 9 : 1, 1400 / Math.max(w0, h0)), W = Math.max(1, Math.round(w0 * k)), H = Math.max(1, Math.round(h0 * k));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(m, 0, 0, W, H);
    const o = x.getImageData(0, 0, W, H), p = o.data, n = W * H, A = new Float32Array(n);
    /* ¿el logo ya es blanco sobre transparente? */
    let opaco = 0, luz = 0; for (let i = 0; i < n; i++) if (p[i * 4 + 3] > 128) { opaco++; luz += Math.min(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]); }
    if (!opaco) throw 0;
    const claro = opaco < n * .97 && luz / opaco > 225;
    /* color del fondo: blanco si es transparente; si no, el de las esquinas */
    const es = [0, W - 1, n - W, n - 1], F = es.every(i => p[i * 4 + 3] > 250) ? [0, 1, 2].map(q => es.map(i => p[i * 4 + q]).sort((a, b) => a - b)[1]) : [255, 255, 255];
    let max = 0; for (let i = 0; i < n; i++) { const a = p[i * 4 + 3] / 255; let d = a * 255; if (!claro) { d = 0; for (let q = 0; q < 3; q++) d = Math.max(d, Math.abs(p[i * 4 + q] * a + F[q] * (1 - a) - F[q])); } A[i] = d < 14 ? 0 : d; if (d > max) max = d; }
    let x0 = W, x1 = -1, y0 = H, y1 = -1; for (let i = 0; i < n; i++) if (A[i] > 24) { const a = i % W, b = (i - a) / W; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }
    if (x1 < 0) throw 0;
    const blanco = x.createImageData(W, H); for (let i = 0; i < n; i++) { blanco.data.fill(255, i * 4, i * 4 + 3); blanco.data[i * 4 + 3] = Math.min(255, A[i] / max * 255 * 1.25); }
    const saca = d => { x.putImageData(d, 0, 0); const w = x1 - x0 + 1, h = y1 - y0 + 1, r = Math.min(1, 480 / w, 260 / h), s = document.createElement('canvas'); s.width = Math.max(1, Math.round(w * r)); s.height = Math.max(1, Math.round(h * r)); const g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, x0, y0, w, h, 0, 0, s.width, s.height); return s.toDataURL('image/webp', .9); };
    e.logoBlanco = saca(blanco); e.logo = saca(o); e.logoModo = 'blanco'; toca(); dibuja();
  } catch { avisa('No se ha podido leer esa imagen. Prueba con un PNG, un SVG o un JPG.'); }
}

/* ---------- contenido válido, venga de donde venga ---------- */
const img = t => /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(t || '') ? t : '';
const enlace = t => { try { return /^https?:$/.test(new URL(t).protocol); } catch { return false; } };
function sanea(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.empleos)) throw Error('El archivo no tiene el formato de la web.');
  const s = v => typeof v === 'string' ? v : v == null ? '' : String(v);
  /* cada experiencia lleva un id fijo: así los artículos siguen unidos aunque se reordene o cambie de nombre */
  const usados = new Set(), ids = d.empleos.map((e, i) => { let n = s(e.id) || 'e' + i; while (usados.has(n)) n += 'x'; usados.add(n); return n; });
  return { ...d, version: 1, hemeroteca: (Array.isArray(d.hemeroteca) ? d.hemeroteca : []).map(x => ({ enlace: s(x.enlace), titular: s(x.titular), experiencia: s(x.experiencia) })), portada: { nombre: '', frase: '', boton: 'Experiencia', botonContacto: 'Contactar', correo: '', ...d.portada }, nube: { puntos: 447, conexiones: 3, brillan: 17, circulos: 6, giro: 10, color1: '#4fc3ee', color2: '#ffffff', mezcla: 71, ...d.nube }, experiencia: { titulo: 'Experiencia', ...d.experiencia },
    empleos: d.empleos.map(({ montaje, ...e }, i) => ({ ...e, id: ids[i], nombre: s(e.nombre), fechas: s(e.fechas), cargo: s(e.cargo), lugar: s(e.lugar), cifra: s(e.cifra), logo: img(e.logo), logoBlanco: img(e.logoBlanco), logoModo: e.logoModo === 'color' ? 'color' : 'blanco', visible: e.visible !== false, tareas: (Array.isArray(e.tareas) ? e.tareas : []).map(s), elementos: (Array.isArray(e.elementos) ? e.elementos : []).map(x => ({ ...x, etiqueta: s(x.etiqueta), titulo: s(x.titulo), cifra: s(x.cifra), texto: s(x.texto), visible: x.visible !== false, nube: x.nube !== false })) })) };
}
async function importa(f) { if (!f) return; try { D = sanea(JSON.parse(await f.text())); job = null; toca(); dibuja(); avisa('Archivo cargado. Revísalo y publica cuando quieras.'); } catch (e) { avisa(e instanceof SyntaxError ? 'Ese archivo no es un JSON válido.' : e.message); } }

/* ---------- GitHub ---------- */
const API = `https://api.github.com/repos/${REPO.dueno}/${REPO.repo}/contents/${REPO.archivo}`;
const a64 = t => { const b = new TextEncoder().encode(t); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
const de64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)));
async function gh(url, o = {}) {
  let r;
  try { r = await fetch(url, { ...o, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + llave.get(), 'X-GitHub-Api-Version': '2022-11-28' } }); }
  catch { throw Error('No se ha podido conectar con GitHub. Revisa la conexión e inténtalo de nuevo.'); }
  if (r.ok) return r.json();
  const er = Error({ 401: 'GitHub no acepta la llave: puede haber caducado. Crea otra en Conexión.', 403: 'La llave no tiene permiso para escribir. Necesita «Contents» en «Read and write».', 404: `La llave no ve el repositorio ${REPO.repo}. Revisa que esté marcado al crearla.`, 409: 'conflicto', 422: 'conflicto' }[r.status] || `GitHub ha respondido con un error ${r.status}. Inténtalo en unos minutos.`);
  er.codigo = r.status; throw er;
}
const remoto = async () => { const r = await gh(`${API}?ref=${REPO.rama}`); return { sha: r.sha, d: sanea(JSON.parse(de64(r.content))) }; };
/* al conectar se parte siempre de lo que hay en GitHub; los cambios a medias se conservan */
async function trae() { const r = await remoto(), limpio = !cambiado(); if (!limpio && sha === null && txt(r.d) !== txt(base)) avisa('En GitHub hay una versión distinta de la que estabas editando.', 'Usar la de GitHub', () => { D = copia(base); job = null; toca(); dibuja(); }); sha = r.sha; base = r.d; if (limpio) D = copia(base); toca(); }
async function prueba(nueva) {
  estado('Comprobando la llave');
  try { await trae(); dibuja(); if (!$('av').hidden && $('avb').textContent !== 'Cerrar') return; avisa('Conectado. Ya puedes publicar.'); }
  catch (e) { if (nueva && [401, 404].includes(e.codigo)) llave.set(''); dibuja(); estado(e.message, 'err'); }
}
function falta() {
  for (const [i, x] of D.hemeroteca.entries()) if (!enlace(x.enlace)) return ['hemeroteca', null, `c-hemeroteca-${i}-enlace`, 'Hay un artículo con el enlace vacío o mal escrito.'];
  if (!D.portada.nombre.trim()) return ['portada', null, 'c-portada-nombre', 'Falta el nombre de la portada.'];
  for (const [i, e] of D.empleos.entries()) {
    if (!e.nombre.trim()) return ['experiencias', i, `c-empleos-${i}-nombre`, 'Hay una experiencia sin empresa.'];
    for (const [k, x] of e.elementos.entries()) if (!x.etiqueta.trim()) { abiertos.add(x); return ['experiencias', i, `c-empleos-${i}-elementos-${k}-etiqueta`, `En ${e.nombre} hay un elemento sin texto de botón.`]; }
  }
}
async function publica(encima) {
  const f = falta(); if (f) { va(f[0], f[1]); $(f[2])?.classList.add('mal'); $(f[2])?.focus(); return avisa(f[3]); }
  if (!llave.get()) { va('conexion'); return avisa('Para publicar, conecta primero el panel con GitHub.'); }
  if (JSON.stringify(D, null, 2).length > 950000) return avisa('El contenido pesa demasiado. Quita algún logo y prueba otra vez.');
  ocupado = true; estado('Publicando');
  try {
    const r = await remoto();
    if (!encima && txt(r.d) !== txt(base)) { ocupado = false; estado('Hay una versión más nueva en GitHub', 'err'); return avisa('Alguien ha publicado mientras editabas. Si sigues, tu versión sustituye a la suya.', 'Publicar la mía', () => publica(true)); }
    const env = copia(D), s = await gh(API, { method: 'PUT', body: JSON.stringify({ message: 'Contenido actualizado desde el panel', content: a64(JSON.stringify(env, null, 2) + '\n'), sha: r.sha, branch: REPO.rama }) });
    sha = s.content.sha; base = env; ocupado = false; toca(); avisa('Publicado. La web tarda alrededor de un minuto en actualizarse.');
  } catch (e) { ocupado = false; estado(e.message === 'conflicto' ? 'GitHub ha cambiado mientras publicabas. Pulsa Publicar otra vez.' : e.message, 'err'); if ([401, 403, 404].includes(e.codigo)) va('conexion'), estado(e.message, 'err'); }
}
$('pub').onclick = () => publica();
$('desc').onclick = () => { const antes = D; D = copia(base); job = null; toca(); dibuja(); avisa('Cambios descartados', 'Deshacer', () => { D = antes; toca(); dibuja(); }); };
addEventListener('beforeunload', e => { if (cambiado() && ocupado) e.preventDefault(); });

/* ---------- arranque ---------- */
(async () => {
  try { base = sanea(await (await fetch(root.dataset.contenido, { cache: 'no-cache' })).json()); }
  catch { return estado('No se ha podido leer data/content.json. Recarga la página.', 'err'); }
  D = copia(base);
  try { const b = JSON.parse(lee(localStorage, 'borrador')); if (b && txt(sanea(b.base)) === txt(base) && txt(b.D) !== txt(base)) { D = sanea(b.D); avisa('Se han recuperado tus cambios sin publicar.'); }
    else if (b && txt(sanea(b.D)) !== txt(sanea(b.base))) avisa('Tienes cambios sin publicar hechos sobre una versión anterior.', 'Recuperar', () => { D = sanea(b.D); D.empleos.forEach(e => { const n = base.empleos.find(x => x.id === e.id); if (!e.logo && n?.logo) Object.assign(e, { logo: n.logo, logoBlanco: n.logoBlanco, logoModo: n.logoModo }); }); job = null; toca(); dibuja(); }); } catch {}
  web.src = root.dataset.web + '#vista'; dibuja(); toca();
  if (llave.get()) try { await trae(); dibuja(); } catch (e) { estado(e.message, 'err'); }
})();
})();
