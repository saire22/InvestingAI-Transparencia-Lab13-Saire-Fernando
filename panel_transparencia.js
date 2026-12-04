/* Panel de transparencia de Investing AI — contrato "investing-ai-transparencia/1.0".
 * JavaScript sin dependencias. Uso: PanelTransparencia.pintar(elementoRaiz, datos)
 * Accesibilidad: pestañas con teclado, cada gráfico SVG tiene su tabla, la información no depende del color. */
(function () {
  "use strict";
  const esc = (s) => String(s == null ? "—" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (x, d = 3) => (x == null || Number.isNaN(Number(x)) ? "—" : Number(x).toLocaleString("es-PE", { minimumFractionDigits: d, maximumFractionDigits: d }));
  const sig = (x, d = 3) => (x > 0 ? "+" : "") + num(x, d);

  function tabla(titulo, cab, filas) {
    return `<div class="pt-tabla"><table><caption>${esc(titulo)}</caption><thead><tr>${cab.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead>` +
      `<tbody>${filas.map((f) => `<tr>${f.map((c, i) => (i === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
  }

  // Barras horizontales con signo: positivo = relleno; negativo = rayado. El valor siempre va escrito.
  function barras(items, { titulo, unidad = "", decimales = 3 } = {}) {
    if (!items || !items.length) return "";
    const W = 760, fila = 24, izq = 170, der = 90, H = items.length * fila + 28;
    const max = Math.max(...items.map((d) => Math.abs(d.valor)), 1e-12);
    const hayNeg = items.some((d) => d.valor < 0);
    const cero = hayNeg ? izq + (W - izq - der) / 2 : izq;
    const esc_ = (hayNeg ? (W - izq - der) / 2 : W - izq - der) / max;
    const id = "r" + Math.random().toString(36).slice(2, 8);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo || "Barras")}"><defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="pt-raya"/></pattern></defs>`;
    items.forEach((d, i) => {
      const y = 6 + i * fila, w = Math.abs(d.valor) * esc_, x = d.valor >= 0 ? cero : cero - w;
      s += `<text x="${izq - 8}" y="${y + 14}" text-anchor="end" class="pt-txt">${esc(d.variable || d.grupo || d.activo)}</text>`;
      s += `<rect x="${x}" y="${y + 2}" width="${Math.max(w, 1)}" height="${fila - 7}" class="${d.valor >= 0 ? "pt-pos" : "pt-neg"}" ${d.valor < 0 ? `fill="url(#${id})"` : ""}/>`;
      s += `<text x="${d.valor >= 0 ? x + w + 5 : x - 5}" y="${y + 14}" text-anchor="${d.valor >= 0 ? "start" : "end"}" class="pt-val">${sig(d.valor, decimales)}</text>`;
    });
    s += `<line x1="${cero}" x2="${cero}" y1="2" y2="${H - 20}" class="pt-eje"/><text x="${cero}" y="${H - 5}" text-anchor="middle" class="pt-val">0 ${esc(unidad)}</text></svg>`;
    return `<figure><figcaption>${esc(titulo || "")}</figcaption>${s}</figure>` +
      `<details><summary>Ver como tabla</summary>${tabla(titulo || "Valores", ["Variable", "Valor " + unidad], items.map((d) => [esc(d.variable || d.grupo || d.activo), sig(d.valor, decimales + 1)]))}</details>`;
  }

  function cascada(loc, unidad) {
    const c = [...loc.contribuciones].sort((a, b) => Math.abs(b.valor) - Math.abs(a.valor)).slice(0, 7);
    const resto = loc.salida - loc.base - c.reduce((s, d) => s + d.valor, 0);
    const items = Math.abs(resto) > 1e-6 ? [...c, { variable: "resto de variables", valor: resto }] : c;
    let acum = loc.base;
    const pasos = items.map((d) => { const ini = acum; acum += d.valor; return { ...d, ini, fin: acum }; });
    const vals = [loc.base, ...pasos.map((p) => p.fin)];
    const lo = Math.min(...vals), hi = Math.max(...vals), margen = (hi - lo || 1) * 0.18;
    const W = 760, fila = 24, izq = 170, der = 40, H = pasos.length * fila + 40;
    const X = (v) => izq + ((v - lo + margen) / (hi - lo + 2 * margen)) * (W - izq - der);
    const id = "c" + Math.random().toString(36).slice(2, 8);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Cascada desde el valor base hasta la salida"><defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="pt-raya"/></pattern></defs>`;
    pasos.forEach((p, i) => {
      const y = 6 + i * fila, x1 = X(Math.min(p.ini, p.fin)), x2 = X(Math.max(p.ini, p.fin));
      s += `<text x="${izq - 8}" y="${y + 14}" text-anchor="end" class="pt-txt">${esc(p.variable)}</text>`;
      s += `<rect x="${x1}" y="${y + 2}" width="${Math.max(x2 - x1, 1)}" height="${fila - 7}" class="${p.valor >= 0 ? "pt-pos" : "pt-neg"}" ${p.valor < 0 ? `fill="url(#${id})"` : ""}/>`;
      s += `<text x="${p.valor >= 0 ? x2 + 4 : x1 - 4}" y="${y + 14}" text-anchor="${p.valor >= 0 ? "start" : "end"}" class="pt-val">${sig(p.valor)}</text>`;
    });
    s += `<line x1="${X(loc.base)}" x2="${X(loc.base)}" y1="2" y2="${H - 28}" class="pt-base"/><line x1="${X(loc.salida)}" x2="${X(loc.salida)}" y1="2" y2="${H - 28}" class="pt-eje"/>`;
    s += `<text x="${izq}" y="${H - 8}" class="pt-val">base ${num(loc.base)} → salida ${num(loc.salida)} ${esc(unidad)}</text></svg>`;
    const suma = loc.base + loc.contribuciones.reduce((a, d) => a + d.valor, 0);
    return `<figure><figcaption>¿Por qué? ${esc(loc.activo)} · ${esc(loc.fecha || "")}</figcaption>${s}</figure>` +
      `<details><summary>Ver como tabla y comprobar la aditividad</summary>${tabla("Contribuciones", ["Variable", "Contribución"], loc.contribuciones.map((d) => [esc(d.variable), sig(d.valor, 4)]))}` +
      `<p>base + suma de contribuciones = ${num(suma, 4)} · salida del modelo = ${num(loc.salida, 4)} ${Math.abs(suma - loc.salida) < 2e-3 ? "✔ coincide" : "(las contribuciones listadas están recortadas)"}</p></details>`;
  }

  const insignia = (v) => `<span class="pt-ins ${/^con señal/i.test(v) ? "pt-si" : "pt-no"}">${/^con señal/i.test(v) ? "▲" : "■"} ${esc(v)}</span>`;

  const VISTAS = {
    transparencia: { titulo: "Fichas de modelos", tiene: (d) => d.fichas && d.fichas.length, html: (d) => `<p>Cada explicación se lee junto al desempeño del modelo. <strong>Explicar no es demostrar que acierta.</strong></p>` +
      tabla("Fichas de modelos", ["Modelo", "Familia", "Métrica", "Referencia ingenua", "Veredicto", "Versión"], d.fichas.map((f) => [esc(f.nombre), esc(f.familia),
        `${esc(f.metrica.nombre)} ${num(f.metrica.valor)}${f.metrica.ic95 ? ` (IC 95 %: ${num(f.metrica.ic95[0])} a ${num(f.metrica.ic95[1])})` : ""}`,
        `${esc(f.referencia.nombre)}: ${num(f.referencia.valor)}`, insignia(f.veredicto), `<code>${esc(f.version)}</code>`])) },
    clasificacion: { titulo: "Clasificación", tiene: (d) => porFamilia(d, "clasificacion").length, html: (d) => explicaciones(d, "clasificacion") },
    regresion: { titulo: "Regresión", tiene: (d) => porFamilia(d, "regresion").length, html: (d) => explicaciones(d, "regresion") },
    optimizacion: { titulo: "Optimización", tiene: (d) => d.optimizacion && d.optimizacion.length, html: (d) => d.optimizacion.map((o) =>
      `<h3>${esc(o.nombre)}</h3><p>Sharpe de la cartera ${num(o.sharpe, 2)} (no es un resultado fuera de muestra) · retorno ${num(o.retorno_pct, 2)} % · volatilidad ${num(o.volatilidad_pct, 2)} %. ${esc(o.definicion_shapley || "")}</p>` +
      tabla("Tres preguntas por activo", ["Activo", "Peso %", "Aporte al retorno (pp)", "Aporte al riesgo (pp)", "Shapley del Sharpe",
        o.activos[0].mu_pronostico_pp != null ? "Del retorno: pronóstico + CAPM (pp)" : "Rango plausible del peso %"],
        [...o.activos].sort((a, b) => b.peso_pct - a.peso_pct).map((a) => [esc(a.activo), num(a.peso_pct, 2), num(a.contrib_retorno_pp, 2), num(a.contrib_riesgo_pp, 2), num(a.shapley_sharpe, 3),
          a.mu_pronostico_pp != null ? `${num(a.mu_pronostico_pp, 2)} + ${num(a.mu_capm_pp, 2)}` : a.p5_peso_pct != null ? `${num(a.p5_peso_pct, 0)} – ${num(a.p95_peso_pct, 0)}` : "—"])) +
      barras(o.activos.map((a) => ({ variable: a.activo, valor: a.shapley_sharpe })).sort((a, b) => b.valor - a.valor), { titulo: "Valor de Shapley de cada activo sobre el Sharpe", decimales: 3 }) +
      (o.fuera_de_muestra ? tabla("Honestidad: fuera de muestra", ["Cartera", "Sharpe en la estimación", "Sharpe fuera de muestra"],
        o.fuera_de_muestra.map((r) => [esc(r.cartera), num(r["Sharpe en la estimación"], 2), num(r["Sharpe fuera"], 2)])) : "")).join("") },
    recomendaciones: { titulo: "Recomendaciones", tiene: (d) => d.recomendaciones, html: (d) => {
      const r = d.recomendaciones;
      return `<p class="pt-aviso" role="note">AUC de ranking walk-forward: ${num(r.auc_ranking, 2)} (azar: 0,50). ${esc(r.aviso)}</p>` +
        tabla("¿Por qué cada señal?", ["Activo", "Señal", "P conjunto", "Razones principales (modelo explicado, log-odds)"], r.activos.map((a) => [esc(a.activo + (a.nombre ? " · " + a.nombre : "")),
          `<span class="pt-senal">${esc(a.senal)}</span>`, num(a.p_conjunto), a.contribuciones.slice(0, 3).map((c) => `${esc(c.variable)} (${sig(c.valor)})`).join("; ")])) +
        (r.cruce_optimizador ? `<h3>Dos módulos, dos preguntas</h3><p>${esc(r.cruce_optimizador)}</p>` : ""); } },
    monitoreo: { titulo: "Monitoreo", tiene: (d) => d.monitoreo, html: (d) => {
      const m = d.monitoreo, icono = { VERDE: "●", "ÁMBAR": "▲", ROJO: "■" }[m.estado] || "?";
      return `<p class="pt-estado">Estado: <strong>${icono} ${esc(m.estado)}</strong></p><p>${esc(m.regla)}</p><p>${esc(m.lectura || "")}</p>` +
        tabla("Deriva de las variables (últimas 63 sesiones frente a la referencia)", ["Variable", "PSI", "Umbral calibrado", "¿Alarma?"],
          m.variables.map((v) => [esc(v.variable), num(v.psi_63, 2), num(v.umbral, 2), v.alarma ? "■ SÍ" : "no"])) +
        (m.portafolio ? tabla("Semáforo del portafolio (deriva de retornos)", ["Activo","PSI 63","p90","p95","Estado"],m.portafolio.map(x=>[esc(x.activo),num(x.psi_63),num(x.p90),num(x.p95),esc(x.estado)])) : "") +
        (m.trimestres ? barras(m.trimestres.map((t) => ({ variable: t.trimestre, valor: t.habilidad_brier })), { titulo: "Habilidad Brier por trimestre (> 0 mejor que la tasa base)" }) +
          tabla("Deriva y desempeño por trimestre", ["Trimestre", "Variables en alarma", "Habilidad Brier", "AUC"], m.trimestres.map((t) => [esc(t.trimestre), esc(t.variables_en_alarma), num(t.habilidad_brier), num(t.auc)])) : ""); } },
    auditoria: { titulo: "Auditoría", tiene: (d) => d.auditoria, html: (d) => {
      const a = d.auditoria;
      return (a.reproduccion ? `<p class="pt-estado">${a.reproduccion.ok ? "✔" : "✘"} Reproducción de ${esc(a.reproduccion.registros)} predicciones registradas: ${a.reproduccion.ok ? "coinciden" : "NO coinciden"}</p>` : "") +
        (a.huellas ? tabla("Huellas de datos", ["Archivo o conjunto", "SHA-256"], a.huellas.map((h) => [esc(h.nombre), `<code>${esc(h.sha256)}</code>`])) : "") +
        (a.politicas ? tabla("Política de reentrenamiento (walk-forward)", ["Política", "Reentrenamientos", "Brier", "Habilidad Brier", "AUC agrupado"],
          a.politicas.map((p) => [esc(p.politica), esc(p.reentrenamientos), num(p.brier), num(p.habilidad), num(p.auc)])) : "") +
        (a.campeon_retador ? tabla("Compuerta campeón-retador", ["Trimestre", "Inicio validación", "Fin validación", "Brier campeón", "Brier retador", "Decisión"], a.campeon_retador.map(x=>[esc(x.trimestre),esc(x.inicio_validacion),esc(x.fin_validacion),num(x.brier_campeon,4),num(x.brier_retador,4),x.reemplaza?"Reemplazar":"Conservar"])) : "") +
        (a.alteracion_detectada ? `<p>Alteración deliberada detectada: ${a.alteracion_detectada.map(esc).join(", ")}</p>` : "") +
        (a.versiones ? `<p>Versiones: ${Object.entries(a.versiones).map(([k, v]) => `${esc(k)} ${esc(v)}`).join(" · ")}</p>` : ""); } },
  };

  const porFamilia = (d, fam) => (d.explicaciones || []).filter((e) => e.familia === fam);

  function explicaciones(d, fam) {
    return porFamilia(d, fam).map((e) => {
      const f = (d.fichas || []).find((x) => x.id === e.id);
      let h = `<h3>${esc(e.nombre)}</h3>${f ? `<p>${esc(f.metrica.nombre)} ${num(f.metrica.valor)} · ${esc(f.referencia.nombre)} ${num(f.referencia.valor)} · ${insignia(f.veredicto)}</p>` : ""}`;
      if (e.global) h += barras(e.global, { titulo: "Importancia global: media de |SHAP|", unidad: e.unidades, decimales: 3 });
      if (e.permutacion) h += barras(e.permutacion, { titulo: "Importancia por permutación en la prueba (caída de la métrica)", decimales: 3 });
      if (e.grupos) h += barras(e.grupos, { titulo: "SHAP agrupado del caso local", unidad: e.unidades });
      if (e.locales && e.locales.length) {
        const idSel = "sel-" + e.id;
        h += `<label for="${idSel}">Caso a explicar: </label><select id="${idSel}" data-exp="${esc(e.id)}">${e.locales.map((l, i) => `<option value="${i}">${esc(l.activo)} · ${esc(l.fecha || "")}</option>`).join("")}</select>` +
          `<div class="pt-local" data-local="${esc(e.id)}">${local(e, 0)}</div>`;
      }
      if (e.lime) h += `<h4>LIME con puerta de estabilidad y fidelidad</h4><p>Fidelidad R² media ${num(e.lime.r2, 2)} · ${e.lime.se_muestra ? "razones estables: <strong>" + e.lime.razones.map((r) => esc(r)).join(", ") + "</strong>" : "<strong>no se muestra: el modelo sustituto no imita al modelo</strong>"}.</p>`;
      if (f && f.uso_previsto) h += `<h4>Ficha completa</h4><p><strong>Uso previsto:</strong> ${esc(f.uso_previsto)}</p><p><strong>Usos no permitidos:</strong> ${esc(f.usos_no_permitidos)}</p><p><strong>Límites:</strong> ${esc(f.limites)}</p><p>${esc(f.datos)}</p>`;
      if (e.nota) h += `<p class="pt-nota">${esc(e.nota)}</p>`;
      return `<section>${h}</section>`;
    }).join("");
  }

  function local(e, i) {
    const l = e.locales[i];
    return (l.probabilidad != null ? `<p>Probabilidad del modelo: <strong>${num(l.probabilidad)}</strong> (las contribuciones suman en ${esc(e.unidades)}, no en probabilidad).</p>` : "") + cascada(l, e.unidades);
  }

  function pintar(raiz, datos) {
    if (!datos || datos.contrato !== "investing-ai-transparencia/1.0") {
      raiz.innerHTML = '<p class="pt-aviso" role="alert">El archivo no cumple el contrato «investing-ai-transparencia/1.0».</p>';
      return false;
    }
    const claves = Object.keys(VISTAS).filter((k) => VISTAS[k].tiene(datos));
    raiz.innerHTML = `<p class="pt-meta">Origen: <strong>${esc(datos.origen)}</strong> · corte de datos: <strong>${esc(datos.corte)}</strong></p>` +
      `<p class="pt-aviso" role="note">${esc(datos.aviso || "Material educativo. No es asesoría de inversión.")}</p>` +
      `<div class="pt-tabs" role="tablist" aria-label="Secciones de transparencia">${claves.map((k, i) => `<button role="tab" id="tab-${k}" aria-controls="vista-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${VISTAS[k].titulo}</button>`).join("")}</div>` +
      claves.map((k, i) => `<div role="tabpanel" id="vista-${k}" aria-labelledby="tab-${k}" ${i ? "hidden" : ""}><h2>${VISTAS[k].titulo}</h2>${VISTAS[k].html(datos)}</div>`).join("");
    const botones = [...raiz.querySelectorAll('[role="tab"]')];
    const activar = (b) => { botones.forEach((x) => { const on = x === b; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; raiz.querySelector("#" + x.getAttribute("aria-controls")).hidden = !on; }); };
    botones.forEach((b, i) => {
      b.addEventListener("click", () => activar(b));
      b.addEventListener("keydown", (ev) => {
        const j = ev.key === "ArrowRight" ? i + 1 : ev.key === "ArrowLeft" ? i - 1 : ev.key === "Home" ? 0 : ev.key === "End" ? botones.length - 1 : null;
        if (j === null) return;
        ev.preventDefault(); const sig_ = botones[(j + botones.length) % botones.length]; sig_.focus(); activar(sig_);
      });
    });
    raiz.querySelectorAll("select[data-exp]").forEach((s) => s.addEventListener("change", () => {
      const e = datos.explicaciones.find((x) => x.id === s.dataset.exp);
      raiz.querySelector(`[data-local="${s.dataset.exp}"]`).innerHTML = local(e, Number(s.value));
    }));
    return true;
  }

  const ESTILOS = `.pt-meta{margin:.4rem 0}.pt-aviso{border:2px solid var(--pt-acento);padding:.5rem .8rem;font-weight:700}
.pt-tabs{display:flex;flex-wrap:wrap;gap:.25rem;border-bottom:2px solid var(--pt-borde);margin:1rem 0}
.pt-tabs button{font:inherit;padding:.5rem .8rem;border:1px solid var(--pt-borde);border-bottom:0;background:var(--pt-fondo);color:var(--pt-texto);cursor:pointer}
.pt-tabs button[aria-selected="true"]{font-weight:700;border-top:4px solid var(--pt-acento);background:var(--pt-panel)}
.pt-tabs button:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #1a73e8;outline-offset:2px}
.pt-tabla{overflow-x:auto}.pt-tabla table{border-collapse:collapse;width:100%;margin:.5rem 0 1rem;font-size:.93rem}
.pt-tabla caption{text-align:left;font-weight:700;padding:.2rem 0}.pt-tabla th,.pt-tabla td{border:1px solid var(--pt-borde);padding:.35rem .5rem;text-align:left;vertical-align:top}
.pt-tabla thead th{background:var(--pt-panel)}figure{margin:.8rem 0}figcaption{font-weight:700}svg{width:100%;max-width:820px;height:auto}
.pt-txt,.pt-val{font:12px Arial,sans-serif;fill:var(--pt-texto)}.pt-pos{fill:var(--pt-barra);stroke:var(--pt-texto);stroke-width:.8}.pt-neg{stroke:var(--pt-texto);stroke-width:.8}
.pt-raya{stroke:var(--pt-texto);stroke-width:2}.pt-eje{stroke:var(--pt-texto);stroke-width:1.2}.pt-base{stroke:var(--pt-texto);stroke-width:1;stroke-dasharray:4 3}
.pt-ins{display:inline-block;border:2px solid;padding:0 .4rem;font-weight:700}.pt-si{border-style:solid}.pt-no{border-style:dashed}
.pt-senal{font-weight:700}.pt-estado{font-size:1.15rem}.pt-nota{border-left:4px solid var(--pt-borde);padding-left:.6rem}`;

  window.PanelTransparencia = { pintar, ESTILOS };
})();
