# MANIFEST-A — arquivos da parte A (Sistema Solar)

Baixados e conferidos em 2026-11-23 por `tools/fetch_s2_A.sh`. Cada arquivo foi verificado com `file` e aberto com Pillow (imagens) ou lido como texto (malhas). Nenhum precisou do Wayback Machine: todas as URLs abaixo são as originais.

Convenções:

- **Projeção**: todos os mapas são cilíndricos simples (equirretangulares), 360° × 180°, norte para cima.
- **Longitude**: "centro 0°E" quer dizer que a longitude 0° está no meio da imagem e ±180° nas bordas; "centro 180°E" quer dizer 0° na borda esquerda e 180° no meio. Em todos os GeoTIFF da USGS a longitude leste cresce para a direita, mesmo quando o catálogo descreve o corpo com longitude oeste positiva. Os valores vêm das chaves GeoTIFF do próprio arquivo (`ProjCenterLong`) e do campo "Longitude Direction" da página do produto.
- **Malhas**: vértices, faces, caixa envolvente e volume foram calculados aqui com um script Python (leitura de texto, NumPy). A unidade foi conferida comparando o volume e as extensões com os valores publicados.

## 1. Mapas globais

| Arquivo local | URL de origem | Pixels | Longitude | Licença | Crédito |
|---|---|---|---|---|---|
| `mercury_messenger_color_665m_v3_usgs.tif` | https://planetarymaps.usgs.gov/mosaic/Mercury_MESSENGER_ClrMosaic_global_665m_v3.tif | 23054 × 11527, RGB 8 bits, 798 MB | centro 0°E, leste positivo | domínio público; "please cite authors" | MESSENGER Team; Arizona State University; USGS Astrogeology (como na página do produto). Crédito usual da missão, não conferido na página: NASA/Johns Hopkins APL/Carnegie Institution of Washington |
| `venus_magellan_c3mdir_colorized_4641m_usgs.tif` | https://planetarymaps.usgs.gov/mosaic/Venus_Magellan_C3-MDIR_Colorized_Global_Mosaic_4641m.tif | 8192 × 4096, RGB, 101 MB | centro 0°E, leste positivo | domínio público, sem restrição | NASA/JPL (Magellan); USGS Astrogeology |
| `venus_atmosphere_4k_sss.jpg` | https://www.solarsystemscope.com/textures/download/4k_venus_atmosphere.jpg | 4096 × 2048, RGB | arbitrária (nuvens) | CC BY 4.0 | Solar System Scope (solarsystemscope.com) |
| `venus_clouds_bjj_1800.jpg` | https://bjj.mmedia.is/data/venus/venus.jpg | 1800 × 900, RGB | arbitrária (0–360°) | uso livre com crédito | Björn Jónsson (imagens da sonda Galileo, NASA, 1990) |
| `mars_viking_color_925m_usgs.tif` | https://planetarymaps.usgs.gov/mosaic/Mars_Viking_ClrMosaic_global_925m.tif | 23059 × 11530, RGB, 798 MB | centro 0°E, leste positivo | domínio público, sem restrição | NASA/JPL (Viking Orbiter); USGS Astrogeology |
| `ganymede_voyager_galileo_color_1435m_usgs.tif` | https://planetarymaps.usgs.gov/mosaic/Ganymede_Voyager_GalileoSSI_Global_ClrMosaic_1435m.tif | 11520 × 5760, RGB, 199 MB | centro 180°; borda esquerda 0°E (= 360°O); catálogo: oeste positivo | domínio público, sem restrição | NASA/JPL (Voyager, Galileo SSI); USGS Astrogeology |
| `titan_iss_global_4km_usgs.tif` | https://planetarymaps.usgs.gov/mosaic/Titan_ISS_P19658_Mosaic_Global_4km.tif | 4040 × 2020, cinza, 8 MB | centro 180°; borda esquerda 0°E (= 360°O) | produto NASA (PIA19658); página do produto na USGS não localizada | NASA/JPL-Caltech/Space Science Institute (Cassini ISS, 938 nm) |
| `ceres_dawn_fc_global_20ppd_usgs.tif` | https://planetarymaps.usgs.gov/mosaic/Ceres_Dawn_FC_DLR_global_20ppd_Oct2015.tif | 7383 × 3691, cinza, 27 MB | centro 180°E, leste positivo | sem restrição de acesso; "please cite authors" | NASA/JPL-Caltech/UCLA/MPS/DLR/IDA (Dawn FC) |
| `vesta_dawn_fc_hamo_global_74ppd_usgs.tif` | https://planetarymaps.usgs.gov/mosaic/Vesta_Dawn_FC_HAMO_Mosaic_Global_74ppd.tif | 26704 × 13352, cinza, 357 MB | centro 0°E, leste positivo, sistema Claudia Double Prime (IAU) | sem restrição de acesso; "please cite authors" | NASA/JPL-Caltech/UCLA/MPS/DLR/IDA (Dawn FC) |
| `pluto_newhorizons_global_300m_usgs.tif` | https://planetarymaps.usgs.gov/mosaic/Pluto_NewHorizons_Global_Mosaic_300m_Jul2017_8bit.tif | 24888 × 12444, cinza, 310 MB | centro 180°E, leste positivo | sem restrição de acesso; "please cite authors" | NASA/Johns Hopkins APL/Southwest Research Institute (New Horizons LORRI e MVIC) |
| `pluto_color_PIA11707.jpg` | https://images-assets.nasa.gov/image/PIA11707/PIA11707~orig.jpg | 5926 × 2963, RGB | Sputnik Planitia no centro (≈ 180°E); não documentada em números | NASA (uso livre com crédito) | NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute |
| `saturn_4096_sss.jpg` | https://www.solarsystemscope.com/textures/download/8k_saturn.jpg | 4096 × 2048, RGB (o nome "8k" do site não corresponde ao tamanho) | arbitrária | CC BY 4.0 | Solar System Scope |
| `saturn_bjj_2880.jpg` | https://bjj.mmedia.is/data/saturn/saturn.jpg | 2880 × 1440, RGB | 0° na borda esquerda; arbitrária; latitude planetográfica | uso livre com crédito | Björn Jónsson (Cassini, 2004, hemisfério sul; Voyager 2, hemisfério norte) |
| `uranus_2k_sss.jpg` | https://www.solarsystemscope.com/textures/download/2k_uranus.jpg | 2048 × 1024, RGB | arbitrária | CC BY 4.0 | Solar System Scope |
| `neptune_2k_sss.jpg` | https://www.solarsystemscope.com/textures/download/2k_neptune.jpg | 2048 × 1024, RGB | arbitrária | CC BY 4.0 | Solar System Scope |
| `neptune_bjj_1800.jpg` | https://bjj.mmedia.is/data/neptune/neptune.jpg | 1800 × 900, RGB | 0° na borda esquerda; arbitrária; latitude planetográfica | uso livre com crédito | Björn Jónsson (Voyager 2, agosto de 1989) |

Páginas de catálogo dos produtos da USGS (metadados e licença): `https://astrogeology.usgs.gov/search/map/<slug>`, com os slugs `mercury_messenger_mdis_global_color_mosaic_665m`, `venus_magellan_global_c3_mdir_synthetic_color_mosaic_4641m`, `mars_viking_global_color_mosaic_925m`, `ganymede_voyager_galileo_ssi_color_global_mosaic_1_4km`, `ceres_dawn_fc_global_mosaic_400m`, `vesta_dawn_fc_hamo_global_mosaic_60m`, `pluto_new_horizons_lorri_mvic_global_mosaic_300m`.

### Ressalvas dos mapas

- **Mercúrio.** Não é cor natural: os canais R, G, B são os filtros de 1000, 750 e 430 nm (o vermelho é infravermelho próximo). O resultado é mais azulado e contrastado do que o olho veria. Há pequenas falhas pretas sem dado.
- **Vênus.** Não existe mapa global em domínio público das nuvens em luz visível; no visível as nuvens quase não têm feições. Opções baixadas: (1) superfície por radar da Magellan com cor sintética, domínio público, que não é o que se vê de fora; (2) nuvens da Solar System Scope, 4k, CC BY 4.0, sem documentação de quais dados usou; (3) nuvens de Björn Jónsson, 1800 px, feitas de 21 imagens da Galileo em **ultravioleta** e depois coloridas, com a observação do autor de que a cor real seria quase branca com leve tom amarelado. Segundo ele, a esfera de nuvens deve ter raio de cerca de 6.115 km.
- **Marte.** O canal verde é sintético (média do vermelho e do violeta). Cobertura de 98% no vermelho e 95% no violeta; as calotas polares têm falhas.
- **Ganimedes.** Faixa preta sem dado no polo norte.
- **Titã.** O mapa mostra a superfície em infravermelho próximo (938 nm), em tons de cinza. A legenda da NASA (PIA19658) explica que a atmosfera densa espalha a luz e que o filtro de 938 nm foi usado para enxergar a superfície. Em luz visível só se vê a névoa alaranjada (descrição geral, não conferida em fonte primária nesta pesquisa); para aparência fiel, a cor deve vir de código e este mapa não deve ser apresentado como "foto".
- **Ceres e Vesta.** Só há mosaicos globais em tons de cinza em domínio público; os mapas coloridos da NASA (PIA20351, PIA19977) são em cor realçada ou em outra projeção. Os dois corpos são quase cinza a olho nu. Para Ceres, a versão de 140 m/pixel tem o link quebrado no catálogo; baixei a de 400 m/pixel, que já tem 7383 px de largura.
- **Plutão.** O mapa em cor (PIA11707) tem a parte sul em preto: não há dado dessa região no sobrevoo de 2015. O mosaico em cinza de 300 m tem a mesma falha.
- **Saturno, Urano, Netuno.** Não encontrei mapas globais em domínio público com resolução útil; os do repositório NASA-3D-Resources têm cerca de 1024 px e origem não documentada. As texturas da Solar System Scope declaram ser "baseadas em dados de elevação e imagem da NASA", sem detalhar. As de Björn Jónsson documentam as imagens usadas; a de Netuno tem a região ao norte de 50°N inventada por clonagem (a Voyager 2 não a viu). A textura de Netuno da Solar System Scope é azul-escura; um estudo de 2024 (Irwin et al., MNRAS) mostra que a cor real é azul-esverdeada clara, próxima da de Urano. A de Björn Jónsson é mais clara e mais próxima disso.

## 2. Anéis de Saturno

| Arquivo local | URL de origem | Conteúdo | Borda interna e raios | Licença | Crédito |
|---|---|---|---|---|---|
| `saturn_rings_bjj_color.txt` | https://bjj.mmedia.is/data/s_rings/sat_rings_color.txt | 13177 linhas, R G B de 0 a 1 | primeira linha = 74.510 km do centro; última = 140.390 km; passo de 5 km (documentado pelo autor) | uso livre com crédito | Björn Jónsson (cor de imagem da Cassini) |
| `saturn_rings_bjj_transparency.txt` | https://bjj.mmedia.is/data/s_rings/transparency.txt | 13177 valores de transparência (1 = vazio) | idem | idem | Björn Jónsson (ocultação estelar da Voyager PPS, PDS Ring-Moon Systems Node) |
| `saturn_rings_bjj_backscattered.txt` | https://bjj.mmedia.is/data/s_rings/backscattered.txt | 13177 valores de brilho, lado iluminado visto do lado do Sol | idem | idem | Björn Jónsson (Voyager 2) |
| `saturn_rings_bjj_forwardscattered.txt` | https://bjj.mmedia.is/data/s_rings/forwardscattered.txt | 13177 valores, luz espalhada para a frente (fase de 139°) | idem | idem | Björn Jónsson (Voyager 1) |
| `saturn_rings_bjj_unlitside.txt` | https://bjj.mmedia.is/data/s_rings/unlitside.txt | 13177 valores, lado não iluminado | idem | idem | Björn Jónsson (Voyager 1) |
| `saturn_rings_bjj_color.png`, `saturn_rings_bjj_transparency.png` | https://bjj.mmedia.is/data/s_rings/sat_ring_color.png e `transparency.png` | 1500 × 114 px, versões de baixa resolução | borda esquerda = 74.510 km; direita = 140.390 km | idem | Björn Jónsson |
| `saturn_ring_alpha_8192_sss.png` | https://www.solarsystemscope.com/textures/download/8k_saturn_ring_alpha.png | 8192 × 500, RGBA (cor e alfa), perfil radial na horizontal | borda esquerda = interna. Raios **não documentados**; ajuste meu: esquerda ≈ 69.260 km, direita ≈ 141.050 km, 8,76 km/pixel | CC BY 4.0 | Solar System Scope |

Conferência dos perfis de Björn Jónsson contra a ficha NSSDC: a transparência salta de 0,12 para 0,88 exatamente em 117.507 km (borda externa do anel B) e de 0,36 para 1,0 em 136.780 km (borda externa do anel A). Os perfis cobrem os anéis C, B, A e F; o anel D (66.900 a 74.510 km) fica de fora, e é quase invisível.

O ajuste da textura da Solar System Scope usou três feições do canal alfa: borda externa do B no pixel 5505, falha de Encke em 7339 e borda externa do A em 7704. Com isso, a borda interna do C cai no pixel 616 e a interna do B em 2592, onde o alfa de fato muda.

## 3. Modelos de forma (corpos irregulares)

Todas as coordenadas estão em **quilômetros**, com origem no centro de massa ou de figura.

| Arquivo local | URL de origem | Formato | Vértices / faces | Caixa envolvente (km) | Conferência da unidade | Licença e crédito |
|---|---|---|---|---|---|---|
| `dimorphos_g_0972mm_spc_obj_v004.obj` (+ `.xml`, rótulo PDS4) | https://pdssbn.astro.umd.edu/holdings/pds4-dart_shapemodel:data_derived_dimorphos_model_v004-v1.0/dimorphos_g_0972mm_spc_obj_0000n00000_v004.obj | OBJ | 98.306 / 196.608 | 0,1784 × 0,1693 × 0,1146 | o rótulo diz "units are kilometers"; diâmetro equivalente 0,1498 km contra 151 ± 5 m publicados | NASA PDS, domínio público. Barnouin, Daly, Ernst, Espiritu, Waller (2023), DART Shape Model Bundle. Crédito: NASA/Johns Hopkins APL |
| `dimorphos_g_0487mm_spc_obj_v004.obj` | mesma pasta, `dimorphos_g_0487mm_spc_obj_0000n00000_v004.obj` | OBJ | 393.218 / 786.432 | 0,1789 × 0,1694 × 0,1149 | idem (0,1498 km) | idem |
| `bennu_orex_sbn.obj` | https://sbn.psi.edu/pds/shape-models/files/bennu/orex/bennu.orex.obj | OBJ | 99.846 / 196.608 | 0,5629 × 0,5355 × 0,4978 | diâmetro equivalente 0,4899 km contra 484,44 m (SBDB); raio médio dos vértices 0,2446 km | NASA PDS Small Bodies Node, domínio público. Crédito: NASA/Goddard/University of Arizona. Versão do modelo não documentada na pasta |
| `67p_cg_spc_shap5_199k_cart.wrl` (+ `.lbl`, rótulo PDS3) | https://pdssbn.astro.umd.edu/holdings/ro-c-multi-5-67p-shape-v2.0/data/triplate/spc_lam_psi/shap5/cg_spc_shap5_199k_cart.wrl | VRML 2.0 | 99.729 / 199.452 | 5,039 × 3,708 × 3,274 | volume 18,756 km³ contra 18,7 km³ (ESA) | NASA PDS / ESA PSA, conjunto RO-C-MULTI-5-67P-SHAPE-V2.0. Citação do rótulo: Gaskell, Jorda, Capanna, Hviid, Gutierrez (2017). Crédito: ESA/Rosetta/MPS for OSIRIS Team; LAM; PSI. O rótulo não declara licença |
| `67p_cg_spc_shap5_384k_cart.wrl` | mesma pasta, `cg_spc_shap5_384k_cart.wrl` | VRML 2.0 | 191.997 / 383.988 | 5,041 × 3,710 × 3,275 | volume 18,758 km³ | idem |
| `67p_cg_spc_shap5_199k_cart.obj`, `67p_cg_spc_shap5_384k_cart.obj` | **derivados locais** dos dois `.wrl` (passo 4 do script) | OBJ | iguais aos `.wrl` | iguais | geometria inalterada, só troca de formato | idem |
| `67p_cg_mspcd_shap2_001m_cart.obj` | https://sbn.psi.edu/pds/shape-models/files/67P/cg_mspcd_shap2_001m_cart.obj | OBJ | 655.000 / 1.309.996 | 5,028 × 3,694 × 3,035 | volume 18,595 km³ | mesmo conjunto PDS, modelo SHAP2 (MSPCD, LAM), anterior ao SHAP5. A extensão em Z é menor (3,03 contra 3,27 km), sinal de cobertura incompleta de um dos polos; a documentação não foi conferida |
| `eros_gaskell_ver64q.obj` | https://sbn.psi.edu/pds/shape-models/files/eros/ver64q.tab.obj | OBJ | 25.350 / 49.151 | 32,66 × 16,88 × 11,96 | volume 2.506 km³ contra 2.503 ± 25 km³ (Yeomans et al. 2000) | NASA PDS Small Bodies Node, domínio público. Modelo de R. W. Gaskell a partir das imagens NEAR MSI. Crédito: NASA/JPL/JHUAPL |
| `eros_gaskell_ver512q.obj` | https://sbn.psi.edu/pds/shape-models/files/eros/ver512q.tab.obj | OBJ | 1.579.014 / 3.145.727 | 32,67 × 16,89 × 11,96 | volume 2.507 km³ | idem |

Maior corda medida em cada malha: Dimorphos 0,183 km; Bennu 0,574 km; 67P 5,19 km; Eros 32,8 km.

### Ressalvas dos modelos

- **Eros.** As versões intermediárias (196 mil e 786 mil faces) existem só em `sbnarchive.psi.edu`, que exige desafio de navegador e não foi acessado. Ficaram a de 49 mil faces, abaixo da meta, e a de 3,1 milhões, acima; a segunda pode ser reduzida na preparação.
- **67P.** O SHAP5 é o modelo do artigo de Jorda et al. 2016. Ele mede 5,0 km no eixo maior, contra 4,34 km da ficha da ESA; ver `docs/pesquisa/A-sistema-solar.md`.
- **Bennu.** A caixa (563 × 535 × 498 m) é maior que o elipsoide do SBDB (505 × 492 × 457 m) porque inclui a crista equatorial e os blocos.
- **Dimorphos.** O modelo cobre o corpo inteiro, mas a DART viu um único lado iluminado; segundo Daly et al. 2023, as extensões em X e Z vêm do contorno nas imagens e a extensão em Y foi limitada pela posição do terminador. O lado não visto tem menos detalhe real.
- Os arquivos OBJ da PSI trazem alguns vértices sem uso (o maior índice usado é menor que o número de vértices), o que não afeta a renderização.

## 4. Fotografias de sonda

| Arquivo local | URL de origem | Pixels | Data, distância e escala | Licença | Crédito |
|---|---|---|---|---|---|
| `dimorphos_draco_11s_before_impact.png` | https://www.nasa.gov/wp-content/uploads/2022/09/all_dimorphos_dart_0401930040_12262_01_iof_imagedisplay-final.png | 1041 × 1041, cinza | 26 de setembro de 2022, 11 s antes do impacto, a 68 km; última imagem com Dimorphos inteiro. Escala em m/pixel não documentada. A imagem está **espelhada** em relação à realidade (como no detector) | NASA (uso livre com crédito) | NASA/Johns Hopkins APL |
| `bennu_polycam_mosaic_20181202.png` | https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/b/bennu_dec10.png | 1024 × 968, RGBA | mosaico de 12 imagens da PolyCam, 2 de dezembro de 2018, a 24 km, fase de 50°. Versão reduzida: no original Bennu ocupa cerca de 1.500 px | NASA (uso livre com crédito) | NASA/Goddard/University of Arizona |
| `67p_navcam_20150314.jpg` | https://media.esa.int/legacy/web/images/esa_multimedia/images/2015/03/comet_on_14_march_2015_navcam/15315085-1-eng-GB/Comet_on_14_March_2015_NavCam.jpg | 878 × 863 | 14 de março de 2015, a 85,7 km; 7,3 m/pixel; campo de 6,4 × 6,3 km. Cometa inteiro, com jatos; recortada e processada para realçar a atividade | **CC BY-SA 3.0 IGO** | ESA/Rosetta/NAVCAM – CC BY-SA IGO 3.0 |
| `67p_navcam_20150131_mosaic.jpg` | https://media.esa.int/legacy/web/images/esa_multimedia/images/2015/02/comet_on_31_january_2015_navcam/15241934-1-eng-GB/Comet_on_31_January_2015_NavCam.jpg | 1919 × 1797 | 31 de janeiro de 2015, a 28,0 km; 2,4 m/pixel; mosaico de 4 imagens, 4,6 × 4,3 km. Mais detalhe, mas o cometa não cabe inteiro no quadro | **CC BY-SA 3.0 IGO** | ESA/Rosetta/NAVCAM – CC BY-SA IGO 3.0 |
| `eros_near_PIA02923.jpg` | https://images-assets.nasa.gov/image/PIA02923/PIA02923~orig.jpg | 760 × 838, cinza | 29 de fevereiro de 2000, de cerca de 200 km; mosaico de 6 imagens sobre o modelo de forma, vista do polo norte. Escala não documentada | NASA (uso livre com crédito) | NASA/JPL/JHUAPL |
| `eros_near_PIA02467.jpg` | https://images-assets.nasa.gov/image/PIA02467/PIA02467~orig.jpg | 1024 × 691, cinza | 14 de fevereiro de 2000, logo após a entrada em órbita; mosaico de 4 imagens. Escala não documentada | NASA (uso livre com crédito) | NASA/JPL/JHUAPL |

Páginas das imagens da ESA, com o texto da licença:
https://www.esa.int/ESA_Multimedia/Images/2015/03/Comet_on_14_March_2015_NavCam e https://www.esa.int/ESA_Multimedia/Images/2015/02/Comet_on_31_January_2015_NavCam

### Ressalvas das fotos

- **Licença da ESA.** As duas imagens da NAVCAM são CC BY-SA 3.0 IGO: exigem crédito à ESA, link para a licença, indicação de alterações, e que obras derivadas usem a mesma licença. Se uma dessas fotos aparecer no vídeo, essa condição passa a valer para o trecho ou, na leitura mais estrita, para o vídeo. O modelo 3D do PDS não tem essa condição. As imagens da câmera OSIRIS que consultei (por exemplo a de 3 de agosto de 2014) aparecem na página da ESA só com "ESA Standard Licence", sem o texto Creative Commons, e por isso não foram baixadas.
- **Bennu.** O mosaico em resolução total (Bennu com cerca de 1.500 px) não foi localizado; a página antiga da missão não abre mais.
- **Eros.** As duas imagens são as versões "orig" do Photojournal e são pequenas; não encontrei versão maior.
- **Dimorphos.** Como a foto está espelhada, ela precisa ser invertida na horizontal antes de qualquer comparação com o modelo 3D.

## 5. Créditos prontos para a tela final

- Mercúrio: NASA/Johns Hopkins APL/Carnegie Institution of Washington (crédito usual, conferir); USGS
- Vênus (radar): NASA/JPL; USGS — Vênus (nuvens): Solar System Scope, CC BY 4.0, ou Björn Jónsson
- Marte: NASA/JPL; USGS
- Ganimedes: NASA/JPL; USGS
- Titã: NASA/JPL-Caltech/Space Science Institute
- Ceres e Vesta: NASA/JPL-Caltech/UCLA/MPS/DLR/IDA
- Plutão: NASA/Johns Hopkins APL/Southwest Research Institute
- Saturno, Urano, Netuno: Solar System Scope (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/) ou Björn Jónsson
- Anéis de Saturno: Björn Jónsson (dados Voyager e Cassini, NASA) ou Solar System Scope (CC BY 4.0)
- Dimorphos: NASA/Johns Hopkins APL
- Bennu: NASA/Goddard/University of Arizona
- 67P: ESA/Rosetta/MPS for OSIRIS Team (modelo); ESA/Rosetta/NAVCAM – CC BY-SA IGO 3.0 (fotos)
- Eros: NASA/JPL/JHUAPL

Björn Jónsson pede crédito ("created by Björn Jónsson") e que cópias dos mapas não sejam publicadas em sites; usar no vídeo é permitido, mas os arquivos dele não devem ir para um repositório público.
