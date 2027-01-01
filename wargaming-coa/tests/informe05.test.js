/* Pruebas del informe 05 (retest de la v0.3.6). Ejemplos ficticios: ningún dato procede del ejercicio. */
'use strict';
module.exports = async (ctx, assert) => {
  ctx.need('WGEngine'); ctx.need('WGModel');
  const E = ctx.E, W = ctx.W;
  const cfg0 = () => JSON.parse(JSON.stringify(E.DEFAULT_CONFIG));

  /* el esfuerzo principal ataca en el turno 1 y fija en el 2; frFE azul da la P(éxito) que se quiera */
  function opV(feBlue) {
    const op = W.blankOp('Prueba V-1');
    op.sectors = [{ id: 'S1', name: 'Sector 1' }, { id: 'S2', name: 'Sector 2' }];
    op.orbat = [
      { id: 'b1', side: 'B', name: 'Cía A ficticia', type: 'infantry', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: feBlue, cp: 100 },
      { id: 'b2', side: 'B', name: 'Cía B ficticia', type: 'infantry', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: feBlue, cp: 100 },
      { id: 'r1', side: 'R', name: 'Cía R1 ficticia', type: 'mech', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.5, cp: 100 }];
    op.turns = ['t1', 't2'].map((id, i) => ({ id, m: 'critical', label: 'KEY EVENT ' + (i + 1), title: 'Turno ' + (i + 1), time: 'H+' + (i * 4) + ' → H+' + (i * 4 + 4), ce: '', sim: true }));
    op.prep.methods = { critical: true, belt: false, box: false, avenue: false };
    op.coas[0].plan = {
      t1: { a: '', eng: [{ id: 'a1', sector: 'S1', label: 'Ataque', task: 'hastyAtk', me: true, units: [{ u: 'b2', pct: 100 }] }] },
      t2: { a: '', eng: [{ id: 'f2', sector: 'S1', label: 'Fijar R1', task: 'fix', me: true, units: [{ u: 'b1', pct: 100 }], cond: { what: 'no refuerza la playa', ent: 'r1', where: 'zona X', win: 'H+4 → H+8' } }] } };
    const place = [{ u: 'r1', sector: 'S1', pct: 100 }];
    op.ecoas[0].plan = { t1: { place }, t2: { place } };
    return W.ensure(op);
  }

  ctx.test('V-1: la explicación del color sólo sale si el cometido con condición lo ha cambiado', () => {
    /* casos puros: [P(éxito), cap] → [color, lo cambió el cometido] */
    [[0.99, '', 'ok', false], [0.99, 'warn', 'warn', true], [0.99, 'bad', 'bad', true], [0.5, 'warn', 'warn', false],
      [0.5, 'bad', 'bad', true], [0.2, 'warn', 'bad', false], [0.2, 'bad', 'bad', false], [0, 'warn', 'bad', false]]
      .forEach(([p, cap, lvl, by]) => assert.deepStrictEqual(E.heatLevel(p, cap), { lvl, byCond: by }, p + ' ' + cap));
    /* ejemplo del informe: P(éxito) = 0 y un fix del esfuerzo principal sin valorar → rojo por el porcentaje, sin explicación */
    const op0 = opV(0.01), a0 = E.monteCarlo(op0, op0.coas[0], op0.ecoas[0], cfg0(), { n: 200 });
    assert.ok(a0.pSuccess < 0.4, 'P(éxito) baja: ' + a0.pSuccess); assert.equal(E.condTally(a0, null).cap, 'warn');
    assert.deepStrictEqual(E.heatLevel(a0.pSuccess, E.condTally(a0, null).cap), { lvl: 'bad', byCond: false });
    /* y con P(éxito) alta, el mismo fix sin valorar sí cambia el color */
    const op1 = opV(3), a1 = E.monteCarlo(op1, op1.coas[0], op1.ecoas[0], cfg0(), { n: 200 });
    assert.ok(a1.pSuccess >= 0.7, 'P(éxito) alta: ' + a1.pSuccess);
    assert.deepStrictEqual(E.heatLevel(a1.pSuccess, E.condTally(a1, null).cap), { lvl: 'warn', byCond: true });
  });

  ctx.test('V-2: la leyenda de la matriz explica el ámbar y el rojo de los cometidos con condición, en español e inglés', () => {
    const I = ctx.G.WGI18N, k = 'Ámbar o rojo también si el esfuerzo principal tiene un cometido con condición pendiente o en parte (ámbar) o no cumplido (rojo).';
    assert.ok(I.en[k], 'traducción inglesa'); ['pendiente', 'en parte', 'no cumplido', 'esfuerzo principal'].forEach(w => assert.ok(k.includes(w), w));
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'ui-results.js'), 'utf8');
    assert.ok(src.includes("<div class=\"legend\"><span><i class=\"h-ok\"></i>P ≥ 70 %</span>") && src.includes("t('" + k + "')"), 'la leyenda de la matriz usa el texto');
  });
};
