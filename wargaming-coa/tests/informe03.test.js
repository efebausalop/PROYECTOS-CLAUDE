/* Pruebas del informe 03 (retest de la v0.3.4). Ejemplos ficticios: ningún dato procede del ejercicio. */
'use strict';
module.exports = async (ctx, assert) => {
  ctx.need('WGCat'); ctx.need('WGTemplates'); ctx.need('WGEngine'); ctx.need('WGModel');
  const C = ctx.Cat, TP = ctx.Tpl, E = ctx.E, W = ctx.W;
  const cfg0 = () => JSON.parse(JSON.stringify(E.DEFAULT_CONFIG));

  /* tres turnos de combate; el esfuerzo principal ataca en el primero y fija en el segundo y el tercero */
  function op3(ctx) {
    const op = W.blankOp('Prueba S-2');
    op.sectors = [{ id: 'S1', name: 'Sector 1' }, { id: 'S2', name: 'Sector 2' }];
    op.orbat = [
      { id: 'b1', side: 'B', name: 'Cía A ficticia', type: 'infantry', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.3, cp: 100 },
      { id: 'b2', side: 'B', name: 'Cía B ficticia', type: 'infantry', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.3, cp: 100 },
      { id: 'R1', side: 'R', name: 'Bn R1 ficticio', type: 'mech', ech: 'battalion', cp: 100 },
      { id: 'R1a', p: 'R1', side: 'R', name: 'Cía R1a', type: 'mech', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.2, cp: 100 },
      { id: 'R1b', p: 'R1', side: 'R', name: 'Cía R1b', type: 'mech', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.2, cp: 100 },
      { id: 'r2', side: 'R', name: 'Cía R2 ficticia', type: 'mech', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.05, cp: 100 }];
    op.turns = ['t1', 't2', 't3'].map((id, i) => ({ id, m: 'critical', label: 'KEY EVENT ' + (i + 1), title: 'Turno ' + (i + 1), time: 'H+' + (i * 4) + ' → H+' + (i * 4 + 4), ce: '', sim: true }));
    op.prep.methods = { critical: true, belt: false, box: false, avenue: false };
    const atk = id => ({ id, sector: 'S2', label: 'Ataque', task: 'hastyAtk', me: true, units: [{ u: 'b2', pct: 100 }] });
    const fix = id => ({ id, sector: 'S1', label: 'Fijar R1', task: 'fix', me: true, units: [{ u: 'b1', pct: 100 }], cond: { what: 'no refuerza la playa', ent: 'R1', where: 'zona X', win: 'H → H+12' } });
    op.coas[0].plan = { t1: { a: '', eng: [atk('a1')] }, t2: { a: '', eng: [fix('f2')] }, t3: { a: '', eng: [fix('f3')] } };
    const place = [{ u: 'R1a', sector: 'S1', pct: 100 }, { u: 'R1b', sector: 'S1', pct: 100 }, { u: 'r2', sector: 'S2', pct: 100 }];
    op.ecoas[0].plan = { t1: { place }, t2: { place }, t3: { place } };
    return W.ensure(op);
  }

  ctx.test('S-2: P(éxito) dice cuántos cometidos con condición deja fuera y cómo los valoró el árbitro', () => {
    const op = op3(ctx), c = op.coas[0], e = op.ecoas[0], cfg = cfg0();
    const a = E.monteCarlo(op, c, e, cfg, { n: 200 });
    assert.equal(a.cond.list.length, 2); assert.ok(!a.cond.meOut, 'el primer turno tiene esfuerzo principal calculado');
    let T = E.condTally(a, null); assert.deepStrictEqual([T.n, T.pend, T.NO], [2, 2, 0]);
    const g = { turns: { t2: { cv: { f2: 'NO' } }, t3: { cv: { f3: 'PARCIAL' } } } };
    T = E.condTally(a, g); assert.deepStrictEqual([T.n, T.NO, T.PARCIAL, T.pend], [2, 1, 1, 0]);
    /* esfuerzo principal fuera en todos los turnos: no se da porcentaje */
    c.plan.t1.eng[0] = Object.assign(c.plan.t1.eng[0], { task: 'block', cond: { what: 'no cruza el río', ent: 'r2', where: 'puente', win: 'H → H+4' } });
    const b = E.monteCarlo(op, c, e, cfg, { n: 200 }); assert.ok(b.cond.meOut); assert.ok(E.condTally(b, g).meOut);
  });

  ctx.test('S-1: «Retirar plantilla» por elemento; lo que usa un turno propio queda señalado y se conserva', () => {
    const op = W.blankOp('Prueba S-1'); TP.apply(op, 'jointAmph'); W.ensure(op);
    const ce2 = op.ces[1].id; op.turns.push({ id: 't2', m: 'critical', label: 'Turno propio', title: '', time: 'H → H+2', ce: ce2, sim: true });
    const U = TP.templateUse(op); assert.equal(U['ces:' + ce2], 'turnos');
    const L = TP.templateLeft(op), all = L.reduce((a, x) => a.concat(x[2].map(y => x[0] + ':' + y.id)), []);
    const sel = all.filter(k => !U[k] && !/^sectors:/.test(k)); /* el usuario conserva además los sectores */
    TP.dropAllTemplate(op, sel);
    assert.ok(op.ces.some(x => x.id === ce2), 'el evento crítico en uso sigue'); assert.equal(op.turns.find(x => x.id === 't2').ce, ce2);
    assert.ok(op.sectors.length > 0, 'los sectores no elegidos siguen'); assert.ok(!op.turns.some(x => x.tpl), 'los turnos de plantilla elegidos se retiran');
    /* sin selección: todo, como antes */
    TP.dropAllTemplate(op); assert.deepStrictEqual(TP.templateLeft(op), []); assert.equal(op.turns.find(x => x.id === 't2').ce, '');
  });

  ctx.test('S-5: un turno cuyo esfuerzo principal es un cometido con condición lo sugiere el árbitro, no el motor', () => {
    const op = op3(ctx), c = op.coas[0], e = op.ecoas[0], cfg = cfg0();
    const g = { turns: { t2: { cv: { f2: 'SI' } } } }, P = E.runPath(op, c, e, cfg, g);
    assert.ok(!P.turns[0].byCond); assert.ok(P.turns[1].byCond); assert.equal(P.turns[1].suggested, 'SUCCESS');
    assert.equal(P.turns[2].suggested, '', 'pendiente: sin sugerencia'); assert.ok(!P.turns[2].byCond);
  });

  ctx.test('S-7: «Segregada al Grupo Z» guarda el destino; sin origen ni destino legibles, avisa', () => {
    assert.equal(C.relTo('Segregada al Grupo Z'), 'Grupo Z'); assert.equal(C.relTo('segregada a la Cía. X'), 'Cía. X'); assert.equal(C.relTo('Segregada de 2.º BIM'), '');
    const N = TP.normOrbat([{ id: 'X', side: 'B', name: 'Cía. X', rel: 'Segregada al Grupo Z' }, { id: 'Y', side: 'B', name: 'Cía. Y', rel: 'Segregada de 2.º BIM ficticio' },
      { id: 'Z', side: 'B', name: 'Cía. Z', rel: 'Segregada por orden del mando' }], C);
    assert.deepStrictEqual(N.units.map(u => [u.rel, u.relFrom, u.relTo]), [['seg', '', 'Grupo Z'], ['seg', '2.º BIM ficticio', ''], ['seg', '', '']]);
    assert.equal(N.warn.length, 1); assert.ok(/Cía\. Z/.test(N.warn[0]));
  });

  ctx.test('S-4: la fase del turno: la elegida en el turno, la del evento crítico o, sólo con tiempos claros y sin empate, la del tiempo', () => {
    ctx.need('WGTime'); const op = W.blankOp('Prueba S-4');
    op.phases = [{ id: 'F1', n: 'Conformación', t: 'Recepción de la orden → D' }, { id: 'F2', n: 'Acción', t: 'D, hora H → objetivos alcanzados' }];
    op.ces = [{ id: 'CE1', title: 'Desembarco', step: '', dc: '', dp: '', ccir: '', r: {}, cr: '' }]; W.ensure(op);
    const tr = { id: 't1', time: 'H → H+2', ce: 'CE1', phase: '' };
    assert.equal(W.phaseInfo(op, tr), null, 'fases definidas por acontecimientos: no se deduce');
    tr.phase = 'F2'; assert.deepStrictEqual([W.phaseInfo(op, tr).ph.id, W.phaseInfo(op, tr).by], ['F2', 'turno']);
    tr.phase = ''; op.ces[0].step = 'F2'; assert.equal(W.phaseInfo(op, tr).by, 'evento');
    /* tiempos claros: se deduce; empate exacto: no */
    op.ces[0].step = ''; op.phases = [{ id: 'A', t: 'H-6 → H' }, { id: 'B', t: 'H → H+12' }]; W.ensure(op);
    assert.equal(W.phaseInfo(op, { time: 'H+1 → H+4' }).ph.id, 'B');
    op.phases = [{ id: 'A', t: 'H → H+12' }, { id: 'B', t: 'H → H+12' }]; W.ensure(op); assert.equal(W.phaseInfo(op, { time: 'H+1 → H+4' }), null);
  });

  ctx.test('§5: F.E. por analogía: unidad propia con un tipo de la tabla; no los personalizados ni las rojas; ningún valor cambia', () => {
    const B = { id: 'B1', side: 'B', name: 'Batallón ficticio', frT: 'Infantry Bn (Light)', frQ: 1, frFE: 0, cp: 100 };
    const X = { id: 'B2', side: 'B', name: 'Cía. ficticia', frT: 'Custom F.E.', frQ: 1, frFE: 0.2, cp: 100 };
    const R = { id: 'R1', side: 'R', name: 'Bon. rojo', frT: 'Tank Bn (TR 31xT64 / T72)', frQ: 1, frFE: 0, cp: 100 };
    const N = { id: 'B3', side: 'B', name: 'CG ficticio', frT: '', frQ: 1, frFE: 0, cp: 100 };
    assert.deepStrictEqual([B, X, R, N].map(u => E.feAnalog(u)), [true, false, false, false]);
    assert.deepStrictEqual([B, X].map(u => E.feAssumed(u)), [false, true]);
    assert.equal(E.unitFE(B), 0.48, 'el valor de la tabla no cambia');
  });
};
