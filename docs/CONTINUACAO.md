# Continuação do projeto em outra máquina

Escrito em 2026-11-23, ao fim da sessão que entregou o vídeo completo v1. Quem retomar
(pessoa ou Claude) não precisa de mais nada além desta pasta.

## 0. Versão 2 em andamento (2026-12-04, notebook com RTX 3050)

O plano aprovado e as decisões do usuário estão em `docs/PLANO-v2.md`; o texto literal da
avaliação da v1 está em `docs/sessao/PEDIDO-ORIGINAL.md`. O que já mudou:

- **Câmera contínua** (`src/camera.js`): a escala é uma curva suave que nunca para; a linha do
  tempo sai do mesmo módulo na página e em Node (`node tools/linha_do_tempo.mjs`). 5:52 no total.
- **4K a 60 fps** com superamostragem 2 (render interno 7680×4320) e **desfoque de movimento**
  por subquadros (`SceneAccumPass` em `src/main.js`; parâmetros `shutter`, `kmax`, `mbstep`).
- Rotação mínima visível de 4°/s e superfícies das estrelas evoluindo ~6× mais rápido.
- **Trilha nova** composta por código: `tools/trilha.py` (diagnóstico por camada com `--camadas`).
- Nesta máquina: GPU pelo EGL da NVIDIA (ver seção 3), fonte Lato instalada em
  `~/.local/share/fonts/lato` (pacote `fonts-lato` extraído sem sudo), `.venv` recriado
  (numpy, pillow, scipy), Node 22.
- **Resolução:** final em **1440p60** (`--out 4/3`, o padrão do `render.mjs`); testes em 1080p
  (`--out 1`). 4K continua possível (`--out 2`), mas só um processo por vez (ver item 7 da seção 5).
- **Testes em vídeo:** um vídeo contínuo por janela, sem emendar janelas (as emendas pareceram
  cortes ao usuário). Antes de cada teste, quadros fiéis (com cartão) para o usuário avaliar.
- **Progresso:** `tools/progresso.sh <log do render_all> <passo>` lê os logs das partes e
  informa a porcentagem; o usuário quer ser avisado a cada 10%, inclusive no render final.
- **Render aborta se um shader não compilar** (antes o corpo sumia do quadro sem erro).
- **Asteroides em 3D:** Dimorphos, Bennu e Eros são malhas reais (`tools/prep_mesh.py`, que
  também solda vértices duplicados) com o material de rocha `ROCK_*` de `src/shaders.js`.
- **Marte:** o mosaico Viking tinha regiões escuras azuladas; `tools/corrigir_marte.py`
  corrige só a cor e preserva o detalhe.
- **Estrelas:** granulação ampliada, fáculas, proeminências e cromosfera do Sol (rotuladas no
  cartão); feixes do pulsar com `beam`, `beamW` e o apagamento `uBeamMax` (sem limite reto).
- **Órbitas:** traço fino com rastro atrás de cada planeta (`FRAG_ORBITS`), 1 ano = 1,2 s.
- **Galáxias (fase 3):**
  - Discos que giram no shader de imagem: `opt.disk = { cosI, cosIv, pa, spin, r0 }` (desprojeta,
    gira com curva de rotação plana, reprojeta; imagem exata no meio do cartão). `markScreen` em
    `src/main.js` repete a mesma conta para os rótulos.
  - `opt.stretch` (realce asinh na luminância). **Atenção:** a textura é lida em sRGB e
    convertida para linear, então `black` e `stretch` estão em unidades lineares.
  - Andrômeda: mosaico visível do Hubble (2025) completado por simetria em `tools/compor_m31.py`.
  - Tipo procedural `kind: 'proc'` (`FRAG_PROC`): modo 0 elíptica de Sérsic, 1 brilho de
    aglomerado (King), 2 galáxia jovem; com `opt.gen` ganha pontos 3D de `src/structures.js`
    (`globular`, `gcs`). Omega Centauri e IC 1101 são simulações (escolha do usuário);
    JADES é concepção artística.
  - `focus: 0.72` nas seis galáxias (o usuário pediu maiores; o padrão é 0,50).
- **Grandes estruturas (fase 4):**
  - Galáxias desenhadas pelo tipo no shader de pontos: atributos opcionais `aKind` (tipo, diâmetro real em R,
    semente, achatamento) e `aNorm` (normal do disco), gerados por `tools/prep_catalogs.py` (tipos do
    McConnachie e do 2MRS, diâmetro pela luminosidade, orientação real da Via Láctea, Andrômeda, Triângulo e
    Grande Nuvem). No **tamanho real** por escolha do usuário (`opt.galScale` existe; `?galscale=3` só para teste).
  - Marcas de galáxia desenhada levam `g: true` (sem o círculo por cima).
  - Laniakea: névoa por galáxia (`haze` em `cloud()`); Quipu: névoa só nos aglomerados.
  - Universo: `FRAG_UNIVERSE` (`opt.universe`), teia de Voronoi na escala real (`cell` ≈ 300 milhões de
    anos-luz) com absorção para dar profundidade, casca da radiação de fundo como anel laranja (WMAP),
    "Você está aqui" no centro. **O brilho externo azulado dessa esfera é o fundo de todos os quadros do
    vídeo** (a esfera é tão grande que o brilho chega a tudo): manter o termo `gf`.
  - `focus: 0.72` também nas estruturas e no universo.
- **Noção de imensidão na tela (fase 5):**
  - Régua de potências de dez no alto à direita (`#ruler`, `buildRuler`/`updateRuler` em `src/main.js`): vai do
    menor ao maior corpo do vídeo, com Terra, Sol e Via Láctea marcados; o ponto anda com o zoom nas viagens.
    Saiu da base (prevista no plano) porque lá ficam o cartão, a escala e o aviso; `#scrim3` escurece atrás dela.
  - Tamanho do salto sob a categoria (`#jump`), na viagem: razão entre os diâmetros do corpo novo e do anterior.
  - Terra, Sol e Via Láctea: anel e frase "já é menor que um pixel" no instante em que o diâmetro fica abaixo de
    1 pixel **do vídeo final** (`FINAL_ROWS = 1440`, igual nos testes em 1080p) (`buildFollows`).
  - Frase do universo calculada da cena (`{pxVL}` em `fillPhrase`); avisa no console se o número mudar de faixa.
- **Mergulho de volta à Terra (fase 7, pedido de 2026-12-05; teste 9 aprovado antes):** depois da parada do universo,
  zoom contínuo até "Você está aqui" e a Terra ocupando 86% da altura, girando; ~71 s + 18 s de Terra; vídeo vai a 7:20.
  - Dados e camadas: `DIVE` no fim de `src/data.js` (pontos de passagem `way` em log10 km, camadas com `show` =
    [lh entra, cheio, começa a sair, sai]; `place` = 'sun'/'mw'/'moon'/'earth' relativo ao alvo). Linha do tempo:
    `diveSegments` em `src/camera.js` (trechos 'dive' e 'hold'); `?dive=0` desliga; `?diveonly=id1,id2` só estas camadas.
  - `tools/prep_dive.py` gera `assets/data/dive_*.json`: 2MRS (brilhantes até 300 Mpc + fracas até 120 Mpc), Grupo Local
    (McConnachie), estrelas do HYG 4.1 (`assets/raw/s3/hygdata_v41.csv`) em 4 classes de brilho (o, a, b, c). O HYG é
    limitado em magnitude: cada classe usa as reais até o raio em que é completa e simula o resto até Rext com a mesma
    densidade (senão vira uma "bola" de estrelas em volta do Sol). Classe entra só quando o quadro cabe no raio dela e
    já há ~3 mil estrelas na tela (antes, as fracas viram chuvisco cinza).
  - Referencial do mergulho: Sol na origem, x = −y_gal, y = z_gal, z = −x_gal; inclinação de 52,2° para bater com a
    imagem da Via Láctea (centro para cima). Sem o universo (`uDive`), o fundo azulado vem de `uTint` no céu.
  - No mergulho: cartão, `#scrim`, etiquetas da fila e anéis saem; `#note2` avisa o que é ilustrado; nomes discretos
    (`.mark.dv`); anel "Terra" no alvo entre as órbitas e a Lua (`DIVE.follow`); órbitas com `uLineK` (linhas saem
    antes dos pontos) e `uSunK = 0`; casca do universo some por dentro (`uInside`). Irregulares no shader de pontos
    nunca ficam agulha (piso 0,45): conferido sem nenhum pixel mudado em Grupo Local, Virgem e Laniakea do vídeo principal.
  - Terra nova (etapa 2, vale também para a Terra da fila): `tools/prep_terra.py` gera texturas 8192 (Blue Marble de
    dezembro **sem** relevo e sem batimetria — o oceano com a cor real —, máscara de água, inclinações do GEBCO, nuvens e
    Black Marble). `FRAG_EARTH` calcula a atmosfera (Rayleigh + Mie + ozônio, função de Chapman para a luz do Sol) ao longo
    do raio de cada pixel; `opt.atm` reduz o véu sobre o disco (0,55: com 1,0 a Terra fica acinzentada) e `opt.halo` reforça
    a borda; reflexo do Sol no mar com rugosidade variando por ruído; nuvens com volume pelo gradiente da densidade e sombra
    deslocada na direção do Sol; relevo realçado 2× (no crédito do cartão). Custo: ~14 ms de GPU por quadro em 1440p.
    A Lua no mergulho nunca passa de ~15 px no vídeo final (distância real): a textura atual basta.
  - Transições (etapa 3): prévia barata do mergulho inteiro em 540p30 (`--out 0.5 --ss 1`, ~5 min) e diferença entre
    quadros vizinhos para achar saltos. Achados e corrigidos: a teia cintilava ao surgir (no mergulho ela só aparece
    com células > 3,5 px, `uInside` em `FRAG_UNIVERSE`; o vídeo principal não muda) e a Via Láctea sumia em 0,3 s
    (agora ~2 s, `show` de `d_mw`).
  - Trilha (etapa 4): `tools/trilha.py` lê `mergulho` da linha do tempo (exportado por `linha_do_tempo.mjs --json`) e
    compõe a volta (si menor, sol, mi menor, lá suspenso; quase silêncio em Oort; ostinato baixo no Sistema Solar;
    resolução em ré maior com nona na Terra; escurecimento de 9 s). O ganho de loudness sai só do trecho até o
    mergulho, para a parte aprovada não mudar de volume (diferença medida: 0,3 dB). Arquivo: `out/v2/audio/trilha_v2_m.wav`.
  - Etapas: (1) caminho e ritmo — aprovado ("Está bom", 2026-12-05); (2) Terra — aprovada ("Ok, pode seguir");
    (3) e (4) aprovadas ("Ok, pode seguir"; trilha `trilha_v2_m.wav`); (5) teste `out/v2/teste10_mergulho_1080p60.mp4` aprovado; (6) render final feito em 2026-12-05 (`out/comparacao-tamanhos_completo-v2.mp4`, ~2 h em 2 processos de 1440p; junta a trilha com `-af apad -shortest`, não com `tools/add_audio.sh`, que repetiria a trilha com emenda quando o vídeo passa dela em 0,03 s). `tools/verificar_escala.py` agora converte a geometria (pixels do palco 1920 × 1080) para a resolução do quadro. Entrega em `docs/ENTREGA-v2.md`; (2) Terra em alta resolução
    (BMNG 21600 e GEBCO já em `assets/raw/s3/`) e Lua; (3) transições e nomes; (4) trilha com o movimento de volta;
    (5) teste 1080p só do mergulho; (6) lista para o ok e render final 1440p de tudo junto (decisão do usuário).

## 1. Onde paramos (v1, 2026-11-23)

- **Entregue:** `out/comparacao-tamanhos_completo-v1.mp4`: 42 corpos, 8.698 quadros,
  4 min 50 s, 1920×1080, 30 fps, H.264 + AAC. Versão sem áudio ao lado (`_sem-audio`).
- **Validado por medição:** nenhum quadro branco ou preto, sem salto de brilho, os 42
  corpos conferem com os quadros de revisão, áudio cobre o vídeo inteiro.
- **Não conferido:** ninguém assistiu ao vídeo em movimento nem ouviu o áudio antes da
  entrega. A escala foi medida nos quadros de revisão, não no vídeo.
- **Aguardando:** a avaliação do usuário e a lista de ajustes. Nenhum ajuste foi pedido ainda.
- **Motivo da troca de máquina:** o notebook atual (Intel HD 620) leva cerca de 1 s por
  quadro e derrubava o contexto gráfico em quadros pesados (ver seção 5).

## 2. O que levar

A pasta inteira tem 4,6 GB. O que cada parte é:

| Pasta | Tamanho | Precisa levar? |
|---|---|---|
| `src/`, `render.mjs`, `tools/`, `package*.json`, `docs/`, `.claude/` | < 1 MB | sim |
| `assets/tex`, `assets/mesh`, `assets/data`, `assets/audio` | 128 MB | sim (é o que o render lê) |
| `out/revisao/`, `out/corpos.json` | 2 MB | sim (referência do validador) |
| `out/*.mp4` | 240 MB | só para comparar com a v1 |
| `assets/raw/` | 3,6 GB | só se for refazer texturas (`tools/prep_*.py`) |
| `node_modules/`, `.venv/` | 180 MB | não: recriar na máquina nova |
| `out/parts/`, `out/stills/`, `out/verif/`, `src_etapa1/` | 200 MB | não |

Cópia enxuta (cerca de 130 MB, sem originais nem vídeos):

```bash
rsync -a --exclude node_modules --exclude .venv --exclude assets/raw --exclude 'out/parts' --exclude 'out/stills' --exclude '*.mp4' ./ DESTINO:/caminho/20_animacao-espaco/
```

Os originais de `assets/raw/` podem ser baixados de novo com `tools/fetch_textures.sh`,
`tools/fetch_s2_A.sh` e `tools/fetch_s2_C.sh` (fontes e licenças em
`assets/raw/s2/MANIFEST-A.md` e `MANIFEST-C.md`), mas alguns servidores da NASA estavam
fora do ar no dia e exigiram cópia do Wayback Machine; levar a pasta é mais seguro.

## 3. Preparar a máquina nova

**Notebook híbrido Intel + NVIDIA (o desta v2):** o Chrome headless só usa a NVIDIA com
`--use-angle=gl-egl` e `__EGL_VENDOR_LIBRARY_FILENAMES=/usr/share/glvnd/egl_vendor.d/10_nvidia.json`
(o `render.mjs` já faz isso e aborta se a placa não tiver "NVIDIA" no nome; `GPU_REQUIRE=` desliga a
conferência). Com `--use-angle=gl` o WebGL2 não abre; com `--use-angle=vulkan` usa a NVIDIA mas
devolve quadros pretos sem erro. Custo medido em 4K: 22 ms de GPU num quadro leve, ~250 ms nas
supergigantes, mais a captura (PNG ~0,8 s, JPEG qualidade 100 ~0,3 s: `--fmt jpeg`).


Usado aqui: Node 24, Google Chrome 158, ffmpeg 6.1, Python 3.12, fonte **Lato** instalada
no sistema (os cartões usam Lato; sem ela o texto cai em outra fonte e muda de largura).

```bash
npm ci
```

```bash
python3 -m venv .venv && .venv/bin/pip install numpy pillow
```

```bash
fc-list | grep -i lato
```

Chrome em outro caminho: variável `CHROME=/caminho/do/chrome` antes do `node render.mjs`.

Primeiro teste, nesta ordem:

1. `node tools/gpu_probe.mjs`: mostra qual placa o Chrome headless usa em cada modo
   (`--use-angle=gl`, `gl-egl`, `vulkan`). O `render.mjs` usa `--use-angle=gl`; se a
   placa dedicada só aparecer em outro modo, trocar em `LAUNCH.args` no `render.mjs`.
   A primeira linha de qualquer render (`GPU: ...`) tem de mostrar a placa dedicada,
   não SwiftShader nem a integrada.
2. `node render.mjs --time 2000,4400,5285,5410`: custo de GPU dos quadros mais pesados.
   Aqui davam 66, 688, 776 e 1.034 ms.
3. `node render.mjs --stills 2000,5285,7057 --outdir out/teste --preview 960` e olhar.

## 4. Como o render funciona

- **Uma página** (`src/index.html` + `src/main.js`) desenha qualquer quadro pelo número:
  `window.renderFrame(f)`. É determinístico; não há estado entre quadros além das
  texturas carregadas sob demanda.
- **`render.mjs`** sobe um servidor local, abre o Chrome headless, chama `renderFrame`,
  captura PNG e envia ao ffmpeg. Confere o contexto WebGL a cada quadro; se cair, reabre
  o navegador, descarta os 3 últimos quadros e refaz. Aborta se a GPU mudar no meio.
- **`tools/render_all.sh saida.mp4 N audio.wav`** divide em N processos, junta e põe o
  áudio (`tools/add_audio.sh`: repete a trilha de 43 s com emenda de 5 s).
- **Parâmetros de URL** (via `--q "a=b&c=d"`): `ss` (superamostragem, 2 = interno 4K),
  `only=id,id`, `range=a-b`, `tx`/`ty` (blocos de desenho), `f`.
- **Dados:** `src/data.js` (42 corpos: raio, tipo de desenho, textos do cartão, crédito).
  Ordem em `ORDER`. Tipos: `rocky`, `gas`, `earth`, `star`, `exo`, `ringed`, `emissive`,
  `image` (foto real em escala), `orbits`, `points` (catálogos reais), `mesh` (modelo 3D).
- **Composição:** projeção ortográfica; corpo em foco em 60% da largura e 58% da altura,
  ocupando metade da altura; o anterior fica à esquerda em escala real. Viagem entre
  corpos com zoom logarítmico: T = 2,0 + 0,42·|Δln(altura do quadro)| s; parada de 4,3 s
  (5,0 no primeiro, 7,0 no último).
- **Documentos gerados:** `node tools/exportar_dados.mjs` → `out/corpos.json`;
  `tools/gerar_docs.py` → `docs/DADOS.md` e `docs/LISTA-etapa2.md`.
- **Pesquisa e fontes:** `docs/pesquisa/A`, `B`, `C` (com a lista do que não foi
  conferido; nada dessa lista aparece nos cartões).

## 5. Armadilhas já pagas

1. **Contexto gráfico caindo sem erro.** Na Intel HD 620 o driver i915 reinicia o
   contexto quando um único desenho passa de 640 ms sem poder ser interrompido
   (`journalctl -k | grep "GPU HANG"`). O Chrome segue devolvendo quadros pretos e depois
   brancos, e o render termina com código 0. Aconteceu duas vezes, nos quadros das
   supergigantes vermelhas (5.244 e 5.400). Corrigido com desenho em blocos (12×8) mais a
   recuperação automática. Numa GPU forte os blocos custam quase nada; manter.
2. **Depois de uma queda, o Chrome bloqueia WebGL para a página.** Recarregar não basta;
   é preciso reabrir o navegador (já feito) com
   `--disable-domain-blocking-for-3d-apis --disable-gpu-process-crash-limit`.
3. **Render em paralelo não acelerou aqui**, porque o gargalo era a GPU, e dois Chromes
   disputando a placa aumentam o risco do item 1. Com GPU dedicada o gargalo deve passar
   para a captura PNG; vale medir com N = 2 ou 3 antes de decidir.
4. **Placas diferentes dão pixels um pouco diferentes.** Não reaproveitar `out/parts` nem
   emendar trechos de máquinas diferentes. Regerar `out/revisao/` na máquina nova **depois
   de olhar os quadros**, porque o validador compara o vídeo com eles:
   `node render.mjs --geom out/revisao/geom.json` e depois
   `node render.mjs --stills <quadros do geom.json> --outdir out/revisao --preview 960`.
5. **Fotos ampliadas durante a viagem viram borrão.** Corpos `image` só aparecem perto
   da escala final (entre 1,15 e 1,9 vezes o raio de foco). Não mexer sem olhar quadros
   de transição.
6. **Licenças.** Fotos do 67P da ESA são CC BY-SA (obrigariam o vídeo à mesma licença):
   usar o modelo 3D do PDS. Mapas de Björn Jónsson (Netuno, Saturno): crédito obrigatório
   e os arquivos não podem ser redistribuídos.

7. **Memória de vídeo (RTX 3050, 6 GB).** Um processo em 4K usa até 4,4 GB; dois esgotam a placa
   e o driver derruba o contexto WebGL (kernel: `NVRM ... Out of memory`). A cada recuperação o
   processo reabre o Chrome e pede mais memória, falhando no mesmo ponto. Em 4K, um processo
   só; em 1440p e 1080p cabem dois. Ao matar um render, matar também o Chrome que ele abriu
   (`pstree -p <pid>`): um navegador órfão segurou 2,6 GB.
8. **Validador e emendas.** `tools/validar_video.py` acusa "salto de brilho" em toda emenda
   entre janelas diferentes; validar cada trecho contínuo separadamente.

## 6. Roteiro para aplicar ajustes

1. Ouvir os ajustes; se mudarem corpos ou tempos, regerar a lista
   (`node render.mjs --list`, `tools/gerar_docs.py`) e **mostrar ao usuário antes de renderizar**.
2. Editar `src/data.js` (dados e textos) ou `src/main.js` / `src/shaders.js` (visual).
3. Conferir com quadros avulsos e folha de contato:
   `.venv/bin/python -I tools/grade.py out/folha.jpg 6 640 out/stills/*.jpg`.
4. Se mudou tamanho ou composição: `.venv/bin/python -I tools/verificar_escala.py`
   (lê `out/revisao/geom.json`; na v1, 49 bordas com erro médio de 0,05 px).
5. Render completo em segundo plano, com `timeout`:
   `tools/render_all.sh out/comparacao-tamanhos_completo-v2.mp4 1 assets/audio/etapa1_ambient.wav`.
6. `tools/validar_video.py`, conferir áudio e, se possível, **assistir**.
7. Entregar vídeo, `docs/DADOS.md` atualizado e a lista de limitações.

## 7. Limitações conhecidas da v1 (candidatas a ajuste)

- De 3:47 a 4:10 as paradas da Grande Nuvem, Via Láctea, Andrômeda e IC 1101 ficam 2 a
  4 s quase sem movimento, porque são fotos.
- Cartões ficam 6 a 7 s na tela; os mais longos podem não dar tempo de ler.
- Artísticos ou simulados: os três exoplanetas, as estrelas além do Sol, a estrela de
  nêutrons, as nuvens de Vênus, a Nuvem de Oort, a Via Láctea vista de fora.
- 67P em cor uniforme, sem coma nem cauda. Mercúrio e Plutão com cor atenuada de mosaico
  realçado; Marte com verde sintético; Vesta e Ceres em cinza; Andrômeda em ultravioleta.
- Escala das fotos de Dimorphos, Bennu e Eros com cerca de ±5%.
- JADES-GS-z14-0: a mancha é maior que a galáxia (limite do telescópio); há um círculo
  tracejado no tamanho real.
- Hipergigantes com borda difusa (1 a 4 px a menos); halo da Terra soma 1,4 px.
- Laniakea e Quipu com posições por desvio para o vermelho e fronteira aproximada; a
  foto de Virgem cobre cerca de 8% do aglomerado e não inclui M87.
- Vídeo em 8 bits: pode haver faixas nos degradês escuros.
- A trilha de 43 s se repete 8 vezes.
- Com GPU melhor passam a ser viáveis: superamostragem maior (`ss=3`), 4K, 60 fps,
  e iterar visual muito mais rápido.

Corpos que ficaram de fora, por ordem de prioridade: Sirius B, Titã, Antares,
Porphyrion, Arcturus, Grande Muralha Hércules–Corona Borealis (cada um soma ≈ 6,5 s).

## 8. Sobre a sessão anterior

`docs/sessao/` guarda o pedido original, uma cópia da memória do Claude e a transcrição
completa da sessão (`.jsonl`, 40 MB, contém a conversa inteira; não publicar). Para
tentar retomar a própria conversa na máquina nova, copiar o `.jsonl` para
`~/.claude/projects/<pasta do projeto com / trocado por ->/` e usar `claude --resume`;
isso depende de o caminho do projeto ser o mesmo e não foi testado. O caminho garantido
é abrir uma sessão nova nesta pasta: `.claude/CLAUDE.md` carrega sozinho e aponta para cá.
