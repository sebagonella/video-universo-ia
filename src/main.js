import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { BODIES as ALL_BODIES, MISSING, AU, LY, DIVE } from './data.js';
import { VERT, FRAG_PLANET, FRAG_EARTH, FRAG_STAR, FRAG_SKY, FINAL_SHADER, FRAG_RINGED, FRAG_EXO, FRAG_EMISSIVE, FRAG_UNIVERSE,
  FRAG_IMAGE, FRAG_ORBITS, VERT_POINTS, FRAG_POINTS, FRAG_PROC, ROCK_PARS, ROCK_NORMAL, ROCK_LIGHT } from './shaders.js';
import { GENERATORS } from './structures.js';

import { ANCHOR_X, ANCHOR_Y, RITMO, layout, timeline, makeCamera, cardTimes, sstep, smoother } from './camera.js';

const params = new URLSearchParams(location.search);
const OUT = Number(params.get('out') || 1);         // pixels de saída por pixel CSS (1 = 1080p, 2 = 4K)
const SS = OUT * Number(params.get('ss') || 2);     // pixels de renderização por pixel CSS (superamostragem incluída)
const FPS = Number(params.get('fps') || 60);
const CSS_W = 1920, CSS_H = 1080;
const W = Math.round(CSS_W * SS), H = Math.round(CSS_H * SS);   // pixels de renderização (1440p: SS fracionário)

// subconjunto de corpos para testes: ?only=lua,terra  ou  ?range=10-14
let BODIES = ALL_BODIES;
if (params.get('only')) { const ids = params.get('only').split(','); BODIES = ids.map(id => ALL_BODIES.find(b => b.id === id)).filter(Boolean); }
if (params.get('range')) { const [a, z] = params.get('range').split('-').map(Number); BODIES = ALL_BODIES.slice(a - 1, z); }

// ---- disposição, linha do tempo e câmera (src/camera.js) ---------------------------------
const LIGHT = new THREE.Vector3(0.80, 0.20, 0.57).normalize();   // luz vem da direita
// Rotação mínima visível (a rotação já é declarada fora de escala na tela): 4°/s dá uns 20 px/s no
// equador de um corpo em foco, contra 4 a 7 px/s da Lua e de Mercúrio na v1, que pareciam parados.
// rotação visível: mínimo de 5,5°/s e 25% a mais para quem já gira mais rápido (v2: o usuário pediu
// "um pouco mais rápido" depois do primeiro trecho, que usava mínimo de 4°/s e as taxas originais)
const SPIN_MIN = 5.5 * Math.PI / 180, SPIN_X = 1.25;
const spinRateOf = b => { const r = b.spinRate || 0; if (b.spinFixed) return r; return b.kind === 'emissive' ? r : Math.sign(r || 1) * Math.max(Math.abs(r) * SPIN_X, SPIN_MIN); };
layout(BODIES);
// mergulho final (fase 7): só no vídeo que termina no universo observável; ?dive=0 desliga
const DIVE_ON = params.get('dive') !== '0' && BODIES.length > 0 && BODIES[BODIES.length - 1].id === 'universo';
const { segs, duration: RAW_DURATION } = timeline(BODIES, RITMO, DIVE_ON ? DIVE : null);
const DURATION = Math.round(RAW_DURATION * FPS) / FPS;
const TOTAL_FRAMES = Math.round(DURATION * FPS);
const camAt = makeCamera(BODIES, segs, DURATION);
const easeOutCubic = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

// Câmera ortográfica: Hkm = altura do quadro em km; Fx = ponto do mundo sob a âncora.
function cameraAt(t) {
  const c = camAt(t);
  c.kmpp = c.Hkm / H;                                    // km por pixel de renderização
  c.cx = c.Fx - (c.ax - 0.5) * W * c.kmpp;               // centro do quadro (km)
  c.lh = Math.log10(c.Hkm);
  return c;
}

// tempos de entrada e saída do cartão de cada corpo
cardTimes(BODIES, segs, DURATION);
const cardOpacity = (b, t) => sstep(b.cardIn, b.cardIn + 0.6, t) * (1 - sstep(b.cardOut, b.cardOut + 0.5, t));

// ---- mergulho final (fase 7) --------------------------------------------------------------
// As camadas do mergulho (DIVE.layers em src/data.js) não estão na fila: ficam em posições relativas ao
// alvo (a Terra, no centro do universo), em km, para não perder precisão quando a escala chega à da Terra.
// O Sol fica a 1 ua da Terra na direção dada pelo diagrama das órbitas; a Lua, no plano da órbita.
const DIVE_T0 = DIVE_ON ? segs.find(s => s.type === 'dive').t0 : Infinity;
const HOLD_T0 = DIVE_ON ? segs.find(s => s.type === 'hold').t0 : Infinity;
const DIVE_BODIES = [];
let DIVE_GEO = null, TINT = null;
function diveTimeAt(lh) {              // primeiro instante do mergulho com a escala em lh ou abaixo
  for (let t = DIVE_T0; t < DURATION; t += 0.02) if (Math.log10(camAt(t).Hkm) <= lh) return t;
  return DURATION;
}
if (DIVE_ON) {
  const orb = ALL_BODIES.find(b => b.id === 'orbita'), oo = orb.opt;
  const cr = Math.cos(oo.rot || 0), sr = Math.sin(oo.rot || 0);
  const proj = (r, th) => { const x = r * Math.cos(th), y = r * Math.sin(th) * oo.cosI; return [cr * x - sr * y, sr * x + cr * y]; };
  const e = proj(oo.orbits[DIVE.earthOrbit][0] * orb.R, DIVE.earthAng);
  const mw = ALL_BODIES.find(b => b.id === 'vialactea'), dk = mw.opt.disk, ps = mw.marks[0].p;
  const sun = [-e[0], -e[1]];
  DIVE_GEO = { sun, moon: proj(DIVE.moonDist, DIVE.moonAng), earth: [0, 0],
    mw: [sun[0] - ps[0] * mw.R, sun[1] - ps[1] / dk.cosI * (dk.cosIv ?? dk.cosI) * mw.R], tiltGal: Math.asin(dk.cosIv ?? dk.cosI) };
  // tom azulado do fundo (o brilho externo da esfera do universo, como ele chega no resto do vídeo)
  const U = BODIES[BODIES.length - 1], te = BODIES.find(b => b.id === 'terra');
  const xr = te ? (U.X - U.R - te.X) / U.R : 0.25;
  TINT = new THREE.Vector3(0.45, 0.62, 1.0).multiplyScalar(0.03 * Math.exp(-xr / 0.16));
  for (const L of DIVE.layers) {
    let b;
    if (L.from) {
      const src = ALL_BODIES.find(x => x.id === L.from);
      b = { nome: src.nome, kind: src.kind, R: src.R, Rp: src.Rp, roll: src.roll, inc: src.inc, spinRate: src.spinRate, spin0: src.spin0,
        tex: src.tex, teff: src.teff, star: src.star ? { ...src.star } : undefined, opt: JSON.parse(JSON.stringify(src.opt || {})),
        marks: L.marks || (src.marks || []).filter(mk => mk.t !== 'Sol') };
      Object.assign(b.opt, L.opt || {});
    } else b = { kind: L.kind, R: L.R, Rp: L.R, opt: { ...L.opt }, marks: L.marks || [] };
    Object.assign(b, L.set || {});
    b.id = L.id; b.dive = L; b.cardIn = DIVE_T0; b.Hpose = 2 * b.R;
    const o = b.opt;
    if (L.from === 'orbita') o.orbits[DIVE.earthOrbit][2] = DIVE.earthAng;
    if (o.focusLh != null) o.Rf = b.R / Math.pow(10, o.focusLh) * H;
    if (o.galactic) { o.tilt = DIVE_GEO.tiltGal; o.rot = 0; }
    if (L.spin) {
      const [a0, a1, l0, l1] = L.spin, t0 = diveTimeAt(l0), t1 = diveTimeAt(l1);
      o.spinCurve = t => a0 + (a1 - a0) * smoother((t - t0) / Math.max(t1 - t0, 1e-3));
    }
    DIVE_BODIES.push(b);
  }
}
const DIVE_ONLY = params.get('diveonly') ? params.get('diveonly').split(',') : null;   // depuração: só estas camadas
const diveOp = (L, lh) => (1 - sstep(L.show[1], L.show[0], lh)) * sstep(L.show[3], L.show[2], lh);
function diveGeometry(b, cam, t) {
  b.wanted = false;
  const op = cam.dive && (!DIVE_ONLY || DIVE_ONLY.includes(b.id)) ? diveOp(b.dive, cam.lh) : 0;
  b.op = op;
  if (op <= 0) { if (b.mesh) b.mesh.visible = false; if (b.mesh2) b.mesh2.visible = false; b.screen = null; return; }
  const off = DIVE_GEO[b.dive.place];
  const cxp = cam.ax * W + off[0] / cam.kmpp, cyp = cam.ay * H + off[1] / cam.kmpp, Rpx = b.R / cam.kmpp;
  b.screen = { x: cxp / SS, y: CSS_H - cyp / SS, r: Rpx / SS };
  b.px = { cxp, cyp, Rpx };
  const k = b.kind;
  if (k === 'star') b.fadeOverride = op;
  if (ELLIPSOID.has(k)) ellipsoidGeometry(b, cam, t, cxp, cyp, Rpx);
  else if (k === 'image') { imageGeometry(b, cam, t, cxp, cyp, Rpx); b.mat.uniforms.uOpacity.value = sstep(0.15, 0.8, Rpx) * op; }
  else if (k === 'orbits') {
    orbitsGeometry(b, cam, t, cxp, cyp, Rpx); const u = b.mat.uniforms;
    u.uOpacity.value *= op; u.uSunK.value = 0; if (b.dive.lines) u.uLineK.value = sstep(b.dive.lines[1], b.dive.lines[0], cam.lh);
  }
  else if (k === 'points') { pointsGeometry(b, cam, t, cxp, cyp, Rpx); b.mat.uniforms.uGain.value *= op; }
}
function diveSetup(cam, t) {
  DIVE_BODIES.forEach(b => diveGeometry(b, cam, t));
  // a teia simulada do universo some quando as galáxias reais entram; o tom do fundo passa para o céu
  const dk = cam.dive ? 1 - sstep(DIVE.uniFade[1], DIVE.uniFade[0], cam.lh) : 0;
  const U = BODIES[BODIES.length - 1];
  if (U.mat && U.mat.uniforms.uDive) { U.mat.uniforms.uDive.value = dk; U.mat.uniforms.uInside.value = cam.dive ? 1 - sstep(23.2, 24.0, cam.lh) : 0; }
  if (dk >= 1 && U.mesh) { U.mesh.visible = false; U.wanted = false; }
  skyMat.uniforms.uTint.value.copy(TINT).multiplyScalar(dk);
}

// ---- cor de corpo negro (aproximação de Kim et al. para o lugar planckiano, CIE 1931) --------
function blackbodyRGB(T) {
  T = Math.min(Math.max(T, 1700), 25000);
  let x;
  if (T < 4000) x = -0.2661239e9 / T ** 3 - 0.2343589e6 / T ** 2 + 0.8776956e3 / T + 0.179910;
  else x = -3.0258469e9 / T ** 3 + 2.1070379e6 / T ** 2 + 0.2226347e3 / T + 0.240390;
  let y;
  if (T < 2222) y = -1.1063814 * x ** 3 - 1.34811020 * x ** 2 + 2.18555832 * x - 0.20219683;
  else if (T < 4000) y = -0.9549476 * x ** 3 - 1.37418593 * x ** 2 + 2.09137015 * x - 0.16748867;
  else y = 3.0817580 * x ** 3 - 5.87338670 * x ** 2 + 3.75112997 * x - 0.37001483;
  const X = x / y, Y = 1, Z = (1 - x - y) / y;
  let r = 3.2406 * X - 1.5372 * Y - 0.4986 * Z;
  let g = -0.9689 * X + 1.8758 * Y + 0.0415 * Z;
  let bl = 0.0557 * X - 0.2040 * Y + 1.0570 * Z;
  r = Math.max(r, 0); g = Math.max(g, 0); bl = Math.max(bl, 0);
  const m = Math.max(r, g, bl);
  return [r / m, g / m, bl / m];
}
function starColor(teff, sat) {
  let c = blackbodyRGB(teff);
  const l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  c = c.map(v => Math.max(l + (v - l) * sat, 0)); const m = Math.max(...c);
  return c.map(v => v / m);
}

// ---- renderizador -----------------------------------------------------------------------
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(OUT);   // a superamostragem é feita no alvo de renderização interno e reduzida no passo final
renderer.setSize(CSS_W, CSS_H, false);
renderer.setClearColor(0x000000, 1);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // a codificação sRGB é feita no passo final
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const maxAniso = renderer.capabilities.getMaxAnisotropy();

const scene = new THREE.Scene();
const dummyCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const pxCam = new THREE.OrthographicCamera(0, W, H, 0, 1, 1000);    // câmera em pixels para as malhas 3D
const quad = new THREE.PlaneGeometry(2, 2);

const loader = new THREE.TextureLoader();
async function tex(url, srgb, clampS) {
  const t = await loader.loadAsync(url);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = clampS ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = maxAniso; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}
const BLEND = {
  transparent: true, depthTest: false, depthWrite: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
};
function makeMaterial(frag, uniforms) {
  return new THREE.ShaderMaterial(Object.assign({
    vertexShader: VERT, fragmentShader: frag,
    uniforms: Object.assign({
      uRect: { value: new THREE.Vector4(-1, -1, 1, 1) },
      uAnchor: { value: new THREE.Vector2() }, uCenter: { value: new THREE.Vector2() },
      uWq: { value: new THREE.Vector3() }, uM0: { value: new THREE.Vector3() }, uM1: { value: new THREE.Vector3() },
      uDhat: { value: new THREE.Vector3() }, uKA: { value: 0 }, uRpx: { value: 1 }, uObl: { value: 1 },
      uSpin: { value: 0 }, uTime: { value: 0 }, uT: { value: new THREE.Matrix3() }, uLight: { value: LIGHT },
    }, uniforms),
  }, BLEND));
}
const V3 = a => new THREE.Vector3(...a);
const V4 = a => new THREE.Vector4(...a);

const spotVec = list => { const v = list.map(([la, lo, r]) => { const a = la * Math.PI / 180, o = lo * Math.PI / 180; return new THREE.Vector4(Math.sin(o) * Math.cos(a), Math.sin(a), Math.cos(o) * Math.cos(a), r); }); while (v.length < 10) v.push(new THREE.Vector4(0, 0, 1, 0)); return v.slice(0, 10); };
const SUNSPOTS = [  // [latitude°, longitude°, raio angular (rad)]: ilustrativas, grupos 30% maiores na v2
  [14, -24, 0.039], [15.5, -31.5, 0.022], [12.5, -19, 0.013],
  [-11, 22, 0.031], [-12.6, 29, 0.017],
  [21, 58, 0.025], [-17, -68, 0.029], [8, 140, 0.026], [-23, 205, 0.021], [18, 250, 0.027],
].map(([la, lo, r]) => {
  const a = la * Math.PI / 180, o = lo * Math.PI / 180;
  return new THREE.Vector4(Math.sin(o) * Math.cos(a), Math.sin(a), Math.cos(o) * Math.cos(a), r);
});
const NOSPOTS = SUNSPOTS.map(() => new THREE.Vector4(0, 0, 1, 0));
let blackTex;

// ---- fábrica de materiais por tipo de corpo ---------------------------------------------
// Cada corpo declara as texturas em b.tex = { uniforme: [url, sRGB?, clampS?] }; elas são carregadas
// só quando o corpo entra no quadro e liberadas depois (ver ensureAssets).
const ELLIPSOID = new Set(['rocky', 'gas', 'earth', 'star', 'exo', 'ringed', 'emissive']);
function imageMaterial(o) {
  return new THREE.ShaderMaterial(Object.assign({ vertexShader: VERT, fragmentShader: FRAG_IMAGE, uniforms: {
    uRect: { value: new THREE.Vector4(-1, -1, 1, 1) }, tImg: { value: blackTex }, uCenter: { value: new THREE.Vector2() }, uHalf: { value: new THREE.Vector2(1, 1) },
    uCS: { value: new THREE.Vector2(Math.cos(o.rot || 0), Math.sin(o.rot || 0)) }, uMask: { value: new THREE.Vector2(...(o.mask || [1, 1])) },
    uGain: { value: o.gain ?? 1 }, uBlack: { value: o.black ?? 0 }, uAlphaK: { value: o.alphaK ?? 3 }, uOpacity: { value: 1 }, uFeather: { value: o.feather ?? 0.75 }, uGamma: { value: o.gamma ?? 1 }, uUseAlpha: { value: o.useAlpha ? 1 : 0 }, uStretch: { value: o.stretch || 0 },
    uDisk: { value: new THREE.Vector4(0, 1, 0, 1) }, uDiskCS: { value: new THREE.Vector2(Math.cos(o.disk?.pa || 0), Math.sin(o.disk?.pa || 0)) } } }, BLEND));
}
// giro de uma galáxia em disco (ângulo no miolo, em rad, positivo = anti-horário na tela); zero no meio do cartão
function diskAngle(b, t) { const d = b.opt.disk; return d ? -(d.spin * Math.PI / 180) * (t - (b.cardIn + 3.0)) : 0; }
function buildBody(b, i) {
  const k = b.kind, o = b.opt || {};
  let mat = null;
  if (k === 'rocky') mat = makeMaterial(FRAG_PLANET, { tColor: { value: blackTex }, tSlopes: { value: blackTex }, uHasSlopes: { value: b.tex.tSlopes ? 1 : 0 }, uRelief: { value: o.relief ?? 1.0 },
    uGain: { value: o.gain ?? 1.5 }, uGas: { value: 0 }, uGamma: { value: o.gamma ?? 1.0 }, uTint: { value: V3(o.tint || [1, 1, 1]) }, uHaze: { value: V4(o.haze || [0, 0, 0, 0]) }, uHalo: { value: o.halo ?? 0.006 } });
  else if (k === 'gas') mat = makeMaterial(FRAG_PLANET, { tColor: { value: blackTex }, tSlopes: { value: blackTex }, uHasSlopes: { value: 0 }, uRelief: { value: 0 },
    uGain: { value: o.gain ?? 1.15 }, uGas: { value: 1 }, uGamma: { value: o.gamma ?? 1.08 }, uTint: { value: V3(o.tint || [1, 1, 1]) }, uHaze: { value: V4(o.haze || [0, 0, 0, 0]) }, uHalo: { value: o.halo ?? 0.006 } });
  else if (k === 'earth') mat = makeMaterial(FRAG_EARTH, { tDay: { value: blackTex }, tNight: { value: blackTex }, tClouds: { value: blackTex }, tAux: { value: blackTex },
    uCloudSpin: { value: 0 }, uRelief: { value: o.relief ?? 1.0 }, uAtm: { value: o.atm ?? 1.0 }, uHaloK: { value: o.halo ?? 1.0 }, uSun: { value: o.sun ?? 1.18 }, uGlint: { value: o.glint ?? 1.0 } });
  else if (k === 'ringed') mat = makeMaterial(FRAG_RINGED, { tColor: { value: blackTex }, tRing: { value: blackTex }, uGain: { value: o.gain ?? 1.15 }, uGamma: { value: o.gamma ?? 1.08 },
    uRingIn: { value: o.ringIn }, uRingOut: { value: o.ringOut }, uRingGain: { value: o.ringGain ?? 1.0 } });
  else if (k === 'emissive' && o.universe) mat = makeMaterial(FRAG_UNIVERSE, { tColor: { value: blackTex }, uGain: { value: o.gain ?? 1.0 }, uDive: { value: 0 }, uInside: { value: 0 },
    uCell: { value: o.cell ?? 0.0065 }, uWeb: { value: o.web ?? 0.5 }, uShell: { value: o.shell ?? 0.35 } });
  else if (k === 'emissive') mat = makeMaterial(FRAG_EMISSIVE, { tColor: { value: blackTex }, uGain: { value: o.gain ?? 1.0 }, uGamma: { value: o.gamma ?? 1.0 } });
  else if (k === 'exo') mat = makeMaterial(FRAG_EXO, { uC1: { value: V3(o.c1) }, uC2: { value: V3(o.c2) }, uC3: { value: V3(o.c3) }, uTint: { value: V3(o.tint || [1, 1, 1]) }, uSeed: { value: V3(o.seed || [0, 0, 0]) },
    uNight: { value: V3(o.night || [0, 0, 0]) }, uHaze: { value: V4(o.haze || [0, 0, 0, 0]) }, uBand: { value: o.band ?? 9 }, uTurb: { value: o.turb ?? 0.25 }, uRock: { value: o.rock ? 1 : 0 },
    uCloud: { value: o.cloud ?? 0 }, uGain: { value: o.gain ?? 1.1 }, uStorm: { value: o.storm ?? 0 } });
  else if (k === 'star') {
    const s = b.star;
    mat = makeMaterial(FRAG_STAR, {
      uColor: { value: V3(s.color || starColor(b.teff, s.sat)) }, uLimbU: { value: V3(s.limb) }, uInt: { value: s.intensity },
      uGran: { value: s.gran || 0 }, uGranFreq: { value: s.granFreq || 1 }, uMottle: { value: s.mottle || 0 }, uSpots: { value: s.spots || s.spotList ? 1 : 0 },
      uCell: { value: s.cell || 0 }, uCellFreq: { value: s.cellFreq || 1 }, uSoft: { value: s.soft || 0 }, uGlow: { value: s.glow },
      uVis: { value: s.vis || 0 }, uVisPx: { value: (s.visPx || 7) * SS }, uVisMax: { value: s.visMax || 2048 }, uFac: { value: s.fac || 0 },
      uGlowR: { value: 1 }, uPoint: { value: 0 }, uPointSigma: { value: 1.3 * SS }, uGlowMax: { value: 4.0 },
      uSpotList: { value: s.spotList ? spotVec(s.spotList) : s.spots ? SUNSPOTS : NOSPOTS }, uSeed: { value: V3(s.seed || [0, 0, 0]) }, uFade: { value: 1 },
      uBeam: { value: s.beam || 0 }, uBeamW: { value: s.beamW || 0.12 }, uBeamAx: { value: V3([0, 1, 0]) }, uBeamMax: { value: 5 }, uProm: { value: s.prom || 0 },
    });
  } else if (k === 'image') mat = imageMaterial(o);
  else if (k === 'proc') mat = new THREE.ShaderMaterial(Object.assign({ vertexShader: VERT, fragmentShader: FRAG_PROC, uniforms: {
    uRect: { value: new THREE.Vector4(-1, -1, 1, 1) }, uCenter: { value: new THREE.Vector2() }, uCS: { value: new THREE.Vector2(Math.cos(o.rot || 0), Math.sin(o.rot || 0)) },
    uRpx: { value: 1 }, uOpacity: { value: 1 }, uGain: { value: o.gain ?? 1 }, uTime: { value: 0 }, uMode: { value: o.mode || 0 }, uGamma: { value: o.gamma ?? 0.5 }, uRt: { value: o.rt || 2 },
    uShape: { value: V4([o.q ?? 1, o.re ?? 0.3, o.n ?? 4, o.edge ?? 1.2]) }, uColC: { value: V3(o.colC || [1, 0.85, 0.7]) }, uColO: { value: V3(o.colO || [0.95, 0.85, 0.75]) } } }, BLEND));
  else if (k === 'orbits') mat = new THREE.ShaderMaterial(Object.assign({ vertexShader: VERT, fragmentShader: FRAG_ORBITS, uniforms: {
    uRect: { value: new THREE.Vector4(-1, -1, 1, 1) }, uCenter: { value: new THREE.Vector2() }, uCS: { value: new THREE.Vector2(Math.cos(o.rot || 0), Math.sin(o.rot || 0)) },
    uRpx: { value: 1 }, uCosI: { value: o.cosI ?? 0.5 }, uWidth: { value: 0.55 * SS }, uOpacity: { value: 1 }, uColor: { value: V3(o.color || [0.55, 0.72, 1.0]) }, uLineK: { value: 1 }, uSunK: { value: 1 },
    uOrb: { value: Array.from({ length: 8 }, (_, j) => V4(o.orbits[j] ? [o.orbits[j][0], o.orbits[j][1], o.orbits[j][2], (o.orbits[j][3] || 2.2) * SS] : [0, 0, 0, 1])) } } }, BLEND));

  if (mat) {
    const m = new THREE.Mesh(quad, mat); m.frustumCulled = false; m.renderOrder = i;
    scene.add(m); b.mesh = m; b.mat = mat;
  }
  if (k === 'proc' && o.gen) {      // estrelas ou aglomerados globulares em 3D, girando junto com o corpo
    const g = GENERATORS[o.gen](o);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(g.pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(g.size, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(g.color, 3));
    b.pmat = new THREE.ShaderMaterial({ vertexShader: VERT_POINTS, fragmentShader: FRAG_POINTS, transparent: true, depthTest: false, depthWrite: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      uniforms: { uRot: { value: new THREE.Matrix3() }, uCenter: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2(W, H) }, uRpx: { value: 1 }, uSize: { value: 1 }, uMinPx: { value: 1.6 * SS }, uGain: { value: 1 }, uDepth: { value: o.depth || 0 }, uHazeK: { value: 1 }, uGalK: { value: 0 }, uGalScale: { value: 1 } } });
    b.pts = new THREE.Points(geo, b.pmat); b.pts.frustumCulled = false; b.pts.renderOrder = i + 0.5; scene.add(b.pts);
  }
  if (k === 'points') {
    const g = GENERATORS[o.gen](o);
    b.pointData = g; if (g.marks) b.marks = g.marks;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(g.pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(g.size, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(g.color, 3));
    if (g.kind) { geo.setAttribute('aKind', new THREE.BufferAttribute(g.kind, 4)); geo.setAttribute('aNorm', new THREE.BufferAttribute(g.norm, 3)); }
    const pm = new THREE.ShaderMaterial({ vertexShader: VERT_POINTS, fragmentShader: FRAG_POINTS, transparent: true, depthTest: false, depthWrite: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      uniforms: { uRot: { value: new THREE.Matrix3() }, uCenter: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2(W, H) }, uRpx: { value: 1 }, uSize: { value: 1 }, uMinPx: { value: 1.6 * SS }, uGain: { value: 1 }, uDepth: { value: o.depth || 0 }, uHazeK: { value: 1 }, uGalK: { value: g.kind ? 1 : 0 }, uGalScale: { value: Number(params.get('galscale')) || o.galScale || 1 } } });
    const pts = new THREE.Points(geo, pm); pts.frustumCulled = false; pts.renderOrder = i;
    scene.add(pts); b.mesh = pts; b.mat = pm;
    if (o.photo) {      // fotografia real encaixada no diagrama, na posição e na escala certas
      b.mat2 = imageMaterial(o.photo);
      b.mesh2 = new THREE.Mesh(quad, b.mat2); b.mesh2.frustumCulled = false; b.mesh2.renderOrder = i - 0.5; scene.add(b.mesh2);
    }
  }
  if (k === 'mesh') {
    // malha 3D real (modelo de forma da missão), com luz direcional e sombra própria, numa cena só dela
    b.scene3 = new THREE.Scene();
    b.light = new THREE.DirectionalLight(0xffffff, Math.PI * (o.gain ?? 1.3));
    b.light.castShadow = true; b.light.shadow.mapSize.set(4096, 4096);
    b.scene3.add(b.light, b.light.target, new THREE.AmbientLight(0xffffff, 0.012));
    b.mat3 = rockMaterial(o);
    b.visible3 = false;
  }
  b.loaded = false; b.loading = null;
}

// Material das malhas 3D: luz lunar-Lambert e relevo fino procedural (ROCK_* em shaders.js).
// o.rock = { ls: peso de Lommel-Seeliger, detF: frequência do relevo (1/km), bump: altura relativa,
//            alb: amplitude da variação de albedo }
function rockMaterial(o) {
  const r = o.rock || {};
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(...(o.color || [0.5, 0.5, 0.5])), roughness: 1, metalness: 0 });
  m.userData.u = { uLS: { value: r.ls ?? 0.6 }, uDetF: { value: r.detF || 0 }, uBump: { value: r.bump || 0 }, uAlbA: { value: r.alb || 0 }, uPxPerKm: { value: 1 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = 'varying vec3 vObj;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vObj = position;');
    const luz = THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', ROCK_LIGHT);
    if (luz === THREE.ShaderChunk.lights_physical_pars_fragment) throw new Error('rockMaterial: trecho de luz do three.js não encontrado');
    sh.fragmentShader = ROCK_PARS + sh.fragmentShader.replace('#include <normal_fragment_maps>', ROCK_NORMAL).replace('#include <lights_physical_pars_fragment>', luz);
  };
  m.customProgramCacheKey = () => 'rocha';
  return m;
}

async function loadAssets(b) {
  const jobs = [];
  for (const [u, spec] of Object.entries(b.tex || {})) {
    const [url, srgb, clampS] = spec;
    jobs.push(tex(url, srgb, clampS).then(t => { b.mat.uniforms[u].value = t; (b.texObjs ||= []).push([u, t]); }));
  }
  if (b.mat2) jobs.push(tex(b.opt.photo.url, true, true).then(t => { b.mat2.uniforms.tImg.value = t; b.tex2 = t; }));
  if (b.kind === 'mesh') jobs.push((async () => {
    const meta = await (await fetch(b.opt.model + '.json')).json();
    const [pb, ib] = await Promise.all([fetch(b.opt.model + '.pos.bin').then(r => r.arrayBuffer()), fetch(b.opt.model + '.idx.bin').then(r => r.arrayBuffer())]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pb), 3));
    geo.setIndex(new THREE.BufferAttribute(new Uint32Array(ib), 1));
    geo.computeVertexNormals();
    b.meta3 = meta;                                   // { kmPerUnit, rmaxUnits }
    b.mesh3 = new THREE.Mesh(geo, b.mat3); b.mesh3.castShadow = true; b.mesh3.receiveShadow = true;
    b.scene3.add(b.mesh3);
  })());
  await Promise.all(jobs);
  b.loaded = true;
}
function unloadAssets(b) {
  for (const [u, t] of b.texObjs || []) { b.mat.uniforms[u].value = blackTex; t.dispose(); }
  b.texObjs = [];
  if (b.tex2) { b.mat2.uniforms.tImg.value = blackTex; b.tex2.dispose(); b.tex2 = null; }
  if (b.mesh3) { b.scene3.remove(b.mesh3); b.mesh3.geometry.dispose(); b.mesh3 = null; }
  b.loaded = false;
}
const needsAssets = b => (b.tex && Object.keys(b.tex).length) || b.kind === 'mesh' || !!b.mat2;
async function ensureAssets(focusIndex) {
  const jobs = [];
  BODIES.forEach((b, i) => {
    if (!needsAssets(b)) return;
    if (b.wanted && !b.loaded) jobs.push(b.loading ||= loadAssets(b).then(() => { b.loading = null; }));
    else if (!b.wanted && b.loaded && Math.abs(i - focusIndex) > 3) unloadAssets(b);
  });
  DIVE_BODIES.forEach(b => {
    if (!needsAssets(b)) return;
    if (b.wanted && !b.loaded) jobs.push(b.loading ||= loadAssets(b).then(() => { b.loading = null; }));
    else if (!b.wanted && b.loaded) unloadAssets(b);
  });
  if (jobs.length) await Promise.all(jobs);
}

let skyMat, bloomPass, composer, finalPass, scenePass, accumPass;

// Desenha a cena em blocos (recorte por scissor), um desenho por bloco. A imagem é a mesma de um
// desenho único, mas nenhum comando isolado ocupa a placa de vídeo por muito tempo: na Intel HD 620
// o driver reinicia o contexto ("GPU hang") quando um desenho passa de ~0,6 s sem poder ser
// interrompido, e o shader das supergigantes em tela cheia a 4K passava disso.
// Na RTX 3050 (2026-12-04) 12×8 blocos custavam ~20% a mais que 3×2 num quadro pesado com desfoque
// de movimento (1,53 contra 1,26 s), sem queda de contexto em nenhum dos dois; padrão 3×2.
const TILES_X = Number(params.get('tx') || 3), TILES_Y = Number(params.get('ty') || 2);
class TiledRenderPass extends Pass {
  constructor(scene, camera) { super(); this.scene = scene; this.camera = camera; this.needsSwap = false; this.isTiled = true; }
  render(renderer, writeBuffer, readBuffer) {
    const target = readBuffer, gl = renderer.getContext(), old = renderer.autoClear;
    renderer.autoClear = false;
    target.scissorTest = false; renderer.setRenderTarget(target); renderer.clear(true, true, true);
    const w = target.width, h = target.height;
    target.scissorTest = true;
    for (let j = 0; j < TILES_Y; j++) for (let i = 0; i < TILES_X; i++) {
      const x0 = Math.floor(w * i / TILES_X), x1 = Math.floor(w * (i + 1) / TILES_X);
      const y0 = Math.floor(h * j / TILES_Y), y1 = Math.floor(h * (j + 1) / TILES_Y);
      target.scissor.set(x0, y0, x1 - x0, y1 - y0);
      renderer.setRenderTarget(target);
      renderer.render(this.scene, this.camera);
      gl.flush();
    }
    target.scissorTest = false; target.scissor.set(0, 0, w, h); renderer.setRenderTarget(target);
    renderer.autoClear = old;
  }
}

// Cena completa (fundo, corpos e malhas 3D) num alvo de renderização.
function drawScene(renderer, target) {
  if (scenePass.isTiled) scenePass.render(renderer, null, target);
  else { renderer.setRenderTarget(target); renderer.clear(true, true, true); renderer.render(scene, dummyCam); }
  BODIES.forEach(b => { if (b.pass3 && b.pass3.enabled) b.pass3.render(renderer, null, target); });
}

// Desfoque de movimento: o quadro é a média de K subquadros espalhados pelo tempo de obturador
// (SHUTTER = fração do intervalo entre quadros; 0,5 equivale ao obturador de 180° do cinema).
// K cresce com o deslocamento da imagem no quadro, para o rastro não ficar pontilhado.
const SHUTTER = Number(params.get('shutter') ?? 0.5);
const KMAX = Number(params.get('kmax') || 24);
const MB_STEP = Number(params.get('mbstep') || 1.0);    // deslocamento máximo (px de saída) entre subquadros
class SceneAccumPass extends Pass {
  constructor() {
    super(); this.needsSwap = false; this.times = [0]; this.setup = () => {};
    this.tmp = null;
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tSrc: { value: null }, uW: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'precision highp float; uniform sampler2D tSrc; uniform float uW; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tSrc, vUv).rgb*uW, 1.0); }',
      transparent: true, depthTest: false, depthWrite: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    }));
  }
  render(renderer, writeBuffer, readBuffer) {
    const K = this.times.length;
    if (K === 1) { this.setup(this.times[0]); drawScene(renderer, readBuffer); return; }
    if (!this.tmp) this.tmp = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: true });
    renderer.setRenderTarget(readBuffer); renderer.setClearColor(0x000000, 1); renderer.clear(true, true, true);
    this.quad.material.uniforms.tSrc.value = this.tmp.texture; this.quad.material.uniforms.uW.value = 1 / K;
    for (const t of this.times) {
      this.setup(t); drawScene(renderer, this.tmp);
      // sem limpeza automática: cada subquadro soma ao acumulado
      const ac = renderer.autoClear; renderer.autoClear = false;
      renderer.setRenderTarget(readBuffer); this.quad.render(renderer);
      renderer.autoClear = ac;
    }
  }
}

async function build() {
  blackTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blackTex.needsUpdate = true;
  const sky = await tex('/assets/tex/sky.jpg', true);
  skyMat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG_SKY, depthTest: false, depthWrite: false,
    uniforms: { uRect: { value: new THREE.Vector4(-1, -1, 1, 1) }, tSky: { value: sky }, uRot: { value: new THREE.Matrix3() },
      uRes: { value: new THREE.Vector2(W, H) }, uTanHalf: { value: Math.tan(24 * Math.PI / 180) }, uGain: { value: 0.9 }, uGamma: { value: 1.25 },
      uTint: { value: new THREE.Vector3() } },
  });
  const skyMesh = new THREE.Mesh(quad, skyMat); skyMesh.frustumCulled = false; skyMesh.renderOrder = -10; scene.add(skyMesh);

  await Promise.all(BODIES.concat(DIVE_BODIES).filter(b => b.opt && b.opt.data).map(async b => { b.opt.dataObj = await (await fetch(b.opt.data)).json(); }));
  BODIES.forEach(buildBody);
  DIVE_BODIES.forEach((b, j) => buildBody(b, 500 + j));

  composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: true }));
  scenePass = TILES_X * TILES_Y > 1 ? new TiledRenderPass(scene, dummyCam) : new RenderPass(scene, dummyCam);
  BODIES.filter(b => b.kind === 'mesh').forEach(b => {
    b.pass3 = new RenderPass(b.scene3, pxCam); b.pass3.clear = false; b.pass3.clearDepth = true; b.pass3.enabled = false;
  });
  accumPass = new SceneAccumPass();
  composer.addPass(accumPass);
  bloomPass = new UnrealBloomPass(new THREE.Vector2(W, H), 0.075, 0.55, 1.0);
  composer.addPass(bloomPass);
  finalPass = new ShaderPass(FINAL_SHADER);
  finalPass.uniforms.uRes.value = new THREE.Vector2(W, H);
  composer.addPass(finalPass);

  buildHud();
}

// ---- geometria de cada corpo no quadro (dupla precisão) ---------------------------------
function rectUniform(u, x0, y0, x1, y1) { u.uRect.value.set(x0 / W * 2 - 1, y0 / H * 2 - 1, x1 / W * 2 - 1, y1 / H * 2 - 1); }
function clipRect(cxp, cyp, ex, ey) {
  const x0 = Math.max(cxp - ex, 0), x1 = Math.min(cxp + ex, W), y0 = Math.max(cyp - ey, 0), y1 = Math.min(cyp + ey, H);
  return (x1 <= x0 || y1 <= y0) ? null : [x0, y0, x1, y1];
}
function axisMatrix(b) {
  const cr = Math.cos(b.roll || 0), sr = Math.sin(b.roll || 0), ci = Math.cos(b.inc || 0), si = Math.sin(b.inc || 0);
  return [[cr, -sr * ci, sr * si], [sr, cr * ci, -cr * si], [0, si, ci]];     // T = Rz(roll)·Rx(inc)  (eixo -> tela)
}

function bodyGeometry(b, cam, t) {
  const cxp = (b.X - cam.Fx) / cam.kmpp + cam.ax * W;     // em relação ao ponto sob a âncora (precisão no mergulho)
  const cyp = H * cam.ay;
  const Rpx = b.R / cam.kmpp;
  b.screen = { x: cxp / SS, y: CSS_H - cyp / SS, r: Rpx / SS };
  b.px = { cxp, cyp, Rpx };
  b.wanted = false;
  const k = b.kind;
  if (ELLIPSOID.has(k)) return ellipsoidGeometry(b, cam, t, cxp, cyp, Rpx);
  if (k === 'image') return imageGeometry(b, cam, t, cxp, cyp, Rpx);
  if (k === 'orbits') return orbitsGeometry(b, cam, t, cxp, cyp, Rpx);
  if (k === 'points') return pointsGeometry(b, cam, t, cxp, cyp, Rpx);
  if (k === 'mesh') return meshGeometry(b, cam, t, cxp, cyp, Rpx);
  if (k === 'proc') return procGeometry(b, cam, t, cxp, cyp, Rpx);
}

function procGeometry(b, cam, t, cxp, cyp, Rpx) {
  const u = b.mat.uniforms, o = b.opt;
  const e = Rpx * (o.edge ?? 1.2) * 1.02 + 4 * SS;
  const rc = clipRect(cxp, cyp, e, e);
  const vis = !!rc && Rpx > 0.15;
  b.mesh.visible = vis; if (b.pts) b.pts.visible = vis && Rpx > 1.5;
  if (!vis) return;
  rectUniform(u, ...rc);
  u.uCenter.value.set(cxp, cyp); u.uRpx.value = Rpx; u.uTime.value = t - (b.cardIn + 3.0);   // zero no meio do cartão
  const op = sstep(0.15, 0.8, Rpx);
  u.uOpacity.value = op;
  // elipsoide triaxial que gira devagar: a elipse projetada muda um pouco de forma e de ângulo
  const ph = (o.tumble || 0) * (t - (b.cardIn + 3.0));
  u.uShape.value.x = (o.q ?? 1) * (1 + (o.qAmp || 0) * Math.sin(ph));
  const pa = (o.rot || 0) + (o.paAmp || 0) * Math.sin(ph + 1.0);
  u.uCS.value.set(Math.cos(pa), Math.sin(pa));
  if (b.pts) {
    const Rf = b.R / (b.Hpose / H), pu = b.pmat.uniforms;
    pu.uRot.value.setFromMatrix4(viewRotation(b, t));
    pu.uCenter.value.set(cxp, cyp); pu.uRpx.value = Rpx;
    pu.uSize.value = (o.size || 1) * SS;
    // brilho de superfície constante: longe, as estrelas se juntam no mesmo pixel e não podem somar mais luz
    pu.uGain.value = (o.ptsGain ?? 1) * op * Math.min(1, Math.pow(Rpx / Rf, 2));
  }
}

function ellipsoidGeometry(b, cam, t, cxp, cyp, Rpx) {
  const u = b.mat.uniforms, k = b.kind;
  const isStar = k === 'star';
  let ext = Rpx + 2;
  if (k === 'earth') ext = Rpx + Math.max(0.0055 * Rpx, 0.6) * 7 + 2;
  if (k === 'exo') ext = Rpx + Math.max(0.012 * Rpx, 0.6) * 7 + 2;
  if ((k === 'rocky' || k === 'gas') && u.uHaze.value.w > 0) ext = Rpx + Math.max(u.uHalo.value * Rpx, 0.6) * 7 + 2;
  if (k === 'ringed') ext = Rpx * b.opt.ringOut + 2;
  if (k === 'emissive') ext = Rpx * 1.9 + 2;
  if (isStar) {
    const glowR = Math.min(Math.max(Rpx, 3 * SS), 0.30 * H);
    u.uGlowR.value = glowR;
    u.uPoint.value = 1.5 * (1 - sstep(0.7 * SS, 3.5 * SS, Rpx));
    u.uFade.value = b.fadeOverride ?? sstep(0.012 * SS, 0.05 * SS, Rpx);   // some quando fica muito menor que um pixel
    ext = Rpx + u.uGlowMax.value * glowR + 8 * SS;
    if (b.star.beam) { ext = Math.max(ext, Rpx * 7); u.uBeamMax.value = (ext - 2) / Rpx; }   // feixes: retângulo maior, apagam antes da borda
  }
  const rc = clipRect(cxp, cyp, ext, ext);
  if (!rc || (!isStar && Rpx < 0.04) || (isStar && u.uFade.value <= 0)) { b.mesh.visible = false; return; }
  b.mesh.visible = true; b.wanted = true;
  rectUniform(u, ...rc);

  const ax = Math.min(Math.max(cxp, 0), W), ay = Math.min(Math.max(cyp, 0), H);
  const T = axisMatrix(b);
  const obl = b.Rp / b.R;
  const Lrow = j => { const s = (j === 1 ? 1 / obl : 1) / Rpx; return [T[0][j] * s, T[1][j] * s, T[2][j] * s]; };  // linha j de Sinv·Tᵀ/Rpx
  const L = [Lrow(0), Lrow(1), Lrow(2)];
  const mul = v => [L[0][0] * v[0] + L[0][1] * v[1] + L[0][2] * v[2], L[1][0] * v[0] + L[1][1] * v[1] + L[1][2] * v[2], L[2][0] * v[0] + L[2][1] * v[1] + L[2][2] * v[2]];
  const dot = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
  let d = mul([0, 0, -1]); const dl = Math.hypot(...d); d = d.map(v => v / dl);
  const proj = v => { const k = dot(v, d); return [v[0] - k * d[0], v[1] - k * d[1], v[2] - k * d[2]]; };
  const wq = proj(mul([ax - cxp, ay - cyp, 0]));
  const m0 = proj(mul([1, 0, 0])), m1 = proj(mul([0, 1, 0]));
  u.uAnchor.value.set(ax, ay); u.uCenter.value.set(cxp, cyp);
  u.uWq.value.set(...wq); u.uM0.value.set(...m0); u.uM1.value.set(...m1); u.uDhat.value.set(...d);
  u.uKA.value = dot(wq, wq) - 1; u.uRpx.value = Rpx; u.uObl.value = obl;
  u.uT.value.set(T[0][0], T[0][1], T[0][2], T[1][0], T[1][1], T[1][2], T[2][0], T[2][1], T[2][2]);
  u.uSpin.value = ((b.spin0 || 0) + spinRateOf(b) * t) % (2 * Math.PI);
  u.uTime.value = t;
  if (isStar && b.star.beam) {      // eixo magnético inclinado, preso à superfície: gira com a estrela
    const sp = u.uSpin.value, be = b.star.beamTilt ?? 0.9, h = [Math.cos(sp) * Math.sin(be), Math.cos(be), -Math.sin(sp) * Math.sin(be)];
    u.uBeamAx.value.set(T[0][0] * h[0] + T[0][1] * h[1] + T[0][2] * h[2], T[1][0] * h[0] + T[1][1] * h[1] + T[1][2] * h[2], T[2][0] * h[0] + T[2][1] * h[1] + T[2][2] * h[2]);
  }
  if (k === 'earth') u.uCloudSpin.value = -0.0012 * t;
}

// fotografia: meia-largura e meia-altura físicas (km) vêm do campo de visão real da imagem
function imageGeometry(b, cam, t, cxp, cyp, Rpx) {
  const u = b.mat.uniforms, o = b.opt;
  const hx = o.halfKm[0] / cam.kmpp, hy = o.halfKm[1] / cam.kmpp;
  const e = Math.hypot(hx, hy);
  const rc = clipRect(cxp + (o.offKm ? o.offKm[0] / cam.kmpp : 0), cyp + (o.offKm ? o.offKm[1] / cam.kmpp : 0), e, e);
  if (!rc || Rpx < 0.15) { b.mesh.visible = false; return; }
  b.mesh.visible = true; b.wanted = true;
  rectUniform(u, ...rc);
  u.uCenter.value.set(cxp + (o.offKm ? o.offKm[0] / cam.kmpp : 0), cyp + (o.offKm ? o.offKm[1] / cam.kmpp : 0));
  u.uHalf.value.set(hx, hy);
  b.tNow = t;
  if (o.disk) u.uDisk.value.set(o.disk.cosI, o.disk.cosIv ?? o.disk.cosI, diskAngle(b, t), Math.max(o.disk.r0 * hx, 1));
  // uma fotografia muito ampliada vira um borrão: ela só aparece quando chega perto da escala final
  const Rf = b.R / (b.Hpose / H);
  u.uOpacity.value = sstep(0.15, 0.8, Rpx) * (1 - sstep(1.15 * Rf, 1.9 * Rf, Rpx));
}

function orbitsGeometry(b, cam, t, cxp, cyp, Rpx) {
  const u = b.mat.uniforms;
  const e = Rpx * 1.02 + 40 * SS;
  const rc = clipRect(cxp, cyp, e, e);
  if (!rc || Rpx < 0.02) { b.mesh.visible = false; return; }
  b.mesh.visible = true;
  rectUniform(u, ...rc);
  u.uCenter.value.set(cxp, cyp); u.uRpx.value = Rpx;
  u.uOpacity.value = sstep(0.02, 0.3, Rpx);
  // planetas andando: ângulo = ângulo de referência + 2π (t - t_ref)/(período em anos · anoSeg);
  // t_ref = meio da apresentação, quando a posição é a dos dados (legendas sem sobreposição)
  const o = b.opt;
  if (o.anoSeg) {
    const tRef = b.cardIn + 3.0, AUn = b.R / AU;
    b.orbAng = o.orbits.map((ob, j) => ob[2] + 2 * Math.PI * (t - tRef) / (Math.pow(ob[0] * AUn, 1.5) * o.anoSeg));
    b.orbAng.forEach((a, j) => { u.uOrb.value[j].z = a; });
  }
}

function viewRotation(b, t) {
  const o = b.opt, a = o.spinCurve ? o.spinCurve(t) : (o.spin0 || 0) + (o.spinRate || 0) * t, ti = o.tilt || 0, ro = o.rot || 0;
  const m = new THREE.Matrix4().makeRotationZ(ro).multiply(new THREE.Matrix4().makeRotationX(ti)).multiply(new THREE.Matrix4().makeRotationY(a));
  return m;
}
function pointsGeometry(b, cam, t, cxp, cyp, Rpx) {
  const u = b.mat.uniforms, o = b.opt;
  const e = Rpx * (o.extent || 1.1) + 30 * SS;
  if (!clipRect(cxp, cyp, e, e) || Rpx < 0.05) { b.mesh.visible = false; if (b.mesh2) b.mesh2.visible = false; return; }
  b.mesh.visible = true;
  if (b.mesh2) {
    const ph = o.photo, u2 = b.mat2.uniforms, px = cxp + ph.off[0] * Rpx, py = cyp + ph.off[1] * Rpx, hx = ph.half[0] * Rpx, hy = ph.half[1] * Rpx, ee = Math.hypot(hx, hy);
    const rc = clipRect(px, py, ee, ee);
    b.mesh2.visible = !!rc && Rpx > 30 * SS; b.wanted = b.mesh2.visible;
    if (rc) { rectUniform(u2, ...rc); u2.uCenter.value.set(px, py); u2.uHalf.value.set(hx, hy); u2.uOpacity.value = sstep(30 * SS, 110 * SS, Rpx) * (1 - sstep(1.35 * 270 * SS, 3.2 * 270 * SS, Rpx)); }
  }
  const m4 = viewRotation(b, t); b.viewM = m4;
  u.uRot.value.setFromMatrix4(m4);
  u.uCenter.value.set(cxp, cyp); u.uRpx.value = Rpx;
  const RF = o.Rf || 270 * SS;                               // raio na tela com o corpo em foco
  const rel = Math.min(1, Rpx / RF);                         // 1 quando o corpo está em foco
  u.uSize.value = (o.size || 1) * SS * Math.max(Math.pow(rel, 0.55), 0.12);
  u.uHazeK.value = Math.pow(Math.min(1, RF / Rpx), 1.3);     // névoa some ao chegar perto (senão vira uma parede)
  u.uGain.value = (o.gain || 1) * Math.pow(rel, o.fadePow ?? 0.9) * sstep(0.05, 0.5, Rpx) + (o.gainSmall || 0) * (1 - rel);
}

function meshGeometry(b, cam, t, cxp, cyp, Rpx) {
  const o = b.opt;
  const vis = !!clipRect(cxp, cyp, Rpx * 1.3 + 4, Rpx * 1.3 + 4) && Rpx > 0.15;
  b.visible3 = vis; b.wanted = vis;
  if (b.pass3) b.pass3.enabled = vis && !!b.mesh3;
  if (!vis || !b.mesh3) return;
  const s = b.meta3.kmPerUnit / cam.kmpp;                    // pixels por unidade do modelo
  const m = b.mesh3;
  m.position.set(cxp, cyp, 0); m.scale.setScalar(s);
  b.mat3.userData.u.uPxPerKm.value = s;                      // relevo fino em pixels da cena
  const T = axisMatrix(b);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(T[0][0], T[0][1], T[0][2], 0, T[1][0], T[1][1], T[1][2], 0, T[2][0], T[2][1], T[2][2], 0, 0, 0, 0, 1));
  // os modelos de forma usam Z como eixo de rotação; leva Z para o eixo Y do corpo e aplica o giro
  const spin = (b.spin0 || 0) + spinRateOf(b) * t;
  q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), spin)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2));
  m.quaternion.copy(q);
  const rb = b.meta3.rmaxUnits * s * 1.05;                   // raio envolvente em pixels
  b.rb = rb;
  const L = b.light;
  L.position.set(cxp + LIGHT.x * rb * 3, cyp + LIGHT.y * rb * 3, LIGHT.z * rb * 3);
  L.target.position.set(cxp, cyp, 0); L.target.updateMatrixWorld();
  const sc = L.shadow.camera;
  sc.left = -rb; sc.right = rb; sc.top = rb; sc.bottom = -rb; sc.near = rb * 1.5; sc.far = rb * 4.5; sc.updateProjectionMatrix();
  L.shadow.bias = -0.0015; L.shadow.normalBias = rb * 0.012; L.shadow.radius = 2.5;
}

function skyRotation(t, progress) {
  const yaw = 1.92 - 0.0045 * t - 0.012 * progress, pitch = -0.50 + 0.0012 * t, roll = 0.55;
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ'));
  skyMat.uniforms.uRot.value.setFromMatrix4(m);
}

// ---- legendas (HTML sobre o canvas) -------------------------------------------------------
const hud = {};
const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const plural = (v, s, p) => nf.format(v) + ' ' + (v < 2 ? s : p);
function fmtKm(v) {
  if (v < 1e6) return nf.format(v) + ' km';
  if (v < 1e9) return plural(v / 1e6, 'milhão de km', 'milhões de km');
  return plural(v / 1e9, 'bilhão de km', 'bilhões de km');
}
function fmtLy(v) {
  if (v < 1e3) return plural(v, 'ano-luz', 'anos-luz');
  if (v < 1e6) return nf.format(v / 1e3) + ' mil anos-luz';
  if (v < 1e9) return plural(v / 1e6, 'milhão de anos-luz', 'milhões de anos-luz');
  return plural(v / 1e9, 'bilhão de anos-luz', 'bilhões de anos-luz');
}
// unidade da barra de escala conforme a ordem de grandeza
function scaleUnit(km) {
  if (km < 1) return { u: 0.001, f: v => nf.format(v) + ' m' };
  if (km < 3e10) return { u: 1, f: fmtKm };
  if (km < 0.1 * LY) return { u: AU, f: v => nf.format(v) + ' ua <small>· 1 ua = distância Terra–Sol</small>' };
  return { u: LY, f: fmtLy };
}
function niceScale(kmPerCssPx) {
  // maior valor "redondo" (1-2-5) cuja barra não passa de 260 px
  const target = kmPerCssPx * 260;
  const un = scaleUnit(target);
  const val = target / un.u;
  const e = Math.floor(Math.log10(val)), m = val / 10 ** e;
  const n = m >= 5 ? 5 : m >= 2 ? 2 : 1;
  const v = +(n * 10 ** e).toPrecision(1);
  return { km: v * un.u, label: un.f(v) };
}
let scaleByFrame = [], scaleChange = [];

function buildHud() {
  const cards = document.getElementById('cards'), tags = document.getElementById('tags');
  BODIES.forEach((b, i) => {
    const c = document.createElement('div'); c.className = 'card';
    c.innerHTML = `<div class="type">${b.tipo}</div><div class="name">${b.nome}</div><div class="rule"></div>` +
      b.linhas.map(([k, v]) => `<div class="row"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('') +
      `<div class="fact">${b.fato}</div><div class="credit">${b.credito}</div>`;
    cards.appendChild(c); b.cardEl = c;
    const g = document.createElement('div'); g.className = 'tag ' + (i % 2 === 0 ? 'below' : 'above');
    g.innerHTML = `<div class="ln"></div><div class="t">${b.rotulo || b.nome}</div>`;
    tags.appendChild(g); b.tagEl = g;
    if (b.ring) { const e = document.createElement('div'); e.className = 'ring'; tags.appendChild(e); b.ringEl = e; }
    b.markEls = (b.marks || []).map(mk => {
      const e = document.createElement('div'); e.className = 'mark ' + (mk.side || 'r') + (mk.g ? ' g' : '');
      e.innerHTML = `<i></i><span>${mk.t}${mk.sub ? `<em>${fillPhrase(mk.sub)}</em>` : ''}</span>`; tags.appendChild(e); return e;
    });
  });
  hud.cat = document.getElementById('cat'); hud.fade = document.getElementById('fade');
  hud.scaleLbl = document.querySelector('#scale .lbl'); hud.scaleBar = document.querySelector('#scale .bar');
  hud.scale = document.getElementById('scale'); hud.note = document.getElementById('note');
  // grupos de categoria (corpos consecutivos da mesma categoria)
  hud.cats = [];
  BODIES.forEach(b => {
    const last = hud.cats[hud.cats.length - 1];
    if (last && last.name === b.categoria) last.out = b.cardOut; else hud.cats.push({ name: b.categoria, in: b.cardIn, out: b.cardOut });
  });
  for (let f = 0; f < TOTAL_FRAMES; f++) scaleByFrame.push(niceScale(cameraAt(f / FPS).Hkm / CSS_H));
  for (let f = 1; f < TOTAL_FRAMES; f++) if (scaleByFrame[f].km !== scaleByFrame[f - 1].km) scaleChange.push(f);
  buildRuler();
  buildFollows();
  buildDiveHud();
}

// ---- noção de imensidão (fase 5) ---------------------------------------------------------
// Pixel de referência: o do vídeo final (1440 linhas), para os testes em 1080p mostrarem os mesmos instantes.
const FINAL_ROWS = 1440;
const fmtSize = km => km < 1 ? Math.round(km * 1000) + ' m' : km < 0.1 * LY ? fmtKm(km) : fmtLy(km / LY);
const nf1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }), nf2d = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
function fmtRatio(r) {
  if (r < 1.1) return nf2d.format(r);
  if (r < 10) return nf1.format(r);
  if (r < 1000) return nf.format(Math.round(r));
  const e = 10 ** (Math.floor(Math.log10(r)) - 1);
  return nf.format(Math.round(r / e) * e);
}
// frases com números calculados da própria cena (não dependem de fonte externa)
function fillPhrase(txt) {
  return txt.replace('{pxVL}', () => {
    const U = BODIES[BODIES.length - 1], MW = BODIES.find(b => b.id === 'vialactea');
    if (!MW) return '';
    const f = 2 * MW.R / cameraAt(U.cardIn + 3).Hkm * FINAL_ROWS;
    if (f > 0.0008 && f < 0.0014) return 'um milésimo de pixel';
    console.warn('aviso: Via Láctea ocupa ' + f + ' pixel no universo; revisar a frase');
    return nf.format(+f.toPrecision(1)) + ' pixel';
  });
}

// Régua: do menor ao maior corpo do vídeo, em potências de dez; o ponto marca o corpo atual
// e anda junto com a escala da câmera nas viagens.
const RX0 = 1066, RX1 = 1648, RY = 79;
function buildRuler() {
  const el = document.getElementById('ruler'); hud.ruler = el;
  const n = BODIES.length, L0 = Math.log10(2 * BODIES[0].R), L1 = Math.log10(2 * BODIES[n - 1].R);
  hud.rx = L => RX0 + (L - L0) / (L1 - L0) * (RX1 - RX0);
  let h = `<div class="track" style="left:${RX0}px;top:${RY}px;width:${RX1 - RX0}px"></div>`;
  for (let k = Math.ceil(L0); k <= Math.floor(L1); k++) h += `<div class="dec" style="left:${hud.rx(k).toFixed(1)}px;top:${RY + 1}px"></div>`;
  for (const [id, nome] of [['terra', 'Terra'], ['sol', 'Sol'], ['vialactea', 'Via Láctea']]) {
    const b = BODIES.find(x => x.id === id); if (!b) continue;
    const x = hud.rx(Math.log10(2 * b.R)).toFixed(1);
    h += `<div class="lm" style="left:${x}px;top:${RY - 7}px"></div><div class="lmt" style="left:${x}px;top:${RY - 23}px">${nome}</div>`;
  }
  h += `<div class="end" style="right:${1920 - RX0 + 10}px;top:${RY - 8}px">${fmtSize(2 * BODIES[0].R)}</div>`;
  h += `<div class="end" style="left:${RX1 + 10}px;top:${RY - 8}px">${fmtLy(+(2 * BODIES[n - 1].R / LY).toPrecision(2))}</div>`;   // 2 algarismos, como no cartão
  h += `<div class="trail" style="left:${RX0}px;top:${RY}px;width:0"></div><div class="dot" style="top:${RY}px"></div>`;
  el.innerHTML = h;
  hud.rTrail = el.querySelector('.trail'); hud.rDot = el.querySelector('.dot'); hud.rJump = document.getElementById('jump');
  hud.logD = BODIES.map(b => Math.log10(2 * b.R));
  hud.trav = []; segs.forEach(sg => { if (sg.type === 'travel') hud.trav[sg.i] = sg; });
  hud.jumpI = -1;
}

// Terra, Sol e Via Láctea: um anel acompanha o corpo quando ele volta pequeno à tela, e uma frase
// marca o instante em que ele fica menor que um pixel do vídeo final.
function buildFollows() {
  const box = document.getElementById('follows');
  hud.follows = [];
  for (const [id, nome] of [['terra', 'Terra'], ['sol', 'Sol'], ['vialactea', 'Via Láctea']]) {
    const b = BODIES.find(x => x.id === id); if (!b) continue;
    let tOn = null, tSub = null;
    for (let f = Math.ceil(b.cardOut * FPS); f < TOTAL_FRAMES; f++) {
      const t = f / FPS, c = cameraAt(t);
      const x = ((b.X - c.cx) / c.kmpp + W / 2) / SS, dCss = 2 * b.R / c.Hkm * CSS_H;
      const vis = x > 80 && x < CSS_W - 80 && dCss < 14;
      if (vis && tOn === null) tOn = t; if (!vis) tOn = null;
      if (2 * b.R / c.Hkm * FINAL_ROWS < 1) { tSub = t; break; }
    }
    if (tSub === null || tOn === null) { console.warn('aviso: sem instante de menos de um pixel para ' + id); continue; }
    tOn = Math.max(tOn, tSub - 3.0);
    const e = document.createElement('div'); e.className = 'follow';
    e.innerHTML = `<i></i><span><b>${nome}</b><em>já é menor que um pixel</em></span>`;
    box.appendChild(e);
    hud.follows.push({ b, e, em: e.querySelector('em'), tOn, tSub });
  }
}

function updateRuler(t, cam) {
  const s = cam.seg, i = s.i;
  let L = hud.logD[i];
  // no mergulho o ponto volta pela régua: o tamanho de um corpo que ocuparia a fração final da altura
  if (cam.dive) L = Math.min(Math.max(Math.log10(DIVE.frac * cam.Hkm), hud.logD[0]), hud.logD[hud.logD.length - 1]);
  if (s.type === 'travel') {
    const du = s.u1 - s.u0;
    const z = Math.abs(du) > 0.05 ? Math.min(1, Math.max(0, (Math.log(cam.Hkm) - s.u0) / du)) : sstep(s.t0, s.t1, t);
    L = hud.logD[i - 1] + (hud.logD[i] - hud.logD[i - 1]) * z;
  }
  const x = hud.rx(L);
  hud.rTrail.style.width = Math.max(0, x - RX0).toFixed(2) + 'px';
  hud.rDot.style.left = x.toFixed(2) + 'px';
  // salto da viagem atual (ou da que acabou de terminar), sob a categoria
  const tr = hud.trav[i];
  let jo = 0;
  if (tr) {
    jo = sstep(tr.t0, tr.t0 + 0.5, t) * (1 - sstep(tr.t1 - 0.1, tr.t1 + 0.7, t));
    if (hud.jumpI !== i) {
      hud.jumpI = i;
      const a = BODIES[i - 1], b = BODIES[i];
      hud.rJump.querySelector('b').textContent = '× ' + fmtRatio(b.R / a.R);
      hud.rJump.querySelector('small').textContent = `${a.rotulo || a.nome} → ${b.rotulo || b.nome}`;
    }
  }
  hud.rJump.style.opacity = jo.toFixed(4);
}

function buildDiveHud() {
  hud.here = document.getElementById('here'); hud.note2 = document.getElementById('note2'); hud.scrim = document.getElementById('scrim');
  const tags = document.getElementById('tags');
  // anel no alvo enquanto a Terra é menor que poucos pixels (entre as órbitas e a Lua o quadro fica quase vazio)
  const fe = document.createElement('div'); fe.className = 'follow'; fe.innerHTML = '<i></i><span><b>Terra</b></span>';
  document.getElementById('follows').appendChild(fe); hud.dFollow = fe;
  DIVE_BODIES.forEach(b => {
    b.markEls = (b.marks || []).map(mk => {
      const e = document.createElement('div'); e.className = 'mark dv ' + (mk.side || 'r') + (mk.g ? ' g' : '');
      e.innerHTML = `<i></i><span>${mk.t}</span>`; tags.appendChild(e); return e;
    });
  });
}
// nome discreto de quem passa: só com a camada visível, longe do alvo e longe das bordas
function updateDiveHud(t, cam, diveK, outro) {
  const ax = cam.ax * CSS_W, ay = (1 - cam.ay) * CSS_H;
  DIVE_BODIES.forEach(b => {
    (b.marks || []).forEach((mk, j) => {
      const e = b.markEls[j];
      let v = 0, x = 0, y = 0;
      if (b.screen && b.op > 0) {
        [x, y] = markScreen(b, mk);
        const l = (mk.side || 'r') === 'l';
        const ex = l ? sstep(170, 260, x) * (1 - sstep(CSS_W - 90, CSS_W - 40, x)) : sstep(40, 90, x) * (1 - sstep(CSS_W - 260, CSS_W - 170, x));
        const ey = sstep(60, 110, y) * (1 - sstep(CSS_H - 110, CSS_H - 60, y));
        v = sstep(0.6, 1.0, b.op) * ex * ey * sstep(70, 130, Math.hypot(x - ax, y - ay)) * (mk.maxR ? 1 - sstep(0.6 * mk.maxR, mk.maxR, b.screen.r) : 1);
      }
      e.style.opacity = v.toFixed(4);
      if (v > 0) e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
    });
  });
  const rE = DIVE.earthR / cam.Hkm * CSS_H;
  const fo = cam.dive ? (1 - sstep(DIVE.follow[1], DIVE.follow[0], cam.lh)) * (1 - sstep(4, 7, rE)) : 0;
  hud.dFollow.style.opacity = fo.toFixed(4);
  if (fo > 0) hud.dFollow.style.transform = `translate(${ax.toFixed(2)}px, ${ay.toFixed(2)}px)`;
  hud.note2.style.opacity = (diveK * outro).toFixed(4);
  hud.scrim.style.opacity = (1 - diveK).toFixed(4);          // sem cartão no mergulho: o escurecimento do canto sai
  hud.here.style.opacity = sstep(HOLD_T0 + 1.5, HOLD_T0 + 3.5, t).toFixed(4);
}

function updateFollows(t) {
  for (const F of hud.follows) {
    const s = F.b.screen;
    const on = sstep(60, 110, s.x) * (1 - sstep(CSS_W - 110, CSS_W - 60, s.x));
    const o = sstep(F.tOn, F.tOn + 0.5, t) * (1 - sstep(F.tSub + 3.2, F.tSub + 4.0, t)) * on;
    F.e.style.opacity = o.toFixed(4);
    if (o > 0) {
      F.e.style.transform = `translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px)`;
      F.em.style.opacity = sstep(F.tSub, F.tSub + 0.5, t).toFixed(4);
    }
  }
}

function markScreen(b, mk) {
  const { cxp, cyp, Rpx } = b.px;
  let x, y;
  if (b.kind === 'orbits') {
    const o = b.opt, c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0);
    let p = mk.p;
    if (mk.orb != null && b.orbAng) { const r = o.orbits[mk.orb][0], a = b.orbAng[mk.orb]; p = [r * Math.cos(a), r * Math.sin(a)]; }
    const px = p[0] * Rpx, py = p[1] * Rpx * (o.cosI ?? 0.5);
    x = cxp + c * px - s * py; y = cyp + s * px + c * py;
  } else if (b.viewM) {
    const v = new THREE.Vector3(...mk.p).applyMatrix4(b.viewM);
    x = cxp + v.x * Rpx; y = cyp + v.y * Rpx;
  } else if (b.opt && b.opt.disk) {
    // mesmo caminho do shader: quadro da foto → plano do disco → giro → vista → tela
    const dk = b.opt.disk, pa = dk.pa || 0, ro = b.opt.rot || 0;
    const ca = Math.cos(pa), sa = Math.sin(pa);
    let mx = ca * mk.p[0] + sa * mk.p[1], my = -sa * mk.p[0] + ca * mk.p[1];
    let px = mx, py = my / dk.cosI;
    const hx = b.opt.halfKm[0] / b.R, r0 = dk.r0 * hx;
    const th = diskAngle(b, b.tNow ?? 0) * Math.min(1, r0 / Math.max(Math.hypot(px, py), 1e-6));
    const c = Math.cos(th), s = Math.sin(th);
    [px, py] = [c * px - s * py, s * px + c * py];
    mx = px; my = py * (dk.cosIv ?? dk.cosI);
    const ix = ca * mx - sa * my, iy = sa * mx + ca * my;
    x = cxp + (Math.cos(ro) * ix - Math.sin(ro) * iy) * Rpx; y = cyp + (Math.sin(ro) * ix + Math.cos(ro) * iy) * Rpx;
  } else { x = cxp + mk.p[0] * Rpx; y = cyp + mk.p[1] * Rpx; }
  return [x / SS, CSS_H - y / SS];
}

function updateHud(f, t, cam) {
  const diveK = DIVE_ON ? sstep(DIVE_T0, DIVE_T0 + 1.2, t) : 0;
  BODIES.forEach((b, i) => {
    const o = cardOpacity(b, t);
    b.cardEl.style.opacity = o.toFixed(4);
    b.cardEl.style.transform = `translateY(${((1 - sstep(b.cardIn, b.cardIn + 0.7, t)) * 16).toFixed(2)}px)`;
    // etiqueta com o nome sob/sobre os corpos que não estão em foco
    const s = b.screen, isStar = b.kind === 'star';
    const onScreen = s.x > 40 && s.x < CSS_W - 40 ? 1 : 0;
    const big = 1 - sstep(150, 235, s.r);
    const small = isStar ? sstep(0.05, 0.12, s.r) : sstep(0.45, 0.9, s.r);
    const recent = i >= cam.seg.i - 2 ? 1 : 0;   // só os dois corpos anteriores levam etiqueta
    const to = (1 - o) * big * small * onScreen * recent * (t > b.cardIn ? 1 : 0) * (1 - diveK);
    b.tagEl.style.opacity = to.toFixed(4);
    const off = Math.max(s.r * (b.tagR || 1), 1.5) + 7;
    const below = i % 2 === 0 && s.r < 90;          // corpos grandes levam o nome em cima, para não encostar no cartão
    b.tagEl.classList.toggle('below', below); b.tagEl.classList.toggle('above', !below);
    const y = below ? s.y + off : s.y - off;
    b.tagEl.style.transform = `translate(${s.x.toFixed(2)}px, ${y.toFixed(2)}px)`;
    b.tagEl.classList.toggle('side', s.r < 40);     // corpo pequeno: o nome fica à esquerda do traço, longe do corpo em foco
    if (b.ringEl) {     // contorno tracejado do tamanho indicado na legenda (estruturas sem borda nítida)
      const ro = 0.34 * sstep(14, 40, s.r) * (s.x + s.r > 0 && s.x - s.r < CSS_W ? 1 : 0) * (t > b.cardIn - 1.5 ? 1 : 0) * (1 - diveK);
      b.ringEl.style.opacity = ro.toFixed(4);
      if (ro > 0) { const ry = s.r * (b.ringY || 1); b.ringEl.style.width = (2 * s.r).toFixed(2) + 'px'; b.ringEl.style.height = (2 * ry).toFixed(2) + 'px'; b.ringEl.style.transform = `translate(${(s.x - s.r).toFixed(2)}px, ${(s.y - ry).toFixed(2)}px)`; }
    }
    // marcas dentro dos diagramas (só com o corpo em foco)
    (b.marks || []).forEach((mk, j) => {
      const e = b.markEls[j];
      const rf = b.R / (b.Hpose / CSS_H);                       // raio na tela quando o corpo está em foco
      const mo = o * sstep(0.45 * rf, 0.75 * rf, s.r) * (1 - sstep(1.2 * rf, 1.7 * rf, s.r));
      e.style.opacity = mo.toFixed(4);
      if (mo > 0) { const [x, yy] = markScreen(b, mk); e.style.transform = `translate(${x.toFixed(2)}px, ${yy.toFixed(2)}px)`; }
      if (mk.sub && mo > 0) e.querySelector('em').style.opacity = sstep(b.cardIn + (mk.subIn ?? 2.5), b.cardIn + (mk.subIn ?? 2.5) + 0.8, t).toFixed(4);
    });
  });
  const g = hud.cats.find(c => t >= c.in - 0.01 && t < c.out + 0.5) || null;
  if (g) { hud.cat.textContent = g.name; hud.cat.style.opacity = (sstep(g.in, g.in + 0.6, t) * (1 - sstep(g.out, g.out + 0.45, t))).toFixed(4); }
  else hud.cat.style.opacity = 0;

  const v = scaleByFrame[Math.min(f, TOTAL_FRAMES - 1)];
  const lenPx = v.km / (cam.Hkm / CSS_H);
  let dmin = 1e9; for (const c of scaleChange) dmin = Math.min(dmin, c > f ? c - f : f - c + 1);
  hud.scaleLbl.innerHTML = v.label;
  hud.scaleBar.style.width = lenPx.toFixed(2) + 'px';
  // no mergulho, a régua, a escala e o aviso saem de cena pouco depois de a Terra chegar: o fim é só ela
  const intro = sstep(0.8, 1.6, t), outro = (1 - sstep(DURATION - 1.2, DURATION - 0.7, t)) * (DIVE_ON ? 1 - sstep(HOLD_T0 + 3.0, HOLD_T0 + 5.0, t) : 1);
  hud.scale.style.opacity = (sstep(0, 5, dmin) * intro * outro).toFixed(4);
  hud.note.style.opacity = (intro * outro * (1 - diveK)).toFixed(4);
  hud.ruler.style.opacity = (intro * outro).toFixed(4);
  updateRuler(t, cam);
  updateFollows(t);
  if (DIVE_ON) updateDiveHud(t, cam, diveK, outro);
  const fo = DIVE_ON ? [DURATION - DIVE.fadeOut - 0.3, DURATION - 0.1] : [DURATION - 0.8, DURATION - 0.05];
  hud.fade.style.opacity = (1 - sstep(0.0, 1.1, t) * (1 - sstep(fo[0], fo[1], t))).toFixed(4);
}

// ---- quadro -----------------------------------------------------------------------------
// Prepara a cena para o instante t (geometria de todos os corpos, fundo e câmera das malhas).
function setupAt(t) {
  const cam = cameraAt(t);
  BODIES.forEach(b => bodyGeometry(b, cam, t));
  if (DIVE_ON) diveSetup(cam, t);
  skyRotation(t, cam.prog);
  // o fundo perde brilho quando há estrelas grandes no quadro (exposição da câmera) e, além da
  // escala da galáxia, quase some: fora da Via Láctea não se veriam as estrelas dela ao redor
  const lh = Math.log10(cam.Hkm);
  skyMat.uniforms.uGain.value = (0.72 - 0.22 * sstep(5.6, 6.4, lh)) * (1 - 0.74 * sstep(15.6, 17.2, lh));
  skyMat.uniforms.uGamma.value = 1.25 + 0.5 * sstep(15.6, 17.2, lh);
  // malhas 3D: a câmera em pixels acompanha a maior malha visível
  let rb = 0; BODIES.forEach(b => { if (b.kind === 'mesh' && b.visible3 && b.mesh3) rb = Math.max(rb, b.rb); });
  if (rb > 0) { pxCam.position.set(0, 0, rb * 2 + 10); pxCam.near = 1; pxCam.far = rb * 4 + 20; pxCam.updateProjectionMatrix(); pxCam.updateMatrixWorld(); }
  return cam;
}

// Maior deslocamento (px de saída) de um ponto do quadro entre dois instantes: zoom + deslocamento lateral.
function frameMotion(t0, t1) {
  const a = cameraAt(t0), b = cameraAt(t1);
  let m = 0;
  // posição do mundo relativa ao ponto sob a âncora (Fx) para não perder precisão no mergulho
  for (const X of [0, W]) m = Math.max(m, Math.abs(((X - a.ax * W) * a.kmpp + (a.Fx - b.Fx)) / b.kmpp + b.ax * W - X));
  for (const Y of [0, H]) m = Math.max(m, Math.abs((Y - a.ay * H) * a.kmpp / b.kmpp + b.ay * H - Y));
  return m / (SS / OUT);
}

async function renderFrame(f) {
  const t = f / FPS;
  let cam = setupAt(t);
  if (BODIES.concat(DIVE_BODIES).some(b => needsAssets(b) && b.wanted !== b.loaded)) {
    await ensureAssets(cam.seg.i);
    cam = setupAt(t);
  }
  // subquadros do desfoque de movimento
  const sh = SHUTTER / FPS;
  const K = sh > 0 ? Math.min(KMAX, Math.max(1, Math.ceil(frameMotion(t - sh / 2, t + sh / 2) / MB_STEP))) : 1;
  accumPass.times = K === 1 ? [t] : Array.from({ length: K }, (_, k) => t + sh * ((k + 0.5) / K - 0.5));
  accumPass.setup = setupAt;
  window.LAST_K = K;
  if (params.get('dbg')) console.log(`dbg f=${f} t=${t.toFixed(3)} lh=${cam.lh.toFixed(3)} seg=${cam.seg.type} K=${K}`);
  finalPass.uniforms.uSeed.value = (f * 0.61803) % 7.0;
  composer.render();
  setupAt(t);
  updateHud(f, t, cam);
  renderer.getContext().finish();
  return f;
}

build().then(async () => {
  window.TOTAL_FRAMES = TOTAL_FRAMES; window.FPS = FPS; window.DURATION = DURATION; window.OUT = OUT; window.SS = SS;
  window.renderFrame = renderFrame;
  // geometria esperada (a partir dos raios reais) no meio da parada de cada corpo, para tools/verificar_escala.py
  // (em pixels CSS; o quadro do meio da apresentação, quando a escala passa exatamente pela pose)
  window.GEOM = () => segs.filter(s => s.type === 'dwell').map(s => {
    const f = Math.round((s.t0 + s.t1) / 2 * FPS), cam = cameraAt(f / FPS);
    const g = b => ({ id: b.id, kind: b.kind, x: ((b.X - cam.cx) / cam.kmpp + W / 2) / SS, y: CSS_H * (1 - ANCHOR_Y), r: b.R / cam.kmpp / SS, rp: b.Rp / cam.kmpp / SS, roll: b.roll || 0, inc: b.inc || 0 });
    return { frame: f, focus: g(BODIES[s.i]), prev: s.i > 0 ? g(BODIES[s.i - 1]) : null };
  });
  window.MISSING = MISSING;
  window.TIMELINE = segs.map(s => ({ type: s.type, body: BODIES[s.i].nome, t0: +s.t0.toFixed(2), t1: +s.t1.toFixed(2) }));
  window.CARDS = BODIES.map(b => ({ body: b.nome, in: +b.cardIn.toFixed(2), out: +b.cardOut.toFixed(2) }));
  await renderFrame(Number(params.get('f') || 0));
  window.READY = true;
}).catch(e => { window.ERROR = String(e && e.stack || e); console.error(e); });
