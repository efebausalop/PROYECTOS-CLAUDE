/* Sprint 1 · abre la demo v0.4 y comprueba que sus modos responden. */
'use strict';
const { open } = require('./lib');
(async () => {
  const { b, p, errors, act } = await open('v04-en-desarrollo/mesa-demo.html');
  for (const m of ['plano', 'sup', 'conf']) { await act.click(`[data-mode="${m}"]`); await act.shot(`d-${m}.jpg`); console.log(m, (await p.locator('#panel').innerText()).slice(0, 500).replace(/\n+/g, ' / ')); }
  console.log('errores', errors); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
