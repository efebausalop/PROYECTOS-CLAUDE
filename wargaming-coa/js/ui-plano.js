/* ==========================================================================
   Plano (beta) — esquema automático de la operación y superposición de la
   COA azul y la COA enemiga turno a turno (primera entrega del Sprint 2).
   - Geometría deducida de los datos: eje (quién ataca), sectores laterales y
     de profundidad, líneas en el orden de las medidas de control, playas en la
     costa, objetivos y demás medidas situadas por sus menciones en los turnos.
   - Por turno: unidades azules (enfrentamientos) y rojas (despliegue), ejes de
     movimiento desde el turno anterior, contactos con ratio y resultado del
     motor, NAI y DP activos en la ventana del turno.
   Es un ESQUEMA, NO A ESCALA. Las medidas de control y las NAI se pueden
   arrastrar para corregir su posición; lo que no tiene localización queda en
   la bandeja «sin situar» y se sitúa arrastrándolo (F-13, informe 01). La
   versión completa (SPEC-v04) permitirá poner una carta de fondo.
   ========================================================================== */
(function (global) {
  'use strict';
  const U = global.WGUI, E = global.WGEngine, C = global.WGCat, TM = global.WGTime;
  const { esc, t, secH, card } = U;
  const W = 1000, H = 640, X0 = 110, X1 = 940;
  const ATK = ['hastyAtk', 'delibAtk', 'amphAslt', 'gapX', 'airAslt', 'urbanAtk', 'meeting'];
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const TRAY = 58; /* alto de la bandeja «sin situar», bajo el esquema */
  const ids = v => (global.WGModel && global.WGModel.idList ? global.WGModel.idList(v) : String(v || '').split(/[,;]/).map(x => x.trim()).filter(Boolean));
  const posOf = (o, k) => ((o.ui && o.ui.plPos) || {})[k] || null;
  const RX = { sea: /^(mar|sea)\b|\bmar\b|\b[aá]rea de transporte|transport area|\baguas\b|fondeadero|offshore|\bAOA\b|zona mar[ií]tima/i, line: /^(PL|LD|LOA|FEBA|FLOT|BHL|LC|RFL)\b|^PL ?\d|^L[IÍ]NEA|^LINE\b|^RED LINE|^L[IÍ]NEA ROJA/i, beach: /playa|beach/i,
    obj: /^OBJ\b|objetivo|puerto|aer[oó]dromo|airfield/i, depth: /interior|objetivo|\bOBJ\b|retaguard|rear|reserv|profundidad|depth|cota|puerto/i, alias: s => new RegExp('^' + s + '\\b') };
  const winOf = s => { if (!TM || !s) return null; const r = TM.parse(String(s), { dayEnd: 'inclusive', hHour: 0 }); return r && r.ok ? r : null; };

  /* ---------- geometría ---------- */
  function geom(o) {
    const tasks = []; o.coas.forEach(c => Object.values(c.plan || {}).forEach(p => (p.eng || []).forEach(x => tasks.push(x.task))));
    /* sectores marítimos (área de transporte, aguas, fondeadero…): se dibujan en la franja de mar */
    const isSea = s => RX.sea.test(s.name) && !RX.beach.test(s.name);
    const sea = o.sectors.filter(isSea);
    const amph = ['amph', 'jointAmph'].includes(o.opType) || tasks.includes('amphAslt') || o.cm.some(m => RX.beach.test(m)) || sea.length > 0;
    const attack = amph || ['delibAtk', 'gap', 'urban', 'airAslt', 'mtc'].includes(o.opType) || tasks.filter(k => ATK.includes(k)).length >= tasks.length / 2;
    const coast = amph ? 0.11 : 0;
    /* sectores: laterales en bandas horizontales; de profundidad a la derecha (lado enemigo) */
    const isDepth = s => RX.depth.test(s.name) && !RX.beach.test(s.name);
    const lat = o.sectors.filter(s => !isSea(s) && !isDepth(s)), dep = o.sectors.filter(s => !isSea(s) && isDepth(s));
    const north = s => /norte|north|\(N\)|\bN\b/i.test(s.name) ? 0 : /sur|south|\(S\)|\bS\b/i.test(s.name) ? 2 : 1;
    lat.sort((a, b) => north(a) - north(b));
    const split = dep.length && lat.length ? 0.48 : 1;
    const S = {};
    const n = Math.max(1, lat.length);
    lat.forEach((s, i) => { S[s.id] = { s, x0: coast, x1: split, y0: 0.04 + i * 0.92 / n, y1: 0.04 + (i + 1) * 0.92 / n }; });
    dep.forEach((s, i) => { const x0 = lat.length ? split + i * (1 - split) / dep.length : coast + i * (1 - coast) / dep.length, x1 = lat.length ? split + (i + 1) * (1 - split) / dep.length : coast + (i + 1) * (1 - coast) / dep.length; S[s.id] = { s, x0, x1, y0: 0.04, y1: 0.96 }; });
    sea.forEach((s, i) => { S[s.id] = { s, sea: true, x0: 0.005, x1: coast - 0.012, y0: 0.04 + i * 0.92 / sea.length, y1: 0.04 + (i + 1) * 0.92 / sea.length }; });
    Object.values(S).forEach(b => { b.cx = (b.x0 + b.x1) / 2; b.cy = (b.y0 + b.y1) / 2; });
    /* líneas: en el orden de las medidas de control (ataque: de propia retaguardia hacia el enemigo; defensa: al revés) */
    const red = m => /^red line|^l[ií]nea roja|^RL ?\d/i.test(m);
    const lines = o.cm.filter(m => !red(m) && (RX.line.test(m) || /cabeza de (playa|puente)/i.test(m)));
    const L = {}; lines.forEach((m, i) => { let f = lines.length === 1 ? (amph ? split : 0.5) : 0.12 + 0.78 * i / (lines.length - 1); if (!attack) f = 1 - f; L[m] = f; });
    if (amph && lines.length === 1) L[lines[0]] = split;
    /* turnos → profundidad de su frente (progresión lineal a lo largo de los turnos) */
    const turns = E.activeTurns(o), TD = {};
    turns.forEach((x, i) => { const f = turns.length === 1 ? 0.5 : i / (turns.length - 1); TD[x.id] = attack ? coast + 0.06 + f * (0.86 - coast) : 0.85 - f * 0.65; });
    /* medidas puntuales: sector por coincidencia de nombre o por el enfrentamiento que las menciona; profundidad por el turno */
    const P = {};
    const mentions = (m) => { const k = norm(m.replace(/\s*\(.*?\)\s*/g, ' ').trim()); const hit = []; turns.forEach(x => { const txt = norm(x.title + ' ' + o.coas.map(c => ((c.plan[x.id] || {}).eng || []).map(e => e.label).join(' ') + ' ' + ((c.plan[x.id] || {}).a || '')).join(' ')); if (k.length > 2 && txt.includes(k)) hit.push(x); }); return hit; };
    o.cm.filter(m => !(m in L) && !red(m)).forEach(m => {
      const sec = secByName(o, m);
      const hits = mentions(m); let x, sb = sec ? S[sec.id] : null;
      if (RX.beach.test(m)) x = coast + 0.015;
      else if (coast && RX.sea.test(m)) x = coast / 2;
      else if (RX.obj.test(m)) x = sb ? Math.min(sb.x1 - 0.08, Math.max(sb.x0 + 0.08, attack ? 0.85 : 0.15)) : (attack ? 0.86 : 0.14);
      else if (hits.length) x = TD[hits[0].id];
      else return; /* sin evidencia: no se sitúa (sale en la lista «sin situar») */
      if (!sb) { const e0 = hits.length ? o.coas.map(c => ((c.plan[hits[0].id] || {}).eng || [])[0]).filter(Boolean)[0] : null; sb = e0 ? S[e0.sector] : null; }
      const y = sb ? sb.cy : 0.5; if (sb && (x < sb.x0 || x > sb.x1)) x = Math.min(sb.x1 - 0.05, Math.max(sb.x0 + 0.05, x));
      P[m] = { x, y, kind: RX.beach.test(m) ? 'beach' : RX.obj.test(m) ? 'obj' : 'pt', sec: sb ? sb.s.id : '' };
    });
    /* posiciones fijadas a mano (arrastre) */
    const secAt = (x, y) => Object.values(S).find(b => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
    o.cm.filter(m => !(m in L) && !red(m)).forEach(m => { const q = posOf(o, 'cm:' + m); if (!q) return; const b = secAt(q.x, q.y);
      P[m] = { x: q.x, y: q.y, kind: RX.beach.test(m) ? 'beach' : RX.obj.test(m) ? 'obj' : 'pt', sec: b ? b.s.id : (P[m] || {}).sec || '', manual: true }; });
    const unplaced = o.cm.filter(m => !(m in L) && !(m in P) && !red(m) && !o.sectors.some(s => RX.alias(s.id).test(m)));
    return { amph, attack, coast, S, L, P, TD, turns, unplaced };
  }
  const toks = s => norm(s).split(/[^A-Z0-9]+/).filter(w => w.length >= 5 && !['PLAYA', 'SECTOR', 'LINEA'].includes(w));
  function secByName(o, m) {
    const k = norm(m).split(' (')[0].replace(/^PLAYA /, '').trim(), sk = s => norm(s.name).split(' (')[0].replace(/^PLAYA /, '').trim();
    if (!k) return null; /* sin localización: no se adivina (F-13); antes, '' coincidía con el primer sector */
    return o.sectors.find(s => norm(s.name).includes(k) || (sk(s) && norm(m).includes(sk(s)))) ||
      o.sectors.find(s => toks(s.name).some(w => toks(m).includes(w)));
  }
  function anchor(G, o, x, sector, side) {
    const k = norm(x.label || ''), b = G.S[sector];
    const ln = Object.keys(G.L).find(m => { const n = norm(m).replace(/^LINEA DE /, ''); return n.length > 2 && k.includes(n); });
    if (ln && b) return { x: G.L[ln], y: b.cy, cm: ln };
    const cm = Object.keys(G.P).find(m => { const n = norm(m.replace(/\s*\(.*?\)\s*/g, ' ').trim()); return n.length > 2 && k.includes(n); });
    if (cm && G.P[cm].sec === sector) return { x: G.P[cm].x, y: G.P[cm].y, cm };
    return { x: b ? Math.min(b.x1 - 0.04, Math.max(b.x0 + 0.04, G.TD[x.tid] || b.cx)) : 0.5, y: b ? b.cy : 0.5 };
  }

  /* ---------- situación de un turno ---------- */
  function situation(o, G, idx) {
    const c = U.coa(), e = U.ecoa(), g = U.game(false), path = U.pathFor(c, e, g), T = path.turns[idx]; if (!T) return null;
    const um = path.umap, units = [], contacts = [];
    T.results.forEach(r => { const en = r.x.eng, a = anchor(G, o, Object.assign({ tid: T.t.id }, en), en.sector, 'B');
      const off = G.attack ? -0.03 : -0.035;
      r.x.blue.forEach((b, k) => units.push({ u: um[b.u], x: a.x + off, y: a.y + (k - (r.x.blue.length - 1) / 2) * 0.075, me: en.me }));
      r.x.red.forEach((b, k) => units.push({ u: um[b.u], x: a.x + 0.035, y: a.y + (k - (r.x.red.length - 1) / 2) * 0.075 }));
      if (r.calc.contact) contacts.push({ x: a.x, y: a.y, label: en.label, r: E.fmtR(r.calc.rEff), req: E.fmtR(r.calc.req), res: (g && g.turns[T.t.id] && g.turns[T.t.id].ovr && (g.turns[T.t.id].ovr[en.id] || {}).res) || r.adj.outcome, me: en.me }); });
    T.warnings.forEach(w => { const b = G.S[w.sector]; w.units.forEach((id, k) => units.push({ u: um[id], x: b ? b.cx + 0.05 : 0.6, y: (b ? b.cy : 0.5) + (k - (w.units.length - 1) / 2) * 0.075, alone: true })); });
    const tw = winOf(T.t.time), act = x => tw && x && TM.overlap(tw.t0, tw.t1, x.t0, x.t1) > 0;
    const naiAt = n => { const q = posOf(o, 'nai:' + n.id); if (q) return { x: q.x, y: q.y, manual: true };
      if (!String(n.loc || '').trim()) return null; /* F-13: NAI sin localización → «sin situar» */
      const m = Object.keys(G.P).find(m => { const k = norm(m).split(' (')[0]; return k && norm(n.loc).includes(k); }); if (m) return G.P[m];
      const sc = secByName(o, n.loc), b = sc && G.S[sc.id]; return b ? { x: b.cx, y: b.cy } : null; };
    const nais = o.reg.nai.map(n => ({ n, on: act(winOf(n.time)), at: naiAt(n) }));
    /* F-13: el DP se dibuja junto a la primera de sus NAI que esté situada; si ninguna lo está, queda «sin situar» */
    const dps = o.reg.dp.map(d => ({ d, on: act(winOf(d.win)), nai: ids(d.nai).map(id => nais.find(x => x.n.id === id)).find(x => x && x.at) || null }));
    return { T, units, contacts, nais, dps, path };
  }

  /* ---------- dibujo ---------- */
  const px = f => (f * W).toFixed(1), py = f => (f * H).toFixed(1);
  function symAt(u, x, y, size, cls, lab) { if (!u) return ''; const s = C.sym(u, size).replace('<svg class="sym"', `<svg x="${(x * W - size / 2).toFixed(1)}" y="${(y * H - size / 2).toFixed(1)}"`), nm = String(U.uname(u)).slice(0, 18), y0 = y * H + size / 2 + 9;
    return `<g class="${cls || ''}">${s}<text x="${px(x)}" y="${(lab ? lab(x * W, y0, nm, 'middle', 5.2) : y0).toFixed(1)}" class="pl-ul"><title>${esc(U.uname(u))}</title>${esc(nm)}</text></g>`; }
  /* Etiquetas sin solaparse: cada una busca el primer hueco libre desplazándose en vertical (F-13). */
  function labeler() {
    const B = [];
    const f = (x, y, txt, anchor, cw) => { const w = String(txt).length * (cw || 7) + 6, h = 13, x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
      for (const dy of [0, 14, -14, 28, -28, 42, -42, 56, -56]) { const y0 = y + dy - 10; if (!B.some(b => x0 < b[0] + b[2] && x0 + w > b[0] && y0 < b[1] + b[3] && y0 + h > b[1])) { B.push([x0, y0, w, h]); return y + dy; } }
      B.push([x0, y - 10, w, h]); return y; };
    f.reserve = b => B.push(b); return f;
  }
  /* zonas ocupadas por las marcas de contacto (⚔ y resultado): las etiquetas las evitan */
  const ctBox = c => { const tw = (c.r.length + U.resL(c.res).length) * 7.2 + 24, tx = c.x * W + 14 + tw > W - 6 ? -14 - tw : 14, cx = c.x * W, cy = c.y * H - 46;
    return { tw, tx, boxes: [[cx - 12, cy - 12, 24, 24], [cx + tx, cy - 10, tw, 20]] }; };
  const dragG = (k, x, y, inner) => `<g class="pl-drag" data-pk="${esc(k)}" data-x="${x.toFixed(4)}" data-y="${y.toFixed(4)}"><title>${esc(t('Arrastre para corregir la posición'))}</title>${inner}</g>`;
  /* R-2: las NAI primero (son las que más cuesta situar) y después las medidas; las fichas se reparten en filas. */
  function trayItems(o, G, Sx) { return (Sx ? Sx.nais.filter(n => !n.at).map(n => ({ k: 'nai:' + n.n.id, l: n.n.id + (n.n.loc ? ' · ' + n.n.loc : ''), nai: true })) : []).concat(G.unplaced.map(m => ({ k: 'cm:' + m, l: m, nai: false }))); }
  const CHIP_MAX = 34; /* caracteres visibles por ficha; el nombre completo va en el título */
  function trayLayout(tray) { let x = 14, row = 0; return { chips: tray.map(it => { const lbl = it.l.length > CHIP_MAX ? it.l.slice(0, CHIP_MAX - 1) + '…' : it.l, w = lbl.length * 7 + 18;
      if (x + w > W - 8 && x > 14) { row++; x = 14; } const c = { it, lbl, x, w, cy: H + 38 + row * 28 }; x += w + 8; return c; }), rows: row + 1 }; }
  /* R-3: un rótulo no se sale del plano: cambia el anclaje junto a los bordes y se acorta si es muy largo. */
  const LBL_MAX = 44;
  function fit(x, text, an) { const txt = text.length > LBL_MAX ? text.slice(0, LBL_MAX - 1) + '…' : text, w = txt.length * 6.6;
    const left = an === 'start' ? x : an === 'end' ? x - w : x - w / 2, right = left + w;
    if (left < 4) return { x: 4, an: 'start', txt }; if (right > W - 4) return { x: W - 4, an: 'end', txt }; return { x, an, txt }; }
  function draw(o, G, Sx, prev) {
    const lab = labeler(), tray = trayItems(o, G, Sx), TL = trayLayout(tray), TRH = tray.length ? TRAY + (TL.rows - 1) * 28 : 0, HH = H + TRH;
    if (Sx) Sx.contacts.forEach(c => ctBox(c).boxes.forEach(b => lab.reserve(b)));
    let s = `<rect width="${W}" height="${HH}" class="pl-paper"/>`;
    if (G.amph) s += `<path d="M0 0 H${px(G.coast)} C${px(G.coast - 0.015)} ${H * 0.3} ${px(G.coast + 0.012)} ${H * 0.6} ${px(G.coast - 0.008)} ${H} H0 Z" class="pl-sea"/><text x="18" y="${H - 14}" class="pl-cm" style="fill:var(--pl-water-ink)">${t('MAR')}</text>`;
    Object.values(G.S).forEach((b, i) => { s += `<rect x="${px(b.x0)}" y="${py(b.y0)}" width="${px(b.x1 - b.x0)}" height="${py(b.y1 - b.y0)}" class="pl-sec ${b.sea ? 'sea' : i % 2 ? 'alt' : ''}"/><text x="${px(b.x0 + 0.015)}" y="${py(b.y0) * 1 + 22}" class="pl-secl">${esc(b.sea ? b.s.id : b.s.name)}</text>${b.sea ? `<title>${esc(b.s.name)}</title>` : ''}`; });
    Object.keys(G.L).forEach(m => { const x = px(G.L[m]); const f = fit(+x, m, 'middle'); s += `<line x1="${x}" y1="${py(0.04)}" x2="${x}" y2="${py(0.96)}" class="pl-line"/><text x="${f.x}" y="${lab(f.x, 0.035 * H, f.txt, f.an).toFixed(1)}" class="pl-cm" text-anchor="${f.an}"><title>${esc(m)}</title>${esc(f.txt)}</text>`; });
    Object.keys(G.P).forEach(m => { const p = G.P[m]; let g = '';
      if (p.kind === 'beach') g += `<line x1="${px(p.x - 0.004)}" y1="${py(p.y - 0.09)}" x2="${px(p.x - 0.004)}" y2="${py(p.y + 0.09)}" class="pl-beach"/>`;
      else if (p.kind === 'obj') g += `<ellipse cx="${px(p.x)}" cy="${py(p.y)}" rx="58" ry="40" class="pl-obj"/>`;
      else g += `<circle cx="${px(p.x)}" cy="${py(p.y)}" r="5" class="pl-pt"/>`;
      const f = fit((p.x + (p.kind === 'beach' ? 0.012 : 0)) * W, m, p.kind === 'beach' ? 'start' : 'middle');
      g += `<text x="${f.x.toFixed(1)}" y="${lab(f.x, p.y * H - (p.kind === 'obj' ? 46 : 12), f.txt, f.an).toFixed(1)}" class="pl-cm" text-anchor="${f.an}"><title>${esc(m)}</title>${esc(f.txt)}</text>`;
      s += dragG('cm:' + m, p.x, p.y, g); });
    if (Sx) {
      /* varias NAI en el mismo punto (misma localización): se reparten para que no se tapen */
      const seen = {}; Sx.nais.forEach(n => { if (!n.at || n.at.manual) return; const k = n.at.x.toFixed(3) + ',' + n.at.y.toFixed(3), j = seen[k] = (seen[k] || 0) + 1; if (j > 1) n.at = { x: n.at.x + ((j - 1) % 3) * 0.05 * (j % 2 ? 1 : -1), y: n.at.y + Math.ceil((j - 1) / 2) * 0.06 * (j % 2 ? 1 : -1) }; });
      Sx.nais.forEach(n => { if (!n.at) return; s += dragG('nai:' + n.n.id, n.at.x, n.at.y, `<ellipse cx="${px(n.at.x)}" cy="${py(n.at.y)}" rx="70" ry="48" class="pl-nai ${n.on ? 'on' : ''}"/>${(f => `<text x="${f.x.toFixed(1)}" y="${lab(f.x, n.at.y * H + 62, f.txt, f.an).toFixed(1)}" class="pl-cm" style="fill:var(--pl-nai)" text-anchor="${f.an}">${esc(f.txt)}</text>`)(fit(n.at.x * W, n.n.id, 'middle'))}`); });
      if (prev) Sx.units.forEach(a => { const b = prev.units.find(x => x.u && a.u && x.u.id === a.u.id); if (b && Math.hypot(a.x - b.x, a.y - b.y) > 0.02) s += `<path d="M${px(b.x)} ${py(b.y)} L${px(a.x)} ${py(a.y)}" class="pl-ax ${a.u.side === 'R' ? 'r' : 'b'}" marker-end="url(#pl-ah-${a.u.side === 'R' ? 'r' : 'b'})"/>`; });
      Sx.units.forEach(a => { s += symAt(a.u, a.x, a.y, 30, (a.me ? 'pl-me' : '') + (a.alone ? ' pl-alone' : ''), lab); });
      Sx.contacts.forEach(c => { const cls = U.resCls(c.res), { tw, tx } = ctBox(c); s += `<g transform="translate(${px(c.x)},${py(c.y) - 46})"><circle r="11" class="pl-ct"/><text y="4.5" text-anchor="middle" font-size="12">⚔</text><rect x="${tx}" y="-10" width="${tw}" height="20" rx="3" class="pl-tag ${cls}"/><text x="${tx + 6}" y="4" class="pl-tagt">${esc(c.r)} · ${esc(U.resL(c.res))}</text></g>`; });
      Sx.dps.forEach(d => { const at = d.nai && d.nai.at; if (!at) return; const gx = at.x * W + 52, gy = lab(gx + 12, at.y * H - 32, d.d.id, 'start') - 4; s += `<g transform="translate(${gx.toFixed(1)},${gy.toFixed(1)})"><polygon points="0,-9 9,0 0,9 -9,0" class="pl-dp ${d.on ? 'on' : ''}"/><text x="12" y="4" class="pl-cm">${esc(d.d.id)}</text></g>`; });
    }
    s += `<text x="${W - 10}" y="${H - 8}" text-anchor="end" class="pl-marg">${t('ESQUEMA — NO A ESCALA')}${Sx ? ' · ' + esc(Sx.T.t.label) + ' · ' + esc(Sx.T.t.time) : ''}</text>`;
    /* bandeja «sin situar»: lo que no tiene localización no se adivina; se arrastra al esquema para situarlo */
    if (tray.length) { s += `<rect x="0" y="${H}" width="${W}" height="${TRH}" class="pl-tray"/><text x="10" y="${H + 16}" class="pl-marg" style="text-anchor:start">${esc(t('SIN SITUAR — arrastre al esquema para situar'))} (${tray.length})</text>`;
      TL.chips.forEach(c => { const cx = c.x + c.w / 2, cy = c.cy, it = c.it;
        s += dragG(it.k, cx / W, cy / H, `<title>${esc(it.l)}</title><rect x="${c.x}" y="${cy - 11}" width="${c.w}" height="20" rx="10" class="pl-chip${it.nai ? ' nai' : ''}"/><text x="${cx}" y="${cy + 3}" class="pl-cm" text-anchor="middle"${it.nai ? ' style="fill:var(--pl-nai)"' : ''}>${esc(c.lbl)}</text>`); }); }
    return `<svg class="pl-svg" viewBox="0 0 ${W} ${HH}" role="img" aria-label="${esc(t('Plano esquemático de la operación'))}"><defs>
      <marker id="pl-ah-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" class="pl-ahb"/></marker>
      <marker id="pl-ah-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" class="pl-ahr"/></marker></defs>${s}</svg>`;
  }

  /* ---------- sección ---------- */
  U.R.plano = function () {
    const o = U.op(), c = U.coa(), e = U.ecoa();
    let h = secH(t('Plano (beta)'), t('Esquema generado automáticamente a partir de los sectores, las medidas de control y los planes por turno. Muestra la COA azul y la COA enemiga superpuestas turno a turno, con los contactos, las NAI y los DP activos.'));
    h += `<div class="card"><div class="cb">${U.pairBar(o)}</div></div>`;
    if (!c || !e) return h + `<p class="warnbox">${t('Defina al menos una COA propia y una COA enemiga.')}</p>`;
    const G = geom(o), turns = G.turns; if (!turns.length) return h + `<p class="warnbox">${t('No hay turnos activos.')}</p>`;
    let i = +o.ui.plTurn; if (!(i >= -1 && i < turns.length)) i = 0;
    const Sx = i >= 0 ? situation(o, G, i) : null, prev = i > 0 ? situation(o, G, i - 1) : null;
    h += `<div class="turns">${[[-1, t('Esquema'), '']].concat(turns.map((x, k) => [k, x.label, x.time])).map(x => `<button class="turn-btn" data-a="plTurn" data-i="${x[0]}" aria-current="${x[0] === i}"><b>${esc(x[1])}</b><span>${esc(x[2])}</span></button>`).join('')}</div>`;
    h += `<div class="pl-box">${draw(o, G, Sx, prev)}</div>`;
    if (Sx) {
      const lines = Sx.contacts.map(x => `<li>⚔ <b>${esc(x.label)}</b>: ${esc(x.r)} (${t('mín')} ${esc(x.req)}) → ${U.resTag(x.res)}</li>`).join('');
      const nai = Sx.nais.filter(x => x.on).map(x => esc(x.n.id)).join(', '), dp = Sx.dps.filter(x => x.on).map(x => `<b>${esc(x.d.id)}</b> ${esc(x.d.dec)}`).join(' · ');
      h += card(`${esc(Sx.T.t.label)} — ${esc(Sx.T.t.title)} <span class="muted small">${esc(Sx.T.t.time)}</span>`, `<ul class="small rl">${lines || `<li class="muted">${t('Sin contacto en este turno.')}</li>`}</ul>
        ${Sx.T.warnings.length ? `<p class="warnbox">${t('Fuerzas rojas sin oposición')}: ${Sx.T.warnings.map(w => esc(w.sector)).join(', ')}</p>` : ''}
        <p class="small"><b>NAI:</b> ${nai || '—'} · <b>DP:</b> ${dp || '—'}</p>`, 'blue');
    }
    const nU = Sx ? Sx.nais.filter(x => !x.at).map(x => x.n.id) : [], dU = Sx ? Sx.dps.filter(x => !x.nai).map(x => x.d.id) : [], man = Object.keys(o.ui.plPos || {}).length;
    h += `<p class="small muted">${t('Beta: el esquema se deduce de los datos y no está a escala. Medidas de control sin situar')}: ${G.unplaced.length ? esc(G.unplaced.join(', ')) : '—'}.${Sx ? ` ${t('NAI sin situar')}: ${nU.length ? esc(nU.join(', ')) : '—'}. ${t('DP sin situar (ninguna de sus NAI está situada)')}: ${dU.length ? esc(dU.join(', ')) : '—'}.` : ''}
      ${t('Arrastre las medidas y las NAI para corregir su posición.')}${man ? ` <button class="btn sm" data-a="plReset">${t('Restablecer posiciones ({n})', { n: man })}</button>` : ''}</p>`;
    return h;
  };
  U.A.plTurn = d => { U.op().ui.plTurn = +d.i; U.save(); U.render(); };
  U.A.plReset = () => U.ask(t('¿Volver a las posiciones calculadas? Se pierden las que ha fijado arrastrando.'), () => { U.op().ui.plPos = {}; U.save(true); U.render(); });
  /* Arrastre (ratón, lápiz o dedo): la posición se guarda en la operación; soltar en la bandeja la devuelve a «sin situar». */
  if (typeof document !== 'undefined') {
    let D = null;
    const pt = (svg, e) => { const m = svg.getScreenCTM(); if (!m) return null; const q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return q.matrixTransform(m.inverse()); };
    document.addEventListener('pointerdown', e => { const g = e.target.closest && e.target.closest('.pl-drag'); if (!g) return; const svg = g.ownerSVGElement, p = svg && pt(svg, e); if (!p) return;
      D = { g, svg, p0: p, moved: false }; try { g.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ } e.preventDefault(); });
    document.addEventListener('pointermove', e => { if (!D) return; const p = pt(D.svg, e); if (!p) return; const dx = p.x - D.p0.x, dy = p.y - D.p0.y; if (Math.hypot(dx, dy) > 3) D.moved = true; D.g.setAttribute('transform', `translate(${dx.toFixed(1)},${dy.toFixed(1)})`); });
    document.addEventListener('pointerup', e => { if (!D) return; const d = D; D = null; const p = pt(d.svg, e); if (!d.moved || !p) { d.g.removeAttribute('transform'); return; }
      const o = U.op(), k = d.g.dataset.pk, x = +d.g.dataset.x + (p.x - d.p0.x) / W, y = +d.g.dataset.y + (p.y - d.p0.y) / H; o.ui.plPos = o.ui.plPos || {};
      if (y > 0.985) delete o.ui.plPos[k]; else o.ui.plPos[k] = { x: Math.min(0.99, Math.max(0.01, +x.toFixed(4))), y: Math.min(0.97, Math.max(0.02, +y.toFixed(4))) };
      U.save(true); U.render(); });
  }

  if (global.WGI18N) Object.assign(global.WGI18N.en, {
    'Plano (beta)': 'Map (beta)', 'MAR': 'SEA', 'Esquema': 'Sketch', 'ESQUEMA — NO A ESCALA': 'SKETCH — NOT TO SCALE', 'Plano esquemático de la operación': 'Schematic map of the operation',
    'Esquema generado automáticamente a partir de los sectores, las medidas de control y los planes por turno. Muestra la COA azul y la COA enemiga superpuestas turno a turno, con los contactos, las NAI y los DP activos.': 'Sketch generated automatically from the sectors, control measures and turn plans. It shows the blue COA and the enemy COA overlaid turn by turn, with contacts and active NAIs and DPs.',
    'No hay turnos activos.': 'There are no active turns.', 'mín': 'min', 'Sin contacto en este turno.': 'No contact in this turn.', 'Fuerzas rojas sin oposición': 'Unopposed red forces',
    'Beta: el esquema se deduce de los datos y no está a escala. Medidas de control sin situar': 'Beta: the sketch is deduced from the data and is not to scale. Unplaced control measures',
    'Arrastre para corregir la posición': 'Drag to correct the position', 'SIN SITUAR — arrastre al esquema para situar': 'UNPLACED — drag onto the sketch to place',
    'NAI sin situar': 'Unplaced NAI', 'DP sin situar (ninguna de sus NAI está situada)': 'Unplaced DP (none of its NAI is placed)', 'Arrastre las medidas y las NAI para corregir su posición.': 'Drag control measures and NAI to correct their position.',
    'Restablecer posiciones ({n})': 'Reset positions ({n})', '¿Volver a las posiciones calculadas? Se pierden las que ha fijado arrastrando.': 'Go back to the computed positions? The ones you set by dragging will be lost.'
  });
})(typeof window !== 'undefined' ? window : globalThis);
