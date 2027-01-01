/* Prueba práctica 2: operación conjunta anfibia FICTICIA (Op ÍNDIGO) cargada con la IA en modo manual.
   Comprueba que la terminología española y OTAN (bandos, escalones, tipos navales y aéreos, componentes,
   relaciones de mando, LAE más probable / más peligrosa, estados de las estimaciones, métodos, DP y CCIR)
   entra sin sustituciones silenciosas. Las respuestas de pruebas/caso-d las redactó Claude; no proceden
   de ningún documento real. node pruebas/practica-2-generico.js (necesita Playwright). */
'use strict';
const fs = require('fs'), path = require('path');
const { open, ROOT } = require('./lib');
const DIR = path.join(ROOT, 'pruebas/caso-d'), IMG = path.join(ROOT, 'docs/img/prueba-2');
/* La orden se importa en dos partes (orden y anexo de inteligencia) para probar el modo «combinar». */
const R = f => fs.readFileSync(path.join(DIR, f), 'utf8');
const shot = (p, f, full) => p.screenshot({ path: path.join(IMG, f), type: 'jpeg', quality: 72, fullPage: !!full });
(async () => {
  const { b, p, errors, act } = await open();
  const out = {};
  /* 1. plantilla nueva (anfibia conjunta) */
  await act.go('inputs'); await act.click('[data-a="uitab"][data-t="op"]'); await act.click('[data-a="newOpWiz"]');
  await act.click('[data-a="wizK"][data-k="jointAmph"]'); await act.fill('[data-live="wizName"]', 'Prueba conjunta'); await act.click('[data-a="wizGo"]');
  out.plantilla = await p.evaluate(() => { const o = WGUI.op(); return { opType: o.opType, turnos: o.turns.map(t => t.label + ' ' + t.time), sectores: o.sectors.map(s => s.id) }; });
  out.crear = act.count(); act.reset();
  /* 2. importar en modo manual */
  await act.go('ai'); await act.click('[data-a="aiOpen"][data-k="doc"]');
  await act.fill('#mbox textarea', 'DOCUMENTO FICTICIO DE PRUEBA');
  await act.click('[data-a="aiManual"]');
  const prompt = await p.locator('#aiPrompt').inputValue(); out.promptChars = prompt.length; fs.writeFileSync(path.join(DIR, 'peticion-doc.txt'), prompt);
  await act.fill('[data-live="aiPaste"]', R('resp-doc.json')); await act.click('[data-a="aiParse"]');
  out.preview = await p.locator('#mbox').evaluate(e => ({ items: [...e.querySelectorAll('.aiit summary')].map(x => x.textContent.trim()), warn: [...e.querySelectorAll('.warnbox li')].map(x => x.textContent) }));
  await shot(p, 'a-revision.jpg');
  await act.click('[data-a="aiApply"]');
  /* 2b. segunda parte (anexo de inteligencia: ORBAT rojo, ECOA y registros) en modo «combinar» */
  await act.click('[data-a="aiOpen"][data-k="doc"]');
  await act.fill('#mbox textarea', 'ANEXO FICTICIO DE PRUEBA'); await act.click('[data-ch="aiMerge"]');
  await act.click('[data-a="aiManual"]'); out.promptMerge = /PARTE de la operación ya cargada/.test(await p.locator('#aiPrompt').inputValue());
  await act.fill('[data-live="aiPaste"]', R('resp-anexo.json')); await act.click('[data-a="aiParse"]');
  out.previewAnexo = await p.locator('#mbox').evaluate(e => ({ items: [...e.querySelectorAll('.aiit summary')].map(x => x.textContent.trim()), warn: [...e.querySelectorAll('.warnbox li')].map(x => x.textContent) }));
  await act.click('[data-a="aiApply"]');
  out.importar = act.count(); act.reset();
  out.datos = await p.evaluate(() => { const o = WGUI.op(); return { orbat: o.orbat.map(u => [u.id, u.side, u.ech, u.type, u.comp, u.rel, u.p, u.frT, +WGEngine.unitFE(u).toFixed(2)].join(' ')), ecoas: o.ecoas.map(e => e.id + ' ' + e.tag + ' ' + e.lik), est: o.inputs.est.map(e => e.fn + ':' + e.status), turns: o.turns.map(t => t.id + ' ' + t.m), dp: o.reg.dp.map(d => d.id + ' ' + d.side), ccir: o.reg.ccir.map(c => c.id + ' ' + c.type), hpt: o.reg.hpt.map(h => h.id + ' ' + h.eff) }; });
  /* 3. interpretar ECOA 1 y COA 1 */
  for (const [k, attr, f] of [['ecoaPlan', '[data-ecoa="ECOA-1"]', 'resp-ecoa1.json'], ['coaPlan', '[data-coa="COA-1"]', 'resp-coa1.json']]) {
    await act.click(`[data-a="aiOpen"][data-k="${k}"]${attr}`); await act.click('[data-a="aiManual"]');
    await act.fill('[data-live="aiPaste"]', R(f)); await act.click('[data-a="aiParse"]');
    out[k + 'Warn'] = await p.locator('#mbox').evaluate(e => [...e.querySelectorAll('.warnbox li')].map(x => x.textContent));
    await act.click('[data-a="aiApply"]');
  }
  out.planes = act.count(); act.reset();
  /* 4. ORBAT: árbol y editor */
  await act.go('orbat'); await act.click('[data-a="orbx"][data-v="1"]');
  await act.click('[data-a="selu"][data-id="F1"]');
  out.editor = await p.locator('.orb').evaluate(e => ({ comp: !!e.querySelector('[data-b$=".comp"]'), rel: !!e.querySelector('[data-b$=".rel"]'), tags: [...e.querySelectorAll('.row-u .tag')].map(x => x.textContent) }));
  await shot(p, 'b-orbat.jpg');
  /* 5. confrontación de todos los turnos aceptando el motor */
  await act.go('prep'); out.prep = await p.evaluate(() => WGUI.prepReadiness());
  await act.go('wargame');
  const n = await p.locator('[data-a="wgTurn"]').count(); out.turnos = [];
  for (let i = 0; i < n; i++) {
    await act.click(`[data-a="wgTurn"][data-i="${i}"]`);
    for (let k = 0; k < 3; k++) if (await p.locator('[data-a="nextStep"]').count()) await act.click('[data-a="nextStep"]');
    if (await p.locator('[data-a="applySug"]').count()) await act.click('[data-a="applySug"]');
    out.turnos.push(await p.evaluate(i => { const o = WGUI.op(), g = WGUI.game(true), P = WGUI.pathFor(WGUI.coa(), WGUI.ecoa(), g), T = P.turns[i];
      return [T.t.label, (g.turns[T.t.id] || {}).res, T.results.map(r => [r.x.eng.label, WGEngine.fmtR(r.calc.rEff), WGEngine.fmtR(r.calc.req), r.adj.outcome].join(' | ')).join(' ; '), 'sin oposición: ' + T.warnings.length]; }, i));
  }
  
  /* 6. productos: DSM, matriz de sincronización, exposición */
  for (const s of ['reg', 'results', 'plano', 'brief', 'stats']) {
    if (await p.locator(`button.nav[data-t="${s}"]`).count()) { await act.go(s); if (s === 'plano' || s === 'brief') await shot(p, (s === 'plano' ? 'c-plano' : 'd-exposicion') + '.jpg', s === 'brief'); }
  }
  out.sinSituar = await p.evaluate(() => { WGUI.op(); const t = document.body.innerText.match(/Medidas de control sin situar:[^\n]*/); return t ? t[0] : ''; });
  out.stats = await p.evaluate(() => { const A = WGUI.analysis(); return Object.fromEntries(Object.entries(A).map(([k, v]) => [k, Math.round(v.pSuccess * 100)])); });
  out.navs = await p.evaluate(() => [...document.querySelectorAll('button.nav')].map(x => x.dataset.t));
  /* 7. inglés */
  await p.locator('[data-a="lang"][data-v="en"], button:has-text("EN")').first().click().catch(() => {});
  await act.go('orbat'); out.leyendaEN = (await p.locator('.legend6').innerText()).split('\n').slice(0, 6);
  out.errores = errors;
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
