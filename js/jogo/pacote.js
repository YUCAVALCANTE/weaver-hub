// Weaver.hub: o pacote do projeto final. Um .zip feito no navegador (sem compressão, sem biblioteca) com o que a
// pessoa escreveu, os modelos de um repositório de verdade e um roteiro para refazer tudo na conta dela.
import { tx, L } from './i18n.js';
import { h } from './ui.js';

// ---------- zip (método 0, "guardar") ----------
const TAB = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = 0xFFFFFFFF; for (const x of b) c = TAB[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
export function zipar(arquivos) {
  const enc = new TextEncoder(), partes = [], indice = [];
  let pos = 0;
  const DIA = ((2026 - 1980) << 9) | (1 << 5) | 1; // data fixa: o mesmo conteúdo gera sempre o mesmo arquivo
  for (const [nome, texto] of Object.entries(arquivos)) {
    const n = enc.encode(nome), d = enc.encode(texto), c = crc(d);
    const cab = (assina, extra) => { const tam = extra ? 46 : 30, v = new DataView(new ArrayBuffer(tam)); let o = 0;
      const u16 = x => { v.setUint16(o, x, true); o += 2; }, u32 = x => { v.setUint32(o, x, true); o += 4; };
      u32(assina); if (extra) u16(20); u16(20); u16(0x0800); u16(0); u16(0); u16(DIA); u32(c); u32(d.length); u32(d.length); u16(n.length); u16(0);
      if (extra) { u16(0); u16(0); u16(0); u32(0); u32(pos); }
      return new Uint8Array(v.buffer); };
    indice.push(cab(0x02014b50, true), n);
    const local = cab(0x04034b50, false);
    partes.push(local, n, d); pos += local.length + n.length + d.length;
  }
  const tamIndice = indice.reduce((s, x) => s + x.length, 0), fim = new DataView(new ArrayBuffer(22)), q = indice.length / 2;
  fim.setUint32(0, 0x06054b50, true); fim.setUint16(8, q, true); fim.setUint16(10, q, true); fim.setUint32(12, tamIndice, true); fim.setUint32(16, pos, true);
  return new Blob([...partes, ...indice, new Uint8Array(fim.buffer)], { type: 'application/zip' });
}

// ---------- os arquivos ----------
export const LINKS_MJS = `// Confere os links relativos dos arquivos .md e .html. Uso: node scripts/links.mjs
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
const andar = p => readdirSync(p, { withFileTypes: true }).flatMap(d => d.name.startsWith('.') || d.name === 'node_modules' ? [] : d.isDirectory() ? andar(join(p, d.name)) : [join(p, d.name)]);
let erros = 0;
// docs/parecer.md guarda conversas de revisão, que podem citar links quebrados de propósito
for (const arq of andar('.').filter(a => /\\.(md|html)$/.test(a) && !/^docs[\\\\/](parecer|report)\\.md$/.test(a))) {
  readFileSync(arq, 'utf8').split('\\n').forEach((linha, i) => {
    for (const m of linha.matchAll(/\\]\\(([^)\\s]+)[^)]*\\)|(?:href|src)=["']([^"']+)["']/g)) {
      const link = m[1] || m[2];
      if (/^([a-z]+:|\\/\\/|#)/i.test(link)) continue;
      let alvo = link.split(/[?#]/)[0];
      try { alvo = decodeURI(alvo); } catch { /* % solto: usa como está */ }
      const destino = join(dirname(arq), alvo);
      const pasta = existsSync(destino) && statSync(destino).isDirectory();
      if (alvo.startsWith('/') || !existsSync(destino) || (pasta && arq.endsWith('.html') && !existsSync(join(destino, 'index.html')))) {
        console.error(\`ERROR \${arq}:\${i + 1} -> \${link} not found\`); erros++;
      }
    }
  });
}
if (erros) { console.error(erros + ' link(s) not found'); process.exit(1); }
console.log('Links ok');
`;
export const WORKFLOW = `name: links
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  links:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
        with:
          persist-credentials: false
      - run: node scripts/links.mjs
`;
const passos = () => L(`# Roteiro: o Ninho aberto na sua conta

Tudo aqui é gratuito num repositório público. Os nomes dos botões podem mudar um pouco; a ordem das decisões, não.

## 1. O repositório

- [ ] Crie o repositório \`ninho-aberto\` em https://github.com/new, público, sem README automático
- [ ] Abra o repositório, clique em **Add file › Upload files** (num repositório vazio, use o link para enviar arquivos existentes) e arraste os arquivos e as pastas \`docs\` e \`scripts\`
- [ ] A pasta \`.github\` costuma ficar escondida no computador. Crie cada arquivo dela pelo site: **Add file › Create new file**, digite o caminho no nome, como \`.github/workflows/links.yml\` (cada \`/\` cria uma pasta), cole o conteúdo e clique em **Commit changes**
- [ ] Se preferir um programa, o GitHub Desktop faz isso sem terminal: clone o repositório, copie todos os arquivos para a pasta dele, faça o commit e clique em **Push origin**
- [ ] Em **CODEOWNERS**, troque \`SEU-USUARIO\` pelo seu nome de usuário
- [ ] Em **CONTRIBUTING.md**, confira se tudo vale para o seu projeto
- [ ] O arquivo \`LICENSE\` traz um resumo da CC BY 4.0. Troque-o pelo texto completo (https://creativecommons.org/licenses/by/4.0/legalcode.txt). Para código, escolha outra em https://choosealicense.com

## 2. A proteção

- [ ] Em Settings, crie um ruleset para a \`main\`: exigir pull request e exigir o check \`links\`
- [ ] Trabalhando só você, deixe em 0 as aprovações exigidas: ninguém aprova o próprio pull request. Com outra pessoa no projeto, suba para 1
- [ ] Confira se a proteção contra envio de segredos (push protection) está ligada

## 3. O trabalho

- [ ] Abra a issue de \`docs/primeira-issue.md\`: a página de regras ainda traz a regra antiga. A issue da agenda, que você escreveu no jogo, está em \`docs/issue-da-agenda.md\`, já resolvida
- [ ] Crie uma branch, faça a mudança em commits pequenos e abra o pull request com \`Closes #1\`
- [ ] Leia o seu diff como se fosse de outra pessoa e espere o check ficar verde
- [ ] Peça a revisão de alguém. Sem ninguém por perto, espere um dia e revise você mesmo
- [ ] Faça o merge e confira se a issue fechou

## 4. A publicação

- [ ] Em Settings, Pages, publique a partir da branch \`main\`, pasta raiz
- [ ] Abra o site no celular e clique em cada link
- [ ] Crie a release \`v1.0.0\` com notas para quem visita, não para quem programa

## 5. Uma contribuição fora de casa

- [ ] Ache um projeto que você usa, com CONTRIBUTING e resposta recente nas issues
- [ ] Comente na issue antes de começar e proponha uma mudança pequena
`, `# Walkthrough: Ninho aberto in your own account

Everything here is free on a public repository. Button names may shift a little; the order of the decisions doesn't.

## 1. The repository

- [ ] Create the \`ninho-aberto\` repository at https://github.com/new, public, without an automatic README
- [ ] Open the repository, click **Add file › Upload files** (in an empty repository, use the link to upload existing files) and drag in the files and the \`docs\` and \`scripts\` folders
- [ ] The \`.github\` folder is often hidden on computers. Create each of its files on the website: **Add file › Create new file**, type the path as the name, such as \`.github/workflows/links.yml\` (each \`/\` makes a folder), paste the content and click **Commit changes**
- [ ] If you prefer an app, GitHub Desktop does this without a terminal: clone the repository, copy all the files into its folder, commit and click **Push origin**
- [ ] In **CODEOWNERS**, replace \`YOUR-USERNAME\` with your username
- [ ] In **CONTRIBUTING.md**, check that everything holds for your project
- [ ] The \`LICENSE\` file has a summary of CC BY 4.0. Replace it with the full text (https://creativecommons.org/licenses/by/4.0/legalcode.txt). For code, pick another at https://choosealicense.com

## 2. Protection

- [ ] In Settings, create a ruleset for \`main\`: require a pull request and require the \`links\` check
- [ ] If you work alone, leave required approvals at 0: nobody can approve their own pull request. With someone else on the project, raise it to 1
- [ ] Check that push protection for secrets is on

## 3. The work

- [ ] Open the issue in \`docs/first-issue.md\`: the rules page still has the old rule. The schedule issue you wrote in the game is in \`docs/schedule-issue.md\`, already solved
- [ ] Create a branch, make the change in small commits and open the pull request with \`Closes #1\`
- [ ] Read your diff as if it were someone else's and wait for the check to go green
- [ ] Ask someone for a review. With nobody around, wait a day and review it yourself
- [ ] Merge and check that the issue closed

## 4. Publishing

- [ ] In Settings, Pages, publish from the \`main\` branch, root folder
- [ ] Open the site on a phone and click every link
- [ ] Create the \`v1.0.0\` release with notes for visitors, not for programmers

## 5. A contribution away from home

- [ ] Find a project you use, with a CONTRIBUTING file and recent replies on issues
- [ ] Comment on the issue before starting and propose a small change
`);

export function montarPacote(P, entregas, a, itensDe) {
  const e = entregas, arqs = {};
  const add = (n, txt) => { if (txt) arqs[`ninho-aberto/${n}`] = txt.replace(/\n*$/, '\n'); };
  add('README.md', e.readme?.texto);
  for (const [n, txt] of Object.entries({ ...e.mudanca?.arquivos })) if (/\.html$/.test(n)) add(n, txt);
  for (const [n, txt] of Object.entries({ ...e.revisao?.arquivos })) if (/\.md$/.test(n)) add(n === 'regras.md' ? L('docs/regras-votadas.md', 'docs/voted-rules.md') : n, txt); // na raiz, brigaria com regras.html no Pages
  add('CONTRIBUTING.md', L(`# Como contribuir

1. Veja se já existe uma issue sobre o assunto. Se não, abra uma e conte o problema.
2. Comente na issue que vai cuidar dela.
3. Crie uma branch curta, com um assunto só.
4. Abra o pull request dizendo o que muda, por quê e como conferir. Use \`Closes #número\`.
5. O check de links precisa ficar verde, e outra pessoa precisa revisar.

Dúvida também é contribuição: pergunte na issue. Fale das mudanças, nunca das pessoas.
Nunca envie senha, chave de acesso, telefone ou endereço de alguém.
`, `# How to contribute

1. See whether an issue on the subject already exists. If not, open one and describe the problem.
2. Comment on the issue to say you'll take it.
3. Create a short branch with a single subject.
4. Open the pull request saying what changes, why and how to check it. Use \`Closes #number\`.
5. The link check must go green, and someone else must review.

Questions are contributions too: ask on the issue. Talk about the changes, never about the people.
Never send anyone's password, access key, phone number or address.
`));
  add('.github/ISSUE_TEMPLATE/problema.md', L(`---
name: Problema
about: Algo está errado, falta ou confunde
---
## O que acontece

## O que você esperava

## Como repetir (página, passo a passo, aparelho)

## Está pronto quando

- [ ]
`, `---
name: Problem
about: Something is wrong, missing or confusing
---
## What happens

## What you expected

## How to reproduce (page, steps, device)

## It's done when

- [ ]
`));
  add('.github/pull_request_template.md', L(`## O que muda

## Por quê

Closes #

## Como conferir

- [ ] Li o diff inteiro
- [ ] Abri as páginas alteradas e cliquei nos links
- [ ] Não há chave, senha nem dado pessoal
`, `## What changes

## Why

Closes #

## How to check

- [ ] I read the whole diff
- [ ] I opened the changed pages and clicked the links
- [ ] There are no keys, passwords or personal data
`));
  add('LICENSE', L('Ninho aberto © quem escreveu\n\nTextos sob a licença Creative Commons Atribuição 4.0 Internacional (CC BY 4.0).\nTexto completo: https://creativecommons.org/licenses/by/4.0/legalcode.pt', 'Ninho aberto © its authors\n\nTexts licensed under Creative Commons Attribution 4.0 International (CC BY 4.0).\nFull text: https://creativecommons.org/licenses/by/4.0/legalcode.en'));
  add('.github/workflows/links.yml', WORKFLOW);
  add('.github/CODEOWNERS', L('# Quem é chamado para revisar cada parte. Vale a última regra que casar.\n*                   @SEU-USUARIO\n/.github/           @SEU-USUARIO\n', '# Who is asked to review each part. The last matching rule wins.\n*                   @YOUR-USERNAME\n/.github/           @YOUR-USERNAME\n'));
  add('scripts/links.mjs', LINKS_MJS);
  add(L('docs/issue-da-agenda.md', 'docs/schedule-issue.md'), e.issue?.texto);
  add(L('docs/primeira-issue.md', 'docs/first-issue.md'), L(`A página \`regras.html\` ainda diz “Uma peça por ficha”. A vila votou duas peças por ficha, até o tamanho de uma mochila. Quem lê o site chega com a regra antiga.

- [ ] \`regras.html\` diz duas peças por ficha
- [ ] A página diz o limite de tamanho: uma mochila
- [ ] \`regras.html\` e \`docs/regras-votadas.md\` dizem a mesma coisa
`, `The \`regras.html\` page still says one item per token. The village voted for two items per token, up to the size of a backpack. Anyone reading the site arrives with the old rule.

- [ ] \`regras.html\` says two items per token
- [ ] The page gives the size limit: a backpack
- [ ] \`regras.html\` and \`docs/voted-rules.md\` say the same thing
`));
  add('docs/decisao.md', e.decisao?.texto);
  add(L('ROTEIRO.md', 'WALKTHROUGH.md'), passos());
  const linhas = [`# ${L('Parecer do projeto', 'Project report')}: ${tx(P.titulo)}`, '', L(`**${a.nota} de 100 pontos**, mínimo ${P.minimo}. ${a.aprovado ? 'Aprovado.' : 'Ainda não aprovado.'}`, `**${a.nota} out of 100 points**, minimum ${P.minimo}. ${a.aprovado ? 'Passed.' : 'Not passed yet.'}`), '', L('Atividade do Weaver.hub, da Code Fauna, feita num repositório simulado.', 'A Weaver.hub activity by Code Fauna, done in a simulated repository.')];
  for (const c of a.criterios) {
    linhas.push('', `## ${tx(c.nome)} (${c.feitos}/${c.pontos})`);
    for (const en of P.entregas.filter(x => x.criterio === c.id)) { linhas.push('', `### ${tx(en.nome)}`, ''); itensDe(en, e[en.id]).forEach(o => linhas.push(`- [${o.ok ? 'x' : ' '}] ${tx(o.rot)}`)); }
  }
  for (const p of e.mudanca?.prs || []) linhas.push('', `## ${L('Seu pull request', 'Your pull request')}: ${p.titulo}`, '', p.corpo);
  if (e.revisao?.revisoes?.length) linhas.push('', `## ${L('Suas revisões', 'Your reviews')}`, '', ...e.revisao.revisoes.map(r => `- PR #${r.pr}: ${r.texto}`));
  add(L('docs/parecer.md', 'docs/report.md'), linhas.join('\n'));
  return arqs;
}
export function baixarPacote(P, entregas, a, itensDe) {
  const url = URL.createObjectURL(zipar(montarPacote(P, entregas, a, itensDe)));
  const el = h('a', { href: url, download: 'ninho-aberto.zip' });
  document.body.append(el); el.click(); el.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
