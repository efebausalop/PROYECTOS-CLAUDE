/* Pruebas de la normalización de ORBAT y de la terminología (catálogo y plantillas) — v0.3.2.
   Datos ficticios y genéricos: comprueban que una operación conjunta o anfibia de las FAS
   se carga con sus términos propios sin cambios silenciosos. */
'use strict';
module.exports = async (ctx, assert) => {
  ctx.need('WGCat'); ctx.need('WGTemplates');
  const C = ctx.Cat, TP = ctx.Tpl;

  ctx.test('escalones: terminología española y OTAN', () => {
    const cases = { 'Sección': 'platoon', 'seccion': 'platoon', 'Pelotón': 'squad', 'Escuadra': 'team', 'Compañía': 'company', 'Cía': 'company', 'Batería': 'company',
      'Escuadrón': 'company', 'Batallón': 'battalion', 'BON': 'battalion', 'Grupo': 'battalion', 'Grupo de Artillería': 'battalion', 'Tercio': 'regiment', 'Regimiento': 'regiment',
      'Agrupación': 'regiment', 'Brigada': 'brigade', 'División': 'division', 'buque': 'none', 'none': 'none', 'platoon': 'platoon', 'Company / Battery': null };
    Object.keys(cases).forEach(k => { const v = C.normEch(k); if (cases[k]) assert.equal(v, cases[k], k); });
    assert.equal(C.normEch('xyz'), null);
    assert.equal(C.normEch(''), null);
    assert.ok(C.ECH_ALL.includes('none') && C.ECHO.indexOf('battalion') === 5, 'la escala terrestre no cambia de orden');
  });

  ctx.test('tipos: naval, aéreo, operaciones especiales y terrestres', () => {
    const cases = { 'Fragata': 'ship', 'corbeta': 'ship', 'LHD': 'amphship', 'Buque anfibio': 'amphship', 'Lanchas de desembarco': 'landingcraft', 'Cazaminas': 'mcm', 'Submarino': 'sub',
      'Aviones de combate': 'fighter', 'Patrulla marítima': 'mpa', 'Helicópteros': 'aviation', 'Operaciones especiales': 'sof', 'Infantería de Marina': 'amphibious', 'Infantería mecanizada': 'mech',
      'Carros de combate': 'armor', 'Artillería de campaña': 'artillery', 'Defensa antiaérea': 'airdefence', 'Zapadores': 'engineer', 'Sanidad': 'medical', 'Defensa NBQ': 'cbrn',
      'Misiles antibuque': 'coastal', 'Intervención en emergencias': 'emergency', 'mech': 'mech', 'infantry': 'infantry' };
    Object.keys(cases).forEach(k => assert.equal(C.normType(k), cases[k], k));
    assert.equal(C.normType('cosa rara'), null);
    C.TYPES.forEach(x => { assert.equal(C.normType(x[0]), x[0]); assert.equal(C.normType(x[1]), x[0], x[1]); });
    assert.equal(C.DIM.ship, 'sea'); assert.equal(C.DIM.sub, 'sub'); assert.equal(C.DIM.fighter, 'air'); assert.equal(C.DIM.infantry, 'land');
  });

  ctx.test('bando, componente y relación de mando', () => {
    ['R', 'RED', 'Rojo', 'ROJA', 'enemigo', 'Adversario', 'OPFOR', 'hostil'].forEach(v => assert.equal(C.normSide(v), 'R', v));
    ['B', 'BLUE', 'Azul', 'propia', 'F'].forEach(v => assert.equal(C.normSide(v), 'B', v));
    assert.equal(C.normSide('neutral'), null);
    assert.equal(C.normComp('Mando Componente Marítimo'), 'maritime'); assert.equal(C.normComp('Fuerza de desembarco'), 'amphibious');
    assert.equal(C.normComp('terrestre'), 'land'); assert.equal(C.normComp('Aéreo'), 'air'); assert.equal(C.normComp('SOF'), 'sof');
    const rel = { OPCON: 'opcon', 'Control operativo': 'opcon', TACON: 'tacon', 'control táctico': 'tacon', 'Mando operativo': 'opcom', ADCON: 'adcon',
      'Apoyo directo': 'ds', 'apoyo general': 'gs', 'Apoyo general-refuerzo': 'gsr', Refuerzo: 'r', Agregada: 'att', 'Orgánica': 'org' };
    Object.keys(rel).forEach(k => assert.equal(C.normRel(k), rel[k], k));
  });

  ctx.test('normOrbat: sin sustituciones silenciosas', () => {
    const rows = [
      { id: 'fa', side: 'Azul', name: 'Fuerza anfibia (ficticia)', ech: 'none', type: 'hq', comp: 'anfibio' },
      { id: 'bq1', p: 'fa', side: 'B', name: 'Buque anfibio A', ech: 'buque', type: 'Buque anfibio', comp: 'naval', rel: 'TACON' },
      { id: 'bd1', p: 'Fuerza anfibia (ficticia)', side: 'B', name: 'Batallón de desembarco 1', ech: 'Batallón', type: 'Infantería de Marina', rel: 'OPCON', frT: 'MARFOR Infantry Bn' },
      { id: 'cs1', p: 'bd1', side: 'B', name: 'Sección de reconocimiento', ech: 'Sección', type: 'reconocimiento' },
      { id: 'r1', side: 'ROJO', name: 'Batallón enemigo', ech: 'Bon', type: 'mech', frT: 'Infantry Bn (BMP-1 / 2)' },
      { id: 'r2', side: 'enemigo', name: 'Batería costera', ech: 'Batería', type: 'misiles antibuque', frT: 'Batería costera X', frFE: 0.2 },
      { id: 'r3', side: 'R', name: 'Unidad rara', ech: 'zzz', type: 'qqq', frT: 'Tipo inventado' },
      { id: 'bd1', side: 'B', name: 'Duplicada', ech: 'company', type: 'infantry', p: 'inexistente' }
    ];
    const N = TP.normOrbat(rows, C), U = {}; N.units.forEach(u => { U[u.id] = u; });
    assert.equal(N.units.length, 8);
    assert.equal(U.bq1.ech, 'none'); assert.equal(U.bq1.type, 'amphship'); assert.equal(U.bq1.comp, 'maritime'); assert.equal(U.bq1.rel, 'tacon');
    assert.equal(U.bd1.p, 'fa', 'superior resuelta por nombre'); assert.equal(U.bd1.type, 'amphibious'); assert.equal(U.bd1.rel, 'opcon');
    assert.equal(U.bd1.frT, 'Infantry Bn', 'tipo F.E. con el nombre del grupo delante (MARFOR …)');
    assert.equal(U.cs1.ech, 'platoon', 'sección española = platoon');
    assert.equal(U.r1.side, 'R', 'ROJO es adversario'); assert.equal(U.r1.ech, 'battalion'); assert.equal(U.r1.frT, 'Infantry Bn (BMP-1 / 2)');
    assert.equal(U.r2.side, 'R'); assert.equal(U.r2.type, 'coastal'); assert.equal(U.r2.frT, 'Custom F.E.'); assert.equal(U.r2.frFE, 0.2);
    assert.equal(U.r3.type, 'unk', 'tipo desconocido: sin determinar'); assert.equal(U.r3.ech, 'none', 'escalón desconocido: sin escalón'); assert.equal(U.r3.frT, '');
    assert.ok(U.bd1_, 'id duplicado renombrado'); assert.equal(U.bd1_.p, null);
    const w = N.warn.join(' | ');
    ['zzz', 'qqq', 'Tipo inventado', 'Batería costera X', 'inexistente'].forEach(s => assert.ok(w.includes(s), 'avisa de «' + s + '»: ' + w));
    assert.ok(!/Buque anfibio A|Sección de reconocimiento/.test(w), 'no avisa de lo reconocido: ' + w);
  });

  ctx.test('normOrbat por partes: la superior puede estar ya en la operación', () => {
    const known = [{ id: 'FD', name: 'Fuerza de desembarco' }];
    const N = TP.normOrbat([{ id: 'b1', p: 'FD', side: 'B', name: 'Batallón 1', ech: 'battalion', type: 'amphibious' }, { id: 'b2', p: 'fuerza de desembarco', side: 'B', name: 'Batallón 2' }], C, known);
    assert.deepStrictEqual(N.units.map(u => u.p), ['FD', 'FD']); assert.deepStrictEqual(N.warn, []);
    const M = TP.normOrbat([{ id: 'b1', p: 'FD', side: 'B', name: 'Batallón 1' }], C);
    assert.equal(M.units[0].p, null); assert.equal(M.warn.length, 1, 'sin la operación, la superior no existe y se avisa');
  });

  ctx.test('parseOrbat: tabla con cabecera en español, componente y relación', () => {
    const txt = 'id;bando;nombre;escalón;tipo;superior;componente;relación;fe;cp\n' +
      'x1;Azul;Agrupación naval;none;Fragata;;Marítimo;;;100\n' +
      'x2;Azul;Grupo de artillería;Grupo;artillery;x1;terrestre;Apoyo directo;155(SP) Bn (M109A5);90\n' +
      'x3;Rojo;Compañía enemiga;Cía;infantry;;;;0,16;80';
    const r = TP.parseOrbat(txt, C), U = {}; r.units.forEach(u => { U[u.id] = u; });
    assert.equal(r.units.length, 3); assert.deepStrictEqual(r.warn, []);
    assert.equal(U.x1.type, 'ship'); assert.equal(U.x1.ech, 'none'); assert.equal(U.x1.comp, 'maritime');
    assert.equal(U.x2.ech, 'battalion'); assert.equal(U.x2.rel, 'ds'); assert.equal(U.x2.frT, '155(SP) Bn (M109A5)'); assert.equal(U.x2.cp, 90);
    assert.equal(U.x3.side, 'R'); assert.equal(U.x3.frT, 'Custom F.E.'); assert.equal(U.x3.frFE, 0.16);
  });

  ctx.test('plantilla de operación anfibia conjunta', () => {
    const P = TP.LIST.jointAmph; assert.ok(P, 'existe');
    const op = ctx.W.blankOp('x'); TP.apply(op, 'jointAmph');
    assert.equal(op.opType, 'jointAmph'); assert.equal(op.turns.length, 4); assert.equal(op.turns[0].sim, false, 'la conformación no encadena bajas');
    assert.ok(op.turns.slice(1).every(t => t.sim === true)); assert.ok(op.sectors.some(s => /^Mar/.test(s.name)));
    assert.ok(op.ces.every(c => op.turns.some(t => t.ce === c.id)), 'cada evento crítico tiene su turno');
  });

  ctx.test('símbolo APP-6 por dimensión y escenarios de ejemplo válidos', () => {
    assert.ok(/<circle cx="30" cy="36" r="21"/.test(C.sym({ side: 'B', type: 'ship', ech: 'none' })), 'superficie propia: círculo');
    assert.ok(/A22 22 0 0 1/.test(C.sym({ side: 'B', type: 'fighter', ech: 'none' })), 'aire propio: semicírculo superior');
    assert.ok(/<polygon points="30,12 58,36 30,60 2,36"/.test(C.sym({ side: 'R', type: 'ship', ech: 'none' })), 'superficie hostil: rombo');
    assert.ok(/<rect x="5"/.test(C.sym({ side: 'B', type: 'infantry', ech: 'battalion' })), 'tierra propia: rectángulo');
    Object.keys(ctx.SC || {}).forEach(k => {
      const sc = ctx.SC[k]; if (!sc || typeof sc.build !== 'function') return;
      const op = sc.build();
      (op.orbat || []).forEach(u => { assert.ok(C.DIM[u.type], k + ': tipo ' + u.type); assert.ok(C.ECH_ALL.includes(u.ech), k + ': escalón ' + u.ech); });
    });
  });
};
