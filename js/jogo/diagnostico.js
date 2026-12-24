// Weaver.hub: "Já sei um pouco". Cinco perguntas de um galho; com 4 certas, as missões dele ficam liberadas
// (não contam como concluídas: o certificado continua pedindo cada missão).
import { t, tx, L } from './i18n.js';
import { h, rico, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { montarExercicio, respondido } from './exercicios.js';
import { tecelaoVivo } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';

export function telaDiagnostico(C, raiz, ato) {
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o teste', 'Close the test') });
  const vivo = tecelaoVivo({ classe: 'no-palco' });
  const balao = h('div', { class: 'balao', role: 'status' });
  F.lado.append(h('div', { class: 'lado-base' }, balao, vivo.el));
  const dizer = txt => limpar(balao).append(h('p', {}, txt));
  if (!ato) {
    F.progresso(0);
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('jaSei')), h('h1', { tabindex: '-1' }, L('Por qual galho você quer começar?', 'Which branch do you want to start from?')),
      h('p', { class: 'sub' }, L('Cinco perguntas do galho. Com quatro certas, as missões dele ficam abertas para você ir direto ao que não sabe. O certificado continua pedindo cada missão.', 'Five questions from the branch. Get four right and its missions open, so you can go straight to what you don\'t know. The certificate still asks for every mission.')),
      h('ul', { class: 'lista-atos' }, C.atos.map((a, i) => h('li', {}, h('a', { class: 'btn palha largo', href: `#/diagnostico/${i + 1}` }, h('span', {}, `${t('ato', { n: i + 1 })} · ${tx(a)}`, h('small', {}, C.mundos.filter(m => m.ato === i + 1).map(m => tx({ pt: m.nome_pt, en: m.nome })).join(', '))))))));
    dizer(L('Ninguém precisa recomeçar do zero.', 'Nobody needs to start from scratch.'));
    F.corpo.querySelector('h1').focus();
    return;
  }
  const mundos = C.mundos.filter(m => m.ato === ato);
  const ids = mundos.flatMap(m => m.missoes);
  // os cinco assuntos centrais do galho (ferramentas/gerar_conteudo.py), sempre os mesmos
  const fila = C.amostra[ato - 1].map(id => ({ id, ex: C.missoes[id].revisao[0] }));
  let i = 0, certas = 0;
  const rever = [];
  F.lado.prepend(h('div', { class: 'caso-preso' }, h('p', { class: 'nota-tit' }, L('Neste galho', 'On this branch')), h('dl', { class: 'nota-termos' }, mundos.map(m => h('div', {}, h('dt', {}, tx({ pt: m.nome_pt, en: m.nome })), h('dd', {}, tx(m.tema)))))));
  function mostrar() {
    F.progresso(i / fila.length);
    const it = fila[i], x = montarExercicio(it.ex);
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('jaSei')} · ${t('ato', { n: ato })} · ${i + 1}/${fila.length}`), rico(it.ex.enunciado, 'h1', { tabindex: '-1' }), x.el);
    dizer(L('Responda o que você acha. Aqui não há dica.', 'Answer what you think. No hints here.'));
    const seguir = h('button', { type: 'button', class: 'btn barro espera', onclick: () => {
      const r = x.conferir();
      if (r.vazio) { anunciar(r.vazio); dizer(r.vazio); return; }
      if (r.ok) certas++; else rever.push(it.id);
      i++; i < fila.length ? mostrar() : fim();
    } }, t('seguir'));
    limpar(F.botoes).append(seguir);
    ['input', 'change', 'click'].forEach(e => x.el.addEventListener(e, () => requestAnimationFrame(() => seguir.classList.toggle('espera', !respondido(x.el)))));
    F.corpo.querySelector('h1').focus();
  }
  function fim() {
    F.progresso(1);
    const passou = certas >= 4;
    ev('resposta', { licao: `diag-${ato}`, acertou: passou, detalhe: `${certas}/5` });
    if (passou) ids.forEach(id => { if (!E.estado().missoes[id]?.concluida) E.marcarPulada(id); });
    E.registrarAtividade(); E.salvar();
    passou ? (som.fim(), vivo.reagir('feliz')) : vivo.reagir('pensa');
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('jaSei')} · ${t('ato', { n: ato })}`), h('h1', { tabindex: '-1' }, L(`${certas} de 5 certas`, `${certas} of 5 right`)),
      h('p', { class: 'sub' }, passou ? L('As missões deste galho estão abertas. Vá direto ao que parecer novo.', 'This branch\'s missions are open. Go straight to whatever looks new.')
        : L('Melhor fazer as missões deste galho na ordem; elas começam guiadas.', 'Better to play this branch\'s missions in order; they start guided.')),
      rever.length ? h('div', { class: 'retorno aviso' }, h('p', { class: 'retorno-tit' }, L('Reveja primeiro', 'Review first')), h('ul', {}, rever.map(id => h('li', {}, passou ? h('a', { href: `#/missao/${id}` }, rico(C.missoes[id].titulo, 'span')) : rico(C.missoes[id].titulo, 'span'))))) : null);
    dizer(passou ? L('Pode pular o que já sabe.', 'Skip what you already know.') : L('Sem problema. Vamos juntos.', 'No problem. We\'ll go together.'));
    limpar(F.botoes).append(h('a', { class: 'btn barro', href: '#/' }, t('paraEstante')));
    F.corpo.querySelector('h1').focus();
  }
  mostrar();
}
