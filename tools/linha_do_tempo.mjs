// Linha do tempo do vídeo sem abrir o navegador: usa src/data.js e src/camera.js, os mesmos
// módulos da página. Também serve de biblioteca para tools/exportar_dados.mjs.
// uso: node tools/linha_do_tempo.mjs [--only id,id] [--json]
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

// package.json declara CommonJS; os módulos de src/ são ES modules do navegador. Copia para .mjs.
export async function carregar() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'linha-'));
  for (const f of ['data.js', 'camera.js']) fs.writeFileSync(path.join(dir, f.replace('.js', '.mjs')),
    fs.readFileSync(path.join(root, 'src', f), 'utf8').replace(/from '\.\/(\w+)\.js'/g, "from './$1.mjs'"));
  const data = await import(pathToFileURL(path.join(dir, 'data.mjs')));
  const cam = await import(pathToFileURL(path.join(dir, 'camera.mjs')));
  fs.rmSync(dir, { recursive: true });
  return { ...data, ...cam };
}

export function montar(m, only) {
  const BODIES = only ? only.map(id => m.BODIES.find(b => b.id === id)).filter(Boolean) : m.BODIES;
  m.layout(BODIES);
  // o mergulho final só existe no vídeo completo (termina no universo observável)
  const dive = BODIES[BODIES.length - 1].id === 'universo' && !process.argv.includes('--sem-mergulho') ? m.DIVE : null;
  const { segs, duration } = m.timeline(BODIES, m.RITMO, dive);
  m.cardTimes(BODIES, segs, duration);
  return { BODIES, segs, duration };
}

const mmss = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const oi = args.indexOf('--only');
  const m = await carregar();
  const { BODIES, segs, duration } = montar(m, oi >= 0 ? args[oi + 1].split(',') : null);
  const rows = BODIES.map((b, i) => {
    const tr = segs.find(s => s.type === (i ? 'travel' : 'intro') && s.i === i);
    const dw = segs.find(s => s.type === 'dwell' && s.i === i);
    const salto = i ? b.R / BODIES[i - 1].R : null;
    return { n: i + 1, id: b.id, nome: b.nome, categoria: b.categoria, inicio: tr.t0, viagem: tr.t1 - tr.t0, apresentacao: dw.t1 - dw.t0,
      cartao: b.cardOut - b.cardIn, salto, chegada: dw.t0, saida: dw.t1, du: i ? Math.log(b.Hpose / BODIES[i - 1].Hpose) : 0,
      cartaoIn: b.cardIn, cartaoOut: b.cardOut };
  });
  if (args.includes('--json')) {
    // escala da câmera (ln da altura do quadro em km) a 100 amostras por segundo, para a trilha
    const cam = m.makeCamera(BODIES, segs, duration), escala = [];
    for (let k = 0; k <= Math.ceil(duration * 100); k++) escala.push(+Math.log(cam(k / 100).Hkm).toFixed(5));
    // mergulho de volta à Terra: início, Terra na tela e fim (a trilha compõe o movimento de volta sobre isso)
    const dvs = segs.filter(s => s.type === 'dive'), hds = segs.find(s => s.type === 'hold');
    const mergulho = dvs.length ? { inicio: dvs[0].t0, terra: hds.t0, fim: hds.t1 } : null;
    console.log(JSON.stringify({ duracao: duration, corpos: rows, escala, mergulho }));
    process.exit(0);
  }
  console.log(' #  início  corpo                         salto      viagem  apresent.  cartão na tela');
  for (const r of rows) console.log(`${String(r.n).padStart(2)}  ${mmss(r.inicio).padStart(6)}  ${r.nome.padEnd(28)}  ${(r.salto ? '× ' + (r.salto < 10 ? r.salto.toFixed(2) : Math.round(r.salto).toLocaleString('pt-BR')) : '').padEnd(9)}  ${r.viagem.toFixed(1).padStart(5)} s  ${r.apresentacao.toFixed(1).padStart(6)} s  ${r.cartao.toFixed(1).padStart(6)} s`);
  const dv = segs.filter(s => s.type === 'dive'), hd = segs.find(s => s.type === 'hold');
  if (dv.length) console.log(`mergulho: ${mmss(dv[0].t0)} → Terra na tela em ${mmss(hd.t0)} (${(hd.t0 - dv[0].t0).toFixed(1)} s, ${dv.length} trechos) · Terra até ${mmss(hd.t1)}`);
  console.log(`duração total: ${mmss(duration)} (${duration.toFixed(1)} s)`);
}
