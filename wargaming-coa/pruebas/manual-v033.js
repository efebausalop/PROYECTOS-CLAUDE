/* Capturas del manual v0.3.3 con una operación FICTICIA (ningún dato real):
   despliegue propio de la pareja, adjudicación por efectos y plano con la bandeja «sin situar».
   node pruebas/manual-v033.js (necesita Playwright). Escribe docs/img/pareja.jpg, efectos.jpg y plano.jpg. */
'use strict';
const path = require('path');
const { open, ROOT } = require('./lib');
const IMG = path.join(ROOT, 'docs/img');
(async () => {
  const { b, p, errors, act } = await open('index.html', { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 });
  const shot = (f, sel) => (sel ? p.locator(sel).first() : p).screenshot({ path: path.join(IMG, f), type: 'jpeg', quality: 72 });
  await p.addStyleTag({ content: '.toast{display:none!important}' }).catch(() => {});
  await act.go('inputs'); await act.click('[data-a="uitab"][data-t="op"]'); await act.click('[data-a="newOpWiz"]');
  await act.click('[data-a="wizK"][data-k="jointAmph"]'); await act.fill('[data-live="wizName"]', 'Op. EJEMPLO (ficticia)'); await act.click('[data-a="wizGo"]');
  await p.evaluate(() => {
    const o = WGUI.op(), t1 = o.turns[0].id, t2 = o.turns[1].id;
    o.orbat = [
      { id: 'FD', side: 'B', name: 'Fuerza de desembarco (FICT)', type: 'hq', ech: 'brigade', comp: 'amphibious', rel: '', cp: 100 },
      { id: 'B1', p: 'FD', side: 'B', name: 'Batallón de desembarco 1', type: 'amphibious', ech: 'battalion', comp: 'amphibious', rel: 'opcon', frT: 'Infantry Bn (Light)', frQ: 1, cp: 100 },
      { id: 'B2', p: 'FD', side: 'B', name: 'Batallón de desembarco 2', type: 'amphibious', ech: 'battalion', comp: 'amphibious', rel: 'opcon', frT: 'Infantry Bn (Light)', frQ: 1, cp: 100 },
      { id: 'R1', side: 'R', name: 'Compañía mecanizada roja', type: 'mech', ech: 'company', frT: 'Custom F.E.', frFE: 0.15, frQ: 1, cp: 100 },
      { id: 'R2', side: 'R', name: 'Compañía costera roja', type: 'coastal', ech: 'company', frT: 'Custom F.E.', frFE: 0.1, frQ: 1, cp: 100 }];
    const eng = (s, u) => ({ a: 'Asalto a la playa ' + s, eng: [{ id: 'e1', sector: s, label: 'Asalto a ' + s, task: 'amphAslt', me: true, units: [{ u, pct: 100 }], mods: {} }] });
    o.coas = [{ id: 'COA-1', name: 'LA 1 — playa 1', stmt: 'Esfuerzo principal en la playa 1.', plan: { [t2]: eng('P1', 'B1') } },
      { id: 'COA-2', name: 'LA 2 — playa 2', stmt: 'Esfuerzo principal en la playa 2.', plan: { [t2]: eng('P2', 'B2') } }];
    o.ecoas = [{ id: 'ECOA-1', name: 'LAE 1 — defensa en la playa 2', tag: 'MLCOA', lik: 60, text: '', bySector: {}, plan: { [t2]: { pre: '', r: 'Contraataque con la reserva mecanizada', place: [{ u: 'R1', sector: 'P2', pct: 100 }] } },
      pairs: [{ coa: 'COA-1', plan: { [t2]: { pre: '', r: 'Desplaza la reserva hacia la playa 1', place: [{ u: 'R1', sector: 'P1', pct: 100 }] } } }] },
    { id: 'ECOA-2', name: 'LAE 2 — defensa móvil', tag: 'MDCOA', lik: 40, text: '', bySector: {}, plan: { [t2]: { pre: '', r: '', place: [{ u: 'R1', sector: 'P1', pct: 60 }, { u: 'R2', sector: 'P2', pct: 100 }] } } }];
    o.cm = ['PL ROJA', 'OBJ 1'];
    o.reg.nai = [{ id: 'NAI-1', loc: 'Playa 1', ind: 'Movimiento de la reserva', ccir: '', col: 'UAS', time: 'H-2 → H+6' }, { id: 'NAI-5', loc: '', ind: 'Baterías costeras', ccir: '', col: '', time: '' }];
    o.reg.dp = [{ id: 'DP-1', side: 'AZUL', dec: 'Empeñar la reserva a flote', trg: 'La reserva roja se mueve', nai: 'NAI-1, NAI-5', ccir: '', dc: '', win: 'H → H+4', st: 'OPEN' }];
    o.turns[0].sim = false;
    o.prep.coa = 'COA-1'; o.prep.acoa = 'ECOA-1'; o.ui.planTurn = t2; o.ui.wgTurn = 0; o.ui.cell = 'white'; o.ui.plTurn = 1;
    const g = WGUI.game(true); g.turns[t1] = Object.assign(g.turns[t1] || {}, { fx: [{ txt: 'Control del mar', st: 'ok' }, { txt: 'Superioridad aérea local', st: 'ok' }, { txt: 'Amenaza costera neutralizada', st: 'part' }] });
    WGUI.save(true); WGUI.render();
  });
  /* 1. despliegue propio de la pareja */
  await p.addStyleTag({ content: '.toast{display:none!important}' });
  await act.go('plans'); await shot('pareja.jpg', '.card:has([data-ch="pairPlan"])');
  /* 2. adjudicación por efectos */
  await act.go('wargame'); await shot('efectos.jpg', '.adj.fx');
  /* 3. plano con la bandeja «sin situar» */
  await act.go('plano'); await shot('plano.jpg', '.pl-box');
  /* 4. matriz con aviso de fuerzas sin oposición */
  await act.go('stats'); await shot('matriz.jpg', '.card:has(.matrix)');
  console.log(JSON.stringify({ errores: errors })); await b.close();
})();
