// Dados dos corpos do vídeo. Valores e fontes: ver docs/DADOS.md.
// R = raio equatorial (km), Rp = raio polar (km). Para estrelas, R = Rp.
export const RSUN = 695700; // km, raio solar nominal (IAU 2015 Res. B3)
export const AU = 149597870.7;          // km (IAU 2012 Res. B2)
export const LY = 9.4607304725808e12;  // km (ano juliano x c)

const D2R = Math.PI / 180;
// meia-largura e meia-altura físicas (km) de uma fotografia: campo de visão horizontal (graus), distância (anos-luz), altura/largura
const imgHalf = (fovDeg, distLy, aspect = 1) => { const hx = Math.tan(fovDeg * D2R / 2) * distLy * LY; return [hx, hx * aspect]; };

const DEFS = [
  {
    id: 'lua', nome: 'Lua', categoria: 'Luas e planetas anões', tipo: 'Satélite natural da Terra',
    R: 1737.4, Rp: 1737.4, kind: 'rocky', tex: { tColor: ['/assets/tex/moon_color.jpg', true], tSlopes: ['/assets/tex/moon_slopes.png', false] }, opt: { gain: 1.55, relief: 1.0 },
    roll: 6.7 * D2R, inc: 4 * D2R, spinRate: 0.9 * D2R, spin0: 0.35,
    linhas: [
      ['Diâmetro', '3.474,8 km'],
      ['Comparação', '0,27 × a Terra · 1,5 × Plutão'],
      ['Distância', '384.400 km da Terra <small>(média)</small>'],
    ],
    fato: 'Mostra sempre a mesma face: gira em 27,3 dias, o mesmo tempo que leva para dar a volta na Terra.',
    credito: 'Imagem real · NASA / LRO (câmera LROC e altímetro LOLA)',
  },
  {
    id: 'terra', nome: 'Terra', categoria: 'Planetas do Sistema Solar', tipo: 'Planeta rochoso · o nosso',
    R: 6378.137, Rp: 6356.752, kind: 'earth', tex: { tDay: ['/assets/tex/earth_day8k.jpg', true], tNight: ['/assets/tex/earth_night8k.jpg', true], tClouds: ['/assets/tex/earth_clouds8k.jpg', false], tAux: ['/assets/tex/earth_aux8k.png', false] },
    opt: { relief: 2.0, atm: 0.55, halo: 2.5, sun: 1.25, glint: 1.0 },
    roll: 23.44 * D2R, inc: 10 * D2R, spinRate: 3.0 * D2R, spin0: 1.05,
    linhas: [
      ['Diâmetro', '12.742 km'],
      ['Comparação', '1,05 × Vênus · 3,67 × a Lua'],
      ['Distância', 'você está aqui <small>· a 149,6 milhões de km do Sol</small>'],
    ],
    fato: 'Não é uma esfera perfeita: o raio nos polos é 21 km menor que no equador.',
    credito: 'Imagem real · NASA Blue Marble e Black Marble · relevo GEBCO realçado 2× · atmosfera calculada',
  },
  {
    id: 'jupiter', nome: 'Júpiter', categoria: 'Planetas do Sistema Solar', tipo: 'Planeta gigante gasoso',
    R: 71492, Rp: 66854, kind: 'gas', tex: { tColor: ['/assets/tex/jupiter_color.jpg', true] }, opt: { gain: 1.15, gamma: 1.08, haze: [0.85, 0.80, 0.70, 0.08], halo: 0.005 },
    roll: 3.13 * D2R, inc: 2 * D2R, spinRate: 7.2 * D2R, spin0: 2.6,
    linhas: [
      ['Diâmetro', '139.822 km <small>(142.984 km no equador)</small>'],
      ['Comparação', '11 × a Terra · 1,2 × Saturno'],
      ['Distância', '588 a 968 milhões de km da Terra'],
    ],
    fato: 'Se fosse oco, caberiam cerca de 1.000 Terras. Seu dia dura menos de 10 horas.',
    credito: 'Imagem real · NASA / JPL / Space Science Institute (sonda Cassini)',
  },
  {
    id: 'sol', nome: 'Sol', categoria: 'Estrelas', tipo: 'Estrela anã amarela · G2 V · 5.772 K',
    R: RSUN, Rp: RSUN, kind: 'star', teff: 5772,
    roll: 7.25 * D2R, inc: 3 * D2R, spinRate: 0.6 * D2R, spin0: 0.2,
    star: { color: [1.0, 0.78, 0.45], intensity: 0.80, limb: [0.56, 0.70, 0.86], gran: 0, granFreq: 535, vis: 0.26, visPx: 3.5, visMax: 512, fac: 0.40, mottle: 0.08, spots: 1, prom: 0.9, cell: 0, cellFreq: 1, soft: 0, glow: 1.0 },
    linhas: [
      ['Diâmetro', '1,39 milhão de km'],
      ['Comparação', '109 × a Terra · 10 × Júpiter'],
      ['Distância', '149,6 milhões de km <small>· 8,3 minutos-luz</small>'],
    ],
    fato: 'Concentra 99,8% de toda a massa do Sistema Solar.',
    credito: '<b>Simulação</b>Superfície gerada por computador (granulação ampliada, manchas e proeminências ilustrativas)',
  },
  {
    id: 'sirius', nome: 'Sirius A', categoria: 'Estrelas', tipo: 'Estrela branca · A1 V · 9.845 K',
    R: 1.7144 * RSUN, Rp: 1.7144 * RSUN, kind: 'star', teff: 9845,
    roll: -12 * D2R, inc: 5 * D2R, spinRate: 0.8 * D2R, spin0: 1.0,
    star: { sat: 1.0, intensity: 0.90, limb: [0.48, 0.55, 0.62], gran: 0, granFreq: 1, vis: 0.16, visPx: 3.5, mottle: 0.18, spots: 0, cell: 0, cellFreq: 1, soft: 0, glow: 1.25 },
    linhas: [
      ['Diâmetro', '2,39 milhões de km'],
      ['Comparação', '1,71 × o Sol'],
      ['Distância', '8,6 anos-luz'],
    ],
    fato: 'A estrela mais brilhante do céu noturno. Sua companheira, Sirius B, tem a massa do Sol num corpo menor que a Terra.',
    credito: '<b>Concepção artística</b>Não há imagem real da superfície',
  },
  {
    id: 'betelgeuse', nome: 'Betelgeuse', categoria: 'Estrelas', tipo: 'Supergigante vermelha · M1–M2 · ≈ 3.600 K',
    R: 764 * RSUN, Rp: 764 * RSUN, kind: 'star', teff: 3600,
    roll: 20 * D2R, inc: 8 * D2R, spinRate: 0.35 * D2R, spin0: 0.6,
    star: { sat: 1.3, intensity: 0.80, limb: [0.60, 0.80, 0.95], gran: 0, granFreq: 1, vis: 0.08, visPx: 4, mottle: 0.065, spots: 0, cell: 0.40, cellFreq: 1.55, soft: 0.022, glow: 0.85 },
    linhas: [
      ['Diâmetro', '≈ 1,06 bilhão de km <small>(valor incerto)</small>'],
      ['Comparação', '≈ 764 × o Sol <small>(estimativas: 700 a 1.000 ×)</small>'],
      ['Distância', '≈ 550 anos-luz <small>(estimativas: 500 a 720)</small>'],
    ],
    fato: 'No lugar do Sol, engoliria Mercúrio, Vênus, Terra e Marte. Em 2026, o VLT detectou uma provável estrela companheira.',
    credito: '<b>Concepção artística</b>Baseada em imagens do ALMA e do VLT (ESO)',
  },
  // ------------------------------------------------------------------ corpos novos (etapa 2)
  {
    id: 'dimorphos', nome: 'Dimorphos', categoria: 'Asteroides e cometas', tipo: 'Asteroide · lua do asteroide Didymos',
    R: 0.0755, Rp: 0.0755, kind: 'mesh', roll: -10 * D2R, inc: -16 * D2R, spinRate: 4 * D2R, spin0: -0.41,
    opt: { model: '/assets/mesh/dimorphos', color: [0.40, 0.39, 0.38], gain: 1.0, rock: { ls: 0.45, detF: 120, bump: 0.8, alb: 0.30 } },
    linhas: [['Diâmetro', '151 m <small>(177 × 174 × 116 m)</small>'], ['Comparação', 'do tamanho de um estádio de futebol'], ['Distância', '11 milhões de km da Terra <small>(no impacto)</small>']],
    fato: 'Em 2022, a sonda DART bateu nele de propósito e encurtou sua órbita em 33 minutos. O impacto mudou sua forma: esta é a de antes.',
    credito: 'Forma real · modelo 3D das imagens da sonda DART (NASA / JHUAPL) · lado não fotografado estimado, cor e relevo fino simulados',
  },
  {
    id: 'bennu', nome: 'Bennu', categoria: 'Asteroides e cometas', tipo: 'Asteroide próximo da Terra',
    R: 0.2435, Rp: 0.2435, kind: 'mesh', roll: 6 * D2R, inc: 14 * D2R, spinRate: 4 * D2R, spin0: 1.2,
    opt: { model: '/assets/mesh/bennu', color: [0.34, 0.335, 0.33], gain: 1.0, rock: { ls: 0.45, detF: 60, bump: 0.8, alb: 0.30 } },
    linhas: [['Diâmetro', '≈ 490 m <small>(484 a 490, conforme o modelo)</small>'], ['Comparação', '3,2 × Dimorphos'], ['Distância', 'passa perto da Terra a cada 6 anos']],
    fato: 'Um monte de pedras soltas. Em 2023, a sonda OSIRIS-REx trouxe 121,6 gramas dele: a maior amostra de asteroide já coletada.',
    credito: 'Forma real · modelo 3D da sonda OSIRIS-REx (NASA / Goddard / University of Arizona) · cor e relevo fino simulados',
  },
  {
    id: 'c67p', nome: 'Cometa 67P', rotulo: 'Cometa 67P', categoria: 'Asteroides e cometas', tipo: 'Cometa Churyumov–Gerasimenko',
    R: 2.52, Rp: 2.52, kind: 'mesh', roll: -20 * D2R, inc: 20 * D2R, spinRate: 2.2 * D2R, spin0: 2.3,
    opt: { model: '/assets/mesh/c67p', color: [0.36, 0.355, 0.35], gain: 0.9, rock: { ls: 0.45, detF: 6, bump: 0.3, alb: 0.18 } },
    linhas: [['Tamanho', '≈ 5 km de ponta a ponta <small>(4,3 km na ficha da ESA)</small>'], ['Comparação', '≈ 10 × Bennu'], ['Distância', '1,2 a 5,7 ua do Sol']],
    fato: 'Primeiro cometa a ter uma sonda em órbita e um pouso (Rosetta e Philae, 2014). Os jatos de gás encurtaram seu dia em 20 minutos.',
    credito: 'Forma real · modelo 3D da missão Rosetta (ESA / MPS / LAM / PSI) · cor e relevo fino simulados, sem a cauda',
  },
  {
    id: 'eros', nome: 'Eros', categoria: 'Asteroides e cometas', tipo: 'Asteroide próximo da Terra',
    // R = metade da maior corda do modelo de forma (32,8 km), como no 67P
    R: 16.41, Rp: 16.41, kind: 'mesh', roll: -24 * D2R, inc: 22 * D2R, spinRate: 4 * D2R, spin0: 0.3,
    opt: { model: '/assets/mesh/eros', color: [0.27, 0.255, 0.23], gain: 1.0, rock: { ls: 0.20, detF: 3, bump: 0.35, alb: 0.25 } },
    linhas: [['Tamanho', '≈ 33 km de ponta a ponta <small>(34,4 km na ficha da NASA)</small>'], ['Comparação', '≈ 7 × o cometa 67P'], ['Distância', '1,1 a 1,8 ua do Sol']],
    fato: 'Primeiro asteroide a receber um pouso: a sonda NEAR Shoemaker, em 2001. Gira deitado, com o eixo a 89° da órbita.',
    credito: 'Forma real · modelo 3D da sonda NEAR Shoemaker (NASA / JHUAPL, R. Gaskell) · cor e relevo fino simulados',
  },
  {
    id: 'vesta', nome: 'Vesta', categoria: 'Asteroides e cometas', tipo: 'Asteroide · o segundo maior do cinturão',
    R: 280.9, Rp: 226.3, kind: 'rocky', tex: { tColor: ['/assets/tex/vesta.jpg', true] }, opt: { gain: 1.9, gamma: 1.0 },
    roll: 12 * D2R, inc: 8 * D2R, spinRate: 2.4 * D2R, spin0: 1.0,
    linhas: [['Diâmetro', '523 km <small>(médio · 569 × 554 × 453 km)</small>'], ['Comparação', '≈ 15 × Eros'], ['Distância', '2,1 a 2,6 ua do Sol <small>· cinturão de asteroides</small>']],
    fato: 'Uma cratera de 500 km cobre o polo sul: quase o diâmetro inteiro de Vesta. No centro dela há um pico com cerca de 20 km de altura.',
    credito: 'Imagem real · NASA / JPL-Caltech / UCLA / MPS / DLR / IDA (sonda Dawn)',
  },
  {
    id: 'plutao', nome: 'Plutão', categoria: 'Luas e planetas anões', tipo: 'Planeta anão',
    R: 1188.3, Rp: 1188.3, kind: 'rocky', tex: { tColor: ['/assets/tex/pluto.jpg', true] }, opt: { gain: 1.75, gamma: 1.05 },
    roll: -14 * D2R, inc: 32 * D2R, spinRate: 1.6 * D2R, spin0: 2.75,
    linhas: [['Diâmetro', '2.377 km'], ['Comparação', '0,68 × a Lua'], ['Distância', '4,4 a 7,3 bilhões de km do Sol']],
    fato: 'O "coração" é uma planície de gelo de nitrogênio, sem crateras. O sul estava na noite polar quando a sonda passou, em 2015.',
    credito: 'Imagem real · NASA / Johns Hopkins APL / SwRI (New Horizons) · cor realçada atenuada',
  },
  {
    id: 'mercurio', nome: 'Mercúrio', categoria: 'Planetas do Sistema Solar', tipo: 'Planeta rochoso · o menor de todos',
    R: 2440.53, Rp: 2438.26, kind: 'rocky', tex: { tColor: ['/assets/tex/mercury.jpg', true] }, opt: { gain: 1.9, gamma: 1.0 },
    roll: 2 * D2R, inc: 5 * D2R, spinRate: 1.0 * D2R, spin0: 0.6,
    linhas: [['Diâmetro', '4.879 km'], ['Comparação', '1,4 × a Lua · 0,38 × a Terra'], ['Distância', '77 a 222 milhões de km da Terra']],
    fato: 'Um dia em Mercúrio, de um nascer do sol ao outro, dura 176 dias terrestres: dois anos inteiros de Mercúrio.',
    credito: 'Imagem real · NASA / JHUAPL / Carnegie (sonda MESSENGER) · cor realçada atenuada',
  },
  {
    id: 'ganimedes', nome: 'Ganimedes', categoria: 'Luas e planetas anões', tipo: 'Lua de Júpiter · a maior do Sistema Solar',
    R: 2631.2, Rp: 2631.2, kind: 'rocky', tex: { tColor: ['/assets/tex/ganymede.jpg', true] }, opt: { gain: 1.7, gamma: 1.0 },
    roll: 6 * D2R, inc: 4 * D2R, spinRate: 1.4 * D2R, spin0: 4.4,
    linhas: [['Diâmetro', '5.262 km'], ['Comparação', '1,08 × Mercúrio · 1,5 × a Lua'], ['Distância', '589 a 969 milhões de km da Terra']],
    fato: 'A maior lua do Sistema Solar: é maior que o planeta Mercúrio e a única lua com campo magnético próprio.',
    credito: 'Imagem real · NASA / JPL / USGS (sondas Voyager e Galileo)',
  },
  {
    id: 'marte', nome: 'Marte', categoria: 'Planetas do Sistema Solar', tipo: 'Planeta rochoso',
    R: 3396.19, Rp: 3376.2, kind: 'rocky', tex: { tColor: ['/assets/tex/mars_v2.jpg', true] }, opt: { gain: 1.5, gamma: 1.0, haze: [0.85, 0.72, 0.66, 0.12], halo: 0.006 },
    roll: 25.19 * D2R, inc: 8 * D2R, spinRate: 2.6 * D2R, spin0: 2.1,
    linhas: [['Diâmetro', '6.779 km'], ['Comparação', '0,53 × a Terra'], ['Distância', '55 a 401 milhões de km da Terra']],
    fato: 'O dia marciano dura 24 h 39 min, quase igual ao nosso. Tem o maior cânion do Sistema Solar, com 3.870 km de comprimento.',
    credito: 'Imagem real · NASA / JPL / USGS (sondas Viking) · cores corrigidas (tools/corrigir_marte.py)',
  },
  {
    id: 'ceres', nome: 'Ceres', categoria: 'Luas e planetas anões', tipo: 'Planeta anão · no cinturão de asteroides',
    R: 482.1, Rp: 445.9, kind: 'rocky', tex: { tColor: ['/assets/tex/ceres.jpg', true] }, opt: { gain: 1.8, gamma: 1.0 },
    roll: 4 * D2R, inc: 8 * D2R, spinRate: 2.2 * D2R, spin0: 3.9,
    linhas: [['Diâmetro', '939 km <small>(médio)</small>'], ['Comparação', '1,8 × Vesta · 0,27 × a Lua'], ['Distância', '2,5 a 3,0 ua do Sol <small>· cinturão de asteroides</small>']],
    fato: 'O maior corpo entre Marte e Júpiter. As manchas brilhantes, como as da cratera Occator, são depósitos de sal.',
    credito: 'Imagem real · NASA / JPL-Caltech / UCLA / MPS / DLR / IDA (sonda Dawn)',
  },
  {
    id: 'netuno', nome: 'Netuno', categoria: 'Planetas do Sistema Solar', tipo: 'Planeta gigante de gelo',
    R: 24764, Rp: 24341, kind: 'gas', tex: { tColor: ['/assets/tex/neptune.jpg', true] }, opt: { gain: 1.2, gamma: 1.0, haze: [0.45, 0.60, 0.95, 0.10] },
    roll: 28.3 * D2R, inc: 6 * D2R, spinRate: 5.5 * D2R, spin0: 2.9,
    linhas: [['Diâmetro', '49.244 km'], ['Comparação', '3,9 × a Terra'], ['Distância', '4,3 a 4,7 bilhões de km da Terra']],
    fato: 'O primeiro planeta achado por cálculo: a matemática previu onde ele estava antes de alguém vê-lo, em 1846.',
    credito: 'Imagem real · NASA / JPL (Voyager 2) · mapa criado por Björn Jónsson',
  },
  {
    id: 'urano', nome: 'Urano', categoria: 'Planetas do Sistema Solar', tipo: 'Planeta gigante de gelo',
    R: 25559, Rp: 24973, kind: 'gas', tex: { tColor: ['/assets/tex/uranus.jpg', true] }, opt: { gain: 1.12, gamma: 1.0, haze: [0.60, 0.85, 0.90, 0.10] },
    roll: 82 * D2R, inc: 8 * D2R, spinRate: 4.5 * D2R, spin0: 0.3,
    linhas: [['Diâmetro', '50.724 km'], ['Comparação', '1,03 × Netuno · 4 × a Terra'], ['Distância', '2,6 a 3,2 bilhões de km da Terra']],
    fato: 'Gira deitado: o eixo está tombado 98°. Por isso, cada polo passa 21 anos seguidos no escuro.',
    credito: 'Imagem real · NASA / JPL (Voyager 2) · mapa de Solar System Scope (CC BY 4.0)',
  },
  {
    id: 'saturno', nome: 'Saturno', categoria: 'Planetas do Sistema Solar', tipo: 'Planeta gigante gasoso',
    R: 60268, Rp: 54364, kind: 'ringed', ext: 2.35, focus: 0.40, tagR: 0.95,
    tex: { tColor: ['/assets/tex/saturn.jpg', true], tRing: ['/assets/tex/saturn_ring.png', true, true] },
    opt: { gain: 1.15, gamma: 1.0, ringIn: 74510 / 60268, ringOut: 140390 / 60268, ringGain: 1.25 },
    roll: -17 * D2R, inc: 17 * D2R, spinRate: 6.5 * D2R, spin0: 0.8,
    linhas: [['Diâmetro', '116.464 km <small>(sem os anéis)</small>'], ['Comparação', '9,1 × a Terra · anéis principais: 273.600 km'], ['Distância', '1,2 a 1,7 bilhão de km da Terra']],
    fato: 'Os anéis têm, em geral, só 10 metros de espessura. Saturno é o único planeta menos denso que a água.',
    credito: 'Imagem real · NASA / JPL (Cassini, Voyager) · mapa e anéis criados por Björn Jónsson',
  },
  {
    id: 'neutron', nome: 'Estrela de nêutrons', rotulo: 'Estrela de nêutrons', categoria: 'Restos de estrelas', tipo: 'Pulsar PSR J0030+0451',
    R: 12.5, Rp: 12.5, kind: 'star', teff: 25000,
    // gira de verdade 205 vezes por segundo; no vídeo, uma volta a cada 22,5 s (fora de escala), com os feixes
    roll: 18 * D2R, inc: 6 * D2R, spinRate: 16 * D2R, spin0: 2.2,
    star: { color: [0.66, 0.80, 1.0], intensity: 1.25, limb: [0.42, 0.34, 0.28], mottle: 0.03, glow: 1.5, beam: 0.36, beamW: 0.13, beamTilt: 50 * D2R },
    linhas: [['Diâmetro', '≈ 25 km <small>(23 a 29 km, conforme o modelo)</small>'], ['Comparação', 'a massa do Sol no tamanho de uma cidade'], ['Distância', '≈ 1.100 anos-luz']],
    fato: 'É o núcleo que sobra de uma estrela que explodiu. Gira 205 vezes por segundo, e os feixes de rádio dos polos varrem o espaço como um farol: é esse piscar que os radiotelescópios captam.',
    credito: '<b>Concepção artística</b>Tamanho medido pelo telescópio NICER (NASA) · feixes ilustrativos, giro muito mais lento que o real',
  },
  {
    id: 'trappist1e', nome: 'TRAPPIST-1 e', categoria: 'Exoplanetas', tipo: 'Exoplaneta rochoso · zona habitável',
    R: 0.920 * 6378.1, Rp: 0.920 * 6378.1, kind: 'exo',
    roll: 8 * D2R, inc: 6 * D2R, spinRate: 1.2 * D2R, spin0: 0.4,
    opt: { rock: 1, c1: [0.20, 0.19, 0.18], c2: [0.40, 0.37, 0.34], c3: [0.44, 0.41, 0.38], cloud: 0, tint: [1.0, 0.62, 0.42], haze: [0.75, 0.55, 0.45, 0.10], seed: [3.3, 1.2, 7.7], gain: 1.35 },
    linhas: [['Diâmetro', '≈ 11.700 km'], ['Comparação', '0,92 × a Terra'], ['Distância', '40,7 anos-luz']],
    fato: 'Um dos sete planetas da anã vermelha TRAPPIST-1. O telescópio James Webb ainda não conseguiu dizer se ele tem atmosfera.',
    credito: '<b>Concepção artística</b>Não há imagem real: superfície e cor são desconhecidas',
  },
  {
    id: 'venus', nome: 'Vênus', categoria: 'Planetas do Sistema Solar', tipo: 'Planeta rochoso · coberto de nuvens',
    R: 6051.8, Rp: 6051.8, kind: 'exo',
    roll: -3 * D2R, inc: 5 * D2R, spinRate: -1.5 * D2R, spin0: 0.7,
    opt: { c1: [0.80, 0.74, 0.60], c2: [0.90, 0.85, 0.72], c3: [0.86, 0.80, 0.66], band: 4, turb: 0.5, haze: [0.95, 0.90, 0.75, 0.35], seed: [5.2, 0.8, 3.9], gain: 1.12 },
    linhas: [['Diâmetro', '12.104 km'], ['Comparação', '0,95 × a Terra'], ['Distância', '38 a 261 milhões de km da Terra']],
    fato: 'Em Vênus, o dia dura mais que o ano: 243 dias para girar, 225 para dar a volta no Sol. E o planeta gira ao contrário.',
    credito: '<b>Simulação</b>Topo das nuvens gerado por computador · em luz visível quase não há detalhes',
  },
  {
    id: 'k218b', nome: 'K2-18 b', categoria: 'Exoplanetas', tipo: 'Exoplaneta · subnetuno',
    R: 2.610 * 6378.1, Rp: 2.610 * 6378.1, kind: 'exo',
    roll: -10 * D2R, inc: 5 * D2R, spinRate: 1.6 * D2R, spin0: 1.4,
    opt: { c1: [0.24, 0.42, 0.54], c2: [0.30, 0.50, 0.60], c3: [0.40, 0.58, 0.64], band: 6, turb: 0.10, tint: [1.0, 0.80, 0.64], haze: [0.45, 0.66, 0.85, 0.7], seed: [1.1, 4.2, 2.6], gain: 1.2 },
    linhas: [['Diâmetro', '≈ 33.300 km <small>(estimativas: 29 a 33 mil)</small>'], ['Comparação', '2,6 × a Terra'], ['Distância', '124 anos-luz']],
    fato: 'O James Webb detectou metano e gás carbônico na atmosfera. Um possível sinal de moléculas ligadas à vida (2025) não foi confirmado.',
    credito: '<b>Concepção artística</b>Não há imagem real: a cor é desconhecida',
  },
  {
    id: 'wasp17b', nome: 'WASP-17 b', categoria: 'Exoplanetas', tipo: 'Exoplaneta · Júpiter quente',
    R: 1.932 * 71492, Rp: 1.932 * 71492, kind: 'exo',
    roll: 12 * D2R, inc: 4 * D2R, spinRate: 0.8 * D2R, spin0: 2.2,
    opt: { c1: [0.50, 0.46, 0.50], c2: [0.70, 0.64, 0.60], c3: [0.42, 0.42, 0.52], band: 5, turb: 0.26, tint: [0.97, 0.98, 1.0], haze: [0.70, 0.74, 0.88, 0.75], night: [0.022, 0.004, 0.001], seed: [6.1, 2.4, 0.9], gain: 1.15 },
    linhas: [['Diâmetro', '≈ 276 mil km'], ['Comparação', '1,9 × Júpiter, com metade da massa'], ['Distância', '≈ 1.300 anos-luz']],
    fato: 'Um dos planetas menos densos conhecidos. Em 2023, o James Webb achou sinais de nuvens de cristais de quartzo na atmosfera.',
    credito: '<b>Concepção artística</b>Não há imagem real: a aparência é desconhecida',
  },
  {
    id: 'proxima', nome: 'Proxima Centauri', categoria: 'Estrelas', tipo: 'Anã vermelha · M5.5 V · ≈ 3.000 K',
    R: 0.1542 * RSUN, Rp: 0.1542 * RSUN, kind: 'star', teff: 3042,
    roll: 10 * D2R, inc: 6 * D2R, spinRate: 0.7 * D2R, spin0: 0.3,
    star: { sat: 1.7, intensity: 0.90, limb: [0.52, 0.76, 0.94], vis: 0.23, visPx: 3.5, mottle: 0.11, glow: 0.8, seed: [2.2, 0.4, 1.3],
      spotList: [[22, -30, 0.11], [18, -12, 0.06], [-28, 25, 0.13], [-14, 48, 0.05], [40, 60, 0.08], [-35, -70, 0.09], [5, 130, 0.1], [-20, 200, 0.12]] },
    linhas: [['Diâmetro', '≈ 215 mil km <small>(medida direta: 196 mil)</small>'], ['Comparação', '1,5 × Júpiter · 0,15 × o Sol'], ['Distância', '4,25 anos-luz']],
    fato: 'A estrela mais próxima do Sol. É menor que alguns planetas gigantes, como WASP-17 b.',
    credito: '<b>Concepção artística</b>Não há imagem real da superfície',
  },
  {
    id: 'aldebaran', nome: 'Aldebaran', categoria: 'Estrelas', tipo: 'Gigante laranja · K5 III · ≈ 3.900 K',
    R: 45.1 * RSUN, Rp: 45.1 * RSUN, kind: 'star', teff: 3927,
    roll: -8 * D2R, inc: 5 * D2R, spinRate: 0.5 * D2R, spin0: 1.1,
    star: { sat: 1.3, intensity: 1.0, limb: [0.58, 0.76, 0.92], vis: 0.15, visPx: 4, mottle: 0.05, cell: 0.12, cellFreq: 3.6, soft: 0.004, glow: 0.9, seed: [4.4, 1.9, 3.2] },
    linhas: [['Diâmetro', '≈ 63 milhões de km'], ['Comparação', '≈ 45 × o Sol'], ['Distância', '≈ 67 anos-luz']],
    fato: 'O olho da constelação de Touro. A sonda Pioneer 10 viaja na direção dela e deve passar por lá em cerca de 2 milhões de anos.',
    credito: '<b>Concepção artística</b>Não há imagem real da superfície',
  },
  {
    id: 'rigel', nome: 'Rigel', categoria: 'Estrelas', tipo: 'Supergigante azul · B8 Ia · ≈ 12.100 K',
    R: 74.1 * RSUN, Rp: 74.1 * RSUN, kind: 'star', teff: 12100,
    roll: 14 * D2R, inc: 5 * D2R, spinRate: 0.6 * D2R, spin0: 2.0,
    star: { sat: 1.2, intensity: 0.92, limb: [0.48, 0.54, 0.60], vis: 0.16, visPx: 3.5, mottle: 0.18, glow: 1.3, seed: [0.7, 5.5, 2.1] },
    linhas: [['Diâmetro', '≈ 103 milhões de km'], ['Comparação', '≈ 74 × o Sol <small>(estimativas: 67 a 80 ×)</small>'], ['Distância', '≈ 860 anos-luz']],
    fato: 'A estrela mais brilhante de Órion. Brilha como 60 mil a 120 mil sóis, conforme a medida.',
    credito: '<b>Concepção artística</b>Não há imagem real da superfície',
  },
  {
    id: 'vycma', nome: 'VY Canis Majoris', rotulo: 'VY CMa', categoria: 'Estrelas', tipo: 'Hipergigante vermelha · ≈ 3.500 K',
    R: 1420 * RSUN, Rp: 1420 * RSUN, kind: 'star', teff: 3490,
    roll: -15 * D2R, inc: 8 * D2R, spinRate: 0.3 * D2R, spin0: 2.9,
    star: { sat: 1.35, intensity: 0.74, limb: [0.62, 0.82, 0.96], vis: 0.08, visPx: 4, mottle: 0.075, cell: 0.46, cellFreq: 1.3, soft: 0.03, glow: 0.9, seed: [3.1, 1.7, 5.2] },
    linhas: [['Diâmetro', '≈ 1,98 bilhão de km'], ['Comparação', '≈ 1.420 × o Sol <small>(± 120, por interferometria)</small>'], ['Distância', '≈ 3.800 anos-luz']],
    fato: 'Uma das maiores estrelas com tamanho medido diretamente. No lugar do Sol, passaria da órbita de Júpiter.',
    credito: '<b>Concepção artística</b>Não há imagem real da superfície',
  },
  {
    id: 'st218', nome: 'Stephenson 2-18', rotulo: 'St 2-18', categoria: 'Estrelas', tipo: 'Hipergigante vermelha · ≈ 3.200 K',
    R: 1840 * RSUN, Rp: 1840 * RSUN, kind: 'star', teff: 3200,
    roll: 9 * D2R, inc: 6 * D2R, spinRate: 0.25 * D2R, spin0: 0.9,
    star: { sat: 1.4, intensity: 0.66, limb: [0.64, 0.84, 0.97], vis: 0.08, visPx: 4, mottle: 0.075, cell: 0.44, cellFreq: 1.75, soft: 0.028, glow: 0.85, seed: [7.3, 2.2, 0.6] },
    linhas: [['Diâmetro', '≈ 2,6 bilhões de km <small>(2,1 a 3,0: muito incerto)</small>'], ['Comparação', '≈ 1.800 × o Sol <small>(estimativas: 1.500 a 2.150)</small>'], ['Distância', '≈ 19.000 anos-luz <small>(incerta)</small>']],
    fato: 'Talvez a maior estrela conhecida. O tamanho não foi medido: é calculado pelo brilho, e a distância é duvidosa.',
    credito: '<b>Concepção artística</b>Não há imagem real da superfície',
  },
  {
    id: 'orbita', nome: 'Órbita de Netuno', rotulo: 'Órbita de Netuno', categoria: 'Sistema Solar', tipo: 'Sistema Solar · até o último planeta',
    R: 30.07 * AU, Rp: 30.07 * AU, kind: 'orbits', tagR: 0.55,
    // os planetas andam nas órbitas com tempo acelerado (anoSeg segundos de vídeo por ano; período de Kepler a^1,5)
    opt: { rot: 0.22, cosI: 0.46, anoSeg: 1.2, orbits: [[1, 1.0, 0.75, 2.6], [0.6382, 0.75, 2.5, 2.4], [0.3172, 0.75, 4.1, 3.0], [0.1730, 0.75, 5.5, 3.3], [0.0507, 0.5, 1.2, 1.4], [0.0333, 0.6, 3.3, 1.5]] },
    marks: [{ t: 'Sol', p: [0, 0], side: 'd' }, { t: 'Netuno', p: [Math.cos(0.75), Math.sin(0.75)], side: 'r', orb: 0 }, { t: 'Urano', p: [0.6382 * Math.cos(2.5), 0.6382 * Math.sin(2.5)], side: 'l', orb: 1 },
      { t: 'Saturno', p: [0.3172 * Math.cos(4.1), 0.3172 * Math.sin(4.1)], side: 'l', orb: 2 }, { t: 'Júpiter', p: [0.1730 * Math.cos(5.5), 0.1730 * Math.sin(5.5)], side: 'r', orb: 3 }],
    linhas: [['Diâmetro', '9 bilhões de km <small>· 60 ua</small>'], ['Comparação', '≈ 3,5 × Stephenson 2-18'], ['Distância', 'a luz do Sol leva 4,2 horas até Netuno']],
    fato: 'Todos os planetas cabem aqui dentro. A Terra gira no menor dos círculos desenhados, a 1 ua do Sol.',
    credito: '<b>Diagrama em escala</b>Órbitas reais vistas em perspectiva inclinada · planetas ampliados · tempo acelerado: 1 ano em 1,2 s',
  },
  {
    id: 'oort', ring: true, nome: 'Nuvem de Oort', categoria: 'Sistema Solar', tipo: 'Limite do Sistema Solar · hipotética',
    R: 100000 * AU, Rp: 100000 * AU, kind: 'points',
    opt: { gen: 'oort', count: 110000, inner: 0.03, tilt: 0.42, rot: 0.2, spinRate: 0.035, size: 1.5, gain: 0.34, gainSmall: 0.2, depth: 0.5, haze: 7000, hazeGain: 0.0085 },
    linhas: [['Diâmetro', '≈ 3,2 anos-luz <small>(borda incerta: 0,3 a 3,2)</small>'], ['Comparação', '≈ 3.300 × a órbita de Netuno'], ['Distância', 'começa a 2.000–5.000 ua do Sol']],
    fato: 'Nunca foi vista: é uma previsão. A Voyager 1, que chegou a 1 dia-luz da Terra em novembro de 2026, levaria 300 anos até ela.',
    credito: '<b>Concepção artística</b>Região prevista por modelos · nunca observada',
  },
  {
    id: 'omegacen', focus: 0.72, ext: 1.6, nome: 'Omega Centauri', categoria: 'Aglomerados de estrelas', tipo: 'Aglomerado globular',
    // simulação 3D (fase 3 da v2). A foto real usada até a v1 era:
    // kind: 'image', tex: { tImg: ['/assets/tex/omegacen.jpg', true, true] },
    // opt: { halfKm: imgHalf(50.88 / 60, 17710), gain: 1.25, black: 0.03, alphaK: 2.5, feather: 0.62, gamma: 1.15 },
    // Perfil: núcleo 2,37′ (12 al = 0,16 R) e meia-luz 5′ (26 al), Harris 1996 (edição de 2010); estrelas até 2,2 R.
    R: 75 * LY, Rp: 75 * LY, kind: 'proc',
    opt: { mode: 1, q: 0.93, re: 0.16, rt: 2.2, edge: 1.6, gamma: 0.6, gain: 0.07, colC: [1.0, 0.90, 0.76], colO: [0.92, 0.88, 0.82],
      gen: 'globular', count: 300000, rc: 0.16, flat: 0.93, size: 1.5, ptsGain: 2.2, depth: 0.2, spinRate: 2.0 * D2R, tilt: 30 * D2R },
    linhas: [['Diâmetro', '≈ 150 anos-luz <small>(parte visível)</small>'], ['Comparação', '≈ 47 × a Nuvem de Oort'], ['Distância', '17.700 anos-luz']],
    fato: 'Cerca de 10 milhões de estrelas. Em 2024, o Hubble achou no centro 7 estrelas rápidas demais: sinal de um buraco negro.',
    credito: '<b>Simulação</b>Estrelas em 3D com o perfil e as populações medidos · calibrada pela foto do ESO / INAF-VST · giro acelerado',
  },
  {
    // concepção artística no tamanho medido (a foto real do JWST é uma mancha de poucos pixels, maior que a galáxia)
    id: 'jades', focus: 0.72, ext: 1.4, nome: 'JADES-GS-z14-0', categoria: 'Galáxias', tipo: 'Galáxia do início do universo',
    R: 850 * LY, Rp: 850 * LY, kind: 'proc',
    opt: { mode: 2, q: 0.80, re: 0.30, n: 1, edge: 1.05, gamma: 0.80, gain: 1.5, colC: [0.72, 0.84, 1.0], colO: [0.55, 0.68, 1.0], rot: 20 * D2R },
    linhas: [['Diâmetro', '≈ 1.700 anos-luz'], ['Comparação', '≈ 60 × menor que a Via Láctea'], ['Distância', 'a luz viajou 13,5 bilhões de anos <small>· recorde até 2025</small>']],
    fato: 'Vista como era 290 milhões de anos depois do Big Bang: uma galáxia jovem, pequena e cheia de estrelas recém-nascidas.',
    credito: '<b>Concepção artística</b>no tamanho medido pelo JWST (NASA / ESA / CSA / STScI) · na foto real ela é uma mancha de poucos pixels',
  },
  {
    id: 'lmc', focus: 0.72, nome: 'Grande Nuvem de Magalhães', rotulo: 'Grande Nuvem', categoria: 'Galáxias', tipo: 'Galáxia anã · satélite da Via Láctea',
    R: 16275 * LY, Rp: 16275 * LY, kind: 'image', ring: true, tex: { tImg: ['/assets/tex/lmc.jpg', true, true] },
    // disco inclinado 35° com a linha dos nós em PA 130° (van der Marel e Kallivayalil 2014); gira no sentido horário, acelerado
    opt: { halfKm: [6737 / 2 * 3.918 * LY, 6536 / 2 * 3.918 * LY], rot: -16.9 * D2R, gain: 1.3, black: 0.06, alphaK: 3, feather: 0.6, gamma: 1.1,
      disk: { cosI: 0.82, pa: (130 - 90) * D2R, spin: 1.6, r0: 0.25 } },
    linhas: [['Diâmetro', '≈ 32 mil anos-luz <small>(o disco fraco vai além da foto)</small>'], ['Comparação', '≈ 1/3 da Via Láctea'], ['Distância', '162 mil anos-luz']],
    fato: 'Visível a olho nu do Brasil. Em 1987 explodiu nela a supernova mais próxima observada em séculos.',
    credito: 'Imagem real · CTIO / NOIRLab / NSF / AURA / SMASH / D. Nidever · giro acelerado',
  },
  {
    id: 'vialactea', focus: 0.72, ext: 1.3, nome: 'Via Láctea', categoria: 'Galáxias', tipo: 'Galáxia espiral barrada · a nossa',
    R: 50000 * LY, Rp: 50000 * LY, kind: 'image', tex: { tImg: ['/assets/tex/milkyway.jpg', true, true] },
    // desenho visto de frente, mostrado inclinado 38° e girando no sentido horário (como visto do polo norte galáctico), acelerado
    // o desenho vai até ≈ 60 mil al do centro; a máscara apaga a partir de ≈ 40 mil para o disco visível ter ≈ 100 mil al,
    // o mesmo critério da Andrômeda (as duas lado a lado na proporção do cartão, 1 para 1,5 a 1,7)
    opt: { halfKm: [2800 * 24.30 * LY, 2800 * 24.30 * LY], gain: 1.15, black: 0.02, alphaK: 3, feather: 0.66, mask: [0.86, 0.86], gamma: 1.05,
      disk: { cosI: 1.0, cosIv: 0.79, spin: 1.6, r0: 0.14 } },
    marks: [{ t: 'Sol', p: [0.0, -0.522], side: 'r' }],
    linhas: [['Diâmetro', '≈ 100 mil anos-luz'], ['Comparação', '≈ 3 × a Grande Nuvem de Magalhães'], ['Distância', 'você está aqui <small>· a 26.700 anos-luz do centro</small>']],
    fato: 'Entre 100 e 400 bilhões de estrelas. Não existe foto de fora: o desenho vem de medidas feitas aqui de dentro.',
    credito: '<b>Concepção artística</b>NASA / JPL-Caltech / R. Hurt (SSC/Caltech) · vista inclinada, giro acelerado',
  },
  {
    id: 'andromeda', focus: 0.72, ext: 1.15, nome: 'Andrômeda', categoria: 'Galáxias', tipo: 'Galáxia espiral · M31',
    // mosaico do Hubble em luz visível, completado nas bordas por tools/compor_m31.py (eixo maior na horizontal, núcleo no centro)
    R: 75000 * LY, Rp: 75000 * LY, kind: 'image', tex: { tImg: ['/assets/tex/m31_hst.jpg', true, true] },
    // realce asinh: o disco fraco aparece até ≈ 75 mil al do centro (150 mil de diâmetro, a medida do cartão)
    opt: { halfKm: [3072 * 28.089 * LY, 960 * 28.089 * LY], rot: 28 * D2R, gain: 1.0, black: 0.0003, stretch: 0.02, alphaK: 4, feather: 0.45, mask: [1.0, 1.0], gamma: 1.0,
      disk: { cosI: 0.26, spin: 1.3, r0: 0.10 } },
    linhas: [['Diâmetro', '≈ 150 mil anos-luz'], ['Comparação', '≈ 1,7 × a Via Láctea <small>(pela mesma medida)</small>'], ['Distância', '2,5 milhões de anos-luz']],
    fato: 'O objeto mais distante visível a olho nu. A colisão com a Via Láctea não é certa: um estudo de 2025 dá 50% de chance.',
    credito: 'Imagem real em luz visível · NASA / ESA / B. Williams (Univ. of Washington), mosaico do Hubble de 2025 · bordas completadas por simetria, giro acelerado',
  },
  {
    id: 'ic1101', focus: 0.72, ext: 2.3, nome: 'IC 1101', categoria: 'Galáxias', tipo: 'Galáxia elíptica gigante',
    // simulação calibrada pela foto do Legacy Surveys (forma, cor), sem as estrelas da Via Láctea na frente.
    // A foto usada até a v1: kind 'image', '/assets/tex/ic1101.jpg', halfKm [1500 * 1309 * LY, ...]
    R: 180000 * LY, Rp: 180000 * LY, kind: 'proc',
    opt: { mode: 0, q: 0.62, re: 0.30, n: 4, edge: 1.4, gamma: 0.3, gain: 2.0, // gamma = β do realce asinh
      colC: [1.0, 0.74, 0.46], colO: [1.0, 0.82, 0.58], rot: -55 * D2R,
      tumble: 0.20, qAmp: 0.05, paAmp: 2 * D2R,
      gen: 'gcs', count: 5000, core: 0.5, rmax: 1.6, flat: 0.75, size: 1.0, ptsGain: 1.8, depth: 0.15, spinRate: 1.2 * D2R, tilt: 20 * D2R },
    linhas: [['Diâmetro', '≈ 360 mil anos-luz <small>(290 a 440 mil)</small>'], ['Comparação', '≈ 2,4 × Andrômeda'], ['Distância', 'a luz viajou 1,07 bilhão de anos']],
    fato: 'Uma das maiores galáxias conhecidas. O halo de luz fraca em volta chega a 4 milhões de anos-luz, mas não é o corpo da galáxia.',
    credito: '<b>Simulação</b>Perfil de luz de galáxia elíptica e aglomerados globulares em 3D, calibrados pela foto do Legacy Surveys / D. Lang · giro acelerado',
  },
  {
    id: 'grupolocal', focus: 0.72, ring: true, nome: 'Grupo Local', categoria: 'Grandes estruturas', tipo: 'Grupo de galáxias',
    R: 1.06 * 3.2615638e6 * LY, Rp: 1.06 * 3.2615638e6 * LY, kind: 'points',
    opt: { gen: 'catalog', data: '/assets/data/localgroup.json', tilt: 1.15, rot: 0.0, spin0: -6.03, spinRate: 0.02,    // vista escolhida para os discos da Via Láctea e de Andrômeda aparecerem abertos no meio do cartão
      size: 2.2, gain: 1.5, gainSmall: 0.3, fadePow: 0.6 },
    linhas: [['Diâmetro', '≈ 7 milhões de anos-luz'], ['Comparação', '≈ 70 × a Via Láctea'], ['Distância', 'você está aqui <small>· na Via Láctea</small>']],
    fato: 'Mais de cem galáxias presas pela gravidade, quase todas anãs. Só duas são grandes: a Via Láctea e Andrômeda.',
    credito: '<b>Diagrama em escala</b>Posições reais das galáxias (McConnachie 2012) · galáxias no tamanho real, desenhadas pelo tipo',
  },
  {
    id: 'virgem', focus: 0.72, ring: true, nome: 'Aglomerado de Virgem', rotulo: 'Aglomerado de Virgem', categoria: 'Grandes estruturas', tipo: 'Aglomerado de galáxias',
    R: 1.734 * 3.2615638e6 * LY, Rp: 1.734 * 3.2615638e6 * LY, kind: 'points',
    opt: { gen: 'catalog', data: '/assets/data/virgo.json', tilt: 0, rot: 0, spin0: 0, spinRate: 0, size: 2.0, gain: 1.4, gainSmall: 0.3, fadePow: 0.6,
      photo: { url: '/assets/tex/virgo.jpg', off: [0.22156, -0.91202], half: [0.45201, 0.23751], rot: -49 * D2R, gain: 1.5, black: 0.05, alphaK: 4, feather: 0.9, mask: [1.2, 1.2], gamma: 1.1 } },
    linhas: [['Diâmetro', '≈ 11 milhões de anos-luz'], ['Comparação', '≈ 1,6 × o Grupo Local, com 10 × mais galáxias'], ['Distância', '54 milhões de anos-luz']],
    fato: 'Mais de mil galáxias. No centro fica M87, a galáxia do primeiro buraco negro fotografado (2019).',
    credito: '<b>Diagrama em escala</b>Galáxias do 2MRS · embaixo, trecho com foto real do Observatório Rubin',
  },
  {
    id: 'laniakea', focus: 0.72, ring: true, nome: 'Laniakea', categoria: 'Grandes estruturas', tipo: 'Superaglomerado de galáxias',
    R: 80 * 3.2615638e6 * LY, Rp: 80 * 3.2615638e6 * LY, kind: 'points',
    opt: { gen: 'catalog', data: '/assets/data/laniakea.json', tilt: 1.05, rot: 0.0, spin0: 0.0, spinRate: 0.012, size: 1.5, gain: 0.9, gainSmall: 0.3, fadePow: 0.7 },
    linhas: [['Diâmetro', '≈ 520 milhões de anos-luz'], ['Comparação', '≈ 47 × o Aglomerado de Virgem'], ['Distância', 'você está aqui <small>· longe do centro</small>']],
    fato: 'Galáxias que fluem para a mesma região, o Grande Atrator. O nome é havaiano: "céu imenso". A fronteira ainda é discutida.',
    credito: '<b>Diagrama em escala</b>Galáxias reais do levantamento 2MRS · contorno redondo aproximado',
  },
  {
    id: 'quipu', focus: 0.72, nome: 'Quipu', categoria: 'Grandes estruturas', tipo: 'Superestrutura · anunciada em 2025',
    R: 214 * 3.2615638e6 * LY, Rp: 214 * 3.2615638e6 * LY, kind: 'points',
    opt: { gen: 'catalog', data: '/assets/data/quipu.json', tilt: 0.25, rot: 0.0, spin0: 0.0, spinRate: 0.012, size: 1.5, gain: 0.95, gainSmall: 0.3, fadePow: 0.7 },
    linhas: [['Comprimento', '≈ 1,4 bilhão de anos-luz'], ['Comparação', '≈ 2,7 × Laniakea'], ['Distância', '390 a 930 milhões de anos-luz']],
    fato: 'Uma fila de 68 aglomerados de galáxias (pontos dourados). O nome vem dos cordões com nós que os incas usavam para contar.',
    credito: '<b>Diagrama em escala</b>Aglomerados de Böhringer et al. 2025 e galáxias do 2MRS',
  },
  {
    id: 'universo', focus: 0.72, nome: 'Universo observável', rotulo: 'Universo observável', categoria: 'O limite', tipo: 'Tudo o que a luz já pôde nos mostrar',
    R: 46.3e9 * LY, Rp: 46.3e9 * LY, kind: 'emissive', tex: { tColor: ['/assets/tex/cmb.jpg', true] },
    roll: 12 * D2R, inc: 14 * D2R, spinRate: 0.9 * D2R, spin0: 0.8,
    // cell: célula da teia cósmica ≈ 300 milhões de anos-luz (vazios e paredes), na escala real: 3e8 / 4,63e10 do raio
    opt: { universe: true, gain: 1.0, cell: 0.0065, web: 0.16, shell: 0.75 },
    marks: [{ t: 'Você está aqui', p: [0, 0, 0], side: 'r', sub: 'Nesta imagem, a Via Láctea inteira ocuparia {pxVL}', subIn: 3.0 }],
    linhas: [['Diâmetro', '≈ 93 bilhões de anos-luz <small>(92 a 93)</small>'], ['Comparação', '≈ 66 × Quipu'], ['Distância', 'você está no centro']],
    fato: 'A borda é a luz mais antiga que existe, emitida quando o universo tinha 380 mil anos. Dentro, a teia cósmica: bilhões de galáxias em filamentos em volta de vazios.',
    credito: '<b>Simulação</b>Teia cósmica na escala real (células de ≈ 300 milhões de anos-luz) · na borda, o mapa real da radiação cósmica de fundo (NASA / WMAP), na cor que tinha ao ser emitida',
  },
];

// Ordem do vídeo: estritamente crescente em tamanho.
const ORDER = ['dimorphos', 'bennu', 'c67p', 'neutron', 'eros', 'vesta', 'ceres', 'plutao', 'lua', 'mercurio', 'ganimedes', 'marte', 'trappist1e',
  'venus', 'terra', 'k218b', 'netuno', 'urano', 'saturno', 'jupiter', 'proxima', 'wasp17b', 'sol', 'sirius', 'aldebaran', 'rigel', 'betelgeuse',
  'vycma', 'st218', 'orbita', 'oort', 'omegacen', 'jades', 'lmc', 'vialactea', 'andromeda', 'ic1101', 'grupolocal', 'virgem', 'laniakea', 'quipu', 'universo'];
export const MISSING = ORDER.filter(id => !DEFS.find(b => b.id === id));
export const BODIES = ORDER.map(id => DEFS.find(b => b.id === id)).filter(Boolean);
BODIES.forEach((b, i) => { if (i && b.R <= BODIES[i - 1].R) console.error(`ERROR ordem: ${b.id} (R=${b.R}) não é maior que ${BODIES[i - 1].id}`); });

// ---- mergulho final (fase 7): do universo de volta à Terra -----------------------------------
// A câmera mergulha no ponto "Você está aqui" sem parar até a Terra. As camadas ficam num referencial
// único centrado no Sol (tools/prep_dive.py; x = -y galáctico, y = polo norte galáctico, z = -x galáctico),
// então Virgem, Andrômeda, o centro da galáxia e as estrelas próximas passam pelas laterais nas posições
// reais. Cada camada aparece numa faixa de escala: show = [lh em que começa a aparecer, lh em que está
// inteira, lh em que começa a sumir, lh em que sumiu], com lh = log10(altura do quadro em km), que diminui.
// place: 'sun' (centrada no Sol), 'mw' (desenho da Via Láctea com a marca do Sol sobre o Sol), 'moon', 'earth'.
// spin: [ângulo inicial, final, lh do início, lh do fim]: giro lento em torno do polo galáctico, para dar
// volume; as camadas que convivem com o desenho da Via Láctea terminam no ângulo zero, o dele.
const MPC = 3.2615638e6 * LY;
export const DIVE = {
  hold: 18.0,                      // Terra na tela no fim (s), com aproximação lenta
  holdZoom: Math.log(1.03),
  frac: 0.86,                      // diâmetro da Terra / altura do quadro no fim
  earthR: 6371.0,                  // raio médio da Terra (km), para o enquadramento final
  anchor: [0.56, 0.50],            // posição final do alvo na tela (fração da largura, da altura)
  anchorT: 7.0,                    // tempo (s) para a âncora chegar lá, no começo do mergulho
  base: 1.4, perLn: 1.15,          // duração de cada trecho: base + por unidade de ln da escala (o ritmo das viagens)
  vSlow: 0.5,                      // velocidade (ln da escala por segundo) ao passar por cada ponto
  way: [22.4, 21.75, 20.9, 19.9, 18.25, 17.3, 15.2, 13.9, 12.7, 10.0, 8.3, 5.55],
  uniFade: [22.75, 22.15],         // a teia simulada do universo dá lugar às galáxias reais
  earthOrbit: 5, earthAng: Math.PI, // a Terra no diagrama das órbitas: à esquerda do Sol (o Sol passa pela direita)
  moonDist: 384400, moonAng: 110 * D2R,   // Lua no plano da órbita, visto com a mesma inclinação do diagrama
  fadeOut: 5.0,                    // escurecimento final (s)
  follow: [10.6, 10.2],            // anel com o nome da Terra no alvo, entre estas escalas e até ela ter uns 6 px de raio
  layers: [
    { id: 'd_2mrs', kind: 'points', R: 300 * MPC, place: 'sun', show: [22.75, 22.15, 20.3, 19.7], spin: [-18 * D2R, 0, 22.75, 20.4],
      opt: { gen: 'catalog', data: '/assets/data/dive_2mrs.json', size: 1.3, gain: 1.0, fadePow: 0, focusLh: 21.75, galactic: true } },
    { id: 'd_2mrs_near', kind: 'points', R: 300 * MPC, place: 'sun', show: [21.7, 21.2, 20.3, 19.7], spin: [-18 * D2R, 0, 22.75, 20.4],
      opt: { gen: 'catalog', data: '/assets/data/dive_2mrs_near.json', size: 1.1, gain: 0.8, fadePow: 0, focusLh: 21.0, galactic: true } },
    { id: 'd_lg', kind: 'points', R: 1.5 * MPC, place: 'sun', show: [20.6, 20.0, 18.4, 17.8], spin: [-18 * D2R, 0, 22.75, 20.4],
      opt: { gen: 'catalog', data: '/assets/data/dive_lg.json', size: 1.6, gain: 0.8, fadePow: 0, focusLh: 19.9, galactic: true } },
    { id: 'd_mw', from: 'vialactea', place: 'mw', show: [20.4, 19.9, 17.6, 16.85],
      opt: { disk: { cosI: 1.0, cosIv: 0.79, spin: 0, r0: 0.14 } }, marks: [{ t: 'Via Láctea', p: [0, 0], side: 'r', g: true, maxR: 70 }] },
    // estrelas em quatro classes de brilho (HYG 4.1 até onde é completo; além disso, simuladas com a mesma densidade):
    // cada classe entra com o quadro inteiro dentro do seu raio (sem borda à vista) e quando já são umas 3 mil na tela
    // (antes disso as fracas viram um chuvisco cinza); sai quando restam umas 20. Lembrete: lh = 12,976 + log10(H em anos-luz)
    { id: 'd_stars_o', kind: 'points', R: 20000 * LY, place: 'sun', show: [17.27, 17.06, 15.6, 15.0], spin: [0, 20 * D2R, 16.9, 12.8],
      opt: { gen: 'catalog', data: '/assets/data/dive_stars_o.json', size: 1.2, gain: 0.8, fadePow: 0, focusLh: 17.0, galactic: true, depth: 0.3 } },
    { id: 'd_stars_a', kind: 'points', R: 6000 * LY, place: 'sun', show: [16.0, 15.75, 14.8, 14.3], spin: [0, 20 * D2R, 16.9, 12.8],
      opt: { gen: 'catalog', data: '/assets/data/dive_stars_a.json', size: 1.1, gain: 0.7, fadePow: 0, focusLh: 16.5, galactic: true, depth: 0.3 } },
    { id: 'd_stars_b', kind: 'points', R: 1200 * LY, place: 'sun', show: [15.45, 15.2, 14.2, 13.8], spin: [0, 20 * D2R, 16.9, 12.8],
      opt: { gen: 'catalog', data: '/assets/data/dive_stars_b.json', size: 1.1, gain: 0.8, fadePow: 0, focusLh: 15.8, galactic: true, depth: 0.3 } },
    { id: 'd_stars_c', kind: 'points', R: 250 * LY, place: 'sun', show: [14.85, 14.6, 13.6, 13.1], spin: [0, 20 * D2R, 16.9, 12.8],
      opt: { gen: 'catalog', data: '/assets/data/dive_stars_c.json', size: 1.1, gain: 0.9, fadePow: 0, focusLh: 15.1, galactic: true, depth: 0.3 } },
    { id: 'd_oort', from: 'oort', place: 'sun', show: [13.8, 13.3, 12.3, 11.8], opt: { focusLh: 13.5, haze: 0 } },
    // o diagrama das órbitas: as linhas saem antes (lines: lh em que começam a sumir e em que somem); os pontos dos planetas ficam
    { id: 'd_orb', from: 'orbita', place: 'sun', show: [11.3, 10.8, 7.5, 7.0], lines: [8.7, 8.0], opt: { anoSeg: 0 } },
    { id: 'd_sol', from: 'sol', place: 'sun', show: [13.4, 12.8, -99, -100], marks: [{ t: 'Sol', p: [0, 0], side: 'r' }] },
    { id: 'd_lua', from: 'lua', place: 'moon', show: [7.6, 7.2, -99, -100], marks: [{ t: 'Lua', p: [0, 0], side: 'l' }] },
    { id: 'd_terra', from: 'terra', place: 'earth', show: [8.2, 7.8, -99, -100], set: { spinFixed: true, spinRate: 3 * D2R, spin0: 215 * D2R, inc: -12 * D2R } },
  ],
};
