/* Sprint 1 · casos A (MAR AZUL) y B (TRYZUB) sobre la app v0.3. node pruebas/practica-1-ab.js */
'use strict';
const { open } = require('./lib');
(async () => {
  const { b, p, errors, act } = await open();
  const out = {};
  /* ---------------- A ---------------- */
  await act.sel('#opSel', 'op-marazul');
  await act.go('wargame');
  await act.shot('a1-turno.jpg');
  out.A_altoPantallas = await p.evaluate(() => +(document.documentElement.scrollHeight / innerHeight).toFixed(1));
  const play = async () => {
    const res = [];
    for (let i = 0; i < 3; i++) {
      await act.click(`[data-a="wgTurn"][data-i="${i}"]`);
      for (let k = 0; k < 3; k++) await act.click('[data-a="nextStep"]');
      const ap = p.locator('[data-a="applySug"]').first();
      if (await ap.count()) await act.click('[data-a="applySug"]');
      if (i === 0 && !out.A_primerTurno) out.A_primerTurno = act.count();
      res.push(await p.evaluate(() => { const o = WGUI.op(), g = WGUI.game(true), P = WGUI.pathFor(WGUI.coa(), WGUI.ecoa(), g), T = P.turns[o.ui.wgTurn];
        return { t: T.t.label, res: g.turns[T.t.id].res, avisos: T.warnings.length, enf: T.results.map(r => [r.x.eng.label, WGEngine.fmtR(r.calc.rEff), WGEngine.fmtR(r.calc.req), r.adj.outcome, Math.round(r.adj.lb), Math.round(r.adj.lr)].join(' | ')), cp: Math.round(T.bcpCalc * 100) }; }));
    }
    return res;
  };
  out.A_ECOA1 = await play();
  await act.sel('[data-b="prep.acoa"]', 'ECOA-2');
  out.A_ECOA2 = await play();
  await act.shot('a2-ecoa2-turno3.jpg');
  await act.go('results');
  await act.shot('a3-resumen.jpg');
  out.A_total = act.count();
  out.A_resumen = await p.evaluate(() => ({ alto: +(document.documentElement.scrollHeight / innerHeight).toFixed(1),
    sincVacias: [...document.querySelectorAll('table.sync textarea')].filter(x => !x.value).length, sincTotal: document.querySelectorAll('table.sync textarea').length,
    observaciones: [...document.querySelectorAll('.tip-i')].map(x => x.textContent), casillas: [...document.querySelectorAll('[data-b^="outputs."]')].map(x => x.dataset.b) }));
  const [d] = await Promise.all([p.waitForEvent('download'), act.click('[data-a="csv"]')]);
  out.A_csv = require('fs').readFileSync(await d.path(), 'utf8').slice(0, 900);
  await act.go('stats');
  out.A_matriz = await p.locator('table.matrix').innerText();
  /* ---------------- B ---------------- */
  act.reset();
  await act.sel('#opSel', 'op-tryzub');
  await act.go('wargame');
  await act.click('[data-a="wgTurn"][data-i="2"]');
  for (const c of ['red', 'blue', 'white']) { await act.click(`[data-k="cell"][data-t="${c}"]`); }
  for (let k = 0; k < 4; k++) await act.click('[data-a="nextStep"]');
  await act.shot('b1-belt1.jpg');
  if (await p.locator('[data-a="applySug"]').count()) await act.click('[data-a="applySug"]');
  out.B_acciones = act.count();
  out.B_motor = await p.evaluate(() => { const o = WGUI.op(), r = {};
    o.ecoas.forEach(e => { r[e.id] = WGEngine.runPath(o, o.coas[0], e, WGUI.cfg()).turns.map(T => ({ t: T.t.label, avisos: T.warnings.map(w => w.sector).join(), enf: T.results.map(x => [x.x.eng.label, x.calc.taskLabel, 'FE ' + x.calc.feB.toFixed(2) + '/' + x.calc.feR.toFixed(2), WGEngine.fmtR(x.calc.rEff), 'min ' + WGEngine.fmtR(x.calc.req), x.calc.outcome, 'bajas ' + Math.round(x.calc.lb) + '/' + Math.round(x.calc.lr)].join(' | ')) })); }); return r; });
  out.B_matriz = await p.evaluate(() => { const a = WGUI.analysis(); return Object.keys(a).map(k => [k, a[k].hasPlan, a[k].pSuccess, a[k].pFFIR, +a[k].meanBlueCP.toFixed(2)]); });
  out.errores = errors;
  console.log(JSON.stringify(out, null, 1)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
