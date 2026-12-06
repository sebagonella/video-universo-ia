# Entrega da v2 (2026-12-05)

## Arquivos

| O quê | Onde |
|---|---|
| Vídeo final | `out/comparacao-tamanhos_completo-v2.mp4` (7:20, 2560 × 1440, 60 quadros por segundo, H.264 CRF 15, áudio AAC 256 kbps, 952 MB) |
| Prévia leve, só para olhar no celular | `out/v2/final_previa_celular_720p.mp4` (720p, 29 MB; estrelas e texturas finas borradas pela compressão) |
| Trilha | `out/v2/audio/trilha_v2_m.wav` (composta por `tools/trilha.py`) |
| Tabela de dados, fontes e licenças | `docs/DADOS.md` |
| Lista de corpos com os tempos | `docs/LISTA-etapa2.md` |
| Folhas de contato (um quadro a cada 2 s) | `out/v2/final_folha_1.jpg` a `final_folha_4.jpg` |

## Como foi conferido

- **Render:** vídeo inteiro numa única placa (RTX 3050), em dois processos de 1440p. Os logs não trazem nenhum aviso de contexto perdido nem falha de captura.
- **`tools/validar_video.py`:** 26.402 quadros, sem nenhum quadro preto ou branco. O brilho médio vai de 16,0 a 111,6, e a maior variação entre quadros vizinhos é 1,43. Os 42 quadros de revisão foram gerados de novo nesta placa (`out/revisao/`; os da v1 estão em `out/revisao_v1/`). A maior diferença média para eles é 1,97, abaixo do limite de 8. Resultado: "sem problemas".
- **Diferença entre quadros vizinhos no vídeo inteiro:** não há corte nem salto. A maior diferença (17, de 0 a 255) fica nas passagens rápidas pela teia cósmica (5:53 a 5:57). Lá a textura fina se move depressa, mas sem descontinuidade.
- **Escala (`tools/verificar_escala.py`):** 49 bordas medidas, desvio médio de +0,16 px. As exceções são esperadas: Terra +1,7 px pelo halo da atmosfera, Sol +2,1 px pela cromosfera, VY CMa −1,5 px e Stephenson 2-18 −3,2 px pelas bordas difusas.
- **Visual:** folha de contato com um quadro a cada 2 s, comparada com os testes aprovados.
- **Assistido:** o usuário assistiu ao vídeo final inteiro, com som, em 2026-12-05, antes de publicá-lo no YouTube.
- **Trilha:** ouvida pelo usuário nessa sessão e conferida por medição (−16 LUFS, pico −1,2 dBFS).

## Publicação

- YouTube: https://youtu.be/wFS_zfciv6o (licença padrão do YouTube).
- Código e documentação: https://github.com/sebagonella/video-universo-ia (MIT; sem `assets/` nem `out/`, ver o README).
- Descrição para o YouTube em `out/youtube/descricao.txt` (2026-12-05): 12 capítulos agrupados (o YouTube exige pelo menos 10 s por capítulo, e cada corpo fica ~7 s), o que está e o que não está em escala, como foi feito, e os créditos de imagens e dados, inclusive os de CC BY 4.0 e o do HYG 4.1.

## Limitações

**Escala e posições**
- Na fila de corpos, o espaçamento entre eles, o brilho e a velocidade de rotação estão fora de escala, com aviso fixo na tela. Os tamanhos lado a lado são reais.
- No mergulho, posições e tamanhos são reais; brilho e rotação, não.
- Andrômeda ao lado da Via Láctea aparece ~1,4 a 1,5 vez maior; pela medida do cartão seriam 1,7. Para chegar a 1,7, o halo fraco teria de ser realçado de forma artificial.

**Simulações e concepções artísticas (todas rotuladas no cartão ou no aviso da tela)**
- Superfícies de todas as estrelas, exoplanetas, Vênus, estrela de nêutrons (os feixes são ilustração), nuvem de Oort, JADES-GS-z14-0 e Via Láctea vista de fora.
- Simulações: Omega Centauri, IC 1101 e a teia cósmica (espuma de Voronoi, não uma simulação física).
- No mergulho, as estrelas além do raio em que o catálogo é completo.
- Sol: granulação 5 a 10 vezes maior que a real, para aparecer; manchas e proeminências ilustrativas.
- Dimorphos: a sonda viu só ~1/3 da superfície; o resto é forma estimada.
- Asteroides e cometa: cor e relevo fino simulados.
- Bennu: modelo com ~3 m de detalhe. Existe um de 0,8 m (NASA SVS 5069), mas não consegui baixá-lo daqui.
- Andrômeda: o mosaico do Hubble cobre só a faixa central; as bordas foram completadas por simetria.
- Terra:
  - nuvens de um único dia (deslizam, não se formam);
  - relevo realçado 2×;
  - atmosfera calculada com espalhamento simples.
- Galáxias e aglomerados giram muito mais rápido que o real.

**Dados**
- Galáxias dos diagramas: o diâmetro é estimado pela luminosidade, exceto Via Láctea, Andrômeda, Triângulo e as Nuvens de Magalhães.
- Laniakea: posições sem correção de velocidades peculiares, contorno circular aproximado e sem as linhas de fluxo até o Grande Atrator.
- Valores incertos ou disputados (Betelgeuse, Stephenson 2-18, K2-18 b, Laniakea etc.): lista em `docs/DADOS.md`.

**Imagem**
- Universo inteiro na tela: a teia fica fina demais e vira grão; os filamentos aparecem na chegada.
- Mergulho:
  - trechos quase vazios (≈ 6:05–6:10 e 6:50–6:56) pela escala real;
  - a Via Láctea fica um pouco borrada perto de 6:15, no limite da resolução da imagem.
- O Sol continua visível como ponto depois de "já é menor que um pixel": é o brilho, não o tamanho.
- Na chegada a Aldebaran (× 26), a estrela passa por trás da ponta direita da régua por ~2 s.
- Não feito: faixas de Júpiter e Saturno girando em velocidades diferentes.

**Áudio**
- O fade de encerramento de 5:44–5:51, aprovado no teste 8, saiu porque o vídeo continua no mergulho.
- O volume da parte aprovada ficou 0,3 dB mais baixo, o que é inaudível.

## Licença do catálogo de estrelas (decidida em 2026-12-05)

O mergulho usa o catálogo HYG 4.1 (astronexus.com), com licença **CC BY-SA 4.0**. Ela pede crédito e, para obras adaptadas, a mesma licença.

**Decisão do usuário:** manter o HYG, com crédito, e publicar o vídeo com a licença padrão do YouTube.

Por quê:
- O vídeo usa só posições, brilhos e cores de estrelas. São fatos, e fatos não têm proteção de direito autoral (no Brasil, art. 8º da Lei 9.610).
- Na CC BY-SA 4.0, o direito sobre a base de dados (seção 4) só faz de outra **base de dados** com parte substancial do conteúdo um material adaptado. Um vídeo não é uma base de dados.
- O próprio HYG compila catálogos públicos (Hipparcos, Yale, Gliese).

Risco que fica: é uma leitura do texto da licença, não um parecer jurídico. Se um dia for preciso eliminar a dúvida sem liberar o vídeo, a saída é trocar o HYG pelo Hipparcos e pelo Gliese (CDS/VizieR) e renderizar de novo só o trecho de 5:51 em diante, na mesma placa.

Alternativas descartadas:
- Publicar o vídeo como CC BY-SA 4.0: eliminaria a dúvida, mas liberaria reuso comercial e reupload por qualquer pessoa, sem volta. Também deixaria em zona cinzenta os mapas de Björn Jónsson, cedidos sem permissão de redistribuir.
- Publicar como CC BY 4.0, a opção livre do YouTube: seria incompatível com o HYG se o vídeo contasse como adaptação.

Créditos obrigatórios (CC BY 4.0 e HYG) estão na descrição do YouTube (`out/youtube/descricao.txt`).
