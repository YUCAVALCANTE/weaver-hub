// Joga o Weaver.hub inteiro pela interface, no Chromium: as 40 missões em ordem (com cada tipo de exercício),
// erra de propósito para ver o retorno, usa as dicas, confere a acácia, o caderno, selos, revisão, "Já sei um pouco",
// projeto final e certificado; também PT/EN e celular. Uso: node testes/jogo.mjs http://localhost:8765/
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import { C, jogarMissao, fazerProjeto, responder, botao } from './ajudante.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } };

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' });
const p = await ctx.newPage();
const erros = [];
p.on('pageerror', e => erros.push(e.message));
p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) erros.push(m.text()); });

// início
await p.goto(BASE);
await p.locator('.entrada h1').waitFor();
ok(await p.locator('.ninho').count() === 10, 'acácia com 10 ninhos');
ok(await p.locator('.ninho.travado').count() === 9, 'só o primeiro ninho aberto no começo');
ok(await p.locator('.voltar-cf[href="/code-fauna/"]').count() === 1, 'botão de voltar à Code Fauna no topo');
ok(await p.locator('a[href="/code-fauna/privacidade/"]').count() === 1, 'link de privacidade no rodapé');

// primeira missão: errar, pedir dica, depois acertar
const m1 = C.missoes.m01a;
await p.goto(`${BASE}#/missao/m01a`);
await botao(p, 'Começar a missão').click();
await botao(p, 'Verificar').click();
ok(await p.locator('.retorno.aviso').count() === 1, 'verificar sem escolher avisa');
await responder(p, m1.etapas[0], false);
await botao(p, 'Verificar').click();
ok(await p.locator('.retorno.nao').count() === 1, 'resposta errada mostra o retorno de erro');
ok((await p.locator('.balao').textContent()).length > 10, 'o Weaver dá a primeira dica sozinha depois do erro');
await p.locator('.piso-botoes .btn').first().click();
await p.locator('.piso-botoes .btn').first().click();
ok(await p.locator('.balao .balao-tit').count() === 1, 'a última dica mostra o raciocínio');

// todas as missões, em ordem
const tipos = new Set();
for (const id of C.ordem) {
  await jogarMissao(p, BASE, id, { aoExercicio: ex => tipos.add(ex.tipo) });
  ok(await p.locator('.fim h1').textContent() === 'Missão concluída', `${id} concluída`);
  if (C.missoes[id].desafio) ok(await p.locator('.fim-pratica').count() === (C.ordem.indexOf(id) === C.ordem.findLastIndex(x => C.mundos.find(m => m.missoes.includes(x)).ato === C.mundos.find(m => m.missoes.includes(id)).ato) ? 1 : 0), `${id}: convite para a prática só no fim do galho`);
}
ok(['escolha', 'multipla', 'classificar', 'ordenar', 'numero', 'lacunas', 'texto', 'revisar', 'quadro', 'mesa'].every(t => tipos.has(t)), `todos os tipos jogados (${[...tipos].join(', ')})`);
const st = await p.evaluate(() => JSON.parse(localStorage.getItem('weaver-hub:v1')));
ok(C.ordem.every(id => st.missoes[id]?.concluida), 'progresso salvo com as 40 missões');
ok(st.xp > 1000, `XP acumulado (${st.xp})`);

// acácia completa, ninho, caderno, selos
await p.goto(BASE);
await p.locator('.entrada h1').waitFor();
ok(await p.locator('.ninho.completo').count() === 10, 'os 10 ninhos completos');
await p.goto(`${BASE}#/mundo/5`);
ok(await p.locator('.cap.concluida').count() === 4, 'ninho 5 com as 4 missões concluídas');
await p.goto(`${BASE}#/diario`);
ok(await p.locator('.caderno li').count() === 40, 'caderno com 40 regras');
await p.goto(`${BASE}#/pratica/3`);
ok(await p.locator('#pratica-3 h2').evaluate(e => e === document.activeElement), 'a prática abre no galho pedido');
await p.locator('#pr-3-1').check();
await p.reload();
ok(await p.locator('#pr-3-1').isChecked(), 'o passo marcado na prática fica guardado');

// projeto final e certificado
await fazerProjeto(p, BASE);
ok((await p.locator('.foco-corpo h1').textContent()).includes('aberto'), 'projeto final aprovado com as soluções');
const [baixado] = await Promise.all([p.waitForEvent('download'), p.locator('.foco-corpo .btn', { hasText: '.zip' }).click()]);
const zip = execFileSync('unzip', ['-l', await baixado.path()]).toString();
ok(['README.md', 'CONTRIBUTING.md', 'links.yml', 'agenda.html', 'LICENSE', 'ROTEIRO.md', 'parecer.md'].every(n => zip.includes(n)), 'pacote .zip abre e traz os arquivos');
await p.goto(`${BASE}#/conquistas`);
ok(await p.locator('.selos li.ganho').count() >= 6, 'selos ganhos');
await p.goto(`${BASE}#/certificado`);
await p.locator('.certificado').waitFor();
ok((await p.locator('.cert-texto').textContent()).includes('40 missões'), 'certificado com as 40 missões');

// revisão (perguntas vencidas: volta a data de conclusão em 2 dias)
await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('weaver-hub:v1')); for (const m of Object.values(e.missoes)) m.concluidaEm -= 2 * 86400000; localStorage.setItem('weaver-hub:v1', JSON.stringify(e)); });
await p.goto(`${BASE}#/revisao`); await p.reload();
await p.locator('.foco-corpo h1').waitFor();
ok(await p.locator('.foco-corpo .fichas label').count() >= 3, 'revisão mostra uma pergunta');

// "Já sei um pouco" num navegador limpo libera o galho 2
const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', isMobile: true, hasTouch: true });
const q = await ctx2.newPage();
q.on('pageerror', e => erros.push(e.message));
await q.goto(`${BASE}#/diagnostico`);
await q.locator('.lista-atos a').first().waitFor();
ok((await q.locator('.lista-atos a').allTextContents()).every((x, i) => x.includes(C.atos[i].pt) && C.mundos.filter(m => m.ato === i + 1).every(m => x.includes(m.nome_pt))), 'a escolha do galho diz o nome e os ninhos de cada um');
await q.goto(`${BASE}#/diagnostico/2`);
const ato2 = C.mundos.filter(m => m.ato === 2);
const ids2 = ato2.flatMap(m => m.missoes);
for (const k of [0, 1, 2, 3, 4]) {
  const id = C.amostra[1][k], ex = C.missoes[id].revisao[0];
  await responder(q, ex);
  await q.locator('.piso-botoes .btn').click();
}
await q.goto(BASE);
await q.locator('.entrada h1').waitFor();
ok(await q.locator('a[href="#/mundo/4"]').count() === 1, 'diagnóstico liberou o galho 2');
ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'celular sem rolagem lateral');

// inglês
await q.goto(`${BASE}?lang=en`);
await q.locator('.entrada h1').waitFor();
ok(/Start|Continue/.test(await q.locator('.entrada .btn').textContent()), 'inglês pelo ?lang=en');
ok(await q.evaluate(() => document.documentElement.lang) === 'en', 'lang="en" no html');

ok(!erros.length, 'sem erros de JavaScript: ' + erros.join(' | '));
await b.close();
console.log(`jogo: ${oks} verificações certas, ${falhas} falhas`);
process.exit(falhas ? 1 : 0);
