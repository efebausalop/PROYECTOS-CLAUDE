/* ==========================================================================
   Plano (beta) — esquema automático de la operación y superposición de la
   COA azul y la COA enemiga turno a turno (primera entrega del Sprint 2).
   - Geometría deducida de los datos: eje (quién ataca), sectores laterales y
     de profundidad, líneas en el orden de las medidas de control, playas en la
     costa, objetivos y demás medidas situadas por sus menciones en los turnos.
   - Por turno: unidades azules (enfrentamientos) y rojas (despliegue), ejes de
     movimiento desde el turno anterior, contactos con ratio y resultado del
     motor, NAI y DP activos en la ventana del turno.
   Es un ESQUEMA, NO A ESCALA: la versión completa (SPEC-v04) permitirá
   corregirlo arrastrando y poner una carta de fondo.
   ========================================================================== */
(function (global) {
  'use strict';
  const U = global.WGUI, E = global.WGEngine, C = global.WGCat, TM = global.WGTime;
  const { esc, t, secH, card } = U;
  const W = 1000, H = 640, X0 = 110, X1 = 940;
  const ATK = ['hastyAtk', 'delibAtk', 'amphAslt', 'gapX', 'airAslt', 'urbanAtk', 'meeting'];
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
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
    const unplaced = o.cm.filter(m => !(m in L) && !(m in P) && !red(m) && !o.sectors.some(s => RX.alias(s.id).test(m)));
    return { amph, attack, coast, S, L, P, TD, turns, unplaced };
  }
  const toks = s => norm(s).split(/[^A-Z0-9]+/).filter(w => w.length >= 5 && !['PLAYA', 'SECTOR', 'LINEA'].includes(w));
  function secByName(o, m) {
    const k = norm(m).split(' (')[0].replace(/^PLAYA /, '').trim();
    return o.sectors.find(s => norm(s.name).includes(k) || norm(m).includes(norm(s.name).split(' (')[0].replace(/^PLAYA /, '').trim())) ||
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
    const naiAt = n => { const m = Object.keys(G.P).find(m => norm(n.loc).includes(norm(m).split(' (')[0])); if (m) return G.P[m];
      const sc = secByName(o, n.loc), b = sc && G.S[sc.id]; return b ? { x: b.cx, y: b.cy } : null; };
    const nais = o.reg.nai.map(n => ({ n, on: act(winOf(n.time)), at: naiAt(n) }));
    const dps = o.reg.dp.map(d => ({ d, on: act(winOf(d.win)), nai: nais.find(x => x.n.id === d.nai) }));
    return { T, units, contacts, nais, dps, path };
  }

  /* ---------- dibujo ---------- */
  const px = f => (f * W).toFixed(1), py = f => (f * H).toFixed(1);
  function symAt(u, x, y, size, cls) { if (!u) return ''; const s = C.sym(u, size).replace('<svg class="sym"', `<svg x="${(x * W - size / 2).toFixed(1)}" y="${(y * H - size / 2).toFixed(1)}"`); return `<g class="${cls || ''}">${s}<text x="${px(x)}" y="${(y * H + size / 2 + 9).toFixed(1)}" class="pl-ul">${esc(String(U.uname(u)).slice(0, 18))}</text></g>`; }
  function draw(o, G, Sx, prev) {
    let s = `<rect width="${W}" height="${H}" class="pl-paper"/>`;
    if (G.amph) s += `<path d="M0 0 H${px(G.coast)} C${px(G.coast - 0.015)} ${H * 0.3} ${px(G.coast + 0.012)} ${H * 0.6} ${px(G.coast - 0.008)} ${H} H0 Z" class="pl-sea"/><text x="18" y="${H - 14}" class="pl-cm" style="fill:var(--pl-water-ink)">${t('MAR')}</text>`;
    Object.values(G.S).forEach((b, i) => { s += `<rect x="${px(b.x0)}" y="${py(b.y0)}" width="${px(b.x1 - b.x0)}" height="${py(b.y1 - b.y0)}" class="pl-sec ${b.sea ? 'sea' : i % 2 ? 'alt' : ''}"/><text x="${px(b.x0 + 0.015)}" y="${py(b.y0) * 1 + 22}" class="pl-secl">${esc(b.sea ? b.s.id : b.s.name)}</text>${b.sea ? `<title>${esc(b.s.name)}</title>` : ''}`; });
    Object.keys(G.L).forEach(m => { const x = px(G.L[m]); s += `<line x1="${x}" y1="${py(0.04)}" x2="${x}" y2="${py(0.96)}" class="pl-line"/><text x="${x}" y="${py(0.035)}" class="pl-cm" text-anchor="middle">${esc(m)}</text>`; });
    Object.keys(G.P).forEach(m => { const p = G.P[m];
      if (p.kind === 'beach') s += `<line x1="${px(p.x - 0.004)}" y1="${py(p.y - 0.09)}" x2="${px(p.x - 0.004)}" y2="${py(p.y + 0.09)}" class="pl-beach"/>`;
      else if (p.kind === 'obj') s += `<ellipse cx="${px(p.x)}" cy="${py(p.y)}" rx="58" ry="40" class="pl-obj"/>`;
      else s += `<circle cx="${px(p.x)}" cy="${py(p.y)}" r="5" class="pl-pt"/>`;
      s += `<text x="${px(p.x + (p.kind === 'beach' ? 0.012 : 0))}" y="${py(p.y) - (p.kind === 'obj' ? 46 : 12)}" class="pl-cm" text-anchor="${p.kind === 'beach' ? 'start' : 'middle'}">${esc(m)}</text>`; });
    if (Sx) {
      Sx.nais.forEach(n => { if (!n.at) return; s += `<ellipse cx="${px(n.at.x)}" cy="${py(n.at.y)}" rx="70" ry="48" class="pl-nai ${n.on ? 'on' : ''}"/><text x="${px(n.at.x)}" y="${py(n.at.y) + 62}" class="pl-cm" style="fill:var(--pl-nai)" text-anchor="middle">${esc(n.n.id)}</text>`; });
      if (prev) Sx.units.forEach(a => { const b = prev.units.find(x => x.u && a.u && x.u.id === a.u.id); if (b && Math.hypot(a.x - b.x, a.y - b.y) > 0.02) s += `<path d="M${px(b.x)} ${py(b.y)} L${px(a.x)} ${py(a.y)}" class="pl-ax ${a.u.side === 'R' ? 'r' : 'b'}" marker-end="url(#pl-ah-${a.u.side === 'R' ? 'r' : 'b'})"/>`; });
      Sx.units.forEach(a => { s += symAt(a.u, a.x, a.y, 30, (a.me ? 'pl-me' : '') + (a.alone ? ' pl-alone' : '')); });
      Sx.contacts.forEach(c => { const cls = U.resCls(c.res), tw = (c.r.length + U.resL(c.res).length) * 7.2 + 24, tx = c.x * W + 14 + tw > W - 6 ? -14 - tw : 14; s += `<g transform="translate(${px(c.x)},${py(c.y) - 46})"><circle r="11" class="pl-ct"/><text y="4.5" text-anchor="middle" font-size="12">⚔</text><rect x="${tx}" y="-10" width="${tw}" height="20" rx="3" class="pl-tag ${cls}"/><text x="${tx + 6}" y="4" class="pl-tagt">${esc(c.r)} · ${esc(U.resL(c.res))}</text></g>`; });
      Sx.dps.forEach(d => { const at = d.nai && d.nai.at; if (!at) return; s += `<g transform="translate(${px(at.x) * 1 + 52},${py(at.y) - 36})"><polygon points="0,-9 9,0 0,9 -9,0" class="pl-dp ${d.on ? 'on' : ''}"/><text x="12" y="4" class="pl-cm">${esc(d.d.id)}</text></g>`; });
    }
    s += `<text x="${W - 10}" y="${H - 8}" text-anchor="end" class="pl-marg">${t('ESQUEMA — NO A ESCALA')}${Sx ? ' · ' + esc(Sx.T.t.label) + ' · ' + esc(Sx.T.t.time) : ''}</text>`;
    return `<svg class="pl-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('Plano esquemático de la operación'))}"><defs>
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
    h += `<p class="small muted">${t('Beta: el esquema se deduce de los datos y no está a escala. Medidas de control sin situar')}: ${G.unplaced.length ? esc(G.unplaced.join(', ')) : '—'}.</p>`;
    return h;
  };
  U.A.plTurn = d => { U.op().ui.plTurn = +d.i; U.save(); U.render(); };

  if (global.WGI18N) Object.assign(global.WGI18N.en, {
    'Plano (beta)': 'Map (beta)', 'MAR': 'SEA', 'Esquema': 'Sketch', 'ESQUEMA — NO A ESCALA': 'SKETCH — NOT TO SCALE', 'Plano esquemático de la operación': 'Schematic map of the operation',
    'Esquema generado automáticamente a partir de los sectores, las medidas de control y los planes por turno. Muestra la COA azul y la COA enemiga superpuestas turno a turno, con los contactos, las NAI y los DP activos.': 'Sketch generated automatically from the sectors, control measures and turn plans. It shows the blue COA and the enemy COA overlaid turn by turn, with contacts and active NAIs and DPs.',
    'No hay turnos activos.': 'There are no active turns.', 'mín': 'min', 'Sin contacto en este turno.': 'No contact in this turn.', 'Fuerzas rojas sin oposición': 'Unopposed red forces',
    'Beta: el esquema se deduce de los datos y no está a escala. Medidas de control sin situar': 'Beta: the sketch is deduced from the data and is not to scale. Unplaced control measures'
  });
})(typeof window !== 'undefined' ? window : globalThis);
