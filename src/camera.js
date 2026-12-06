// Disposição dos corpos, linha do tempo e câmera. Sem dependências: é usado pela página
// (src/main.js) e pelas ferramentas em Node (tools/linha_do_tempo.mjs), para as duas fazerem
// exatamente a mesma conta.
//
// Câmera da v2: nunca para. A escala (altura do quadro em km, H) é uma curva contínua no tempo,
// com velocidade e aceleração contínuas: desacelera perto de cada corpo, sem zerar, e acelera
// entre eles. Durante a apresentação de um corpo a câmera continua se afastando devagar, em
// torno do centro dele. A comparação é sempre em projeção paralela: dois corpos na tela estão
// sempre na proporção real, em qualquer instante.

export const ANCHOR_X = 0.60;      // posição horizontal do corpo em foco (fração da largura)
export const ANCHOR_Y = 0.580;     // posição vertical (fração da altura, de baixo para cima)
export const FOCUS_FRAC = 0.50;    // diâmetro do corpo em foco / altura do quadro
export const ASPECT = 16 / 9;

// Ritmo. Os tempos estão em segundos.
export const RITMO = {
  dwell: 4.4,          // apresentação de cada corpo (câmera lenta, sem parar)
  dwellFirst: 6.0,
  dwellLast: 10.0,
  dwellZoom: Math.log(1.08),   // afastamento total durante a apresentação (8%)
  trBase: 2.0,         // viagem: base + por unidade de |Δ ln(escala)|; saltos maiores levam mais tempo
  trLog: 1.15,
  trPan: 0.9,          // acréscimo quando a viagem é quase só lateral (corpos de tamanho parecido)
  intro: 4.0,          // abertura: a câmera começa mais perto do primeiro corpo e recua
  introZoom: Math.log(1 / 0.62),
  introV0: 0.30,       // velocidade de recuo no primeiro quadro (ln da escala por segundo)
  outro: 0.0,
};

const EXT = b => b.ext || 1;       // meia-largura visual em unidades de R (anéis, por exemplo)

// Corpos em fila (km). Os tamanhos são reais; o espaçamento é arbitrário (aviso na tela).
// Regras: (1) o próximo corpo fica fora do quadro enquanto o atual é apresentado; (2) o corpo
// anterior aparece inteiro ao lado do corpo em foco. Para corpos de tamanho quase igual, o quadro
// abre um pouco para as duas regras caberem.
export function layout(BODIES) {
  BODIES.forEach((b, i) => {
    b.Hpose = 2 * b.R / (b.focus || FOCUS_FRAC);
    if (i === 0) { b.X = 0; return; }
    const p = BODIES[i - 1];
    const halfRight = (1 - ANCHOR_X) * ASPECT * p.Hpose;
    const D = Math.max(p.R + (0.22 * b.R + p.R) + b.R, halfRight + EXT(b) * b.R * 1.05);
    b.X = p.X + D;
    const need = (D + EXT(p) * p.R) / (ANCHOR_X * ASPECT - 0.03);
    if (need > b.Hpose) b.Hpose = need;
  });
}

const clamp01 = x => Math.min(1, Math.max(0, x));
export const smoother = x => { x = clamp01(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Hermite quíntico com aceleração nula nas pontas: posição e velocidade dadas nas duas pontas.
function hermite5(p, x0, v0, x1, v1, T) {
  const p2 = p * p, p3 = p2 * p, p4 = p3 * p, p5 = p4 * p;
  const h0 = 1 - 10 * p3 + 15 * p4 - 6 * p5, h1 = p - 6 * p3 + 8 * p4 - 3 * p5;
  const h4 = -4 * p3 + 7 * p4 - 3 * p5, h5 = 10 * p3 - 15 * p4 + 6 * p5;
  return x0 * h0 + T * v0 * h1 + T * v1 * h4 + x1 * h5;
}

// Monta a linha do tempo: segmentos 'intro', 'dwell' (apresentação) e 'travel' (viagem).
// Cada segmento sabe a escala (u = ln H) e a posição horizontal nas pontas.
// Com `dive` (DIVE de src/data.js), depois da parada do último corpo vem o mergulho de volta à Terra:
// trechos 'dive' (a escala desce por pontos de passagem, sem parar) e 'hold' (a Terra na tela).
export function timeline(BODIES, R = RITMO, dive = null) {
  const n = BODIES.length, r = R.dwellZoom;
  const dur = i => BODIES[i].hold || (i === 0 ? R.dwellFirst : i === n - 1 ? R.dwellLast : R.dwell);
  const rate = i => r / dur(i);                       // velocidade de afastamento na apresentação
  const segs = [];
  let t = 0;
  // abertura
  {
    const b = BODIES[0], D = dur(0), u1 = Math.log(b.Hpose) - r / 2;
    segs.push({ type: 'intro', i: 0, t0: 0, t1: R.intro, u0: u1 - R.introZoom, v0: R.introV0, u1, v1: rate(0), X0: b.X, X1: b.X });
    t = R.intro;
    segs.push({ type: 'dwell', i: 0, t0: t, t1: t + D, u0: u1, v: rate(0), X: b.X }); t += D;
  }
  for (let i = 1; i < n; i++) {
    const a = BODIES[i - 1], b = BODIES[i];
    const ua = Math.log(a.Hpose) + r / 2, ub = Math.log(b.Hpose) - r / 2;
    const du = Math.abs(Math.log(b.Hpose / a.Hpose));
    const T = (b.travel || R.trBase + R.trLog * du + R.trPan * Math.exp(-du / 0.35));
    segs.push({ type: 'travel', i, t0: t, t1: t + T, u0: ua, v0: rate(i - 1), u1: ub, v1: rate(i), X0: a.X, X1: b.X, du: ub - ua });
    t += T;
    const D = dur(i);
    segs.push({ type: 'dwell', i, t0: t, t1: t + D, u0: ub, v: rate(i), X: b.X }); t += D;
  }
  if (dive) t = diveSegments(segs, BODIES, dive, t, rate(n - 1));
  return { segs, duration: t };
}

// Mergulho: a escala desce do universo até a Terra passando pelos pontos de passagem (log10 da altura do
// quadro em km), com velocidade -vSlow em cada um, e termina com a Terra ocupando `frac` da altura.
// O alvo é o centro do último corpo ("você está aqui"); a âncora vai da posição de sempre para dive.anchor.
const LN10 = Math.log(10);
function diveSegments(segs, BODIES, D, t, v0) {
  const n = BODIES.length, last = segs[segs.length - 1];
  const uStart = last.u0 + last.v * (last.t1 - last.t0);
  const uEnd = Math.log(2 * D.earthR / D.frac);
  const vHold = -D.holdZoom / D.hold;
  const pts = [uStart, ...D.way.map(w => w * LN10), uEnd];
  const vel = [v0, ...D.way.map(() => -D.vSlow), vHold];
  const X = BODIES[n - 1].X, a0 = [ANCHOR_X, ANCHOR_Y], a1 = D.anchor, td0 = t;
  for (let k = 0; k < pts.length - 1; k++) {
    const du = Math.abs(pts[k + 1] - pts[k]), T = D.base + D.perLn * du;
    segs.push({ type: 'dive', i: n - 1, t0: t, t1: t + T, u0: pts[k], v0: vel[k], u1: pts[k + 1], v1: vel[k + 1], X, a0, a1, td0, ta: D.anchorT });
    t += T;
  }
  segs.push({ type: 'hold', i: n - 1, t0: t, t1: t + D.hold, u0: uEnd, v: vHold, X, a0, a1, td0, ta: D.anchorT });
  return t + D.hold;
}

// Estado da câmera no instante t: H (altura do quadro em km) e Fx (ponto do mundo sob a âncora).
export function makeCamera(BODIES, segs, duration) {
  let last = 0;
  const find = t => {
    if (!(t >= segs[last].t0 && t < segs[last].t1)) last = Math.max(0, segs.findIndex(s => t >= s.t0 && t < s.t1));
    return segs[last];
  };
  return function cameraAt(t) {
    t = Math.min(Math.max(t, 0), duration - 1e-9);
    const s = find(t);
    let u, Fx, prog, ax = ANCHOR_X, ay = ANCHOR_Y;
    if (s.type === 'dwell') {
      u = s.u0 + s.v * (t - s.t0); Fx = s.X; prog = s.i;
    } else if (s.type === 'dive' || s.type === 'hold') {
      u = s.type === 'hold' ? s.u0 + s.v * (t - s.t0) : hermite5((t - s.t0) / (s.t1 - s.t0), s.u0, s.v0, s.u1, s.v1, s.t1 - s.t0);
      Fx = s.X; prog = s.i;
      const k = smoother((t - s.td0) / s.ta);
      ax = s.a0[0] + (s.a1[0] - s.a0[0]) * k; ay = s.a0[1] + (s.a1[1] - s.a0[1]) * k;
    } else {
      const T = s.t1 - s.t0, p = (t - s.t0) / T;
      u = hermite5(p, s.u0, s.v0, s.u1, s.v1, T);
      if (s.type === 'intro') { Fx = s.X0; prog = 0; }
      else {
        // Posição lateral: em zoom grande, aproxima um zoom em torno de um ponto fixo (o ponto
        // sob a âncora anda junto com a escala); em corpos de tamanho parecido, vira um
        // deslocamento lateral suave. As duas formas têm velocidade nula nas pontas.
        const H = Math.exp(u), Ha = Math.exp(s.u0), Hb = Math.exp(s.u1);
        const z = Math.abs(Hb - Ha) > 1e-12 * Ha ? clamp01((H - Ha) / (Hb - Ha)) : p;
        const w = Math.exp(-Math.abs(s.du) / 0.35);
        const lam = (1 - w) * (z * z * (3 - 2 * z)) + w * smoother(p);
        Fx = s.X0 + (s.X1 - s.X0) * lam;
        prog = s.i - 1 + smoother(p);
      }
    }
    return { Hkm: Math.exp(u), Fx, ax, ay, seg: s, prog, dive: s.type === 'dive' || s.type === 'hold' };
  };
}

// Entrada e saída do cartão de cada corpo (s).
export function cardTimes(BODIES, segs, duration) {
  BODIES.forEach((b, i) => {
    const tr = segs.find(s => s.type === 'travel' && s.i === i);
    const next = segs.find(s => s.type === 'travel' && s.i === i + 1);
    b.cardIn = tr ? tr.t0 + 0.50 * (tr.t1 - tr.t0) : 1.6;
    const dive = !next && i === BODIES.length - 1 && segs.find(s => s.type === 'dive');
    b.cardOut = next ? next.t0 + 0.25 * (next.t1 - next.t0) : dive ? dive.t0 + 0.2 : duration - 1.6;
  });
}
