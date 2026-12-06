// Shaders GLSL. Cada corpo é desenhado num retângulo de tela; a esfera (ou elipsoide) é
// resolvida analiticamente por pixel em projeção ortográfica, com os coeficientes calculados
// em dupla precisão no JavaScript (ver bodyGeometry em main.js). Isso mantém a proporção exata
// na tela e a precisão numérica em qualquer razão de escala.

export const VERT = /* glsl */`
uniform vec4 uRect;
void main(){
  vec2 p = mix(uRect.xy, uRect.zw, position.xy*0.5+0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

// Ruído compartilhado (gradiente e celular)
export const NOISE = /* glsl */`
vec3 hash3(vec3 p){
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p)*43758.5453123);
}
float gnoise(vec3 p){
  vec3 i = floor(p), f = fract(p);
  vec3 u = f*f*f*(f*(f*6.0-15.0)+10.0);
  #define G(o) dot(hash3(i+o)*2.0-1.0, f-o)
  return mix(mix(mix(G(vec3(0,0,0)), G(vec3(1,0,0)), u.x), mix(G(vec3(0,1,0)), G(vec3(1,1,0)), u.x), u.y),
             mix(mix(G(vec3(0,0,1)), G(vec3(1,0,1)), u.x), mix(G(vec3(0,1,1)), G(vec3(1,1,1)), u.x), u.y), u.z);
  #undef G
}
float fbm(vec3 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a*gnoise(p); p = p*2.03 + vec3(17.1, 3.7, 9.2); a *= 0.5; }
  return s;
}
// ruído celular: retorna (F1, F2)
vec2 worley(vec3 p){
  vec3 i = floor(p), f = fract(p);
  float d1 = 9.0, d2 = 9.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 o = vec3(float(x), float(y), float(z));
    vec3 r = o + hash3(i+o) - f;
    float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
  }
  return sqrt(vec2(d1, d2));
}
`;

// ---------------------------------------------------------------------------------------
// Rocha sem atmosfera (malhas 3D reais: asteroides e cometa). Entra no MeshStandardMaterial
// do three.js por onBeforeCompile (ver rockMaterial em main.js):
//  - luz lunar-Lambert (McEwen 1991): mistura Lommel-Seeliger e Lambert. É o que dá aos corpos
//    sem atmosfera o disco "achatado", sem escurecer na borda iluminada.
//  - relevo fino (blocos e grãos) e variação de albedo, presos ao corpo (coordenadas do modelo, km),
//    com as oitavas abaixo do pixel apagadas para não cintilar.
export const ROCK_PARS = /* glsl */`
uniform float uLS, uDetF, uBump, uAlbA, uPxPerKm;
varying vec3 vObj;
${NOISE}
// blocos esparsos de tamanhos variados numa grade (unidade = célula): altura do bloco mais alto
// no ponto e o desvio de albedo dele
float blocos(vec3 q, float dens, out float ab){
  vec3 i = floor(q), f = fract(q);
  float h = 0.0; ab = 0.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 o = vec3(float(x), float(y), float(z));
    vec3 a = hash3(i + o);
    if (a.x > dens) continue;
    vec3 c = o + 0.15 + 0.7*hash3(i + o + 17.0) - f;
    float r = 0.14 + 0.40*a.y*a.y;
    vec3 e = 0.6 + 0.8*hash3(i + o + 31.0);                    // blocos alongados, cada um de um jeito
    c = c*e + 0.22*r*vec3(gnoise(q*3.1 + a*9.0), gnoise(q*3.1 + a*9.0 + 5.0), gnoise(q*3.1 + a*9.0 + 9.0));
    float t = 1.0 - dot(c, c)/(r*r);
    if (t > 0.0) { float hb = r*sqrt(t)*(0.45 + 0.6*a.z); if (hb > h) { h = hb; ab = a.z - 0.5; } }
  }
  return h;
}
// altura (km) e albedo relativos do relevo fino; fp = km por pixel
float rockDetail(vec3 p, float fp, out float alb){
  float h = 0.0, a = 1.0, f = uDetF; alb = 0.0;
  for (int i = 0; i < 4; i++) {
    float k = 1.0 - smoothstep(0.15, 0.40, f*fp);
    if (k <= 0.0) break;
    vec3 q = p*f + float(i)*vec3(7.31, 3.17, 5.53);
    float ab;
    float b = blocos(q, 0.22 + 0.10*float(i), ab);
    float g = gnoise(q*1.9) + 0.5*gnoise(q*4.1);
    h += a*k*(b + 0.10*g)/f;
    alb += a*k*(0.55*ab + 0.35*gnoise(q*0.31 + 11.0));
    f *= 2.6; a *= 0.55;
  }
  return h*uBump;
}
vec3 perturbRock(vec3 surf_pos, vec3 surf_norm, vec2 dH, float faceDir){
  vec3 sx = dFdx(surf_pos), sy = dFdy(surf_pos);
  vec3 R1 = cross(sy, surf_norm), R2 = cross(surf_norm, sx);
  float det = dot(sx, R1)*faceDir;
  vec3 grad = sign(det)*(dH.x*R1 + dH.y*R2);
  return normalize(abs(det)*surf_norm - grad);
}
`;
export const ROCK_NORMAL = /* glsl */`
#include <normal_fragment_maps>
{
  float alb_;
  float fp_ = max(length(fwidth(vObj)), 1e-9);
  float H_ = rockDetail(vObj, fp_, alb_)*uPxPerKm;              // altura em pixels (unidade da cena)
  normal = perturbRock(-vViewPosition, normal, vec2(dFdx(H_), dFdy(H_)), faceDirection);
  diffuseColor.rgb *= max(1.0 + uAlbA*alb_, 0.2);
}
`;
export const ROCK_LIGHT = 'float dotNV_ = saturate(dot(geometryNormal, geometryViewDir)); vec3 irradiance = (uLS*2.0*dotNL/(dotNL + dotNV_ + 1e-4) + (1.0 - uLS)*dotNL)*directLight.color;';

const COMMON = /* glsl */`
precision highp float;
#define PI 3.141592653589793
#define TAU 6.283185307179586
uniform vec2 uAnchor;
uniform vec3 uWq, uM0, uM1, uDhat;
uniform float uKA, uRpx, uObl, uSpin, uTime;
uniform mat3 uT;
uniform vec3 uLight;
uniform vec2 uCenter;

struct Hit { float sd; vec3 h; vec3 n; float mu; float g; };

// Interseção raio (ortográfico) x elipsoide, formulada em torno de um ponto-âncora na tela.
Hit bodyHit(){
  vec2 d = gl_FragCoord.xy - uAnchor;
  vec3 md = uM0*d.x + uM1*d.y;
  vec3 w = uWq + md;
  float g = uKA + 2.0*dot(uWq, md) + dot(md, md);   // (distância ao eixo do raio)^2 - 1
  Hit H;
  H.g = g;
  H.sd = g/(1.0 + sqrt(max(1.0+g, 0.0)))*uRpx;      // distância (px) ao limbo; <0 dentro
  float zc = sqrt(max(-g, 0.0));
  H.h = normalize(w - zc*uDhat);                    // ponto na esfera unitária (referencial do eixo)
  vec3 nb = normalize(H.h*vec3(1.0, 1.0/uObl, 1.0));
  H.n = uT*nb;
  H.mu = clamp(H.n.z, 0.0, 1.0);
  return H;
}

// Coordenadas equirretangulares com derivadas contínuas na costura do atan.
void bodyUV(vec3 h, out vec2 uv, out vec2 dx, out vec2 dy){
  float lat = asin(clamp(h.y, -1.0, 1.0));
  vec2 uvA = vec2((atan(h.x, h.z) - uSpin)/TAU + 0.5, lat/PI + 0.5);
  vec2 uvB = vec2((atan(-h.x, -h.z) - uSpin)/TAU + 1.0, lat/PI + 0.5);
  vec2 dxA = dFdx(uvA), dyA = dFdy(uvA), dxB = dFdx(uvB), dyB = dFdy(uvB);
  if (h.z >= 0.0) { uv = uvA; dx = dxA; dy = dyA; } else { uv = uvB; dx = dxB; dy = dyB; }
  // perto do limbo as derivadas explodem; limita para não cair no mip de 1 pixel
  float m = max(max(length(dx), length(dy)), 1e-8);
  float k = min(1.0, 0.03/m);
  dx *= k; dy *= k;
}

// posição fixa no corpo (desfaz a rotação)
vec3 bodyFixed(vec3 h){
  float cs = cos(uSpin), sn = sin(uSpin);
  return vec3(cs*h.x - sn*h.z, h.y, sn*h.x + cs*h.z);
}

${NOISE}
`;

// ---------------------------------------------------------------------------------------
// Corpos rochosos e gasosos com textura real (Lua, Júpiter)
export const FRAG_PLANET = COMMON + /* glsl */`
uniform sampler2D tColor;
uniform sampler2D tSlopes;
uniform float uHasSlopes, uRelief, uGain, uGas, uGamma;
uniform vec3 uTint;      // cor da luz
uniform vec4 uHaze;      // véu de atmosfera no limbo (rgb, força)
uniform float uHalo;     // espessura do halo além do limbo (fração do raio)

void main(){
  Hit H = bodyHit();
  float alpha = clamp(0.5 - H.sd, 0.0, 1.0);
  float halo = uHaze.a*exp(-max(H.sd, 0.0)/max(uHalo*uRpx, 0.6));
  if (alpha <= 0.0 && halo < 0.003) discard;
  vec2 uv, dx, dy; bodyUV(H.h, uv, dx, dy);
  vec3 alb = textureGrad(tColor, uv, dx, dy).rgb;
  alb = pow(alb, vec3(uGamma));
  vec3 n = H.n;
  if (uHasSlopes > 0.5) {
    vec2 s = (textureGrad(tSlopes, uv, dx, dy).rg*255.0 - 127.5)/127.5;
    vec3 east = normalize(vec3(H.h.z, 0.0, -H.h.x));
    vec3 north = cross(H.h, east);
    n = normalize(uT*(H.h - uRelief*(s.x*east + s.y*north)));
  }
  float mu0 = dot(n, uLight);
  float mu0s = dot(H.n, uLight);
  float mu = max(H.mu, 0.0);
  vec3 col;
  if (uGas > 0.5) {
    // atmosfera espessa: Lambert com terminador suave e leve escurecimento de limbo
    float l = smoothstep(-0.06, 0.10, mu0s)*max(mu0s, 0.0);
    l = pow(l, 0.85)*mix(0.72, 1.0, pow(mu, 0.35));
    col = alb*l*uGain;
    col += uHaze.rgb*uHaze.a*pow(1.0 - mu, 2.5)*smoothstep(-0.1, 0.35, mu0s);
  } else {
    // regolito: Lommel-Seeliger + Lambert (disco quase sem escurecimento de limbo)
    float m0 = max(mu0, 0.0);
    float ls = 2.0*m0/(m0 + mu + 1e-3);
    float l = min(mix(ls, m0, 0.35), 1.15)*smoothstep(-0.02, 0.04, mu0s);
    col = min(alb*l*uGain, vec3(0.98));
    col += uHaze.rgb*uHaze.a*pow(1.0 - mu, 3.0)*smoothstep(-0.1, 0.35, mu0s)*0.6;   // atmosfera fina (Marte)
  }
  col = col*uTint + alb*0.0025;
  float dayAtm = smoothstep(-0.20, 0.30, mu0s);
  gl_FragColor = vec4(col*alpha + uHaze.rgb*uTint*halo*0.5*dayAtm*(1.0 - alpha), alpha);
}`;

// ---------------------------------------------------------------------------------------
// Terra: dia, noite, nuvens, reflexo no oceano e atmosfera
export const FRAG_EARTH = COMMON + /* glsl */`
uniform sampler2D tDay, tNight, tClouds, tAux;
uniform float uCloudSpin, uRelief, uAtm, uHaloK, uSun, uGlint;

// Atmosfera: espalhamento simples Rayleigh + Mie, integrado ao longo do raio de cada pixel.
// Unidades: raio da Terra = 1. Coeficientes ao nível do mar (Bruneton e Neyret 2008), escalas de altura 8 e 1,2 km.
const float RA = 1.0 + 100.0/6371.0;
const float HR = 8.0/6371.0, HM = 1.2/6371.0;
const vec3 BR = vec3(5.802e-3, 13.558e-3, 33.1e-3)*6371.0;
const float BMS = 3.996e-3*6371.0, BME = 4.40e-3*6371.0;
const float XR = 6371.0/8.0, XM = 6371.0/1.2;
const float HCLOUD = 7.0/6371.0;          // topo típico das nuvens
// ozônio: absorção (Chappuis) numa camada de 10 a 40 km, máxima a 25 km; é o que deixa o céu do crepúsculo azul
const vec3 BO = vec3(0.650e-3, 1.881e-3, 0.085e-3)*6371.0;
const vec3 TAUO = vec3(0.650e-3, 1.881e-3, 0.085e-3)*15.0;   // coluna vertical (km de camada equivalente = 15)
float ozone(float r){ return max(0.0, 1.0 - abs((r - 1.0)*6371.0 - 25.0)/15.0); }

// função de Chapman (Schüler 2012): coluna de ar na direção de zênite cos c, a partir da altitude h (em escalas de altura)
float chapman(float X, float h, float c){
  float s = sqrt(X + h);
  if (c >= 0.0) return s/(s*c + 1.0)*exp(-h);
  float x0 = sqrt(max(1.0 - c*c, 0.0))*(X + h);
  return 2.0*sqrt(x0)*exp(X - x0) - s/(1.0 - s*c)*exp(-h);
}
// transmitância até o Sol a partir de p (|p| > 1), com a sombra da Terra suavizada em ~1 km
vec3 sunTrans(vec3 p, vec3 L){
  float r = length(p), c = dot(p, L)/r;
  float tang = r*sqrt(max(1.0 - c*c, 0.0));             // menor distância do raio do Sol ao centro
  float lit = c >= 0.0 ? 1.0 : smoothstep(1.0 - 0.00015, 1.0 + 0.00025, tang);
  if (lit <= 0.0) return vec3(0.0);
  float hr = min((r - 1.0)/HR, 60.0), hm = min((r - 1.0)/HM, 80.0);
  c = c >= 0.0 ? c : -sqrt(max(1.0 - max(tang, 1.0)*max(tang, 1.0)/(r*r), 0.0));   // fora da sombra: não descer abaixo do horizonte
  float chR = chapman(XR, hr, c);
  vec3 tau = BR*HR*chR + BME*HM*chapman(XM, hm, c);
  float amO = min(chR*exp(hr), 15.0)*(1.0 - smoothstep(25.0, 40.0, (r - 1.0)*6371.0));   // massa de ar da camada de ozônio
  tau += TAUO*amO;
  return exp(-tau)*lit;
}
float phaseR(float c){ return 0.0596831*(1.0 + c*c); }
float phaseM(float c){ const float g = 0.72; float g2 = g*g;
  return 0.1193662*(1.0 - g2)*(1.0 + c*c)/((2.0 + g2)*pow(1.0 + g2 - 2.0*g*c, 1.5)); }

// integra de zA a zB (ao longo do raio de visão, z decrescente), amostras concentradas na ponta mais densa
void march(vec2 q, float zA, float zB, bool denseAtB, vec3 L, float pr, float pm, inout vec3 T, inout vec3 S){
  const int N = 12;
  float zp = zA;
  for (int i = 1; i <= N; i++){
    float t = float(i)/float(N);
    float f = denseAtB ? 1.0 - (1.0 - t)*(1.0 - t) : t*t;
    float z = zA + (zB - zA)*f;
    float ds = abs(z - zp); float zm = 0.5*(z + zp); zp = z;
    vec3 p = vec3(q, zm);
    float r = length(p);
    float nr = exp(-min((r - 1.0)/HR, 60.0)), nm = exp(-min((r - 1.0)/HM, 80.0));
    vec3 ext = BR*nr + BME*nm + BO*ozone(r);
    vec3 Ts = sunTrans(p, L);
    vec3 dT = exp(-ext*ds);
    // espalhamento no trecho, já atenuado até a câmera (forma exata para coeficientes constantes no trecho)
    vec3 sc = (BR*nr*pr + BMS*nm*pm)*Ts;
    S += T*sc*(1.0 - dT)/max(ext, vec3(1e-6));
    T *= dT;
  }
}

void main(){
  Hit H = bodyHit();
  float alpha = clamp(0.5 - H.sd, 0.0, 1.0);
  vec2 dpx = gl_FragCoord.xy - uCenter;
  float b2 = 1.0 + H.g;                                   // distância ao centro (raios), já com o achatamento
  if (alpha <= 0.0 && b2 >= RA*RA) discard;
  vec2 q = length(dpx) > 0.0 ? normalize(dpx)*sqrt(max(b2, 0.0)) : vec2(0.0);
  vec3 L = uLight;
  float cosTh = -L.z;                                     // raio de visão = (0,0,-1)
  float pr = phaseR(cosTh), pm = phaseM(cosTh);

  vec3 surfCol = vec3(0.0);
  float hitR = 1.0;
  if (alpha > 0.0){
    vec3 n = H.n;
    vec2 uv, dx, dy; bodyUV(H.h, uv, dx, dy);
    vec3 day = textureGrad(tDay, uv, dx, dy).rgb;
    vec3 aux = textureGrad(tAux, uv, dx, dy).rgb;
    vec3 night = textureGrad(tNight, uv, dx, dy).rgb;
    float water = smoothstep(0.35, 0.75, aux.b);
    vec3 east = normalize(vec3(H.h.z, 0.0, -H.h.x));
    vec3 north = cross(H.h, east);
    // relevo (inclinações do GEBCO); o mar é plano
    vec2 sl = (aux.rg*255.0 - 127.5)/(127.5*6.0);
    vec3 nl = normalize(uT*(H.h - uRelief*(1.0 - water)*(sl.x*east + sl.y*north)));
    // nuvens: densidade, volume (gradiente da própria densidade) e sombra no chão, deslocada na direção do Sol
    vec2 cuv = uv + vec2(uCloudSpin, 0.0);
    float cRaw = textureGrad(tClouds, cuv, dx, dy).r;
    float cloud = smoothstep(0.03, 0.92, cRaw);
    vec2 e = vec2(1.6/8192.0, 1.6/4096.0);
    float ce = textureGrad(tClouds, cuv + vec2(e.x, 0.0), dx, dy).r - textureGrad(tClouds, cuv - vec2(e.x, 0.0), dx, dy).r;
    float cn = textureGrad(tClouds, cuv + vec2(0.0, e.y), dx, dy).r - textureGrad(tClouds, cuv - vec2(0.0, e.y), dx, dy).r;
    vec3 Lb = transpose(uT)*L;
    float Lu = dot(Lb, H.h), Le = dot(Lb, east), Ln = dot(Lb, north);
    float coslat = max(sqrt(1.0 - H.h.y*H.h.y), 0.05);
    vec2 so = HCLOUD/max(Lu, 0.06)*vec2(Le/(TAU*coslat), Ln/PI);
    float cshadow = smoothstep(0.03, 0.92, textureGrad(tClouds, cuv + so, dx, dy).r);
    // a luz do Sol que chega ao chão (fica alaranjada perto do terminador) e o céu como luz ambiente
    vec3 Tsun0 = sunTrans(H.h*1.00002, Lb);
    vec3 Tsunc = sunTrans(H.h*(1.0 + HCLOUD), Lb);
    float mu0 = max(dot(nl, L), 0.0);
    vec3 sky = vec3(0.020, 0.040, 0.085)*smoothstep(-0.12, 0.25, Lu);
    vec3 ground = day*(Tsun0*mu0*(1.0 - 0.72*cshadow) + sky);
    // reflexo do Sol no mar (microfacetas GGX, mar com vento moderado) com Fresnel
    vec3 V = vec3(0.0, 0.0, 1.0);
    vec3 hv = normalize(L + V);
    float nh = max(dot(n, hv), 0.0), nv = max(n.z, 1e-3), vh = max(dot(V, hv), 0.0), nlw = max(dot(n, L), 0.0);
    // rugosidade do mar varia com o vento: manchas mais lisas brilham mais (ruído fixo na superfície)
    float wind = fbm(bodyFixed(H.h)*38.0);
    float rough = mix(0.075, 0.15, smoothstep(-0.35, 0.45, wind));
    float a2 = rough*rough;
    float D = a2/(PI*pow(nh*nh*(a2 - 1.0) + 1.0, 2.0));
    float F = 0.02 + 0.98*pow(1.0 - vh, 5.0);
    float k = 0.08;
    float G = (nv/(nv*(1.0 - k) + k))*(nlw/(nlw*(1.0 - k) + k));
    vec3 glint = PI*D*F*G/(4.0*nv)*Tsun0*(nlw > 0.0 ? 1.0 : 0.0)*uGlint;
    ground += water*(1.0 - cshadow*0.8)*glint;
    // nuvens: brancas, com volume e com a luz que chega à altura delas
    vec3 nc = normalize(uT*(H.h - 1.4*(ce*east + cn*north)));
    float lc = max(dot(nc, L), 0.0)*0.75 + max(dot(n, L), 0.0)*0.25;
    vec3 cl = vec3(0.90, 0.91, 0.93)*(Tsunc*lc + sky*1.5);
    vec3 col = mix(ground, cl, cloud*0.96);
    // luzes das cidades onde já é noite
    float nightK = smoothstep(0.05, -0.12, Lu);
    col += pow(night, vec3(1.2))*vec3(1.0, 0.80, 0.52)*0.9*nightK*(1.0 - 0.8*cloud);
    surfCol = col*uSun;
    hitR = 1.0 + HCLOUD*cloud;
  }

  // atmosfera ao longo do raio do pixel
  vec3 T = vec3(1.0), S = vec3(0.0);
  float zTop = sqrt(max(RA*RA - b2, 0.0));
  if (b2 < RA*RA && uAtm > 0.0){
    if (alpha > 0.0){
      float zEnd = sqrt(max(hitR*hitR - b2, 0.0));
      march(q, zTop, zEnd, true, L, pr, pm, T, S);
    } else {
      march(q, zTop, 0.0, true, L, pr, pm, T, S);
      march(q, 0.0, -zTop, false, L, pr, pm, T, S);
    }
  }
  // no disco, o véu de ar é reduzido (uAtm, como nas fotos processadas da Terra vista do espaço); fora dele, o halo inteiro
  float kA = mix(uHaloK, uAtm, alpha);
  vec3 Sv = S*PI*uSun*kA;
  vec3 Tv = mix(vec3(1.0), T, kA);
  // pré-multiplicado: no disco, a superfície vista através do ar; fora dele, só o ar (que apaga um pouco as estrelas atrás)
  vec3 outC = (surfCol*Tv + Sv)*alpha + Sv*(1.0 - alpha);
  float aOut = alpha + (1.0 - alpha)*clamp(1.0 - dot(Tv, vec3(0.3333)), 0.0, 1.0);
  gl_FragColor = vec4(outC, aOut);
}`;

// ---------------------------------------------------------------------------------------
// Estrelas: cor de corpo negro, escurecimento de limbo, granulação/células e brilho
export const FRAG_STAR = COMMON + /* glsl */`
uniform vec3 uColor, uLimbU;
uniform float uInt, uGran, uGranFreq, uMottle, uSpots, uCell, uCellFreq, uSoft, uGlow, uGlowR, uPoint, uPointSigma, uGlowMax;
uniform float uBeam, uBeamW, uBeamMax;   // feixes de pulsar (concepção artística): força, abertura, alcance (em raios)
uniform float uProm;           // proeminências e cromosfera na borda (Sol, ilustrativas): força
uniform vec3 uBeamAx;          // eixo magnético na tela (unitário), gira com a estrela
uniform float uVis, uVisPx, uVisMax, uFac;
uniform vec4 uSpotList[10];
uniform vec3 uSeed;
uniform float uFade;

// curva de tons do passo final (FINAL_SHADER.shoulder) e sua inversa: a textura da estrela é aplicada
// depois da compressão de brilho, para continuar visível mesmo no disco muito claro
vec3 shoulderF(vec3 x){ const float t = 0.62; vec3 y = t + (1.0-t)*(1.0 - exp(-(x-t)/(1.0-t))); return mix(x, y, step(t, x)); }
vec3 shoulderInv(vec3 y){ const float t = 0.62; y = min(y, vec3(0.985)); vec3 x = t - (1.0-t)*log(1.0 - (y-t)/(1.0-t)); return mix(y, x, step(t, y)); }

// células de convecção na frequência f (em unidades do raio); a deformação lenta faz as células ferverem
float granCells(vec3 p, float f){
  vec3 q = p*f;
  float t = uTime*0.30;
  q += 0.55*vec3(gnoise(q*0.45 + vec3(0.0, 0.0, t)), gnoise(q*0.45 + vec3(4.1, 1.7, t)), gnoise(q*0.45 + vec3(2.3, 6.2, t)));
  vec2 c = worley(q);
  float lane = smoothstep(0.0, 0.22, c.y - c.x);           // corredores escuros de borda suave
  float dome = 1.0 - smoothstep(0.05, 0.95, c.x);          // grânulo arredondado, mais claro no centro
  float var = gnoise(q*0.9 + vec3(13.0, 0.0, t*0.5));      // grânulos com brilhos diferentes
  return (0.35 + 0.65*lane)*dome*(1.0 + 0.45*var) - 0.40;
}

void main(){
  Hit H = bodyHit();
  float x = max(H.sd, 0.0)/uGlowR;
  float dc = length(gl_FragCoord.xy - uCenter);
  float pg = uPoint*exp(-dc*dc/(2.0*uPointSigma*uPointSigma));
  // feixes do pulsar: dois cones opostos ao longo do eixo magnético, vistos de lado como leques de luz;
  // quando um cone aponta para a câmera, o brilho todo pulsa
  float bm = 0.0, flash = 0.0;
  if (uBeam > 0.0) {
    vec2 d = (gl_FragCoord.xy - uCenter)/uRpx;
    float rd = length(d);
    for (int j = 0; j < 2; j++) {
      vec3 a = (j == 0 ? 1.0 : -1.0)*uBeamAx;
      float la = length(a.xy);
      vec2 ad = a.xy/max(la, 1e-4);
      float al = dot(d, ad), pe = abs(dot(d, vec2(-ad.y, ad.x)));
      float wid = 0.10 + max(al, 0.0)*uBeamW/max(la, 0.15);
      float k = smoothstep(0.0, 0.4, al)*exp(-pe*pe/(wid*wid))*exp(-max(al - 1.0, 0.0)/(1.3*max(la, 0.2)));
      k *= mix(1.0, step(1.0, rd), step(a.z, 0.0));                 // o cone de trás fica atrás do disco
      k *= 1.0 - smoothstep(0.35*uBeamMax, 0.92*uBeamMax, rd);      // some antes da borda do retângulo (sem linha reta)
      bm += k*(0.25 + 0.75*la);
      flash += pow(max(a.z, 0.0), 10.0);
    }
  }
  if (x > uGlowMax && pg < 0.002 && bm < 0.002) discard;
  vec3 p = bodyFixed(H.h) + uSeed;
  float mu = H.mu;
  vec3 ld = 1.0 - uLimbU*(1.0 - mu);
  float I = 1.0;
  vec3 tint = vec3(1.0);

  if (uGran > 0.0) {
    // granulação em escala real (~1.300 km): só aparece quando o zoom a resolve
    float cellPx = uRpx/uGranFreq;
    float wg = smoothstep(1.6, 4.5, cellPx);
    if (wg > 0.0) {
      vec2 f = worley(p*uGranFreq + vec3(0.0, uTime*0.25, 0.0));
      float lanes = smoothstep(0.02, 0.22, f.y - f.x);
      I *= mix(1.0, mix(1.0 - uGran*1.5, 1.0 + uGran*0.4, lanes), wg);
    }
  }
  // manchas suaves em duas escalas (a maior dá volume ao disco visto inteiro)
  if (uMottle > 0.0) I *= 1.0 + uMottle*(fbm(p*38.0 + vec3(uTime*0.09)) + 0.8*fbm(p*7.0 + vec3(3.1, 7.7, uTime*0.03)));

  if (uVis > 0.0) {
    // granulação ampliada: células na escala que a tela resolve (os grânulos reais do Sol têm ~1.000 km,
    // menos de 1 pixel no vídeo). Oitavas presas à superfície, misturadas conforme o zoom (como mipmaps),
    // para o padrão não deslizar quando a câmera se aproxima; nunca menores que uVisMax permite.
    float l = log2(clamp(uRpx/uVisPx, 2.0, uVisMax));
    float k = floor(l), w = smoothstep(0.0, 1.0, fract(l));
    float g = mix(granCells(p, exp2(k)), granCells(p, exp2(k + 1.0)), w);
    I *= 1.0 + uVis*mix(0.30, 1.0, sqrt(max(mu, 0.0)))*g;     // contraste cai perto do limbo
  }
  if (uFac > 0.0) {
    // rede de fáculas (bordas das supergrânulas): mais clara perto do limbo, como nas fotos em luz branca
    vec2 sg = worley(p*13.0 + vec3(0.0, 0.0, uTime*0.012));
    float net = 1.0 - smoothstep(0.0, 0.30, sg.y - sg.x);
    float ativa = smoothstep(-0.05, 0.35, fbm(p*5.0 + 2.0));             // só em algumas regiões (áreas ativas)
    I *= 1.0 + uFac*net*ativa*pow(1.0 - max(mu, 0.0), 1.3)*(0.6 + 0.4*gnoise(p*60.0));
  }

  if (uSpots > 0.5) {
    for (int i = 0; i < 10; i++) {
      vec4 s = uSpotList[i];
      if (s.w <= 0.0) continue;
      float ang = acos(clamp(dot(p - uSeed, s.xyz), -1.0, 1.0));
      float rr = s.w*(1.0 + 0.22*gnoise(p*90.0 + float(i)*7.0));
      float pen = 1.0 - smoothstep(rr*0.86, rr*1.04, ang);
      float umb = 1.0 - smoothstep(rr*0.34, rr*0.50, ang);
      float fil = 0.5 + 0.5*gnoise(p*420.0);
      I *= mix(1.0, mix(0.70, 0.82, fil), pen);
      I *= mix(1.0, 0.30, umb);
      tint = mix(tint, vec3(1.0, 0.86, 0.72), max(umb, pen*0.3));
      // fáculas: regiões um pouco mais brilhantes em volta, visíveis perto do limbo
      float fac = (1.0 - smoothstep(rr*1.3, rr*3.2, ang))*(1.0 - pen)*(1.0 - mu);
      I *= 1.0 + 0.10*fac*(0.5 + 0.5*gnoise(p*160.0));
    }
  }
  float Ic = 1.0; vec3 tc = vec3(1.0);
  if (uCell > 0.0) {
    // células gigantes de convecção (supergigantes vermelhas): antes da compressão de brilho
    vec3 q = p*uCellFreq + vec3(0.0, 0.0, uTime*0.07);
    float c = fbm(q + 0.6*vec3(fbm(q*1.7 + 4.0), fbm(q*1.7 + 9.0), fbm(q*1.7 + 1.3)));
    float c2 = fbm(p*uCellFreq*4.3 + 20.0 + vec3(uTime*0.11));
    float t = c*1.9 + c2*0.55;
    Ic = exp(uCell*2.4*t);
    tc = mix(vec3(1.0), vec3(1.0, 1.16, 1.34), clamp(t*uCell*2.2, -1.0, 1.0)*0.5 + 0.0);
  }
  vec3 col = shoulderInv(shoulderF(uColor*ld*uInt*Ic*tc)*tint*I);
  float wEdge = max(uSoft*uRpx, 0.5);
  float alpha = smoothstep(wEdge, -wEdge, H.sd);
  // brilho ao redor (ofuscamento da câmera)
  vec3 gcol = uColor*(1.0 - uLimbU*0.55);
  float glow = uGlow*(0.20*exp(-x/0.018) + 0.065*exp(-x/0.10) + 0.012/(1.0 + (x/0.40)*(x/0.40)));
  glow *= 1.0 - smoothstep(uGlowMax*0.6, uGlowMax, x);
  glow *= 1.0 + 1.2*uBeam*flash;
  // proeminências: arcos e "cercas" de plasma presos à borda, com fios que sobem devagar, e a franja
  // irregular da cromosfera. Altura em fração do raio (as maiores chegam a ~0,12 R, como no Sol real)
  float prom = 0.0;
  if (uProm > 0.0 && H.sd > -2.0) {
    vec2 dd = gl_FragCoord.xy - uCenter;
    float ang = atan(dd.y, dd.x);
    float hgt = max(H.sd, 0.0)/uRpx;
    float fr = 0.0035 + 0.0025*(0.5 + 0.5*gnoise(vec3(ang*70.0, uTime*0.25, 1.0)));
    float chrom = exp(-hgt/fr)*(0.7 + 0.3*gnoise(vec3(ang*300.0, hgt*600.0 - uTime*0.6, 4.0)));
    for (int k = 0; k < 9; k++) {
      vec3 hs = hash3(vec3(float(k)*3.1, 1.7, 9.2));
      float a0 = hs.x*TAU, w = 0.035 + 0.07*hs.y, Hh = 0.035 + 0.085*hs.z*hs.z;
      float da = atan(sin(ang - a0), cos(ang - a0));
      float xa = da/w;
      if (abs(xa) > 2.0) continue;
      float yb = hgt/Hh;
      // fios de plasma: finos ao longo do campo magnético, que sobem e descem devagar
      float nuvem = 0.6 + 0.4*gnoise(vec3(da*25.0 + uTime*0.03, yb*2.2, float(k) + 20.0));
      // arco: faixa grossa e irregular sobre uma elipse, com o miolo levemente preenchido;
      // os fios correm ao longo do arco (seguem o campo magnético)
      vec2 pa = vec2(xa + 0.25*gnoise(vec3(yb*2.0, float(k), uTime*0.05)), yb);
      float rr = length(pa) + 0.18*gnoise(vec3(da*18.0, yb*3.0, float(k) + 40.0));
      float tt = atan(pa.y, pa.x);
      vec3 qa = vec3(rr*16.0, tt*1.5 - uTime*0.08, float(k));
      float fiosA = 0.30 + 0.70*smoothstep(-0.30, 0.50, gnoise(qa) + 0.45*gnoise(qa*vec3(2.1, 1.3, 1.0) + 7.0));
      float arco = (exp(-pow((rr - 0.78)/0.26, 2.0)) + 0.25*(1.0 - smoothstep(0.3, 0.8, rr)))*step(0.0, hgt)*fiosA;
      // na cerca os fios são quase verticais
      vec3 qf = vec3(da*90.0, yb*2.5 - uTime*0.10, float(k));
      float fios = 0.30 + 0.70*smoothstep(-0.30, 0.50, gnoise(qf) + 0.45*gnoise(qf*vec3(2.3, 1.5, 1.0) + 7.0));
      // cerca: cortina de fios que sai da borda e se desfaz para cima
      float cerca = (1.0 - smoothstep(0.3, 1.4, abs(xa)))*exp(-yb/0.55)*(0.4 + 0.6*smoothstep(0.0, 0.04, yb))*fios;
      prom += mix(cerca, arco, step(0.45, fract(hs.x*7.3)))*nuvem*(0.55 + 0.45*hs.y)*(0.8 + 0.2*sin(uTime*0.3 + float(k)));
    }
    prom = uProm*(prom + 0.9*chrom);
  }
  vec3 outC = col*alpha + gcol*uInt*glow*(1.0 - alpha) + uColor*pg + vec3(0.62, 0.78, 1.0)*uBeam*bm*(1.0 - alpha)
             + vec3(1.0, 0.42, 0.20)*1.35*prom*uInt*(1.0 - alpha);
  gl_FragColor = vec4(outC, alpha)*uFade;
}`;

// ---------------------------------------------------------------------------------------
// Fundo: mapa estelar real (NASA SVS Deep Star Maps 2020) visto por uma câmera virtual
export const FRAG_SKY = /* glsl */`
precision highp float;
#define PI 3.141592653589793
#define TAU 6.283185307179586
uniform sampler2D tSky;
uniform mat3 uRot;
uniform vec2 uRes;
uniform float uTanHalf, uGain, uGamma;
uniform vec3 uTint;          // no mergulho final, o tom azulado de fundo que antes vinha do brilho da esfera do universo

void main(){
  vec2 q = (gl_FragCoord.xy/uRes - 0.5)*2.0;
  vec3 d = uRot*normalize(vec3(q.x*uTanHalf*uRes.x/uRes.y, q.y*uTanHalf, -1.0));
  float lat = asin(clamp(d.y, -1.0, 1.0));
  vec2 uvA = vec2(atan(d.x, -d.z)/TAU + 0.5, lat/PI + 0.5);
  vec2 uvB = vec2(atan(-d.x, d.z)/TAU + 1.0, lat/PI + 0.5);
  vec2 dxA = dFdx(uvA), dyA = dFdy(uvA), dxB = dFdx(uvB), dyB = dFdy(uvB);
  vec3 c = (-d.z >= 0.0) ? textureGrad(tSky, uvA, dxA, dyA).rgb : textureGrad(tSky, uvB, dxB, dyB).rgb;
  c = pow(c, vec3(uGamma))*uGain;
  gl_FragColor = vec4(c + uTint, 1.0);
}`;

// ---------------------------------------------------------------------------------------
// Passo final: curva de tons, sRGB, vinheta e dither
export const FINAL_SHADER = {
  uniforms: { tDiffuse: { value: null }, uSeed: { value: 0 }, uRes: { value: null } },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */`
    precision highp float;
    uniform sampler2D tDiffuse; uniform float uSeed; uniform vec2 uRes;
    varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed)*43758.5453); }
    vec3 shoulder(vec3 x){ const float t = 0.62; vec3 y = t + (1.0-t)*(1.0 - exp(-(x-t)/(1.0-t))); return mix(x, y, step(t, x)); }
    void main(){
      vec3 c = max(texture2D(tDiffuse, vUv).rgb, 0.0);
      vec2 q = vUv - 0.5; q.x *= uRes.x/uRes.y;
      c *= 1.0 - 0.20*smoothstep(0.45, 1.05, length(q));
      c = shoulder(c);
      c = mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c));
      float n = h(gl_FragCoord.xy) + h(gl_FragCoord.xy + 17.3) - 1.0;
      c += n/255.0;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

// ---------------------------------------------------------------------------------------
// Saturno: planeta gasoso com textura real + anéis (perfil radial real), com as sombras
// do planeta nos anéis e dos anéis no planeta.
export const FRAG_RINGED = COMMON + /* glsl */`
uniform sampler2D tColor, tRing;
uniform float uGain, uGamma, uRingIn, uRingOut, uRingGain;

vec4 ringAt(float r){
  float u = (r - uRingIn)/(uRingOut - uRingIn);
  if (u <= 0.0 || u >= 1.0) return vec4(0.0);
  vec4 c = texture2D(tRing, vec2(u, 0.5));
  c.a *= smoothstep(0.0, 0.01, u)*smoothstep(1.0, 0.995, u);
  return c;
}

void main(){
  Hit H = bodyHit();
  vec2 d = gl_FragCoord.xy - uCenter;
  vec3 nA = uT*vec3(0.0, 1.0, 0.0);                 // normal do plano dos anéis (tela)
  vec3 lb = transpose(uT)*uLight;                   // luz no referencial do corpo
  float aP = clamp(0.5 - H.sd, 0.0, 1.0);

  // ---- planeta
  vec3 colP = vec3(0.0);
  float zs = -1e9;
  if (aP > 0.0) {
    vec2 uv, dx, dy; bodyUV(H.h, uv, dx, dy);
    vec3 alb = pow(textureGrad(tColor, uv, dx, dy).rgb, vec3(uGamma));
    float mu0s = dot(H.n, uLight), mu = max(H.mu, 0.0);
    float l = smoothstep(-0.06, 0.10, mu0s)*max(mu0s, 0.0);
    l = pow(l, 0.85)*mix(0.72, 1.0, pow(mu, 0.35));
    vec3 sb = H.h*vec3(1.0, uObl, 1.0);             // ponto na superfície (unidades de R)
    float tl = -sb.y/lb.y;
    if (tl > 0.0) { vec3 q = sb + tl*lb; l *= 1.0 - 0.88*ringAt(length(q.xz)).a; }   // sombra dos anéis
    colP = alb*l*uGain + alb*0.0025;
    zs = (uT*sb).z*uRpx;
  }

  // ---- anéis
  float zr = -(nA.x*d.x + nA.y*d.y)/nA.z;
  vec3 pr = vec3(d, zr)/uRpx;
  float r = length(pr);
  vec4 rc = ringAt(r);
  float aR = rc.a;
  vec3 colR = vec3(0.0);
  if (aR > 0.0) {
    vec3 pb = transpose(uT)*pr;
    vec3 q = pb*vec3(1.0, 1.0/uObl, 1.0);
    vec3 lq = normalize(lb*vec3(1.0, 1.0/uObl, 1.0));
    float bq = dot(q, lq);
    float perp = sqrt(max(dot(q, q) - bq*bq, 0.0));
    float sh = bq < 0.0 ? 1.0 - smoothstep(0.985, 1.015, perp) : 0.0;                // sombra do planeta
    float lit = sign(dot(nA, uLight)) == sign(nA.z) ? 1.0 : 0.22;                    // face iluminada ou não
    colR = pow(rc.rgb, vec3(uGamma))*uRingGain*lit*(0.55 + 0.45*abs(dot(nA, uLight)))*(1.0 - 0.96*sh);
  }
  bool ringFront = (aP <= 0.0) || (zr > zs);
  vec3 outC; float outA;
  if (ringFront) { outC = colR*aR + colP*aP*(1.0 - aR); outA = aR + aP*(1.0 - aR); }
  else { outC = colP*aP + colR*aR*(1.0 - aP); outA = aP + aR*(1.0 - aP); }
  if (outA <= 0.0) discard;
  gl_FragColor = vec4(outC, outA);
}`;

// ---------------------------------------------------------------------------------------
// Exoplanetas: concepção artística gerada por código (não existe imagem real)
export const FRAG_EXO = COMMON + /* glsl */`
uniform vec3 uC1, uC2, uC3, uTint, uSeed, uNight;
uniform vec4 uHaze;
uniform float uBand, uTurb, uRock, uCloud, uGain, uStorm;

void main(){
  Hit H = bodyHit();
  float alpha = clamp(0.5 - H.sd, 0.0, 1.0);
  float halo = uHaze.a*exp(-max(H.sd, 0.0)/max(0.012*uRpx, 0.6));
  if (alpha <= 0.0 && halo < 0.003) discard;
  vec3 p = bodyFixed(H.h);
  vec3 ps = p + uSeed;
  float mu = max(H.mu, 0.0);
  float mu0 = dot(H.n, uLight);
  vec3 alb;
  if (uRock > 0.5) {
    float c = fbm(ps*1.9) + 0.45*fbm(ps*6.0 + 3.0);
    float land = smoothstep(-0.10, 0.16, c);
    alb = mix(uC1, uC2, land);
    alb *= 0.82 + 0.36*fbm(ps*14.0);
    alb = mix(alb, uC3, smoothstep(0.80, 0.93, abs(p.y) + 0.10*fbm(ps*5.0)));       // calotas
  } else {
    float w = fbm(ps*vec3(2.2, 5.5, 2.2))*uTurb;
    float lat = asin(clamp(p.y, -1.0, 1.0));
    float b = sin((lat + w)*uBand)*0.5 + 0.5;
    float b2 = fbm(vec3(lat*uBand*0.9 + 5.0, 0.4, 0.2) + uSeed);
    alb = mix(uC1, uC2, smoothstep(0.15, 0.85, b));
    alb = mix(alb, uC3, smoothstep(0.0, 0.5, b2 + 0.5*w));
    alb *= 0.90 + 0.22*fbm(ps*vec3(7.0, 22.0, 7.0) + w*3.0);
    if (uStorm > 0.0) {
      vec3 sc = normalize(vec3(0.55, -0.32, 0.77));
      float sd = length((p - sc)*vec3(1.0, 1.9, 1.0));
      alb = mix(alb, uC3*1.15, uStorm*(1.0 - smoothstep(0.07, 0.14, sd)));
    }
  }
  float cl = 0.0;
  if (uCloud > 0.0) {
    vec3 q = ps*3.1 + vec3(uTime*0.004, 0.0, 0.0);
    float c = fbm(q + 0.9*vec3(fbm(q*2.1 + 7.0), fbm(q*2.1 + 2.0), 0.0));
    cl = smoothstep(0.08 - 0.3*uCloud, 0.42 - 0.3*uCloud, c)*min(uCloud*1.4, 1.0);
    alb = mix(alb, vec3(0.93), cl*0.92);
  }
  float l = smoothstep(-0.06, 0.10, mu0)*max(mu0, 0.0);
  l = pow(l, 0.88)*mix(0.74, 1.0, pow(mu, 0.35));
  vec3 col = alb*l*uGain*uTint;
  float dayAtm = smoothstep(-0.20, 0.30, mu0);
  col += uHaze.rgb*uHaze.a*uTint*pow(1.0 - mu, 2.2)*dayAtm*0.9;
  // brilho térmico do lado noturno (planetas muito quentes)
  col += uNight*(0.6 + 0.4*fbm(ps*6.0))*smoothstep(0.15, -0.25, mu0)*mix(0.55, 1.0, mu);
  col += alb*0.002;
  vec3 outC = col*alpha + uHaze.rgb*uTint*halo*0.5*dayAtm*(1.0 - alpha);
  gl_FragColor = vec4(outC, alpha);
}`;

// ---------------------------------------------------------------------------------------
// Esfera emissiva com textura (limite do universo observável: mapa real da radiação de fundo)
// Universo observável visto de fora: a teia cósmica dentro da esfera (espuma de Voronoi: as galáxias
// se juntam nas paredes entre os vazios e mais ainda nas arestas e nós, onde as paredes se cruzam)
// e, na borda, a casca da radiação cósmica de fundo (mapa real do WMAP, como brilho laranja de 3.000 K).
// uCell: tamanho de uma célula da teia em unidades do raio; abaixo de ~2 px a teia vira o brilho médio.
export const FRAG_UNIVERSE = COMMON + /* glsl */`
uniform sampler2D tColor;
uniform float uGain, uCell, uWeb, uShell, uDive;     // uDive: 0 → 1 no mergulho final (a teia dá lugar às galáxias reais)
uniform float uInside;                               // 0 → 1 no começo do mergulho: a casca da borda sai (estamos dentro)
float teia(vec3 p){
  vec2 w = worley(p);
  float parede = exp(-(w.y - w.x)/0.022);
  return parede*(0.10 + 3.2*smoothstep(0.66, 1.02, w.x));     // mais forte nas arestas e nós
}
void main(){
  Hit H = bodyHit();
  float x = max(H.sd, 0.0)/uRpx;
  float alpha = clamp(0.5 - H.sd, 0.0, 1.0);
  // brilho externo: perto da borda, quente (a casca); longe, o mesmo tom azulado de antes, que por ser a esfera
  // tão grande chega a todos os quadros do vídeo e é o fundo levemente azulado já aprovado
  float gq = 0.05*exp(-x/0.02), gf = 0.03*exp(-x/0.16);
  float glow = gq + gf;
  if (alpha <= 0.0 && glow < 0.002) discard;
  vec3 col = vec3(0.0);
  if (alpha > 0.0) {
    vec2 d = gl_FragCoord.xy - uAnchor;
    vec3 w = uWq + uM0*d.x + uM1*d.y;
    float zc = sqrt(max(-H.g, 0.0));
    float cellPx = uCell*uRpx;
    // teia resolvida na tela? No mergulho (uInside) ela só aparece com as células bem maiores que o pixel:
    // a meio caminho, num zoom rápido, a teia mal resolvida cintila como chuvisco
    float nit = smoothstep(mix(1.5, 3.5, uInside), mix(5.0, 10.0, uInside), cellPx);
    const int N = 20;
    float passo = 0.8*uCell, T = 1.0;
    vec3 acc = vec3(0.0);
    for (int i = 0; i < N; i++) {
      float s = -zc + (float(i) + 0.5)*passo;
      if (s > zc) break;
      vec3 p = bodyFixed(w + s*uDhat)/uCell;
      float v = mix(0.075, teia(p), nit);
      acc += T*v*mix(vec3(0.55, 0.68, 1.0), vec3(1.0, 0.84, 0.58), smoothstep(0.5, 1.6, v));
      T *= 0.80;
    }
    col = acc*uWeb;
    // casca da radiação de fundo: mais visível perto da borda (a casca é vista de lado), padrão do mapa real
    vec2 uv, dx, dy; bodyUV(H.h, uv, dx, dy);
    vec3 m = textureGrad(tColor, uv, dx, dy).rgb;
    float an = clamp(m.r - m.b, -1.0, 1.0);                   // falsa cor do WMAP: vermelho = mais quente, azul = mais frio
    float mu = max(H.mu, 0.0);
    float casca = uShell*(0.03 + pow(1.0 - mu, 7.0))*(0.7 + 0.5*an);     // anel fino na borda (a casca vista de lado)
    col += vec3(1.0, 0.62, 0.30)*casca*(1.0 - uInside);
    // você está aqui: a Via Láctea no centro, um ponto
    float dc = length(gl_FragCoord.xy - uCenter);
    col += vec3(1.0, 0.95, 0.85)*1.4*exp(-dc*dc/(2.0*1.2*1.2));
  }
  float keep = 1.0 - uDive;
  vec3 outC = col*uGain*alpha*keep + (vec3(1.0, 0.66, 0.38)*gq + vec3(0.45, 0.62, 1.0)*gf)*(1.0 - alpha);
  gl_FragColor = vec4(outC, alpha*0.96*keep);
}`;

export const FRAG_EMISSIVE = COMMON + /* glsl */`
uniform sampler2D tColor;
uniform float uGain, uGamma;
void main(){
  Hit H = bodyHit();
  float x = max(H.sd, 0.0)/uRpx;
  float alpha = clamp(0.5 - H.sd, 0.0, 1.0);
  float glow = 0.10*exp(-x/0.035) + 0.03*exp(-x/0.16);
  if (alpha <= 0.0 && glow < 0.002) discard;
  vec2 uv, dx, dy; bodyUV(H.h, uv, dx, dy);
  vec3 c = pow(textureGrad(tColor, uv, dx, dy).rgb, vec3(uGamma));
  float mu = max(H.mu, 0.0);
  vec3 col = c*uGain*(0.30 + 0.70*pow(mu, 0.6));
  col += vec3(0.55, 0.70, 1.0)*0.16*pow(1.0 - mu, 3.0);
  vec3 outC = col*alpha + vec3(0.45, 0.62, 1.0)*glow*(1.0 - alpha);
  gl_FragColor = vec4(outC, alpha*0.96);
}`;

// ---------------------------------------------------------------------------------------
// Imagem real (galáxias, aglomerados): fotografia plana, escalada pelo campo de visão real
export const FRAG_IMAGE = /* glsl */`
precision highp float;
uniform sampler2D tImg;
uniform vec2 uCenter, uHalf, uCS, uMask;
uniform float uGain, uBlack, uAlphaK, uOpacity, uFeather, uGamma, uUseAlpha;
uniform float uStretch;      // > 0: realce asinh da luminância (mostra o disco fraco sem estourar o núcleo), mantém a cor
// disco que gira (galáxias): (cos i da foto, cos i da vista, giro no centro em rad, raio do miolo em px)
// e a direção do eixo maior no quadro da foto. O giro é diferencial: miolo como corpo rígido, fora dele
// velocidade constante (curva de rotação plana), então o ângulo cai com 1/r.
uniform vec4 uDisk;
uniform vec2 uDiskCS;
void main(){
  vec2 d = gl_FragCoord.xy - uCenter;
  d = vec2(uCS.x*d.x + uCS.y*d.y, -uCS.y*d.x + uCS.x*d.y);
  if (uDisk.x > 0.0) {
    vec2 m = vec2(uDiskCS.x*d.x + uDiskCS.y*d.y, -uDiskCS.y*d.x + uDiskCS.x*d.y);   // eixo maior em x
    vec2 pd = vec2(m.x, m.y/uDisk.y);                                               // no plano do disco
    float th = uDisk.z*min(1.0, uDisk.w/max(length(pd), 1e-3));
    float c = cos(th), s = sin(th);
    pd = vec2(c*pd.x + s*pd.y, -s*pd.x + c*pd.y);        // busca na foto o ponto que girou até aqui
    m = vec2(pd.x, pd.y*uDisk.x);                         // projetado como a foto foi tirada
    d = vec2(uDiskCS.x*m.x - uDiskCS.y*m.y, uDiskCS.y*m.x + uDiskCS.x*m.y);
  }
  vec2 q = d/uHalf;
  if (abs(q.x) >= 1.0 || abs(q.y) >= 1.0) discard;
  vec4 t4 = texture2D(tImg, q*0.5 + 0.5);
  vec3 c = t4.rgb;
  c = max(c - uBlack, 0.0)/(1.0 - uBlack);
  if (uStretch > 0.0) {
    float L = max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 1e-5), x = L/uStretch, x1 = 1.0/uStretch;
    c *= (log(x + sqrt(x*x + 1.0))/log(x1 + sqrt(x1*x1 + 1.0)))/L;
  }
  c = pow(c, vec3(uGamma))*uGain;
  float m = 1.0 - smoothstep(uFeather, 1.0, length(q/uMask));
  m *= smoothstep(1.0, 0.94, abs(q.x))*smoothstep(1.0, 0.94, abs(q.y));
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  if (uUseAlpha > 0.5) { gl_FragColor = vec4(c*t4.a, t4.a)*uOpacity; return; }     // silhueta recortada: o corpo tapa o fundo
  float a = clamp(lum*uAlphaK, 0.0, 1.0)*m*uOpacity;
  gl_FragColor = vec4(c*m*uOpacity, a);
}`;

// ---------------------------------------------------------------------------------------
// Corpos procedurais (sem foto): 0 = galáxia elíptica (perfil de Sérsic), 1 = aglomerado globular
// (perfil de King, só a luz não resolvida; as estrelas vêm da nuvem de pontos), 2 = galáxia jovem
// compacta (disco exponencial e nós de formação de estrelas que giram). Coordenadas em unidades de R.
export const FRAG_PROC = /* glsl */`
precision highp float;
uniform vec2 uCenter, uCS;
uniform float uRpx, uOpacity, uGain, uTime, uMode, uGamma, uRt;
uniform vec4 uShape;     // (razão de eixos, raio efetivo ou de núcleo, índice de Sérsic, borda)
uniform vec3 uColC, uColO;
${NOISE}
float sersic(float r, float n, float re){ float bn = 2.0*n - 0.327; return exp(-bn*(pow(max(r, 1e-5)/re, 1.0/n) - 1.0)); }
void main(){
  vec2 d = gl_FragCoord.xy - uCenter;
  d = vec2(uCS.x*d.x + uCS.y*d.y, -uCS.y*d.x + uCS.x*d.y);
  vec2 p = d/uRpx;
  float q = uShape.x, re = uShape.y, n = uShape.z, edge = uShape.w;
  float r = length(vec2(p.x, p.y/q));
  if (r > edge) discard;
  float fim = 1.0 - smoothstep((uMode < 0.5 ? 0.30 : 0.55)*edge, edge, r);
  vec3 c;
  if (uMode < 0.5) {
    // realce asinh como numa foto processada: núcleo forte, halo que se apaga devagar (uGamma = β, em unidades de I(Re))
    float I0 = exp(2.0*n - 0.327);
    float L = asinh(sersic(r, n, re)/uGamma)/asinh(I0/uGamma);
    // grão fino (flutuação de brilho de superfície): estrelas demais para resolver, mas não é liso
    L *= 1.0 + 0.05*gnoise(vec3(p*90.0, 1.0));
    c = mix(uColC, uColO, smoothstep(0.0, 0.8, r))*L;
  } else if (uMode < 1.5) {
    float k0 = 1.0 - 1.0/sqrt(1.0 + uRt*uRt/(re*re));
    float x = max(1.0/sqrt(1.0 + r*r/(re*re)) - 1.0/sqrt(1.0 + uRt*uRt/(re*re)), 0.0);
    c = mix(uColC, uColO, smoothstep(0.0, 0.8, r))*pow(x*x/(k0*k0), uGamma);
  } else {
    // galáxia jovem: disco irregular e compacto; regiões de formação de estrelas como manchas orgânicas
    // (ruído fractal com limiar), granuladas, girando mais rápido no centro (rotação diferencial)
    float ang = -uTime*0.10/(0.25 + r);
    vec2 pr = vec2(cos(ang)*p.x - sin(ang)*p.y, sin(ang)*p.x + cos(ang)*p.y);
    float rw = r*(1.0 + 0.30*gnoise(vec3(p*1.8, 4.0)) + 0.12*gnoise(vec3(p*4.5, 9.0)));
    float disco = exp(-rw/re);
    float f = fbm(vec3(pr*5.5, 1.3));
    float nos = smoothstep(0.10, 0.50, f)*(0.6 + 0.4*smoothstep(0.0, 0.6, fbm(vec3(pr*13.0, 6.1))));
    float grao = smoothstep(0.30, 0.85, gnoise(vec3(pr*48.0, 7.0)));
    vec3 quente = vec3(1.0, 0.80, 0.66);
    vec3 acc = uColO*disco*0.16
             + mix(uColC, quente, smoothstep(0.35, 0.7, fbm(vec3(pr*3.0, 2.2))))*disco*(3.2*nos + 1.4*grao*nos + 0.12*grao)
             + vec3(1.0, 0.95, 0.9)*0.7*exp(-r/0.04);
    c = pow(max(acc, 0.0), vec3(uGamma));
  }
  c *= fim*uGain*uOpacity;
  if (max(c.r, max(c.g, c.b)) < 0.0008) discard;
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  gl_FragColor = vec4(c, clamp(lum*3.0, 0.0, 1.0));
}`;

// ---------------------------------------------------------------------------------------
// Órbitas em escala (círculos inclinados, traço de largura constante em pixels)
export const FRAG_ORBITS = /* glsl */`
precision highp float;
uniform vec2 uCenter, uCS;
uniform float uRpx, uCosI, uWidth, uOpacity;
uniform float uLineK, uSunK;   // peso das linhas e do Sol do desenho (no mergulho final: as linhas saem antes; o Sol é o corpo de verdade)
uniform vec4 uOrb[8];      // (raio/R, brilho, ângulo do planeta, raio do ponto em px)
uniform vec3 uColor;
void main(){
  vec2 d = gl_FragCoord.xy - uCenter;
  d = vec2(uCS.x*d.x + uCS.y*d.y, -uCS.y*d.x + uCS.x*d.y);
  vec2 pl = vec2(d.x, d.y/uCosI)/uRpx;
  float r = length(pl);
  float gr = length(vec2(pl.x, pl.y/uCosI))/max(r, 1e-6)/uRpx;      // |grad r| por pixel
  float I = 0.0; vec3 col = vec3(0.0);
  for (int k = 0; k < 8; k++) {
    vec4 o = uOrb[k];
    if (o.x <= 0.0) continue;
    float dpx = abs(r - o.x)/gr;
    float fade = smoothstep(1.5, 8.0, o.x*uRpx);                      // some quando vira um ponto
    // traço fino e fraco; atrás de cada planeta, um rastro mais forte que se apaga ao longo da órbita
    float th = atan(pl.y, pl.x);
    float dth = mod(o.z - th, 6.2831853);                            // 0 no planeta, cresce para trás
    float rastro = exp(-dth/0.85)*smoothstep(0.0, 0.05, dth + 0.05);
    I += o.y*fade*exp(-dpx*dpx/(uWidth*uWidth))*(0.20 + 0.85*rastro);
    vec2 pp = vec2(cos(o.z), sin(o.z)*uCosI)*o.x*uRpx;
    float dd = length(d - pp);
    col += vec3(1.0)*fade*o.y*1.6*smoothstep(o.w, o.w*0.45, dd);
  }
  // o Sol no centro
  float ds = length(d);
  vec3 sun = vec3(1.0, 0.93, 0.78)*(1.2*exp(-ds*ds/18.0) + 0.10*exp(-ds/14.0));
  vec3 c = (uColor*I*uLineK + col + sun*uSunK)*uOpacity;
  if (max(c.r, max(c.g, c.b)) < 0.002) discard;
  gl_FragColor = vec4(c, 0.0);
}`;

// ---------------------------------------------------------------------------------------
// Nuvens de pontos (Nuvem de Oort, grupos e superaglomerados de galáxias)
export const VERT_POINTS = /* glsl */`
precision highp float;
attribute float aSize;
attribute vec3 aColor;
// galáxias desenhadas (opcional; sem o atributo, o WebGL entrega 0 e o ponto é o de sempre):
// aKind = (tipo: 1 elíptica, 2 espiral, 3 irregular; diâmetro real em unidades de R; semente; achatamento da elíptica)
attribute vec4 aKind;
attribute vec3 aNorm;           // normal do disco (espirais e irregulares)
uniform mat3 uRot;
uniform vec2 uCenter, uRes;
uniform float uRpx, uSize, uMinPx, uDepth, uHazeK, uGalK, uGalScale;
varying vec3 vColor;
varying float vK, vSpr;
varying vec4 vGal;              // tipo, razão de eixos, ângulo do eixo maior, semente
void main(){
  vec3 q = uRot*position;
  vec2 px = uCenter + q.xy*uRpx;
  gl_Position = vec4(px/uRes*2.0 - 1.0, 0.0, 1.0);
  float dz = 1.0 + uDepth*q.z;                // profundidade: a parte da frente é mais clara e maior
  // aSize >= 100: névoa, com tamanho físico ((aSize - 100) × raio do corpo)
  float s = aSize >= 100.0 ? min((aSize - 100.0)*uRpx, 1500.0) : aSize*uSize*(1.0 + 0.35*uDepth*q.z);
  vK = min(1.0, (s*s)/(uMinPx*uMinPx))*max(dz, 0.1)*(aSize >= 100.0 ? uHazeK : 1.0);   // pontos menores que o mínimo perdem brilho em vez de tamanho
  vSpr = 0.0; vGal = vec4(0.0, 1.0, 0.0, 0.0);
  if (aKind.x > 0.5) {
    // no tamanho real; só ganha forma quando passa de alguns pixels (abaixo disso continua ponto)
    float sp = aKind.y*uRpx*uGalScale;       // uGalScale = 1: tamanho real
    vSpr = uGalK*smoothstep(5.0, 12.0, sp);
    vec3 n = uRot*aNorm;
    float qa = aKind.x > 1.5 ? clamp(abs(n.z), aKind.x > 2.5 ? 0.45 : 0.16, 1.0) : aKind.w;   // irregulares são espessas: nunca uma agulha
    float ang = aKind.x > 1.5 && length(n.xy) > 1e-3 ? atan(n.x, -n.y) : aKind.z*6.2831853;
    vGal = vec4(aKind.x, qa, ang, aKind.z);
    s = max(sp*1.3, uMinPx*1.25);             // tamanho real (as anãs, menores que um pixel, viram pontos fracos)
    vK = vSpr > 0.0 ? 1.0 : 0.7;
  }
  gl_PointSize = min(max(s, uMinPx), 1500.0);
  vColor = aColor;
}`;
export const FRAG_POINTS = /* glsl */`
precision highp float;
uniform float uGain;
varying vec3 vColor;
varying float vK, vSpr;
varying vec4 vGal;
float h1(float n){ return fract(sin(n)*43758.5453); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  float n = i.x + i.y*57.0;
  return mix(mix(h1(n), h1(n + 1.0), f.x), mix(h1(n + 57.0), h1(n + 58.0), f.x), f.y);
}
// galáxia vista de frente ou inclinada; r = 1 na borda visível
vec3 galaxia(vec2 q){
  q *= 1.3;
  float c = cos(vGal.z), s = sin(vGal.z);
  vec2 m = vec2(c*q.x + s*q.y, -s*q.x + c*q.y);
  m.y /= vGal.y;
  float r = length(m);
  float borda = 1.0 - smoothstep(0.7, 1.0, r);
  if (vGal.x < 1.5) {               // elíptica: perfil concentrado (estrelas velhas, douradas)
    float I = 1.0/(1.0 + pow(r/0.06, 1.7));
    return vec3(1.0, 0.86, 0.66)*I*borda;
  }
  if (vGal.x < 2.5) {               // espiral: bojo dourado, disco azulado com dois braços
    float th = atan(m.y, m.x);
    float braco = 0.5 + 0.5*cos(2.0*th - 5.5*log(r + 0.03) + vGal.w*6.2831853);
    braco = braco*braco;
    float bojo = 1.0/(1.0 + pow(r/0.05, 2.0));
    float disco = exp(-r/0.24)*(0.25 + 0.95*braco);
    return (vec3(1.0, 0.88, 0.70)*bojo + vec3(0.70, 0.80, 1.0)*disco*0.75)*borda;
  }
  // irregular: nós de estrelas jovens, azulados
  float n = vnoise(m*4.0 + vGal.w*37.0)*0.6 + vnoise(m*9.0 + vGal.w*11.0)*0.4;
  return vec3(0.72, 0.82, 1.0)*exp(-r/0.35)*(0.35 + 1.1*n*n)*borda;
}
void main(){
  vec2 q = gl_PointCoord*2.0 - 1.0;
  float r2 = dot(q, q);
  if (r2 > 1.0) discard;
  float g = exp(-r2*3.2) - 0.0408;
  vec3 ponto = vColor*vK*g;
  if (vSpr > 0.0) {
    float lum = max(max(vColor.r, vColor.g), vColor.b);
    ponto = mix(ponto, galaxia(q)*min(lum, 1.0)*0.85, vSpr);
  }
  gl_FragColor = vec4(ponto*uGain, 0.0);
}`;
