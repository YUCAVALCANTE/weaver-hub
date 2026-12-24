// Weaver.hub: projeto final "Ninho aberto". Sete entregas em quatro critérios de 25 pontos, sem dicas.
// Cada entrega dá nota pelo que já está pronto (exercicio.parcial()); a pessoa pode refazer e vale a melhor.
// O parecer aprova com o mínimo do conteúdo (75) e nenhuma falha crítica de segurança; aí a nota entra em
// missoes['projeto-final'] = { concluida, nota }, que o banco confere no certificado. As entregas ficam só no aparelho.
import { t, tx, L } from './i18n.js';
import { h, rico, fala, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { contexto, montarExercicio } from './exercicios.js';
import { tecelaoVivo } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { totalFeitas } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';
import { baixarPacote } from './pacote.js';

const pontos = (en, r) => r ? Math.round(en.pontos * r.f * 10) / 10 : 0;
export function avaliar(P, entregas) {
  const criterios = P.criterios.map(c => ({ ...c, feitos: Math.round(P.entregas.filter(e => e.criterio === c.id).reduce((s, e) => s + pontos(e, entregas[e.id]), 0) * 10) / 10 }));
  criterios.forEach(c => { c.baixo = c.feitos < (P.minimo_criterio || 0); });
  const baixo = criterios.filter(c => c.baixo);
  const nota = Math.floor(criterios.reduce((s, c) => s + c.feitos, 0));
  const critico = P.entregas.some(e => entregas[e.id]?.critico);
  const entregues = P.entregas.filter(e => entregas[e.id]).length;
  return { criterios, nota, critico, baixo, entregues, completo: entregues === P.entregas.length, aprovado: entregues === P.entregas.length && nota >= P.minimo && !baixo.length && !critico };
}
const num = n => String(n).replace('.', L(',', '.'));

export function telaProjeto(C, raiz) {
  const P = C.projeto;
  if (totalFeitas(C) < C.ordem.length) { location.hash = '#/'; return; }
  const guardadas = E.estado().projeto = E.estado().projeto || {};
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o projeto', 'Close the project') });
  const vivo = tecelaoVivo({ classe: 'no-palco' });
  const balao = h('div', { class: 'balao', role: 'status' });
  F.lado.append(h('div', { class: 'caso-preso' }, h('p', { class: 'nota-tit' }, L('Para passar', 'To pass')),
    h('dl', { class: 'nota-termos' }, P.criterios.map(c => h('div', {}, h('dt', {}, tx(c.nome)), h('dd', {}, L(`${c.pontos} pontos`, `${c.pontos} points`))))),
    h('p', {}, L(`São ${P.minimo} de 100 no total, com pelo menos ${P.minimo_criterio} em cada parte.`, `You need ${P.minimo} out of 100 overall, with at least ${P.minimo_criterio} in each part.`))),
    h('div', { class: 'lado-base' }, balao, vivo.el));
  const dizer = txt => limpar(balao).append(rico(txt));
  const antes = idsGanhas(C, E.estado());
  const largo = sim => F.corpo.parentElement.classList.toggle('larga', sim);
  const botao = (rot, cls, fn) => h('button', { type: 'button', class: `btn ${cls}`, onclick: fn }, rot);
  const focar = () => { F.corpo.querySelector('h1').focus({ preventScroll: true }); scrollTo({ top: 0 }); };

  // ---------- honestidade da evidência: a pessoa confirma antes do parecer ----------
  function caixaMinha() {
    const c = h('input', { type: 'checkbox', id: 'proj-minhas' });
    const aviso = h('p', { class: 'small', role: 'status' });
    return h('div', { class: 'retorno aviso minhas' }, h('p', { class: 'retorno-tit' }, L('Antes do parecer', 'Before the report')), h('div', { class: 'minhas-l' }, c, h('label', { for: 'proj-minhas' }, L('As sete entregas são minhas: eu li, decidi e escrevi. O que aproveitei de outra pessoa ou de uma ferramenta, conferi e sei explicar.', 'The seven deliverables are mine: I read, decided and wrote them. Anything I took from someone else or from a tool, I checked and can explain.'))), aviso);
  }
  function verParecer() {
    const c = F.corpo.querySelector('#proj-minhas');
    if (c && !c.checked) { c.closest('.minhas').querySelector('[role=status]').textContent = L('Marque a confirmação para ver o parecer.', 'Tick the confirmation to see the report.'); c.focus(); return; }
    if (c) { guardadas.minhas = true; E.salvar(); }
    parecer();
  }

  // ---------- a lista das entregas ----------
  function painel() {
    largo(false);
    const a = avaliar(P, guardadas);
    F.progresso(a.entregues / P.entregas.length, L(`${a.entregues} de ${P.entregas.length} entregas`, `${a.entregues} of ${P.entregas.length} deliverables`));
    const prox = P.entregas.findIndex(e => !guardadas[e.id]);
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)),
      fala(P.quem, rico(P.cenario)), h('section', { class: 'ideia' }, h('h2', {}, L('Como funciona', 'How it works')), rico(P.como)),
      P.criterios.map(c => h('section', { class: 'criterio' },
        h('h2', {}, tx(c.nome), ' ', h('small', {}, L(`${num(a.criterios.find(x => x.id === c.id).feitos)} de ${c.pontos}`, `${a.criterios.find(x => x.id === c.id).feitos} of ${c.pontos}`))),
        h('ul', { class: 'entregas' }, P.entregas.map((e, i) => ({ e, i })).filter(({ e }) => e.criterio === c.id).map(({ e, i }) => { const r = guardadas[e.id];
          return h('li', { class: r ? (r.critico ? 'critica' : r.f === 1 ? 'cheia' : 'parte') : '' }, h('span', { class: 'cap-n', 'aria-hidden': 'true' }, String(i + 1)),
            h('div', { class: 'cap-tx' }, h('p', { class: 'cap-tit' }, tx(e.nome)), h('p', { class: 'cap-sit' }, r ? L(`Entregue: ${num(pontos(e, r))} de ${e.pontos} pontos`, `Handed in: ${pontos(e, r)} of ${e.pontos} points`) : L(`Vale ${e.pontos} pontos`, `Worth ${e.pontos} points`), r?.critico ? L(' · falha crítica', ' · critical failure') : '')),
            h('button', { type: 'button', class: `btn mini palha`, 'data-entrega': e.id, 'aria-label': `${r ? L('Refazer', 'Redo') : L('Fazer', 'Start')}: ${tx(e.nome)}`, onclick: () => entrega(i) }, r ? L('Refazer', 'Redo') : L('Fazer', 'Start'))); })))));
    dizer(a.completo ? L('Tudo entregue. Quer ver o parecer?', 'Everything is in. Want to see the report?') : a.entregues ? L(`Faltam ${P.entregas.length - a.entregues}. Pode fazer na ordem que quiser.`, `${P.entregas.length - a.entregues} to go. Do them in any order you like.`) : L('Eles pediram alguém para cuidar do projeto. É você.', 'They asked for someone to look after the project. That\'s you.'));
    const minha = prox < 0 && !guardadas.minhas ? caixaMinha() : null;
    if (minha) F.corpo.append(minha);
    limpar(F.botoes).append(prox >= 0 ? botao(a.entregues ? L(`Fazer a entrega ${prox + 1}`, `Do deliverable ${prox + 1}`) : L('Começar pela entrega 1', 'Start with deliverable 1'), 'barro', () => entrega(prox)) : botao(L('Ver o parecer', 'See the report'), 'barro', verParecer));
    focar();
  }

  // ---------- uma entrega ----------
  function entrega(i) {
    const e = P.entregas[i], ex = e.exercicio;
    largo(['mesa', 'quadro'].includes(ex.tipo));
    const x = montarExercicio(ex);
    const aviso = h('div', { class: 'retorno aviso', hidden: true, role: 'status' });
    let confirmou = false;
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('projeto')} · ${L('entrega', 'deliverable')} ${i + 1}/${P.entregas.length} · ${tx(e.nome)}`),
      rico(ex.enunciado, 'h1', { tabindex: '-1' }), (ex.contexto || []).map(contexto), x.el, aviso);
    dizer(L('Sem dicas agora. Faça como faria num projeto de verdade.', 'No hints now. Do it the way you would in a real project.'));
    limpar(F.botoes).append(botao(L('Voltar à lista', 'Back to the list'), 'palha', painel), botao(L('Entregar', 'Hand in'), 'barro', () => {
      const r = x.parcial(), faltam = r.itens.filter(o => !o.ok).length;
      if (faltam && !confirmou) {
        confirmou = true; aviso.hidden = false;
        limpar(aviso).append(h('p', { class: 'retorno-tit' }, L(`Ainda há ${faltam} ${faltam > 1 ? 'pontos em aberto' : 'ponto em aberto'}.`, `${faltam} item${faltam > 1 ? 's are' : ' is'} still open.`)), h('p', {}, L('Dá para entregar assim e refazer depois. Para entregar agora, aperte Entregar de novo.', 'You can hand it in like this and redo it later. To hand it in now, press Hand in again.')));
        aviso.scrollIntoView({ block: 'nearest' }); return;
      }
      const velha = guardadas[e.id];
      // vale a melhor: primeiro sem falha crítica, depois a que tem mais pontos
      if (!velha || (velha.critico && !r.critico) || (!!velha.critico === !!r.critico && r.f >= velha.f)) guardadas[e.id] = { ...r, critico: !!r.critico, itens: r.itens.map(o => !!o.ok) };
      ev('resposta', { licao: 'projeto-final', exercicio: `projeto.${e.id}`, acertou: r.f === 1, detalhe: `${Math.round(r.f * 100)}%` });
      E.registrarAtividade(); E.salvar();
      r.f === 1 ? (som.certo(), vivo.reagir('feliz')) : som.palha();
      avaliar(P, guardadas).completo && guardadas.minhas ? parecer() : painel();
    }));
    focar();
  }

  // ---------- o parecer ----------
  function parecer() {
    largo(false); F.progresso(1, L('Parecer', 'Report'));
    const a = avaliar(P, guardadas);
    if (a.aprovado) {
      const m = E.missao('projeto-final');
      m.nota = Math.max(m.nota || 0, a.nota);
      E.concluirMissao('projeto-final'); E.salvar();
      som.fim(); vivo.reagir('feliz');
    } else vivo.reagir('pensa');
    ev('resposta', { licao: 'projeto-final', acertou: a.aprovado, detalhe: `nota ${a.nota}` });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')),
      h('h1', { tabindex: '-1' }, a.aprovado ? L('O ninho está aberto', 'The nest is open') : L('Quase: ainda não dá para abrir', 'Almost: it can\'t open yet')),
      h('p', { class: 'fim-xp' }, L(`${a.nota} de 100 pontos (mínimo ${P.minimo})`, `${a.nota} out of 100 points (minimum ${P.minimo})`)),
      a.critico ? h('div', { class: 'retorno nao' }, h('p', { class: 'retorno-tit' }, L('Falha crítica de segurança', 'Critical security failure')), h('p', {}, L('Uma chave que ainda funciona ou um dado pessoal à vista reprova qualquer projeto, com qualquer nota. Refaça: ', 'A key that still works or personal data in the open fails any project, whatever the score. Redo: '), P.entregas.filter(e => guardadas[e.id]?.critico).map(e => tx(e.nome)).join('; '), '.')) : null,
      a.baixo.length ? h('div', { class: 'retorno aviso' }, h('p', { class: 'retorno-tit' }, L(`Cada critério pede ao menos ${P.minimo_criterio} pontos`, `Every criterion needs at least ${P.minimo_criterio} points`)), h('p', {}, L('Abaixo disso: ', 'Below that: '), a.baixo.map(c => `${tx(c.nome)} (${num(c.feitos)})`).join('; '), '.')) : null,
      avisoNovas(novasDesde(C, E.estado(), antes)),
      a.criterios.map(c => h('section', { class: 'criterio' }, h('h2', {}, tx(c.nome), ' ', h('small', {}, L(`${num(c.feitos)} de ${c.pontos}`, `${c.feitos} of ${c.pontos}`))),
        P.entregas.filter(e => e.criterio === c.id).map(e => { const r = guardadas[e.id], its = itensDe(e, r); return h('div', { class: 'par-ent' }, h('h3', {}, `${tx(e.nome)} · ${num(pontos(e, r))}/${e.pontos}`),
          h('ul', { class: 'parecer' }, its.map(o => h('li', { class: o.ok ? 'ok' : 'nao' }, h('span', { class: 'ck-m', 'aria-hidden': 'true' }, o.ok ? '✓' : '✕'), h('span', { class: 'visualmente-oculto' }, o.ok ? L('Feito: ', 'Done: ') : L('Faltou: ', 'Missing: ')), h('span', {}, rico(o.rot, 'span'), o.ok ? null : [' ', rico(o.dica, 'em')]))))); }))),
      h('section', { class: 'ideia' }, h('h2', {}, L('Leve o projeto com você', 'Take the project with you')), h('p', {}, L('O pacote traz o que você escreveu, modelos prontos de issue, pull request e check de links, e um roteiro para refazer o Ninho aberto na sua conta do GitHub.', 'The package has what you wrote, ready-made issue, pull request and link-check templates, and a walkthrough to rebuild Ninho aberto in your own GitHub account.')),
        h('div', { class: 'acoes' }, botao(L('Baixar o pacote (.zip)', 'Download the package (.zip)'), 'palha mini', () => baixarPacote(P, guardadas, a, itensDe)))));
    dizer(a.aprovado ? L('Tem README, histórico, revisão e chave no cofre. A vila pode chegar.', 'It has a README, a history, reviews and the key in the vault. The village can come in.')
      : L('Leia o que faltou em cada entrega e refaça só ela. Vale sempre a sua melhor.', 'Read what was missing in each deliverable and redo just that one. Your best always counts.'));
    limpar(F.botoes).append(botao(L('Rever as entregas', 'Review the deliverables'), a.aprovado ? 'palha' : 'barro', painel), a.aprovado ? h('a', { class: 'btn barro', href: '#/certificado' }, t('certificado')) : null);
    focar();
    anunciar(F.corpo.querySelector('h1').textContent);
  }
  avaliar(P, guardadas).completo && guardadas.minhas ? parecer() : painel();
}

// Os itens guardados são só certo ou errado; o texto vem sempre do conteúdo (e muda com o idioma)
export function itensDe(e, r) {
  const ex = e.exercicio;
  const base = ex.tipo === 'texto' ? ex.criterios.map(c => [c.rot, c.porque]) : ex.tipo === 'quadro' ? ex.cartoes.map(c => [c.texto, c.porque]) : ex.objetivos.map(o => [o.texto, o.dica]);
  return base.map(([rot, dica], i) => ({ rot, dica, ok: !!r?.itens[i] }));
}
