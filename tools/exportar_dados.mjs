// Exporta os corpos (na ordem do vídeo) e a linha do tempo em JSON, para montar as tabelas dos documentos.
// uso: node tools/exportar_dados.mjs > out/corpos.json
// A linha do tempo vem de src/camera.js (a mesma conta da página), via tools/linha_do_tempo.mjs.
import { carregar, montar } from './linha_do_tempo.mjs';
const strip = h => h.replace(/<small>/g, ' ').replace(/<\/small>/g, '').replace(/<b>(.*?)<\/b>/g, '$1: ').replace(/\s+/g, ' ').trim();
const m = await carregar();
const { BODIES, segs, duration } = montar(m);
const out = BODIES.map((b, i) => {
  const tr = segs.find(s => s.type === (i ? 'travel' : 'intro') && s.i === i);
  const dw = segs.find(s => s.type === 'dwell' && s.i === i);
  // "parada" mantém o nome do campo usado por tools/gerar_docs.py; na v2 a câmera não para:
  // é o tempo de apresentação, com a câmera ainda em movimento lento.
  return { n: i + 1, id: b.id, nome: b.nome, categoria: b.categoria, tipo: b.tipo, kind: b.kind, Rkm: b.R, Rpkm: b.Rp,
    inicio: tr.t0, viagem: tr.t1 - tr.t0, parada: dw.t1 - dw.t0,
    linhas: b.linhas.map(([k, v]) => [k, strip(v)]), fato: strip(b.fato), credito: strip(b.credito) };
});
// mergulho de volta à Terra (fase 7): início, Terra na tela e fim
const dvs = segs.filter(s => s.type === 'dive'), hd = segs.find(s => s.type === 'hold');
const mergulho = dvs.length ? { inicio: dvs[0].t0, terra: hd.t0, fim: hd.t1 } : null;
console.log(JSON.stringify({ total: duration, mergulho, corpos: out }, null, 1));
