/* Prueba en el navegador de las correcciones del informe 05 (docs/coordinacion/informe-05-v0.3.6.md).
   Datos FICTICIOS, con los ejemplos del informe: ningún dato procede del ejercicio.
   V-1 la explicación del color sólo si el cometido con condición lo ha cambiado · V-2 leyenda de la matriz.
   node pruebas/informe-05.js (necesita Playwright). */
'use strict';
const { open } = require('./lib');
(async () => {
  const { b, p, errors, act } = await open();
  const out = {};
  await act.go('inputs'); await act.click('[data-a="uitab"][data-t="op"]'); await act.click('[data-a="newOpWiz"]');
  await act.click('[data-a="wizK"][data-k="jointAmph"]'); await act.fill('[data-live="wizName"]', 'Prueba informe 05'); await act.click('[data-a="wizGo"]');
  /* el esfuerzo principal ataca en el turno 2 y fija en el 3; feB decide si P(éxito) es alta o baja */
  const setup = feB => p.evaluate(feB => { const o = WGUI.op(), [, t2, t3] = o.turns.map(x => x.id), s0 = o.sectors[0].id;
    o.orbat = [
      { id: 'C1', side: 'B', name: 'Cía. A (FICT)', type: 'infantry', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: feB, cp: 100 },
      { id: 'C2', side: 'B', name: 'Cía. B (FICT)', type: 'infantry', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: feB, cp: 100 },
      { id: 'R1', side: 'R', name: 'Cía. R1 (FICT)', type: 'mech', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.5, cp: 100 }];
    o.turns.forEach((x, i) => { x.sim = i === 1 || i === 2; });
    o.coas = [o.coas[0]]; const c = o.coas[0]; c.org = [];
    c.plan = { [t2]: { a: 'Ataque', eng: [{ id: 'a2', sector: s0, label: 'Ataque', task: 'hastyAtk', me: true, units: [{ u: 'C1', pct: 100 }], mods: {} }] },
      [t3]: { a: 'Fijación', eng: [{ id: 'f3', sector: s0, label: 'Fijar R1', task: 'fix', me: true, units: [{ u: 'C2', pct: 100 }], mods: {}, cond: { what: 'no refuerza la playa', ent: 'R1', where: 'zona X', win: 'H+4 → H+8' } }] } };
    const e = o.ecoas[0]; o.ecoas = [e]; e.lik = 100; e.pairs = []; const place = [{ u: 'R1', sector: s0, pct: 100 }]; e.plan = { [t2]: { pre: '', r: '', place }, [t3]: { pre: '', r: '', place } };
    o.games = {}; o.prep.coa = c.id; o.prep.acoa = e.id; WGUI.save(true); WGUI.render(); }, feB);
  const cv = v => p.evaluate(v => { const o = WGUI.op(), g = WGUI.game(true), t3 = o.turns[2].id; g.turns[t3] = Object.assign(g.turns[t3] || {}, { cv: v }); WGUI.save(true); WGUI.render(); }, v);
  const cell = async () => { await act.go('stats'); const c = p.locator('.mcell').first();
    return { clase: (await c.getAttribute('class')).replace('mcell', '').trim(), titulo: await c.getAttribute('title'), pct: (await c.locator('.big').innerText()).trim() }; };
  /* V-1, ejemplo del informe: P(éxito) ≈ 0 y el fix sin valorar → rojo por el porcentaje, sin «Color en ámbar» */
  await setup(0.01); out.bajaPendiente = await cell();
  /* V-2, ejemplo del informe: P(éxito) alta y el fix «no cumplido» → rojo, explicado, y la leyenda lo dice */
  await setup(3); await cv({ f3: 'NO' }); out.altaNoCumplido = await cell();
  await cv({}); out.altaPendiente = await cell();
  out.leyenda = (await p.locator('.legend').filter({ hasText: 'P ≥ 70 %' }).first().innerText()).replace(/\s+/g, ' ');
  await act.click('[data-a="lang"][data-lang="en"]'); await act.go('stats');
  out.leyendaEN = (await p.locator('.legend').filter({ hasText: 'P ≥ 70 %' }).first().innerText()).replace(/\s+/g, ' ');
  await act.click('[data-a="lang"][data-lang="es"]');
  out.errores = errors;
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
