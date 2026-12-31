/* Pruebas de las fricciones del informe 01 (prueba con una operación anfibia conjunta real).
   Cada prueba usa el ejemplo ficticio del informe (docs/coordinacion/informe-01-v0.3.2.md):
   ningún dato procede del ejercicio. */
'use strict';
module.exports = async (ctx, assert) => {
  ctx.need('WGCat'); ctx.need('WGTemplates');
  const C = ctx.Cat, TP = ctx.Tpl;

  ctx.test('F-1: «Sección contracarro» es contracarro, no carros', () => {
    const N = TP.normOrbat([{ id: 'B', side: 'Azul', name: 'Unidad CC', ech: 'platoon', type: 'Sección contracarro' }], C);
    assert.equal(N.units[0].type, 'antitank'); assert.deepStrictEqual(N.warn, []);
    ['contracarro', 'Compañía anticarro', 'Sección de misiles contracarro', 'anti-tank'].forEach(v => assert.equal(C.normType(v), 'antitank', v));
    ['Carros de combate', 'Compañía de carros', 'Escuadrón acorazado'].forEach(v => assert.equal(C.normType(v), 'armor', v));
    /* el orden de las demás reglas: lo más específico gana */
    const cases = { 'Sección UAS de reconocimiento': 'uas', 'Escuadrilla de aeronaves no tripuladas': 'uas', 'Sección C-UAS': 'airdefence', 'Artillería antiaérea': 'airdefence',
      'Artillería de costa': 'coastal', 'Batallón de cazadores': 'infantry', 'Cazaminas': 'mcm', 'Vehículos anfibios': 'amphibious' };
    Object.keys(cases).forEach(k => assert.equal(C.normType(k), cases[k], k));
  });

  ctx.test('F-2: abreviaturas españolas de escalón y mandos navales', () => {
    const cases = { 'Sc.': 'platoon', 'Sc': 'platoon', 'Secc.': 'platoon', 'BTG': 'battalion', 'GAD': 'battalion', 'BRD': 'battalion', 'CTG': 'company', 'BRIMZ': 'brigade',
      'BRILAT': 'brigade', 'Tcio.': 'regiment', 'Agrup.': 'regiment', 'Pel.': 'squad',
      'CTG 000.00': 'none', 'TF 00': 'none', 'TG 00.1': 'none', 'TU 00.1.2': 'none', 'TE-01': 'none', 'Grupo de tareas': 'none', 'Grupo de tarea': 'none', 'Task Group': 'none',
      'Agrupación naval': 'none', 'Grupo': 'battalion', 'Grupo táctico': 'battalion', 'Agrupación': 'regiment' };
    Object.keys(cases).forEach(k => assert.equal(C.normEch(k), cases[k], k));
    const N = TP.normOrbat([{ id: 'S1', side: 'Azul', name: '1.ª Sc.', ech: 'Sc.', type: 'infantry' }, { id: 'S2', side: 'Azul', name: 'X', ech: 'zzz', type: 'infantry' },
      { id: 'S3', side: 'Azul', name: 'Y', type: 'infantry' }], C);
    assert.equal(N.units[0].ech, 'platoon'); assert.equal(N.units[1].ech, 'none', 'no reconocido: sin escalón, no batallón');
    assert.equal(N.units[2].ech, 'none', 'sin dato: sin escalón, no batallón');
    assert.equal(N.warn.length, 1); assert.ok(/zzz.*sin escalón/.test(N.warn[0]), N.warn[0]);
  });

  ctx.test('F-3: tipos por modelo de material, componentes y relaciones', () => {
    const N = TP.normOrbat([{ id: 'C', side: 'Azul', name: 'Bía. X', ech: 'Bía.', type: 'obús modelo X', comp: 'JFAC', rel: 'En refuerzo' }], C), u = N.units[0];
    assert.equal(u.type, 'artillery'); assert.equal(u.ech, 'company'); assert.equal(u.comp, 'air'); assert.equal(u.rel, 'r'); assert.deepStrictEqual(N.warn, []);
    const types = { 'Bía. de obuses 155/52': 'artillery', 'Grupo lanzacohetes HIMARS': 'mlrs', 'Sección Spike': 'antitank', 'Batería Mistral': 'airdefence', 'Sección de radares': 'recon',
      'Radar de vigilancia aérea': 'airdefence', 'Compañía sobre Piraña': 'motorized', 'Compañía de infantería sobre VAMTAC': 'motorized', 'Cía. AAV': 'amphibious',
      'Escuadrón Leopard': 'armor', 'Escuadrilla de Super Puma': 'aviation', 'Sección Raven': 'uas', 'Compañía de fusileros': 'infantry' };
    Object.keys(types).forEach(k => assert.equal(C.normType(k), types[k], k));
    const comps = { JFAC: 'air', JFACC: 'air', 'Joint Force Air Component': 'air', JFMCC: 'maritime', FAO: 'maritime', CFAO: 'maritime', FD: 'amphibious', FA: 'amphibious',
      CFD: 'amphibious', JFLCC: 'land', JFSOCC: 'sof', 'Mando conjunto': 'joint' };
    Object.keys(comps).forEach(k => assert.equal(C.normComp(k), comps[k], k));
    const rels = { 'En refuerzo': 'r', 'Refuerzo': 'r', 'Acción de conjunto': 'gs', 'Acción de conjunto-refuerzo': 'gsr', 'Segregada': 'att', 'Bajo TACON': 'tacon',
      'En apoyo directo': 'ds', 'Apoyo general-refuerzo': 'gsr' };
    Object.keys(rels).forEach(k => assert.equal(C.normRel(k), rels[k], k));
    const M = TP.normOrbat([{ id: 'D', side: 'Azul', name: 'Unidad D', type: '[SISTEMA]' }, { id: 'E', side: 'Azul', name: 'Unidad E' }], C);
    assert.equal(M.units[0].type, 'unk', 'tipo no reconocido: sin determinar, no infantería'); assert.equal(M.units[1].type, 'unk');
    assert.equal(M.warn.length, 1); assert.ok(/sin determinar/.test(M.warn[0]));
    assert.equal(C.DIM.unk, 'land'); assert.ok(/<rect x="5"/.test(C.sym({ side: 'B', type: 'unk', ech: 'none' })), 'marco sin icono');
  });
};
