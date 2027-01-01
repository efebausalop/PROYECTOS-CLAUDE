/* Arnés común de las pruebas prácticas: abre la app con almacenamiento vacío y cuenta acciones de usuario. */
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
exports.ROOT = ROOT;
/* mode: 'full' (por defecto, para que las pruebas anteriores recorran todas las secciones) o 'simple' (el modo por defecto de la app) */
exports.open = async (file, opts, mode) => {
  const b = await chromium.launch({ args: ['--headless=new'] });
  const ctx = await b.newContext(Object.assign({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }, opts || {}));
  const p = await ctx.newPage(); const errors = [];
  p.on('pageerror', e => errors.push(String(e)));
  await p.route(/^https?:/, r => r.abort()); /* sin red: la app debe funcionar en local */
  await p.goto('file://' + path.join(ROOT, file || 'index.html'));
  if (mode !== 'simple') await p.evaluate(() => { if (window.WGUI && WGUI.store) { WGUI.store.simple = false; if (WGUI.store.sec === 'start') WGUI.store.sec = 'inputs'; WGUI.render(); } }).catch(() => {});
  const n = { clic: 0, texto: 0, lista: 0, pantallas: 0 };
  const act = {
    click: async s => { n.clic++; await p.locator(s).first().click(); },
    fill: async (s, v) => { n.texto++; const l = p.locator(s).first(); await l.fill(String(v)); await l.dispatchEvent('change'); },
    sel: async (s, v) => { n.lista++; await p.locator(s).first().selectOption(v); },
    go: async t => { n.pantallas++; n.clic++; await p.locator(`button.nav[data-t="${t}"]`).click(); },
    shot: f => p.screenshot({ path: path.join(ROOT, 'docs/img/prueba-1', f), type: 'jpeg', quality: 72 }),
    reset: () => Object.keys(n).forEach(k => { n[k] = 0; }), count: () => Object.assign({}, n)
  };
  return { b, p, errors, act };
};
