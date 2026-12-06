// Geradores das nuvens de pontos (diagramas). Posições em unidades de R do corpo.
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function pack(list) {
  const n = list.length, pos = new Float32Array(n * 3), size = new Float32Array(n), color = new Float32Array(n * 3);
  list.forEach((p, i) => { pos.set(p.p, i * 3); size[i] = p.s; color.set(p.c, i * 3); });
  return { pos, size, color };
}

export const GENERATORS = {
  // catálogo real já convertido por tools/prep_catalogs.py (o.dataObj é o JSON carregado)
  catalog(o) {
    const d = o.dataObj;
    return { pos: new Float32Array(d.pos), size: new Float32Array(d.size), color: new Float32Array(d.color), marks: d.marks,
      kind: d.kind ? new Float32Array(d.kind) : null, norm: d.norm ? new Float32Array(d.norm) : null };
  },
  // Nuvem de Oort (hipotética): casca esférica externa + parte interna achatada (nuvem de Hills).
  // o.inner = raio interno / raio externo.
  oort(o) {
    const r = rng(7), list = [];
    const N = o.count || 90000, rin = o.inner || 0.03;
    for (let i = 0; i < N; i++) {
      // casca externa quase esférica (maioria) + disco interno mais denso
      const inner = r() < 0.16;
      const rad = inner ? rin + (0.22 - rin) * Math.pow(r(), 0.8) : Math.pow(0.05 + 0.95 * r(), 0.62) * (0.86 + 0.2 * r());
      if (rad > 1.04) continue;
      let z = 2 * r() - 1; const ph = 2 * Math.PI * r();
      const flat = 1 - 0.8 * Math.exp(-rad / 0.10);           // interior achatado no plano da eclíptica
      z *= flat; const s = Math.sqrt(Math.max(1 - z * z, 0));
      const w = (0.45 + 0.55 * r()) * (inner ? 0.8 : 1);
      list.push({ p: [rad * s * Math.cos(ph), rad * z, rad * s * Math.sin(ph)], s: 0.7 + 1.5 * r() * r(), c: [0.62 * w, 0.78 * w, 1.0 * w] });
    }
    // névoa: bolhas grandes e fracas, com tamanho físico, que dão volume à nuvem em vez de um chuvisco de pontos
    const NH = o.haze || 0;
    for (let i = 0; i < NH; i++) {
      const rad = Math.pow(r(), 0.45) * 0.95;
      let z = 2 * r() - 1; const ph = 2 * Math.PI * r();
      z *= 1 - 0.8 * Math.exp(-rad / 0.10); const s = Math.sqrt(Math.max(1 - z * z, 0));
      const w = (o.hazeGain || 0.02) * (0.6 + 0.8 * r()) * (1.25 - 0.6 * rad);
      list.push({ p: [rad * s * Math.cos(ph), rad * z, rad * s * Math.sin(ph)], s: 100 + 0.16 + 0.16 * r(), c: [0.60 * w, 0.76 * w, 1.0 * w] });
    }
    const g = pack(list);
    g.marks = [{ t: 'Sol e planetas', p: [0, 0, 0], side: 'r' }];
    return g;
  },
  // Aglomerado globular (simulação): esfera de Plummer com o núcleo do perfil de King medido, truncada
  // no raio de maré. Populações de um aglomerado velho: maioria de subgigantes e estrelas do ponto de saída
  // (amarelo-claras, fracas), gigantes vermelhas (alaranjadas, brilhantes) e ramo horizontal azul.
  globular(o) {
    const r = rng(o.seed || 11), list = [];
    const N = o.count || 200000, a = (o.rc || 0.16) * 1.3, rt = o.rt || 2.2;
    while (list.length < N) {
      const u = Math.max(r(), 1e-9), rad = a / Math.sqrt(Math.pow(u, -2 / 3) - 1);
      if (rad > rt) continue;
      const z = 2 * r() - 1, ph = 2 * Math.PI * r(), s = Math.sqrt(1 - z * z);
      const p = [rad * s * Math.cos(ph), rad * z * (o.flat || 1), rad * s * Math.sin(ph)];
      const x = r(); let c, sz, w;
      if (x < 0.008) { c = [1.0, 0.70, 0.45]; sz = 1.8 + 1.2 * r(); w = 1.0; }          // gigantes mais brilhantes
      else if (x < 0.040) { c = [1.0, 0.80, 0.58]; sz = 1.1 + 0.6 * r(); w = 0.85; }    // gigantes vermelhas
      else if (x < 0.065) { c = [0.62, 0.76, 1.0]; sz = 1.1 + 0.5 * r(); w = 0.95; }    // ramo horizontal azul
      else { c = [0.92, 0.95, 1.0]; sz = 0.40 + 0.40 * r() * r(); w = 0.10 + 0.14 * r(); }  // subgigantes e ponto de saída
      // no núcleo, as estrelas fracas se somam no mesmo pixel e estouram o branco: como na foto, o miolo
      // fica claro mas com gradação (só as fracas são atenuadas; as gigantes continuam visíveis)
      if (x >= 0.065) w *= 0.35 + 0.65 * rad / (rad + 1.2 * a);
      list.push({ p, s: sz, c: c.map(v => v * w) });
    }
    return pack(list);
  },
  // Aglomerados globulares em volta de uma galáxia elíptica gigante: sistema esférico achatado,
  // densidade ∝ r^-3,5 fora de um núcleo; metade azulada (pobre em metais), metade avermelhada.
  gcs(o) {
    const r = rng(o.seed || 23), list = [];
    const N = o.count || 4000, a = o.core || 0.15, rmax = o.rmax || 1.6;
    while (list.length < N) {
      const rad = a * (Math.pow(r(), -1 / 1.5) - 1);       // densidade ∝ (a + r)^-3,5 (perfil mais largo que a luz)
      if (rad > rmax || rad < 0.02) continue;
      const z = 2 * r() - 1, ph = 2 * Math.PI * r(), s = Math.sqrt(1 - z * z);
      const blue = r() < 0.5, w = 0.5 + 0.5 * r();
      list.push({ p: [rad * s * Math.cos(ph), rad * z * (o.flat || 0.8), rad * s * Math.sin(ph)], s: 0.55 + 0.45 * r(),
        c: (blue ? [0.80, 0.86, 1.0] : [1.0, 0.86, 0.66]).map(v => v * w) });
    }
    return pack(list);
  },
};
