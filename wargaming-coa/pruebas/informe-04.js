/* Prueba en el navegador de las correcciones del informe 04 (docs/coordinacion/informe-04-v0.3.5.md).
   Datos FICTICIOS, con los ejemplos del informe: ningún dato procede del ejercicio.
   T-1 color de la celda con el esfuerzo principal sin cumplir · T-2 «segregada de X al Y» ·
   T-4 «Retirar plantilla» conserva los sectores · T-3 concordancia de número.
   node pruebas/informe-04.js (necesita Playwright). */
'use strict';
const { open } = require('./lib');
const DOC = {
  orbat: [
    { id: 'FD', side: 'Azul', name: 'Fuerza de desembarco (FICT)', ech: 'Brigada', type: 'Cuartel general' },
    { id: 'C1', p: 'FD', side: 'Azul', name: 'Cía. A (FICT)', ech: 'Cía', type: 'Infantería de Marina', fe: 0.9 },
    { id: 'C2', p: 'FD', side: 'Azul', name: 'Cía. B (FICT)', ech: 'Cía', type: 'Infantería de Marina', fe: 0.9 },
    { id: 'X', p: 'FD', side: 'Azul', name: 'Cía. X', ech: 'Cía', type: 'Infantería de Marina', rel: 'segregada de Bn Y al Grupo Z', fe: 0.3 },
    { id: 'R1', side: 'Rojo', name: 'Cía. R1 (FICT)', ech: 'Cía', type: 'Mecanizada', fe: 0.05 },
    { id: 'R2', side: 'Rojo', name: 'Cía. R2 (FICT)', ech: 'Cía', type: 'Mecanizada', fe: 0.05 }],
  notes: ['Documento ficticio de prueba']
};
(async () => {
  const { b, p, errors, act } = await open();
  const out = {};
  await act.go('inputs'); await act.click('[data-a="uitab"][data-t="op"]'); await act.click('[data-a="newOpWiz"]');
  await act.click('[data-a="wizK"][data-k="jointAmph"]'); await act.fill('[data-live="wizName"]', 'Prueba informe 04'); await act.click('[data-a="wizGo"]');
  /* T-2: carga del documento con «segregada de Bn Y al Grupo Z» */
  await act.go('ai'); await act.click('[data-a="aiOpen"][data-k="doc"]');
  await act.fill('#mbox textarea', 'DOCUMENTO FICTICIO'); await act.click('[data-a="aiManual"]');
  await act.fill('[data-live="aiPaste"]', JSON.stringify(DOC)); await act.click('[data-a="aiParse"]');
  out.avisosSegregada = await p.evaluate(() => (WGAI.cur.res.warn || []).filter(w => /segregad/i.test(w)));
  await act.click('[data-a="aiApply"]');
  out.segregada = await p.evaluate(() => { const u = WGUI.op().orbat.find(x => x.id === 'X'); return [u.rel, u.relFrom, u.relTo]; });
  await act.go('orbat'); out.arbol = (await p.locator('.row-u', { hasText: 'Cía. X' }).first().innerText()).replace(/\s+/g, ' ');
  /* T-1: el esfuerzo principal ataca en el turno 2 y fija en el 3; un «bloquear» secundario en el 3 */
  await p.evaluate(() => { const o = WGUI.op(), [, t2, t3] = o.turns.map(x => x.id), s0 = o.sectors[0].id, s1 = o.sectors[1].id;
    o.turns.forEach((x, i) => { x.sim = i === 1 || i === 2; });
    o.coas = [o.coas[0]]; const c = o.coas[0];
    c.plan = { [t2]: { a: 'Ataque', eng: [{ id: 'a2', sector: s0, label: 'Ataque', task: 'hastyAtk', me: true, units: [{ u: 'C1', pct: 100 }], mods: {} }] },
      [t3]: { a: 'Fijación', eng: [
        { id: 'f3', sector: s1, label: 'Fijar R1', task: 'fix', me: true, units: [{ u: 'C2', pct: 100 }], mods: {}, cond: { what: 'no refuerza la playa', ent: 'R1', where: 'zona X', win: 'H+4 → H+8' } },
        { id: 'k3', sector: s0, label: 'Bloquear R2', task: 'block', me: false, units: [{ u: 'X', pct: 100 }], mods: {}, cond: { what: 'no cruza el puente', ent: 'R2', where: 'puente', win: 'H+4 → H+8' } }] } };
    const e = o.ecoas[0]; o.ecoas = [e]; e.lik = 100; const place = [{ u: 'R1', sector: s1, pct: 100 }, { u: 'R2', sector: s0, pct: 100 }]; e.pairs = []; e.plan = { [t2]: { pre: '', r: '', place }, [t3]: { pre: '', r: '', place } };
    o.prep.coa = c.id; o.prep.acoa = e.id; WGUI.save(true); WGUI.render(); });
  const cell = async () => { await act.go('stats'); const c = p.locator('.mcell').first(); return { clase: (await c.getAttribute('class')).replace('mcell', '').trim(), titulo: await c.getAttribute('title'), texto: (await c.innerText()).replace(/\s+/g, ' ') }; };
  const cv = v => p.evaluate(v => { const o = WGUI.op(), g = WGUI.game(true), t3 = o.turns[2].id; g.turns[t3] = Object.assign(g.turns[t3] || {}, { cv: v }); WGUI.save(true); WGUI.render(); }, v);
  out.pendientes = await cell();
  await act.go('brief'); out.exposicionPendientes = /sin contar 2 cometidos con condición: 2 pendientes/.test(await p.locator('#main').innerText());
  await cv({ f3: 'PARCIAL', k3: 'SI' }); out.enParte = await cell();
  await cv({ f3: 'NO', k3: 'SI' }); out.noCumplido = await cell();
  await cv({ f3: 'SI', k3: 'NO' }); out.secundarioNoCumplido = await cell();
  /* T-4: «Retirar plantilla»: los sectores vienen desmarcados aunque ningún plan combata en ellos */
  await act.go('ai'); await act.click('[data-a="tplDrop"]');
  out.retirada = await p.evaluate(() => { const L = [...document.querySelectorAll('#mbox [data-tplx]')], S = L.filter(x => /^sectors:/.test(x.dataset.tplx));
    return { sectores: S.length, sectoresMarcados: S.filter(x => x.checked).length, otrosMarcados: L.filter(x => x.checked).length, nota: /el terreno se conserva/.test(document.querySelector('#mbox').innerText) }; });
  await p.keyboard.press('Escape');
  out.errores = errors;
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
