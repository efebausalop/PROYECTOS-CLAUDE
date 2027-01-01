/* Prueba de la pantalla de inicio «¿Qué quiere hacer?» (v0.3.9): arranque en Inicio, las cuatro opciones,
   «Continuar», ejemplos sin duplicar, plantilla, documento con la IA en una operación nueva, importar y ES/EN.
   Escenarios de ejemplo (TRYZUB y MAR AZUL) y una operación ficticia. NODE_PATH=$(npm root -g) node pruebas/inicio.js */
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const L = require('./lib');
(async () => {
  const { b, p, errors } = await L.open('index.html', {}, 'simple');
  const ok = [], t = (name, f) => f().then(() => ok.push('✓ ' + name));
  const sec = () => p.evaluate(() => WGUI.store.sec), nOps = () => p.evaluate(() => WGUI.store.ops.length);
  const txt = s => p.evaluate(q => (document.querySelector(q) || {}).innerText || '', s);
  const home = () => p.click('button.nav[data-t="start"]');
  try {
    await t('un usuario nuevo arranca en Inicio, con las cuatro opciones', async () => {
      assert.strictEqual(await sec(), 'start');
      assert.match(await txt('#main'), /¿Qué quiere hacer\?/);
      assert.deepStrictEqual(await p.evaluate(() => [...document.querySelectorAll('.st-opt')].map(x => x.dataset.st)), ['doc', 'tpl', 'ex', 'imp']);
      assert.strictEqual(await p.locator('.stepnav').count(), 0);
      assert.match(await txt('#assist .nextact'), /Elija cómo empezar/);
    });
    await t('«Continuar» lleva a la última sección visitada', async () => {
      assert.match(await txt('.st-cont'), /Operation TRYZUB[\s\S]*Continuar: Datos de planeamiento/);
      await p.evaluate(() => WGUI.go('wargame')); await home();
      assert.match(await txt('.st-cont'), /Continuar: Confrontación/);
      await p.click('.st-cont .btn.pri'); assert.strictEqual(await sec(), 'wargame');
    });
    await t('«Abrir un ejemplo» abre el guardado, sin duplicarlo, y va al paso 1', async () => {
      const n = await nOps(); await home();
      await p.click('[data-a="startEx"][data-k="marazul"]');
      assert.strictEqual(await nOps(), n); assert.strictEqual(await sec(), 'inputs');
      assert.match(await p.evaluate(() => WGUI.op().meta.title), /MAR AZUL/i);
      await home(); await p.click('[data-a="startEx"][data-k="tryzub"]');
      assert.strictEqual(await nOps(), n); assert.match(await p.evaluate(() => WGUI.op().meta.title), /TRYZUB/);
    });
    await t('si el ejemplo se borró, lo vuelve a cargar', async () => {
      await p.evaluate(() => { WGUI.store.ops = WGUI.store.ops.filter(o => !/MAR AZUL/i.test(o.meta.title)); WGUI.save(true); WGUI.go('start'); });
      const n = await nOps(); await p.click('[data-a="startEx"][data-k="marazul"]');
      assert.strictEqual(await nOps(), n + 1); assert.match(await p.evaluate(() => WGUI.op().meta.title), /MAR AZUL/i);
    });
    await t('«Partir de una plantilla» crea la operación y va a Datos de planeamiento', async () => {
      await home(); const n = await nOps();
      await p.click('.st-opt[data-st="tpl"] .btn'); await p.click('[data-a="wizK"][data-k="amph"]');
      await p.fill('[data-live="wizName"]', 'Operación ficticia de prueba'); await p.click('[data-a="wizGo"]');
      assert.strictEqual(await nOps(), n + 1); assert.strictEqual(await sec(), 'inputs');
      assert.strictEqual(await p.evaluate(() => WGUI.op().meta.title), 'Operación ficticia de prueba');
    });
    await t('«Partir de sus documentos» abre la IA con «operación nueva» marcada', async () => {
      await home(); await p.click('.st-opt[data-st="doc"] .btn');
      assert.ok(await p.locator('#modal').isVisible());
      assert.strictEqual(await p.evaluate(() => (document.querySelector('input[name="aitg"]:checked') || {}).value), 'new');
      await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    });
    await t('«Importar» carga un .json y sale de Inicio', async () => {
      const f = path.join(os.tmpdir(), 'op-ficticia.json'), n = await nOps();
      await p.evaluate(() => WGUI.go('start'));
      const js = await p.evaluate(() => { const o = WGModel.blankOp('Importada ficticia'); return JSON.stringify(o); });
      fs.writeFileSync(f, js);
      const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.st-opt[data-st="imp"] .btn')]);
      await fc.setFiles(f); await p.waitForTimeout(400);
      assert.strictEqual(await nOps(), n + 1); assert.strictEqual(await sec(), 'inputs');
      assert.strictEqual(await p.evaluate(() => WGUI.op().meta.title), 'Importada ficticia'); fs.unlinkSync(f);
    });
    await t('en inglés', async () => {
      await p.click('[data-lang="en"]'); await home();
      assert.match(await txt('#main'), /What do you want to do\?[\s\S]*Start from your documents[\s\S]*Start from a template[\s\S]*Open an example[\s\S]*Import an operation/);
      assert.match(await txt('.st-cont'), /Continue:/);
      await p.click('[data-lang="es"]');
    });
    await t('también en modo Completo y en pantalla estrecha', async () => {
      await p.click('[data-a="uiMode"][data-m="full"]'); assert.ok(await p.locator('button.nav[data-t="start"]').isVisible());
      await p.setViewportSize({ width: 760, height: 900 }); await home();
      assert.ok(await p.locator('.st-opt[data-st="tpl"] .btn').isVisible());
      await p.setViewportSize({ width: 1440, height: 900 }); await p.click('[data-a="uiMode"][data-m="simple"]');
    });
    assert.deepStrictEqual(errors, [], 'errores de página');
    ok.push('✓ 0 errores de página'); console.log(ok.join('\n'));
  } catch (e) { console.log(ok.join('\n')); console.error('✗', e.message); process.exitCode = 1; }
  await b.close();
})();
