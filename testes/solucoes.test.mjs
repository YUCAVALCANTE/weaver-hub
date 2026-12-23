// Joga, sem navegador, a solução de cada mesa e de cada texto nas duas línguas: nada pode vir resolvido, tudo precisa
// poder ser resolvido e só com as ações liberadas naquela mesa. Também confere os outros tipos e os caminhos de estudo.
// Uso: node testes/solucoes.test.mjs
import fs from 'fs';
import * as R from '../js/jogo/repo.js';
import { diff } from '../js/jogo/repo.js';
const ler = a => JSON.parse(fs.readFileSync(new URL(a, import.meta.url), 'utf8'));
const C = ler('../conteudo/jogo.json'), S = ler('./solucoes.json');
export const noIdioma = (o, l) => Array.isArray(o) ? o.map(x => noIdioma(x, l)) : o && typeof o === 'object' ? ('pt' in o && 'en' in o ? o[l] : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, noIdioma(v, l)]))) : o;
const erros = []; let mesas = 0, textos = 0;
const PEDE = { editar: 'editar', commit: 'commit', ramo: 'ramo', trocar: 'ramo', reverter: 'reverter', issue: 'issue', fecharIssue: 'fecharIssue', abrirPR: 'abrirPR', editarPR: 'editarPR', comentar: 'comentar', revisar: 'revisar', integrar: 'integrar', atualizarRamo: 'atualizar', resolverConflito: 'atualizar', regras: 'regras', revogar: 'revogar', guardarNoCofre: 'cofre', publicar: 'publicar', release: 'release' };

const lista = [];
for (const m of Object.values(C.missoes)) { m.etapas.forEach((e, i) => lista.push([`${m.id}.${i + 1}`, e])); lista.push([`${m.id}.T`, m.transf]); m.revisao.forEach((e, i) => lista.push([`${m.id}.r${i + 1}`, e])); }
C.projeto.entregas.forEach(e => lista.push([`projeto.${e.id}`, e.exercicio]));

function jogarMesa(onde, ex, l) {
  const x = noIdioma(ex, l), r = R.criar(x.inicio), falta = () => x.objetivos.filter(o => !R.testar(r, o.teste)).map(o => o.texto);
  const pode = new Set(x.pode);
  R.reagir(r, x.eventos || []);
  const n = falta().length;
  if (n === 0) erros.push(`${onde} ${l}: a mesa já começa resolvida`);
  x.objetivos.forEach(o => { if (R.testar(r, o.teste)) erros.push(`${onde} ${l}: objetivo já cumprido no início: ${o.texto}`); });
  for (const a0 of noIdioma(S[onde], l)) {
    const a = resolver(r, a0);
    if (a.tipo === 'editar' && a.texto == null) { if (!pode.has('apagar')) erros.push(`${onde}: falta 'apagar'`); }
    else if (a.tipo === 'editar' && !(a.arq in R.naMesa(r))) { if (!pode.has('novoArquivo')) erros.push(`${onde}: falta 'novoArquivo'`); }
    else if (PEDE[a.tipo] && !pode.has(PEDE[a.tipo])) erros.push(`${onde}: falta liberar '${PEDE[a.tipo]}'`);
    const q = R.agir(r, a);
    if (!q.ok) { erros.push(`${onde} ${l}: ${a.tipo} recusado (${q.motivo})`); return; }
    R.reagir(r, x.eventos || []);
  }
  falta().forEach(t => erros.push(`${onde} ${l}: a solução não cumpre: ${t}`));
  mesas++;
}
// apelidos das soluções: pr "meu", commit "@tag" e a linha do comentário pelo texto
export function resolver(r, a0) {
  const a = { ...a0 };
  if (a.pr === 'meu') a.pr = r.prs.filter(p => p.autor === 'voce').slice(-1)[0]?.n;
  if (typeof a.commit === 'string' && a.commit[0] === '@') a.commit = Object.values(r.commits).find(c => c.tag === a.commit.slice(1))?.id;
  if (a.tipo === 'comentar' && a.alvo) { const m = R.diffPR(r, r.prs.find(p => p.n === a.pr)).find(k => k.arq === a.arq); const i = m?.linhas.findIndex(k => k.s !== ' ' && k.t.includes(a.alvo)); if (!(i >= 0)) throw new Error(`linha não achada: ${a.alvo}`); a.linha = i; a.alvo = m.linhas[i].t; }
  return a;
}
export const vale = (c, v, l) => c.linhas ? v.split('\n')[0].length <= c.linhas && v.trim().length > 0 : c.rx.every(q => new RegExp(typeof q === 'object' ? q[l] : q, 'im').test(c.linha1 ? v.trimStart().split('\n')[0] : v)) !== !!c.nao;

for (const [onde, ex] of lista) for (const l of ['pt', 'en']) {
  try {
    if (ex.tipo === 'mesa') jogarMesa(onde, ex, l);
    if (ex.tipo === 'texto') {
      textos++;
      const v = noIdioma(S[onde], l), ini = noIdioma(ex.inicio, l) || '';
      ex.criterios.forEach(c => { if (!vale(c, v, l)) erros.push(`${onde} ${l}: a solução não passa em "${c.rot[l] || c.rot}"`); });
      if (ini && ex.criterios.every(c => vale(c, ini, l))) erros.push(`${onde} ${l}: o texto inicial já passa`);
    }
    if (ex.tipo === 'revisar') {
      const x = noIdioma(ex, l), add = x.arquivos.flatMap(a => diff(a.antes, a.depois).filter(k => k.s === '+').map(k => [a.nome, k.t]));
      for (const p of x.problemas) { const q = add.filter(([n, t]) => n === p.arq && t.includes(p.trecho)).length; if (q !== 1) erros.push(`${onde} ${l}: "${p.trecho}" aparece em ${q} linhas adicionadas`); }
      if (add.length <= x.problemas.length) erros.push(`${onde} ${l}: toda linha é problema`);
    }
    if (ex.tipo === 'quadro') { const er = ex.cartoes.filter(c => !c.certo.includes(c.col)); if (!er.length) erros.push(`${onde}: quadro já certo`); for (const c of ex.colunas) if (c.limite && ex.cartoes.filter(k => k.certo[0] === c.id).length > c.limite) erros.push(`${onde}: a resposta passa do limite`); }
  } catch (e) { erros.push(`${onde} ${l}: ${e.message}`); }
}
erros.forEach(e => console.error('✕', e));
console.log(`soluções: ${mesas} mesas e ${textos} textos jogados nas duas línguas, ${erros.length} erros`);
if (erros.length) process.exitCode = 1;
