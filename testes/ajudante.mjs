// Ajudante dos testes: responde cada tipo de exercício pela interface, usando a resposta certa do conteúdo.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as R from '../js/jogo/repo.js';
import { noIdioma, resolver } from './apoio.mjs';
export const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const C = JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/jogo.json'), 'utf8'));
const tx = (o, l = 'pt') => typeof o === 'string' ? o : o[l];
const limpa = s => s.replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();

export const S = JSON.parse(fs.readFileSync(path.join(RAIZ, 'testes/solucoes.json'), 'utf8'));

// Joga uma mesa pela interface: cada ação da solução vira os cliques e campos que a pessoa usaria.
// Um repositório de sombra, em memória, anda junto e diz qual é o PR, o commit ou a linha de que a solução fala.
export async function jogarMesa(p, ex, solucao, l = 'pt') {
  const x = noIdioma(ex, l), r = R.criar(x.inicio);
  R.reagir(r, x.eventos || []);
  const f = n => p.locator(`.mesa [data-f="${n}"]`);
  const aba = async n => { if (await f(`aba-${n}`).count()) await f(`aba-${n}`).click(); };
  const pr = async n => { await aba('prs'); if (await f('voltar-prs').count()) await f('voltar-prs').click(); await f(`pr-${n}`).click(); };
  const rot = (pt, en) => l === 'en' ? en : pt;
  for (const a0 of noIdioma(solucao, l)) {
    const a = resolver(r, a0);
    if (a.tipo === 'ramo') { await f('ramoNovo').fill(a.nome); await f(rot('Criar branch', 'Create branch')).click(); }
    else if (a.tipo === 'trocar') await f('ramo').selectOption(a.ramo);
    else if (a.tipo === 'editar') {
      await aba('arquivos');
      if (!(a.arq in R.naMesa(r))) { await f('novoArq').fill(a.arq); await f(rot('Criar', 'Create')).click(); }
      else { await f(`arq-${a.arq}`).click(); await f(a.texto == null ? 'apagar' : 'editar').click(); }
      if (a.texto != null) { await f(`ed-${a.arq}`).fill(a.texto); await f(rot('Pôr na mesa', 'Put on the bench')).click(); }
    } else if (a.tipo === 'commit') {
      await aba('arquivos');
      for (const k of Object.keys(r.mesa)) await f(`ent-${k}`).setChecked(!a.arquivos || a.arquivos.includes(k));
      await f('msg').fill(a.msg); await f(rot('Fazer commit', 'Commit')).click();
    } else if (a.tipo === 'reverter') { await aba('historico'); await f(`c-${a.commit}`).click(); await f(`rev-${a.commit}`).click(); }
    else if (a.tipo === 'issue') { await aba('issues'); await f('issT').fill(a.titulo); await f('issC').fill(a.corpo); await f(rot('Abrir issue', 'Open issue')).click(); }
    else if (a.tipo === 'fecharIssue') { await aba('issues'); await p.locator('.mesa .issues li').filter({ has: p.locator('.iss-n', { hasText: new RegExp(`^#${a.n}$`) }) }).first().locator('summary').click(); if (a.original) await f(`dup-${a.n}`).selectOption(String(a.original)); await f(`fi-${a.n}-${a.razao}`).click(); }
    else if (a.tipo === 'comentarIssue' || a.tipo === 'reabrirIssue') {
      await aba('issues'); const li = p.locator('.mesa .issues li').filter({ has: p.locator('.iss-n', { hasText: new RegExp(`^#${a.n}$`) }) }).first();
      if (!(await li.locator('details').first().getAttribute('open').then(v => v !== null))) await li.locator('summary').first().click();
      if (a.tipo === 'comentarIssue') { await f(`ci-${a.n}`).fill(a.texto); await f(`eci-${a.n}`).click(); } else await f(`ri-${a.n}`).click();
    } else if (a.tipo === 'pedirRevisao') { await pr(a.pr); await f('pedir-rev').click(); }
    else if (a.tipo === 'comentar' && !a.arq) { await pr(a.pr); await f(`conv-${a.pr}`).fill(a.texto); await f('env-conv').click(); }
    else if (a.tipo === 'abrirPR') { await aba('prs'); if (await f('voltar-prs').count()) await f('voltar-prs').click(); await f('prT').fill(a.titulo); await f('prC').fill(a.corpo); await f('abrir-pr').click(); }
    else if (a.tipo === 'atualizarRamo') { await pr(a.pr); await f('atualizar').click(); }
    else if (a.tipo === 'integrar') { await pr(a.pr); if (a.modo) await f('modo').selectOption(a.modo); await f('merge').click(); }
    else if (a.tipo === 'comentar') { await pr(a.pr); await f(`com-${a.arq}-${a.linha}`).click(); await f('coment').fill(a.texto); await f('env-coment').click(); }
    else if (a.tipo === 'revisar') { await pr(a.pr); await f(`rev-${a.pr}`).fill(a.texto); await f(`v-${a.veredito}`).click(); }
    else if (a.tipo === 'resolverConflito') { for (const [k, v] of Object.entries(a.textos)) await f(`cf-${k}`).fill(v); await f('guardar-conf').click(); }
    else if (a.tipo === 'regras') { await aba('ajustes'); for (const [k, v] of Object.entries(a.regras)) await f(`rg-${k}`).setChecked(!!v); }
    else if (a.tipo === 'criarRepo') { await f('repoN').fill(a.nome); await f(a.publico ? 'vis-pub' : 'vis-priv').check(); await f('leiame').setChecked(!!a.leiame); await f('criar-repo').click(); }
    else if (['etiquetar', 'atribuir', 'marcar'].includes(a.tipo)) {
      await aba('issues'); const li = p.locator('.mesa .issues li').filter({ has: p.locator('.iss-n', { hasText: new RegExp(`^#${a.n}$`) }) }).first();
      if ((await li.locator('details').first().getAttribute('open')) === null) await li.locator('summary').first().click();
      if (a.tipo === 'etiquetar') await f(`et-${a.n}-${a.rotulo}`).setChecked(!a.tirar); else await f(`${a.tipo === 'atribuir' ? 'resp' : 'marco'}-${a.n}`).selectOption(a.tipo === 'atribuir' ? a.quem || '' : a.marco || '');
    }
    else { await aba('ajustes');
      if (a.tipo === 'revogar') await f(`rv-${a.id}`).click();
      else if (a.tipo === 'guardarNoCofre') await f(`cf-${a.id}`).click();
      else if (a.tipo === 'publicar') await f('publicar').click();
      else if (a.tipo === 'sincronizar') await f('sinc').click();
      else if (a.tipo === 'release') { await f('relV').fill(a.versao); await f('relN').fill(a.notas); await f('release').click(); }
      else throw new Error(`ação sem interface: ${a.tipo}`); }
    if (await p.locator('.mesa-aviso').count()) throw new Error(`${a.tipo} recusado: ${await p.locator('.mesa-aviso').textContent()}`);
    R.agir(r, a); R.reagir(r, x.eventos || []);
  }
}

export async function responder(p, ex, certo = true, chave, l = 'pt') {
  const corpo = p.locator('.foco-corpo');
  if (ex.tipo === 'escolha') {
    const i = ex.opcoes.findIndex(o => o.certa === certo);
    await corpo.locator('.fichas label').nth(i).click();
  } else if (ex.tipo === 'multipla') {
    for (const [i, o] of ex.opcoes.entries()) if (o.certa) await corpo.locator('.fichas label').nth(i).click();
  } else if (ex.tipo === 'classificar') {
    for (const [i, it] of ex.itens.entries()) {
      const k = ex.categorias.findIndex(c => c.id === it.cat);
      await corpo.locator('fieldset.item-cl').nth(i).locator('.gaveta-op').nth(k).click();
    }
  } else if (ex.tipo === 'ordenar') {
    const certos = ex.itens.map(o => limpa(tx(o)));
    for (let pos = 0; pos < certos.length; pos++) {
      for (let g = 0; g < 20; g++) {
        const atuais = (await corpo.locator('.ord-item .ft').allTextContents()).map(limpa);
        const onde = atuais.indexOf(certos[pos]);
        if (onde === pos) break;
        await corpo.locator('.ord-item').nth(onde).locator('.ord-btn').first().click();
      }
    }
  } else if (ex.tipo === 'lacunas') {
    const ids = [...tx(ex.codigo, l).matchAll(/\[\[(\w+)\]\]/g)].map(m => m[1]);
    for (const [i, id] of ids.entries()) await corpo.locator('select.lacuna').nth(i).selectOption(String(ex.buracos[id].certa));
  } else if (ex.tipo === 'texto') {
    await corpo.locator('.escrever textarea').fill(tx(S[chave], l));
  } else if (ex.tipo === 'revisar') {
    for (const pb of ex.problemas) await corpo.locator('.revisar .diff').filter({ has: p.locator('.diff-arq', { hasText: pb.arq }) }).locator('li.mais', { hasText: tx(pb.trecho, l) }).locator('input').check();
  } else if (ex.tipo === 'quadro') {
    for (const c of ex.cartoes) await corpo.locator(`select[data-c="${c.id}"]`).selectOption(c.certo[0]);
  } else if (ex.tipo === 'mesa') {
    await jogarMesa(p, ex, S[chave], l);
  } else if (ex.tipo === 'numero') {
    await corpo.locator('input.num-campo').fill(String(ex.resposta).replace('.', ','));
  } else throw new Error('tipo ' + ex.tipo);
}

export const botao = (p, nome) => p.locator('.piso-botoes .btn', { hasText: nome });

// Joga uma missão inteira; devolve a página na tela de fim
export async function jogarMissao(p, base, id, { aoExercicio } = {}) {
  const mi = C.missoes[id];
  // começa do início da missão (sem retomar de onde parou) e recarrega a página
  await p.evaluate(m => { try { const e = JSON.parse(localStorage.getItem('weaver-hub:v1')); if (e?.missoes?.[m]) { e.missoes[m].passo = 0; localStorage.setItem('weaver-hub:v1', JSON.stringify(e)); } } catch { /* nada */ } }, id).catch(() => {});
  await p.goto(`${base}?m=${id}#/missao/${id}`);
  await botao(p, 'Começar a missão').click();
  for (const [k, ex] of [...mi.etapas, mi.transf].entries()) {
    await p.locator('.foco-corpo h1').waitFor();
    if (aoExercicio) await aoExercicio(ex, k);
    await responder(p, ex, true, `${id}.${k < mi.etapas.length ? k + 1 : 'T'}`);
    await botao(p, 'Verificar').click();
    await p.locator('.retorno.ok').waitFor({ timeout: 3000 }).catch(async () => {
      throw new Error(`${id} exercício ${k + 1} (${ex.tipo}) não ficou certo: ${await p.locator('.retorno').textContent().catch(() => '')}`);
    });
    await botao(p, 'Seguir').click();
  }
  await botao(p, 'Anotar e concluir').click();
  await p.locator('.fim').waitFor();
}

export async function fazerProjeto(p, base) {
  await p.goto(`${base}?p=1#/projeto`);
  await p.locator('.entregas').first().waitFor();
  for (const e of C.projeto.entregas) {
    await p.locator(`[data-entrega="${e.id}"]`).click();
    await responder(p, e.exercicio, true, `projeto.${e.id}`);
    await botao(p, 'Entregar').click();
    await p.locator('[data-entrega], .parecer').first().waitFor();
  }
  await p.locator('#proj-minhas').check();
  await botao(p, 'Ver o parecer').click();
  await p.locator('.parecer').first().waitFor();
}
