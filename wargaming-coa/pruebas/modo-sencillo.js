/* Prueba del modo sencillo (v0.3.8): barra con los 7 pasos, «Más herramientas» plegado, «Siguiente paso»,
   una acción recomendada en el asistente, interruptor Sencillo/Completo guardado y ES/EN.
   Escenarios de ejemplo (TRYZUB y MAR AZUL). NODE_PATH=$(npm root -g) node pruebas/modo-sencillo.js */
'use strict';
const assert = require('assert');
const L = require('./lib');
(async () => {
  const { b, p, errors } = await L.open('index.html', {}, 'simple');
  const ok = [], t = (name, f) => f().then(() => ok.push('✓ ' + name));
  const navs = () => p.evaluate(() => [...document.querySelectorAll('#side button.nav')].map(x => x.dataset.t));
  const txt = s => p.evaluate(q => (document.querySelector(q) || {}).innerText || '', s);
  try {
    await t('arranca en Sencillo con Inicio, IA y los 7 pasos; el resto, plegado', async () => {
      assert.deepStrictEqual(await navs(), ['start', 'ai', 'inputs', 'orbat', 'prep', 'plans', 'wargame', 'results', 'brief']);
      assert.strictEqual(await p.getAttribute('[data-a="navAdv"]', 'aria-expanded'), 'false');
      assert.match(await txt('[data-a="navAdv"]'), /Más herramientas \(7\)/i);
    });
    await t('«Siguiente paso» recorre los 7 pasos en orden', async () => {
      await p.evaluate(() => WGUI.go('inputs')); const seen = [];
      for (let i = 0; i < 7; i++) {
        seen.push(await p.evaluate(() => WGUI.store.sec));
        assert.match(await txt('.stepnav'), new RegExp('Paso ' + (i + 1) + ' de 7'));
        if (i < 6) await p.click('.stepnav .btn.pri'); else assert.strictEqual(await p.locator('.stepnav .btn.pri').count(), 0);
      }
      assert.deepStrictEqual(seen, ['inputs', 'orbat', 'prep', 'plans', 'wargame', 'results', 'brief']);
      await p.click('.stepnav .btn'); assert.strictEqual(await p.evaluate(() => WGUI.store.sec), 'results');
    });
    await t('una herramienta plegada se abre y no lleva pie de pasos', async () => {
      await p.click('[data-a="navAdv"]'); assert.strictEqual((await navs()).length, 16);
      await p.click('button.nav[data-t="adj"]'); assert.strictEqual(await p.locator('.stepnav').count(), 0);
      await p.click('[data-a="navAdv"]'); assert.ok((await navs()).includes('adj'), 'la sección abierta sigue visible');
    });
    await t('el asistente da una acción recomendada y despliega la lista a petición', async () => {
      await p.evaluate(() => WGUI.go('inputs'));
      assert.strictEqual(await p.locator('#assist .nextact').count(), 1);
      assert.strictEqual(await p.locator('#assist .tip-i').count(), 1);
      await p.click('[data-a="assistAll"]'); assert.ok(await p.locator('#assist .tip-i').count() > 1);
      await p.click('[data-a="assistAll"]'); assert.strictEqual(await p.locator('#assist .tip-i').count(), 1);
      await p.click('#assist .nextact .tip-i'); assert.ok(await p.evaluate(() => !!WGUI.store.sec));
    });
    await t('sin nada que corregir en MAR AZUL ni en TRYZUB, la acción es un paso, nunca vacía', async () => {
      for (const sec of ['inputs', 'orbat', 'prep', 'plans', 'wargame', 'results', 'brief']) {
        await p.evaluate(s => WGUI.go(s), sec); assert.match(await txt('#assist .nextact'), /\S/, sec);
      }
    });
    await t('Completo devuelve la barra de siempre y la elección se guarda', async () => {
      await p.click('[data-a="uiMode"][data-m="full"]');
      assert.strictEqual((await navs()).length, 16);
      assert.strictEqual(await p.locator('.stepnav').count() + await p.locator('.nextact').count() + await p.locator('[data-a="navAdv"]').count(), 0);
      await p.reload(); await p.waitForTimeout(300); assert.strictEqual((await navs()).length, 16);
      await p.click('[data-a="uiMode"][data-m="simple"]'); await p.reload(); await p.waitForTimeout(300);
      assert.strictEqual(await p.evaluate(() => WGUI.simple()), true);
      assert.strictEqual(await p.locator('[data-a="navAdv"]').count(), 1);
    });
    await t('en inglés: Simple / Full, Steps, More tools, Next step', async () => {
      await p.click('[data-lang="en"]'); await p.evaluate(() => WGUI.go('orbat'));
      const s = await txt('#side'); ['Simple', 'Full', 'STEPS', 'MORE TOOLS'].forEach(w => assert.ok(s.includes(w), w));
      assert.match(await txt('.stepnav'), /Step 2 of 7[\s\S]*Next step: 3/);
      assert.match(await txt('#assist .nextact'), /RECOMMENDED NEXT ACTION/);
      await p.click('[data-lang="es"]');
    });
    await t('pantalla estrecha: la barra sigue usable', async () => {
      await p.setViewportSize({ width: 760, height: 900 }); await p.evaluate(() => WGUI.go('inputs'));
      assert.ok(await p.locator('.modeseg').isVisible()); assert.ok(await p.locator('button.nav[data-t="orbat"]').isVisible());
      await p.setViewportSize({ width: 1440, height: 900 });
    });
    await t('MAR AZUL también arranca bien en Sencillo', async () => {
      const id = await p.evaluate(() => WGUI.store.ops.find(o => /MAR AZUL/i.test(o.meta.title)).id);
      await p.selectOption('#opSel', id); await p.evaluate(() => WGUI.go('wargame'));
      assert.match(await txt('.stepnav'), /Paso 5 de 7/);
    });
    assert.deepStrictEqual(errors, [], 'errores de página');
    ok.push('✓ 0 errores de página'); console.log(ok.join('\n'));
  } catch (e) { console.log(ok.join('\n')); console.error('✗', e.message); process.exitCode = 1; }
  await b.close();
})();
