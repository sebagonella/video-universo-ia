# Plano da versão 2 (aprovado em 2026-12-04)

Escrito em 2026-12-04, na máquina nova (notebook com NVIDIA RTX 3050 6 GB + Intel integrada),
depois da avaliação da v1 pelo usuário. Nada foi alterado no código ainda.

## Avaliação do usuário sobre a v1 (resumo fiel)

- O vídeo de teste (etapa 1) ficou melhor: os corpos se movimentam e parecem mais reais.
- Na v1 completa os corpos ficam estáticos e o realismo ficou muito aquém do objetivo.
- Galáxias, grandes estruturas e universo observável ficaram grosseiros e artificiais.
- O objetivo principal é dar a quem assiste a noção da imensidão do espaço: as proporções
  entre um corpo e o seguinte devem deixar clara a diferença, do menor ao universo observável.
- O áudio fica repetindo; a ideia é que ele evolua do início ao fim do vídeo.
- Busca: máximo realismo, movimento fluido, corpos em movimento durante a apresentação,
  imagem fina nas galáxias.

## Diagnóstico (medido, não suposto)

### Por que a v1 parece parada
- **A câmera para por completo em cada corpo.** São 42 paradas de 4,3 s (5 s na primeira,
  7 s na última): 184 dos 290 s do vídeo, ou 63%, com a câmera imóvel. O ciclo
  "zoom, para, zoom, para" repetido 42 vezes dá a sensação de apresentação de slides.
- **14 dos 42 corpos não têm movimento próprio**: 9 são fotos planas (Dimorphos, Bennu, Eros,
  Omega Centauri, JADES, Grande Nuvem, Via Láctea, Andrômeda, IC 1101) e 5 são nuvens de pontos
  que giram 0,7 a 1,1 grau por segundo (Oort, Grupo Local, Virgem, Laniakea, Quipu).
  Os primeiros 35 s do vídeo são só fotos imóveis.
- **A rotação dos rochosos é imperceptível.** Lua 0,9°/s, Mercúrio 1°/s, Plutão 1,6°/s: no
  equador isso dá cerca de 4 a 7 pixels por segundo. Júpiter (7,2°/s, 34 px/s) é o único que
  gira de forma visível, e ele estava no vídeo de teste, junto com a Terra com nuvens e o Sol.
- **As superfícies das estrelas quase não mudam** (animação de convecção com velocidade 0,012
  a 0,05 no shader).
- **As fotos "surgem do nada"**: só aparecem quando chegam perto da escala final (entre 1,9 e
  1,15 vezes o tamanho de parada), para não virar borrão. Durante a viagem a galáxia materializa.

### Por que galáxias e estruturas ficaram grosseiras
- JADES-GS-z14-0 é uma mancha vermelha maior que a própria galáxia (limite do telescópio).
- Andrômeda está em ultravioleta (GALEX), azul artificial. O mosaico em luz visível do Hubble
  (2025, `assets/raw/s2/m31_hubble_heic2501a_pub10k.tif`) foi baixado e não foi usado.
- IC 1101 tem estrelas da nossa galáxia na frente, com halos coloridos.
- Grupo Local, Virgem, Laniakea e Quipu são pontos esparsos num fundo preto, sem volume,
  sem filamentos e sem forma de galáxia.
- O universo observável é uma esfera com o mapa da radiação de fundo na paleta azul, verde e
  vermelha de gráfico científico: parece um globo, não o céu.

### Áudio
- `etapa1_ambient.wav` tem 43 s e foi gerado por código para o teste de 6 corpos: um "drone"
  grave que ganha um tom novo a cada 6 s, mais ou menos. Toda a energia fica abaixo de 1,5 kHz.
- Na v1 ele foi repetido 8 vezes com emenda de 5 s, então "recomeça" a cada 38 s.

### Máquina nova (testado em 2026-12-04)
- GPU: NVIDIA GeForce RTX 3050 6 GB Laptop + Intel Raptor Lake integrada (híbrida).
- O `render.mjs` atual (`--use-angle=gl`) **não abre WebGL2** aqui.
- `--use-angle=vulkan` com descarregamento PRIME usa a RTX, mas devolve **quadros pretos**
  (só o texto HTML aparece), sem erro.
- **Funciona:** `--use-angle=gl-egl` com
  `__EGL_VENDOR_LIBRARY_FILENAMES=/usr/share/glvnd/egl_vendor.d/10_nvidia.json`.
  O Chrome relata `NVIDIA GeForce RTX 3050 6GB Laptop GPU/PCIe/SSE2, OpenGL ES 3.2` e os
  quadros 2000, 5285 e 7057 saíram corretos. Custo medido: 0,1 a 0,22 s por quadro
  (superamostragem 2), dominado pela captura PNG. Na máquina antiga passava de 1 s.
- Fonte Lato **não instalada** (o texto sai em outra fonte e muda de largura).
- `.venv` copiado da outra máquina está quebrado (aponta para um Python que não existe).
- Node 22 (a máquina antiga tinha 24), Chrome 158, ffmpeg 6.1, Python 3.12, 141 GB livres.

## Objetivos da v2 (critérios de aceite)

1. Nada fica parado: a câmera está sempre em movimento e todo corpo tem movimento próprio visível.
2. A proporção entre corpos lado a lado continua exata, medida como na v1 (`verificar_escala.py`).
3. Galáxias e estruturas com aparência fina e tridimensional, sem surgir do nada.
4. A sensação de imensidão é o centro: cada salto de escala precisa ser sentido.
5. Trilha sonora que evolui do começo ao fim, sincronizada com a imagem.
6. Toda simulação ou concepção artística continua rotulada no cartão; todo número tem fonte.

## Plano em fases

Cada fase termina com um trecho curto de teste (20 a 30 s) para avaliação antes de seguir.

### Fase 0: preparar a máquina
- `render.mjs`: trocar para EGL da NVIDIA e **abortar se a GPU não for a NVIDIA**.
- Instalar Lato (`sudo apt install fonts-lato`, precisa do usuário) e recriar o `.venv`.
- Medir o custo por quadro com `--time`; regerar `out/revisao/` só no fim (nova GPU).

### Fase 1: câmera contínua e ritmo
- Trocar "viagem + parada" por uma curva de escala contínua: a escala cresce o vídeo inteiro,
  desacelera perto de cada corpo (sem nunca zerar) e acelera entre eles, com velocidade suave
  (sem trancos). Na "parada" a câmera segue com leve aproximação e deriva lateral.
- 60 quadros por segundo e desfoque de movimento nos zooms rápidos (vários subquadros por quadro).
- Redistribuir o tempo: mais tempo nos grandes saltos (Sol → Aldebaran, × 26; hipergigantes →
  órbita de Netuno; Oort → Omega Centauri; Via Láctea → Grupo Local; Quipu → universo),
  menos entre corpos de tamanho parecido (Mercúrio e Ganimedes, Netuno e Urano).
- A comparação continua em projeção paralela, que garante a proporção exata.

### Fase 2: corpos vivos (Sistema Solar e estrelas)
- Rotação perceptível para todos (mesma velocidade aparente na tela, em torno de 15 a 25 px/s no
  equador), mantendo o aviso de que a rotação está fora de escala.
- Asteroides em 3D real girando: Dimorphos e Bennu (malhas já prontas em `assets/mesh` e não
  usadas) e Eros (modelo NEAR em `assets/raw/s2`), no lugar das fotos planas.
- Atmosferas com brilho de borda (Terra, Vênus, Marte, gigantes), nuvens da Terra em movimento,
  faixas de Júpiter e Saturno com rotação diferencial, sombras entre Saturno e os anéis.
- Estrelas que "fervem": granulação e células de convecção evoluindo de forma visível; no Sol,
  cromosfera e proeminências na borda; supergigantes vermelhas com células grandes e envelope
  difuso. Estrela de nêutrons com feixes do pulsar girando e lente gravitacional (artística).
- Órbita de Netuno com os planetas andando nas órbitas (tempo acelerado, com aviso).
- Nuvem de Oort como volume 3D girando, com profundidade.

### Fase 3: galáxias refeitas
- Princípio: objetos 3D que existem em qualquer escala e giram devagar, no lugar de fotos que
  aparecem no fim. Foto real usada como textura ou referência de cor onde existir.
- Omega Centauri: aglomerado 3D de 1 a 2 milhões de estrelas (perfil de King, cores de estrelas
  reais), calibrado pela foto do ESO e rotulado como simulação.
- JADES-GS-z14-0: galáxia jovem compacta no tamanho medido (artística) e, ao lado, a foto real
  do JWST em destaque; sai a mancha vermelha.
- Grande Nuvem: foto real limpa sobre disco inclinado, com profundidade.
- Via Láctea: galáxia 3D (disco, barra, braços em espiral, poeira, bojo) com detalhe fino,
  calibrada pelo mapa de R. Hurt (já era concepção artística).
- Andrômeda: mosaico em luz visível do Hubble no lugar do ultravioleta, em disco inclinado.
- IC 1101: elíptica 3D (perfil de Sérsic) calibrada pela foto, sem as estrelas de primeiro plano.

### Fase 4: grandes estruturas e universo observável
- Galáxias desenhadas como pequenas galáxias (forma e cor por tipo), não como pontos.
- Teia cósmica gerada por simulação física simples (aproximação de Zel'dovich sobre um campo
  inicial com o espectro de potência do modelo cosmológico padrão), ancorada nas posições
  reais do 2MRS perto de nós (Grupo Local, Virgem, Laniakea, Quipu) e simulada além, rotulada.
- Laniakea com linhas de fluxo para o Grande Atrator, se os dados públicos de velocidade
  (Cosmicflows) estiverem disponíveis; ainda não conferido.
- Universo observável: a teia cósmica preenchendo uma esfera vista de fora, com a radiação de
  fundo como casca tênue em cores discretas e "você está aqui" no centro; afastamento lento no fim.

### Fase 5: noção de imensidão na tela
- Régua de potências de dez discreta na base (de 100 m a 93 bilhões de anos-luz), com um
  marcador que anda conforme a escala.
- Fator do salto durante a viagem ("× 26").
- A Terra como referência: marcador que acompanha até ela virar menos de um pixel.
- Corpos anteriores encolhem até ponto e somem aos poucos, sem corte.
- Opcional: 3 ou 4 frases curtas em marcos (por exemplo, quando o Sol vira um ponto).

### Fase 6: trilha sonora que evolui
- Recomendado: compor por código uma trilha nova de duração exata, no mesmo universo sonoro do
  `etapa1_ambient.wav` (drone e tons), sincronizada com a linha do tempo: cada chegada a um
  corpo acrescenta ou muda uma nota; cada categoria muda harmonia e timbre; graves mais fundos
  e reverberação maior conforme a escala cresce; clímax no universo observável e resolução no
  fim. Sem questão de direitos, porque é gerada aqui. O áudio é entregue antes, para aprovação.
- Alternativa: o usuário escolhe uma trilha livre de direitos e ela é editada no tempo do vídeo.

### Fase 7: render final e validação
- Lista de corpos com o tempo de cada um, para o ok do usuário (regra do projeto).
- Render completo nesta máquina, sem misturar GPUs; depois `validar_video.py`, folha de
  contato, `verificar_escala.py`, ouvir o áudio e assistir ao vídeo inteiro.
- Entrega: vídeo, `docs/DADOS.md` atualizado e lista de limitações.

## O que não dá, ou tem limite
- Não existe imagem real da superfície de outras estrelas, de exoplanetas, da Via Láctea vista
  de fora nem da teia cósmica inteira: serão simulações rotuladas.
- Renderização fotorrealista por traçado de caminhos (Blender Cycles) na RTX 3050 levaria dias
  para 9 a 18 mil quadros e exigiria reescrever o projeto. A proposta usa shaders com volume
  (ray marching) no WebGL, que dão detalhe e profundidade mas não são física de luz completa.
- Uma câmera em perspectiva que gira em volta dos corpos quebraria a proporção exata lado a lado.
  A comparação segue em projeção paralela; o 3D aparece nos objetos, na rotação e no fundo.
- Rotação, espaçamento e brilho continuam fora de escala (aviso fixo na tela).

## Decisões do usuário (2026-12-04; texto literal em `docs/sessao/PEDIDO-ORIGINAL.md`)
1. **Duração:** pode passar de 5 min para dar tempo aos grandes saltos.
2. **Formato:** 60 fps. Resolução final **1440p** (2560×1440), trocada do 4K pelo usuário depois da
   comparação de 2026-12-04 (4K levaria de 6 a 10 h e só cabe um processo na placa); trechos de teste em 1080p.
3. **Simulações 3D** no lugar de fotos planas: sim, desde que a qualidade seja superior à da foto
   (leitura de "quantidade" como "qualidade", confirmada pelo usuário em 2026-12-04).
4. **Trilha:** composta por código, evolutiva, com tom dramático e surpreendente.
5. **Elementos de imensidão na tela:** sim (régua, fator do salto, referência da Terra, frases curtas).
6. **Referência:** o vídeo youtu.be/Wk7-IDzwmY4 é só referência. O ritmo dele é bom e passa a noção
   de proporção; a nossa régua é maior e a animação deve ser mais realista e fluida, construindo
   ao longo do vídeo a imensidão do universo e tamanhos muitas vezes inimagináveis.

### Fase 7 (proposta de 2026-12-05, aguardando decisões): o retorno à Terra
Pedido do usuário depois do teste 9: no fim, mergulhar em "Você está aqui" até a Terra ocupando a tela, girando,
com atmosfera, nuvens, lado noturno, oceanos e continentes, com os corpos crescendo e saindo pelas laterais.
- Zoom contínuo em projeção paralela (como em *Powers of Ten*), centrado no nosso ponto: ≈ 23 potências de dez.
- Camadas encaixadas, cada uma na posição real em relação a nós: teia cósmica (simulação) → Laniakea (2MRS, Virgem
  passa ao lado) → Grupo Local (Andrômeda e Triângulo passam) → Via Láctea (desenho; mergulho no braço de Órion, a
  26 mil anos-luz do centro) → estrelas vizinhas reais → Nuvem de Oort → órbitas (o Sol passa ao lado, o alvo é a
  Terra) → Lua passa ao lado → Terra.
- Terra nova: Blue Marble NG 21.600 px com relevo e batimetria, máscara de oceano com reflexo do Sol, nuvens 8K com
  sombra, Black Marble 13.500 px no lado noturno, atmosfera com espalhamento físico (Rayleigh + Mie).
- Duração estimada: +1 min 20 s a 1 min 40 s (vídeo ≈ 7 min 15 s a 7 min 30 s). Trilha ganha um movimento de volta.
