// O repositório simulado: diff, junção em três vias, conflito, regras da main, checks e colegas. Uso: node testes/repo.test.mjs
import assert from 'assert/strict';
import * as R from '../js/jogo/repo.js';
let n = 0; const caso = (nome, f) => { try { f(); n++; } catch (e) { console.error(`✕ ${nome}\n`, e.message); process.exitCode = 1; } };
const novo = (x = {}) => R.criar({ historico: [{ msg: 'Cria o guia', arq: { 'README.md': 'a\nb\nc\n' }, tag: 'c1' }], ...x });

caso('diff numera as linhas e marca o que saiu e entrou', () => {
  assert.deepEqual(R.diff('a\nb\nc\n', 'a\nx\nc\n').map(l => l.s + l.t), [' a', '-b', '+x', ' c']);
  assert.equal(R.diff('', 'a\n').length, 1); assert.equal(R.diff('a\n', 'a\n').length, 1);
});
caso('três vias: mudanças em lugares diferentes entram sozinhas', () => {
  assert.deepEqual(R.juntarTexto('a\nb\nc\n', 'A\nb\nc\n', 'a\nb\nC\n'), { texto: 'A\nb\nC\n', conflito: false });
});
caso('três vias: a mesma linha mudada dos dois lados vira conflito', () => {
  const j = R.juntarTexto('a\nb\nc\n', 'a\nX\nc\n', 'a\nY\nc\n', 'main', 'p');
  assert.equal(j.conflito, true); assert.equal(j.texto, 'a\n<<<<<<< main\nX\n=======\nY\n>>>>>>> p\nc\n');
});
caso('três vias: acréscimos diferentes no fim', () => { assert.equal(R.juntarTexto('a\n', 'a\nb\n', 'a\nc\n').conflito, true); assert.equal(R.juntarTexto('a\n', 'a\nb\n', 'a\nb\n').conflito, false); });
caso('commit guarda só o escolhido e recusa mensagem vaga', () => {
  const r = novo(); R.agir(r, { tipo: 'editar', arq: 'x.md', texto: '1\n' }); R.agir(r, { tipo: 'editar', arq: 'y.md', texto: '2\n' });
  assert.equal(R.agir(r, { tipo: 'commit', msg: 'update' }).motivo, 'msg_vaga');
  assert.ok(R.agir(r, { tipo: 'commit', msg: 'Acrescenta o arquivo x', arquivos: ['x.md'] }).ok);
  assert.deepEqual(Object.keys(r.mesa), ['y.md']); assert.ok(R.testar(r, ['commitSo', 'main', ['x.md']]));
});
caso('reverter desfaz um commit antigo sem apagar o histórico', () => {
  const r = novo({ historico: [{ msg: 'Cria o guia', arq: { 'a.md': 'a\nb\nc\nd\ne\n' } }, { msg: 'Erra a linha b', arq: { 'a.md': 'a\nERRO\nc\nd\ne\n' }, tag: 'ruim' }, { msg: 'Melhora o fim', arq: { 'a.md': 'a\nERRO\nc\nd\nE\n' } }] });
  const id = Object.values(r.commits).find(c => c.tag === 'ruim').id;
  assert.ok(R.agir(r, { tipo: 'reverter', commit: id }).ok); assert.equal(R.arquivosDe(r, 'main')['a.md'], 'a\nb\nc\nd\nE\n'); assert.equal(R.historico(r, 'main').length, 4); assert.ok(R.testar(r, ['revertido', 'ruim']));
});
caso('main protegida, aprovação de outra pessoa, check vermelho e issue fechada pelo merge', () => {
  const r = novo({ regras: { prObrigatorio: true, aprovacoes: 1, checks: true }, issues: [{ n: 7, titulo: 't', aberta: true }] });
  R.agir(r, { tipo: 'editar', arq: 'README.md', texto: 'a\n[x](nada.md)\n' });
  assert.equal(R.agir(r, { tipo: 'commit', msg: 'Acrescenta um link novo' }).motivo, 'mainProtegida');
  R.agir(r, { tipo: 'ramo', nome: 'com-link' }); R.agir(r, { tipo: 'commit', msg: 'Acrescenta um link novo' });
  const { n: k } = R.agir(r, { tipo: 'abrirPR', titulo: 'Acrescenta um link novo', corpo: 'Fixes #7' });
  const pr = r.prs.find(p => p.n === k); assert.equal(k, 8);
  assert.deepEqual(R.impedimentos(r, pr), ['checks', 'aprovacao']);
  R.agir(r, { tipo: 'editar', arq: 'nada.md', texto: 'ok\n' }); R.agir(r, { tipo: 'commit', msg: 'Cria a página do link' });
  assert.equal(R.agir(r, { tipo: 'revisar', pr: k, veredito: 'aprovar', texto: 'eu mesmo aprovo isto' }).motivo, 'propriaProposta');
  pr.revisoes.push({ quem: 'jao', tipo: 'aprovar' });
  assert.ok(R.agir(r, { tipo: 'integrar', pr: k }).ok); assert.ok(R.testar(r, ['issueFechada', 7])); assert.ok(R.testar(r, ['mainOk']));
});
caso('commit novo derruba a aprovação antiga', () => {
  const r = novo({ ramos: { p: { commits: [{ msg: 'Muda a linha b', arq: { 'README.md': 'a\nB\nc\n' } }] } }, prs: [{ n: 3, de: 'p', titulo: 'x' }] });
  R.agir(r, { tipo: 'revisar', pr: 3, veredito: 'aprovar', texto: 'conferi o arquivo todo' }); assert.equal(r.prs[0].revisoes.length, 1);
  R.reagir(r, [{ id: 'e', quando: ['revisei', 3, 'aprovar'], faz: [{ tipo: 'commit', pr: 3, msg: 'Mais uma mudança', arq: { 'z.md': 'z\n' } }] }]);
  assert.equal(r.prs[0].revisoes.length, 0); assert.ok(R.testar(r, ['revisei', 3, 'aprovar']));
});
caso('atualizar a branch com conflito pede resolução sem marcas', () => {
  const r = novo({ ramos: { p: { commits: [{ msg: 'Muda b para Y', arq: { 'README.md': 'a\nY\nc\n' } }] } }, depois: [{ msg: 'Muda b para X', arq: { 'README.md': 'a\nX\nc\n' } }], prs: [{ n: 3, de: 'p', titulo: 'x' }] });
  assert.deepEqual(R.impedimentos(r, r.prs[0]), ['conflito']);
  assert.ok(R.agir(r, { tipo: 'atualizarRamo', pr: 3 }).conflito);
  assert.equal(R.agir(r, { tipo: 'resolverConflito', textos: r.conflito.textos }).motivo, 'sobrouMarca');
  assert.ok(R.agir(r, { tipo: 'resolverConflito', textos: { 'README.md': 'a\nX e Y\nc\n' } }).ok);
  assert.ok(R.agir(r, { tipo: 'integrar', pr: 3, modo: 'squash' }).ok); assert.equal(R.arquivosDe(r, 'main')['README.md'], 'a\nX e Y\nc\n');
});
caso('links: relativos, com pasta, âncora, código e raiz', () => {
  assert.equal(R.linksQuebrados({ 'docs/a.md': '[x](../README.md#uso) [y](b.md) `[z](k.md)` [w](https://x.example)', 'README.md': '[p](docs/)' , 'docs/b.md': '' , 'docs/index.html': '<a href="a.md">a</a>' }).length, 0);
  assert.deepEqual(R.linksQuebrados({ 'index.html': '<a href="/mapa.html">m</a>', 'mapa.html': '' }).map(x => x.raiz), [true]);
});
caso('mensagens', () => { for (const [m, e] of [['ajustes', 'vaga'], ['oi', 'vaga'], ['Corrige', 'curta'], ['Corrige o horário da feira', null], ['Fix the market hours', null], ['x'.repeat(5) + ' aaa bbb ' + 'y'.repeat(80), 'longa']]) assert.equal(R.avaliarMensagem(m), e, m); });
caso('só as palavras em inglês fecham issue, como no GitHub', () => { assert.deepEqual(R.fecha('Closes #4, fixes: #5 e Fecha #6. Veja #9'), [4, 5]); });
console.log(`repo: ${n} casos certos`);
