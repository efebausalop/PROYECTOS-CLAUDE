/* =====================================================================
   Catálogos doctrinales y de referencia (procedentes de wargaming_nato v2)
   - Force Ratio Calculator Matrix v3.0 (CGSC ST 100-3): tipos y FE
   - Tabla de daños BCTP (brief 9/6/95, slide 47)
   - Ratios mínimos históricos de planeamiento
   ===================================================================== */
(function (global) {
'use strict';
/* ---------- FORCE RATIO CATALOGUE (Force Ratio Calculator Matrix) ---------- */
const FR_CAT = [
 {g:'US / NATO pattern (CGSC ST 100-3)', items:[
  ['Infantry Bn (M113)',0.71],['Infantry Bn (M2)',1],['Infantry Bn (Light)',0.48],['Infantry Bn (Airborne/Air Assault)',0.7],
  ['Seperate Brigade (Armored)',5.3],['Seperate Brigade (Mech)',4.7],['Seperate Brigade (Light)',3.1],
  ['Armor Bn (M1A1)',1.19],['Armor Bn (M1A2)',1.3],['Armored Cav Regiment',7.6],['Armored Cav Squadron',2.2],
  ['Regimental Aviation Squadron',0.91],['Cav Troop (Ground)',0.5],['105(T) Bn (M102)',0.8],['105(T) Bn (M119)',0.8],
  ['155(SP) Bn (M109A5)',1],['155(SP) Bn (M109A6)(Paladin)',1.5],['155(T) Bn (M198)',0.8],['MLRS Bn',4.5],
  ['ATACMS Bn (B2)',7.5],['ATACMS Bn (B1)',8.8],['Div Cav Squadron (AASLT, Abn, Lt Div)',0.7],['Div Cav Squadron (Heavy Div)',3.8],
  ['Atk Helo Bn (24xOH58D)',2.1],['Atk Helo Bn (24xAH64)',4.5],['ADA Bn (Avenger)',0.21],['Patriot Bn',0.59]]},
 {g:'MARFOR (CGSC ST 100-3)', items:[
  ['Infantry Bn',0.8],['Tank Co',0.3],['LAV Co',0.2],['AAV Co',0.2],['FA Bn',1.5],['AH-1 Co',1],['MEF (Fwd)',5.6]]},
 {g:'Soviet / Russian pattern (CGSC ST 100-3)', items:[
  ['Infantry Bn (BTR-50 / 60)',0.29],['Infantry Bn (BTR-70 / 80)',0.36],['Infantry Bn (BMP-1 / 2)',0.51],['Infantry Bn (BMP-3)',0.65],
  ['Infantry Bn (Light / Air Assault)',0.35],['Infantry Bn (Airborne)',0.5],['Recon Bn',0.2],['AT Bn',0.45],['AT Bn (AT Bde / Div)',0.45],
  ['AT Bn (IMIBn / AT Regt)',0.5],['Tank Bn (MIB 40xT55)',0.77],['Tank Bn (MIB 40xT62)',0.77],['Tank Bn (MIB 40xT64 / T72)',0.89],
  ['Tank Bn (MIB 40xT80)',1],['Tank Bn (TR 31xT55 / T62)',0.6],['Tank Bn (TR 31xT64 / T72)',0.69],['Tank Bn (TR 31xT80)',0.78],
  ['Indep Tank Bn (51xT55)',0.98],['Indep Tank Bn (51xT62)',0.98],['Indep Tank Bn (51xT64 / T72)',1.13],['Indep Tank Bn (51xT80)',1.28],
  ['2A36 Bn',0.75],['2A65 Bn',0.75],['2S1 Bn',0.9],['2S3 Bn',1.05],['2S4 Bn',0.45],['2S5 Bn',1.13],['2S7 Bn',1.28],['2S9 Bn',0.6],
  ['2S19 / 23 Bn',1.35],['9A52 Bn',3.6],['BM 21 Bn',3.15],['BM 21V Bn',1.04],['9P140 Bm',3.6],['BM 24 Bn',3.6],['D20 Bn',0.77],
  ['D30 Bn',0.63],['FROG Bn',0.22],['M46 Bn',0.78],['M240 Bn',0.4],['SCUD Bn',0.8],['SCUD-B Bn',0.4],['SS-21 Bn',0.6],['9A51 Bn',3.78],
  ['Hind- D Bn',3.33],['HOKUM / HAVOK Bn',5.53],['Hind-E Bn',4.17],['SA-4 Bn',0.46],['SA-6 / 8 Bn',0.11],['SA-11 / 12 Bn',0.54],
  ['SA-17 Bn',0.76],['S-60 Bn',0.34]]},
 {g:'TRYZUB derived — planning values (instructor may adjust)', items:[
  ['PIR Mech Aslt Bn (YPR-765/BMP-1)',0.71],['PIR Assault Inf Bn (dismounted)',0.48],['PIR Tank Bn (31xT-72M1R/T-90A)',0.69],
  ['FPV Strike Coy (80 sorties/day)',0.15],['RED UAS Coy (Orlan-10/Lancet-3)',0.15],['Custom F.E.',0]]}
];
const FR_BASIS = {
 'PIR Mech Aslt Bn (YPR-765/BMP-1)':'= Infantry Bn (M113) — YPR-765 is an M113 derivative',
 'PIR Assault Inf Bn (dismounted)':'= Infantry Bn (Light) — no organic IFV',
 'PIR Tank Bn (31xT-72M1R/T-90A)':'= Tank Bn (TR 31xT64 / T72)',
 'FPV Strike Coy (80 sorties/day)':'PLANNING FACTOR — not in ST 100-3',
 'RED UAS Coy (Orlan-10/Lancet-3)':'PLANNING FACTOR — not in ST 100-3',
 'Custom F.E.':'Enter the value manually'
};
const MISSIONS = ['Meeting Engagement','Hasty Attack','Deliberate Attack','Hasty Defense','Deliberate Defense'];
/* Damage Table (BCTP brief 9/6/95, slide 47). Breakpoints F:E = .25 .33 .5 1 2 3 4 ; pairs [friendly loss, enemy loss] */
const DMG_BP = [0.25,0.33,0.5,1,2,3,4];
const DMG = {
 'Deliberate Attack vs Deliberate Defense':[0.6,0.1,0.3,0.15,0.2,0.2,0.4,0.15,0.2,0.2,0.15,0.3,0.1,0.6],
 'Deliberate Attack vs Hasty Defense':[0.85,0.05,0.6,0.05,0.5,0.1,0.25,0.25,0.1,0.5,0.05,0.6,0.05,0.85],
 'Deliberate Defense vs Deliberate Attack':[0.6,0.1,0.3,0.15,0.2,0.2,0.15,0.4,0.1,0.65,0.1,0.3,0.1,0.6],
 'Deliberate Defense vs Hasty Attack':[0.5,0.2,0.4,0.25,0.3,0.25,0.25,0.5,0.1,0.5,0.1,0.35,0.2,0.5],
 'Hasty Attack vs Deliberate Defense':[0.5,0.2,0.35,0.1,0.5,0.1,0.5,0.25,0.25,0.3,0.25,0.4,0.2,0.5],
 'Hasty Attack vs Hasty Defense':[0.6,0.1,0.4,0.1,0.3,0.15,0.15,0.15,0.15,0.3,0.1,0.5,0.1,0.6],
 'Hasty Defense vs Deliberate Attack':[0.85,0.05,0.6,0.05,0.5,0.1,0.25,0.25,0.1,0.5,0.15,0.5,0.05,0.85],
 'Hasty Defense vs Hasty Attack':[0.6,0.1,0.5,0.1,0.3,0.15,0.15,0.15,0.15,0.3,0.1,0.4,0.1,0.6],
 'Meeting Engagement vs Meeting Engagement':[0.85,0.5,0.6,0.1,0.35,0.15,0.1,0.1,0.15,0.35,0.1,0.6,0.5,0.85]
};
const HIST_RATIOS = [
 ['Delay','1 : 6',''],['Defend','1 : 3','Prepared or fortified'],['Defend','1 : 2.5','Hasty'],
 ['Attack','3 : 1','Prepared or fortified'],['Attack','2.5 : 1','Hasty'],['Counterattack','1 : 1','Flank']];

const PLAN_M = {
  'Delay': { need: 1 / 6 }, 'Defend (prepared / fortified)': { need: 1 / 3 }, 'Defend (hasty)': { need: 1 / 2.5 },
  'Attack (prepared / fortified)': { need: 3 }, 'Attack (hasty)': { need: 2.5 }, 'Counterattack (flank)': { need: 1 }
};

/* Tipos de unidad (icono APP-6). [clave, etiqueta (clave i18n en español), dimensión APP-6]
   Dimensión: land (marco rectangular / rombo), sea (superficie: círculo / rombo),
   sub (subsuperficie: semicírculo inferior), air (semicírculo superior). */
const TYPES = [['infantry','Infantería / asalto'],['mech','Infantería mecanizada'],['motorized','Infantería motorizada / protegida'],['armor','Carros de combate / acorazada'],['recon','Reconocimiento / caballería'],['artillery','Artillería de campaña'],['mlrs','Artillería lanzacohetes'],['mortar','Morteros'],['antitank','Contracarro'],['airdefence','Defensa antiaérea'],['engineer','Ingenieros / zapadores'],['uas','Aeronaves no tripuladas (UAS / FPV)'],['ew','Guerra electrónica'],['signal','Transmisiones'],['hq','Cuartel general / mando y control'],['supply','Abastecimiento / apoyo logístico'],['maint','Mantenimiento'],['medical','Sanidad'],['transport','Transporte'],['cbrn','Defensa NBQ'],['mp','Policía militar'],['amphibious','Infantería de marina / anfibia'],
  ['sof','Operaciones especiales'],['aviation','Helicópteros (aviación del Ejército / embarcada)'],['coastal','Defensa de costa / misiles antibuque'],['cimic','Cooperación cívico-militar (CIMIC)'],['psyops','Operaciones de información / PSYOPS'],['cyber','Ciberdefensa'],['emergency','Intervención en emergencias'],
  ['ship','Buque de combate de superficie','sea'],['amphship','Buque anfibio (LHD, LPD)','sea'],['landingcraft','Embarcaciones / lanchas de desembarco','sea'],['mcm','Guerra de minas (MCM)','sea'],['auxship','Buque de aprovisionamiento / auxiliar','sea'],['sub','Submarino','sub'],
  ['fighter','Aviones de combate (ala fija)','air'],['mpa','Patrulla marítima / ISR aéreo','air'],['airlift','Transporte aéreo / reabastecimiento','air'],
  ['unk','Sin determinar']];
const DIM = {}; TYPES.forEach(x => { DIM[x[0]] = x[2] || 'land'; });
const ECHO = ['team','squad','section','platoon','company','battalion','regiment','brigade','division','corps','army'];
/* Escalones válidos: la escala terrestre (ECHO, ordenada) + «none» (buque, aeronave o plataforma, sin escalón APP-6). */
const ECH_ALL = ECHO.concat(['none']);
const ECHL = {team:'Equipo / escuadra',squad:'Pelotón',section:'Sección OTAN (●●)',platoon:'Sección (●●●)',company:'Compañía / batería / escuadrón',battalion:'Batallón / grupo',regiment:'Regimiento / tercio / agrupación',brigade:'Brigada',division:'División',corps:'Cuerpo de ejército',army:'Ejército',none:'Sin escalón o sin determinar (buque, aeronave, plataforma)'};
const ECHM = {team:'Ø',squad:'●',section:'●●',platoon:'●●●',company:'I',battalion:'II',regiment:'III',brigade:'X',division:'XX',corps:'XXX',army:'XXXX',none:''};
/* Componente de la fuerza conjunta y relación de mando o de apoyo con la unidad superior. */
const COMP = [['','—'],['joint','Mando conjunto / CG de la fuerza'],['maritime','Marítimo / naval'],['land','Terrestre'],['air','Aéreo'],['amphibious','Anfibio (fuerza de desembarco)'],['sof','Operaciones especiales'],['cyber','Ciberespacio'],['log','Apoyo logístico conjunto']];
const REL = [['','—'],['org','Orgánica'],['opcom','OPCOM — mando operativo'],['opcon','OPCON — control operativo'],['tacom','TACOM — mando táctico'],['tacon','TACON — control táctico'],['adcon','ADCON — control administrativo'],['att','Agregada'],['seg','Segregada (de…)'],['disp','A disposición'],['ds','DS — apoyo directo'],['gs','GS — apoyo general'],['r','R — refuerzo'],['gsr','GSR — apoyo general-refuerzo'],['spt','En apoyo (relación de apoyo)']];
const RELS = {org:'ORG',opcom:'OPCOM',opcon:'OPCON',tacom:'TACOM',tacon:'TACON',adcon:'ADCON',att:'AGR',seg:'SEG',disp:'A DISP',ds:'DS',gs:'GS',r:'R',gsr:'GSR',spt:'APOYO'};

/* ---------- normalización de datos importados (IA, CSV, tablas) ----------
   Aceptan la clave interna, la etiqueta o la terminología española / OTAN
   habitual. Devuelven la clave o null si no reconocen el valor. */
const nrm = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[._]/g, ' ').replace(/\s+/g, ' ').trim();
const ECH_SYN = [
  /* mandos y agrupaciones navales (CTG 000.00, TF 00, TG, TU, TE, grupo de tareas…): sin escalón terrestre. Van primero: «CTG» sin número es compañía */
  [/^c?t[fgue][\s-]*\d/, 'none'],
  [/^(grupo|unidad|elemento|fuerza) de tareas?\b|^task (force|group|unit|element)\b|^(agrupacion|grupo|fuerza|unidad) naval\b/, 'none'],
  /* R-4: cuerpo de ejército «CE», subgrupo táctico «S/GT» y brigada con prefijo («XX-BDE») */
  [/^ce\b/, 'corps'], [/^s ?\/ ?gt\w*\b/, 'company'], [/[\s-](bde|bda|brig)$|^[a-z]{1,6}-(bde|bda|brig)\b/, 'brigade'],
  [/^(team|crew|equipo|escuadra|tripulacion|binomio)\b/, 'team'], [/^(squad|peloton|pn|pel)\b/, 'squad'], [/^section\b/, 'section'],
  [/^(platoon|pl|pltn|seccion|secc|scc|sc|sec)\b/, 'platoon'],
  [/^(company|coy|co|cia|compania|bateria|bia|bty|escuadron|esc|escuadrilla|subgrupo|sgt|ctg|troop|tp)\b/, 'company'],
  [/^(battalion|bn|btn|bon|batallon|grupo|gt|gr|btg|gad|gaca|brd|grupo tactico|squadron|sqn)\b/, 'battalion'],
  [/^(regiment|regt|rgt|rgto|regimiento|tercio|tcio|agrupacion|agrup|agr|agt|ala|wing)\b/, 'regiment'],
  [/^(brigade|bde|bda|brig|brigada|brimar|brimz|bri[a-z]{2,4})\b/, 'brigade'], [/^(division|div)\b/, 'division'], [/^(corps|cuerpo)\b/, 'corps'], [/^(army|ejercito)\b/, 'army'],
  [/^(none|ninguno|sin escalon|sin determinar|desconocido|n\/a|na|buque|unidad naval|aeronave|plataforma|ship|vessel|aircraft|platform|-)$/, 'none']
];
function normEch(v) {
  const s = nrm(v); if (!s) return null; if (ECH_ALL.includes(s)) return s;
  const k = Object.keys(ECHL).find(x => nrm(ECHL[x]) === s); if (k) return k;
  for (const [rx, key] of ECH_SYN) if (rx.test(s)) return key;
  return null;
}
const TYPE_SYN = [
  [/operaciones especiales|\bsof\b|\bfge\b|fgne|\bmoe\b|guerra naval especial|special forces|special operations/, 'sof'],
  [/submarin/, 'sub'], [/cazaminas|dragaminas|guerra de minas|\bmcm\b|mine ?counter/, 'mcm'],
  [/\blhd\b|\blpd\b|\blsd\b|\blst\b|buque anfibio|buque de asalto|amphibious (assault )?ship/, 'amphship'],
  [/lanchas? de desembarco|embarcaci.*desembarco|\blcm\b|\blcu\b|\blcac\b|\blcvp\b|landing craft/, 'landingcraft'],
  [/aprovisionamiento|buque auxiliar|petrolero|\baor\b|replenishment|auxiliary/, 'auxship'],
  [/fragata|corbeta|destructor|patrullero|buque de combate|buque de escolta|escolta naval|escoltas?\b|\bffg?\b|\bddg?\b|frigate|corvette|destroyer|warship|surface combatant/, 'ship'],
  /* defensa contra drones antes que UAS; UAS antes que helicópteros, aviones y reconocimiento («escuadrilla de aeronaves no tripuladas», «sección UAS de reconocimiento») */
  [/c-?uas|contra-?(uas|drones?\b)|anti-?drones?\b|counter-?(uas|drone)/, 'airdefence'],
  [/\buas\b|\buav\b|\brpas?\b|\bdron(es)?\b|\bdrones?\b|no tripulad|fpv|unmanned/, 'uas'],
  [/patrulla maritima|\bmpa\b|\bp-3\b|maritime patrol|awacs|aew/, 'mpa'],
  [/transporte aereo|reabastecimiento en vuelo|airlift|tanker|\ba400\b|c-?130|c-?295/, 'airlift'],
  [/\bcazas?\b|cazabombarder|avion(es)? de combate|ala fija|ataque a tierra|harrier|av-?8|eurofighter|f-?18|f-?35|fighter|fixed[- ]wing|\bcas\b/, 'fighter'],
  [/helicoptero|\bhel\b|ala rotatoria|rotary|aviacion del ejercito|famet|escuadrilla.*aeronave|nh-?90|tigre|chinook|cougar|apache|attack helo/, 'aviation'],
  [/defensa de costa|artilleria de costa|costera|misil(es)? antibuque|anti-?ship|coastal/, 'coastal'],
  [/cimic|cooperacion civico/, 'cimic'], [/psyops|operaciones psicologicas|operaciones de informacion|info ?ops|\bpsyop\b/, 'psyops'],
  [/ciber|cyber/, 'cyber'], [/emergencia|\bume\b|proteccion civil|disaster/, 'emergency'],
  [/infanteria de marina|desembarco|anfibi|\bbdd?\b|\bim\b|marine|amphib/, 'amphibious'],
  [/mecanizad|mechani|\bifv\b|pizarro|bmp/, 'mech'], [/motorizad|protegid|ruedas|wheeled|motori/, 'motorized'],
  /* «contracarro» y «anticarro» antes que «carro» */
  [/contracarro|anticarro|anti-?tank|\bat\b/, 'antitank'],
  [/carro|acorazad|tanque|armou?r|tank/, 'armor'], [/reconocimiento|caballeria|\brecce?\b|\brecon/, 'recon'],
  [/lanzacohetes|cohetes|mlrs|rocket/, 'mlrs'], [/mortero|mortar/, 'mortar'], [/antiaere|defensa aerea|\bada?\b|air defen/, 'airdefence'],
  [/artiller/, 'artillery'], [/ingenier|zapador|engineer|sapper/, 'engineer'],
  [/guerra electronica|\bew\b|electronic warfare/, 'ew'],
  [/transmisiones|signal|comunicaciones/, 'signal'], [/cuartel general|\bcg\b|\bhq\b|mando y control|puesto de mando|headquarters|\bc2\b|estado mayor|plana mayor|\bplm\b|\bpcm\b|^em\b/, 'hq'],
  /* R-4: puesto de observación (observadores, OP) como reconocimiento */
  [/puesto de observacion|puestos de observacion|observation post|\bop\b|observadores?\b/, 'recon'],
  [/sanidad|sanitari|medical|hospital|\brole ?[123]\b/, 'medical'], [/mantenimiento|maintenance/, 'maint'],
  [/abastecimiento|logistic|logistica|apoyo de servicios|\bcss\b|supply|grupo de playa|apoyo en playa/, 'supply'], [/transporte|transport/, 'transport'],
  [/\bnbq\b|\bnbqr\b|\bcbrn\b|\bnrbq\b/, 'cbrn'], [/policia militar|\bmp\b|military police/, 'mp']
];
/* Modelo de material → tipo. Se consulta después de los términos de función y antes de
   «infantería», para que «Cía. sobre Piraña» o «Bía. obús 155/52» lleguen a su tipo. Lista abierta. */
const MAT_SYN = [
  /* R-4: helicópteros navales por modelo (SH-60, SH-3D, AB-212, NH-90, Hughes 500…) */
  [/super ?puma|\bsh-?60\w?\b|\bsh-?3\w?\b|sea ?king|\blynx\b|\bmerlin\b|\bhughes\b|\bmd-?500\b|\b(ec|h)-?135\b|seahawk|\bab-?212\b|\bka-?52\b|\bmi-?(8|17|24|28|35)\b|\bhind\b|\bah-?1\w?\b|\buh-?1\w?\b|\bch-?47\b|\bmv-?22\b|osprey/, 'aviation'],
  [/\bsu-?\d{2}\b|\bmig-?\d{2}\b|mirage|rafale|typhoon|gripen|\bf-?1[56]\b|\bav-?8b?\b/, 'fighter'],
  [/\bobus|obuses|howitzer|\bcanon(es)?\b|\bm-?109|\bm-?777|\bl-?118|light gun|\bsiac\b|155 ?\/ ?52|105 ?\/ ?(14|30|37)|caesar|pzh|\bd-?(20|30)\b|\b2s(1|3|19)\b/, 'artillery'],
  [/himars|\bm-?270\b|\bsilam\b|\bbm-?(21|27|30)\b|\bgrad\b|smerch|uragan/, 'mlrs'],
  [/\bspike\b|\btow\b|\bmilan\b|javelin|kornet|konkurs|\bmetis\b|\bc-?90\b|alcotan/, 'antitank'],
  [/mistral|nasams|patriot|\bhawk\b|stinger|skyguard|aspide|roland|\btor\b|pantsir|\bbuk\b|\bs-?[34]00\b|igla|strela|manpads/, 'airdefence'],
  /* R-4: UAS por modelo (MQ-9, RQ-11…) */
  [/raven|scan ?eagle|orbiter|searcher|predator|reaper|orlan|lancet|shahed|fulmar|\b[mr]q-?\d{1,2}\w?\b|black hornet|\bheron\b|\bhermes\b|atlante|\bpuma\b/, 'uas'],
  [/radar.*(vigilancia aerea|alerta|antiaere|aire)|air surveillance radar/, 'airdefence'],
  [/radar.*(contrabateria|localizacion)|arthur|\bcobra\b|weapon locating|counter-?battery/, 'artillery'],
  [/radar|vigilancia del campo de batalla|ground surveillance/, 'recon'],
  [/leopard|abrams|\bm-?1a\d|\bm-?60\b|\bt-?(55|62|64|72|80|90)\b|challenger|leclerc|merkava/, 'armor'],
  [/centauro|\bvrcc\b/, 'recon'],
  [/\baav\w*|lvtp|\bacv\b|vehiculos? anfibios?|amphibious (assault )?vehicle/, 'amphibious'],
  [/pizarro|\bbmp|\bbmd|bradley|\bcv-?90\b|\bm-?113\b|ascod|\btoa\b/, 'mech'],
  [/pirana|piranha|vamtac|\blmv\b|lince|rg-?31|\bbmr\b|vcr ?8x8|dragon 8x8|\bbtr\b|\bbtr-?\d+|patria|\bmrap\b/, 'motorized'],
  [/bastion|\bnsm\b|exocet.*cost|harpoon.*cost/, 'coastal']
];
const GEN_SYN = [[/infanteria|infantry|asalto|fusileros|cazadores/, 'infantry']];
function normType(v) {
  const s = nrm(v); if (!s) return null; if (DIM[s]) return s;
  const k = TYPES.find(x => nrm(x[1]) === s); if (k) return k[0];
  for (const [rx, key] of TYPE_SYN.concat(MAT_SYN, GEN_SYN)) if (rx.test(s)) return key;
  return null;
}
function normSide(v) {
  const s = nrm(v); if (!s) return null;
  if (/^(r|red|rojo|roja|e|enemy|enemigo|enemiga|op|opfor|adversari\w*|hostil\w*|h|amenaza)$/.test(s) || /^(red|rojo|roja|enemig|adversari|hostil|opfor)\b/.test(s)) return 'R';
  if (/^(b|blue|azul|f|friend\w*|propi[oa]s?|amig[oa]s?)$/.test(s) || /^(blue|azul|propi|friend)\b/.test(s)) return 'B';
  return null;
}
const COMP_SYN = [
  /* componentes con nombre propio, antes que «conjunto» («Joint Force Air Component» es aéreo) */
  [/\bjfacc?\b|\bcfacc?\b|air component|componente aereo/, 'air'], [/\bjfmcc?\b|\bcfmcc?\b|maritime component|componente maritimo|^c?fao$/, 'maritime'],
  [/\bjflcc?\b|\bcflcc?\b|land component|componente terrestre/, 'land'], [/\bjfsocc?\b|\bsocc\b|componente de operaciones especiales|special operations component/, 'sof'],
  [/^c?f[ad]$|\bcatf\b|\bclf\b|fuerza de desembarco|fuerza anfibia|landing force/, 'amphibious'],
  /* R-4: Ejército del Aire (EA) y Ejército de Tierra (ET) como componente; mandos conjuntos españoles */
  [/^ea$|ejercito del aire/, 'air'], [/^et$|ejercito de tierra/, 'land'], [/\bmops\b|\bemad\b|mando de operaciones/, 'joint'],
  [/conjunt|joint|jtf|jfc|cg de la fuerza/, 'joint'], [/anfibi|desembarco|amphib|\blf\b|\batf\b/, 'amphibious'], [/maritim|naval|armada|maritime|navy|\bmcc\b/, 'maritime'],
  [/terrestr|tierra|land|\blcc\b|ejercito de tierra/, 'land'], [/aere|air|\bacc\b|ejercito del aire/, 'air'], [/especial|\bsof\b|\bsocc\b|^oe$|\bfgne\b|\bmoe\b/, 'sof'], [/ciber|cyber/, 'cyber'], [/logistic|\bjlsg\b/, 'log']];
function normComp(v) { const s = nrm(v); if (!s) return null; if (COMP.some(x => x[0] === s)) return s; for (const [rx, key] of COMP_SYN) if (rx.test(s)) return key; return null; }
const REL_SYN = [[/\bopcom\b|mando operativo|operational command/, 'opcom'], [/\bopcon\b|control operativo|operational control/, 'opcon'], [/\btacom\b|mando tactico|tactical command/, 'tacom'],
  [/\btacon\b|control tactico|tactical control/, 'tacon'], [/\badcon\b|control administrativo|administrative control/, 'adcon'],
  [/^gsr\b|general.refuerzo|conjunto.refuerzo|general support.reinforcing/, 'gsr'],
  [/^ds\b|apoyo directo|direct support/, 'ds'], [/^gs\b|apoyo general|accion de conjunto|general support/, 'gs'], [/^r\b|refuerzo|reinforc/, 'r'],
  /* «segregada de…» es la marca propia del movimiento desde la unidad de origen, distinta de «agregada» (decisión del usuario, 31-12-2026) */
  [/segregad/, 'seg'], [/a disposicion|at (the )?disposal/, 'disp'],
  [/agregad|attach|^att\b/, 'att'], [/organic|organica|^org\b/, 'org'], [/en apoyo|apoyo a|support/, 'spt']];
/* «Segregada de 2.º BIM» → «2.º BIM» (unidad de origen) */
/* S-7 y T-2: «segregada de X», «segregada al Grupo Z» y «segregada de X al Grupo Z» → origen y destino.
   En el origen el destino empieza en el primer « al », « a la(s) », « a los » o « to » y, si no hay, en el primer « a ».
   El enlace se busca en minúsculas para no partir «Cía. A»; en un texto todo en mayúsculas se acepta también «AL». */
function relParts(v) {
  const m = String(v == null ? '' : v).match(/segregad[ao]s?\s+(.+)$/i); if (!m) return { from: '', to: '' };
  const rest = m[1].trim(), fl = /[A-ZÁÉÍÓÚÑ]/.test(rest) && rest === rest.toUpperCase() ? 'i' : '';
  const f = rest.match(/^(?:del?|from)\s+(.+)$/i);
  if (!f) { const tt = rest.match(/^(?:a\s+l[ao]s?|al|a|to)\s+(.+)$/i); return { from: '', to: tt ? tt[1].trim() : '' }; }
  const fr = f[1].replace(/^(?:la|las|los)\s+/, ''); /* «de la Cía. X» → «Cía. X», como el destino; «Las Palmas» no se toca */
  const sp = fr.match(new RegExp('^(.+?)\\s+(?:al|a\\s+l[ao]s?|to)\\s+(.+)$', fl)) || fr.match(new RegExp('^(.+?)\\s+a\\s+(.+)$', fl));
  return sp ? { from: sp[1].trim(), to: sp[2].trim() } : { from: fr.trim(), to: '' };
}
function relFrom(v) { return relParts(v).from; }
function relTo(v) { return relParts(v).to; }
function normRel(v) { const s = nrm(v); if (!s) return null; if (REL.some(x => x[0] === s)) return s; for (const [rx, key] of REL_SYN) if (rx.test(s)) return key; return null; }

const MKEYS = ['critical','belt','box','avenue'];
const RESULTS = ['DECISIVE SUCCESS','SUCCESS','PARTIAL SUCCESS','NEUTRAL','FAILURE','DECISIVE FAILURE'];
const RSCORE = {'DECISIVE SUCCESS':2,'SUCCESS':1,'PARTIAL SUCCESS':0.5,'NEUTRAL':0,'FAILURE':-1,'DECISIVE FAILURE':-2};
const ADJ = {
  equal: [['1–2','DECISIVE FAILURE','No effect on target; weapon malfunction; position detected.'],['3–4','FAILURE','Missed target; no effect on the enemy.'],['5–6','NEUTRAL','Minor damage or loss; situation unchanged.'],['7–8','PARTIAL SUCCESS','Moderate damage or losses inflicted.'],['9–10','SUCCESS','Heavy damage or losses inflicted; position remains undetected.']],
  weighted: [['1–3','DECISIVE FAILURE','Losses taken by the acting side; no loss to target.'],['4–7','FAILURE','Missed target; no effect.'],['8','NEUTRAL','Inconclusive exchange (8 is not assigned in the source tool).'],['9–10','PARTIAL SUCCESS','Moderate damage or losses inflicted.']]
};
const CONTEST = {
  'equal':    ['Equal contest', 10, 10],
  'b-unequal':['Blue advantage — unequal', 10, 8],
  'b-signif': ['Blue advantage — significant', 10, 6],
  'r-unequal':['Red advantage — unequal', 8, 10],
  'r-signif': ['Red advantage — significant', 6, 10]
};

/* ---------- símbolo APP-6 (de wargaming_nato v2, ampliado con anfibio) ---------- */
function sym(u, w){
  w = w || 40; const h = Math.round(w * 1.0);
  const hos = u.side === 'R';
  const fillc = hos ? '#FF8080' : '#80E0FF';
  const dim = DIM[u.type] || 'land';
  /* marcos APP-6 por dimensión: tierra y superficie (rombo hostil; rectángulo / círculo propio), aire (semimarco superior), subsuperficie (inferior) */
  const F = d => `<${d} fill="${fillc}" stroke="#000" stroke-width="2"/>`;
  const frame = hos ? (dim === 'air' ? F('path d="M6 58 V36 L30 12 L54 36 V58"') : dim === 'sub' ? F('path d="M6 14 V36 L30 60 L54 36 V14"') : F('polygon points="30,12 58,36 30,60 2,36"'))
    : (dim === 'sea' ? F('circle cx="30" cy="36" r="21"') : dim === 'air' ? F('path d="M8 56 V38 A22 22 0 0 1 52 38 V56"') : dim === 'sub' ? F('path d="M8 16 V34 A22 22 0 0 0 52 34 V16"') : F('rect x="5" y="20" width="50" height="32"'));
  const b = hos ? {x1:16,y1:26,x2:44,y2:46} : dim === 'land' ? {x1:5,y1:20,x2:55,y2:52} : {x1:12,y1:24,x2:48,y2:48};
  const cx = 30, cy = dim === 'air' ? 42 : dim === 'sub' ? 30 : 36, W = b.x2 - b.x1, H = b.y2 - b.y1;
  const L = (a,c,d,e) => `<line x1="${a}" y1="${c}" x2="${d}" y2="${e}"/>`;
  const X = hos ? L(b.x1+3,b.y1+3,b.x2-3,b.y2-3) + L(b.x1+3,b.y2-3,b.x2-3,b.y1+3) : L(b.x1,b.y1,b.x2,b.y2) + L(b.x1,b.y2,b.x2,b.y1);
  const T = (t, s) => `<text x="${cx}" y="${cy + (s||9)/3}" text-anchor="middle" font-size="${s||9}" font-weight="800" fill="#000" stroke="none">${t}</text>`;
  const I = {
    infantry: X,
    mech: X + `<ellipse cx="${cx}" cy="${cy}" rx="${W*0.3}" ry="${H*0.27}" fill="${fillc}"/>`,
    motorized: X + L(cx, b.y1 + (hos?2:0), cx, b.y2 - (hos?2:0)),
    armor: `<ellipse cx="${cx}" cy="${cy}" rx="${W*0.34}" ry="${H*0.3}"/>`,
    recon: hos ? L(b.x1+3,b.y2-3,b.x2-3,b.y1+3) : L(b.x1,b.y2,b.x2,b.y1),
    artillery: `<circle cx="${cx}" cy="${cy}" r="${H*0.17}" fill="#000"/>`,
    mlrs: `<circle cx="${cx}" cy="${cy+3}" r="${H*0.14}" fill="#000"/><polyline points="${cx-7},${cy-3} ${cx},${cy-9} ${cx+7},${cy-3}"/>`,
    mortar: `<circle cx="${cx}" cy="${cy+6}" r="3"/>` + L(cx, cy+3, cx, cy-8) + `<polyline points="${cx-4},${cy-4} ${cx},${cy-9} ${cx+4},${cy-4}"/>`,
    antitank: `<polyline points="${b.x1+(hos?5:2)},${b.y2-(hos?2:0)} ${cx},${b.y1+(hos?2:2)} ${b.x2-(hos?5:2)},${b.y2-(hos?2:0)}"/>`,
    airdefence: `<path d="M${b.x1+4} ${b.y2-(hos?1:0)} Q ${cx} ${b.y1+(hos?-4:0)} ${b.x2-4} ${b.y2-(hos?1:0)}"/>`,
    engineer: `<path d="M${cx-11} ${cy+5} V${cy-4} H${cx+11} V${cy+5} M${cx} ${cy-4} V${cy+5}"/>`,
    uas: `<polyline points="${cx-12},${cy-5} ${cx},${cy+3} ${cx+12},${cy-5}"/><polyline points="${cx-6},${cy-5} ${cx},${cy-1} ${cx+6},${cy-5}"/>`,
    ew: T('EW', 10),
    signal: `<polyline points="${b.x1+(hos?4:6)},${b.y1+(hos?4:3)} ${cx-2},${cy+3} ${cx+2},${cy-3} ${b.x2-(hos?4:6)},${b.y2-(hos?4:3)}"/>`,
    hq: T('HQ', 10),
    supply: L(b.x1 + (hos?4:0), b.y2 - (hos?5:7), b.x2 - (hos?4:0), b.y2 - (hos?5:7)),
    maint: `<path d="M${cx-10} ${cy} H${cx+10} M${cx-10} ${cy-4} A4 4 0 0 0 ${cx-10} ${cy+4} M${cx+10} ${cy-4} A4 4 0 0 1 ${cx+10} ${cy+4}"/>`,
    medical: L(cx, cy-8, cx, cy+8) + L(cx-8, cy, cx+8, cy),
    transport: `<circle cx="${cx}" cy="${cy}" r="7"/>` + L(cx-7,cy,cx+7,cy) + L(cx,cy-7,cx,cy+7),
    cbrn: T('CBRN', 7.5),
    mp: T('MP', 10),
    amphibious: X + `<path d="M${cx-12} ${b.y2-(hos?6:5)} q4 -4 8 0 t8 0 t8 0" />`,
    sof: T('SOF', 9),
    aviation: `<path d="M${cx-12} ${cy-7} L${cx+12} ${cy+7} V${cy-7} L${cx-12} ${cy+7} Z"/>`,
    coastal: L(cx, cy+4, cx, cy-7) + `<polyline points="${cx-4},${cy-3} ${cx},${cy-8} ${cx+4},${cy-3}"/><path d="M${cx-10} ${cy+8} q3.3 -3 6.6 0 t6.6 0 t6.6 0"/>`,
    cimic: T('CIMIC', 7), psyops: T('PSYOP', 7), cyber: T('CYB', 9), emergency: T('EMG', 9),
    ship: `<path d="M${cx-13} ${cy} H${cx+13} L${cx+8} ${cy+6} H${cx-8} Z M${cx-3} ${cy} V${cy-6} H${cx+4} V${cy}"/>`,
    amphship: T('AMPH', 7.5), landingcraft: T('LC', 10), mcm: T('MCM', 8), auxship: T('AUX', 8), sub: T('SS', 10),
    fighter: T('F', 12), mpa: T('P', 12), airlift: T('C', 12), unk: ''
  };
  const ech = ECHM[u.ech] || '';
  return `<svg class="sym" width="${w}" height="${h}" viewBox="0 0 60 62" aria-hidden="true">${frame}<g stroke="#000" stroke-width="2" fill="none">${I[u.type] || ''}</g><text x="30" y="${hos || dim !== 'land' ? 10 : 16}" text-anchor="middle" font-size="${ech.length > 2 ? 8 : 10}" font-weight="800" fill="#000">${ech}</text></svg>`;
}

const FRMAP = {}; FR_CAT.forEach(g => g.items.forEach(i => { FRMAP[i[0]] = i[1]; }));

global.WGCat = { FR_CAT, FR_BASIS, FRMAP, MISSIONS, DMG_BP, DMG, HIST_RATIOS, PLAN_M, TYPES, DIM, ECHO, ECH_ALL, ECHL, ECHM, COMP, REL, RELS, MKEYS, RESULTS, RSCORE, ADJ, CONTEST, sym,
  nrm, normEch, normType, normSide, normComp, normRel , relFrom, relTo};
})(typeof window !== 'undefined' ? window : globalThis);
