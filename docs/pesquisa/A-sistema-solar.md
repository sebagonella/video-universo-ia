# Pesquisa A — corpos do Sistema Solar (etapa 2)

Conferido em 2026-11-23. Cada valor foi lido na página ou no arquivo citado; o endereço está na seção "Endereços das fontes".
"Calculado" significa derivado de valores da mesma tabela, sem fonte própria.
"NÃO CONFERIDO" significa que o valor não foi visto na fonte primária; o motivo está na lista do fim.

Abreviações das fontes:

- **JPL-P**: JPL SSD, parâmetros físicos dos planetas e planetas anões (cita Archinal et al. 2018 para os raios).
- **JPL-S**: JPL SSD, parâmetros físicos dos satélites.
- **HZ**: JPL Horizons, bloco de dados físicos do corpo.
- **SBDB**: JPL Small-Body Database (API), com a referência que o próprio banco cita.
- **PCK**: núcleo SPICE `pck00011.tpc` da NAIF/JPL, que transcreve os raios do relatório IAU WGCCRE 2015 (Archinal et al. 2018).
- **NSSDC**: fichas da NASA NSSDC, lidas na cópia do Wayback Machine (o servidor não responde desta rede).
- **NASA**: páginas de science.nasa.gov.

Distância: para planetas, a faixa mínima–máxima até a Terra (NSSDC). Para asteroides e cometa, a distância ao Sol (periélio–afélio), que é a grandeza natural; a distância à Terra varia a cada órbita.

## Mudanças em relação à lista preliminar (`docs/LISTA-etapa2.md`)

| Corpo | Lista | Valor conferido | Observação |
|---|---|---|---|
| Bennu | 490 m | 484,44 ± 0,30 m (SBDB, Daly et al. 2020) | O modelo 3D baixado dá 489,9 m (calculado pelo volume). Dois modelos oficiais, diferença de 1%. Sugestão de legenda: "cerca de 490 m" ou "484 m". |
| Cometa 67P | 4,3 km | 4,34 × 2,60 × 2,12 km (ESA) | **Discrepância**: o modelo 3D oficial (SHAP5) mede 5,04 × 3,71 × 3,27 km na caixa envolvente e 5,2 km na maior corda. Ver seção do 67P. |
| Eros | 34 km | 34,4 × 11,2 × 11,2 km (SBDB, Veverka et al. 2000) | O modelo 3D de Gaskell mede 32,8 km na maior corda. |
| Vesta | 525 km | 522,77 ± 0,1 km (SBDB, Park et al. 2025) | Valor mais recente que o da lista. |
| Ganimedes | 5.268 km | 5.262,4 ± 3,4 km (2 × 2.631,2 ± 1,7) | JPL-S e HZ concordam. |
| Saturno | 116.460 km | 116.464 km (2 × 58.232) | Diferença de arredondamento. |
| Demais | | conferem | Dimorphos 151 m, Ceres 939 km, Plutão 2.377 km, Mercúrio 4.879 km, Marte 6.779 km, Vênus 12.104 km, Netuno 49.244 km, Urano 50.724 km. |

---

## 1. Dimorphos (lua do asteroide 65803 Didymos)

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Diâmetro (esfera de mesmo volume) | 151 m | ± 5 m | Daly et al. 2023 (Nature), Tabela 1 |
| Extensões X × Y × Z | 177 × 174 × 116 m | ± 2, ± 4, ± 2 m | Daly et al. 2023, Tabela 1 |
| Volume | 0,00181 km³ | ± 10% | Daly et al. 2023, Tabela 1 |
| Modelo de forma revisado (v004, PDS) | 178,9 × 169,4 × 114,9 m; diâmetro equivalente 149,8 m | calculado na malha baixada | arquivo `dimorphos_g_0487mm_spc_obj_v004.obj` |
| Distância ao Sol (sistema Didymos) | 1,013 a 2,272 ua (151,6 a 339,9 milhões de km) | elementos osculadores | SBDB |
| Distância da Terra no impacto | 11 milhões de km | | NASA (Didymos) |
| Período orbital em torno de Didymos | "cerca de 12 horas" antes do impacto | | NASA (Didymos) |
| Mudança do período orbital | −33,0 min | ± 1,0 min (3σ) | Thomas et al. 2023 (Nature) |
| Rotação própria | NÃO CONFERIDO | | ver lista |
| Inclinação do eixo | NÃO CONFERIDO (o SBDB lista o polo de Didymos como "78, −71 degrees" ± 20°) | | SBDB (Naidu et al. 2020) |

**Curiosidade proposta:** "Em 2022, a sonda DART bateu em Dimorphos e encurtou sua órbita em 33 minutos."
Base: impacto em 26 de setembro de 2022 a 6,1 km/s; variação de −33,0 ± 1,0 min (3σ). Fonte: Thomas et al. 2023; NASA (Didymos).
Complemento recente, na mesma página da NASA: estudo publicado em 6 de março de 2026 (Science Advances) indica que o impacto também alterou, em uma fração de segundo, o período de 770 dias do par em torno do Sol.

## 2. Bennu (101955)

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Diâmetro médio | 484,44 m | ± 0,30 m | SBDB (Daly et al. 2020, Sci. Adv. 6, eabd3649) |
| Dimensões (elipsoide) | 504,7 × 491,8 × 456,7 m | ± 2 m em cada eixo | SBDB (Daly et al. 2020) |
| Modelo 3D baixado | caixa 562,9 × 535,5 × 497,8 m; diâmetro equivalente 489,9 m | calculado na malha | arquivo `bennu_orex_sbn.obj` |
| Distância ao Sol | 0,897 a 1,356 ua (134,2 a 202,8 milhões de km) | elementos osculadores | SBDB |
| Aproximação da Terra | a cada 6 anos, até cerca de 299.000 km | | NASA (Bennu, fatos) |
| Rotação | 4,296061 h | ± 0,000002 h | SBDB (Hergenrother et al. 2019) |
| Inclinação do eixo | 177,5° (retrógrado) | calculado do polo (AR 85,4522°, Dec −60,3678°) e da órbita | SBDB; a página da NASA diz "cerca de 175°" |

A caixa envolvente da malha é maior que o elipsoide porque inclui a crista equatorial e os blocos de rocha; as duas medidas não se contradizem.

**Curiosidade proposta:** "Em 2023, a OSIRIS-REx trouxe 121,6 g de Bennu: a maior amostra de asteroide já coletada."
Base: cápsula pousou em Utah em 24 de setembro de 2023; massa total anunciada em 15 de fevereiro de 2024. Fonte: NASA (missão OSIRIS-REx; blog da missão).

## 3. Cometa 67P/Churyumov–Gerasimenko

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Dimensões gerais | 4,34 × 2,60 × 2,12 km | não informada na página | ESA (sci.esa.int, ficha do cometa) |
| Lobo menor / lobo maior | 2,50 × 2,14 × 1,64 km / 4,10 × 3,52 × 1,63 km | | ESA |
| Volume | 18,7 km³ | | ESA |
| Diâmetro (esfera de mesmo volume) | 3,29 km | calculado de 18,7 km³ | o SBDB lista 3,4 ± 0,1 km (Sierks et al. 2015) |
| Modelo 3D SHAP5 baixado | caixa 5,04 × 3,71 × 3,27 km; maior corda 5,19 km; volume 18,76 km³ | calculado na malha | arquivo `67p_cg_spc_shap5_199k_cart.wrl` |
| Massa / densidade | 1,0 × 10¹³ kg / 533 kg/m³ | ± 6 kg/m³ (SBDB) | ESA; SBDB (Pätzold et al. 2016) |
| Distância ao Sol | 1,243 a 5,68 ua (186 a 849,7 milhões de km) | | ESA; SBDB dá 1,2433 e 5,6812 ua |
| Rotação | 12,40 h (junho de 2014); 12,06 h (setembro de 2016) | | ESA |
| | 12,76129 ± 0,00005 h, com a nota "post-perihelion period is 12.4043 ± 0.0007 h" | ver lista | SBDB (Mottola et al. 2014) |
| Eixo de rotação | AR 69°, Dec 64°; inclinação 52° | inclinação calculada do polo e da órbita | ESA; SBDB (Sierks et al. 2015) |

**Discrepância a decidir.** A ficha da ESA dá 4,34 km como maior dimensão. O modelo de forma oficial (o do artigo de Jorda et al. 2016), medido aqui, tem 5,0 km no eixo X do referencial do cometa e 5,2 km na maior corda. O volume da malha (18,76 km³) confere com os 18,7 km³ da ESA, então a unidade (km) está certa. A ficha não explica como as "dimensões gerais" foram medidas. Opções para a legenda: "4,3 km (ESA)" ou "cerca de 5 km de ponta a ponta (medido no modelo 3D)". A proporção na tela virá da malha, que é a medida direta.

**Curiosidade proposta:** "O dia do cometa encurtou 20 minutos durante a visita da sonda Rosetta."
Base: 12,40 h em junho de 2014 e 12,06 h em setembro de 2016 (diferença de 0,34 h, calculado); os jatos de gás mudam a rotação. Fonte: ESA.
Alternativa: "Primeiro cometa a ter uma sonda em órbita e um pouso (Philae, 2014)". Fonte: NASA (67P).

## 4. Eros (433)

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Dimensões | 34,4 × 11,2 × 11,2 km | não informada | SBDB (Veverka et al. 2000) |
| Raios IAU | 17,0 × 5,5 × 5,5 km | | PCK |
| Diâmetro (esfera de mesmo volume) | 16,84 km | ± 0,06 km (volume 2.503 ± 25 km³) | SBDB (Yeomans et al. 2000) |
| Modelo 3D baixado (Gaskell) | maior corda 32,8 km; caixa 32,7 × 16,9 × 12,0 km; volume 2.506 km³ | calculado na malha | arquivo `eros_gaskell_ver64q.obj` |
| Distância ao Sol | 1,133 a 1,783 ua (169,5 a 266,8 milhões de km) | elementos osculadores | SBDB |
| Rotação | 5,27 h | não informada | SBDB (LCDB) |
| Inclinação do eixo | 89° | calculado do polo (AR 11,37°, Dec 17,22° ± 0,05°) e da órbita | SBDB (Yeomans et al. 2000) |

**Curiosidade proposta:** "Primeiro asteroide a receber um pouso: a sonda NEAR Shoemaker, em 2001."
Base: em órbita desde 14 de fevereiro de 2000; pouso em 12 de fevereiro de 2001. Fonte: NASA (Eros).
Extra conferível: gira deitado, com o eixo a 89° da órbita (calculado).

## 5. Vesta (4)

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Diâmetro médio | 522,77 km | ± 0,1 km | SBDB (Park et al. 2025, Nature Astronomy) |
| Dimensões | 569,24 × 554,48 × 452,66 km | ± 0,1 km | SBDB (Park et al. 2025) |
| Raios IAU 2015 | 289 × 280 × 229 km | | PCK |
| Distância ao Sol | 2,148 a 2,574 ua (321,4 a 385,1 milhões de km) | elementos osculadores | SBDB |
| Rotação | 5,3421276322 h | ± 0,0000000004 h | SBDB (Park et al. 2025) |
| Inclinação do eixo | 27,5° | calculado do polo (AR 309,0611°, Dec 42,2324°) e da órbita | SBDB |

**Curiosidade proposta:** "Uma cratera de 500 km cobre o polo sul: quase o diâmetro inteiro de Vesta."
Base: bacia Rheasilvia, 500 km de largura, 95% do diâmetro médio; pico central de 12 a 16 milhas (19 a 26 km, calculado). Fonte: NASA (missão Dawn, Vesta).

## 6. Ceres (1)

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Raio médio / equatorial | 469,7 km / 482,1 km | | JPL-P (Park et al. 2016, Nature 537) |
| Diâmetro médio | 939,4 km | ± 0,2 km | SBDB (Park et al. 2016) |
| Dimensões | 964,4 × 964,2 × 891,8 km | ± 0,2 km | SBDB (Park et al. 2016) |
| Raios IAU 2015 | 487,3 × 487,3 × 446 km | | PCK |
| Distância ao Sol | 2,545 a 2,986 ua (380,8 a 446,7 milhões de km) | elementos osculadores | SBDB |
| Rotação | 9,074170 h | ± 0,000001 h | SBDB (Park et al. 2016) |
| Inclinação do eixo | 4° | calculado: 4,05° | NASA (Ceres, fatos); SBDB para o polo |

Para o elipsoide na renderização: raio equatorial 482,1 km e polar 445,9 km (metade de 891,8).

**Curiosidade proposta:** "As manchas brilhantes de Ceres são depósitos de sal."
Base: a NASA descreve as "bright spots" como depósitos de carbonatos e outros sais; a mais brilhante fica na cratera Occator. Fonte: NASA (missão Dawn, Ceres).

## 7. Plutão

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Raio médio | 1.188,3 km | ± 1,6 km (2σ) | Nimmo et al. 2017 (Icarus 287); JPL-P; PCK |
| Achatamento | não detectado | limite superior de 0,6% | Nimmo et al. 2017 |
| Distância da Terra | 4.284,7 a 7.528,0 milhões de km | | NSSDC |
| Distância ao Sol | 4.434,987 a 7.304,326 milhões de km (30 a 49,3 ua) | | NSSDC; NASA |
| Rotação | 6,3872 dias (153,29 h), retrógrada | | JPL-P; HZ (153,29335198 h) |
| Inclinação do eixo | 119,5° a 122,5° | **fontes divergem** | NSSDC (ver lista) |

**Curiosidade proposta:** "O 'coração' de Plutão é uma planície de gelo de nitrogênio, sem crateras."
Base: a NASA descreve as planícies mais proeminentes como feitas de nitrogênio congelado e sem crateras, com sinais de convecção. Fonte: NASA (Plutão, fatos).
Alternativa conferível: Plutão e Caronte giram travados um no outro a cada 153 h.

## 8. Mercúrio

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Raio equatorial | 2.440,53 km | ± 0,04 km | JPL-P; HZ |
| Raio polar | 2.438,26 km | | PCK (NSSDC: 2.438,3) |
| Raio médio | 2.439,4 km | ± 0,1 km | JPL-P; HZ |
| Distância da Terra | 77,3 a 221,9 milhões de km | | NSSDC |
| Rotação | 58,6462 dias | | JPL-P (HZ: 58,6463) |
| Dia solar | 175,9421 dias | | HZ |
| Inclinação do eixo | 0,035° (2,11′) | ± 0,1′ | HZ (NSSDC: 0,034°) |

**Curiosidade proposta:** "Um dia em Mercúrio, de um nascer do sol ao outro, dura dois anos de Mercúrio."
Base: dia solar de 175,94 dias; ano de 87,969 dias; razão 2,000 (calculado). Fonte: HZ; a NASA diz o mesmo.
Possível gancho de atualidade, **não confirmado**: a sonda BepiColombo (ESA/JAXA) tinha a entrada em órbita de Mercúrio marcada para 21 de novembro de 2026. Ver lista.

## 9. Ganimedes (lua de Júpiter)

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Raio médio | 2.631,2 km | ± 1,7 km | JPL-S; HZ; PCK |
| Distância da Terra | 588,5 a 968,5 milhões de km (a de Júpiter) | | NSSDC (Júpiter) |
| Distância a Júpiter | 1.070.400 km (semieixo maior) | | NSSDC (satélites de Júpiter) |
| Rotação | síncrona, 7,154553 dias | | NSSDC; HZ ("Synchronous") |
| Inclinação do eixo | NÃO CONFERIDO (inclinação da órbita: 0,18° a 0,21°) | | NSSDC; HZ |

**Curiosidade proposta:** "Maior lua do Sistema Solar: é maior que Mercúrio e a única com campo magnético próprio."
Base: diâmetro 5.262 km contra 4.879 km de Mercúrio (calculado dos raios médios); campo magnético próprio. Fonte: NASA (Ganimedes).

## 10. Marte

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Raio equatorial | 3.396,19 km | ± 0,1 km | JPL-P; HZ |
| Raio polar | 3.376,20 km | | PCK (NSSDC: 3.376,2) |
| Raio médio | 3.389,50 km | ± 0,2 km | JPL-P (HZ, revisão de 2025: 3.389,92 ± 0,04) |
| Distância da Terra | 54,6 a 401,4 milhões de km | | NSSDC |
| Rotação | 24,622962 h (sideral); sol de 24 h 39 min 35 s | | HZ (dia solar médio de 88.775,24415 s) |
| Inclinação do eixo | 25,19° | | HZ; NSSDC |

**Curiosidade proposta:** "O dia marciano dura 24 horas e 39 minutos, quase igual ao da Terra."
Base: 88.775,24 s = 24 h 39 min 35 s (calculado). Fonte: HZ.
Alternativa: Valles Marineris, o maior cânion do Sistema Solar, com 3.870 km de comprimento. Fonte: NASA (Marte, fatos).

## 11. Vênus

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Raio (equatorial = polar = médio) | 6.051,8 km | ± 1,0 km | JPL-P; PCK; NSSDC |
| Altura do topo das nuvens | NÃO CONFERIDO (cerca de 65 km segundo B. Jónsson) | | ver lista |
| Distância da Terra | 38,2 a 261,0 milhões de km | | NSSDC |
| Rotação | 243,018 dias, retrógrada | | JPL-P; HZ (243,018484) |
| Inclinação do eixo | 177,36° | | NSSDC (HZ: 177,3°) |

**Curiosidade proposta:** "Em Vênus, o dia dura mais que o ano, e o planeta gira ao contrário."
Base: rotação de 243,02 dias contra órbita de 224,70 dias; razão 1,08 (calculado). Fonte: HZ; NASA (Vênus, fatos).

## 12. Netuno

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Raio equatorial (1 bar) | 24.764 km | ± 15 km | JPL-P; PCK |
| Raio polar (1 bar) | 24.341 km | ± 30 km | PCK; NSSDC (HZ: 24.342 ± 30) |
| Raio médio | 24.622 km | ± 19 km | JPL-P |
| Distância da Terra | 4.319,0 a 4.711,0 milhões de km | | NSSDC |
| Rotação | 16,11 h | ± 0,01 h | HZ; NSSDC |
| Inclinação do eixo | 28,32° | | HZ; NSSDC |

O bloco do Horizons, revisado em julho de 2026, traz 24.766 / 24.342 / 24.624 km; a diferença para os valores IAU está dentro da incerteza.

**Curiosidade proposta:** "Primeiro planeta achado por cálculo: previsto pela matemática antes de ser visto, em 1846."
Base: Le Verrier previu a posição; Galle encontrou na primeira noite de busca. Fonte: NASA (Netuno, fatos).
Resultado recente que afeta a cor da textura: estudo de 2024 (Irwin et al., MNRAS 527, 11521) mostra que Netuno e Urano têm quase o mesmo tom azul-esverdeado claro; o azul profundo das imagens clássicas da Voyager 2 vinha do realce de contraste. Fonte: Royal Astronomical Society.

## 13. Urano

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Raio equatorial (1 bar) | 25.559 km | ± 4 km | JPL-P; HZ |
| Raio polar (1 bar) | 24.973 km | ± 20 km | HZ; PCK |
| Raio médio | 25.362 km | ± 7 km | JPL-P (HZ: ± 12) |
| Distância da Terra | 2.580,6 a 3.153,5 milhões de km | | NSSDC |
| Rotação | 17,24 h, retrógrada | ± 0,01 h | HZ; NSSDC |
| Inclinação do eixo | 97,77° | | HZ; NSSDC; NASA |

**Curiosidade proposta:** "Urano gira deitado: seu eixo está tombado 98 graus."
Base: 97,77°; cada polo passa 21 anos no escuro. Fonte: HZ; NASA (Urano, fatos).

## 14. Saturno

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Raio equatorial (1 bar) | 60.268 km | ± 4 km | JPL-P; HZ |
| Raio polar (1 bar) | 54.364 km | ± 10 km | HZ; PCK; NSSDC |
| Raio médio | 58.232 km | ± 6 km | JPL-P; HZ |
| Achatamento | 0,09796 | | HZ; NSSDC |
| Distância da Terra | 1.205,5 a 1.658,6 milhões de km | | NSSDC |
| Rotação | 10 h 39 min 22,4 s (Sistema III) | ver lista | HZ (NSSDC: 10,656 h) |
| Inclinação do eixo | 26,73° | | HZ; NSSDC; NASA |
| Luas confirmadas | 274 | em março de 2025 | NASA; NSSDC |

### Anéis (raio a partir do centro de Saturno)

| Anel | Borda interna | Borda externa | Largura (calculado) | Profundidade óptica |
|---|---|---|---|---|
| D | 66.900 km | 74.510 km | 7.610 km | 10⁻⁵ |
| C | 74.658 km | 91.975 km | 17.317 km | 0,05 a 0,35 |
| B | 91.975 km | 117.507 km | 25.532 km | 0,4 a 2,5 |
| Divisão de Cassini | 117.507 km | 122.340 km | 4.833 km | 0 a 0,1 |
| A | 122.340 km | 136.780 km | 14.440 km | 0,4 a 1,0 |
| Falha de Encke (dentro do A) | 133.410 km | | | |
| Falha de Keeler (dentro do A) | 136.487 km | | | |
| F | 139.826 km | | | 0,1 |

Fonte: NSSDC, Saturnian Rings Fact Sheet (atualizada em 19 de abril de 2022). Incerteza não informada. A própria ficha indica o PDS Rings Node para a lista completa. A página da NASA dá 4.700 km para a Divisão de Cassini, contra 4.833 km da tabela.
Espessura dos anéis principais, na mesma ficha: 5 m (C), 5 a 10 m (B), 10 a 30 m (A).

**Curiosidade proposta:** "Os anéis se estendem por 282 mil km, mas têm em geral só 10 metros de espessura."
Base: extensão de até 282.000 km a partir do planeta e altura típica de cerca de 10 m nos anéis principais. Fonte: NASA (Saturno, fatos).
Alternativa: único planeta menos denso que a água (0,687 g/cm³). Fonte: HZ; NASA.

## 15. Titã (extra)

| Grandeza | Valor | Incerteza | Fonte |
|---|---|---|---|
| Raio médio (superfície sólida) | 2.574,76 km | ± 0,02 km | JPL-S (HZ: 2.575,5 ± 2,0) |
| Raios IAU | 2.575,15 × 2.574,78 × 2.574,47 km | | PCK |
| Distância da Terra | 1.205,5 a 1.658,6 milhões de km (a de Saturno) | | NSSDC |
| Distância a Saturno | 1.221.870 km (semieixo maior) | | NSSDC; HZ |
| Rotação | síncrona, 15,945421 dias | | NSSDC; HZ |
| Inclinação do eixo | NÃO CONFERIDO (inclinação da órbita: 0,28° a 0,33°) | | HZ; NSSDC |

Diâmetro de 5.149,5 km (calculado), maior que o de Mercúrio (4.878,8 km).

**Curiosidade proposta:** "Única lua com atmosfera densa, e com rios e mares de metano líquido."
Base: único lugar além da Terra com líquidos na superfície. Fonte: NASA (Titã).
Gancho futuro: o drone Dragonfly, da NASA, tem lançamento previsto para não antes de julho de 2028. Fonte: NASA (missão Dragonfly).

---

## Valores NÃO CONFERIDOS, disputados ou com ressalva

1. **Relatório IAU (Archinal et al. 2018), o PDF em si.** Não foi aberto: a Springer devolveu uma página de verificação e o servidor da USGS que hospeda a cópia não respondeu. Os raios vieram do JPL SSD, que cita o relatório linha a linha, e do núcleo `pck00011.tpc` da NAIF, que o transcreve.
2. **Dimorphos, rotação e inclinação do eixo.** Não encontrei valor em fonte primária. Antes do impacto supunha-se rotação síncrona com a órbita (cerca de 12 h); o estado depois do impacto não foi conferido. Na animação, a rotação é arbitrária.
3. **Dimorphos, período orbital exato antes do impacto.** A NASA diz "cerca de 12 horas". O valor de 11 h 55 min, muito repetido, não foi visto em fonte primária nesta conferência.
4. **Dimorphos, medidas revisadas (Daly et al. 2024, PSJ).** O artigo não foi aberto. As medidas do modelo v004, calculadas aqui na malha, são 178,9 × 169,4 × 114,9 m e 149,8 m de diâmetro equivalente, dentro da incerteza de Daly et al. 2023.
5. **Bennu, dois diâmetros.** 484,44 m (Daly et al. 2020, via SBDB) contra 489,9 m no modelo baixado. Os artigos de Barnouin et al. 2019 e Lauretta et al. 2019 não tiveram os números conferidos (as páginas da Nature não mostraram os trechos). A versão exata do modelo `bennu.orex.obj` não está documentada na pasta de origem.
6. **Bennu, inclinação do eixo.** 177,5° é cálculo meu a partir do polo e da órbita do SBDB; a página da NASA arredonda para "cerca de 175°".
7. **67P, dimensões gerais.** Ver a discrepância na seção do cometa. O artigo de Jorda et al. 2016 (Icarus 277) é pago e não foi aberto; usei a ficha da ESA e o próprio modelo SHAP5.
8. **67P, rotação no SBDB.** O campo principal do SBDB traz 12,76129 h e a nota traz 12,4043 h como valor "pós-periélio". A ficha da ESA, mais clara, dá 12,40 h em junho de 2014 e 12,06 h em setembro de 2016; usei a ESA.
9. **67P, Eros, Vesta: inclinação do eixo.** Calculada do polo e dos elementos orbitais do SBDB (52°, 89° e 27,5°), sem frase equivalente em fonte primária.
10. **Eros, dimensões.** 34,4 km (Veverka et al. 2000) contra 32,8 km na maior corda do modelo de Gaskell. Rotação de 5,27 h sem incerteza informada.
11. **Vesta e Ceres, artigos de Russell et al.** Não foram abertos. Os valores são os do SBDB (Park et al. 2025 e Park et al. 2016), mais recentes, e os raios IAU.
12. **Plutão, inclinação do eixo.** A ficha NSSDC traz "obliquity to orbit 119,51°" e, na linha seguinte, "inclination of equator 57,47°", que corresponde a 122,53°. A NASA diz 57°. Use "cerca de 120°" na legenda, ou 122,5° na renderização, com essa ressalva.
13. **Mercúrio, inclinação do eixo.** A página de fatos da NASA diz "2 graus". O Horizons dá 2,11 minutos de arco (0,035°) e a NSSDC, 0,034°. A NASA parece ter trocado minutos por graus; adotei 0,035°.
14. **Mercúrio, BepiColombo.** A página de atualizações da ESA, lida em 23 de novembro de 2026, ainda descrevia a entrada em órbita como prevista para 21 de novembro de 2026, sem confirmar o resultado. Não use como fato sem checar de novo.
15. **Marte, Olympus Mons.** A página da NASA fala em "mais de 40 km de altura". O número não bate com o que conheço de outras fontes e não foi conferido; por isso a curiosidade proposta é outra.
16. **Saturno, rotação.** O valor do Sistema III (10 h 39 min 22,4 s) vem das emissões de rádio medidas pela Voyager. A rotação do interior é incerta e estimativas mais recentes não foram conferidas. Na legenda, "cerca de 10,7 horas" (NASA).
17. **Urano, número de luas.** A NASA lista 28. Não conferi se há descoberta posterior confirmada.
18. **Ganimedes e Titã, inclinação do eixo.** Sem valor em fonte primária. São luas em rotação síncrona; na renderização, eixo perpendicular à órbita.
19. **Vênus, altura das nuvens.** Os 65 km (raio de 6.115 km para a esfera de nuvens) vêm da página de Björn Jónsson, não de fonte primária.
20. **Anéis, incerteza dos raios.** A ficha NSSDC não informa incerteza.
21. **Asteroides e cometa, distância à Terra.** Não há faixa "típica" em fonte primária; a tabela dá a distância ao Sol.

**Item da etapa 1 agora conferido:** a distância de Júpiter à Terra (588,5 a 968,5 milhões de km) foi lida na ficha NSSDC pela cópia do Wayback Machine de 17 de novembro de 2026. O valor em `docs/DADOS-teste.md` está correto.

## Endereços das fontes

- JPL SSD, planetas e planetas anões: https://ssd.jpl.nasa.gov/planets/phys_par.html
- JPL SSD, satélites: https://ssd.jpl.nasa.gov/sats/phys_par/
- JPL Horizons (dados físicos, por exemplo Marte): https://ssd.jpl.nasa.gov/api/horizons.api?format=text&COMMAND='499'&MAKE_EPHEM=NO&OBJ_DATA=YES (códigos: 199, 299, 499, 699, 799, 899, 999, 503, 606)
- JPL SBDB (por exemplo Bennu): https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=101955&phys-par=1 (outros: 433, 4, 1, 67P, 65803)
- NAIF, núcleo de constantes planetárias: https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc
- Archinal et al. 2018 (não aberto): https://doi.org/10.1007/s10569-017-9805-5
- NSSDC, fichas (via Wayback; trocar o nome da página): https://web.archive.org/web/20261117171409id_/https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html
  - carimbos usados: mercuryfact 20261117171409; venusfact 20261111164658; marsfact 20261116170928; jupiterfact 20261117171409; saturnfact 20261117104427; uranusfact 20261117171408; neptunefact 20261117104427; plutofact 20261012123904; satringfact 20261108092834; joviansatfact 20261030175156; saturniansatfact 20261012123858
- Daly et al. 2023, Dimorphos: https://arxiv.org/abs/2303.02248 (DOI 10.1038/s41586-023-05810-5)
- Thomas et al. 2023, mudança da órbita: https://arxiv.org/abs/2303.02077 (DOI 10.1038/s41586-023-05805-2)
- Nimmo et al. 2017, Plutão: https://arxiv.org/abs/1603.00821 (DOI 10.1016/j.icarus.2016.06.027)
- ESA, ficha do cometa 67P: https://sci.esa.int/web/rosetta/-/14615-comet-67p
- ESA, BepiColombo: https://www.esa.int/Science_Exploration/Space_Science/BepiColombo/Latest_updates_BepiColombo_s_arrival_at_Mercury
- Royal Astronomical Society, cor de Urano e Netuno: https://ras.ac.uk/news-and-press/news/new-images-reveal-what-neptune-and-uranus-really-look
- NASA Science:
  - https://science.nasa.gov/solar-system/asteroids/didymos/
  - https://science.nasa.gov/solar-system/asteroids/101955-bennu/facts/
  - https://science.nasa.gov/mission/osiris-rex/ e https://blogs.nasa.gov/osiris-rex/2024/02/15/nasa-announces-osiris-rex-bulk-sample-mass/
  - https://science.nasa.gov/solar-system/comets/67p-churyumov-gerasimenko/
  - https://science.nasa.gov/solar-system/asteroids/433-eros/
  - https://science.nasa.gov/mission/dawn/science/vesta/ e https://science.nasa.gov/mission/dawn/science/ceres/
  - https://science.nasa.gov/dwarf-planets/ceres/facts/ e https://science.nasa.gov/dwarf-planets/pluto/facts/
  - https://science.nasa.gov/mercury/facts/ , https://science.nasa.gov/venus/venus-facts/ , https://science.nasa.gov/mars/facts/
  - https://science.nasa.gov/jupiter/jupiter-moons/ganymede/
  - https://science.nasa.gov/saturn/facts/ , https://science.nasa.gov/saturn/moons/titan/ , https://science.nasa.gov/mission/dragonfly/
  - https://science.nasa.gov/uranus/facts/ , https://science.nasa.gov/neptune/neptune-facts/

Imagens, mapas e modelos 3D: ver `assets/raw/s2/MANIFEST-A.md` e `tools/fetch_s2_A.sh`.
