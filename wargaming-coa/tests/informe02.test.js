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
};
