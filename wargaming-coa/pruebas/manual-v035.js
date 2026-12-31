/* Capturas del manual v0.3.5 con una operación FICTICIA (ningún dato real):
   F-5 organización operativa por LA · F-7 mando apoyado y mandos que apoyan por fase · S-4 fase del turno ·
   F-6/S-5 «Fijar» con condición valorada por el árbitro (sin barra de probabilidades) · S-6 nombre de la agrupación ·
   F-15 F.E. supuestos y por analogía · S-7 «segregada a…».
   Cada captura se recorta al contenido (informe 03 §4: sin franjas en blanco).
   node pruebas/manual-v035.js (necesita Playwright).
   Escribe docs/img/org.jpg, org-plan.jpg, apoyo.jpg, apoyo-turno.jpg, fijar.jpg, supuesto.jpg y supuesto-ed.jpg. */
'use strict';
const path = require('path');
const { open, ROOT } = require('./lib');
const IMG = path.join(ROOT, 'docs/img');
(async () => {
  const { b, p, errors, act } = await open('index.html', { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 });
  const shot = (f, sel) => (sel ? p.locator(sel).first() : p).screenshot({ path: path.join(IMG, f), type: 'jpeg', quality: 72 });
  /* recorte desde el elemento «from» hasta el borde inferior del elemento «to» (selectores dentro de «sel») */
  const clip = async (f, sel, from, to, pad) => { const box = await p.evaluate(([sel, from, to, pad]) => { const c = document.querySelector(sel), a = c.getBoundingClientRect();
    const f = from ? c.querySelector(from).getBoundingClientRect() : a, L = to ? [...c.querySelectorAll(to)] : [c], z = L[L.length - 1].getBoundingClientRect();
    return { x: a.left + scrollX, y: f.top + scrollY - pad, width: a.width, height: z.bottom - f.top + 2 * pad }; }, [sel, from, to, pad || 6]);
    await p.screenshot({ path: path.join(IMG, f), type: 'jpeg', quality: 72, clip: box, fullPage: true }); };
  await p.addStyleTag({ content: '.toast{display:none!important}' }).catch(() => {});
  await act.go('inputs'); await act.click('[data-a="uitab"][data-t="op"]'); await act.click('[data-a="newOpWiz"]');
  await act.click('[data-a="wizK"][data-k="jointAmph"]'); await act.fill('[data-live="wizName"]', 'Op. EJEMPLO (ficticia)'); await act.click('[data-a="wizGo"]');
  await p.evaluate(() => {
    const o = WGUI.op(), t2 = o.turns[1].id;
    o.orbat = [
      { id: 'FA', side: 'B', name: 'Fuerza anfibia (FICT)', type: 'hq', ech: 'none', comp: 'joint', rel: '', cp: 100 },
      { id: 'GA', p: 'FA', side: 'B', name: 'Grupo anfibio (FICT)', type: 'ship', ech: 'none', comp: 'maritime', rel: 'opcon', cp: 100 },
      { id: 'FD', p: 'FA', side: 'B', name: 'Fuerza de desembarco (FICT)', type: 'hq', ech: 'brigade', comp: 'amphibious', rel: 'opcon', cp: 100 },
      { id: 'B1', p: 'FD', side: 'B', name: 'Batallón de desembarco 1', type: 'amphibious', ech: 'battalion', comp: 'amphibious', rel: 'opcon', frT: 'Infantry Bn (Light)', frQ: 1, cp: 100 },
      { id: 'B2', p: 'FD', side: 'B', name: 'Batallón de desembarco 2', type: 'amphibious', ech: 'battalion', comp: 'amphibious', rel: 'opcon', frT: 'Infantry Bn (Light)', frQ: 1, cp: 100 },
      { id: 'CC', p: 'FD', side: 'B', name: 'Compañía de carros (FICT)', type: 'armor', ech: 'company', comp: 'amphibious', rel: 'seg', relFrom: 'Bon. de carros ficticio', frT: 'Custom F.E.', frFE: 0.45, frQ: 1, cp: 100 },
      { id: 'SZ', p: 'FD', side: 'B', name: 'Sección de zapadores (FICT)', type: 'engineer', ech: 'platoon', comp: 'amphibious', rel: 'seg', relTo: 'Agrupación Norte', cp: 100 },
      { id: 'R1', side: 'R', name: 'Compañía mecanizada roja', type: 'mech', ech: 'company', frT: 'Custom F.E.', frFE: 0.15, frQ: 1, cp: 100 },
      { id: 'R2', side: 'R', name: 'Batallón de reserva rojo', type: 'mech', ech: 'battalion', frT: 'Custom F.E.', frFE: 0.6, frQ: 1, cp: 100 }];
    o.coas = [{ id: 'COA-1', name: 'LA 1 — playa 1', stmt: 'Esfuerzo principal en la playa 1; se fija la reserva roja en el interior.',
      org: [{ id: 'G1', name: 'Agrupación Norte', role: 'me', parts: [{ u: 'B1', pct: 100 }, { u: 'CC', pct: 50 }] },
        { id: 'G2', name: 'Agrupación Sur', role: 'se', parts: [{ u: 'B2', pct: 70 }, { u: 'CC', pct: 50 }] },
        { id: 'G3', name: 'Reserva', role: 'res', parts: [{ u: 'B2', pct: 30 }] }],
      plan: { [t2]: { a: 'Asalto a la playa 1 y fijación de la reserva roja', eng: [
        { id: 'e1', sector: 'P1', label: 'Asalto a P1', task: 'amphAslt', me: true, units: [{ u: 'g:G1', pct: 100 }], mods: {} },
        { id: 'e2', sector: 'INT', label: 'Fijar la reserva roja', task: 'fix', me: false, units: [{ u: 'g:G2', pct: 100 }], mods: {},
          cond: { what: 'no puede reforzar la playa 1', ent: 'R2', where: 'zona de reunión X', win: 'H → H+6' } }] } } }];
    o.ecoas = [{ id: 'ECOA-1', name: 'LAE 1 — defensa en la playa', tag: 'MLCOA', lik: 100, text: '', bySector: {},
      plan: { [t2]: { pre: '', r: 'La reserva intenta moverse hacia la playa 1', place: [{ u: 'R1', sector: 'P1', pct: 100 }, { u: 'R2', sector: 'INT', pct: 100 }] } } }];
    o.phases.forEach((ph, i) => { ph.supported = i < 2 ? 'GA' : 'FD'; ph.supporting = i < 2 ? ['FD'] : ['GA']; });
    o.prep.coa = 'COA-1'; o.prep.acoa = 'ECOA-1'; o.ui.planTurn = t2; o.ui.wgTurn = 1; o.ui.cell = 'white'; o.ui.selU = 'CC'; o.ui.open = { FA: 1, FD: 1 };
    const g = WGUI.game(true); g.turns[t2] = Object.assign(g.turns[t2] || {}, { cv: { e2: 'PARCIAL' } });
    WGUI.save(true); WGUI.render();
  });
  await p.addStyleTag({ content: '.toast{display:none!important} #top{position:static!important}' });
  /* F-5: organización operativa (Datos de planeamiento › Pasos 1–3 y COA propias) */
  await act.go('inputs'); await act.click('[data-a="uitab"][data-t="s13"]');
  await clip('org.jpg', '.itembox:has([data-a="orgAdd"])', 'details > summary', 'details > *', 3);
  /* F-7: mando apoyado y mandos que apoyan (Operación y escenario › Fases) */
  await act.click('[data-a="uitab"][data-t="op"]');
  const ph = await p.evaluate(() => { const c = document.querySelector('[data-ch="phSupAdd"]').closest('.card'), a = c.getBoundingClientRect(), r = c.querySelectorAll('tr.sub')[0].getBoundingClientRect();
    return { x: a.left + scrollX, y: a.top + scrollY, width: a.width, height: r.bottom - a.top + 6 }; });
  await p.screenshot({ path: path.join(IMG, 'apoyo.jpg'), type: 'jpeg', quality: 72, clip: ph, fullPage: true });
  /* F-5 en Planes: la agrupación se empeña como una unidad · F-6: condición del fijar */
  await act.go('plans'); await shot('org-plan.jpg', '.eng:has([data-b$=".cond.what"])');
  /* F-6 en la confrontación y F-7 en la cabecera del turno */
  await act.go('wargame'); await act.click('[data-a="wgTurn"][data-i="1"]').catch(() => {});
  await shot('fijar.jpg', '.adj:has([data-b*=".cv."])');
  /* S-4: sólo la cabecera del turno (pestañas, título y línea con la fase y su relación de apoyo) */
  const hd = await p.evaluate(() => { const c = document.querySelector('#main .card:has(.phsel)'), a = c.getBoundingClientRect(), z = c.querySelector('.phsel').parentElement.getBoundingClientRect();
    return { x: a.left + scrollX, y: a.top + scrollY, width: a.width, height: z.bottom - a.top + 4 }; });
  await p.screenshot({ path: path.join(IMG, 'apoyo-turno.jpg'), type: 'jpeg', quality: 72, clip: hd, fullPage: true });
  /* F-15: F.E. supuesto en el ORBAT */
  await act.go('orbat'); await shot('supuesto.jpg', '.card:has(.row-u)');
  const box = await p.evaluate(() => { const ed = document.querySelector('.warnbox').closest('.card'), lab = [...ed.querySelectorAll('label.fl')].find(l => /Tipo para la correlación/i.test(l.textContent)), w = ed.querySelector('.warnbox');
    const a = ed.getBoundingClientRect(), r1 = lab.getBoundingClientRect(), r2 = w.getBoundingClientRect(); return { x: a.left + scrollX, y: r1.top + scrollY - 8, width: a.width, height: r2.bottom - r1.top + 16 }; });
  await p.screenshot({ path: path.join(IMG, 'supuesto-ed.jpg'), type: 'jpeg', quality: 72, clip: box, fullPage: true });
  console.log(JSON.stringify({ errores: errors })); await b.close();
})();
