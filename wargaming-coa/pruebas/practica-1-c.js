/* Prueba práctica 1 · caso C: operación nueva desde una orden corta, cargada con la IA en modo manual.
   Las respuestas de la IA (pruebas/caso-c/resp-*.json) las redactó Claude a partir de la petición que genera la app,
   igual que haría un usuario pegando la petición en claude.ai. */
'use strict';
const fs = require('fs'), path = require('path');
const { open, ROOT } = require('./lib');
const R = f => fs.readFileSync(path.join(ROOT, 'pruebas/caso-c', f), 'utf8');
(async () => {
  const { b, p, errors, act } = await open();
  const out = {}, t0 = Date.now();
  /* 1. Crear la operación desde la plantilla anfibia */
  await act.go('inputs'); await act.click('[data-a="uitab"][data-t="op"]'); await act.click('[data-a="newOpWiz"]');
  await act.click('[data-a="wizK"][data-k="amph"]'); await act.fill('[data-live="wizName"]', 'Operación CORAL'); await act.click('[data-a="wizGo"]');
  out.crear = act.count(); act.reset();
  /* 2. Importar la orden con la IA (modo manual) */
  await act.go('ai'); await act.click('[data-a="aiOpen"][data-k="doc"]');
  await act.fill('#mbox textarea', R('orden.md'));
  await act.click('[data-a="aiManual"]');
  const prompt = await p.locator('#aiPrompt').inputValue(); out.promptChars = prompt.length;
  fs.writeFileSync(path.join(ROOT, 'pruebas/caso-c/peticion-doc.txt'), prompt);
  await act.fill('[data-live="aiPaste"]', R('resp-doc.json')); await act.click('[data-a="aiParse"]');
  out.docPreview = await p.locator('#mbox').evaluate(e => ({ items: e.querySelectorAll('.aiit').length, warn: [...e.querySelectorAll('.warnbox li')].map(x => x.textContent) }));
  await act.click('[data-a="aiApply"]');
  out.importar = act.count(); act.reset();
  /* 3. Interpretar ECOA 1 y COA 1 por turnos (modo manual) */
  for (const [k, attr, f] of [['ecoaPlan', '[data-ecoa="ECOA-1"]', 'resp-ecoa1.json'], ['coaPlan', '[data-coa="COA-1"]', 'resp-coa1.json']]) {
    await act.click(`[data-a="aiOpen"][data-k="${k}"]${attr}`); await act.click('[data-a="aiManual"]');
    await act.fill('[data-live="aiPaste"]', R(f)); await act.click('[data-a="aiParse"]');
    out[k + 'Warn'] = await p.locator('#mbox').evaluate(e => [...e.querySelectorAll('.warnbox li')].map(x => x.textContent));
    await act.click('[data-a="aiApply"]');
  }
  out.planes = act.count(); act.reset();
  /* 4. Preparación (disposición) y confrontación de los tres turnos aceptando el resultado del motor */
  await act.go('prep'); out.prep = await p.evaluate(() => WGUI.prepReadiness());
  await act.go('wargame');
  const turns = await p.locator('[data-a="wgTurn"]').count(); out.turnos = [];
  for (let i = 0; i < turns; i++) {
    await act.click(`[data-a="wgTurn"][data-i="${i}"]`);
    const sug = p.locator('[data-a="applySug"]'); if (await sug.count()) await act.click('[data-a="applySug"]');
    out.turnos.push(await p.evaluate(i => { const o = WGUI.op(), t = WGEngine.activeTurns(o)[i], g = WGUI.game(); return [t.label, (g.turns[t.id] || {}).res]; }, i));
  }
  out.confrontar = act.count(); act.reset();
  await act.shot('c1-turno.jpg');
  await act.go('stats'); out.stats = await p.evaluate(() => { const A = WGUI.analysis(); return Object.fromEntries(Object.entries(A).map(([k, v]) => [k, { pExito: Math.round(v.pSuccess * 100), pDC: Math.round(v.pDC * 100), cpAzul: Math.round(v.meanBlueCP * 100), pFFIR: Math.round(v.pFFIR * 100), plan: v.hasPlan }])); });
  await act.shot('c2-estadistica.jpg');
  await act.go('results'); await act.shot('c3-resumen.jpg');
  out.datos = await p.evaluate(() => { const o = WGUI.op(); return { titulo: o.meta.title, orbat: o.orbat.length, conFE: o.orbat.filter(u => WGEngine.unitFE(u) > 0).length, turnos: o.turns.length, nai: o.reg.nai.length, dp: o.reg.dp.length, ccir: o.reg.ccir.length, supuestos: o.prep.assumptions.length, criterios: o.inputs.criteria.length, sync: Object.values(WGUI.game().sync || {}).reduce((a, r) => a + Object.values(r).filter(v => String(v).trim()).length, 0) }; });
  out.errores = errors; out.segundos = Math.round((Date.now() - t0) / 1000);
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
