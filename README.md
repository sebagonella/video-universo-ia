# Do asteroide ao universo observável, em escala real

Vídeo de 7 min 20 s que compara o tamanho de 42 corpos celestes, do menor ao maior. Começa em Dimorphos, um asteroide de 151 m, e chega ao universo observável, com 93 bilhões de anos-luz. No fim, um mergulho contínuo volta até a Terra. Tudo é renderizado por código, quadro a quadro, e cada número tem fonte publicada.

▶️ **Assista no YouTube: https://youtu.be/wFS_zfciv6o**

[![Quadros do vídeo: Júpiter, Betelgeuse, Andrômeda e o universo observável](docs/img/amostra.jpg)](https://youtu.be/wFS_zfciv6o)

## O que está em escala

- **Escala real:** os corpos que aparecem lado a lado estão na proporção real de tamanho. A escala foi conferida medindo a borda dos corpos nos quadros (`tools/verificar_escala.py`): 49 bordas, desvio médio de +0,16 px.
- **Fora de escala, com aviso na tela:** o espaçamento entre os corpos, o brilho e a velocidade de rotação.
- **Rótulos:** cada ficha diz se a imagem é real, uma simulação ou uma concepção artística.
- **Documentação:**
  - Valores, incertezas e fontes: [`docs/DADOS.md`](docs/DADOS.md).
  - Como o vídeo foi conferido e a lista completa de limitações: [`docs/ENTREGA-v2.md`](docs/ENTREGA-v2.md).
  - Corpos com os tempos: [`docs/LISTA-etapa2.md`](docs/LISTA-etapa2.md).
  - Relatórios de pesquisa: [`docs/pesquisa/`](docs/pesquisa/).

## Como foi feito

| Parte | Ferramenta |
|---|---|
| Cena | Three.js r170 (WebGL2) com shaders GLSL próprios (`src/`) |
| Captura | Chrome headless controlado pelo puppeteer-core, quadro a quadro (`render.mjs`) |
| Montagem | ffmpeg (H.264, 2560 × 1440, 60 fps) |
| Texturas, catálogos e conferência | Python com numpy, pillow e scipy (`tools/`) |
| Trilha sonora | composta por código, sem amostras (`tools/trilha.py`) |

O projeto foi construído em conversa com o [Claude Code](https://claude.com/claude-code), o assistente de programação da Anthropic. O pedido original, palavra por palavra, com as decisões tomadas ao longo do caminho, está em [`docs/sessao/PEDIDO-ORIGINAL.md`](docs/sessao/PEDIDO-ORIGINAL.md). O plano da segunda versão está em [`docs/PLANO-v2.md`](docs/PLANO-v2.md), e as notas técnicas (máquina, GPU e armadilhas) em [`docs/CONTINUACAO.md`](docs/CONTINUACAO.md).

## Estrutura

```
src/          cena: dados dos corpos (data.js), câmera e linha do tempo (camera.js), shaders, estruturas 3D
render.mjs    renderizador quadro a quadro (Chrome headless + ffmpeg)
tools/        download, preparação de texturas/modelos/catálogos, trilha, validação e conferência de escala
docs/         dados e fontes, entrega, plano, pesquisa e a descrição publicada no YouTube
```

## O que não está no repositório

Os arquivos que o render lê (`assets/`, cerca de 4 GB) e os vídeos (`out/`) ficaram de fora, por três motivos:
- **Tamanho:** só esses dois diretórios somam mais de 10 GB.
- **Licença:** os mapas de Netuno e Saturno, de Björn Jónsson, são de uso livre com crédito, mas os arquivos não podem ser republicados. As estrelas do mergulho vêm do catálogo HYG 4.1, cuja licença (CC BY-SA 4.0) se estenderia aos arquivos derivados.
- **Regeneração:** tudo pode ser gerado de novo a partir das fontes originais.

## Como reproduzir

Requisitos: Node 22, Python 3 com `venv`, ffmpeg e Google Chrome. A v2 foi renderizada numa NVIDIA RTX 3050 (6 GB) pelo EGL. A seção 3 de [`docs/CONTINUACAO.md`](docs/CONTINUACAO.md) traz os detalhes de GPU e as armadilhas.

```bash
npm ci
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt

# 1. Baixar os originais para assets/raw/ (endereços e licenças nos MANIFEST de assets/raw/s2/)
tools/fetch_textures.sh && tools/fetch_s2_A.sh && tools/fetch_s2_C.sh
# Em assets/raw/s3/, baixar à mão: hygdata_v41.csv (HYG 4.1, astronexus.com), Blue Marble Next Generation
# de dezembro em 21600 × 10800 (NASA Visible Earth) e as imagens GEBCO 2008 de relevo e batimetria.

# 2. Preparar texturas, modelos 3D e catálogos para assets/tex, assets/mesh e assets/data
#    (scripts tools/prep_*.py, tools/compor_m31.py, tools/corrigir_marte.py; ver docs/CONTINUACAO.md)

# 3. Conferir a linha do tempo e renderizar
node tools/linha_do_tempo.mjs
node render.mjs --stills 114.5s,185.7s --outdir out/stills --preview 1280   # quadros avulsos
tools/render_all.sh out/video.mp4 2 out/v2/audio/trilha.wav                 # vídeo inteiro

# 4. Trilha sonora e validação
node tools/linha_do_tempo.mjs --json > out/v2/linha.json
.venv/bin/python -I tools/trilha.py out/v2/linha.json out/v2/audio/trilha.wav
.venv/bin/python -I tools/validar_video.py out/video.mp4
```

Aviso: a regeneração completa a partir de um clone limpo **não foi testada**. Alguns servidores da NASA estavam fora do ar quando os arquivos foram baixados, e os scripts usam cópias do Wayback Machine.

## Licenças e créditos

- **Código e textos deste repositório:** [MIT](LICENSE).
- **O vídeo e seus quadros**, inclusive `docs/img/amostra.jpg`: todos os direitos reservados (licença padrão do YouTube). A licença MIT não se aplica a eles.
- **Imagens, modelos 3D e catálogos de terceiros:** seguem as próprias licenças. A maior parte é da NASA, da ESA e do ESO, em domínio público ou CC BY 4.0. A lista completa, com a forma de crédito de cada um, está em [`docs/DADOS.md`](docs/DADOS.md) e na [descrição do vídeo](docs/youtube-descricao.md). Entre eles:
  - NASA/JPL, USGS e PDS: modelos e mapas do Sistema Solar;
  - NASA/ESA/B. Williams: Andrômeda, mosaico do Hubble, CC BY 4.0;
  - CTIO/NOIRLab: Grande Nuvem de Magalhães, CC BY 4.0;
  - NSF–DOE Vera C. Rubin Observatory/NOIRLab/SLAC/AURA: Virgem, CC BY 4.0;
  - Solar System Scope: Urano, CC BY 4.0;
  - Björn Jónsson: Netuno e Saturno;
  - 2MRS, McConnachie (2012) e Böhringer et al. (2025): posições das galáxias;
  - NASA/WMAP: radiação cósmica de fundo;
  - catálogo HYG 4.1, astronexus.com, CC BY-SA 4.0: estrelas do mergulho.
