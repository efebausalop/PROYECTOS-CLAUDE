/* Pruebas del informe 02 (retest de la v0.3.3) y de las decisiones del usuario (decisiones-01.md).
   Ejemplos ficticios: ningún dato procede del ejercicio. */
'use strict';
module.exports = async (ctx, assert) => {
  ctx.need('WGCat'); ctx.need('WGTemplates');
  const C = ctx.Cat, TP = ctx.Tpl;

  ctx.test('R-1: al combinar por partes sólo se ofrece retirar, marcado, lo que no se pierde (criterios y CCIR)', () => {
    ['criteria', 'ccir'].forEach(k => assert.ok(TP.dropDefault(k), k));
    ['sectors', 'phases', 'turns', 'ces', 'as', 'coas', 'ecoas'].forEach(k => assert.ok(!TP.dropDefault(k), k));
    ctx.need('WGModel'); const op = ctx.W.blankOp('Prueba R-1'); TP.apply(op, 'jointAmph');
    /* parte 1 trae P1; la plantilla trae más sectores. Nada se retira hasta el final: */
    const before = op.sectors.map(x => x.id); assert.ok(before.length >= 2);
    const L = TP.templateLeft(op); assert.ok(L.some(x => x[0] === 'sectors'));
    /* «Retirar plantilla» al final: retira todo lo marcado como plantilla y nada propio */
    op.sectors.push({ id: 'P1', name: 'Playa ficticia 1' }); op.sectors.push({ id: 'P2', name: 'Playa ficticia 2' });
    const gone = TP.dropAllTemplate(op);
    assert.ok(gone.length > 0); assert.deepStrictEqual(op.sectors.map(x => x.id), ['P1', 'P2']); assert.deepStrictEqual(TP.templateLeft(op), []);
  });

  ctx.test('R-4: términos españoles que faltaban', () => {
    const N = TP.normOrbat([{ id: 'X', side: 'Azul', name: 'PLM X', ech: 'S/GT', type: 'EM / PLM', comp: 'ET' }], C);
    assert.equal(N.units[0].ech, 'company'); assert.equal(N.units[0].type, 'hq'); assert.equal(N.units[0].comp, 'land'); assert.deepStrictEqual(N.warn, []);
    assert.equal(C.normEch('CE'), 'corps'); assert.equal(C.normEch('CE Norte'), 'corps'); assert.equal(C.normEch('XX-BDE'), 'brigade');
    assert.equal(C.normEch('S/GT'), 'company'); assert.equal(C.normEch('CTG'), 'company'); assert.equal(C.normEch('CTG 000.00'), 'none');
    const T = { 'Puesto de observación': 'recon', 'Escolta naval': 'ship', 'XX-9 (UAS)': 'uas', 'MQ-9': 'uas', 'RQ-11': 'uas', 'SH-3D': 'aviation', 'SH-60B': 'aviation', 'AB-212': 'aviation', 'EM / PLM': 'hq' };
    Object.keys(T).forEach(k => assert.equal(C.normType(k), T[k], k));
    assert.equal(C.normComp('EA'), 'air'); assert.equal(C.normComp('ET'), 'land'); assert.equal(C.normComp('Armada'), 'maritime');
    assert.equal(C.normRel('A disposición'), 'disp');
    /* lo ya reconocido no cambia */
    assert.equal(C.normType('Sección contracarro'), 'antitank'); assert.equal(C.normType('Super Puma'), 'aviation'); assert.equal(C.normEch('Batallón'), 'battalion');
  });

  ctx.test('Segregada: marca propia «segregada de…», distinta de agregada', () => {
    assert.equal(C.normRel('Segregada de 2.º BIM ficticio'), 'seg'); assert.equal(C.normRel('Agregada'), 'att'); assert.equal(C.normRel('segregada'), 'seg');
    assert.equal(C.relFrom('Segregada de 2.º BIM ficticio'), '2.º BIM ficticio'); assert.equal(C.relFrom('Agregada'), '');
    assert.equal(C.RELS.seg, 'SEG'); assert.ok(C.REL.some(x => x[0] === 'seg') && C.REL.some(x => x[0] === 'att'));
    const N = TP.normOrbat([{ id: 'S', side: 'B', name: 'Cía ficticia', ech: 'Cía', type: 'Infantería de Marina', rel: 'Segregada de 2.º BIM ficticio' }], C);
    assert.equal(N.units[0].rel, 'seg'); assert.equal(N.units[0].relFrom, '2.º BIM ficticio'); assert.deepStrictEqual(N.warn, []);
  });

  /* operación ficticia mínima: LA 1 fija con una compañía y ataca con otra; la LAE despliega en los dos sectores */
  function opFix(ctx) {
    const W = ctx.W, op = W.blankOp('Prueba F-6');
    op.sectors = [{ id: 'S1', name: 'Sector 1' }, { id: 'S2', name: 'Sector 2' }];
    op.orbat = [
      { id: 'b1', side: 'B', name: 'Cía A ficticia', type: 'infantry', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.3, cp: 100 },
      { id: 'b2', side: 'B', name: 'Cía B ficticia', type: 'infantry', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.3, cp: 100 },
      { id: 'r1', side: 'R', name: 'Bn R1 ficticio', type: 'mech', ech: 'battalion', frT: 'Custom F.E.', frQ: 1, frFE: 0.6, cp: 100 },
      { id: 'r2', side: 'R', name: 'Cía R2 ficticia', type: 'mech', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.05, cp: 100 }];
    op.turns = [{ id: 't1', m: 'critical', label: 'KEY EVENT 1', title: 'Fijar y atacar', time: 'H → H+6', ce: '', sim: true }];
    op.prep.methods = { critical: true, belt: false, box: false, avenue: false };
    op.coas[0].plan = { t1: { a: '', eng: [
      { id: 'ef', sector: 'S1', label: 'Fijar R1', task: 'fix', me: false, units: [{ u: 'b1', pct: 100 }], cond: { what: 'R1 no abandona la zona X', ent: 'r1', where: 'zona X', win: 'H → H+6' } },
      { id: 'ea', sector: 'S2', label: 'Ataque a R2', task: 'hastyAtk', me: true, units: [{ u: 'b2', pct: 100 }] }] } };
    op.ecoas[0].plan = { t1: { pre: '', r: '', place: [{ u: 'r1', sector: 'S1', pct: 100 }, { u: 'r2', sector: 'S2', pct: 100 }] } };
    return W.ensure(op);
  }
  ctx.test('F-6: fijar, bloquear y contener los decide el árbitro y quedan fuera de P(éxito)', () => {
    ctx.need('WGEngine'); const E = ctx.E, cfg = JSON.parse(JSON.stringify(E.DEFAULT_CONFIG));
    ['fix', 'block', 'contain'].forEach(k => assert.ok(cfg.tasks[k] && cfg.tasks[k].cond, k));
    assert.ok(!cfg.tasks.hastyDef.cond); assert.equal(cfg.tasks.hastyDef.label, 'Defensa precipitada');
    const op = opFix(ctx), c = op.coas[0], e = op.ecoas[0];
    let p = E.runPath(op, c, e, cfg, null), r = p.turns[0].results.find(x => x.x.eng.id === 'ef');
    assert.ok(r.adj.cond); assert.equal(r.adj.outcome, ''); /* pendiente: ratio 1:2 contra un batallón no decide nada */
    assert.ok(r.calc.contact && r.calc.rEff > 0, 'el ratio se sigue calculando como información');
    assert.equal(p.turns[0].suggested, E.runPath(op, c, e, cfg, null).turns[0].results.find(x => x.x.eng.id === 'ea').adj.outcome, 'el turno lo sugiere el ataque, no el fijar pendiente');
    const g = { turns: { t1: { cv: { ef: 'SI' } } } }; p = E.runPath(op, c, e, cfg, g); r = p.turns[0].results.find(x => x.x.eng.id === 'ef');
    assert.equal(r.adj.outcome, 'SUCCESS'); assert.ok(r.adj.manual);
    g.turns.t1.cv.ef = 'NO'; assert.equal(E.runPath(op, c, e, cfg, g).turns[0].results.find(x => x.x.eng.id === 'ef').adj.outcome, 'FAILURE');
    /* opción (a): P(éxito) no depende del fijar. Con «defensa precipitada» el mismo enfrentamiento (1:2 frente a 1:2,5) sí cuenta */
    const pFix = E.monteCarlo(op, c, e, cfg, { n: 400 }).pSuccess;
    c.plan.t1.eng[0].task = 'hastyDef'; const pDef = E.monteCarlo(op, c, e, cfg, { n: 400 }).pSuccess;
    c.plan.t1.eng.splice(0, 1); const pOnly = E.monteCarlo(op, c, e, cfg, { n: 400 }).pSuccess;
    assert.ok(Math.abs(pFix - pOnly) < 0.06, 'P(éxito) con fijar ≈ sin ese enfrentamiento: ' + pFix + ' / ' + pOnly);
    assert.ok(pDef <= pFix, 'como defensa precipitada sí penaliza: ' + pDef + ' ≤ ' + pFix);
  });

  ctx.test('F-6: MAR AZUL y TRYZUB no cambian (no usan los cometidos nuevos)', () => {
    ctx.need('WGEngine'); ctx.need('WGScenarios'); const E = ctx.E, cfg = JSON.parse(JSON.stringify(E.DEFAULT_CONFIG));
    ['marazul', 'tryzub'].forEach(k => { const op = ctx.SC[k].build(); const A = E.analyseAll(op, cfg);
      op.coas.forEach(c => op.ecoas.forEach(e => { const a = A[c.id + '|' + e.id]; assert.ok(a.pSuccess >= 0 && a.pSuccess <= 1); }));
      assert.ok(!op.coas.some(c => Object.values(c.plan || {}).some(pl => (pl.eng || []).some(x => cfg.tasks[x.task] && cfg.tasks[x.task].cond))), k); });
  });

  ctx.test('F-5: organización operativa por LA; la agrupación se descompone y el cálculo no cambia', () => {
    ctx.need('WGEngine'); const E = ctx.E, cfg = JSON.parse(JSON.stringify(E.DEFAULT_CONFIG));
    const op = opFix(ctx), c = op.coas[0], e = op.ecoas[0];
    c.plan.t1.eng[0].task = 'hastyDef';
    const ref = E.runPath(op, c, e, cfg, null).turns[0].results.map(r => [r.calc.rEff.toFixed(4), r.adj.outcome].join(' '));
    /* LA 1: «Agrupación Norte» = 50 % de la Cía A (esfuerzo principal) + 50 % en otra agrupación; se empeña la agrupación al 100 % */
    c.org = [{ id: 'G1', name: 'Agrupación Norte', role: 'me', parts: [{ u: 'b1', pct: 50 }] }, { id: 'G2', name: 'Agrupación Sur', role: 'se', parts: [{ u: 'b1', pct: 50 }, { u: 'b2', pct: 100 }] }];
    assert.deepStrictEqual(E.orgCheck(c), []);
    c.plan.t1.eng[0].units = [{ u: 'g:G1', pct: 100 }, { u: 'b1', pct: 50 }];
    assert.deepStrictEqual(E.expandBlue(c, c.plan.t1.eng[0].units).map(x => [x.u, x.pct]), [['b1', 50], ['b1', 50]]);
    const now = E.runPath(op, c, e, cfg, null).turns[0].results.map(r => [r.calc.rEff.toFixed(4), r.adj.outcome].join(' '));
    assert.deepStrictEqual(now, ref, '50 % por la agrupación + 50 % directo = 100 % de la Cía A, como antes');
    /* validación: una unidad no pasa del 100 % entre agrupaciones de la misma LA */
    c.org[1].parts[0].pct = 70; assert.deepStrictEqual(E.orgCheck(c), [{ u: 'b1', total: 120 }]);
    /* una LA sin organización funciona como hoy; la agrupación de otra LA no existe para ésta */
    assert.deepStrictEqual(E.expandBlue({ org: [] }, [{ u: 'g:G1', pct: 100 }, { u: 'b2', pct: 100 }]).map(x => x.u), ['b2']);
  });

  ctx.test('F-15: los F.E. personalizados se marcan como «supuesto»; los del catálogo no', () => {
    ctx.need('WGEngine'); const E = ctx.E;
    assert.ok(E.feAssumed({ frT: 'Custom F.E.', frFE: 0.33 })); assert.ok(!E.feAssumed({ frT: 'Custom F.E.', frFE: 0 }));
    assert.ok(!E.feAssumed({ frT: 'Infantry Bn (M2)', frQ: 1 })); assert.ok(!E.feAssumed(null));
    /* no cambia ningún valor (regla 2) */
    assert.equal(E.unitFE({ frT: 'Custom F.E.', frFE: 0.33, frQ: 1 }), 0.33);
  });

  ctx.test('F-7: la fase de un turno (por su evento crítico o por tiempo) da el mando apoyado y los que apoyan', () => {
    ctx.need('WGModel'); ctx.need('WGTime'); const W = ctx.W, op = W.blankOp('Prueba F-7');
    op.phases = [{ id: 'F1', n: 'Movimiento', t: 'H → H+6', supported: 'CFAO-X', supporting: ['CFD-X'] }, { id: 'F2', n: 'Acción', t: 'H+6 → H+24', supported: 'CFD-X', supporting: ['CFAO-X', 'JFAC-X'] }];
    op.ces = [{ id: 'CE1', title: 'Desembarco', step: 'F2', dc: '', dp: '', ccir: '', r: {}, cr: '' }];
    W.ensure(op);
    assert.equal(W.phaseOfTurn(op, { id: 't1', time: 'H+1 → H+4', ce: '' }).id, 'F1');
    assert.equal(W.phaseOfTurn(op, { id: 't2', time: 'H+5 → H+12', ce: '' }).id, 'F2', 'mayor solape');
    assert.equal(W.phaseOfTurn(op, { id: 't3', time: 'H+1 → H+2', ce: 'CE1' }).id, 'F2', 'el evento crítico manda sobre el tiempo');
    assert.equal(W.phaseOfTurn(op, { id: 't4', time: 'sin hora', ce: '' }), null);
    assert.deepStrictEqual(op.phases[1].supporting, ['CFAO-X', 'JFAC-X']);
    const o2 = W.blankOp('vacía'); W.ensure(o2); assert.ok(o2.phases.every(p => p.supported === '' && Array.isArray(p.supporting)));
  });

  ctx.test('R-6: 99,5 % se muestra «> 99 %» y 0,4 % «< 1 %»; lo exacto, exacto', () => {
    ctx.need('WGEngine'); const f = ctx.E.fmtPct;
    assert.equal(f(0.995), '> 99 %'); assert.equal(f(0.999), '> 99 %'); assert.equal(f(1), '100 %'); assert.equal(f(0.994), '99 %');
    assert.equal(f(0.004), '< 1 %'); assert.equal(f(0), '0 %'); assert.equal(f(0.005), '1 %'); assert.equal(f(0.26), '26 %');
    assert.equal(f(0.9996, 1), '> 99.9 %'); assert.equal(f(null), '—');
  });
};
