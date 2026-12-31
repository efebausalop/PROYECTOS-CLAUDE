/* ==========================================================================
   Plantillas de operaciones terrestres de nivel táctico (brigada / batallón)
   --------------------------------------------------------------------------
   Cada plantilla prepara el esqueleto de una confrontación: fases, sectores,
   métodos de confrontación, turnos, eventos críticos, criterios de selección,
   CCIR y supuestos tipo. Los contenidos son guías de partida (APP-28(B),
   FM 3-90, ATP 3-90.4, ATP 3-06): el EM los sustituye por los de su plan.
   ========================================================================== */
(function (global) {
  'use strict';
  const T = (m, label, title, time, ce) => ({ m, label, title, time, ce: ce || '' });
  const CE = (id, title, dc) => ({ id, title, step: '', dc: dc || '', dp: '', ccir: '', r: {}, cr: '' });
  const CRIT = [
    { id: 'C1', name: 'Masa en el punto decisivo', w: 3, q: '¿Consigue la COA la correlación de fuerzas mínima en el punto de contacto del esfuerzo principal?' },
    { id: 'C2', name: 'Riesgo / bajas', w: 3, q: '¿Se mantiene la potencia del esfuerzo principal por encima del umbral FFIR?' },
    { id: 'C3', name: 'Tiempo / ritmo', w: 2, q: '¿Se alcanzan las condiciones decisivas dentro de la ventana prevista?' },
    { id: 'C4', name: 'Flexibilidad', w: 2, q: '¿Dispone el comandante de reserva y de ramas frente a la COA enemiga más peligrosa?' },
    { id: 'C5', name: 'Simplicidad / C2', w: 1, q: '¿Es la COA sencilla de mandar y sincronizar?' }
  ];
  const CCIR = (pir1, pir2, eefi) => [
    { id: 'PIR-1', type: 'PIR', q: pir1, feeds: '', nai: '', st: 'OPEN' },
    { id: 'PIR-2', type: 'PIR', q: pir2, feeds: '', nai: '', st: 'OPEN' },
    { id: 'FFIR-1', type: 'FFIR', q: 'Potencia de combate del esfuerzo principal por debajo del umbral FFIR.', feeds: '', nai: '', st: 'OPEN' },
    { id: 'EEFI-1', type: 'EEFI', q: eefi, feeds: '', nai: '', st: 'OPEN' }
  ];
  const AS = (a1, a2) => [
    { id: 'A1', text: a1, fail: '', status: 'UNTESTED' },
    { id: 'A2', text: a2, fail: '', status: 'UNTESTED' }
  ];
  const M = (critical, belt, box, avenue) => ({ critical: !!critical, belt: !!belt, box: !!box, avenue: !!avenue });

  const LIST = {
    blank: { l: 'En blanco', d: 'Sin estructura previa. Para un planeamiento propio o para importarlo de un documento con la IA.',
      methods: M(1, 0, 0, 0), sectors: [['S1', 'Sector 1']], phases: [['F1', 'FASE 1', 'H → H+12', '']],
      turns: [T('critical', 'KEY EVENT 1', 'Evento crítico 1', 'H → H+12', 'CE1')], ces: [CE('CE1', 'Evento crítico 1')], tasks: ['hastyDef', 'hastyAtk'] },
    delibAtk: { l: 'Ataque deliberado', d: 'Aproximación, ruptura de obstáculos, asalto al objetivo y consolidación frente a una defensa preparada.',
      methods: M(1, 0, 1, 1), sectors: [['N', 'Eje NORTE'], ['S', 'Eje SUR'], ['OBJ', 'Objetivo']],
      phases: [['F1', 'FASE I · APROXIMACIÓN', 'H-6 → H', 'Avance hasta la LD/LC'], ['F2', 'FASE II · RUPTURA', 'H → H+3', 'Brecha en el cinturón de obstáculos'], ['F3', 'FASE III · ASALTO', 'H+3 → H+8', 'Conquista del objetivo'], ['F4', 'FASE IV · CONSOLIDACIÓN', 'H+8 → H+12', 'Reorganización y rechazo del contraataque']],
      turns: [T('avenue', 'SEGMENT 1', 'Aproximación hasta la LD/LC', 'H-6 → H'), T('box', 'BOX A', 'Ruptura del cinturón de obstáculos', 'H → H+3', 'CE1'), T('critical', 'KEY EVENT 1', 'Asalto al objetivo', 'H+3 → H+8', 'CE2'), T('critical', 'KEY EVENT 2', 'Contraataque enemigo y consolidación', 'H+8 → H+12', 'CE3')],
      ces: [CE('CE1', 'Ruptura del obstáculo', 'Brecha abierta'), CE('CE2', 'Asalto al objetivo', 'OBJ conquistado'), CE('CE3', 'Rechazo del contraataque enemigo', 'OBJ consolidado')],
      ccir: CCIR('¿Dónde y cuándo se empeña la reserva enemiga?', '¿Composición y profundidad del cinturón de obstáculos?', 'Eje del esfuerzo principal y punto de ruptura.'),
      as: AS('El enemigo defiende en posiciones preparadas con un cinturón de obstáculos completo.', 'Se dispone de superioridad de fuegos durante la ruptura.'), tasks: ['delibAtk', 'hastyAtk', 'hastyDef'] },
    areaDef: { l: 'Defensa de zona', d: 'Zona de seguridad, combate en las zonas de enfrentamiento (EA) de la zona principal y contraataque de la reserva.',
      methods: M(1, 1, 0, 0), sectors: [['SA', 'Zona de seguridad'], ['EA1', 'EA NORTE'], ['EA2', 'EA SUR']],
      phases: [['F1', 'FASE I · ZONA DE SEGURIDAD', 'H → H+6', 'Cobertura y desgaste'], ['F2', 'FASE II · ZONA PRINCIPAL', 'H+6 → H+18', 'Destrucción en las EA'], ['F3', 'FASE III · CONTRAATAQUE', 'H+18 → H+24', 'Restablecimiento']],
      turns: [T('belt', 'BELT 1', 'Combate en la zona de seguridad', 'H → H+6'), T('belt', 'BELT 2', 'Combate en las EA de la zona principal', 'H+6 → H+18', 'CE1'), T('critical', 'KEY EVENT 1', 'Penetración enemiga y empeño de la reserva', 'H+12 → H+18', 'CE2'), T('critical', 'KEY EVENT 2', 'Contraataque y restablecimiento del FEBA', 'H+18 → H+24', 'CE3')],
      ces: [CE('CE1', 'Destrucción del primer escalón en las EA', 'Primer escalón detenido'), CE('CE2', 'Empeño de la reserva', 'Penetración contenida'), CE('CE3', 'Contraataque', 'FEBA restablecido')],
      ccir: CCIR('¿Por qué avenida se empeña el esfuerzo principal enemigo?', '¿Cuándo se empeña su segundo escalón?', 'Posición y composición de la reserva propia.'),
      as: AS('El enemigo ataca con su esfuerzo principal por la avenida NORTE.', 'Hay tiempo suficiente para preparar posiciones y obstáculos.'), tasks: ['delibDef', 'hastyDef', 'screen', 'catk'] },
    mobDef: { l: 'Defensa móvil', d: 'Una fuerza de fijación canaliza al enemigo y una fuerza de golpe lo destruye en un área de destrucción.',
      methods: M(1, 1, 1, 0), sectors: [['FIX', 'Zona de fijación'], ['KZ', 'Área de destrucción'], ['RES', 'Retaguardia / reserva']],
      phases: [['F1', 'FASE I · CANALIZACIÓN', 'H → H+8', 'Fijación del enemigo'], ['F2', 'FASE II · GOLPE', 'H+8 → H+14', 'Destrucción en el área de destrucción'], ['F3', 'FASE III · EXPLOTACIÓN', 'H+14 → H+20', 'Restablecimiento']],
      turns: [T('belt', 'BELT 1', 'Fijación y canalización', 'H → H+8', 'CE1'), T('box', 'BOX A', 'Golpe en el área de destrucción', 'H+8 → H+14', 'CE2'), T('critical', 'KEY EVENT 1', 'Reacción del segundo escalón enemigo', 'H+14 → H+20', 'CE3')],
      ces: [CE('CE1', 'El enemigo entra en el área de destrucción', 'Enemigo canalizado'), CE('CE2', 'Golpe de la fuerza de choque', 'Enemigo destruido'), CE('CE3', 'Segundo escalón enemigo', 'Zona restablecida')],
      ccir: CCIR('¿Entra el esfuerzo principal enemigo en el área de destrucción?', '¿Dónde está el segundo escalón enemigo?', 'Situación de la fuerza de golpe.'),
      as: AS('La fuerza de fijación puede canalizar al enemigo sin quedar fijada.', 'La fuerza de golpe llega a tiempo al área de destrucción.'), tasks: ['delibDef', 'catk', 'hastyAtk'] },
    delay: { l: 'Acción retardadora', d: 'Retardo por líneas sucesivas, intercambiando terreno por tiempo sin quedar decisivamente empeñado.',
      methods: M(1, 1, 0, 0), sectors: [['N', 'Faja NORTE'], ['S', 'Faja SUR']],
      phases: [['F1', 'FASE I · PL ALFA', 'H → H+8', 'Retardo en la primera línea'], ['F2', 'FASE II · PL BRAVO', 'H+8 → H+16', 'Retardo en la segunda línea'], ['F3', 'FASE III · RELEVO', 'H+16 → H+24', 'Paso de escalón y entrega']],
      turns: [T('belt', 'BELT 1', 'Retardo en PL ALFA', 'H → H+8'), T('belt', 'BELT 2', 'Retardo en PL BRAVO', 'H+8 → H+16', 'CE1'), T('critical', 'KEY EVENT 1', 'Ruptura del contacto y paso de escalón', 'H+16 → H+24', 'CE2')],
      ces: [CE('CE1', 'Mantener PL BRAVO hasta H+16', 'Tiempo ganado'), CE('CE2', 'Ruptura del contacto y paso de escalón', 'Fuerza intacta')],
      ccir: CCIR('¿Intenta el enemigo envolver las posiciones de retardo?', '¿Ritmo de avance enemigo por faja?', 'Itinerarios de repliegue.'),
      as: AS('El enemigo no puede envolver por los flancos.', 'Los itinerarios de repliegue permanecen expeditos.'), tasks: ['delay', 'withdraw', 'screen', 'hastyDef'] },
    gap: { l: 'Paso de curso de agua', d: 'Paso de río disputado: asalto, cabeza de puente inicial, ampliación y ruptura.',
      methods: M(1, 0, 1, 0), sectors: [['XS1', 'Punto de paso 1'], ['XS2', 'Punto de paso 2'], ['BH', 'Cabeza de puente']],
      phases: [['F1', 'FASE I · ASALTO', 'H → H+4', 'Asalto a la orilla opuesta'], ['F2', 'FASE II · CABEZA DE PUENTE', 'H+4 → H+12', 'Línea de cabeza de puente'], ['F3', 'FASE III · RUPTURA', 'H+12 → H+24', 'Ruptura y continuación']],
      turns: [T('box', 'BOX A', 'Asalto en los puntos de paso', 'H → H+4', 'CE1'), T('critical', 'KEY EVENT 1', 'Contraataque contra la cabeza de puente', 'H+4 → H+12', 'CE2'), T('critical', 'KEY EVENT 2', 'Ruptura desde la cabeza de puente', 'H+12 → H+24', 'CE3')],
      ces: [CE('CE1', 'Asalto a la orilla opuesta', 'Orilla lejana asegurada'), CE('CE2', 'Rechazo del contraataque', 'Cabeza de puente mantenida'), CE('CE3', 'Ruptura', 'Continuación del ataque')],
      ccir: CCIR('¿Defiende el enemigo en la orilla o en profundidad?', '¿Dónde está su reserva móvil?', 'Puntos de paso elegidos.'),
      as: AS('Los puntos de paso permiten el tendido de puentes en menos de 4 horas.', 'Se mantiene la superioridad aérea local sobre los puntos de paso.'), tasks: ['gapX', 'hastyDef', 'hastyAtk'] },
    amph: { l: 'Asalto anfibio (componente terrestre)', d: 'Movimiento buque-costa, cabeza de playa, rechazo del contraataque y explotación hacia el objetivo de la fuerza.',
      methods: M(1, 0, 1, 1), sectors: [['B1', 'Playa 1'], ['B2', 'Playa 2'], ['INT', 'Interior / objetivo']],
      phases: [['F1', 'FASE I · BUQUE-COSTA', 'H → H+4', 'Asalto a las playas'], ['F2', 'FASE II · CABEZA DE PLAYA', 'H+4 → H+12', 'Línea de cabeza de playa'], ['F3', 'FASE III · EXPLOTACIÓN', 'H+12 → H+24', 'Objetivo de la fuerza']],
      turns: [T('box', 'BOX A', 'Asalto a las playas (Hora H)', 'H → H+4', 'CE1'), T('critical', 'KEY EVENT 1', 'Contraataque de la reserva móvil', 'H+4 → H+12', 'CE2'), T('avenue', 'SEGMENT 1', 'Explotación hacia el objetivo de la fuerza', 'H+12 → H+24', 'CE3')],
      ces: [CE('CE1', 'Asalto a las playas', 'Playas aseguradas'), CE('CE2', 'Rechazo del contraataque', 'Cabeza de playa mantenida'), CE('CE3', 'Conquista del objetivo de la fuerza', 'Objetivo asegurado')],
      ccir: CCIR('¿Defiende el enemigo en la línea de agua o en profundidad?', '¿Cuándo y por dónde contraataca su reserva móvil?', 'Playas y Hora H.'),
      as: AS('Se dispone de fuego naval de apoyo y de apoyo aéreo cercano hasta H+12.', 'El estado de la mar permite el movimiento buque-costa.'), tasks: ['amphAslt', 'hastyDef', 'hastyAtk', 'airAslt'] },
    jointAmph: { l: 'Operación anfibia conjunta (fuerza anfibia)', d: 'Conformación del área objetivo (componentes naval, aéreo y de operaciones especiales), movimiento buque-costa, cabeza de playa y establecimiento en tierra.',
      methods: M(1, 0, 1, 1), sectors: [['MAR', 'Mar — área de transporte y aproximación'], ['P1', 'Playa 1'], ['P2', 'Playa 2'], ['LZ', 'Zonas de aterrizaje de helicópteros'], ['INT', 'Interior / objetivo de la fuerza']],
      phases: [['F1', 'FASE I · CONFORMACIÓN', 'D-3 → D-1', 'Superioridad local aérea y marítima, limpieza de minas, operaciones especiales y fuegos de preparación'], ['F2', 'FASE II · MOVIMIENTO', 'D-1 → H', 'Tránsito y llegada de la fuerza anfibia al área de transporte'],
        ['F3', 'FASE III · ACCIÓN — ASALTO', 'H → H+12', 'Movimiento buque-costa (superficie y helitransportado) y cabeza de playa'], ['F4', 'FASE IV · ESTABLECIMIENTO EN TIERRA', 'H+12 → H+48', 'Objetivo de la fuerza y transferencia del mando a tierra']],
      turns: [Object.assign(T('critical', 'KEY EVENT 1', 'Conformación del área objetivo (minas, defensa de costa, OE)', 'D-3 → D-1', 'CE1'), { sim: false }), T('box', 'BOX A', 'Movimiento buque-costa y asalto a las playas (Hora H)', 'H → H+4', 'CE2'),
        T('critical', 'KEY EVENT 2', 'Contraataque contra la cabeza de playa', 'H+4 → H+12', 'CE3'), T('avenue', 'SEGMENT 1', 'Establecimiento en tierra y explotación', 'H+12 → H+48', 'CE4')],
      ces: [CE('CE1', 'Conformación del área objetivo', 'Superioridad local; vías de aproximación libres de minas'), CE('CE2', 'Asalto a las playas', 'Playas y zonas de aterrizaje aseguradas'), CE('CE3', 'Rechazo del contraataque', 'Cabeza de playa mantenida'), CE('CE4', 'Establecimiento en tierra', 'Objetivo de la fuerza; mando transferido a tierra')],
      ccir: CCIR('¿Dónde están y cuándo pueden actuar la defensa de costa, las minas y la amenaza aérea sobre el área de transporte?', '¿Cuándo y por dónde contraataca la reserva móvil enemiga?', 'Playas, zonas de aterrizaje, Hora H y área de transporte.'),
      as: AS('Se mantiene la superioridad aérea y marítima local durante el movimiento buque-costa.', 'El estado de la mar permite el empleo simultáneo de embarcaciones de desembarco y helicópteros.'), tasks: ['amphAslt', 'airAslt', 'screen', 'hastyDef', 'hastyAtk'] },
    urban: { l: 'Operación en zona urbana', d: 'Aislamiento, entrada (pie en la localidad), limpieza por sectores y transición.',
      methods: M(1, 0, 1, 0), sectors: [['ISO', 'Cordón exterior'], ['U1', 'Sector urbano 1'], ['U2', 'Sector urbano 2']],
      phases: [['F1', 'FASE I · AISLAMIENTO', 'D → D+1', 'Aislamiento de la localidad'], ['F2', 'FASE II · ENTRADA', 'D+1 → D+2', 'Pie en la localidad'], ['F3', 'FASE III · LIMPIEZA', 'D+2 → D+5', 'Limpieza por sectores'], ['F4', 'FASE IV · TRANSICIÓN', 'D+5 →', 'Estabilización']],
      turns: [T('critical', 'KEY EVENT 1', 'Aislamiento de la localidad', 'D → D+1', 'CE1'), T('box', 'BOX A', 'Entrada y pie en la localidad', 'D+1 → D+2', 'CE2'), T('box', 'BOX B', 'Limpieza del sector urbano', 'D+2 → D+5', 'CE3')],
      ces: [CE('CE1', 'Aislamiento completo', 'Localidad aislada'), CE('CE2', 'Pie en la localidad', 'Cabeza urbana asegurada'), CE('CE3', 'Limpieza', 'Sectores asegurados')],
      ccir: CCIR('¿Dónde están los puntos fuertes y los itinerarios subterráneos?', '¿Situación y movimientos de la población civil?', 'Puntos de entrada.'),
      as: AS('La población civil puede ser evacuada o protegida durante la entrada.', 'Las ROE permiten el empleo de fuegos indirectos en la periferia.'), tasks: ['urbanAtk', 'delibAtk', 'hastyDef', 'screen'] },
    airAslt: { l: 'Asalto aéreo', d: 'Cobertura de la ruta, asalto a las zonas de aterrizaje, defensa de la cabeza aérea y enlace con la fuerza terrestre.',
      methods: M(1, 0, 1, 1), sectors: [['LZ', 'Zonas de aterrizaje'], ['AH', 'Cabeza aérea'], ['LNK', 'Eje de enlace']],
      phases: [['F1', 'FASE I · ASALTO', 'H → H+3', 'Asalto a las LZ'], ['F2', 'FASE II · CABEZA AÉREA', 'H+3 → H+18', 'Defensa de la cabeza aérea'], ['F3', 'FASE III · ENLACE', 'H+18 → H+24', 'Enlace con la fuerza terrestre']],
      turns: [T('box', 'BOX A', 'Asalto a las zonas de aterrizaje', 'H → H+3', 'CE1'), T('critical', 'KEY EVENT 1', 'Contraataque enemigo contra la cabeza aérea', 'H+3 → H+18', 'CE2'), T('avenue', 'SEGMENT 1', 'Enlace con la fuerza terrestre', 'H+18 → H+24', 'CE3')],
      ces: [CE('CE1', 'Asalto a las LZ', 'LZ aseguradas'), CE('CE2', 'Defensa de la cabeza aérea', 'Cabeza aérea mantenida'), CE('CE3', 'Enlace', 'Enlace efectuado')],
      ccir: CCIR('¿Defensa antiaérea enemiga en la ruta y en las LZ?', '¿Tiempo de reacción de la reserva enemiga?', 'Rutas y LZ.'),
      as: AS('La supresión de la defensa antiaérea enemiga se completa antes de H.', 'La fuerza terrestre enlaza antes de H+24.'), tasks: ['airAslt', 'hastyDef', 'delibDef'] },
    mtc: { l: 'Movimiento para el contacto', d: 'Avance con vanguardia, combate de encuentro y ataque precipitado o rebase.',
      methods: M(1, 0, 0, 1), sectors: [['AX1', 'Eje 1'], ['AX2', 'Eje 2']],
      phases: [['F1', 'FASE I · AVANCE', 'H → H+6', 'Avance hasta el contacto'], ['F2', 'FASE II · ENCUENTRO', 'H+6 → H+10', 'Combate de encuentro'], ['F3', 'FASE III · ATAQUE', 'H+10 → H+16', 'Ataque precipitado o rebase']],
      turns: [T('avenue', 'SEGMENT 1', 'Avance de la vanguardia', 'H → H+6'), T('critical', 'KEY EVENT 1', 'Combate de encuentro', 'H+6 → H+10', 'CE1'), T('critical', 'KEY EVENT 2', 'Ataque precipitado o rebase', 'H+10 → H+16', 'CE2')],
      ces: [CE('CE1', 'Combate de encuentro', 'Iniciativa mantenida'), CE('CE2', 'Ataque precipitado', 'Enemigo destruido o rebasado')],
      ccir: CCIR('¿Dónde se produce el primer contacto?', '¿Entidad de la fuerza enemiga en contacto?', 'Eje principal.'),
      as: AS('El enemigo está en movimiento y no ha preparado posiciones.', 'La vanguardia puede fijar al enemigo hasta la llegada del grueso.'), tasks: ['meeting', 'hastyAtk', 'screen'] }
  };

  /* Aplica la plantilla sobre una operación en blanco. */
  function apply(op, key, name) {
    const P = LIST[key] || LIST.blank;
    op.opType = key;
    op.meta.title = name || P.l;
    op.sectors = P.sectors.map(s => ({ id: s[0], name: s[1] }));
    op.phases = P.phases.map(p => ({ id: p[0], n: p[1], t: p[2], me: '', dc: '', otg: '', d: p[3] }));
    op.turns = P.turns.map((x, i) => Object.assign({ id: 't' + (i + 1), sim: true }, x));
    op.ces = JSON.parse(JSON.stringify(P.ces || []));
    op.prep.methods = Object.assign({}, P.methods);
    op.prep.ceSel = op.ces.map(c => c.id);
    op.prep.assumptions = JSON.parse(JSON.stringify(P.as || []));
    op.inputs.criteria = key === 'blank' ? [] : JSON.parse(JSON.stringify(CRIT));
    if (P.ccir) op.reg.ccir = JSON.parse(JSON.stringify(P.ccir));
    op.ecoas = [
      { id: 'ECOA-1', name: 'ECOA 1 (MLCOA)', tag: 'MLCOA', lik: 60, text: '', bySector: {}, plan: {} },
      { id: 'ECOA-2', name: 'ECOA 2 (MDCOA)', tag: 'MDCOA', lik: 40, text: '', bySector: {}, plan: {} }
    ];
    op.coas = [{ id: 'COA-1', name: 'COA 1', stmt: '', plan: {} }, { id: 'COA-2', name: 'COA 2', stmt: '', plan: {} }];
    op.prep.coa = 'COA-1'; op.prep.acoa = 'ECOA-1';
    op.ui.planTurn = op.turns[0] ? op.turns[0].id : '';
    /* F-10: lo que pone la plantilla queda marcado (tpl) para distinguirlo de lo que se importa o escribe después */
    [op.sectors, op.phases, op.turns, op.ces, op.prep.assumptions, op.inputs.criteria, P.ccir ? op.reg.ccir : [], op.coas, op.ecoas].forEach(xs => xs.forEach(x => { x.tpl = true; }));
    return op;
  }

  /* ORBAT por texto: CSV / TSV / «;». Con cabecera, por nombre de columna;
     sin cabecera: id · bando · nombre · escalón · tipo · superior · F.E. o tipo F.E. · CP % · cometido. */
  const HDR = { id: 'id', side: 'side', bando: 'side', name: 'name', nombre: 'name', designacion: 'name', unidad: 'name', ech: 'ech', escalon: 'ech', echelon: 'ech', nivel: 'ech',
    type: 'type', tipo: 'type', funcion: 'type', p: 'p', parent: 'p', superior: 'p', dependencia: 'p', fe: 'fe', 'f.e.': 'fe', frt: 'frT', tipofe: 'frT', 'tipo_fe': 'frT',
    qty: 'frQ', cantidad: 'frQ', frq: 'frQ', cp: 'cp', potencia: 'cp', pers: 'pers', personal: 'pers', equip: 'equip', material: 'equip', role: 'role', cometido: 'role', mision: 'role', loc: 'loc', ubicacion: 'loc',
    comp: 'comp', componente: 'comp', component: 'comp', rel: 'rel', relacion: 'rel', relaciondemando: 'rel', mando: 'rel', command: 'rel', cmdrel: 'rel' };
  const ORDER = ['id', 'side', 'name', 'ech', 'type', 'p', 'fe', 'cp', 'role'];
  const tr = (s, v) => (global.WGUI && global.WGUI.t ? global.WGUI.t(s, v) : String(s).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m)));

  /* Normaliza filas de ORBAT de cualquier origen (IA, CSV, tablas): acepta la
     terminología española y OTAN, resuelve la superior por id o por nombre y
     avisa de todo lo que sustituye, en lugar de cambiarlo en silencio. */
  function normOrbat(rows, C, known) {
    const warn = [], units = [], ids = new Set(), has = v => v != null && String(v).trim() !== '';
    const kIds = new Set((known || []).map(u => u.id)), kName = {}; (known || []).forEach(u => { kName[C.nrm(u.name)] = kName[C.nrm(u.name)] || u.id; });
    const frKey = {}; Object.keys(C.FRMAP).forEach(k => { frKey[C.nrm(k)] = k; });
    (rows || []).forEach((r, i) => {
      if (!r || (!has(r.name) && !has(r.id))) return;
      let id = String(has(r.id) ? r.id : 'u' + i + '-' + Math.random().toString(36).slice(2, 6)).trim(); while (ids.has(id)) id += '_'; ids.add(id);
      const name = String(has(r.name) ? r.name : id), W = (s, v) => warn.push(name + ': ' + tr(s, v));
      let side = C.normSide(r.side); if (!side) { if (has(r.side)) W('bando «{s}» no reconocido → azul', { s: r.side }); side = 'B'; }
      /* sin dato o sin reconocer: «sin determinar» y «sin escalón», nunca infantería ni batallón por defecto */
      let type = C.normType(r.type); if (!type) { if (has(r.type)) W('tipo «{s}» no reconocido → sin determinar', { s: r.type }); type = 'unk'; }
      let ech = C.normEch(r.ech); if (!ech) { if (has(r.ech)) W('escalón «{s}» no reconocido → sin escalón', { s: r.ech }); ech = 'none'; }
      const comp = C.normComp(r.comp) || ''; if (has(r.comp) && !comp) W('componente «{s}» no reconocido', { s: r.comp });
      const rel = C.normRel(r.rel) || ''; if (has(r.rel) && !rel) W('relación de mando «{s}» no reconocida', { s: r.rel });
      const num = v => parseFloat(String(v).replace(',', '.'));
      const relFrom = rel === 'seg' ? (C.relFrom(r.rel) || String(r.relFrom || r.from || '').trim()) : '';
      const relTo = rel === 'seg' ? (C.relTo(r.rel) || String(r.relTo || r.to || '').trim()) : ''; /* S-7 */
      if (rel === 'seg' && !relFrom && !relTo && /segregad[ao]s?\s+\S/i.test(String(r.rel))) W('relación «{s}»: no se ha podido leer el origen ni el destino', { s: r.rel });
      const u = { id, p: has(r.p) ? String(r.p).trim() : null, side, name, type, ech, comp, rel, relFrom, relTo, pers: String(r.pers || ''), equip: String(r.equip || ''), role: String(r.role || ''),
        frT: '', frQ: has(r.frQ) ? (num(r.frQ) || 1) : 1, frFE: has(r.frFE) ? (num(r.frFE) || 0) : 0, cp: has(r.cp) ? Math.max(0, Math.min(100, isNaN(num(r.cp)) ? 100 : num(r.cp))) : 100, loc: String(r.loc || '') };
      /* F.E.: número → personalizado; tipo del catálogo (exacto o sin distinguir mayúsculas); tipo desconocido con valor → personalizado */
      const fe = has(r.fe) ? String(r.fe).trim() : '', fT = has(r.frT) ? String(r.frT).trim() : '';
      if (fe && /^[\d.,\s]+$/.test(fe) && !isNaN(num(fe))) { u.frT = 'Custom F.E.'; u.frFE = num(fe); }
      const want = fT || (u.frT ? '' : fe);
      if (want) {
        const k = C.FRMAP[want] != null ? want : frKey[C.nrm(want)] || frKey[C.nrm(want).replace(/^(marfor|us|usa|nato|otan|soviet|sovietico|russian|ruso|tryzub)\b\s*[:\-/]?\s*/, '')];
        if (k) u.frT = k;
        else if (u.frFE > 0) { u.frT = 'Custom F.E.'; W('tipo F.E. «{s}» fuera de catálogo: se usa el F.E. indicado ({v})', { s: want, v: u.frFE }); }
        else W('tipo F.E. «{s}» fuera de catálogo: la unidad queda sin F.E. y no combate en el motor', { s: want });
      } else if (!u.frT && u.frFE > 0) u.frT = 'Custom F.E.';
      if (u.frT === 'Custom F.E.' && !(u.frFE > 0)) W('F.E. personalizado sin valor: la unidad no combate en el motor', {});
      units.push(u);
    });
    const byName = Object.assign({}, kName); units.forEach(u => { byName[C.nrm(u.name)] = u.id; });
    units.forEach(u => { if (!u.p) return; if ((ids.has(u.p) || kIds.has(u.p)) && u.p !== u.id) return; const k = byName[C.nrm(u.p)];
      if (k && k !== u.id) u.p = k; else { warn.push(u.name + ': ' + tr('superior «{s}» no encontrada → nivel superior', { s: u.p })); u.p = null; } });
    return { units, warn };
  }

  function parseOrbat(text, C) {
    const lines = String(text || '').split(/\r?\n/).map(s => s.trim()).filter(s => s && !/^#/.test(s));
    if (!lines.length) return { units: [], warn: [] };
    const sep = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : ',';
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '');
    let cols = ORDER, start = 0;
    const first = lines[0].split(sep).map(norm);
    if (first.filter(h => HDR[h]).length >= 2) { cols = first.map(h => HDR[h] || ''); start = 1; }
    const rows = [];
    for (let i = start; i < lines.length; i++) {
      const v = lines[i].split(sep).map(s => s.trim()), r = {};
      cols.forEach((k, j) => { if (k && v[j] != null && v[j] !== '') r[k] = v[j]; });
      if (!r.name && !r.id) continue;
      if (!r.id) r.id = 'u' + i + '-' + Math.random().toString(36).slice(2, 6);
      rows.push(r);
    }
    return normOrbat(rows, C);
  }

  /* ---------- texto de documentos importados (F-8, F-9) ----------
     Pasa a texto el HTML de un .docx (mammoth.convertToHtml) o el XML de una
     diapositiva .pptx conservando las tablas: una fila por línea y las columnas
     separadas por « | ». Los saltos dentro de una celda se escriben «; » para
     que cada fila siga en una línea; fuera de las tablas, como salto de línea.
     Cuenta las imágenes, que no se pueden leer como texto. */
  const ENT = { nbsp: ' ', lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' };
  const dec = x => x.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, k) => k[0] === '#' ? String.fromCharCode(k[1] === 'x' || k[1] === 'X' ? parseInt(k.slice(2), 16) : +k.slice(1)) : ENT[k.toLowerCase()] != null ? ENT[k.toLowerCase()] : m);
  function markupToText(src, M, onlyIn, sep) {
    const out = [], st = []; let para = '', inT = 0, imgs = 0;
    const top = () => st[st.length - 1], cell = () => (top() ? top().cell : null);
    const flush = () => { const x = para.split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n'); if (x) out.push(x); para = ''; };
    const add = x => { const c = cell(); if (c) c[c.length - 1] += x; else para += x; };
    const block = () => { const c = cell(); if (c) { if (c[c.length - 1].trim()) c.push(''); } else flush(); };
    String(src || '').split(/(<[^>]*>)/).forEach(tk => {
      if (!tk) return;
      if (tk[0] !== '<') { if (!onlyIn || inT) add(dec(tk)); return; }
      const m = /^<\s*(\/?)\s*([\w:.-]+)/.exec(tk); if (!m) return;
      const role = M[m[2].toLowerCase()], end = !!m[1], self = /\/\s*>$/.test(tk); if (!role) return;
      const T = top();
      if (role === 'text') { if (!end && !self) inT++; else if (end) inT = Math.max(0, inT - 1); }
      else if (role === 'br') { const c = cell(); if (c) { if (c[c.length - 1].trim()) c.push(''); } else para += '\n'; }
      else if (role === 'block') block();
      else if (role === 'li') { block(); if (!end && !cell()) para = '- '; }
      else if (role === 'img') { if (!end) { imgs++; add(' [imagen] '); } }
      else if (role === 'table') {
        if (!end) { if (!cell()) flush(); st.push({ rows: [], row: null, cell: null }); return; }
        const X = st.pop(); if (!X) return; const lines = X.rows.map(r => r.join(' | '));
        if (st.length) add(lines.join(' // ')); else if (lines.length) out.push(lines.join('\n'));
      }
      else if (role === 'row' && T) { if (!end) T.row = []; else { if (T.row && T.row.some(Boolean)) T.rows.push(T.row); T.row = null; } }
      else if (role === 'cell' && T) { if (!end) T.cell = ['']; else { if (T.row && T.cell) T.row.push(T.cell.map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean).join('; ')); T.cell = null; } }
    });
    flush();
    return { text: out.join(sep), imgs };
  }
  const HTML_M = { table: 'table', tr: 'row', td: 'cell', th: 'cell', p: 'block', div: 'block', h1: 'block', h2: 'block', h3: 'block', h4: 'block', h5: 'block', h6: 'block', li: 'li', br: 'br', img: 'img' };
  const PPTX_M = { 'a:tbl': 'table', 'a:tr': 'row', 'a:tc': 'cell', 'a:p': 'block', 'a:br': 'br', 'a:t': 'text', 'p:pic': 'img' };
  const docHtmlToText = html => markupToText(html, HTML_M, false, '\n\n');
  const pptxXmlToText = xml => markupToText(xml, PPTX_M, true, '\n');

  /* F-10: listas de la operación que una plantilla rellena, con la sección donde se editan */
  const TPL_KINDS = [['sectors', 'Sectores / corredores / fajas', 'inputs', o => o.sectors], ['phases', 'Fases de la operación', 'inputs', o => o.phases],
    ['turns', 'Turnos y métodos', 'wargame', o => o.turns], ['ces', 'Eventos críticos', 'prep', o => o.ces], ['criteria', 'Criterios', 'inputs', o => o.inputs.criteria],
    ['ccir', 'CCIR', 'reg', o => o.reg.ccir], ['as', 'Supuestos', 'prep', o => o.prep.assumptions], ['coas', 'COA propias', 'inputs', o => o.coas], ['ecoas', 'COA enemigas (IPOE)', 'inputs', o => o.ecoas]];
  /* Retira de una lista los elementos de plantilla y limpia lo que los cita. Devuelve los id retirados. */
  function dropTemplate(o, kind, only) {
    const K = TPL_KINDS.find(k => k[0] === kind); if (!K) return [];
    const pick = x => x.tpl && (!only || only.has(x.id)); /* S-1: sólo los elegidos */
    const xs = K[3](o), gone = xs.filter(pick), ids = new Set(gone.map(x => x.id)); if (!gone.length) return [];
    const keep = xs.filter(x => !pick(x)); xs.length = 0; keep.forEach(x => xs.push(x));
    if (kind === 'turns') { o.coas.forEach(c => ids.forEach(id => { delete c.plan[id]; })); o.ecoas.forEach(e => [e.plan || {}].concat((e.pairs || []).map(p => p.plan || {})).forEach(pl => ids.forEach(id => { delete pl[id]; })));
      Object.values(o.games || {}).forEach(g => ids.forEach(id => { delete g.turns[id]; })); if (ids.has(o.ui.planTurn)) o.ui.planTurn = o.turns[0] ? o.turns[0].id : ''; o.ui.wgTurn = 0; }
    if (kind === 'phases') { o.turns.forEach(x => { if (ids.has(x.phase)) x.phase = ''; }); o.ces.forEach(x => { if (ids.has(x.step)) x.step = ''; }); }
    if (kind === 'ces') { o.turns.forEach(x => { if (ids.has(x.ce)) x.ce = ''; }); o.prep.ceSel = o.prep.ceSel.filter(id => !ids.has(id)); }
    if (kind === 'coas' || kind === 'ecoas') { const j = kind === 'coas' ? 0 : 1; Object.keys(o.games || {}).forEach(k => { if (ids.has(k.split('|')[j])) delete o.games[k]; });
      if (kind === 'coas' && ids.has(o.prep.coa)) o.prep.coa = o.coas[0] ? o.coas[0].id : ''; if (kind === 'ecoas' && ids.has(o.prep.acoa)) o.prep.acoa = o.ecoas[0] ? o.ecoas[0].id : ''; }
    return [...ids];
  }

  /* R-1: al combinar por partes, retirar lo que queda de la plantilla sólo viene marcado donde no se pierden datos
     que lleguen en partes siguientes (criterios y CCIR). Sectores, fases, turnos y demás se retiran al final, a mano. */
  const DROP_DEFAULT = { criteria: true, ccir: true };
  const dropDefault = kind => !!DROP_DEFAULT[kind];
  /* Lo que queda de la plantilla, por lista: [[kind, etiqueta, elementos]] */
  const templateLeft = o => TPL_KINDS.map(k => [k[0], k[1], k[3](o).filter(x => x.tpl)]).filter(x => x[2].length);
  /* S-1: sel = ['kind:id', …] elegidos; sin sel, todo lo que queda de la plantilla */
  const dropAllTemplate = (o, sel) => { const S = sel ? new Set(sel) : null;
    return templateLeft(o).reduce((a, x) => { const only = S ? new Set(x[2].filter(y => S.has(x[0] + ':' + y.id)).map(y => y.id)) : null;
      return only && !only.size ? a : a.concat(dropTemplate(o, x[0], only).map(id => x[0] + ':' + id)); }, []); };
  /* S-1: qué elementos de la plantilla usa algo propio (turnos, planes, registros): { 'kind:id': 'motivo' } */
  function templateUse(o) {
    const U = {}, add = (k, id, why) => { if (id) { const key = k + ':' + id; U[key] = U[key] ? (U[key].includes(why) ? U[key] : U[key] + ', ' + why) : why; } };
    const own = o.turns.filter(x => !x.tpl);
    (o.coas || []).forEach(c => Object.keys(c.plan || {}).forEach(tid => { const eng = (c.plan[tid] || {}).eng || [];
      eng.forEach(e => add('sectors', e.sector, 'planes')); if (eng.length) add('turns', tid, 'planes'); }));
    (o.coas || []).forEach(c => { if (((c.org || []).length) || Object.values(c.plan || {}).some(p => (p.eng || []).length)) add('coas', c.id, 'planes'); });
    (o.ecoas || []).forEach(e => [e.plan || {}].concat((e.pairs || []).map(p => p.plan || {})).forEach(pl => Object.keys(pl).forEach(tid => { const pc = (pl[tid] || {}).place || [];
      pc.forEach(p => add('sectors', p.sector, 'despliegues')); if (pc.length) { add('turns', tid, 'despliegues'); add('ecoas', e.id, 'despliegues'); } })));
    Object.values(o.games || {}).forEach(g => Object.keys(g.turns || {}).forEach(tid => { const gt = g.turns[tid] || {}; if (gt.res || (gt.fx || []).length || gt.dp) add('turns', tid, 'confrontación'); if (gt.ccir) add('ccir', gt.ccir, 'confrontación'); }));
    own.forEach(x => { add('ces', x.ce, 'turnos'); add('phases', x.phase, 'turnos'); });
    (o.ces || []).filter(c => !c.tpl).forEach(c => { add('phases', c.step, 'eventos críticos'); add('ccir', c.ccir, 'eventos críticos'); });
    ((o.reg || {}).dp || []).forEach(d => String(d.ccir || '').split(/[,;]\s*/).forEach(id => add('ccir', id.trim(), 'DP')));
    return U;
  }

  /* T-4: en «Retirar plantilla» viene marcado lo que nada usa, salvo los sectores: el terreno se conserva aunque ningún plan
     combata en él (en una anfibia, el mar). Devuelve las claves 'kind:id' que se proponen retirar. */
  const KEEP_KINDS = { sectors: true };
  const keepKind = k => !!KEEP_KINDS[k];
  const dropSuggest = o => { const use = templateUse(o);
    return templateLeft(o).reduce((a, x) => keepKind(x[0]) ? a : a.concat(x[2].map(y => x[0] + ':' + y.id).filter(k => !use[k])), []); };
  global.WGTemplates = { LIST, apply, parseOrbat, normOrbat, docHtmlToText, pptxXmlToText, TPL_KINDS, dropTemplate, dropDefault, templateLeft, dropAllTemplate, templateUse, dropSuggest, keepKind };
})(typeof window !== 'undefined' ? window : globalThis);
