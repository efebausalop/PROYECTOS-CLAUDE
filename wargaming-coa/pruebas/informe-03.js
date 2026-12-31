/* Prueba en el navegador de las correcciones del informe 03 (docs/coordinacion/informe-03-v0.3.4.md).
   Datos FICTICIOS, con los ejemplos del informe: ningún dato procede del ejercicio.
   S-8 organización operativa desde el documento · S-7 «segregada al…» · S-3 entidad enemiga superior sin F.E. ·
   S-6 nombre de la agrupación · S-5 fijar sin barra · S-2 lo que P(éxito) deja fuera · S-4 fase del turno ·
   S-1 retirar plantilla por elemento.
   node pruebas/informe-03.js (necesita Playwright). */
'use strict';
const { open } = require('./lib');
const DOC = {
  orbat: [
    { id: 'FD', side: 'Azul', name: 'Fuerza de desembarco (FICT)', ech: 'Brigada', type: 'Cuartel general' },
    { id: 'C1', p: 'FD', side: 'Azul', name: 'Cía. A (FICT)', ech: 'Cía', type: 'Infantería de Marina', fe: 0.3 },
    { id: 'C2', p: 'FD', side: 'Azul', name: 'Cía. B (FICT)', ech: 'Cía', type: 'Infantería de Marina', fe: 0.3 },
    { id: 'X', p: 'FD', side: 'Azul', name: 'Cía. X (FICT)', ech: 'Cía', type: 'Infantería de Marina', rel: 'Segregada al Grupo Z', fe: 0.3 },
    { id: 'R1', side: 'Rojo', name: 'Batallón R1 (FICT)', ech: 'Bon', type: 'Mecanizada' },
    { id: 'R1a', p: 'R1', side: 'Rojo', name: 'Cía. R1a', ech: 'Cía', type: 'Mecanizada', fe: 0.2 },
    { id: 'R1b', p: 'R1', side: 'Rojo', name: 'Cía. R1b', ech: 'Cía', type: 'Mecanizada', fe: 0.2 },
    { id: 'R1c', p: 'R1', side: 'Rojo', name: 'Cía. R1c', ech: 'Cía', type: 'Mecanizada', fe: 0.2 },
    { id: 'R2', side: 'Rojo', name: 'Cía. R2 (FICT)', ech: 'Cía', type: 'Mecanizada', fe: 0.05 }],
  coas: [{ id: 'COA-1', name: 'LA 1 (FICT)', stmt: 'Esfuerzo principal en la playa; se fija el batallón R1.',
    org: [{ name: 'Agrupación Norte', role: 'me', parts: [{ u: 'C1', pct: 100 }, { u: 'C2', pct: 45 }] }, { name: 'Agrupación Sur', role: 'se', parts: [{ u: 'C2', pct: 55 }] }] }],
  notes: ['Documento ficticio de prueba']
};
(async () => {
  const { b, p, errors, act } = await open();
  const out = {};
  await act.go('inputs'); await act.click('[data-a="uitab"][data-t="op"]'); await act.click('[data-a="newOpWiz"]');
  await act.click('[data-a="wizK"][data-k="jointAmph"]'); await act.fill('[data-live="wizName"]', 'Prueba informe 03'); await act.click('[data-a="wizGo"]');
  /* S-8 y S-7: carga del documento */
  await act.go('ai'); await act.click('[data-a="aiOpen"][data-k="doc"]');
  await act.fill('#mbox textarea', 'DOCUMENTO FICTICIO'); await act.click('[data-a="aiManual"]');
  await act.fill('[data-live="aiPaste"]', JSON.stringify(DOC)); await act.click('[data-a="aiParse"]');
  out.avisosCarga = await p.evaluate(() => (WGAI.cur.res.warn || []).filter(w => /Agrupación|segregad/i.test(w)));
  await act.click('[data-a="aiApply"]');
  out.org = await p.evaluate(() => WGUI.op().coas[0].org.map(g => g.name + ':' + g.role + ':' + g.parts.map(x => x.u + '@' + x.pct).join('+')));
  out.segregada = await p.evaluate(() => { const u = WGUI.op().orbat.find(x => x.id === 'X'); return [u.rel, u.relFrom, u.relTo]; });
  /* S-3: plan interpretado con la IA: fijar el batallón R1 (sin F.E.) con la Agrupación Sur; ataque con la Agrupación Norte */
  await p.evaluate(() => { const o = WGUI.op(); o.turns.forEach((x, i) => { x.sim = i > 0; }); o.ecoas.forEach(e => { e.plan = {}; });
    const tids = o.turns.map(x => x.id); const e = o.ecoas[0];
    tids.slice(1).forEach(tid => { e.plan[tid] = { pre: '', r: '', place: [{ u: 'R1a', sector: o.sectors[1].id, pct: 100 }, { u: 'R1b', sector: o.sectors[1].id, pct: 100 }, { u: 'R1c', sector: o.sectors[1].id, pct: 100 }, { u: 'R2', sector: o.sectors[0].id, pct: 100 }] }; });
    o.prep.coa = o.coas[0].id; o.prep.acoa = e.id; WGUI.save(true); WGUI.render(); });
  const plan = await p.evaluate(() => { const o = WGUI.op(), [, t2, t3] = o.turns.map(x => x.id), s0 = o.sectors[0].id, s1 = o.sectors[1].id;
    const fix = { sector: s1, label: 'Fijar R1', task: 'fix', me: true, units: [{ u: 'g:G2', pct: 100 }], cond: { what: 'no refuerza la playa', ent: 'R1', where: 'zona X', win: 'H → H+12' } };
    return { plan: { [t2]: { a: 'Ataque y fijación', eng: [{ sector: s0, label: 'Ataque', task: 'hastyAtk', me: true, units: [{ u: 'Agrupación Norte', pct: 100 }] }, Object.assign({}, fix, { me: false })] }, [t3]: { a: 'Fijación', eng: [fix] } } }; });
  await act.click('[data-a="aiOpen"][data-k="coaPlan"]'); await act.click('[data-a="aiManual"]');
  out.peticionPlan = await p.evaluate(() => { const v = document.querySelector('#aiPrompt').value; return { entidades: /Entidades ROJAS para "cond.ent"[^\n]*"R1"/.test(v), agrupaciones: /"g:G1"/.test(v) }; }); await act.fill('[data-live="aiPaste"]', JSON.stringify(plan)); await act.click('[data-a="aiParse"]');
  out.avisosPlan = await p.evaluate(() => WGAI.cur.res.warn || []);
  await act.click('[data-a="aiApply"]');
  out.planImportado = await p.evaluate(() => { const o = WGUI.op(), c = o.coas[0]; return Object.values(c.plan).flatMap(pl => pl.eng.map(e => e.task + ':' + e.units.map(u => u.u).join('+') + (e.cond ? ':ent=' + e.cond.ent : ''))); });
  await act.go('plans'); await act.click('[data-a="uitab"][data-k="planTurn"][data-t="' + (await p.evaluate(() => WGUI.op().turns[1].id)) + '"]');
  out.entidadOfreceR1 = await p.locator('[data-b$=".cond.ent"] option[value="R1"]').count();
  /* S-6 y S-5 en la confrontación */
  await p.evaluate(() => { const o = WGUI.op(); o.ui.wgTurn = 1; WGUI.save(true); WGUI.render(); });
  await act.go('wargame');
  const cards = await p.locator('.adj').allInnerTexts();
  out.agrupacionEnTarjeta = cards.some(x => /Agrupación Norte \(Cía\. A \(FICT\), Cía\. B \(FICT\) 45 %\)/.test(x));
  out.fijarSinBarra = await p.evaluate(() => [...document.querySelectorAll('.adj')].filter(a => /Cometido cumplido/i.test(a.innerText)).map(a => !a.querySelector('.pbar') && !/cumple el ratio mínimo/.test(a.innerText)));
  /* S-4: selector de fase en el turno */
  out.selectorFase = await p.locator('.phsel select').count();
  const ph = await p.evaluate(() => WGUI.op().phases[2].id); await p.selectOption('.phsel select', ph); await p.waitForTimeout(150);
  out.faseElegida = await p.evaluate(() => WGUI.op().turns[1].phase);
  /* S-2: el árbitro dice «no cumplido» en los dos fijar; el turno 3 sólo tiene fijar como esfuerzo principal */
  await p.evaluate(() => { const o = WGUI.op(), g = WGModel.game(o, null, true), c = o.coas[0]; Object.keys(c.plan).forEach(tid => { (c.plan[tid].eng || []).filter(e => e.task === 'fix').forEach(e => { g.turns[tid] = g.turns[tid] || {}; g.turns[tid].cv = Object.assign(g.turns[tid].cv || {}, { [e.id]: 'NO' }); }); }); WGUI.save(true); WGUI.render(); });
  await act.go('stats'); out.celda = (await p.locator('.mcell').first().innerText()).replace(/\s+/g, ' ');
  await act.go('brief'); out.exposicion = /sin contar 2 cometidos con condición: 2 no cumplidos/.test(await p.locator('#main').innerText());
  out.sugeridoArbitro = /según el árbitro/.test(await p.locator('#main').innerText());
  /* S-1: retirar plantilla por elemento (la plantilla de la operación sigue: sectores y fases en uso) */
  await act.go('ai'); await act.click('[data-a="tplDrop"]');
  out.retirada = await p.evaluate(() => { const L = [...document.querySelectorAll('#mbox [data-tplx]')]; return { total: L.length, enUso: L.filter(x => !x.checked).map(x => x.dataset.tplx) }; });
  await act.click('[data-a="myes"]');
  out.tras = await p.evaluate(() => { const o = WGUI.op(); return { turnosConFase: o.turns.filter(x => x.phase).length, sectores: o.sectors.length, plan: Object.keys(o.coas[0].plan).length }; });
  out.errores = errors;
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
