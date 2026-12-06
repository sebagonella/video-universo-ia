# Pesquisa B — exoplanetas, estrelas e restos estelares (etapa 2)

Dados conferidos em 2026-11-23. Só dados; nenhuma imagem.

**Como foi conferido.** Cada valor abaixo foi lido na fonte original nesta data: texto integral dos artigos (PDF do arXiv), resumos pela API do arXiv, NASA Exoplanet Archive (consulta TAP às tabelas `ps` e `pscomppars`), SIMBAD (tipos espectrais e paralaxes; o servidor de Estrasburgo estava fora do ar e a consulta foi feita no espelho do CfA, `simbad.cfa.harvard.edu`), JPL SBDB e comunicados da NASA, ESA e ESO. O que não pôde ser aberto está marcado na seção 8.

**Convenções.**
- R☉ = 695.700 km, R_J = 71.492 km (equatorial) e R⊕ = 6.378,1 km (equatorial): valores nominais da IAU 2015 Res. B3. Todas as conversões para km usam essas constantes.
- 1 pc = 3,2616 anos-luz. Distâncias por paralaxe são 1/ϖ, com o erro propagado.
- "Calculado" = derivado por mim dos valores da mesma linha, sem fonte própria.
- Para raios obtidos de luminosidade e temperatura: R/R☉ = √(L/L☉) × (5.772 K / T_ef)².
- Para raios obtidos de diâmetro angular: R/R☉ = 107,55 × θ[mas] × d[kpc].

## 1. Tamanho

| Corpo | Raio a usar | Raio em km | Diâmetro (legenda) | Incerteza | Alternativas publicadas | Método | Fonte |
|---|---|---|---|---|---|---|---|
| PSR J0030+0451 (estrela de nêutrons) | ≈ 12,5 km (faixa 11,7 a 14,4 km) | ≈ 12,5 | ≈ 25 km (23 a 29 km) | **disputado**: ±1 km em cada análise, mas as análises diferem entre si em até 2,7 km | 12,71 +1,14/−1,19 km (Riley 2019); 13,02 +1,24/−1,06 km (Miller 2019); 11,71 +0,88/−0,83 km ou 14,44 +0,88/−1,05 km (Vinciguerra 2024, dois modelos) | modelagem do perfil de pulso em raios X (NICER; em 2024, NICER + XMM-Newton); raio equatorial circunferencial | Riley et al. 2019; Miller et al. 2019; Vinciguerra et al. 2024 |
| TRAPPIST-1 e | 0,920 R⊕ | 5.868 | 11.736 km (≈ 11.700 km) | +0,013/−0,012 R⊕ (+83/−77 km) | 0,918 ± 0,039 (Gillon 2017); 0,910 +0,026/−0,027 (Grimm 2018) | trânsito (Spitzer) + análise fotodinâmica | Agol et al. 2021 (valor padrão do NASA Exoplanet Archive) |
| Sirius B (extra) | 0,008098 R☉ | 5.634 | 11.268 km | ±0,000046 R☉ (±32 km), só erro interno do ajuste | — | fluxo absoluto (HST/STIS) + paralaxe + modelo de atmosfera | Bond et al. 2017 |
| K2-18 b | 2,610 R⊕ | 16.647 | 33.294 km (≈ 33.300 km) | ±0,087 R⊕ (±555 km) | 2,37 ± 0,22 (Sarkis 2018, padrão do Archive); 2,279 ± 0,026 (Benneke 2017); 2,23 ± 0,25 (Montet 2015). A diferença vem do raio adotado para a estrela | trânsito (K2, Spitzer, HST) | Benneke et al. 2019; é o valor adotado nas análises do JWST (Madhusudhan 2023; Hu 2025) |
| Proxima Centauri | 0,1542 R☉ | 107.277 | 214.554 km (≈ 215 mil km) | ±0,0045 R☉ (±3.131 km). **Ver alternativa** | **0,141 ± 0,007 R☉** = 98.094 km, diâmetro ≈ 196 mil km (Demory 2009, VLTI/AMBER, única medida direta recente); 0,145 ± 0,011 (Ségransan 2003, VLTI/VINCI) | o valor 0,1542 **não é medida direta**: vem da relação raio–magnitude K de Mann et al. 2015. A medida interferométrica é 1,6σ menor | Kervella et al. 2017 (0,1542); Demory et al. 2009 (0,141) |
| WASP-17 b | 1,932 R_J | 138.123 | 276.245 km (≈ 276 mil km) | ±0,052 (estatístico) ±0,010 (sistemático) R_J ≈ ±3.800 km | 1,991 ± 0,081 (Anderson 2011); 1,87 ± 0,24 (Stassun 2017, padrão do Archive); 1,747 ± 0,078 (Sedaghati 2016); 1,986 +0,089/−0,074 (Triaud 2010) | trânsito (fotometria desfocada, 4 trânsitos) | Southworth et al. 2012; é o valor adotado pela equipe do JWST (Grant et al. 2023) |
| Arcturus (extra) | 25,4 R☉ | 17,67 milhões | 35,3 milhões de km | ±0,2 R☉ | — | diâmetro angular interferométrico 21,06 ± 0,17 mas + paralaxe Hipparcos | Ramírez & Allende Prieto 2011 |
| Aldebaran | 45,1 R☉ | 31,38 milhões | 62,8 milhões de km (≈ 63 milhões) | ±0,7 R☉ (calculado a partir do erro da paralaxe; o artigo dá ±0,1, que é pequeno demais) | 44,2 ± 0,9 R☉ (Richichi & Roccatagliata 2005, com a distância Hipparcos antiga de 19,96 pc) | diâmetro angular 20,58 ± 0,03 mas (ocultações lunares + interferometria) + paralaxe Hipparcos 2007. Calculado: 45,2 R☉ | Hatzes et al. 2015 (tabela 1); Richichi & Roccatagliata 2005 |
| Rigel | 74,1 R☉ | 51,55 milhões | 103,1 milhões de km (≈ 103 milhões) | +6,1/−7,3 R☉ (dominada pela distância) | 78,9 ± 7,4 R☉ (Moravveji 2012) | diâmetro angular interferométrico 2,606 ± 0,009 mas (NPOI) + paralaxe Hipparcos 2007 | Baines et al. 2018 |
| Antares (extra) | 680 R☉ | 473 milhões | 946 milhões de km | não declarada no artigo; a paralaxe (±17%) implica ≈ +140/−100 R☉ (calculado) | o ESO arredonda para cerca de 700 vezes o Sol | diâmetro angular interferométrico 37,38 ± 0,06 mas (VLTI/AMBER) + paralaxe Hipparcos 2007 | Ohnaka et al. 2013 |
| VY Canis Majoris | 1.420 R☉ | 987,9 milhões | 1,976 bilhão de km (≈ 1,98 bilhão) | ±120 R☉. Os autores avisam que pode estar superestimado em cerca de 1σ e ser um limite superior | **disputado historicamente**: ≈ 600 R☉ (Massey, Levesque & Plez 2006); 1.800 a 2.100 R☉ (Humphreys 2006); ≈ 3.000 R☉ (Monnier 2004, banda larga, contaminado pelo envoltório) | diâmetro angular de Rosseland 11,3 ± 0,3 mas (VLTI/AMBER, contínuo isolado) + distância por paralaxe de masers | Wittkowski et al. 2012 |
| Stephenson 2-18 (St2-18 = Stephenson 2 DFK 1 = RSGC2-01) | ≈ 1.840 R☉ (**calculado**; faixa 1.480 a 2.150) | ≈ 1,28 bilhão | ≈ 2,56 bilhões de km (faixa 2,1 a 3,0 bilhões) | **muito incerto**: +310/−360 R☉ só pelo erro da luminosidade; a distância (±1 kpc) e a temperatura (atribuída pelo tipo espectral) pesam mais | 2.150 R☉ (calculado de log L = 5,64 e 3.200 K, Fok 2012); ≈ 2.580 R☉ (calculado de L = 6,3 × 10⁵ L☉, Humphreys 2020, que considera a estrela provável não membro) | **nenhum artigo publica o raio**. Vem de luminosidade (ajuste da distribuição espectral de energia) + temperatura 3.200 K, supondo a distância do aglomerado | Siebert et al. 2026 (preprint): L = (3,21 ± 1,15) × 10⁵ L☉; Fok et al. 2012 |

Notas da tabela de tamanho:

- **Estrela de nêutrons.** "≈ 25 km" é coerente com todas as análises. A NASA divulgou 25,4 km (equipe de Riley) e cerca de 26 km (equipe de Miller) em 2019. A reanálise de 2024 não fechou a questão: os dois modelos preferidos dão 23,4 km e 28,9 km de diâmetro. Texto sugerido: "≈ 25 km (entre 23 e 29 km, conforme o modelo)".
- **Constantes usadas pelos artigos.** Southworth declara R_J = 71.492 km (equatorial) na lista de constantes de sua série (Southworth 2011), a mesma constante usada aqui. Agol 2021 e Benneke 2019 não declaram o valor de R⊕; o NASA Exoplanet Archive converte entre R⊕ e R_J com a razão 11,209 (= 71.492 / 6.378,1), ou seja, com os valores nominais equatoriais. A diferença para o raio médio da Terra (6.371,0 km) é de 0,11%, menor que a incerteza das medidas.
- **Sirius B, se entrar no vídeo:** fica entre Marte (6.779 km) e TRAPPIST-1 e (11.736 km), e não ao lado da Terra. A frase "menor que a Terra" continua correta.
- **Antares e Betelgeuse:** 680 e 764 R☉. As incertezas se sobrepõem; a ordem entre as duas não é segura.

## 2. Distância, temperatura e tipo

| Corpo | Distância (legenda) | Base da distância | Temperatura efetiva | Tipo espectral | Fonte |
|---|---|---|---|---|---|
| PSR J0030+0451 | ≈ 1.100 anos-luz | 325 ± 9 pc = 1.060 ± 29 anos-luz (cronometragem, Arzoumanian 2018, citado em Vinciguerra 2024); 3,02 ± 0,07 mas = 331 ± 8 pc = 1.080 anos-luz (VLBI, Ding 2023) | n/a. Manchas quentes da ordem de um milhão de graus (NASA) | n/a: pulsar de milissegundo isolado, 205,53 rotações por segundo | Vinciguerra 2024; Ding et al. 2023; NASA 2019 |
| TRAPPIST-1 e | 40,7 anos-luz | paralaxe Gaia DR3 80,2123 ± 0,0716 mas = 12,467 pc = 40,66 ± 0,04 anos-luz. O Archive ainda usa Gaia DR2: 12,43 pc = 40,5 anos-luz | planeta: equilíbrio 249,7 ± 2,4 K (albedo nulo). Estrela: 2.566 K | estrela M7.5e (SIMBAD) ou M8 V (Archive) | SIMBAD; NASA Exoplanet Archive (Ducrot 2020; Agol 2021) |
| Sirius B | 8,7 anos-luz | paralaxe Gaia DR3 de Sirius B 374,4896 ± 0,2313 mas = 8,709 ± 0,005 anos-luz (a etapa 1 usa 8,6 para Sirius A) | 25.369 ± 46 K (erro interno do ajuste) | DA1.9 (anã branca) | Bond et al. 2017; SIMBAD |
| K2-18 b | 124 anos-luz | paralaxe Gaia DR3 26,2469 ± 0,0266 mas = 38,10 pc = 124,3 ± 0,1 anos-luz. A NASA arredonda para 120 | planeta: equilíbrio 255 ± 4 K com albedo 0,3 (Benneke 2019); 250 a 300 K para albedo de 0 a 0,3 (Madhusudhan 2023); 284 ± 15 K (Sarkis 2018). Estrela: 3.457 K | estrela dM2.5 (SIMBAD); M2.8 (Montet 2015) | SIMBAD; Benneke 2019; NASA Exoplanet Archive |
| Proxima Centauri | 4,25 anos-luz | paralaxe Gaia DR3 768,0665 ± 0,0499 mas = 1,3020 pc = 4,2465 ± 0,0003 anos-luz | 3.098 ± 56 K (Demory 2009, derivada do diâmetro medido); 3.042 ± 117 K (Ségransan 2003); 2.900 K (Archive, Suárez Mascareño 2025) | M5.5Ve | SIMBAD; Demory et al. 2009 |
| WASP-17 b | ≈ 1.300 anos-luz | paralaxe Gaia DR3 2,4811 ± 0,0255 mas = 403 pc = 1.315 ± 14 anos-luz. Archive (TICv8): 405,9 pc = 1.324 anos-luz | planeta: equilíbrio 1.755 ± 28 K (Southworth 2012); 1.771 ± 35 K (Anderson 2011). Estrela: 6.550 a 6.650 K | estrela F4 (SIMBAD, Triaud 2010); F6 no artigo da descoberta | SIMBAD; NASA Exoplanet Archive |
| Arcturus | 36,7 anos-luz | paralaxe Hipparcos 2007 88,83 ± 0,54 mas = 11,26 pc = 36,7 ± 0,2 anos-luz | 4.286 ± 30 K | K1.5 III Fe−0.5 | Ramírez & Allende Prieto 2011; SIMBAD |
| Aldebaran | ≈ 67 anos-luz | paralaxe Hipparcos 2007 48,94 ± 0,77 mas = 20,43 pc = 66,6 ± 1,0 anos-luz | 3.927 ± 40 K (Heiter 2015, estrela de referência do Gaia, via diâmetro angular); 4.055 ± 70 K (Hatzes 2015, espectroscopia) | K5+ III | Heiter et al. 2015; SIMBAD |
| Rigel | ≈ 860 anos-luz | paralaxe Hipparcos 2007 3,78 ± 0,34 mas = 264 ± 24 pc = 863 +85/−71 anos-luz | **duas escalas**: 12.100 ± 150 K (espectroscopia, Przybilla 2010, citado em Moravveji 2012); 10.556 ± 133 K (interferometria + fluxo bolométrico, Baines 2018) | B8 Ia | Baines 2018; Moravveji 2012; SIMBAD |
| Antares | ≈ 550 anos-luz | paralaxe Hipparcos 2007 5,89 ± 1,00 mas = 170 pc = 554 +113/−80 anos-luz | 3.660 ± 120 K | M1.5 Iab + B2 Vn (binária) | Ohnaka et al. 2013; SIMBAD |
| VY Canis Majoris | ≈ 3.800 anos-luz | paralaxe de masers: 1,20 +0,13/−0,10 kpc (Zhang 2012, VLBA) e 1,14 +0,11/−0,09 kpc (Choi 2008, VERA). Adotado por Wittkowski: 1,17 +0,08/−0,07 kpc = 3.820 +260/−230 anos-luz. A paralaxe do Gaia é inútil aqui (0,42 ± 0,41 mas) | 3.490 ± 90 K | M5 Iae (SIMBAD); M4, faixa M3–M4.5 (Wittkowski 2012) | Wittkowski 2012; Zhang et al. 2012; SIMBAD |
| Stephenson 2-18 | ≈ 19.000 anos-luz (**incerto**) | distância cinemática do aglomerado Stephenson 2: 5,83 +1,91/−0,78 kpc (Davies 2007); 5,8 ± 1,0 kpc = 18.900 ± 3.300 anos-luz (Siebert 2026). Vale só se a estrela pertencer ao aglomerado. Sem paralaxe no SIMBAD | 3.200 K, atribuída pelo tipo espectral, sem incerteza publicada | M5–M6 pela banda de CO (Davies 2007). O SIMBAD não lista tipo espectral | Davies et al. 2007; Siebert et al. 2026 |

## 3. Exoplanetas: massa, descoberta e resultados do JWST

### TRAPPIST-1 e

- **Massa:** 0,692 ± 0,022 M⊕. Densidade 0,889 +0,030/−0,033 da terrestre; gravidade 0,817 ± 0,024 g (Agol et al. 2021). Recebe 0,646 da insolação da Terra (Archive).
- **Descoberta:** 2017, por trânsito, com o Spitzer e telescópios em solo (Gillon et al. 2017, Nature 542, 456).
- **JWST, o que foi medido:** quatro trânsitos com o NIRSpec/PRISM em 2023 (Espinoza et al. 2025, ApJL 990, L52; Glidden et al. 2025, ApJL 990, L53).
  - **Descartado** (melhor que 3σ): atmosfera primária dominada por hidrogênio (≥ 80% H₂, com nuvens).
  - **Fracamente desfavorecido** (2σ): atmosfera rica em CO₂ como as de Vênus ou Marte.
  - **Em aberto:** rocha nua e atmosfera rica em N₂ com traços de CO₂ e CH₄ ajustam igualmente os dados. Citação do artigo: "We do not obtain strong evidence for or against an atmosphere".
  - **Não é detecção de atmosfera.** A contaminação pela atividade da estrela domina o sinal.
- **Em andamento:** programa de 15 trânsitos de TRAPPIST-1 e pareados com trânsitos de TRAPPIST-1 b, para corrigir a contaminação estelar. O artigo de apresentação mostra só as três primeiras observações, sem conclusão (Allen et al. 2025, aceito no AJ). Até setembro de 2026 não encontrei no arXiv o resultado final desse programa.

### K2-18 b

- **Massa:** 8,63 ± 1,35 M⊕ (Cloutier et al. 2019, citado em Benneke 2019 e Madhusudhan 2023). Densidade ≈ 2,7 g/cm³ (calculado).
- **Descoberta:** 2015, por trânsito, missão K2 (candidato em Foreman-Mackey et al. 2015; validado em Montet et al. 2015, ApJ 809, 25).
- **JWST, por afirmação:**

| Afirmação | Situação | Base |
|---|---|---|
| Metano (CH₄) | **Detecção robusta** | 5σ em Madhusudhan et al. 2023 (ApJL 956, L13); confirmado por reanálises independentes: ≈ 4σ (Schmidt et al. 2025, AJ 170, 298), Hu et al. 2025 (quatro trânsitos novos), Stevenson et al. 2025 (AJ), Fernández-Rodríguez et al. 2026 (A&A 710, A375) |
| Dióxido de carbono (CO₂) | **Detecção provável, contestada em parte** | 3σ em 2023. Schmidt 2025 não achou evidência confiável; Hu 2025 detecta "robustamente" com dados novos; Fernández-Rodríguez 2026 considera fraca e dependente do modelo |
| Atmosfera rica em H₂ | Aceita | comum a todas as análises |
| Sulfeto de dimetila (DMS) em 2023 | **Indício fraco, não detecção** | os próprios autores falam em sinais potenciais; a NASA diz que a inferência é menos robusta e precisa de validação |
| DMS e/ou DMDS em 2025 (MIRI) | **Alegação a 3σ, disputada e não confirmada** | Madhusudhan et al. 2025 (ApJL 983, L40) |
| Oceano de água líquida ("mundo hiceano") | **Hipótese** | compatível com os dados, assim como um mini-Netuno sem superfície habitável (Wogan et al. 2024) ou um oceano de magma (Shorttle et al. 2024). Hu 2025 conclui por interior rico em água, sem decidir entre envoltório espesso e oceano |
| Vida | **Ninguém detectou** | Stevenson et al. 2025 concluem que ainda não há evidência estatisticamente significativa de bioassinaturas |

- **Refutações à alegação de DMS/DMDS:** Taylor 2025 (o espectro do MIRI é compatível com uma linha reta); Welbanks et al. 2025 (Nature Astronomy 10, 234: a alegação some quando o conjunto de modelos é ampliado); Luque et al. 2025 (A&A 700, A284: evidência insuficiente na análise conjunta de 0,6 a 12 µm); Stevenson et al. 2025 (AJ: ruído instrumental no MIRI); Hu et al. 2025 (sinal abaixo de 3σ e DMS pode se formar sem vida); Tsai et al. 2026 (preprint: cenário de sub-Netuno sem DMS).
- **Defesa pelos autores da alegação:** Pica-Ciamarra et al. 2025 (ApJL: entre 661 moléculas, só DMS é preferido de forma consistente); Binet et al. 2026 (aceito no ApJL: as feições no MIRI seriam absorção molecular real, mas a molécula não está identificada).
- **Texto seguro para a legenda:** "O James Webb detectou metano e dióxido de carbono. Um possível sinal de moléculas ligadas à vida (2025) não foi confirmado e é contestado."

### WASP-17 b

- **Massa:** 0,477 ± 0,033 M_J. Densidade 0,062 da de Júpiter (Southworth et al. 2012). Volume 7,2 vezes o de Júpiter (calculado; a NASA diz mais de sete vezes).
- **Descoberta:** anunciada em 2009 (arXiv, agosto de 2009; ApJ 709, 159, de 2010), por trânsito, levantamento SuperWASP. Órbita retrógrada de 3,7 dias.
- **JWST:**
  - **Nuvens de quartzo (SiO₂), 2023.** Um trânsito com o MIRI LRS mostra absorção extra em 8,6 µm. O modelo com nuvens de SiO₂ é preferido a 3,5–4,2σ sobre atmosfera sem nuvens e a 2,6σ sobre um aerossol genérico. Partículas de cerca de 0,01 µm, em grande altitude (Grant et al. 2023, ApJL 956, L32). Situação: **detecção de aerossol sólida; identificação como quartzo bem apoiada, mas a 2,6σ frente a um aerossol genérico**. A NASA apresenta como a primeira detecção de sílica na atmosfera de um exoplaneta.
  - Vapor de água em abundância acima da solar, H⁻ a 5,1σ e potássio (Louie et al. 2024, AJ).
  - Contraste de cerca de 1.000 K entre dia e noite e ponto quente deslocado 18,7° para leste (Valentine et al. 2024, AJ 168, 123).
  - Lado noturno a 1.005 ± 256 K, albedo de Bond 0,42 +0,06/−0,10 e indício **tentativo** de SO₂ (2,3σ) (Lustig-Yaeger et al. 2025, ApJL 994, L4).

## 4. Aparência provável dos exoplanetas (para as concepções artísticas)

Nenhum dos três foi fotografado. Só existem curvas de luz e espectros. Toda imagem tem de levar o aviso "concepção artística".

**TRAPPIST-1 e — rochoso, superfície desconhecida.**
- Sabe-se: tamanho e massa próximos aos da Terra, densidade de planeta rochoso, sem envoltório de hidrogênio.
- Não se sabe: se tem atmosfera, água ou nuvens. Rocha nua e atmosfera de nitrogênio são igualmente compatíveis com o JWST.
- Iluminação: estrela anã vermelha a 2.566 K, luz alaranjada-avermelhada, quase toda no infravermelho. A estrela apareceria grande no céu.
- Rotação: provavelmente síncrona (um lado sempre de dia). É expectativa teórica, não medida.
- Sugestão: globo rochoso de tons neutros, sob luz avermelhada, terminador nítido. Evitar oceanos azuis, continentes e nuvens brancas como se fossem fato. Se quiser sugerir habitabilidade, usar no máximo uma névoa fina e ambígua.

**K2-18 b — sub-Netuno com atmosfera de hidrogênio.**
- Sabe-se: 2,6 vezes o raio da Terra, densidade baixa (≈ 2,7 g/cm³), atmosfera rica em H₂ com cerca de 1% de CH₄ e CO₂. Não se detectou vapor de água, amônia nem CO no espectro (Hu 2025).
- Provável: névoas de hidrocarbonetos em altitude (Liu et al. 2025; Lavvas et al. 2026).
- Não se sabe: se há oceano por baixo. Nenhuma superfície é visível.
- Iluminação: anã vermelha a 3.457 K, insolação parecida com a da Terra.
- Sugestão: globo liso e enevoado, sem relevo, com faixas muito discretas ou nenhuma, em azul-acinzentado ou verde-azulado pálido. O metano absorve o vermelho, como em Urano e Netuno, mas a cor real é desconhecida. Não desenhar mar, ondas nem continentes.

**WASP-17 b — gigante gasoso quente, inflado e enevoado.**
- Sabe-se: quase o dobro do raio de Júpiter com metade da massa, um dos planetas menos densos conhecidos. Temperatura de equilíbrio de 1.755 K; a NASA cita cerca de 1.500 °C.
- Sabe-se: sempre a mesma face para a estrela (a NASA descreve o planeta como travado por maré), lado noturno cerca de 1.000 K mais frio, ponto mais quente deslocado para leste, ventos de milhares de km/h.
- Sabe-se: névoa de nanocristais de quartzo (≈ 10 nm) em grande altitude, provavelmente na faixa entre dia e noite; vapor de água.
- Iluminação: estrela do tipo F (6.550 a 6.650 K), luz branca um pouco mais azulada que a do Sol.
- Sugestão: esfera grande e difusa, com borda suave por causa da atmosfera estendida, lado diurno claro e leitoso pela névoa, lado noturno com brilho vermelho-escuro (1.000 K emite luz visível fraca). Faixas discretas paralelas ao equador são plausíveis. Sem anéis e sem tempestades nítidas ao estilo de Júpiter.

## 5. Curiosidades (texto curto, base e fonte)

| Corpo | Texto sugerido | Base | Fonte |
|---|---|---|---|
| PSR J0030+0451 | Tem mais massa que o Sol num corpo de 25 km e gira 205 vezes por segundo | 1,34 a 1,44 M☉ (2019); 1,40 ou 1,70 M☉ (2024); 205,53 Hz | Riley 2019; Miller 2019; Vinciguerra 2024 |
| PSR J0030+0451 | Primeira estrela de nêutrons com a superfície mapeada (2019) | mapa das manchas quentes com o NICER, na Estação Espacial | NASA, 12/12/2019 |
| TRAPPIST-1 e | Um dos sete planetas de TRAPPIST-1; fica na zona habitável. O James Webb ainda não sabe se ele tem atmosfera | Gillon 2017; Espinoza 2025; Glidden 2025 | science.nasa.gov (8/9/2025) |
| K2-18 b | O James Webb detectou metano e dióxido de carbono; um possível sinal de vida não foi confirmado | seção 3 | Madhusudhan 2023; Luque 2025; Welbanks 2025 |
| Proxima Centauri | A estrela mais próxima do Sol: 4,25 anos-luz. Leva cerca de 550 mil anos para dar uma volta em torno de Alfa Centauri A e B | Gaia DR3; período orbital ≈ 550.000 anos | Kervella et al. 2017 |
| WASP-17 b | Tem nuvens de cristais de quartzo, cada um com 10 nanômetros | Grant et al. 2023 | science.nasa.gov (16/10/2023) |
| WASP-17 b | Quase o dobro do tamanho de Júpiter com metade da massa; orbita no sentido contrário ao da rotação da estrela | densidade 0,062 da de Júpiter; órbita retrógrada | Southworth 2012; Anderson et al. 2010 |
| Aldebaran | A sonda Pioneer 10 segue na direção dela e deve passar por lá em cerca de 2 milhões de anos | a página da missão informa a direção e o prazo de cerca de dois milhões de anos | science.nasa.gov/mission/pioneer-10 |
| Rigel | Brilha como 60 mil a 120 mil sóis, conforme a medida | 61.515 ± 11.486 L☉ (Baines 2018); log L = 5,08, ou 120 mil L☉ (Moravveji 2012) | Baines 2018; Moravveji 2012 |
| VY Canis Majoris | No lugar do Sol, passaria da órbita de Júpiter | 1.420 R☉ = 6,6 ua (calculado); Júpiter a 5,2 ua, Saturno a 9,6 ua | Wittkowski et al. 2012 |
| Stephenson 2-18 | No lugar do Sol, chegaria perto da órbita de Saturno (se a distância estiver certa) | 1.840 R☉ = 8,6 ua; 2.150 R☉ = 10,0 ua (calculado); Saturno a 9,6 ua | Siebert 2026; Fok 2012 |
| Sirius B | A massa do Sol num corpo menor que a Terra | 1,018 M☉; 5.634 km de raio | Bond et al. 2017 |
| Antares | Primeira estrela, além do Sol, com mapa de velocidades do gás na atmosfera (2017) | o comunicado do ESO descreve o resultado como o primeiro mapa de velocidades na atmosfera de outra estrela; também a imagem mais detalhada de uma estrela até então | ESO eso1726; Ohnaka et al. 2017 (Nature) |
| Arcturus | Tem quase a massa do Sol e 7 bilhões de anos: uma prévia do futuro do Sol | 1,08 ± 0,06 M☉; 7,1 +1,5/−1,2 bilhões de anos | Ramírez & Allende Prieto 2011 |

Atenção à curiosidade de Stephenson 2-18: "passaria da órbita de Saturno" só vale com o valor antigo (2.150 R☉). Com 1.840 R☉ a estrela fica entre Júpiter e Saturno.

## 6. Qual é a "maior estrela conhecida" em 2026?

**Resposta curta: não há uma campeã segura.** As estrelas com raio medido de forma direta (diâmetro angular + paralaxe trigonométrica) empatam em torno de 1.400 a 1.550 R☉. Stephenson 2-18 tem o maior valor nominal, mas é o menos confiável.

| Estrela | Raio | Método | Situação em 2026 |
|---|---|---|---|
| Stephenson 2-18 | ≈ 1.840 R☉ (calculado; +310/−360) com dados de 2026; 2.150 R☉ com dados de 2012 | luminosidade + temperatura, na distância do aglomerado | Maior valor nominal. Distância cinemática (±1 kpc), velocidade radial destoante (93,4 km/s; a mais discrepante do aglomerado), temperatura sem incerteza. Humphreys 2020 trata como provável não membro. Siebert 2026 não consegue reproduzir o espectro de CO em nenhuma distância testada e mantém a estrela como membro por falta de alternativa melhor |
| VX Sagittarii | 1.456 ± 108 R☉ (ciclo calmo) a 1.556 ± 110 R☉ (ciclo ativo); pico de 1.798 ± 127 R☉ em setembro de 2019 | diâmetro angular (VLTI/GRAVITY, 36 épocas em 7 anos) + paralaxe de masers (1,56 ± 0,11 kpc) | **Medida direta mais recente** (Jadlovský et al. 2026, A&A 711, A259). A estrela pulsa: o tamanho muda |
| VY Canis Majoris | 1.420 ± 120 R☉ | diâmetro angular (VLTI/AMBER) + paralaxe de masers | Medida direta, estável na literatura desde 2012. Pode estar superestimada em cerca de 1σ |
| RSGC1-F01 | 1.450 R☉ (Decin 2024, tabela 1, sem incerteza); 1.470 R☉ (calculado de Siebert 2026) | luminosidade + temperatura | Mesmo tipo de estimativa indireta, na distância do aglomerado RSGC1 (6,6 kpc) |
| WOH G64 (Grande Nuvem de Magalhães) | 1.540 R☉ (Levesque 2009); 1.730 R☉ (Ohnaka 2008); ≈ 800 R☉ (Muñoz-Sanchez 2026) | luminosidade + temperatura; distância bem conhecida (≈ 160 mil anos-luz) | **Em mudança e disputada.** Primeira imagem de uma estrela fora da Via Láctea (VLTI, ESO eso2417, 2024). Muñoz-Sanchez et al. 2026 (Nature Astronomy 10, 702): virou hipergigante amarela, 4.800 ± 300 K, cerca de 800 R☉, em sistema binário. Van Loon & Ohnaka 2026 (MNRAS Letters, aceito): espectros de 2024–2025 mostram bandas de TiO, logo a estrela ainda seria uma supergigante vermelha. O comunicado do ESO fala em cerca de 2.000 vezes o tamanho do Sol, acima dos artigos |
| UY Scuti | 1.708 ± 192 R☉ (Arroyo-Torres 2013) | diâmetro angular 5,48 ± 0,10 mas + distância **suposta** de 2,9 kpc | **Destronada.** O raio escala com a distância: R = 589 × d[kpc] R☉ (calculado). A paralaxe do Gaia DR3 (0,5166 ± 0,0494 mas, isto é, 1,94 kpc) daria cerca de 1.140 R☉ (calculado). A astrometria do Gaia é pouco confiável para supergigantes vermelhas, então nenhum dos dois valores é firme |

**Recomendação para o vídeo.**

1. **Opção A (mais rigorosa):** manter VY Canis Majoris como "uma das maiores estrelas com tamanho medido" e apresentar Stephenson 2-18 como "candidata a maior estrela conhecida", com a faixa na tela.
2. **Opção B:** trocar Stephenson 2-18 por VX Sagittarii (≈ 1.500 R☉, medida de 2026) como último degrau, e citar Stephenson 2-18 só no texto.
3. Não usar UY Scuti nem WOH G64 como "a maior".

**Texto sugerido para Stephenson 2-18 (opção A):**
"Stephenson 2-18 — talvez a maior estrela conhecida: cerca de 1.800 vezes o Sol (estimativas de 1.500 a 2.150). O tamanho é calculado pelo brilho, e a distância é incerta."

**Texto sugerido para VY Canis Majoris:**
"≈ 1.420 vezes o Sol (±120), medido por interferometria. Estimativas antigas iam de 600 a mais de 2.000."

Em qualquer das opções, a ordem do vídeo se mantém: Betelgeuse (764) < VY CMa (1.420) < Stephenson 2-18 (1.840, ou 2.150) < órbita de Netuno.

## 7. Dois fatos de ordem conferidos

**(1) Júpiter < Proxima Centauri < WASP-17 b. Confirmado.**

| Corpo | Raio (km) | Em raios de Júpiter | Fonte |
|---|---|---|---|
| Júpiter | 71.492 (equatorial) | 1,00 | IAU 2015 Res. B3 |
| Proxima, medida direta | 98.094 ± 4.870 | 1,37 | Demory et al. 2009 |
| Proxima, valor da lista | 107.277 ± 3.131 | 1,50 | Kervella et al. 2017 |
| WASP-17 b, menor valor moderno | 124.897 ± 5.576 | 1,747 | Sedaghati et al. 2016 |
| WASP-17 b, valor a usar | 138.123 ± 3.789 | 1,932 | Southworth et al. 2012 |

Com qualquer combinação dos valores atuais a ordem vale: o maior valor de Proxima (110.400 km, a +1σ) fica abaixo do menor de WASP-17 b (119.300 km, a −1σ). A única exceção é um ajuste de 2010 com órbita excêntrica (1,51 ± 0,10 R_J, Anderson 2010, caso 2), abandonado depois que a órbita se mostrou circular. Proxima é 50% maior que Júpiter em raio, com cerca de 128 vezes a massa (0,1221 M☉, calculado).

**(2) Cometa 67P < estrela de nêutrons < Eros. Confirmado, com uma ressalva.**

| Corpo | Tamanho | Fonte |
|---|---|---|
| 67P/Churyumov–Gerasimenko | 4,34 × 2,60 × 2,12 km (maior dimensão 4,34 km) | ESA, sci.esa.int |
| PSR J0030+0451 | diâmetro de 23,4 a 28,9 km; com as incertezas, de 21,8 a 30,6 km | Riley 2019; Miller 2019; Vinciguerra 2024 |
| 433 Eros | 34,4 × 11,2 × 11,2 km (maior dimensão 34,4 km) | JPL SBDB (Veverka et al. 2000) |

**Ressalva:** a ordem vale pela **maior dimensão**. O diâmetro médio de Eros (esfera de mesmo volume) é 16,84 ± 0,06 km (JPL SBDB, Yeomans et al. 2000), menor que a estrela de nêutrons. A legenda de Eros deve dizer "34 km no eixo mais longo".

## 8. Incertos, disputados ou não conferidos

**Disputados na literatura**

- **Stephenson 2-18, tudo.** Raio nunca publicado diretamente; depende de luminosidade (2,1 a 6,3 × 10⁵ L☉ conforme o estudo), de uma temperatura atribuída e de uma distância cinemática que só vale se a estrela pertencer ao aglomerado. O número de 2026 vem de um **preprint ainda não revisado** (Siebert et al., submetido à A&A). O valor 2.150 R☉ não está em Fok et al. 2012: é conta feita a partir da tabela deles.
- **Proxima Centauri, raio.** 0,1542 (relação empírica) contra 0,141 (interferometria). Decisão pendente, ver abaixo.
- **PSR J0030+0451, raio.** Modelos de 2024 dão 11,7 km ou 14,4 km; os autores não escolhem um.
- **VY Canis Majoris, raio.** 1.420 ± 120 é o valor aceito hoje, mas os próprios autores o tratam como possível limite superior.
- **Rigel, temperatura.** 12.100 K (espectroscopia) contra 10.556 K (interferometria). A cor da estrela na renderização muda pouco entre as duas.
- **K2-18 b:** CO₂ (contestado em parte), DMS/DMDS (não confirmado), oceano (hipótese). Só o metano e o hidrogênio são firmes.
- **K2-18 b, raio.** 2,61 R⊕ (usado pelo JWST) contra 2,37 R⊕ (padrão do Archive): diferença de 10%, que vem do raio da estrela.
- **WASP-17 b, quartzo.** A identificação da nuvem como SiO₂ é preferida a 2,6σ sobre um aerossol genérico; é um único trânsito.
- **WOH G64.** Dois artigos de 2026 se contradizem sobre a estrela ainda ser supergigante vermelha.
- **Antares × Betelgeuse.** Ordem de tamanho não segura.

**Conferidos só de forma indireta**

- Temperatura de equilíbrio de TRAPPIST-1 e (249,7 ± 2,4 K, Ducrot et al. 2020) e de WASP-17 b (1.755 ± 28 K): lidas no NASA Exoplanet Archive, não no artigo.
- Massa de K2-18 b (Cloutier et al. 2019): lida como citação em Benneke 2019 e Madhusudhan 2023.
- Distância de PSR J0030+0451 de 325 ± 9 pc (Arzoumanian et al. 2018): lida como citação em Vinciguerra 2024. A paralaxe de Ding 2023 foi lida na tabela do artigo.
- Temperatura de Rigel de 12.100 K (Przybilla et al. 2010): lida como citação em Moravveji 2012.
- Ohnaka et al. 2017 (Nature, Antares) e Ohnaka et al. 2008 (1.730 R☉ para WOH G64): lidos pelo comunicado do ESO e por citação em Ohnaka 2024.
- Candidatura de K2-18 b em Foreman-Mackey et al. 2015: lida como citação em Montet 2015.
- Raios alternativos de WASP-17 b e de K2-18 b (Sedaghati 2016, Stassun 2017, Triaud 2010, Sarkis 2018, Benneke 2017, Grimm 2018): lidos no NASA Exoplanet Archive ou na tabela comparativa de Southworth 2012, não nos artigos.
- Monnier et al. 2004 (≈ 3.000 R☉ para VY CMa) e Choi et al. 2008: lidos como citação em Humphreys 2006, Massey 2006 e Zhang 2012.
- Referências de revista (volume e página) de Agol 2021, Hu 2025, Allen 2025, Tsai 2026 e Binet 2026: não conferidas; cito o arXiv.

**Não conferidos ou não encontrados**

- **TRAPPIST-1 e, resultado final dos 15 trânsitos:** não encontrei publicação até setembro de 2026 (busca no arXiv). Pode existir algo mais recente.
- **SIMBAD:** consultado no espelho do CfA, porque o servidor principal recusou conexão. O espelho pode estar ligeiramente desatualizado.
- **Tipo espectral de Stephenson 2-18:** o SIMBAD não lista; usei M5–M6 de Davies 2007.
- **Rotação síncrona de TRAPPIST-1 e e de K2-18 b:** expectativa teórica, sem medida.
- **Cores dos três exoplanetas:** nenhuma medida. As sugestões da seção 4 são inferência a partir da composição.
- **Relação massa de Proxima / massa de Júpiter (128):** calculada com constantes de memória, não conferida.
- Um resultado de busca listou um artigo de 31/3/2026 sobre "canabinoides em K2-18 b". É brincadeira de 1º de abril e foi ignorado.

**Decisões que ficam com você**

1. **Proxima:** manter 0,1542 R☉ (215 mil km, valor mais citado, mas de relação empírica) ou trocar por 0,141 R☉ (196 mil km, a medida direta). A ordem no vídeo não muda.
2. **Stephenson 2-18:** atualizar de "≈ 3 bilhões de km" para "≈ 2,6 bilhões de km (2,1 a 3,0)", ou manter 2.150 R☉ com aviso, ou trocar por VX Sagittarii (seção 6).
3. **Eros:** deixar explícito "eixo mais longo" na legenda, por causa da ressalva da seção 7.
4. **Sirius B, Antares e Arcturus:** se entrarem, Sirius B fica antes de TRAPPIST-1 e, e Antares fica logo antes de Betelgeuse com ordem incerta.

## 9. Endereços das fontes

**Catálogos e bases**
- NASA Exoplanet Archive (TAP): https://exoplanetarchive.ipac.caltech.edu/TAP/sync (tabelas `ps` e `pscomppars`)
- SIMBAD, espelho do CfA: https://simbad.cfa.harvard.edu/simbad/
- JPL Small-Body Database (Eros, 67P): https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=433&phys-par=1
- ESA, cometa 67P: https://sci.esa.int/web/rosetta/-/14615-comet-67p
- IAU 2015 Res. B3: https://arxiv.org/abs/1510.07674

**TRAPPIST-1 e**
- Agol et al. 2021: https://arxiv.org/abs/2010.01074
- Gillon et al. 2017: https://arxiv.org/abs/1703.01424
- Espinoza et al. 2025: https://arxiv.org/abs/2509.05414 (doi:10.3847/2041-8213/adf42e)
- Glidden et al. 2025: https://arxiv.org/abs/2509.05407 (doi:10.3847/2041-8213/adf62e)
- Allen et al. 2025: https://arxiv.org/abs/2512.07695
- NASA, 8/9/2025: https://science.nasa.gov/missions/webb/nasa-webb-looks-at-earth-sized-habitable-zone-exoplanet-trappist-1-e

**K2-18 b**
- Montet et al. 2015: https://arxiv.org/abs/1503.07866
- Benneke et al. 2019: https://arxiv.org/abs/1909.04642
- Madhusudhan et al. 2023: https://arxiv.org/abs/2309.05566 (doi:10.3847/2041-8213/acf577)
- Madhusudhan et al. 2025: https://arxiv.org/abs/2504.12267 (doi:10.3847/2041-8213/adc1c8)
- Schmidt et al. 2025: https://arxiv.org/abs/2501.18477
- Taylor 2025: https://arxiv.org/abs/2504.15916
- Welbanks et al. 2025: https://arxiv.org/abs/2504.21788 (doi:10.1038/s41550-025-02730-4)
- Luque et al. 2025: https://arxiv.org/abs/2505.13407
- Pica-Ciamarra et al. 2025: https://arxiv.org/abs/2505.10539
- Hu et al. 2025: https://arxiv.org/abs/2507.12622
- Stevenson et al. 2025: https://arxiv.org/abs/2508.05961
- Liu et al. 2025 (névoas): https://arxiv.org/abs/2509.10947
- Fernández-Rodríguez et al. 2026: https://arxiv.org/abs/2510.18098 (doi:10.1051/0004-6361/202557718)
- Tsai et al. 2026: https://arxiv.org/abs/2603.19803
- Lavvas et al. 2026 (névoas e nuvens): https://arxiv.org/abs/2603.26474
- Binet et al. 2026: https://arxiv.org/abs/2609.05264
- Wogan et al. 2024: https://arxiv.org/abs/2401.11082 ; Shorttle et al. 2024: https://arxiv.org/abs/2401.05864
- NASA, 11/9/2023: https://science.nasa.gov/universe/exoplanets/webb-discovers-methane-carbon-dioxide-in-atmosphere-of-k2-18-b/

**WASP-17 b**
- Anderson et al. 2010 (descoberta): https://arxiv.org/abs/0908.1553
- Anderson et al. 2011: https://arxiv.org/abs/1101.5620
- Southworth et al. 2012: https://arxiv.org/abs/1207.5797 ; constantes em Southworth 2011: https://arxiv.org/abs/1107.1235
- Grant et al. 2023: https://arxiv.org/abs/2310.08637 (doi:10.3847/2041-8213/acfc3b)
- Valentine et al. 2024: https://arxiv.org/abs/2410.08148
- Louie et al. 2024: https://arxiv.org/abs/2412.03675
- Lustig-Yaeger et al. 2025: https://arxiv.org/abs/2510.06169 (doi:10.3847/2041-8213/ae17ae)
- NASA, 16/10/2023: https://science.nasa.gov/missions/webb/webb-detects-tiny-quartz-crystals-in-clouds-of-hot-gas-giant

**Estrela de nêutrons**
- Riley et al. 2019: https://arxiv.org/abs/1912.05702
- Miller et al. 2019: https://arxiv.org/abs/1912.05705
- Vinciguerra et al. 2024: https://arxiv.org/abs/2308.09469
- Ding et al. 2023 (paralaxe VLBI): https://arxiv.org/abs/2212.06351
- NASA, 12/12/2019: https://www.nasa.gov/feature/goddard/2019/nasa-s-nicer-delivers-best-ever-pulsar-measurements-1st-surface-map

**Estrelas**
- Proxima: Kervella et al. 2017, https://arxiv.org/abs/1611.03495 ; Demory et al. 2009, https://arxiv.org/abs/0906.0602
- Sirius B: Bond et al. 2017, https://arxiv.org/abs/1703.10625
- Arcturus: Ramírez & Allende Prieto 2011, https://arxiv.org/abs/1109.4425
- Aldebaran: Richichi & Roccatagliata 2005, https://arxiv.org/abs/astro-ph/0502181 ; Hatzes et al. 2015, https://arxiv.org/abs/1505.03454 ; Heiter et al. 2015, https://arxiv.org/abs/1506.06095 ; Pioneer 10, https://science.nasa.gov/mission/pioneer-10/
- Rigel: Baines et al. 2018, https://arxiv.org/abs/1712.08109 ; Moravveji et al. 2012, https://arxiv.org/abs/1201.0843
- Antares: Ohnaka et al. 2013, https://arxiv.org/abs/1304.4800 ; ESO eso1726, https://www.eso.org/public/news/eso1726/
- VY CMa: Wittkowski et al. 2012, https://arxiv.org/abs/1203.5194 ; Zhang et al. 2012, https://arxiv.org/abs/1109.3036 ; Massey, Levesque & Plez 2006, https://arxiv.org/abs/astro-ph/0604253 ; Humphreys 2006, https://arxiv.org/abs/astro-ph/0610433
- Stephenson 2-18: Davies et al. 2007, https://arxiv.org/abs/0708.0821 ; Fok et al. 2012, https://arxiv.org/abs/1209.6427 ; Negueruela et al. 2012, https://arxiv.org/abs/1208.3282 ; Humphreys et al. 2020, https://arxiv.org/abs/2008.01108 ; Siebert et al. 2026, https://arxiv.org/abs/2609.31362
- VX Sgr: Jadlovský et al. 2026, https://arxiv.org/abs/2604.21621
- RSGC1-F01: Decin et al. 2024, https://arxiv.org/abs/2303.09385
- UY Scuti: Arroyo-Torres et al. 2013, https://arxiv.org/abs/1305.6179
- WOH G64: Levesque et al. 2009, https://arxiv.org/abs/0903.2260 ; Ohnaka et al. 2024, https://arxiv.org/abs/2412.01921 ; ESO eso2417, https://www.eso.org/public/news/eso2417/ ; Muñoz-Sanchez et al. 2026, https://arxiv.org/abs/2411.19329 (doi:10.1038/s41550-026-02789-7) ; van Loon & Ohnaka 2026, https://arxiv.org/abs/2601.02057
