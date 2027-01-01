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
    const rels = { 'En refuerzo': 'r', 'Refuerzo': 'r', 'Acción de conjunto': 'gs', 'Acción de conjunto-refuerzo': 'gsr', 'Segregada': 'seg' /* decisiones-01: marca propia */, 'Bajo TACON': 'tacon',
      'En apoyo directo': 'ds', 'Apoyo general-refuerzo': 'gsr' };
    Object.keys(rels).forEach(k => assert.equal(C.normRel(k), rels[k], k));
    const M = TP.normOrbat([{ id: 'D', side: 'Azul', name: 'Unidad D', type: '[SISTEMA]' }, { id: 'E', side: 'Azul', name: 'Unidad E' }], C);
    assert.equal(M.units[0].type, 'unk', 'tipo no reconocido: sin determinar, no infantería'); assert.equal(M.units[1].type, 'unk');
    assert.equal(M.warn.length, 1); assert.ok(/sin determinar/.test(M.warn[0]));
    assert.equal(C.DIM.unk, 'land'); assert.ok(/<rect x="5"/.test(C.sym({ side: 'B', type: 'unk', ech: 'none' })), 'marco sin icono');
  });

  ctx.test('F-8: tablas del .docx fila a fila y saltos dentro de la celda', () => {
    const html = '<h1>Anexo</h1><p>Uno<br />Dos &amp; tres</p><table><tr><th><p>Grupo</p></th><th><p>Cometido</p></th><th><p>Unidades</p></th></tr>' +
      '<tr><td><p>G1</p></td><td><p>Escolta</p></td><td><p>Buque X</p><p>Buque Y</p></td></tr><tr><td><p>G2</p></td><td><p>Apoyo</p></td><td><p>Buque Z<br />Buque W</p></td></tr></table><p><img src="" /></p>';
    const r = TP.docHtmlToText(html), L = r.text.split('\n');
    assert.ok(L.includes('Grupo | Cometido | Unidades'), r.text); assert.ok(L.includes('G1 | Escolta | Buque X; Buque Y'), r.text); assert.ok(L.includes('G2 | Apoyo | Buque Z; Buque W'), r.text);
    assert.ok(/Uno\nDos & tres/.test(r.text), 'salto de línea fuera de la tabla'); assert.equal(r.imgs, 1);
    const x = TP.pptxXmlToText('<p:sld><a:p><a:r><a:t>Fase 1</a:t></a:r></a:p><a:tbl><a:tr><a:tc><a:txBody><a:p><a:r><a:t>A</a:t></a:r></a:p></a:txBody></a:tc>' +
      '<a:tc><a:txBody><a:p><a:r><a:t>B</a:t></a:r></a:p><a:p><a:r><a:t>C</a:t></a:r></a:p></a:txBody></a:tc></a:tr></a:tbl><p:pic></p:pic></p:sld>');
    assert.equal(x.text, 'Fase 1\nA | B; C\n[imagen]'); assert.equal(x.imgs, 1);
  });

  ctx.test('F-11: la DSM acepta varias NAI por CCIR y por DP', () => {
    ctx.need('WGTime', 'WGModel');
    const tr = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
    ctx.G.WGUI = { esc: x => x, short: x => x, t: tr, card: () => '', A: {}, live: {} };
    assert.equal(ctx.load('js/ui-dsm.js'), null);
    assert.deepStrictEqual(ctx.W.idList('NAI-1, NAI-2; NAI-3 y NAI-4'), ['NAI-1', 'NAI-2', 'NAI-3', 'NAI-4']);
    const nai = ['NAI-1', 'NAI-2', 'NAI-3', 'NAI-4'].map(id => ({ id, loc: 'Zona ficticia', time: 'H-4 → H+8' }));
    const op = { reg: { nai, ccir: [{ id: 'PIR-1', nai: 'NAI-1, NAI-2, NAI-3, NAI-4' }],
      dp: [{ id: 'DP-1', nai: 'NAI-2', ccir: 'PIR-1', win: 'H+1 → H+3' }, { id: 'DP-2', nai: 'NAI-1, NAI-4', ccir: 'PIR-1', win: 'H+1 → H+3' }, { id: 'DP-3', nai: 'NAI-9', ccir: 'PIR-1', win: 'H+1 → H+3' }] },
      turns: [], ces: [] };
    const R = ctx.G.WGUI.dsmRows(op, null);
    assert.deepStrictEqual(R[0].chk, [], 'la NAI del DP está en la lista del CCIR: sin incidencias');
    assert.deepStrictEqual(R[1].chk, [], 'DP con dos NAI'); assert.equal(R[1].nais.length, 2);
    assert.ok(R[2].chk.some(c => c[0] === 'bad' && /NAI-9/.test(c[1])), 'NAI inexistente'); assert.ok(R[2].chk.some(c => /se responde en/.test(c[1])), 'NAI fuera de la lista del CCIR');
  });

  ctx.test('F-4: despliegue rojo por pareja COA × ECOA y aviso de rojos sin oposición', () => {
    ctx.need('WGEngine', 'WGModel');
    const E = ctx.G.WGEngine, W = ctx.W, cfg = ctx.cfg();
    const op = W.blankOp('Prueba F-4'); TP.apply(op, 'jointAmph'); Object.keys(op.prep.methods).forEach(k => { op.prep.methods[k] = true; });
    op.orbat = [{ id: 'B1', side: 'B', name: 'Batallón azul', type: 'amphibious', ech: 'battalion', frT: 'Infantry Bn', frQ: 1, cp: 100 },
      { id: 'R1', side: 'R', name: 'Compañía roja', type: 'mech', ech: 'company', frT: 'Custom F.E.', frFE: 0.3, frQ: 1, cp: 100 }];
    const tid = op.turns[1].id, eng = sec => ({ [tid]: { a: '', eng: [{ id: 'e1', sector: sec, label: 'Asalto', task: 'hastyAtk', me: true, units: [{ u: 'B1', pct: 100 }], mods: {} }] } });
    op.coas = [{ id: 'COA-1', name: 'LA 1', stmt: '', plan: eng('P1') }, { id: 'COA-2', name: 'LA 2', stmt: '', plan: eng('P2') }];
    op.ecoas = [{ id: 'ECOA-1', name: 'LAE 1', tag: 'MLCOA', lik: 60, text: '', bySector: {}, plan: { [tid]: { pre: '', r: '', place: [{ u: 'R1', sector: 'P2', pct: 100 }] } } }];
    op.prep.coa = 'COA-1'; op.prep.acoa = 'ECOA-1'; W.ensure(op);
    assert.deepStrictEqual(op.ecoas[0].pairs, [], 'operación sin despliegues por pareja: no cambia');
    const [c1, c2] = op.coas, e = op.ecoas[0];
    let a1 = E.monteCarlo(op, c1, e, cfg), a2 = E.monteCarlo(op, c2, e, cfg);
    assert.equal(a1.hasRed, false); assert.equal(a1.hasRedPlan, true, 'la ECOA sí despliega, en otro sector');
    assert.equal(a1.unopposed.length, 1); assert.equal(a1.unopposed[0].sector, 'P2');
    assert.equal(a2.hasRed, true); assert.deepStrictEqual(a2.unopposed, []);
    /* despliegue propio frente a COA-1, a partir del general */
    e.pairs.push({ coa: 'COA-1', plan: W.clone(e.plan) }); e.pairs[0].plan[tid].place[0].sector = 'P1';
    assert.equal(E.redPlan(e, 'COA-1')[tid].place[0].sector, 'P1'); assert.equal(E.redPlan(e, 'COA-2')[tid].place[0].sector, 'P2', 'COA-2 sigue con el general');
    a1 = E.monteCarlo(op, c1, e, cfg); const a2b = E.monteCarlo(op, c2, e, cfg);
    assert.equal(a1.hasRed, true, 'las dos parejas tienen contacto'); assert.deepStrictEqual(a1.unopposed, []);
    assert.equal(a2b.pSuccess, a2.pSuccess, 'la otra pareja no cambia');
    /* al borrar la COA, su despliegue de pareja desaparece */
    op.coas = [c2]; W.ensure(op); assert.deepStrictEqual(op.ecoas[0].pairs, []);
  });

  ctx.test('F-10: lo que pone la plantilla queda marcado y se puede retirar sin romper referencias', () => {
    ctx.need('WGModel');
    const W = ctx.W, op = W.blankOp('Prueba F-10'); TP.apply(op, 'jointAmph');
    assert.ok(op.inputs.criteria.length === 5 && op.inputs.criteria.every(x => x.tpl), 'criterios C1–C5 de plantilla');
    assert.ok(op.turns.every(x => x.tpl) && op.ces.every(x => x.tpl));
    /* el documento trae C1–C3 (modo combinar: mismos id → se actualizan, sin marca) */
    ['C1', 'C2', 'C3'].forEach((id, i) => { op.inputs.criteria[i] = { id, name: 'Criterio ficticio ' + id, w: 2, q: '' }; });
    assert.deepStrictEqual(TP.dropTemplate(op, 'criteria'), ['C4', 'C5']);
    assert.deepStrictEqual(op.inputs.criteria.map(x => x.id), ['C1', 'C2', 'C3']);
    /* turnos: al retirar los de plantilla desaparecen también de planes y confrontaciones */
    const t0 = op.turns[0].id; op.coas[0].plan[t0] = { a: 'x', eng: [] }; op.ecoas[0].plan[t0] = { pre: '', r: '', place: [] };
    op.ecoas[0].pairs = [{ coa: 'COA-1', plan: { [t0]: { pre: '', r: '', place: [] } } }];
    op.turns.push({ id: 'tx', m: 'critical', label: 'Turno propio', title: '', time: '', ce: '', sim: true });
    TP.dropTemplate(op, 'turns');
    assert.deepStrictEqual(op.turns.map(x => x.id), ['tx']); assert.ok(!(t0 in op.coas[0].plan) && !(t0 in op.ecoas[0].plan) && !(t0 in op.ecoas[0].pairs[0].plan));
    /* eventos críticos: se limpian las referencias de los turnos y la selección */
    op.turns[0].ce = op.ces[0].id; TP.dropTemplate(op, 'ces'); assert.equal(op.turns[0].ce, ''); assert.deepStrictEqual(op.prep.ceSel, []);
  });

  ctx.test('F-14: un turno sin combate se adjudica por efectos y deja de bloquear el progreso', () => {
    ctx.need('WGEngine', 'WGModel');
    const E = ctx.G.WGEngine, W = ctx.W, cfg = ctx.cfg();
    assert.equal(E.fxOutcome([]), ''); assert.equal(E.fxOutcome([{ txt: 'Control del mar', st: 'ok' }, { txt: 'Superioridad aérea local', st: '' }]), '', 'falta valorar una');
    assert.equal(E.fxOutcome([{ txt: 'Control del mar', st: 'ok' }, { txt: 'Superioridad aérea local', st: 'ok' }]), 'SUCCESS');
    assert.equal(E.fxOutcome([{ txt: 'Control del mar', st: 'ok' }, { txt: 'Amenaza costera neutralizada', st: 'part' }]), 'PARTIAL SUCCESS');
    assert.equal(E.fxOutcome([{ txt: 'Control del mar', st: 'no' }, { txt: 'Amenaza costera neutralizada', st: 'ok' }]), 'FAILURE');
    const op = W.blankOp('Prueba F-14'); TP.apply(op, 'jointAmph'); op.turns[0].sim = false; W.ensure(op);
    const c = op.coas[0], e = op.ecoas[0], g = { turns: {} }, tid = op.turns[0].id;
    let T = E.runPath(op, c, e, cfg, g).turns[0]; assert.equal(T.suggested, ''); assert.equal(T.counts, false);
    g.turns[tid] = { fx: [{ txt: 'Control del mar', st: 'ok' }, { txt: 'Superioridad aérea local', st: 'part' }] };
    T = E.runPath(op, c, e, cfg, g).turns[0]; assert.equal(T.suggested, 'PARTIAL SUCCESS'); assert.equal(T.byFx, true);
  });
};

