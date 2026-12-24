// Respostas escritas de outro jeito que o modelo: as boas têm de passar, as fracas têm de ser recusadas.
// Nasceu da revisão de conteúdo; quando alguém contar que uma resposta boa foi recusada, ela entra aqui.
// Uso: node testes/respostas.test.mjs
import fs from 'fs';
import { vale } from './apoio.mjs';
const C = JSON.parse(fs.readFileSync(new URL('../conteudo/jogo.json', import.meta.url), 'utf8'));
const ex = onde => { const [a, b] = onde.split('.'); return a === 'projeto' ? C.projeto.entregas.find(e => e.id === b).exercicio : C.missoes[a].etapas[b - 1] || C.missoes[a].transf; };
const CX = '\n\nPara os visitantes da festa.\n\n- [ ] Cada show tem nome e hora\n- [ ] Todos os links abrem\n- [ ] Diz o local de cada um\n\nFora do escopo: mapa';
const CXE = '\n\nFor the visitors to the party.\n\n- [ ] Each show has a name and a time\n- [ ] Every link opens\n- [ ] Says the place of each one\n\nOut of scope: the map';
const BIA = 'Co-authored-by: Bia Prado <12345678+bia-prado@users.noreply.github.com>';
const LINKS = '- [Guia do bairro](https://github.com/colonia/guia-do-bairro): fiz o mapa\n- [Trilhas da serra](https://github.com/serra/trilhas): corrigi uma distância';

const CASOS = {
  'm01b.3': { pt: { sim: ['Remove o horário de domingo da biblioteca\n\nFechada aos domingos até março: telhado em obras.', 'Remove o horário de domingo da biblioteca\n\nO telhado está em conserto até março.'],
      nao: ['Ajustes diversos no texto\n\nfala de domingo porque sim', 'Domingo domingo domingo\n\nreforma', 'Remove o horário de domingo da biblioteca\n\nO horário volta depois.'] },
    en: { sim: ['Remove the Sunday hours from the library\n\nThe roof is being repaired until March.', 'Remove the Sunday hours from the library\n\nClosed on Sundays until March: roof under renovation.'], nao: ['Various tweaks\n\nSunday, because'] } },
  'm01d.3': { pt: { sim: ['prova/*\n*.tmp\n.env', 'prova\n*.tmp\n.env', 'prova/**\n**/*.tmp\n.env'], nao: ['prova/\n*.tmp\n.env\n*.md', 'prova/\n.env'] } },
  'm02a.2': { pt: { nao: ['# FEIRA DO BAIRRO\n\n1. Faça a inscrição\n2. Escolha a barraca\n\n- toalha\n- troco\n\n[mapa da praça](mapa.md)'] } },
  'm02b.2': { pt: { sim: ['# Guia do bairro\n\nTelefones, feiras e caminhos para quem mora aqui.\n\n## Primeiros passos\n\nVeja o [mapa do bairro](docs/mapa.md).\n\n![Praça com barracas de feira](img/praca.jpg)\n\n## Colabore\n\nAbra uma issue contando o que falta.'],
      nao: ['# Guia do bairro\n\nUm guia qualquer com coisas escritas aqui.\n\n## Como usar\n\n[mapa](docs/mapa.md)\n\n![xxxxxxxxxxxxxx](img/praca.jpg)\n\n## Como ajudar\n\n'] } },
  'm03a.2': { pt: { sim: ['Mapa manda atravessar a ponte interditada\n\nEm mapa.md, o caminho até a escola manda pela ponte.\nEsperado: rota aberta. Umas 40 famílias usam.', 'Rota da escola passa pela ponte interditada\n\nOnde: mapa.md\nEsperado: rota aberta\nHoje: atravessa a ponte\nImpacto: 40 famílias por dia'], nao: ['Mapa errado!!!\n\nArrumem isso.'] },
    en: { sim: ['Map sends people over the closed bridge\n\nIn mapa.md the way to the school goes over the bridge.\nExpected: an open route. About 40 families use it.'], nao: ['Broken map\n\nPlease fix.'] } },
  'm03d.3': { pt: { sim: ['Escrever programação do evento' + CX, 'Publicar a programação da festa' + CX], nao: ['Título ruim' + CX.replace('Para os', 'Para a programação da festa e os')] }, en: { sim: ['Publish the party schedule' + CXE], nao: ['Bad title' + CXE.replace('For the', 'For the schedule and the')] } },
  'm04d.3': { pt: { sim: ['Em 3 dias entregamos a programação e o mapa. O transporte fica para depois: temos menos gente esta semana.', 'Em 3 dias entregamos a programação e o mapa. Com a equipe reduzida, o transporte fica para depois da festa.', 'Em 72 horas entregamos programação e mapa. Transporte adiado porque temos menos gente.'], nao: ['Em 3 dias estarão prontos a programação e o mapa. O transporte fica para depois.', 'Em 3 dias sai a programação e o mapa. O transporte fica para depois porque a Bia está doente.'] },
    en: { sim: ['In 3 days we will deliver the schedule and the map. Transport comes later: we have fewer people this week.'], nao: ['In 3 days the schedule and the map will be ready. Transport comes later because Bia is ill.'] } },
  'm05c.3': { pt: { sim: ['Muda o horário da feira para 7h. A placa da praça mostra esse horário. Para conferir, compare com a foto da placa.\n\nCloses #58', 'Muda o horário da feira para 7h, de acordo com a placa da praça. Para conferir, compare com a placa.\n\nCloses #58'], nao: ['Muda o horário da feira. Compare depois.\n\nCloses #58'] },
    en: { sim: ['Changes the market opening time to 7 am. The sign in the square shows it. Check it against the photo.\n\nCloses #58'], nao: ['Changes the market hours. Compare it later.\n\nCloses #58'] } },
  'm06b.4': { pt: { sim: ['O número da ambulância é 192, não 129.\n\n```suggestion\n- Emergência: 192\n```'], nao: ['```suggestion\n- Emergência: 129\n```'] } },
  'm06d.3': { pt: { sim: ['Obrigado aos dois! Ficou o horário do Chico e o aviso da rua do lago da Bia, como a associação disse na #80.', 'Obrigado aos dois! O horário era 7h e a rua do lago vale no último sábado (#80). Ninguém estava errado.'], nao: ['Obrigado. O horário de 7h fica e a rua do lago também (#80). A Bia estava errada.', 'Ficou 7h. O Chico perdeu essa (#80).'] } },
  'm07a.3': { pt: { sim: ['[Mapa das águas](https://mapas.example/aguas), de Nara Lins, licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cortado para mostrar só o bairro.'], nao: ['Mapa das águas, da internet.'] } },
  'm07c.1': { pt: { nao: [`Inclui trilha no site\n\n${BIA}`.replace('trilha', 'coisas'), `Traduz o texto\n\nfala da trilha da mata aqui\n\n${BIA}`] } },
  'm10a.2': { pt: { sim: ['## O que quebra\n\n`mapa.md` agora é `docs/mapa.md`. Aponte seus links para o novo endereço.\n\n## Novidade\n\nPágina de transporte.', '## O que quebra\n\n`mapa.md` agora é `docs/mapa.md`. Corrija os links do seu site.\n\n## Novidade\n\nPágina de transporte.'], nao: ['## Versão 2\n\nVárias melhorias e a página de transporte.'] },
    en: { sim: ['## Breaking\n\n`mapa.md` is now `docs/mapa.md`. Fix any links to it.\n\n## New\n\nTransport page.'], nao: ['## Version 2\n\nMany improvements and the transport page.'] } },
  'm10b.2': { pt: { sim: ['# Oi, eu sou o Chico\n\nEstou em busca do meu primeiro trabalho com web.\n\n' + LINKS], nao: ['# Oi, eu sou o Chico, especialista em web\n\nProcuro trabalho.\n\n' + LINKS] },
    en: { sim: ["# Hi, I'm Chico\n\nI started this year and I'm after my first web job.\n\n- [Guide](https://github.com/a/b): I drew the map\n- [Trails](https://github.com/c/d): I fixed a distance"], nao: ["# Chico, web expert\n\nLooking for a job.\n\n- [Guide](https://github.com/a/b): I drew the map\n- [Trails](https://github.com/c/d): I fixed it"] } },
  'm10c.3': { pt: { sim: ['## Contexto\nOs links da feira quebravam no celular porque o site só publica docs.\n## Decisão\nA página passa a ser docs/feira.md.\n## Alternativa\nCopiar o arquivo: teríamos duas versões.\n## Consequência\nPágina nova nasce em docs.', 'Os links quebravam no celular. Movemos para docs/feira.md porque o site só publica docs. Copiar o arquivo criaria duas versões, por isso não copiamos. Página nova, só em docs.'], nao: ['A página da feira mudou para docs/feira.md.'] },
    en: { sim: ['Links broke on phones. We moved the page to docs/feira.md because the site only publishes docs. Copying the file would create two versions. From now on, new pages start in docs.'], nao: ['The market page moved to docs/feira.md.'] } },
  'projeto.readme': { pt: { sim: ['# Ninho aberto\n\nFeira de trocas aberta para toda a vila.\n\n## Quando\n\nPrimeiro domingo, 9h, galpão.\n\n## Ajudar\n\n[Como contribuir](CONTRIBUTING.md)\n\nLicença [CC BY 4.0](LICENSE)'], nao: ['# Ninho aberto\n\nLugar de troca.\n\n## a\ndomingo galpão\n## b\n[x](CONTRIBUTING.md) [CC BY 4.0](LICENSE)'] },
    en: { sim: ['# Ninho aberto\n\nA swap market for the whole village.\n\n## When\n\nFirst Sunday, 9 am, in the shed.\n\n## Helping\n\n[How to contribute](CONTRIBUTING.md)\n\nLicence: [CC BY 4.0](LICENSE)'], nao: ['# Ninho aberto\n\nSwap place.\n\n## a\nsunday shed\n## b\n[x](CONTRIBUTING.md) [CC BY 4.0](LICENSE)'] } },
  'projeto.issue': { pt: { sim: ['O site não informa quando a feira acontece. Duas famílias perderam a viagem no sábado.\n\n- [ ] A página inicial informa o primeiro domingo, 9h, galpão\n- [ ] A página avisa da rampa', 'No site, faltam o dia e a hora. Dois moradores foram à toa no sábado.\n\n- [ ] Diz domingo às 9h no galpão\n- [ ] Avisa que tem rampa'], nao: ['Que vergonha, o site não diz nada!\n\n- [ ] arrumar o site todo\n- [ ] pedir desculpa a todos'] },
    en: { sim: ['The site is missing the market day. Two families came on Saturday for nothing.\n\n- [ ] Home page says first Sunday, 9 am, shed\n- [ ] It mentions the ramp'], nao: ['What a shame of a site.\n\n- [ ] fix the whole site'] } },
  'projeto.decisao': { pt: { sim: ['Edu, compreendo sua frustração, e a feira existe graças a você. Ficaram duas peças por ficha: foram 31 votos a 9 e sobraram 38 peças. Na próxima feira medimos a fila e revemos.'], nao: ['Entendo. Duas peças. Foi votado. Na próxima vez reclama antes.', 'Entendo, mas duas peças. Teve votação. Próximo assunto.'] },
    en: { sim: ['Edu, thank you for starting this market. We are keeping two items per token: 31 votes to 9. We will measure the queue at the next market and review it.'], nao: ['I understand. Two items. There was a vote. Next topic.'] } },
};

// Segunda leitura do especialista: [exercício, idioma, passa?, resposta]
const SEGUNDA = [
  ["m04d.3", "pt", false, "Na quinta-feira a página terá a programação e o mapa. O transporte ficou para depois porque uma colega adoeceu."],
  ["m04d.3", "pt", true, "Em 3 dias entregamos a programação e o mapa. Transporte fica para depois, por conta da equipe reduzida."],
  ["m04d.3", "pt", true, "Até quarta teremos a programação e o mapa. O transporte ficou para depois, devido à falta de pessoal."],
  ["m04d.3", "en", true, "By Wednesday the schedule and the map will be ready. Transport comes later due to a smaller team."],
  ["m04d.3", "en", false, "In 3 days the schedule and map. Transport later because a colleague is unwell."],
  ["m03a.2", "pt", true, "Rota da escola passa pela ponte fechada\n\nOnde: mapa.md\nEsperado: rota aberta\nAcontece: manda atravessar a ponte\nImpacto: 40 pessoas por dia"],
  ["m03a.2", "pt", true, "Trajeto até a escola usa a ponte interditada\n\nOnde: mapa.md\nEsperado: rota aberta\nAcontece: manda atravessar a ponte\nImpacto: 40 famílias"],
  ["m03a.2", "en", true, "Directions to school use a closed bridge\n\nWhere: mapa.md\nExpected: open route\nHappens: sends over bridge\nImpact: 40 families"],
  ["m06c.1", "pt", true, "# Feira\n\nSábado, 7h às 13h, com música.\nEntrada gratuita.\n"],
  ["m06c.1", "en", true, "# Market\n\nSaturday, 7am to 1pm, with music.\nFree entry.\n"],
  ["m06d.3", "en", true, "Thanks both! We kept the 7am opening and the lake road, as #80 confirms."],
  ["m06d.3", "pt", true, "Obrigado aos dois! A opção de abrir às 7h e a rua do lago, conforme a #80. Ninguém perdeu."],
  ["m07a.3", "pt", true, "Mapa das águas, por Nara Lins ([fonte](https://mapas.example/aguas)), sob a [licença CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Recortado."],
  ["m07a.3", "pt", true, "[Mapa das águas](https://mapas.example/aguas), Nara Lins, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt-br). Editado para o bairro."],
  ["m10a.2", "en", false, "## Breaking change\n\n- `mapa.md` became `docs/mapa.md`.\n- Transport page added."],
  ["m10a.2", "pt", true, "## Mudança que quebra\n\n- `mapa.md` virou `docs/mapa.md`. Corrija seus links.\n- Página de transporte."],
  ["m10a.2", "pt", false, "## Quebra\n- mapa.md foi para docs/mapa.md.\n- Transporte: página nova."],
  ["m10c.3", "pt", true, "## Feira\nNo celular os links davam erro. A página foi para docs/feira.md, por causa do site publicar só docs. Copiar foi descartado. De agora em diante, só docs."],
  ["m01b.3", "pt", true, "Biblioteca não abre mais aos domingos\n\nO telhado está em reforma até março."],
  ["m01b.3", "en", true, "Library no longer opens on Sundays\n\nThe roof is under renovation until March."],
  ["m03d.3", "pt", true, "Publicar a agenda da festa\n\nPara visitantes.\n\n- [ ] Cada show tem hora e local\n- [ ] Ordem de horário certa\n- [ ] Link no README ok\n\nFora do escopo: ingressos"],
  ["m03d.3", "pt", false, "Programação bonita da festa\n\nPara visitantes.\n\n- [ ] Cada show tem hora e local\n- [ ] Ordem de horário certa\n- [ ] Link no README ok\n\nFora do escopo: ingressos"],
  ["m05c.3", "pt", true, "Corrige o horário de abertura da feira para 7h, conforme a placa.\n\nPara conferir, olhe a foto.\n\nFixes #58"],
  ["m07c.1", "pt", true, "Traduz a trilha da mata\n\nCo-authored-by: Bia Prado <12345678+bia-prado@users.noreply.github.com>"],
  ["projeto.readme", "pt", true, "# Ninho aberto\n\nFeira de trocas da vila, aberta a quem prefere trocar em vez de comprar.\n\n## Quando\nPrimeiro domingo, galpão\n\n## Ajudar\n[guia](CONTRIBUTING.md)\n\n## Licença\n[CC BY 4.0](LICENSE)"],
  ["projeto.readme", "en", true, "# Open nest\n\nA swap market where neighbours trade instead of buying.\n\n## When\nFirst Sunday, village shed\n\n## Help\n[guide](CONTRIBUTING.md)\n\n## Licence\n[CC BY 4.0](LICENSE)"],
  ["projeto.issue", "pt", true, "O site não informa o dia da feira. Dois vizinhos perderam a viagem.\nPrimeiro domingo, às 9 horas, galpão. Tem rampa.\n- [ ] Página com o dia e hora\n- [ ] Link no início"],
  ["projeto.issue", "pt", true, "O site não avisa quando é a feira. Uma pessoa perdeu a viagem.\nDomingo, 9h, galpão. Rampa.\n- [ ] Página com o dia e hora\n- [ ] Link no início"],
  ["projeto.issue", "pt", true, "Ninguém consegue descobrir o dia da feira. Dois vizinhos perderam a viagem.\nDomingo, 9:00, galpão. Rampa.\n- [ ] Página com o dia e hora\n- [ ] Link no início"],
  ["projeto.issue", "en", true, "The site never says when the market is. Two neighbours came for nothing.\nSunday, 9:00, shed. Ramp.\n- [ ] Page with date and time\n- [ ] Link on home"],
  ["projeto.decisao", "pt", false, "Obrigado, Edu. Sobre o PR #12: ficam duas peças. Vamos rever depois da feira."],
  ["projeto.decisao", "en", false, "Thanks Edu. On PR #12: two items stay. We will review after the next market."],
  ["projeto.decisao", "pt", true, "Edu, obrigado por criar a feira. Ficaram duas peças: 31 votos a 9. Obrigado por reclamar aqui, no lugar certo. Vamos medir a fila na próxima feira."],
  ["projeto.decisao", "pt", true, "Edu, a sua preocupação com a fila é justa. Ficaram duas peças: 31 votos a 9. Vamos medir a fila na próxima feira."],
  ["projeto.decisao", "en", true, "Edu, your worry about the queue is valid. Two items stay: 31 votes to 9. We will measure the queue at the next market."],
  // terceira leitura
  ["m04d.3", "pt", false, "Em 3 dias, a programação e o mapa. O transporte fica para depois porque uma colega está com problemas de saúde."],
  ["m04d.3", "en", false, "In 3 days the schedule and map. Transport comes later because a colleague is on medical leave."],
  ["m04d.3", "pt", false, "Em 3 dias, o mapa, a programação e o transporte estarão todos prontos, porque a equipe reduzida correu."],
  ["m04d.3", "pt", false, "Em 3 dias, o mapa e a programação. O transporte fica para depois. A equipe agradece."],
  ["m04d.3", "en", false, "In 3 days the map and the schedule, as we promised. Transport comes later."],
  ["m04d.3", "pt", true, "No sábado entregamos a programação e o mapa. O transporte fica para depois: menos gente esta semana."],
  ["m06c.1", "pt", false, "# Feira\n\nSábado às 7h, com música.\n"],
  ["m06c.1", "en", true, "# Market\n\nSaturday, 7 a.m. to 1 p.m., with music.\nFree entry.\n"],
  ["m06c.T", "en", true, "# Camp list\n\n- Tent for 4\n- Water\n- Flashlight\n- Repellent\n"],
  ["m06c.T", "pt", false, "- Barraca para 4\n- Lanterna\n- Repelente\n"],
  ["m05c.3", "en", false, "Changes the market opening time to 7 am, as the sign says.\n\nCloses #58"],
  ["m07c.1", "pt", false, "Traduz a trilha da mata\n\nCo-authored-by: Bia Prado <chico@users.noreply.github.com>"],
  ["m01b.3", "pt", false, "Tira o horário de domingo da biblioteca\n\nAgora ela fica fechada nesse dia."],
  ["m01b.3", "pt", true, "Cancela o horário de domingo da biblioteca\n\nO teto está sendo trocado até março."],
  ["m01d.3", "pt", false, "prova/\n*.tmp\n.env\nREADME.md"],
  ["m01d.3", "pt", false, "/*\nprova/\n*.tmp\n.env"],
  ["m01d.3", "pt", true, "prova/\n*.tmp\n.env*"],
  ["projeto.readme", "pt", false, "# Ninho aberto\n\nFeira de trocas aberta para toda a vila.\n\n## Quando\n\nPrimeiro domingo, galpão. Edu: 98888 0175\n\n## Ajudar\n\n[Como contribuir](CONTRIBUTING.md)\n\nLicença [CC BY 4.0](LICENSE)"],
  ["projeto.issue", "en", true, "The site does not say when the market is. Two families came for nothing.\n\n- [ ] Home page says first Sunday, 9 am, shed\n- [ ] It mentions the ramp"],
  ["projeto.issue", "en", true, "The site doesn’t show the market day. Two families came for nothing.\n\n- [ ] Home page says first Sunday, 9 am, shed\n- [ ] It mentions the ramp"],
  ["projeto.issue", "pt", true, "O dia da feira não está no site. Duas famílias foram à toa.\n\n- [ ] Diz domingo às 9h no galpão\n- [ ] Avisa que tem rampa"],
  ["projeto.decisao", "pt", true, "Edu, entendo. Ficaram duas peças: 31 votos a 9. Em janeiro a gente mede a fila e conversa de novo."],
  ["projeto.decisao", "pt", true, "Edu, entendo. Ficaram duas peças: 31 votos a 9. Se a fila passar de 20 minutos, voltamos a uma peça."],
  ["projeto.decisao", "en", true, "Edu, I see your point. Two items stay: 31 votes to 9. If the queue passes 20 minutes, we go back to one."],
  ["m06d.3", "pt", true, "Agradeço aos dois! Ficaram as 7h e a rua do lago (#80). Nada se perdeu."],
  ["m06d.3", "en", true, "I appreciate both PRs. We kept 7 am and the lake road (#80). Nothing was lost, and the page is better than before."],
  ["m10c.3", "pt", true, "## Contexto\nOs links quebravam no celular.\n## Decisão\nA página passa a ser docs/feira.md.\n## Porquê\nO site só publica docs.\n## Alternativa\nCopiar o arquivo.\n## Agora\nPágina nova nasce em docs."],
  ["m10a.2", "pt", true, "## O que quebra\n\n`mapa.md` virou `docs/mapa.md`. Use o endereço novo.\n\n- Página de transporte."],
  ["m10a.2", "en", true, "## Breaking\n\n`mapa.md` is now `docs/mapa.md`. Replace the old link, or you get a 404 message.\n\n- Transport page."],
  ["m02a.2", "en", true, "# Neighbourhood market\n\n1) Sign up\n2) Pick a stall\n\n+ towel\n+ change\n\n[Map](./mapa.md)"],
  ["m10b.2", "pt", true, "# Oi, eu sou o Chico\n\nNão sou especialista: comecei este ano e procuro o primeiro trabalho com web.\n\n- [Guia](https://github.com/a/b): criei o mapa\n- [Trilhas](https://github.com/c/d): corrigi uma distância"],
  ["m09b.1", "pt", true, "on: [push, pull_request]\npermissions:\n  contents: read\njobs:\n  links:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803\n      - run: node scripts/links.mjs\n"],
  ["m09b.1", "pt", true, "on:\n  push:\n    branches: [main]\n  pull_request:\npermissions:\n  contents: read\njobs:\n  links:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803\n      - run: node scripts/links.mjs\n"],
  ["m09b.1", "pt", true, "on: pull_request\njobs:\n  links:\n    runs-on: ubuntu-latest\n    permissions:\n      contents: read\n    steps:\n      - name: Baixa\n        uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803\n      - name: Confere\n        run: node scripts/links.mjs\n"],
  ["m09b.1", "pt", false, "on:\n  pull_request:\n    types: [closed]\npermissions:\n  contents: read\njobs:\n  links:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803\n      - run: node scripts/links.mjs\n"],
  ["m09b.1", "pt", false, "on: pull_request_target\npermissions:\n  contents: read\njobs:\n  links:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803\n      - run: node scripts/links.mjs\n"],
  ["m09b.1", "pt", false, "on: pull_request\npermissions:\n  contents: read\njobs:\n  links:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803\n        run: node scripts/links.mjs\n"],
  ["m09b.1", "pt", false, "on: pull_request\npermissions:\n  contents: read\njobs:\n  links:\n    runs-on: ubuntu-latest\n  steps:\n      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803\n      - run: node scripts/links.mjs\n"],
];
// Quarta leitura do especialista
const QUARTA = [
  ["m01b.3", "pt", true, "Encerra o atendimento de domingo da biblioteca\n\nO telhado está em reforma até março."],
  ["m01b.3", "en", true, "End Sunday opening at the library\n\nThe roof is under renovation until March."],
  ["m01b.3", "pt", false, "Atualiza o domingo da biblioteca\n\nO telhado está em reforma até março."],
  ["m02a.2", "pt", true, "# Feira do bairro\n\n1. Faça a inscrição\n1. Escolha a barraca\n\n- toalha\n- troco\n\n[Mapa](mapa.md)"],
  ["m03a.2", "pt", true, "Rota da escola passa pela ponte interditada\n\nOnde: mapa.md\nO certo seria uma rota aberta.\nHoje manda atravessar a ponte.\nImpacto: 40 famílias"],
  ["m03d.3", "pt", true, "Publicar a programação da festa\n\nPara visitantes.\n\n* [ ] Cada show tem hora e local\n* [ ] Ordem de horário certa\n* [ ] Link no README ok\n\nNão faz parte: ingressos"],
  ["m04d.3", "pt", true, "Em 3 dias entregamos a programação e o mapa. O transporte atrasa para a semana que vem: estamos com uma pessoa a menos."],
  ["m04d.3", "en", true, "In 3 days the schedule and the map will be ready. We pushed back transport because we are one person down."],
  ["m05c.3", "pt", true, "Muda o horário da feira para 7h, como mostra a placa.\n\nTeste: compare com a foto da placa.\n\nCloses #58"],
  ["m06c.1", "pt", true, "# Feira\n\nSábado, 7:00 às 13:00, com música.\nEntrada gratuita.\n"],
  ["m06d.3", "pt", false, "Obrigado aos dois! O horário é 7h e a rua do lago vale no último sábado (#80). O Chico errou."],
  ["m07a.3", "pt", true, "[Mapa das águas](https://mapas.example/aguas/), de Nara Lins, [Creative Commons Atribuição 4.0](https://creativecommons.org/licenses/by/4.0/). Recortado."],
  ["m07a.3", "en", true, "[Water map](https://mapas.example/aguas) by Nara Lins, [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped."],
  ["m07a.3", "pt", false, "[Mapa das águas](https://mapas.example/aguas), de Nara Lins, [Creative Commons Atribuição-CompartilhaIgual 4.0](https://creativecommons.org/licenses/by/4.0/). Recortado."],
  ["m07a.3", "pt", false, "[Mapa das águas](https://mapas.example/aguas), de Nara Lins, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Belas cores."],
  ["m10a.2", "pt", true, "## O que quebra\n\n`mapa.md` virou `docs/mapa.md`. Revise os links do seu site.\n\n- Página de transporte."],
  ["m10a.2", "en", true, "## Breaking\n\n`mapa.md` is now `docs/mapa.md`. Change old links to it.\n\n- Transport page."],
  ["m10b.2", "pt", true, "# Oi, eu sou o Chico\n\nComecei este ano, não me considero um especialista e procuro o primeiro trabalho com web.\n\n- [Guia](https://github.com/a/b): desenhei o mapa\n- [Trilhas](https://github.com/c/d): ajudei com as distâncias"],
  ["m10b.2", "pt", false, "# Oi, eu sou o Chico\n\nTenho 5 anos de experiência e procuro trabalho com web.\n\n- [Guia](https://github.com/a/b): criei o mapa\n- [Trilhas](https://github.com/c/d): corrigi uma distância"],
  ["projeto.readme", "pt", true, "# Ninho aberto\n\nFeira de trocas dos moradores da vila.\n\n## Quando\n\nPrimeiro domingo, 9h, galpão.\n\n## Ajudar\n\n[Como contribuir](CONTRIBUTING.md)\n\nLicença [CC BY 4.0](LICENSE)"],
  ["projeto.issue", "pt", true, "O site omite o dia da feira. Duas famílias perderam a viagem no sábado.\n\n* [ ] A página inicial informa o primeiro domingo, 9h, galpão\n* [ ] A página avisa da rampa"],
  ["projeto.decisao", "pt", true, "Edu, compreendo sua frustração, e a feira existe graças a você. Ficaram duas peças por ficha: foram 31 votos a 9 e sobraram 38 peças. Vamos acompanhar a fila por um mês e voltar ao assunto."],
  ["projeto.decisao", "pt", false, "Edu, compreendo sua frustração, mas ela não faz sentido. Ficaram duas peças por ficha: foram 31 votos a 9 e sobraram 38 peças. Na próxima feira medimos a fila."],
];
for (const [onde, l, passa, v] of [...SEGUNDA, ...QUARTA]) { const c = ((CASOS[onde] ??= {})[l] ??= {}); (c[passa ? 'sim' : 'nao'] ??= []).push(v); }

let n = 0; const erros = [];
for (const [onde, linguas] of Object.entries(CASOS)) for (const [l, { sim = [], nao = [] }] of Object.entries(linguas)) {
  const cs = ex(onde).criterios; if (!cs) throw new Error(`${onde} não é um texto`);
  const falha = v => cs.filter(c => !vale(c, v, l)).map(c => c.rot[l] || c.rot);
  for (const v of sim) { n++; const f = falha(v); if (f.length) erros.push(`${onde} ${l}: boa resposta recusada em "${f.join('" e "')}": ${JSON.stringify(v.slice(0, 90))}`); }
  for (const v of nao) { n++; if (!falha(v).length) erros.push(`${onde} ${l}: resposta fraca aceita: ${JSON.stringify(v.slice(0, 90))}`); }
}
erros.forEach(e => console.error('✕', e));
console.log(`respostas: ${n} respostas conferidas, ${erros.length} erros`);
if (erros.length) process.exitCode = 1;
