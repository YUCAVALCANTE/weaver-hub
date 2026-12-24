// Monta o pacote do projeto final com as soluções, nas duas línguas, grava numa pasta temporária e roda lá o
// conferidor de links que a pessoa leva. Uso: node testes/pacote.test.mjs
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
globalThis.document ??= { documentElement: {} };
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const { setLang } = await import('../js/jogo/i18n.js');
const { montarPacote } = await import('../js/jogo/pacote.js');
const R = await import('../js/jogo/repo.js');
const { noIdioma, resolver } = await import('./apoio.mjs');
const ler = a => JSON.parse(fs.readFileSync(new URL(a, import.meta.url), 'utf8'));
const C = ler('../conteudo/jogo.json'), S = ler('./solucoes.json');
const erros = [], conferir = (ok, oque) => { if (!ok) erros.push(oque); };

function entregasProntas(l) {
  const e = {};
  for (const en of C.projeto.entregas) {
    const s = noIdioma(S[`projeto.${en.id}`], l), x = noIdioma(en.exercicio, l);
    if (x.tipo === 'texto') { e[en.id] = { texto: s }; continue; }
    if (x.tipo !== 'mesa') continue;
    const r = R.criar(x.inicio);
    R.reagir(r, x.eventos || []);
    for (const a of s) { R.agir(r, resolver(r, a)); R.reagir(r, x.eventos || []); }
    e[en.id] = { arquivos: { ...R.arquivosDe(r, 'main') }, prs: r.prs.filter(p => p.autor === 'voce'), revisoes: [] };
  }
  return e;
}
const rodar = pasta => spawnSync(process.execPath, ['scripts/links.mjs'], { cwd: pasta, encoding: 'utf8' });

for (const l of ['pt', 'en']) {
  setLang(l);
  const arqs = montarPacote(C.projeto, entregasProntas(l), { nota: 100, aprovado: true, criterios: [] }, () => []);
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'pacote-')), pasta = path.join(base, 'ninho-aberto');
  for (const [n, t] of Object.entries(arqs)) { const f = path.join(base, n); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); }
  const por = (n, t) => fs.writeFileSync(path.join(pasta, n), t);
  const q = rodar(pasta);
  conferir(q.status === 0, `${l}: o pacote sai com link quebrado:\n${q.stderr}`);
  conferir(!arqs['ninho-aberto/regras.md'], `${l}: regras.md na raiz briga com regras.html`);
  conferir(arqs[`ninho-aberto/docs/${l === 'pt' ? 'regras-votadas' : 'voted-rules'}.md`], `${l}: faltam as regras votadas`);
  conferir(/[Uu]ma peça por ficha|[Oo]ne item per token/.test(arqs['ninho-aberto/regras.html']), `${l}: a primeira issue já vem resolvida`);
  // casos em que o conferidor tem de acertar a linha, e casos que não são erro
  por('a.md', 'ok\n[x](nada.md "título")\n[pasta](docs)\n[site](https://exemplo.org)\n[100%](#fim)\n');
  por('b.html', "<a href='sumiu.html'>x</a>\n<a href=\"docs\">pasta sem index</a>\n<a href=\"50%.html\">y</a>\n");
  por(path.join('docs', l === 'pt' ? 'parecer.md' : 'report.md'), 'A pessoa citou [isto](nao-existe.md).\n');
  const m = rodar(pasta);
  conferir(m.status === 1, `${l}: link quebrado passou`);
  for (const linha of ['a.md:2 -> nada.md', 'b.html:1 -> sumiu.html', 'b.html:2 -> docs', 'b.html:3 -> 50%.html']) conferir(m.stderr.includes(`ERROR ${linha} not found`), `${l}: não apontou ${linha}`);
  conferir(m.stderr.includes('4 link(s) not found'), `${l}: contagem errada:\n${m.stderr}`);
  fs.rmSync(base, { recursive: true });
}
erros.forEach(e => console.error('✕', e));
console.log(`pacote: montado e conferido nas duas línguas, ${erros.length} erros`);
if (erros.length) process.exitCode = 1;
