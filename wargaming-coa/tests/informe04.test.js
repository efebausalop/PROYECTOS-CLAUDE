/* Pruebas del informe 04 (retest de la v0.3.5). Ejemplos ficticios: ningún dato procede del ejercicio. */
'use strict';
module.exports = async (ctx, assert) => {
  ctx.need('WGCat'); ctx.need('WGTemplates'); ctx.need('WGEngine'); ctx.need('WGModel');
  const C = ctx.Cat, TP = ctx.Tpl, E = ctx.E, W = ctx.W;
  const cfg0 = () => JSON.parse(JSON.stringify(E.DEFAULT_CONFIG));

  /* el esfuerzo principal ataca en el turno 1 y fija en el 2; un cometido con condición secundario («bloquear») en el 2 */
  function opT1() {
    const op = W.blankOp('Prueba T-1');
    op.sectors = [{ id: 'S1', name: 'Sector 1' }, { id: 'S2', name: 'Sector 2' }];
    op.orbat = [
      { id: 'b1', side: 'B', name: 'Cía A ficticia', type: 'infantry', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.9, cp: 100 },
      { id: 'b2', side: 'B', name: 'Cía B ficticia', type: 'infantry', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.9, cp: 100 },
      { id: 'b3', side: 'B', name: 'Sc C ficticia', type: 'infantry', ech: 'platoon', frT: 'Custom F.E.', frQ: 1, frFE: 0.2, cp: 100 },
      { id: 'r1', side: 'R', name: 'Cía R1 ficticia', type: 'mech', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.05, cp: 100 },
      { id: 'r2', side: 'R', name: 'Cía R2 ficticia', type: 'mech', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.05, cp: 100 }];
    op.turns = ['t1', 't2'].map((id, i) => ({ id, m: 'critical', label: 'KEY EVENT ' + (i + 1), title: 'Turno ' + (i + 1), time: 'H+' + (i * 4) + ' → H+' + (i * 4 + 4), ce: '', sim: true }));
    op.prep.methods = { critical: true, belt: false, box: false, avenue: false };
    op.coas[0].plan = {
      t1: { a: '', eng: [{ id: 'a1', sector: 'S2', label: 'Ataque', task: 'hastyAtk', me: true, units: [{ u: 'b2', pct: 100 }] }] },
      t2: { a: '', eng: [
        { id: 'f2', sector: 'S1', label: 'Fijar R1', task: 'fix', me: true, units: [{ u: 'b1', pct: 100 }], cond: { what: 'no refuerza la playa', ent: 'r1', where: 'zona X', win: 'H+4 → H+8' } },
        { id: 'k2', sector: 'S2', label: 'Bloquear R2', task: 'block', me: false, units: [{ u: 'b3', pct: 100 }], cond: { what: 'no cruza el puente', ent: 'r2', where: 'puente', win: 'H+4 → H+8' } }] } };
    const place = [{ u: 'r1', sector: 'S1', pct: 100 }, { u: 'r2', sector: 'S2', pct: 100 }];
    op.ecoas[0].plan = { t1: { place }, t2: { place } };
    return W.ensure(op);
  }

  ctx.test('T-1: el color no dice «bien» si el esfuerzo principal tiene un cometido con condición sin cumplir', () => {
    const op = opT1(), a = E.monteCarlo(op, op.coas[0], op.ecoas[0], cfg0(), { n: 200 });
    assert.ok(a.pSuccess > 0.9, 'P(éxito) alta: ' + a.pSuccess); assert.ok(!a.cond.meOut);
    const g = (f2, k2) => ({ turns: { t2: { cv: { f2, k2 } } } });
    assert.equal(E.condTally(a, null).cap, 'warn', 'pendiente → ámbar');
    assert.equal(E.condTally(a, g('PARCIAL', 'SI')).cap, 'warn', '«en parte» → ámbar');
    assert.equal(E.condTally(a, g('NO', 'SI')).cap, 'bad', '«no cumplido» → rojo');
    assert.equal(E.condTally(a, g('SI', 'NO')).cap, '', 'un cometido que no es del esfuerzo principal no cambia el color');
    const T = E.condTally(a, g('NO', 'NO')); assert.deepStrictEqual([T.n, T.NO, T.meNO, T.meOpen], [2, 2, 1, 0]);
    assert.equal(E.monteCarlo(op, op.coas[0], op.ecoas[0], cfg0(), { n: 200 }).pSuccess, a.pSuccess, 'el porcentaje no cambia');
  });

  ctx.test('T-2: «segregada de X al Y» guarda el origen y el destino', () => {
    const cases = [['segregada de Bn Y al Grupo Z', 'Bn Y', 'Grupo Z'], ['Segregada de la Cía. A al Grupo Z', 'Cía. A', 'Grupo Z'],
      ['segregada del Bn Y a la Cía. X', 'Bn Y', 'Cía. X'], ['segregada de Bn Y a Grupo Z', 'Bn Y', 'Grupo Z'], ['SEGREGADA DE BN Y AL GRUPO Z', 'BN Y', 'GRUPO Z'],
      ['segregada de Las Palmas al Grupo Z', 'Las Palmas', 'Grupo Z'], ['Segregada de 2.º BIM ficticio', '2.º BIM ficticio', ''], ['Segregada al Grupo Z', '', 'Grupo Z']];
    cases.forEach(([v, f, to]) => assert.deepStrictEqual([C.relFrom(v), C.relTo(v)], [f, to], v));
    const N = TP.normOrbat([{ id: 'X', side: 'B', name: 'Cía. X', ech: 'Cía', type: 'Infantería', rel: 'segregada de Bn Y al Grupo Z' }], C);
    assert.deepStrictEqual([N.units[0].rel, N.units[0].relFrom, N.units[0].relTo], ['seg', 'Bn Y', 'Grupo Z']); assert.deepStrictEqual(N.warn, []);
  });

  ctx.test('T-3: cada texto con número tiene singular y plural, y los dos traducidos', () => {
    const I = ctx.G.WGI18N, miss = [];
    assert.ok(I && I.num, 'mapa de formas'); 
    Object.keys(I.num).forEach(k => { const [s, p] = I.num[k]; assert.ok(s, k); [s, p || k].forEach(x => { if (!I.en[x]) miss.push(x); }); });
    assert.deepStrictEqual(miss, []);
    assert.equal(I.num['{n} pendiente'][1], 'pendientes'); assert.equal(I.num['{n} unidades con F.E. supuesto (personalizado, sin validar por el Departamento): los porcentajes dependen de esos valores.'][0].slice(0, 9), '{n} unida');
  });

  ctx.test('T-4: «Retirar plantilla» propone retirar lo que nada usa, salvo los sectores', () => {
    const op = W.blankOp('Prueba T-4'); TP.apply(op, 'jointAmph'); W.ensure(op);
    const S = op.sectors.map(x => x.id); assert.ok(S.length > 1, 'la plantilla conjunta trae varios sectores, mar incluido');
    op.coas[0].plan = { [op.turns[0].id]: { a: '', eng: [{ id: 'e1', sector: S[0], label: 'Combate en tierra', task: 'hastyAtk', me: true, units: [] }] } }; /* combate sólo en un sector */
    const sug = TP.dropSuggest(op);
    assert.ok(!sug.some(k => /^sectors:/.test(k)), 'ningún sector se propone retirar');
    assert.ok(TP.keepKind('sectors') && !TP.keepKind('ces'));
    const use = TP.templateUse(op); assert.ok(!sug.some(k => use[k]), 'nada en uso se propone retirar');
    assert.ok(sug.length > 0, 'el resto sin uso sí se propone');
  });
};
