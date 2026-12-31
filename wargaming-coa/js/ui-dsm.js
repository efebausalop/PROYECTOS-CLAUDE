/* ==========================================================================
   Productos del Paso 4: matriz de apoyo a la decisión (DSM) y matriz de
   sincronización exportable.
   - DSM: cada DP con su decisión, indicador, NAI, CCIR, DC, ventanas y los
     turnos que lo citan, con comprobaciones automáticas (NAI tardía, NAI que
     se cierra antes de la ventana, DP sin NAI o sin ventana, CCIR que no
     coincide). Las ventanas se leen con WGTime («H+3 → H+5», «D+1»…).
   - Matriz de sincronización: relleno de las casillas vacías con lo que se
     deduce del plan (fuegos, vigilancia, decisiones, obstáculos, maniobra,
     bajas del motor) y exportación a CSV.
   ========================================================================== */
(function (global) {
  'use strict';
  const U = global.WGUI, TM = global.WGTime;
  const { esc, short, t, card } = U;
  const LEAD = 2; /* horas que una NAI debería abrirse antes de la ventana de su DP */
  const win = s => { if (!TM || !s) return null; const r = TM.parse(String(s), { dayEnd: 'inclusive', hHour: 0 }); return r && r.ok ? r : null; };
  const span = w => (w ? TM.fmt(w.t0) + ' → ' + TM.fmt(w.t1) : '—');

  /* F-11: un DP puede vigilar varias NAI y un CCIR responderse en varias («NAI-1, NAI-2»).
     La ventana de vigilancia del DP es la envolvente de las ventanas de sus NAI. */
  function dsmRows(o, g) {
    const ids = s => (global.WGModel ? global.WGModel.idList(s) : String(s || '').split(/\s*[,;]\s*/).filter(Boolean));
    return o.reg.dp.map(d => {
      const dw = win(d.win), nid = ids(d.nai), nais = nid.map(id => o.reg.nai.find(n => n.id === id)).filter(Boolean), cc = o.reg.ccir.find(c => c.id === d.ccir), chk = [];
      const ws = nais.map(n => win(n.time)).filter(Boolean), nw = ws.length ? { t0: Math.min(...ws.map(w => w.t0)), t1: Math.max(...ws.map(w => w.t1)) } : null;
      const nl = nais.filter(n => win(n.time)).map(n => n.id).join(', ');
      if (!nid.length) chk.push(['warn', t('{dp} sin NAI que lo active', { dp: d.id })]);
      nid.filter(id => !o.reg.nai.some(n => n.id === id)).forEach(id => chk.push(['bad', t('La NAI {n} no existe en el registro', { n: id })]));
      nais.filter(n => !win(n.time)).forEach(n => chk.push(['warn', t('{n} sin ventana de tiempo reconocible', { n: n.id })]));
      if (!dw) chk.push(['warn', t('{dp} sin ventana de decisión reconocible', { dp: d.id })]);
      if (dw && nw) {
        if (nw.t1 <= dw.t0) chk.push(['warn', t('{n} se cierra antes de que se abra la ventana de {dp}', { n: nl, dp: d.id })]);
        else if (nw.t0 > dw.t0) chk.push(['warn', t('NAI tardía: {n} abre {h} h después de abrirse la ventana de {dp}', { n: nl, h: +(nw.t0 - dw.t0).toFixed(1), dp: d.id })]);
        else {
          if (dw.t0 - LEAD < nw.t0) chk.push(['info', t('{n} no se abre al menos {l} h antes de la ventana de {dp}', { n: nl, l: LEAD, dp: d.id })]);
          const cov = TM.overlap(nw.t0, nw.t1, dw.t0, dw.t1) / Math.max(1e-6, dw.t1 - dw.t0);
          if (cov < 0.5) chk.push(['info', t('{n} cubre sólo el {p} % de la ventana de {dp}', { n: nl, p: Math.round(cov * 100), dp: d.id })]);
        }
      }
      if (!d.ccir) chk.push(['info', t('{dp} sin CCIR vinculado', { dp: d.id })]);
      else if (cc && cc.nai && nid.length && !nid.some(id => ids(cc.nai).includes(id))) chk.push(['info', t('El CCIR {c} se responde en {a}, pero {dp} vigila {b}', { c: cc.id, a: cc.nai, dp: d.id, b: d.nai })]);
      const turns = o.turns.filter(x => (g && g.turns && (g.turns[x.id] || {}).dp === d.id) || (o.ces.find(c => c.id === x.ce) || {}).dp === d.id).map(x => x.label);
      return { d, dw, nai: nais[0] || null, nais, nw, cc, chk, turns };
    });
  }

  U.dsmRows = dsmRows;
  U.dsmCard = function (rec) {
    const o = U.op(), g = rec ? rec.g : U.game(false);
    if (!TM) return '';
    const R = dsmRows(o, g), nw = R.filter(r => r.chk.some(c => c[0] !== 'info')).length;
    const body = R.length ? `<p class="small muted">${t('Une cada punto de decisión con la NAI que lo dispara, el CCIR que responde y su ventana. Las comprobaciones se recalculan al cambiar los registros.')}</p>
      <div class="pills"><span class="tag ok">${t('Sin incidencias')}: ${R.filter(r => !r.chk.length).length}</span><span class="tag warn">${t('A revisar')}: ${nw}</span><span class="tag info">${t('Observaciones')}: ${R.filter(r => r.chk.length && !r.chk.some(c => c[0] !== 'info')).length}</span></div>
      <div class="tw"><table class="t ro"><thead><tr><th>DP</th><th>${t('Decisión')}</th><th>${t('Indicador')}</th><th>NAI · ${t('ventana')}</th><th>CCIR</th><th>DC</th><th>${t('Ventana del DP')}</th><th>${t('Turnos')}</th><th>${t('Comprobación')}</th></tr></thead><tbody>` +
      R.map(r => `<tr><td><b>${esc(r.d.id)}</b><br><span class="tag ${r.d.side === 'RED' ? 'bad' : 'info'}">${esc(r.d.side)}</span></td><td class="small">${esc(r.d.dec)}</td><td class="small">${esc(r.d.trg)}</td>
        <td class="small">${r.nais.length ? r.nais.map(n => `<b>${esc(n.id)}</b> ${esc(short(n.loc, 40))}`).join('<br>') + `<br><span class="num">${esc(span(r.nw))}</span>` : esc(r.d.nai || '—')}</td>
        <td class="small">${r.cc ? `<b>${esc(r.cc.id)}</b> ${esc(short(r.cc.q, 50))}` : esc(r.d.ccir || '—')}</td><td class="small">${esc(r.d.dc)}</td><td class="small num">${esc(span(r.dw))}</td><td class="small">${esc(r.turns.join(', ') || '—')}</td>
        <td class="small">${r.chk.length ? r.chk.map(c => `<div class="tip-i ${c[0] === 'bad' ? 'bad' : c[0] === 'warn' ? 'warn' : 'info'}">${esc(c[1])}</div>`).join('') : `<span class="tag ok">✓</span>`}</td></tr>`).join('') +
      `</tbody></table></div>` : `<p class="muted">${t('Sin puntos de decisión. Defínalos en «Registros» (DP, NAI y CCIR).')}</p>`;
    return card(t('Matriz de apoyo a la decisión (DSM)'), body, 'gold', R.length ? `<button class="btn sm" data-a="dsmCsv">⬇ CSV</button>` : '');
  };

  /* ---------- relleno de la matriz de sincronización con lo deducible del plan ---------- */
  function autoSync() {
    const o = U.op(), c = U.coa(), e = U.ecoa(); if (!c || !e) return 0;
    const g = U.game(true), path = U.pathFor(c, e, g), um = path.umap; g.sync = g.sync || {};
    let n = 0;
    const put = (fn, tid, txt) => { if (!txt.length) return; g.sync[fn] = g.sync[fn] || {}; if (String(g.sync[fn][tid] || '').trim()) return; g.sync[fn][tid] = '(auto) ' + txt.join(' · '); n++; };
    path.turns.forEach(T => {
      const tid = T.t.id, w = win(T.t.time), ov = x => w && x && TM.overlap(w.t0, w.t1, x.t0, x.t1) > 0;
      const fires = [], eng = [], man = [], pers = [];
      T.results.forEach(r => { const x = r.x.eng, md = x.mods || {};
        if (x.me) man.push(t('Esfuerzo principal: {l} ({k})', { l: x.label, k: t((U.cfg().tasks[x.task] || {}).label || x.task) }));
        if (+md.fires >= 2 || x.hpt) fires.push(x.label + (x.hpt && um[x.hpt] ? ' — HPT ' + U.uname(um[x.hpt]) : ''));
        if (+md.obst >= 1 || ['delibDef', 'gapX', 'amphAslt'].includes(x.task)) eng.push(t('Obstáculos y brechas en {l}', { l: x.label }));
        if (r.adj.lb >= 10) pers.push(t('Bajas previstas en {l}: {v} %', { l: x.label, v: Math.round(r.adj.lb) }));
      });
      o.reg.tai.forEach(ta => { const dp = o.reg.dp.find(d => d.id === ta.dp); if (dp && ov(win(dp.win))) fires.push(ta.id + ': ' + ta.loc + (ta.means ? ' (' + ta.means + ')' : '')); });
      put('fires', tid, fires); put('eng', tid, eng); put('man', tid, man); put('pers', tid, pers);
      put('intel', tid, o.reg.nai.filter(x => ov(win(x.time))).map(x => t('Vigilancia {n}: {i}', { n: x.id, i: x.ind || x.loc })));
      put('c2', tid, o.reg.dp.filter(d => d.side !== 'RED' && ov(win(d.win))).map(d => d.id + ': ' + d.dec));
    });
    return n;
  }
  const csvq = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  Object.assign(U.A, {
    syncAuto: () => { const n = autoSync(); U.save(true); U.render(); U.toast(n ? t('{n} casillas rellenadas (marcadas «auto»): revíselas', { n }) : t('No hay casillas vacías que se puedan deducir del plan')); },
    syncCsv: () => {
      const o = U.op(), c = U.coa(), e = U.ecoa(), g = U.game(true), turns = U.pathFor(c, e, g).turns.map(T => T.t);
      const lines = [[t('Función')].concat(turns.map(x => x.label + ' (' + x.time + ')'))];
      const RP = U.redPlan(e, c); lines.push([t('Enemigo (esperado)')].concat(turns.map(x => ((RP[x.id] || {}).pre || (RP[x.id] || {}).r || ''))));
      U.FUNCS.forEach(f => lines.push([t(f[1])].concat(turns.map(x => (((g.sync || {})[f[0]] || {})[x.id] || '')))));
      lines.push([t('Puntos de decisión')].concat(turns.map(x => (g.turns[x.id] || {}).dp || '')));
      U.dl(U.fileName(o.meta.title) + '_matriz_sincronizacion_' + c.id + '_' + e.id + '.csv', '\ufeff' + lines.map(l => l.map(csvq).join(';')).join('\n'), 'text/csv');
    },
    dsmCsv: () => {
      const o = U.op(), g = U.game(false), R = dsmRows(o, g);
      const lines = [['DP', t('Bando'), t('Decisión'), t('Indicador'), 'NAI', t('Ventana NAI'), 'CCIR', 'DC', t('Ventana del DP'), t('Turnos'), t('Comprobación')]]
        .concat(R.map(r => [r.d.id, r.d.side, r.d.dec, r.d.trg, r.d.nai, span(r.nw), r.d.ccir, r.d.dc, span(r.dw), r.turns.join(', '), r.chk.map(c => c[1]).join(' | ')]));
      U.dl(U.fileName(o.meta.title) + '_DSM.csv', '\ufeff' + lines.map(l => l.map(csvq).join(';')).join('\n'), 'text/csv');
    }
  });

  if (global.WGI18N) Object.assign(global.WGI18N.en, {
    '{dp} sin NAI que lo active': '{dp} has no NAI to trigger it',
    'La NAI {n} no existe en el registro': 'NAI {n} is not in the register',
    '{dp} sin ventana de decisión reconocible': '{dp} has no recognisable decision window',
    '{n} sin ventana de tiempo reconocible': '{n} has no recognisable time window',
    '{n} se cierra antes de que se abra la ventana de {dp}': '{n} closes before the {dp} window opens',
    'NAI tardía: {n} abre {h} h después de abrirse la ventana de {dp}': 'Late NAI: {n} opens {h} h after the {dp} window opens',
    '{n} no se abre al menos {l} h antes de la ventana de {dp}': '{n} does not open at least {l} h before the {dp} window',
    '{n} cubre sólo el {p} % de la ventana de {dp}': '{n} covers only {p} % of the {dp} window',
    '{dp} sin CCIR vinculado': '{dp} has no linked CCIR',
    'El CCIR {c} se responde en {a}, pero {dp} vigila {b}': 'CCIR {c} is answered in {a}, but {dp} watches {b}',
    'Une cada punto de decisión con la NAI que lo dispara, el CCIR que responde y su ventana. Las comprobaciones se recalculan al cambiar los registros.': 'Links each decision point to the NAI that triggers it, the CCIR it answers and its window. Checks are recalculated when the registers change.',
    'Sin incidencias': 'No issues', 'A revisar': 'To review', 'Observaciones': 'Notes', 'ventana': 'window', 'Ventana del DP': 'DP window', 'Turnos': 'Turns', 'Comprobación': 'Check',
    'Ventana NAI': 'NAI window', 'Bando': 'Side', 'Indicador': 'Indicator', 'Decisión': 'Decision',
    'Sin puntos de decisión. Defínalos en «Registros» (DP, NAI y CCIR).': 'No decision points. Define them in “Registers” (DP, NAI and CCIR).',
    'Matriz de apoyo a la decisión (DSM)': 'Decision support matrix (DSM)',
    'Esfuerzo principal: {l} ({k})': 'Main effort: {l} ({k})', 'Obstáculos y brechas en {l}': 'Obstacles and breaches at {l}',
    'Bajas previstas en {l}: {v} %': 'Expected losses at {l}: {v} %', 'Vigilancia {n}: {i}': 'Surveillance {n}: {i}',
    '{n} casillas rellenadas (marcadas «auto»): revíselas': '{n} cells filled (marked “auto”): review them',
    'No hay casillas vacías que se puedan deducir del plan': 'No empty cells can be deduced from the plan',
    'Rellenar casillas vacías con lo deducible del plan': 'Fill empty cells with what the plan implies'
  });
})(typeof window !== 'undefined' ? window : globalThis);
