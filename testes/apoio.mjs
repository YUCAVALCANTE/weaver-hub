// Peças usadas pelos testes das soluções, com e sem navegador.
import * as R from '../js/jogo/repo.js';

// texto { pt, en } em qualquer profundidade, na língua pedida
export const noIdioma = (o, l) => Array.isArray(o) ? o.map(x => noIdioma(x, l)) : o && typeof o === 'object' ? ('pt' in o && 'en' in o ? o[l] : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, noIdioma(v, l)]))) : o;
// apelidos das soluções: pr "meu", commit "@tag" e a linha do comentário pelo texto
export function resolver(r, a0) {
  const a = { ...a0 };
  if (a.pr === 'meu') a.pr = r.prs.filter(p => p.autor === 'voce').slice(-1)[0]?.n;
  if (typeof a.commit === 'string' && a.commit[0] === '@') a.commit = Object.values(r.commits).find(c => c.tag === a.commit.slice(1))?.id;
  if (a.tipo === 'comentar' && a.alvo) { const m = R.diffPR(r, r.prs.find(p => p.n === a.pr)).find(k => k.arq === a.arq); const i = m?.linhas.findIndex(k => k.s !== ' ' && k.t.includes(a.alvo)); if (!(i >= 0)) throw new Error(`linha não achada: ${a.alvo}`); a.linha = i; a.alvo = m.linhas[i].t; }
  return a;
}
export const vale = (c, bruto, l, v = bruto.replace(/’/g, "'")) => c.linhas ? v.split('\n')[0].length <= c.linhas && v.trim().length > 0 : c.rx.every(q => new RegExp(typeof q === 'object' ? q[l] : q, c.caixa ? 'm' : 'im').test(c.linha1 ? v.trimStart().split('\n')[0] : v)) !== !!c.nao;

