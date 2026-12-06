// Renderiza o vídeo quadro a quadro no Chrome headless e monta o MP4 com ffmpeg.
//   node render.mjs --video out/teste.mp4 [--out 4/3] [--ss 2] [--from 0] [--to N]
//   node render.mjs --stills 0,300,600 [--outdir out/stills] [--preview 960] [--q "only=lua,terra"]
//   --out: pixels de saída por pixel CSS (4/3 = 1440p, padrão e formato final; 1 = 1080p para testes;
//          2 = 4K, só um processo por vez: dois esgotam os 6 GB da RTX 3050)
//   --ss: superamostragem por pixel de saída (2 = renderiza com o dobro de pixels em cada eixo)
//   --q: parâmetros extras da página (fps=30, shutter=0, kmax=8, only=..., range=a-b, tx/ty)
//   node render.mjs --count        (só informa o total de quadros)
// Vídeo completo em paralelo, com áudio: tools/render_all.sh
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => {
  if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return a;
}, []));
const SS = Number(args.ss || 2);
// escala de saída sobre 1920×1080: 2 = 4K, 4/3 = 1440p (aceita "4/3"), 1 = 1080p
const OUT = String(args.out || '4/3').includes('/') ? String(args.out || '4/3').split('/').reduce((x, y) => Number(x) / Number(y)) : Number(args.out);
const OW = Math.round(1920 * OUT), OH = Math.round(1080 * OUT);
// captura: png (sem perda, ~0,8 s por quadro em 4K) ou jpeg qualidade 100 (~0,3 s; 4:2:0, como o vídeo final)
const FMT = args.fmt || 'png';
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

// GPU: neste notebook híbrido (Intel + NVIDIA RTX 3050) o Chrome headless só usa a NVIDIA pelo
// EGL com o fornecedor da NVIDIA. Com --use-angle=gl não abre WebGL2; com Vulkan usa a NVIDIA mas
// devolve quadros pretos sem erro. GPU_REQUIRE é conferido no nome da placa (vazio = aceita qualquer).
const NV_EGL = '/usr/share/glvnd/egl_vendor.d/10_nvidia.json';
const ANGLE = process.env.ANGLE || 'gl-egl';
const GPU_REQUIRE = process.env.GPU_REQUIRE ?? 'NVIDIA';
const LAUNCH = {
  executablePath: CHROME, headless: true,
  env: { ...process.env, ...(fs.existsSync(NV_EGL) && !process.env.__EGL_VENDOR_LIBRARY_FILENAMES ? { __EGL_VENDOR_LIBRARY_FILENAMES: NV_EGL } : {}) },
  args: ['--no-first-run', '--hide-scrollbars', `--use-angle=${ANGLE}`, '--enable-gpu', '--ignore-gpu-blocklist',
    '--disable-gpu-vsync', '--force-color-profile=srgb', '--font-render-hinting=none', `--window-size=1920,1080`,
    // depois de uma perda de contexto o Chrome bloqueia o WebGL para a página; aqui a perda é tratada pelo script
    '--disable-domain-blocking-for-3d-apis', '--disable-gpu-process-crash-limit'],
};
let browser = null, page = null;
const gpuName = () => page.evaluate(() => {
  const gl = document.getElementById('gl').getContext('webgl2');
  const e = gl && gl.getExtension('WEBGL_debug_renderer_info');
  return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?';
});
// Abre (ou reabre do zero) o navegador e a página e arma o detector de perda do contexto WebGL.
const openPage = async () => {
  if (browser) await browser.close().catch(() => {});
  browser = await puppeteer.launch(LAUNCH);
  page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: OUT });
  page.on('console', m => {
    const t = m.text(); if (process.env.VERBOSE || m.type() === 'error' || m.type() === 'warn' || /WebGL|shader|ERROR/i.test(t)) console.log('[page]', t.slice(0, 1500));
    // shader que não compila não derruba a página: o corpo só some do quadro. Aborta em vez de gravar quadros errados.
    if (/Shader Error|not compiled/i.test(t)) { console.log('ERRO: shader não compilou; abortando'); process.exit(3); }
  });
  page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 1500)));
  await page.goto(`http://127.0.0.1:${port}/src/index.html?out=${OUT}&ss=${SS}${args.q ? '&' + args.q : ''}`, { waitUntil: 'load' });
  await page.waitForFunction('window.READY || window.ERROR', { timeout: 120000 });
  const err = await page.evaluate('window.ERROR');
  if (err) throw new Error('página: ' + err);
  await page.evaluate(() => {
    window.CTX_LOST = 0;
    document.getElementById('gl').addEventListener('webglcontextlost', () => { window.CTX_LOST++; });
  });
};
const ctxLost = () => page.evaluate(() => {
  const gl = document.getElementById('gl').getContext('webgl2');
  if (gl && !gl.isContextLost()) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));   // sincroniza com a GPU
  return window.CTX_LOST > 0 || !gl || gl.isContextLost();
}).catch(() => true);
let code = 0;
try {
  await openPage();
  const info = await page.evaluate(() => {
    const gl = document.getElementById('gl').getContext('webgl2');
    const e = gl.getExtension('WEBGL_debug_renderer_info');
    return { missing: window.MISSING, total: window.TOTAL_FRAMES, fps: window.FPS, duration: window.DURATION, timeline: window.TIMELINE, cards: window.CARDS, gpu: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?' };
  });
  console.log(`GPU: ${info.gpu}\n${info.total} quadros, ${info.duration}s a ${info.fps} fps, saída ${OW}×${OH}, superamostragem ${SS}x`);
  if (GPU_REQUIRE && !info.gpu.includes(GPU_REQUIRE)) throw new Error(`a página está usando "${info.gpu}", não a placa "${GPU_REQUIRE}"; abortando (GPU_REQUIRE= para aceitar qualquer uma)`);
  if (info.missing && info.missing.length) console.log('corpos ainda sem definição:', info.missing.join(', '));
  if (args.list) { let k = 0; for (const s of info.timeline) if (s.type === 'dwell') { const tr = info.timeline.find(x => (x.type === 'travel' || x.type === 'intro') && x.body === s.body); const t0 = tr ? tr.t0 : 0; console.log(`${String(++k).padStart(2)}  ${String(Math.floor(t0 / 60))}:${(t0 % 60).toFixed(1).padStart(4, '0')}  ${s.body.padEnd(28)} viagem ${(tr ? tr.t1 - tr.t0 : 0).toFixed(1)} s + apresentação ${(s.t1 - s.t0).toFixed(1)} s`); } }
  if (args.geom) { fs.writeFileSync(path.resolve(ROOT, args.geom), JSON.stringify(await page.evaluate('window.GEOM()'))); console.log('geometria salva em', args.geom); }
  if (args.count) console.log('TOTAL_FRAMES=' + info.total);
  if (args.info) { console.log(JSON.stringify({ timeline: info.timeline, cards: info.cards }, null, 1)); }

  const tm = { render: 0, shot: 0, n: 0 };
  // Captura um quadro e diz se o contexto WebGL continuou vivo. Quando o contexto cai, o Chrome
  // devolve quadros pretos ou brancos sem acusar erro; por isso todo quadro é conferido.
  const tryShot = async f => {
    try {
      const a = Date.now();
      if (args.lose && Number(args.lose) === f && !tryShot.lostOnce) {   // teste: derruba o contexto de propósito
        tryShot.lostOnce = true;
        await page.evaluate(() => document.getElementById('gl').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
      }
      await page.evaluate(f => window.renderFrame(f), f);
      const b = Date.now();
      const buf = await page.screenshot(FMT === 'jpeg' ? { type: 'jpeg', quality: 100, optimizeForSpeed: true, captureBeyondViewport: false } : { type: 'png', optimizeForSpeed: true, captureBeyondViewport: false });
      if (await ctxLost()) return null;
      tm.render += b - a; tm.shot += Date.now() - b; tm.n++;
      return buf;
    } catch (e) { console.log('[aviso] falha na captura:', String(e.message || e).slice(0, 300)); return null; }
  };
  let recovered = 0; const MAX_RECOVER = 40;
  const recover = async f => {
    if (++recovered > MAX_RECOVER) throw new Error(`contexto WebGL perdido ${recovered} vezes; desisto no quadro ${f}`);
    console.log(`[aviso] contexto WebGL perdido perto do quadro ${f}; reabrindo o navegador (recuperação ${recovered})`);
    await new Promise(r => setTimeout(r, 4000));
    await openPage();
    const g = await gpuName();
    if (g !== info.gpu) throw new Error(`a GPU mudou depois de reabrir (${g}); abortando para não misturar renderizadores`);
  };
  const shot = async f => {
    for (let k = 0; k < 4; k++) { const buf = await tryShot(f); if (buf) return buf; await recover(f); }
    throw new Error(`o quadro ${f} derrubou o contexto WebGL 4 vezes seguidas`);
  };

  if (args.time) {   // custo real de GPU por quadro (com sincronização), para achar quadros pesados
    for (const s of String(args.time).split(',')) {
      const f = Number(s);
      const ms = await page.evaluate(async f => {
        const gl = document.getElementById('gl').getContext('webgl2'), px = new Uint8Array(4);
        await window.renderFrame(f); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const t0 = performance.now(); await window.renderFrame(f); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        return performance.now() - t0;
      }, f);
      console.log(`quadro ${f}: ${ms.toFixed(0)} ms de GPU${await ctxLost() ? '  (CONTEXTO PERDIDO)' : ''}`);
    }
  }

  if (args.stills) {
    const outdir = path.resolve(ROOT, args.outdir || 'out/stills'); fs.mkdirSync(outdir, { recursive: true });
    const prev = Number(args.preview || 0);
    for (const s of String(args.stills).split(',')) {
      const f = s.endsWith('s') ? Math.round(parseFloat(s) * info.fps) : Number(s);
      const t0 = Date.now(); const buf = await shot(f);
      const file = path.join(outdir, `f${String(f).padStart(5, '0')}.png`);
      fs.writeFileSync(file, buf);
      if (prev) await new Promise(r => spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', file, '-vf', `scale=${prev}:-1:flags=lanczos`, '-q:v', '3', file.replace('.png', '.jpg')]).on('close', r));
      console.log(`quadro ${f} (${(f / info.fps).toFixed(2)}s) em ${Date.now() - t0} ms`);
    }
  }

  if (args.video) {
    const out = path.resolve(ROOT, args.video); fs.mkdirSync(path.dirname(out), { recursive: true });
    const from = Number(args.from || 0), to = Math.min(Number(args.to || info.total), info.total);
    const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', FMT === 'jpeg' ? 'mjpeg' : 'png', '-i', '-',
      '-vf', `scale=${OW}:${OH}:flags=lanczos+accurate_rnd+full_chroma_int${FMT === 'jpeg' ? ':in_color_matrix=bt601:in_range=full' : ''}:out_color_matrix=bt709:out_range=tv,format=yuv420p`,
      '-c:v', 'libx264', '-preset', args.preset || 'slow', '-crf', String(args.crf || 15), '-profile:v', 'high', '-r', String(info.fps),
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg saiu com ' + c))));
    const t0 = Date.now();
    // Os últimos HOLD quadros ficam retidos antes de ir para o ffmpeg: se o contexto cair, eles são
    // descartados e refeitos, porque a queda pode ter estragado quadros um pouco antes de ser notada.
    const HOLD = 3, queue = [], put = async buf => { if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); };
    let f = from, stuck = 0, lastFail = -1;
    while (f < to) {
      const buf = await tryShot(f);
      if (!buf) {
        const back = queue.length ? queue[0].f : f; queue.length = 0;
        stuck = back === lastFail ? stuck + 1 : 1; lastFail = back;
        if (stuck > 4) throw new Error(`o trecho a partir do quadro ${back} derrubou o contexto WebGL 4 vezes seguidas`);
        await recover(f); f = back; continue;
      }
      queue.push({ f, buf });
      if (queue.length > HOLD) await put(queue.shift().buf);
      if ((f - from) % 50 === 0 || f === to - 1) {
        const el = (Date.now() - t0) / 1000, n = f - from + 1;
        console.log(`quadro ${f + 1}/${to}  ${(el / n).toFixed(2)} s/quadro  restam ~${Math.round(el / n * (to - f - 1))} s`);
      }
      f++;
    }
    for (const q of queue) await put(q.buf);
    ff.stdin.end(); await done;
    console.log('vídeo salvo em', out);
  }
  if (recovered) console.log(`recuperações de contexto WebGL: ${recovered}`);
  if (tm.n) console.log(`tempo médio: render ${(tm.render / tm.n).toFixed(0)} ms, captura ${(tm.shot / tm.n).toFixed(0)} ms`);
} catch (e) { console.error('ERRO:', e.message); code = 1; }
finally { if (browser) await browser.close().catch(() => {}); server.close(); }
process.exit(code);
