/* ==========================================================================
   Exposición al comandante (producto del Paso 4)
   Una hoja que reúne, para la pareja COA × ECOA activa: misión e intención,
   COA (o COA refinada), resultado de cada turno, robustez frente a todas las
   COA enemigas (Monte Carlo), riesgos, ramas y secuelas, puntos de decisión
   con sus incidencias, FACDS y conclusión. Se imprime con el navegador y se
   puede copiar como texto para una presentación.
   ========================================================================== */
(function (global) {
  'use strict';
  const U = global.WGUI, E = global.WGEngine;
  const { esc, t, secH, card, pct } = U;
  const FAC = [['F', 'Factible'], ['A', 'Aceptable'], ['C', 'Completa'], ['D', 'Distinguible'], ['S', 'Adecuada']];
  const FV = { SI: '✓', COND: '✓ (con refinamientos)', NO: '✗' };

  /* F-5: organización operativa de la LA */
  function orgTable(o, c) {
    const org = c.org || []; if (!org.length) return ''; const um = E.unitMap(o), R = U.ORG_ROLES || [];
    return `<label class="fl">${t('Organización operativa')}</label><div class="tw"><table class="t ro"><thead><tr><th>${t('Agrupación')}</th><th>${t('Cometido')}</th><th>${t('Composición')}</th></tr></thead><tbody>` +
      org.map(g => `<tr><td><b>${esc(g.name)}</b></td><td>${esc(t((R.find(r => r[0] === g.role) || ['', ''])[1]))}</td><td class="small">${(g.parts || []).filter(p => p.u).map(p => esc(U.uname(um[p.u]) || p.u) + (+p.pct !== 100 && p.pct !== '' && p.pct != null ? ' (' + p.pct + ' %)' : '')).join(', ') || '—'}</td></tr>`).join('') + `</tbody></table></div>`;
  }
  /* F-7: mando apoyado y mandos que apoyan, por fase */
  function supTable(o) {
    const ph = o.phases.filter(p => p.supported || (p.supporting || []).length); if (!ph.length) return ''; const um = E.unitMap(o), nm = id => esc(um[id] ? U.uname(um[id]) : id);
    return `<label class="fl">${t('Relaciones de apoyo por fase')}</label><div class="tw"><table class="t ro"><thead><tr><th>${t('Fase')}</th><th>${t('Mando apoyado')}</th><th>${t('Mandos que apoyan')}</th></tr></thead><tbody>` +
      ph.map(p => `<tr><td>${esc(p.n || p.id)}</td><td><b>${p.supported ? nm(p.supported) : '—'}</b></td><td class="small">${(p.supporting || []).map(nm).join(', ') || '—'}</td></tr>`).join('') + `</tbody></table></div>`;
  }
  /* R-5: por qué sale el resultado de un turno adjudicado por efectos (condición: valoración) */
  const fxOf = r => (Array.isArray(r.gt.fx) ? r.gt.fx : []).filter(x => x && String(x.txt || '').trim());
  function fxList(r) { const L = fxOf(r); if (!L.length) return '';
    return `<ul class="small rl">${L.map(x => `<li>${esc(x.txt)}: <b>${esc(t(E.FX[x.st] || '—'))}</b></li>`).join('')}</ul>`; }
  /* F-6: cometidos con condición valorados por el árbitro */
  function condList(r) { const L = r.T.results.filter(x => x.adj.cond); if (!L.length) return '';
    return `<ul class="small rl">${L.map(x => `<li>${esc(t(x.calc.taskLabel))}${x.x.eng.cond && x.x.eng.cond.what ? ' (' + esc(x.x.eng.cond.what) + ')' : ''}: <b>${esc(x.adj.verdict ? t({ SI: 'Cumplido', PARCIAL: 'En parte', NO: 'No cumplido' }[x.adj.verdict]) : t('pendiente'))}</b></li>`).join('')}</ul>`; }
  /* S-5: quién sugiere el resultado del turno */
  const sugBy = r => (r.T && r.T.byFx ? t('por los efectos') : r.T && r.T.byCond ? t('según el árbitro') : t('motor'));
  function data() {
    const o = U.op(), rec = U.record ? U.record() : null; if (!rec) return null;
    const { c, e, g, rows } = rec, A = U.analysis();
    const rob = o.ecoas.map(x => ({ e: x, a: A[c.id + '|' + x.id], ci: A[c.id + '|' + x.id] ? U.condInfo(o, c.id + '|' + x.id, A[c.id + '|' + x.id]) : { n: 0 } })); /* S-2 */
    const obs = U.observations ? U.observations(rec).filter(x => x[0] !== 'ok') : [];
    const dsm = U.dsmRows ? U.dsmRows(o, g).filter(r => r.chk.some(k => k[0] !== 'info')) : [];
    const branches = rows.filter(r => String(r.gt.branch || '').trim()).map(r => [r.t.label, r.gt.branch]);
    /* F-15: F.E. supuestos de las unidades que combaten en la pareja */
    const umap = E.unitMap(o), supIds = new Set(), anaIds = new Set(); rows.forEach(r => r.T.results.forEach(x => x.x.blue.concat(x.x.red).forEach(b => { if (E.feAssumed(umap[b.u])) supIds.add(b.u); if (E.feAnalog(umap[b.u])) anaIds.add(b.u); })));
    const sup = [...supIds].map(id => umap[id]), ana = [...anaIds].map(id => umap[id]);
    const anaTxt = u => U.uname(u) + ' ' + E.unitFE(u).toFixed(2) + ' (= ' + u.frT + ')';
    return { o, rec, c, e, g, rows, rob, obs, dsm, branches, sup, ana, anaTxt };
  }

  U.R.brief = function () {
    const D = data();
    let h = secH(t('Exposición al comandante'), t('Resumen de la confrontación de la pareja activa para exponer al comandante: resultado por turno, robustez, riesgos, decisiones y conclusión. Imprímalo con el navegador o cópielo como texto.'),
      `<button class="btn sm" data-a="briefCopy">⧉ ${t('Copiar como texto')}</button>${window.self === window.top ? `<button class="btn sm" data-a="print">🖨 ${t('Imprimir')}</button>` : ''}`);
    if (!D) return h + `<p class="warnbox">${t('Defina al menos una COA propia y una COA enemiga.')}</p>`;
    const { o, c, e, g, rows, rob, obs, dsm, branches, sup, ana, anaTxt } = D, s = o.inputs.s13;
    h += `<div class="card"><div class="cb">${U.pairBar(o)}</div></div>`;
    h += card(`${esc(o.meta.title)} — ${esc(c.name)} <span class="muted">${t('frente a')}</span> <span class="red-t">${esc(e.name)}</span>`,
      `<div class="g2 tight"><div><label class="fl">${t('Misión')}</label><p class="small">${esc(s.mission || '—')}</p></div><div><label class="fl">${t('Intención del comandante')}</label><p class="small">${esc(s.intent || '—')}</p></div></div>
       <label class="fl">${g.outputs && g.outputs.refinedText ? t('COA refinada') : t('Enunciado de la COA')}</label><p class="small">${esc((g.outputs && g.outputs.refinedText) || c.stmt || '—')}</p>
       ${orgTable(o, c)}${supTable(o)}`, 'gold');
    h += card(t('Resultado por turno'), `<div class="tw"><table class="t ro"><thead><tr><th>${t('Turno')}</th><th>${t('Tiempo')}</th><th>${t('Resultado')}</th><th>${t('Sugerido')}</th><th class="num">CP ${t('azul')}</th><th class="num">CP ${t('rojo')}</th><th>DP</th><th>${t('Ramas y secuelas')}</th></tr></thead><tbody>` +
      rows.map(r => `<tr><td><b>${esc(r.t.label)}</b><div class="small muted">${esc(r.t.title)}</div></td><td class="small">${esc(r.t.time)}</td><td>${r.res ? U.resTag(r.res) : `<span class="muted small">${t('sin adjudicar')}</span>`}${fxList(r)}${condList(r)}</td><td>${U.resTag(r.sug)}${r.sug ? `<div class="small muted">${esc(sugBy(r))}</div>` : ''}</td>
        <td class="num">${r.bcp == null ? '—' : r.bcp + ' %'}</td><td class="num">${r.rcp == null ? '—' : r.rcp + ' %'}</td><td class="small">${esc(r.gt.dp || '')}</td><td class="small">${esc(r.gt.branch || '')}</td></tr>`).join('') + `</tbody></table></div>`, 'blue');
    h += card(t('Robustez frente a las COA enemigas (Monte Carlo)'), `<div class="tw"><table class="t ro"><thead><tr><th>${t('COA enemiga')}</th><th class="num">${t('Probabilidad')}</th><th class="num">P(${t('éxito')})</th><th class="num">P(${t('todas las DC')})</th><th class="num">${t('CP final azul')}</th><th class="num">P(FFIR)</th></tr></thead><tbody>` +
      rob.map(x => `<tr><td>${esc(x.e.name)} ${x.e.tag ? `<span class="tag bad">${esc(x.e.tag)}</span>` : ''}</td><td class="num">${+x.e.lik || 0} %</td>${!x.a || !x.a.hasPlan ? `<td colspan="4" class="muted small">${t('Sin plan de enfrentamientos')}</td>` : !x.a.hasRed ? `<td colspan="4" class="muted small">${t('La COA enemiga no tiene despliegue por turnos: sin contacto, no se puede valorar')}</td>` :
        `<td class="num"><b>${x.ci.meOut ? '—' : pct(x.a.pSuccess)}</b>${x.ci.n ? `<div class="small warn-t">${esc(x.ci.txt)}</div>` : ''}</td><td class="num">${x.ci.meOut ? '—' : pct(x.a.pDC)}</td><td class="num">${pct(x.a.meanBlueCP)}</td><td class="num">${pct(x.a.pFFIR)}</td>`}</tr>`).join('') + `</tbody></table></div>` +
      (rob.some(x => x.ci.meOut) ? `<p class="small muted">${t('No se da P(éxito): el esfuerzo principal es un cometido con condición en todos los turnos y lo valora el árbitro.')}</p>` : ''));
    h += `<div class="g2"><div>` + card(t('Riesgos y puntos débiles'), (obs.length ? `<ul class="small rl">${obs.map(x => `<li>${esc(x[1])}</li>`).join('')}</ul>` : `<p class="muted small">${t('No se detectan riesgos críticos en la confrontación registrada.')}</p>`) +
      (ana.length ? `<label class="fl">${t('F.E. por analogía (sin validar)')}</label><p class="small">${esc(ana.map(anaTxt).join(' · '))}.</p>` : '') +
      (sup.length ? `<label class="fl">${t('F.E. supuestos (sin validar)')}</label><p class="small">${esc(sup.map(u => U.uname(u) + ' ' + E.unitFE(u).toFixed(2)).join(' · '))}. ${t('Los porcentajes dependen de estos valores.')}</p>` : '') +
      (dsm.length ? `<label class="fl">${t('Apoyo a la decisión: incidencias')}</label><ul class="small rl">${dsm.map(r => `<li><b>${esc(r.d.id)}</b>: ${r.chk.filter(k => k[0] !== 'info').map(k => esc(k[1])).join(' · ')}</li>`).join('')}</ul>` : ''), 'red') +
      `</div><div>` + card(t('Ramas y secuelas'), branches.length ? `<ul class="small rl">${branches.map(b => `<li><b>${esc(b[0])}</b>: ${esc(b[1])}</li>`).join('')}</ul>` : `<p class="muted small">${t('Sin ramas registradas en los turnos.')}</p>`) + `</div></div>`;
    const f = g.facds || {};
    h += card(t('Viabilidad (FACDS) y conclusión'), `<div class="pills">${FAC.map(k => `<span class="tag ${(f[k[0]] || {}).v === 'NO' ? 'bad' : (f[k[0]] || {}).v ? 'ok' : ''}">${t(k[1])}: ${esc(FV[(f[k[0]] || {}).v] || '—')}</span>`).join('')}</div>
      <div class="g2 tight"><div><label class="fl">${t('Fortalezas')}</label><p class="small">${esc(g.strengths || '—')}</p></div><div><label class="fl">${t('Debilidades')}</label><p class="small">${esc(g.weaknesses || '—')}</p></div></div>
      <label class="fl">${t('Conclusión para el comandante')}</label><p>${esc(g.conclusions || '—')}</p>
      <p class="small muted">${t('Se completan en «Resumen y evaluación».')}</p>`, 'gold');
    return h;
  };

  function asText() {
    const D = data(); if (!D) return '';
    const { o, c, e, g, rows, rob, obs, dsm, branches, sup, ana, anaTxt } = D, L = [], f = g.facds || {};
    L.push(o.meta.title + ' — ' + c.name + ' ' + t('frente a') + ' ' + e.name, '');
    L.push(t('Misión') + ': ' + (o.inputs.s13.mission || '—'), t('Intención del comandante') + ': ' + (o.inputs.s13.intent || '—'), '');
    L.push(t('Resultado por turno') + ':');
    rows.forEach(r => { L.push('- ' + r.t.label + ' (' + r.t.time + '): ' + (r.res ? U.resL(r.res) : t('sin adjudicar')) + ' · ' + t('Sugerido') + ' (' + sugBy(r) + ') ' + U.resL(r.sug) + (r.bcp != null ? ' · CP ' + t('azul') + ' ' + r.bcp + ' %' : '') + (r.gt.branch ? ' · ' + t('rama') + ': ' + r.gt.branch : ''));
      fxOf(r).forEach(x => L.push('    · ' + x.txt + ': ' + t(E.FX[x.st] || '—'))); });
    L.push('', t('Robustez frente a las COA enemigas (Monte Carlo)') + ':');
    rob.forEach(x => L.push('- ' + x.e.name + ' (' + (+x.e.lik || 0) + ' %): ' + (!x.a || !x.a.hasPlan || !x.a.hasRed ? t('no valorable') : 'P(' + t('éxito') + ') ' + (x.ci.meOut ? '— (' + t('esfuerzo principal valorado por el árbitro') + ')' : pct(x.a.pSuccess)) + (x.ci.n ? ' [' + x.ci.txt + ']' : '') + ' · CP ' + pct(x.a.meanBlueCP) + ' · P(FFIR) ' + pct(x.a.pFFIR))));
    if (obs.length) { L.push('', t('Riesgos y puntos débiles') + ':'); obs.forEach(x => L.push('- ' + x[1])); }
    if (ana.length) L.push('', t('F.E. por analogía (sin validar)') + ': ' + ana.map(anaTxt).join(' · ') + '.');
    if (sup.length) L.push('', t('F.E. supuestos (sin validar)') + ': ' + sup.map(u => U.uname(u) + ' ' + E.unitFE(u).toFixed(2)).join(' · ') + '. ' + t('Los porcentajes dependen de estos valores.'));
    if (dsm.length) { L.push('', t('Apoyo a la decisión: incidencias') + ':'); dsm.forEach(r => L.push('- ' + r.d.id + ': ' + r.chk.filter(k => k[0] !== 'info').map(k => k[1]).join(' · '))); }
    if (branches.length) { L.push('', t('Ramas y secuelas') + ':'); branches.forEach(b => L.push('- ' + b[0] + ': ' + b[1])); }
    L.push('', 'FACDS: ' + FAC.map(k => t(k[1]) + ' ' + (FV[(f[k[0]] || {}).v] || '—')).join(' · '));
    if (g.conclusions) L.push('', t('Conclusión para el comandante') + ': ' + g.conclusions);
    return L.join('\n');
  }
  Object.assign(U.A, {
    briefCopy: () => { const txt = asText(); if (!txt) return;
      const done = () => U.toast(t('Exposición copiada como texto'));
      const fallback = () => { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } ta.remove(); U.toast(ok ? t('Exposición copiada como texto') : t('Seleccione el texto y cópielo con Ctrl+C')); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback(); }
  });

  if (global.WGI18N) Object.assign(global.WGI18N.en, {
    'Exposición al comandante': 'Commander’s brief',
    'Resumen de la confrontación de la pareja activa para exponer al comandante: resultado por turno, robustez, riesgos, decisiones y conclusión. Imprímalo con el navegador o cópielo como texto.': 'Summary of the active pair’s wargame to brief the commander: result per turn, robustness, risks, decisions and conclusion. Print it from the browser or copy it as text.',
    'Copiar como texto': 'Copy as text', 'Enunciado de la COA': 'COA statement', 'Resultado por turno': 'Result per turn',
    'Robustez frente a las COA enemigas (Monte Carlo)': 'Robustness against the enemy COAs (Monte Carlo)', 'COA enemiga': 'Enemy COA', 'Probabilidad': 'Likelihood',
    'CP final azul': 'Final blue CP', 'Riesgos y puntos débiles': 'Risks and weak points', 'Apoyo a la decisión: incidencias': 'Decision support: issues',
    'No se detectan riesgos críticos en la confrontación registrada.': 'No critical risks detected in the recorded wargame.', 'Sin ramas registradas en los turnos.': 'No branches recorded in the turns.',
    'Viabilidad (FACDS) y conclusión': 'Feasibility (FACDS) and conclusion', 'Se completan en «Resumen y evaluación».': 'Completed in “Summary and evaluation”.',
    'Exposición copiada como texto': 'Brief copied as text', 'no valorable': 'cannot be assessed', 'sin adjudicar': 'not adjudicated'
  });
})(typeof window !== 'undefined' ? window : globalThis);
