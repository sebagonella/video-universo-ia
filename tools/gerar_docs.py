"""Gera docs/LISTA-etapa2.md e docs/DADOS.md a partir de out/corpos.json (node tools/exportar_dados.mjs).
uso: node tools/exportar_dados.mjs > out/corpos.json && python3 -I tools/gerar_docs.py"""
import json
d = json.load(open('out/corpos.json')); C = d['corpos']; MG = d.get('mergulho')
LY, AU = 9.4607304725808e12, 149597870.7
def br(v, nd=0): return f'{v:,.{nd}f}'.replace(',', 'X').replace('.', ',').replace('X', '.')
def raio(c):
    r, rp = c['Rkm'], c['Rpkm']
    if r < 1: return f'{br(r * 1000, 1)} m'
    if r < 1e9: return f'{br(r, 1)} km' + (f' (polar {br(rp, 1)} km)' if abs(r - rp) > 1e-6 * r else '')
    if r < 0.05 * LY: return f'{br(r / AU, 2)} ua'
    al = r / LY
    return f'{br(al, 2)} al' if al < 1e3 else f'{br(al / 1e3, 1)} mil al' if al < 1e6 else f'{br(al / 1e6, 2)} milhões de al' if al < 1e9 else f'{br(al / 1e9, 1)} bilhões de al'
def tempo(t): return f'{int(t // 60)}:{int(t % 60):02d}'
IMG = {'rocky': 'real', 'gas': 'real', 'earth': 'real', 'ringed': 'real', 'star': 'artística', 'exo': 'artística', 'image': 'real (foto)', 'mesh': 'modelo 3D real', 'orbits': 'diagrama', 'points': 'diagrama', 'emissive': 'visualização'}
def imagem(c):
    cr = c['credito']
    if cr.startswith('Simulação'): return 'simulação'
    if cr.startswith('Concepção artística'): return 'artística'
    if cr.startswith('Diagrama'): return 'diagrama (dados reais)'
    if cr.startswith('Visualização'): return 'visualização (dados reais)'
    return IMG[c['kind']]
# situação do tamanho e fonte principal (detalhes e endereços em docs/pesquisa/)
S = {
 'dimorphos': ('conferido · modelo 3D: 179 × 169 × 115 m, volume equivalente a 150 m', 'Daly et al. 2023 (Nature); modelo SPC da DART (PDS)', 'A'), 'bennu': ('conferido · dois modelos (484,4 m e 489,9 m)', 'JPL SBDB (Daly et al. 2020); modelo PDS', 'A'),
 'c67p': ('**discrepância**: 4,34 km (ficha da ESA) × 5,0 km (modelo 3D oficial)', 'ESA; modelo SHAP5 (PDS)', 'A'),
 'neutron': ('**disputado**: 23 a 29 km conforme o modelo', 'Riley 2019; Miller 2019; Vinciguerra 2024 (NICER)', 'B'),
 'eros': ('conferido · 34,4 km publicado, 32,8 km no modelo 3D (volume 2.507 km³, publicado 2.503)', 'JPL SBDB (Veverka et al. 2000); modelo Gaskell da NEAR (PDS)', 'A'), 'vesta': ('conferido', 'JPL SBDB (Park et al. 2025)', 'A'),
 'ceres': ('conferido', 'JPL SSD e SBDB (Park et al. 2016)', 'A'), 'plutao': ('conferido', 'Nimmo et al. 2017; JPL SSD', 'A'), 'lua': ('conferido', 'JPL SSD (Archinal et al. 2018)', 'etapa 1'),
 'mercurio': ('conferido', 'JPL SSD; Horizons', 'A'), 'ganimedes': ('conferido', 'JPL SSD (satélites); Horizons', 'A'), 'marte': ('conferido', 'JPL SSD; Horizons', 'A'),
 'trappist1e': ('conferido (± 1,4%)', 'Agol et al. 2021', 'B'), 'venus': ('conferido', 'JPL SSD; NSSDC', 'A'), 'terra': ('conferido', 'JPL Horizons', 'etapa 1'),
 'k218b': ('**disputado**: 2,61 R⊕ (usado pelo JWST) × 2,37 R⊕', 'Benneke et al. 2019', 'B'), 'netuno': ('conferido', 'JPL SSD; IAU', 'A'), 'urano': ('conferido', 'JPL SSD; Horizons', 'A'),
 'saturno': ('conferido', 'JPL SSD; Horizons; NSSDC (anéis)', 'A'), 'jupiter': ('conferido', 'JPL Horizons; IAU 2015 B3', 'etapa 1'),
 'proxima': ('**incerto**: 0,154 R☉ (relação empírica) × 0,141 R☉ (medida direta)', 'Kervella et al. 2017; Demory et al. 2009', 'B'),
 'wasp17b': ('conferido (outras análises: 1,75 a 1,99 R_J)', 'Southworth et al. 2012', 'B'), 'sol': ('valor nominal, exato por definição', 'IAU 2015 Res. B3', 'etapa 1'), 'sirius': ('conferido', 'Bond et al. 2017', 'etapa 1'),
 'aldebaran': ('conferido (± 0,7 R☉)', 'Hatzes et al. 2015; Richichi & Roccatagliata 2005', 'B'), 'rigel': ('**incerto**: +6/−7 R☉', 'Baines et al. 2018', 'B'),
 'betelgeuse': ('**disputado**: 700 a 1.000 R☉', 'Joyce et al. 2020', 'etapa 1'), 'vycma': ('conferido (± 120 R☉; pode ser limite superior)', 'Wittkowski et al. 2012', 'B'),
 'st218': ('**muito incerto**: 1.500 a 2.150 R☉; nenhum artigo publica o raio', 'calculado de Siebert et al. 2026 (preprint) e Fok et al. 2012', 'B'),
 'orbita': ('conferido', 'JPL SSD', 'C'), 'oort': ('**hipotética**: borda externa entre 10 mil e 100 mil ua', 'NASA Science', 'C'),
 'omegacen': ('depende da definição: 52 al (meia-luz) a ≈ 500 al (maré)', 'ESO eso0844; Harris 1996; Baumgardt', 'C'), 'jades': ('conferido (± 130 al)', 'Carniani et al. 2024 (Nature)', 'C'),
 'lmc': ('depende da definição: ≈ 15 mil al (parte brilhante) a 32,5 mil al (isófota)', 'RC3 via NED; Pietrzyński et al. 2019', 'C'),
 'vialactea': ('valor redondo; 87 mil al pela isófota usada nas outras galáxias', 'NASA; Goodwin et al. 1998', 'C'), 'andromeda': ('conferido: 138 a 152 mil al pela isófota; "220 mil" não conferido', 'RC3 via NED; Li et al. 2021', 'C'),
 'ic1101': ('**incerto**: 293 a 443 mil al; o halo difuso chega a ≈ 4 milhões', 'RC3 via NED; Uson et al. 1991', 'C'), 'grupolocal': ('conferido (± 0,5 milhão); "10 milhões" na NASA, sem definição', 'McConnachie 2012', 'C'),
 'virgem': ('depende da definição: 10 a 15 milhões de al', 'Kashibadze et al. 2020; Mei et al. 2007', 'C'), 'laniakea': ('**fronteira disputada** (pode ser parte de uma bacia maior)', 'Tully et al. 2014; Valade et al. 2024', 'C'),
 'quipu': ('alegação recente de um único grupo (2025)', 'Böhringer et al. 2025', 'C'), 'universo': ('92,3 (Planck 2018) a 93,2 (WMAP) bilhões de al', 'Planck 2018 VI; Gott et al. 2005', 'C'),
}
assert all(c['id'] in S for c in C), [c['id'] for c in C if c['id'] not in S]
tot = d['total']

# ------------------------------------------------------------------ lista
L = ['# Lista de corpos do vídeo completo (v2)', '',
     f'Versão do render final da v2 (1440p, 60 quadros por segundo): {len(C)} corpos' + (' e o mergulho de volta à Terra' if MG else '') + f', {int(round(tot) // 60)} min {int(round(tot) % 60):02d} s. Valores já conferidos pela pesquisa (ver `docs/DADOS.md`).', '',
     '- **Tempo** = viagem da câmera até o corpo + apresentação. A câmera não para: durante a apresentação ela segue num zoom lento. O cartão de cada corpo fica na tela de 6 a 9 s.',
     '- **Imagem**: "real" usa foto, mapa ou modelo de sonda ou telescópio; "artística" e "simulação" são geradas por código, com aviso no cartão; "diagrama" e "visualização" são desenhos em escala feitos com dados reais.', '',
     '| # | Início | Corpo | Categoria | Tamanho no cartão | Tempo | Imagem |', '|---|---|---|---|---|---|---|']
for c in C:
    L.append(f"| {c['n']} | {tempo(c['inicio'])} | {c['nome']} | {c['tipo']} | {c['linhas'][0][1]} | {br(c['viagem'] + c['parada'], 1)} s | {imagem(c)} |")
if MG:
    L += ['', f'## Mergulho de volta à Terra ({tempo(MG["inicio"])} a {tempo(MG["fim"])})', '',
     f'Depois do universo observável, um zoom contínuo de volta ao ponto "Você está aqui": teia cósmica por dentro, galáxias reais, Grupo Local, Via Láctea, estrelas com nome, nuvem de Oort, órbitas do Sistema Solar, Sol e Lua passando, até a Terra encher a altura da tela em {tempo(MG["terra"])}, girando, com "Você está aqui" e escurecimento lento até o fim. Só os nomes de quem passa aparecem, sem cartões.']
L += ['', '## O que mudou na v2', '',
 '- **Movimento**: câmera contínua, 60 quadros por segundo, desfoque de movimento nas passagens rápidas; todos os corpos giram.',
 '- **Asteroides e cometa**: Dimorphos, Bennu, 67P e Eros como modelos 3D oficiais das missões. O Eros passou a medir 32,8 km, a maior corda do modelo.',
 '- **Estrelas e Sol**: texturas novas, Sol com granulação ampliada e proeminências ilustrativas; estrela de nêutrons com feixes ilustrativos.',
 '- **Galáxias**: maiores no quadro; Omega Centauri e IC 1101 simulados, JADES-GS-z14-0 como concepção artística, Andrômeda em luz visível (Hubble, 2025).',
 '- **Estruturas e universo**: galáxias desenhadas pelo tipo, no tamanho real; universo com teia cósmica simulada e a casca da radiação cósmica de fundo.',
 '- **Na tela**: régua de potências de dez, tamanho de cada salto e o aviso "já é menor que um pixel" para a Terra, o Sol e a Via Láctea.',
 '- **Final**: o mergulho de volta à Terra, com a Terra nova (também usada na fila).']
L += ['', '## O que mudou na primeira versão da lista (v1, pesquisa de 2026-11-23)', '',
 '- **Stephenson 2-18**: de ≈ 3 para ≈ 2,6 bilhões de km. Um estudo de 2026 baixou o brilho estimado; o valor continua muito incerto.',
 '- **IC 1101**: de ≈ 500 mil para ≈ 360 mil anos-luz. O número de "milhões de anos-luz" que circula é o halo de luz difusa, não o corpo da galáxia.',
 '- **Grupo Local** (7 milhões) e **Aglomerado de Virgem** (11 milhões): valores com definição publicada, no lugar de 10 e 15 milhões.',
 '- **Cometa 67P**: ≈ 5 km, medido no modelo 3D oficial; a ficha da ESA diz 4,3 km. Ele entra como modelo 3D, porque as fotos da ESA têm licença que obrigaria o vídeo a adotar a mesma licença.',
 '- **Ganimedes** 5.262 km, **Vesta** 523 km, **JADES-GS-z14-0** ≈ 1.700 anos-luz, **Quipu** ≈ 1,4 bilhão de anos-luz: ajustes de arredondamento.',
 '- **Vênus** aparece com nuvens simuladas, porque não existe mapa das nuvens em luz visível; **TRAPPIST-1 e** é desenhado como rocha neutra, porque o JWST ainda não confirmou atmosfera.',
 '', '## Decisões embutidas', '',
 '- **Ordem estrita de tamanho.** As categorias se misturam: Ganimedes vem depois de Mercúrio, os exoplanetas ficam entre os planetas, e Proxima Centauri é menor que o exoplaneta WASP-17 b.',
 '- **Ponte entre estrelas e galáxias**: órbita de Netuno, Nuvem de Oort e Omega Centauri. Sem elas o zoom passaria por um salto de 5 milhões de vezes.',
 '- **Estrela de nêutrons**: não é buraco negro; entra entre o cometa 67P e Eros.',
 '- **Descobertas recentes**: Dimorphos (DART, 2022), amostra de Bennu (2023), TRAPPIST-1 e, K2-18 b e WASP-17 b (JWST), Omega Centauri (Hubble, 2024), JADES-GS-z14-0 (JWST, 2024), Quipu (2025), foto de Virgem (Observatório Rubin, 2025), companheira de Betelgeuse (2026), Voyager 1 a um dia-luz (novembro de 2026).',
 '', '## Corpos que ficaram de fora (cada um soma cerca de 6,5 s)', '',
 '1. Sirius B, anã branca do tamanho da Terra (entraria entre Marte e TRAPPIST-1 e)', '2. Titã, a lua com atmosfera (só há mapa em infravermelho; a névoa seria simulada)',
 '3. Antares (680 R☉; a ordem em relação a Betelgeuse não é segura)', '4. Porphyrion, jatos de 21 a 23 milhões de anos-luz (2024)', '5. Arcturus (25 R☉)',
 '6. Grande Muralha Hércules–Corona Borealis (existência contestada)', '',
 '## Áudio', '', 'Trilha composta por código para este vídeo (`tools/trilha.py`; arquivo `out/v2/audio/trilha_v2_m.wav`), sincronizada com a linha do tempo da câmera: cada corpo acrescenta uma nota, cada categoria muda a harmonia, ondas de cordas nas chegadas (sem sinos), subidas e impactos nos grandes saltos, quase silêncio na nuvem de Oort e logo antes do universo, clímax em ré maior. No mergulho a harmonia desce até resolver num ré maior calmo quando a Terra enche a tela, e escurece em 9 s com a imagem. Volume normalizado em −16 LUFS, pico em −1,2 dBFS.']
open('docs/LISTA-etapa2.md', 'w').write('\n'.join(L) + '\n')

# ------------------------------------------------------------------ dados
D = ['# Dados do vídeo completo', '',
 'Valores usados na renderização e nos cartões, com a situação de cada um e a fonte principal. Conferidos em 2026-11-23; imagens, métodos e licenças atualizados para a v2 em 2026-12-05.',
 'Os valores completos, as incertezas, as alternativas publicadas e os endereços das fontes estão nos relatórios de pesquisa:', '',
 '- `docs/pesquisa/A-sistema-solar.md` (coluna "ver" = A)', '- `docs/pesquisa/B-exoplanetas-estrelas.md` (B)', '- `docs/pesquisa/C-galaxias-estruturas.md` (C)', '- `docs/DADOS-teste.md` (etapa 1)', '',
 '## Tamanho (o que define a proporção na tela)', '',
 '"Raio usado" é o que entra na renderização. Em corpos irregulares e estruturas sem borda, é a metade do tamanho mostrado no cartão.', '',
 '| # | Corpo | Raio usado | Tamanho no cartão | Situação | Fonte principal | Ver |', '|---|---|---|---|---|---|---|']
for c in C:
    s = S[c['id']]
    D.append(f"| {c['n']} | {c['nome']} | {raio(c)} | {c['linhas'][0][1]} | {s[0]} | {s[1]} | {s[2]} |")
D += ['', '## Comparação, distância e curiosidade de cada cartão', '', '| Corpo | Comparação | Distância | Curiosidade |', '|---|---|---|---|']
for c in C:
    D.append(f"| {c['nome']} | {c['linhas'][1][1]} | {c['linhas'][2][1]} | {c['fato']} |")
D += ['', 'A base e a fonte de cada curiosidade estão nas seções "Curiosidades" dos três relatórios de pesquisa.', '',
 '## Créditos mostrados na tela', '', '| Corpo | Crédito no cartão |', '|---|---|']
for c in C: D.append(f"| {c['nome']} | {c['credito']} |")
D += ['', '## Valores incertos, disputados ou que dependem da definição', '']
for c in C:
    st = S[c['id']][0]
    if '**' in st or 'depende' in st or 'alegação' in st or 'redondo' in st or '92,3' in st: D.append(f"- **{c['nome']}**: {st.replace('**', '')}. Fonte: {S[c['id']][1]}.")
D += ['', 'Os itens marcados como "NÃO CONFERIDO" em cada relatório de pesquisa continuam valendo; nenhum deles aparece nos cartões.', '',
 '## Como a escala é garantida', '',
 '- **Projeção ortográfica.** O tamanho de cada corpo na tela vem direto do raio usado, sem perspectiva. Dois corpos no mesmo quadro estão sempre na proporção real.',
 '- **Verificação na imagem.** `tools/verificar_escala.py` mede a borda do corpo em foco e do anterior no meio de cada parada. Resultado na v2 (quadros em 2560 × 1440, 2026-12-05): 49 bordas medidas, desvio médio de +0,16 px. Exceções esperadas: Terra (+1,7 px, halo da atmosfera), Sol (+2,1 px, cromosfera e proeminências na borda) e hipergigantes de borda difusa (VY CMa −1,5 px; Stephenson 2-18 −3,2 px). Na v1 (4K): 49 bordas, +0,05 px.',
 '- **Fotos de galáxias e aglomerados.** A escala física é a escala angular da imagem vezes a distância adotada (valores em `assets/raw/s2/MANIFEST-C.md`). As escalas de JADES, GALEX e WISE foram medidas pela posição de estrelas e galáxias de catálogo, não declaradas pela fonte.',
 '- **Dimorphos, Bennu, cometa 67P e Eros em 3D.** Desde a v2 os quatro entram como modelos de forma oficiais das missões (PDS), na escala do próprio modelo, girando. A cor e o relevo menor que a resolução do modelo são simulados (aviso no cartão). No Dimorphos a sonda DART viu só cerca de um terço da superfície; o resto do modelo é forma estimada, e o lado fotografado fica de frente durante a apresentação. O Eros usa a maior corda do modelo (32,8 km) como tamanho; a ficha da NASA diz 34,4 km.',
 '- **JADES-GS-z14-0.** Na foto real do JWST cada pixel vale 323 anos-luz e a galáxia mede cerca de 5 pixels. Na v2 ela é uma concepção artística no tamanho medido (≈ 1.700 anos-luz): núcleo compacto e regiões de formação de estrelas geradas por código, com aviso no cartão.',
 '- **Omega Centauri e IC 1101 (simulações).** Omega Centauri: 300 mil estrelas em 3D com o perfil de King e as populações medidas, calibradas pela foto do ESO. IC 1101: perfil de luz de galáxia elíptica e aglomerados globulares em 3D, calibrados pela foto do Legacy Surveys. As fotos servem só de referência e não aparecem.',
 '- **Diagramas.** Grupo Local: posições 3D de McConnachie (2012). Virgem: posições no plano do céu das galáxias do 2MRS a até 6,7° de M87. Laniakea e Quipu: galáxias do 2MRS com distância = velocidade / 70 km/s/Mpc, em amostra limitada em volume; as posições ignoram velocidades peculiares. O contorno de Laniakea é um círculo aproximado.',
 '- **Galáxias dos diagramas (v2).** Cada uma é desenhada pelo tipo do catálogo (elíptica, espiral ou irregular), no tamanho real, sem ampliação. O diâmetro de cada galáxia é estimado pela luminosidade (D ∝ L^0,35, calibrado na Via Láctea, 30 mil parsecs), menos para Via Láctea, Andrômeda, Triângulo e as Nuvens de Magalhães, que usam o valor medido. Em Laniakea e Quipu uma névoa fraca, do tamanho físico de cada galáxia, soma-se e revela filamentos e vazios.',
 '- **Universo observável.** Esfera de 93 bilhões de anos-luz. Dentro, teia cósmica simulada na escala real (espuma de Voronoi com células de ≈ 300 milhões de anos-luz; não é uma simulação física). Na borda, a casca da radiação cósmica de fundo, com o padrão do mapa real do WMAP, na cor de ≈ 3.000 K que essa luz tinha ao ser emitida. A frase final (a Via Láctea ocuparia ≈ 0,001 pixel) é calculada pela própria cena.',
 '- **Mergulho de volta à Terra.** Posições e tamanhos reais em cada camada: galáxias do 2MRS, Grupo Local de McConnachie (2012), estrelas do HYG 4.1 (Hipparcos, Yale, Gliese), órbitas reais do Sistema Solar, Lua na distância real. O HYG é limitado em brilho: para cada faixa de brilho, usa as estrelas reais até o raio em que o catálogo é completo (de 50 a 1.500 anos-luz) e, além dele, estrelas simuladas com a mesma densidade e as mesmas cores. Ilustrados, com aviso fixo na tela: Via Láctea vista de fora, nuvem de Oort e essas estrelas simuladas.',
 '- **Fora de escala**, com aviso fixo na tela: espaçamento entre os corpos, velocidade de rotação e brilho. Nos diagramas, os pontos e os planetas são ampliados, e a órbita de Netuno é vista inclinada (a largura está em escala).',
 '', '## Imagens, modelos e licenças', '',
 'Origem, endereço e licença de cada arquivo: `assets/raw/s2/MANIFEST-A.md` e `assets/raw/s2/MANIFEST-C.md`. Comandos de download: `tools/fetch_s2_A.sh`, `tools/fetch_s2_C.sh` e `tools/fetch_textures.sh`.', '',
 '| Licença | Material |', '|---|---|',
 '| Domínio público ou uso livre com crédito (NASA, USGS, PDS) | Lua, Júpiter, Mercúrio, Marte, Ganimedes, Vesta, Ceres, Plutão; Terra (NASA Blue Marble de dezembro de 2004, nuvens do Blue Marble, luzes do Black Marble 2016, relevo GEBCO 2008 pela NASA Visible Earth); modelos 3D de Dimorphos, Bennu, 67P e Eros (PDS); Via Láctea (concepção artística); mapa da radiação cósmica de fundo (WMAP); fundo estelar |',
 '| CC BY 4.0 (exige crédito) | Andrômeda (mosaico do Hubble de 2025, ESA/Hubble), Grande Nuvem de Magalhães e foto de Virgem (NOIRLab / Rubin), Urano (Solar System Scope) |',
 '| Só como referência (não aparecem no vídeo) | Omega Centauri (ESO, CC BY 4.0) e IC 1101 (Legacy Surveys), que calibram as simulações; foto do JWST de JADES-GS-z14-0 |',
 '| CC BY-SA 4.0 (crédito; obras derivadas sob a mesma licença) | Catálogo de estrelas HYG 4.1 (astronexus.com), usado no mergulho. Posições de estrelas são dados; mantido com crédito, vídeo com a licença padrão do YouTube (decisão de 2026-12-05, ver a entrega) |',
 '| Uso livre com crédito, sem republicar os arquivos | Netuno, Saturno e perfil dos anéis, criados por Björn Jónsson a partir de dados da Voyager e da Cassini. Podem aparecer no vídeo; os arquivos não devem ir para um repositório público |',
 '| Evitada | Fotos do cometa 67P da câmera NAVCAM (ESA, CC BY-SA 3.0 IGO): obrigariam o vídeo a adotar a mesma licença. Estão baixadas, mas não são usadas |',
 '| Catálogos (uso livre com citação) | McConnachie 2012; 2MRS (Huchra et al. 2012); Böhringer et al. 2025 |',
 '', '## Alterações feitas nas imagens', '',
 '- Mapas reduzidos para 4.096 px de largura (Netuno e Urano: 2.048 px; Terra: 8.192 px).',
 '- **Terra** (`tools/prep_terra.py`): Blue Marble sem relevo sombreado; lagos que vêm quase pretos recebem a cor do oceano profundo; relevo do GEBCO realçado 2×; a atmosfera é calculada (espalhamento de Rayleigh e Mie e camada de ozônio).',
 '- **Mercúrio**: o mosaico da MESSENGER usa um filtro infravermelho no canal vermelho; a cor foi atenuada para perto do cinza natural e as falhas sem dado foram preenchidas com a vizinhança.',
 '- **Plutão**: mapa em cor realçada, atenuada. A metade sul não tem dado (noite polar em 2015) e aparece escura.',
 '- **Ganimedes**: falhas sem dado preenchidas com a vizinhança. **Marte**: o canal verde do mosaico da USGS é sintético; na v2 as regiões escuras, que saíam azuladas, foram puxadas para o tom das fotos em cor real (`tools/corrigir_marte.py`).',
 '- **Vesta e Ceres**: só existem mosaicos globais em tons de cinza; receberam um leve tom neutro.',
 '- **Modelos 3D**: vértices repetidos nas arestas dos modelos (Bennu, Eros) foram soldados para não haver costura na luz (`tools/prep_mesh.py`). As fotos de Dimorphos, Bennu e Eros da v1 ficaram fora do vídeo.',
 '- **Anéis de Saturno**: leve tom bege aplicado ao perfil de brilho.',
 '- **Andrômeda**: o mosaico do Hubble cobre só a faixa central do disco. As bordas foram completadas pelo lado oposto refletido e, mais longe, por um disco suave ajustado ao perfil da própria foto, sem repetir M32 (`tools/compor_m31.py`); o cartão avisa.',
 '- **Radiação cósmica de fundo**: o mapa do WMAP (cores falsas, diferenças de ± 200 µK), reprojetado de Mollweide para a esfera, entra só como padrão de intensidade da casca, pintada em tom laranja.']
open('docs/DADOS.md', 'w').write('\n'.join(D) + '\n')
print('ok', len(L), len(D))
