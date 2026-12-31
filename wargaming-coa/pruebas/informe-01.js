/* Prueba en el navegador de las correcciones del informe 01 (docs/coordinacion/informe-01-v0.3.2.md).
   Datos FICTICIOS, con los ejemplos del informe: ningún dato procede del ejercicio.
   Comprueba el flujo real (plantilla → importar en modo manual) y, después:
   F-1 a F-3 terminología literal · F-11 DSM con varias NAI · F-12 DP importados seleccionados ·
   F-4 despliegue rojo por pareja (sin contacto → despliegue propio → contacto en las dos parejas).
   node pruebas/informe-01.js (necesita Playwright). */
'use strict';
const { open } = require('./lib');
const RESP = {
  orbat: [
    { id: 'FA', side: 'Azul', name: 'Fuerza anfibia (FICT)', ech: 'Sin escalón', type: 'Cuartel general', comp: 'FA' },
    { id: 'TG1', p: 'FA', side: 'Azul', name: 'Grupo de tareas (FICT)', ech: 'CTG 000.00', type: 'Buque anfibio', comp: 'FAO', rel: 'OPCON' },
    { id: 'B1', p: 'FA', side: 'Azul', name: 'Batallón de desembarco (FICT)', ech: 'BTG', type: 'Infantería de Marina', comp: 'FD', rel: 'OPCON', frT: 'MARFOR Infantry Bn' },
    { id: 'S1', p: 'B1', side: 'Azul', name: '1.ª Sc. CC (FICT)', ech: 'Sc.', type: 'Sección contracarro' },
    { id: 'C1', p: 'B1', side: 'Azul', name: 'Bía. X (FICT)', ech: 'Bía.', type: 'obús modelo X', comp: 'JFAC', rel: 'En refuerzo' },
    { id: 'R1', side: 'Rojo', name: 'Compañía mecanizada roja (FICT)', ech: 'Cía', type: 'mecanizada', frT: 'Custom F.E.', fe: 0.3 }
  ],
  coas: [{ id: 'COA-1', name: 'LA 1 — playa norte (FICT)', stmt: 'Desembarco en P1.' }, { id: 'COA-2', name: 'LA 2 — playa sur (FICT)', stmt: 'Desembarco en P2.' }],
  ecoas: [{ id: 'ECOA-1', name: 'LAE 1 (FICT)', tag: 'más probable', lik: '60 %', text: 'Defiende la playa sur.' }],
  reg: {
    nai: ['NAI-1', 'NAI-2', 'NAI-3', 'NAI-4'].map(id => ({ id, loc: 'Zona ficticia', ind: 'Movimiento', time: 'H-4 → H+8' })),
    ccir: [{ id: 'PIR-1', type: 'NPI', q: '¿Se mueve la reserva?', nai: 'NAI-1, NAI-2, NAI-3, NAI-4' }],
    dp: [{ id: 'DP-1', side: 'AZUL', dec: 'Empeñar la reserva', trg: 'La reserva roja se mueve', nai: 'NAI-2', ccir: 'PIR-1', win: 'H+1 → H+3' }]
  },
  notes: ['Respuesta ficticia de prueba']
};
(async () => {
  const { b, p, errors, act } = await open();
  const out = {};
  await act.go('inputs'); await act.click('[data-a="uitab"][data-t="op"]'); await act.click('[data-a="newOpWiz"]');
  await act.click('[data-a="wizK"][data-k="jointAmph"]'); await act.fill('[data-live="wizName"]', 'Prueba informe 01'); await act.click('[data-a="wizGo"]');
  await act.go('ai'); await act.click('[data-a="aiOpen"][data-k="doc"]');
  out.transcripcion = await p.evaluate(() => /pizarra/.test((document.getElementById('aiTrPrompt') || {}).value || ''));
  await act.fill('#mbox textarea', 'DOCUMENTO FICTICIO DE PRUEBA'); await act.click('[data-a="aiManual"]');
  await act.fill('[data-live="aiPaste"]', JSON.stringify(RESP)); await act.click('[data-a="aiParse"]');
  out.avisos = await p.evaluate(() => [...document.querySelectorAll('#mbox .warnbox li')].map(x => x.textContent));
  await act.click('[data-a="aiApply"]');
  out.orbat = await p.evaluate(() => WGUI.op().orbat.map(u => [u.id, u.type, u.ech, u.comp, u.rel].join(':')));
  out.dpSel = await p.evaluate(() => WGUI.op().prep.dpSel);
  /* planes: LA 1 combate en P1 y LA 2 en P2; la LAE despliega en P2 (despliegue general) */
  await p.evaluate(() => {
    const o = WGUI.op(), tid = o.turns[1].id, eng = s => ({ [tid]: { a: 'Asalto', eng: [{ id: 'e1', sector: s, label: 'Asalto ' + s, task: 'hastyAtk', me: true, units: [{ u: 'B1', pct: 100 }], mods: {} }] } });
    o.coas[0].plan = eng('P1'); o.coas[1].plan = eng('P2');
    o.ecoas[0].plan = { [tid]: { pre: '', r: 'Contraataca', place: [{ u: 'R1', sector: 'P2', pct: 100 }] } };
    o.prep.coa = 'COA-1'; o.prep.acoa = 'ECOA-1'; o.ui.planTurn = tid; WGUI.save(true); WGUI.render();
  });
  const cells = () => p.evaluate(() => [...document.querySelectorAll('.matrix .mcell')].map(x => x.innerText.replace(/\s+/g, ' ').trim()));
  await act.go('stats'); out.matrizAntes = await cells();
  /* despliegue propio de la pareja LA 1 × LAE 1, a partir del general, y cambio de sector */
  await act.go('plans'); await act.click('[data-ch="pairPlan"]');
  out.pares = await p.evaluate(() => WGUI.op().ecoas[0].pairs.map(x => x.coa));
  const sel = p.locator('.urow.place select').nth(1); await sel.selectOption('P1'); await sel.dispatchEvent('change');
  out.sectores = await p.evaluate(() => { const o = WGUI.op(), tid = o.turns[1].id, E = WGEngine; return [E.redPlan(o.ecoas[0], 'COA-1')[tid].place[0].sector, E.redPlan(o.ecoas[0], 'COA-2')[tid].place[0].sector]; });
  await act.go('stats'); out.matrizDespues = await cells();
  await act.go('results'); out.dsm = await p.evaluate(() => ({ filas: WGUI.dsmRows(WGUI.op(), WGUI.game(false)).map(r => r.d.id + ':' + r.chk.map(c => c[1]).join('|')), avisoFalso: [...document.querySelectorAll('.tip-i')].some(x => /se responde en/.test(x.textContent)) }));
  out.dpActivados = await p.evaluate(() => [...document.querySelectorAll('.kpi')].map(k => k.innerText.replace(/\s+/g, ' ')).find(s => /DP/.test(s)));
  for (const s of ['wargame', 'brief', 'plano', 'reg']) if (await p.locator(`button.nav[data-t="${s}"]`).count()) await act.go(s);
  out.errores = errors; console.log(JSON.stringify(out, null, 1)); await b.close();
})();
