/* Capturas de pantalla completa del manual (secciones 1 a 8), con los escenarios de ejemplo TRYZUB y MAR AZUL.
   Rehace docs/img/inicio, wizard, inputs, orbat, ai, ia, prep, plans, wargame, adj, roles, results, stats y brief (.jpg),
   1280 × 800, con las fuentes de la app (necesita red para Google Fonts; sin red salen con las del sistema).
   node pruebas/manual-base.js (necesita Playwright). */
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), IMG = path.join(ROOT, 'docs/img');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errors = [];
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto('file://' + path.join(ROOT, 'index.html'), { waitUntil: 'networkidle' }).catch(() => {});
  await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: '.toast{display:none!important}' });
  /* la app arranca en modo Sencillo: las herramientas plegadas se abren con WGUI.go */
  const go = async t => { const l = p.locator(`button.nav[data-t="${t}"]`); if (await l.count()) await l.click(); else await p.evaluate(x => WGUI.go(x), t); await p.waitForTimeout(250); await p.evaluate(() => scrollTo(0, 0)); };
  const click = async s => { await p.locator(s).first().click(); await p.waitForTimeout(200); };
  const shot = f => p.screenshot({ path: path.join(IMG, f), type: 'jpeg', quality: 72 });
  const load = async k => { await go('inputs'); await click('[data-a="uitab"][data-t="op"]'); await click(`[data-a="loadEx"][data-k="${k}"]`); };

  /* Inicio: lo primero que ve un usuario nuevo */
  await shot('inicio.jpg');
  await load('tryzub');
  /* 1 Datos de planeamiento y asistente de nueva operación */
  await go('inputs'); await shot('inputs.jpg');
  await click('[data-a="newOpWiz"]'); await click('[data-a="wizK"][data-k="delibAtk"]').catch(() => {}); await shot('wizard.jpg');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  /* 2 ORBAT, con el editor de una unidad abierto */
  await p.evaluate(() => { const o = WGUI.op(), u = o.orbat.find(x => x.side === 'B' && x.frT && x.frT !== 'Custom F.E.'); if (u) o.ui.selU = u.id; WGUI.save(true); });
  await go('orbat'); await shot('orbat.jpg');
  /* IA: sección y ventana de interpretar una COA */
  await go('ai'); await shot('ai.jpg');
  await go('plans'); await click('[data-a="aiOpen"][data-k="coaPlan"]'); await shot('ia.jpg');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  /* 3 Preparación, 4 Planes, confrontación, adjudicación, roles */
  await go('prep'); await shot('prep.jpg');
  await go('plans'); await shot('plans.jpg');
  await go('wargame'); await shot('wargame.jpg');
  await go('adj'); await shot('adj.jpg');
  await go('roles'); await shot('roles.jpg');
  /* Resultados */
  await go('results'); await shot('results.jpg');
  await go('stats'); await p.waitForTimeout(600); await shot('stats.jpg');
  /* Exposición al comandante con MAR AZUL */
  await load('marazul'); await go('brief'); await p.waitForTimeout(600); await shot('brief.jpg');
  console.log(JSON.stringify({ errores: errors })); await b.close();
})();
