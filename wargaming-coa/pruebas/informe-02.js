/* Prueba en el navegador de las correcciones del informe 02 (docs/coordinacion/informe-02-v0.3.3.md) y de las
   decisiones del usuario (decisiones-01.md). Datos FICTICIOS: ningún dato procede del ejercicio.
   R-1 retirar plantilla por partes · R-2 bandeja «sin situar» · R-3 rótulos dentro del plano · R-4 términos ·
   «segregada» · F-6 fijar con condición · F-5 organización operativa · F-15 F.E. supuestos · F-7 apoyo por fase ·
   R-5 efectos explicados en la exposición · R-6 porcentajes «> 99 %».
   node pruebas/informe-02.js (necesita Playwright). */
'use strict';
const { open } = require('./lib');
const PART1 = { sectors: [{ id: 'P1', name: 'Playa ficticia 1' }], notes: ['Parte 1 ficticia'] };
const PART2 = { sectors: [{ id: 'P2', name: 'Playa ficticia 2' }],
  cm: ['Línea de cabeza de playa de la agrupación norte', 'Medida ficticia con un nombre muy largo número uno', 'Medida ficticia con un nombre muy largo número dos',
    'Medida ficticia tres', 'Medida ficticia cuatro', 'Medida ficticia cinco', 'Medida ficticia seis', 'Medida ficticia siete', 'Medida ficticia ocho', 'Medida ficticia nueve'],
  orbat: [{ id: 'X1', side: 'Azul', name: 'PLM X', ech: 'S/GT', type: 'EM / PLM', comp: 'ET' },
    { id: 'X2', p: 'X1', side: 'Azul', name: 'Cía ficticia', ech: 'Cía', type: 'Infantería de Marina', rel: 'Segregada de 2.º BIM ficticio', frT: 'Custom F.E.', frFE: 0.3 },
    { id: 'X3', side: 'Azul', name: 'Escolta ficticia', ech: 'Sin escalón', type: 'Escolta naval', comp: 'Armada' },
    { id: 'Y1', side: 'Rojo', name: 'Bn rojo ficticio', ech: 'Bon', type: 'Mecanizada', frT: 'Custom F.E.', frFE: 0.5 }],
  reg: { nai: [{ id: 'NAI-5', loc: '', ind: 'Movimiento', time: 'H → H+6' }] }, notes: ['Parte 2 ficticia'] };

(async () => {
  const { b, p, errors, act } = await open();
  const out = {};
  await act.go('inputs'); await act.click('[data-a="uitab"][data-t="op"]'); await act.click('[data-a="newOpWiz"]');
  await act.click('[data-a="wizK"][data-k="jointAmph"]'); await act.fill('[data-live="wizName"]', 'Prueba informe 02'); await act.click('[data-a="wizGo"]');
  const tplSectors = await p.evaluate(() => WGUI.op().sectors.map(x => x.id));
  /* R-1: dos partes en modo combinar; nada de la plantilla se retira hasta el final */
  for (const [i, part] of [[1, PART1], [2, PART2]]) {
    await act.go('ai'); await act.click('[data-a="aiOpen"][data-k="doc"]');
    await act.fill('#mbox textarea', 'DOCUMENTO FICTICIO, parte ' + i); await p.locator('[data-ch="aiMerge"]').check();
    await act.click('[data-a="aiManual"]'); await act.fill('[data-live="aiPaste"]', JSON.stringify(part)); await act.click('[data-a="aiParse"]');
    out['parte' + i] = await p.evaluate(() => WGAI.cur.res.items.filter(x => /^tplx/.test(x.k)).map(x => [x.k, x.on]));
    await act.click('[data-a="aiApply"]');
  }
  out.sectoresTrasParte2 = await p.evaluate(() => WGUI.op().sectors.map(x => x.id));
  out.plantillaRetenida = tplSectors.every(id => out.sectoresTrasParte2.includes(id));
  await act.go('ai'); out.botonRetirar = await p.locator('[data-a="tplDrop"]').count();
  await act.click('[data-a="tplDrop"]'); await act.click('[data-a="myes"]');
  out.sectoresFinal = await p.evaluate(() => WGUI.op().sectors.map(x => x.id));
  /* R-4 y «segregada» */
  out.orbat = await p.evaluate(() => WGUI.op().orbat.map(u => [u.id, u.ech, u.type, u.comp, u.rel, u.relFrom].join('|')));
  await act.go('orbat'); out.segTag = await p.locator('.row-u .tag.info', { hasText: 'SEG' }).first().innerText().catch(() => '');
  out.supuesto = await p.locator('.row-u .fe.sup').count();
  /* F-6, F-5, F-7, R-5, R-6 sobre una operación ficticia mínima montada con el modelo de la app */
  await p.evaluate(() => {
    const o = WGUI.op();
    o.sectors = [{ id: 'S1', name: 'Sector 1' }, { id: 'S2', name: 'Sector 2' }];
    o.orbat.push({ id: 'b1', side: 'B', name: 'Cía A ficticia', type: 'infantry', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.3, cp: 100 },
      { id: 'b2', side: 'B', name: 'Cía B ficticia', type: 'infantry', ech: 'company', frT: 'Infantry Bn (M2)', frQ: 0.33, cp: 100 },
      { id: 'r9', side: 'R', name: 'Cía R ficticia', type: 'mech', ech: 'company', frT: 'Custom F.E.', frQ: 1, frFE: 0.05, cp: 100 });
    o.turns = [{ id: 'q1', m: 'critical', label: 'KEY EVENT 1', title: 'Fijar y atacar (ficticio)', time: 'H → H+6', ce: '', sim: true },
      { id: 'q2', m: 'critical', label: 'KEY EVENT 2', title: 'Conformación (ficticio)', time: 'H+6 → H+12', ce: '', sim: false }];
    o.prep.methods = { critical: true, belt: false, box: false, avenue: false };
    o.phases = [{ id: 'F1', n: 'Movimiento', t: 'H → H+12', me: '', dc: '', otg: '', d: '', supported: 'X3', supporting: ['X1'] }];
    /* «Retirar plantilla» quitó también las LA y LAE de plantilla: se crean las ficticias */
    if (!o.coas.length) o.coas.push({ id: 'LA-1', name: 'LA 1 ficticia', stmt: '', plan: {} });
    if (!o.ecoas.length) o.ecoas.push({ id: 'LAE-1', name: 'LAE 1 ficticia', tag: 'MLCOA', lik: 100, text: '', bySector: {}, plan: {} });
    const c = o.coas[0];
    c.org = [{ id: 'G1', name: 'Agrupación Norte', role: 'me', parts: [{ u: 'b2', pct: 100 }] }];
    c.plan = { q1: { a: '', eng: [
      { id: 'ef', sector: 'S1', label: 'Fijar Bn rojo', task: 'fix', me: false, units: [{ u: 'b1', pct: 100 }], cond: { what: 'no abandona la zona X', ent: 'Y1', where: 'zona X', win: 'H → H+6' } },
      { id: 'ea', sector: 'S2', label: 'Ataque ficticio', task: 'hastyAtk', me: true, units: [{ u: 'g:G1', pct: 100 }] }] } };
    const e = o.ecoas[0]; e.plan = { q1: { pre: '', r: 'Reacción ficticia', place: [{ u: 'Y1', sector: 'S1', pct: 100 }, { u: 'r9', sector: 'S2', pct: 100 }] } };
    o.prep.coa = c.id; o.prep.acoa = e.id;
    const g = WGModel.game(o, null, true); g.turns.q2 = { fx: [{ txt: 'Control del mar', st: 'ok' }, { txt: 'Superioridad aérea local', st: 'part' }], res: 'PARTIAL SUCCESS' };
    WGModel.ensure(o); WGUI.save(true); WGUI.render();
  });
  /* R-2 y R-3: plano con medidas largas y una NAI sin lugar */
  await act.go('plano');
  const tray = await p.evaluate(() => { const svg = document.querySelector('.pl-svg'), vb = svg.viewBox.baseVal, chips = svg.querySelectorAll('.pl-chip').length;
    const out = [...svg.querySelectorAll('text')].filter(t => !t.closest('g[transform]')).filter(t => { const bb = t.getBBox(); return bb.width && (bb.x < -1 || bb.x + bb.width > vb.width + 1); }).map(t => t.textContent);
    const first = svg.querySelector('.pl-chip.nai') ? [...svg.querySelectorAll('.pl-chip')].indexOf(svg.querySelector('.pl-chip.nai')) : -1;
    return { chips, fuera: out, naiPrimera: first }; });
  out.bandeja = tray;
  out.sinSituar = await p.evaluate(() => { const o = WGUI.op(); return o.cm.length; });
  await act.go('plans');
  out.planCondCampos = await p.locator('[data-b$=".cond.what"]').count();
  out.planAgrupacion = await p.locator('option[value="g:G1"]').count();
  await act.go('wargame'); await act.click('[data-a="wgTurn"][data-i="0"]');
  out.cabeceraApoyo = await p.locator('#main h3 + p').first().innerText();
  out.selectorCumplido = await p.locator('[data-b="turns.q1.cv.ef"]').count();
  out.pendiente = await p.evaluate(() => { const o = WGUI.op(); const P = WGUI.pathFor(WGUI.coa(), WGUI.ecoa(), WGUI.game()); return P.turns[0].results.find(r => r.x.eng.id === 'ef').adj.outcome; });
  await p.selectOption('[data-b="turns.q1.cv.ef"]', 'SI'); await p.waitForTimeout(150);
  out.trasCumplido = await p.evaluate(() => { const P = WGUI.pathFor(WGUI.coa(), WGUI.ecoa(), WGUI.game()); return P.turns[0].results.find(r => r.x.eng.id === 'ef').adj.outcome; });
  await act.go('brief');
  const brief = await p.locator('#main').innerText();
  out.exposicion = { efectos: /Control del mar: Logrado/.test(brief) && /Superioridad aérea local: Parcial/.test(brief), organizacion: /Agrupación Norte/.test(brief),
    apoyo: /Relaciones de apoyo por fase/i.test(brief), supuestos: /F\.E\. supuestos/i.test(brief), fijar: /Fijar.*Cumplido/s.test(brief), cien: (brief.match(/(^|[^>\d])100 %/gm) || []).length };
  out.r6 = await p.evaluate(() => [WGUI.pct(0.995), WGUI.pct(0.004), WGUI.pct(1)]);
  out.errores = errors;
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
