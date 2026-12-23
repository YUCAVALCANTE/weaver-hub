// Weaver.hub: "Já sei um pouco". Cinco perguntas de um galho; com 4 certas, as missões dele ficam liberadas
// (não contam como concluídas: o certificado continua pedindo cada missão).
import { t, tx, L } from './i18n.js';
import { h, rico, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { montarExercicio } from './exercicios.js';
import { tecelaoVivo } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';

export function telaDiagnostico(C, raiz, ato) {
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o teste', 'Close the test') });
  const vivo = tecelaoVivo({ classe: 'no-palco' });
  const balao = h('div', { class: 'balao', role: 'status' });
  F.lado.append(h('div', { class: 'lado-base' }, balao, vivo.el, h('img', { class: 'lado-galho', src: 'img/galho.webp', alt: '', width: 460, height: 106 })));
  const dizer = txt => limpar(balao).append(h('p', {}, txt));
  if (!ato) {
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('jaSei')), h('h1', { tabindex: '-1' }, L('Por qual galho você quer começar?', 'Which branch do you want to start from?')),
      h('p', { class: 'sub' }, L('Cinco perguntas do galho. Com quatro certas, as missões dele ficam abertas para você ir direto ao que não sabe. O certificado continua pedindo cada missão.', 'Five questions from the branch. Get four right and its missions open, so you can go straight to what you don\'t know. The certificate still asks for every mission.')),
      h('ul', { class: 'lista-atos' }, C.atos.map((a, i) => h('li', {}, h('a', { class: 'btn palha largo', href: `#/diagnostico/${i + 1}` }, `${t('ato', { n: i + 1 })} · ${tx(a.nome)}`)))));
    dizer(L('Ninguém precisa recomeçar do zero.', 'Nobody needs to start from scratch.'));
    F.corpo.querySelector('h1').focus();
    return;
  }
  const mundos = C.mundos.filter(m => m.ato === ato);
  const ids = mundos.flatMap(m => m.missoes);
  // cinco missões espalhadas pelo galho, sempre as mesmas
  const fila = [0, 1, 2, 3, 4].map(k => ids[Math.round(k * (ids.length - 1) / 4)]).map(id => ({ id, ex: C.missoes[id].revisao[0] }));
  let i = 0, certas = 0;
  function mostrar() {
    F.progresso(i / fila.length);
    const it = fila[i], x = montarExercicio(it.ex);
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('jaSei')} · ${t('ato', { n: ato })} · ${i + 1}/${fila.length}`), rico(it.ex.enunciado, 'h1', { tabindex: '-1' }), x.el);
    dizer(L('Responda o que você acha. Aqui não há dica.', 'Answer what you think. No hints here.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn barro', onclick: () => {
      const r = x.conferir();
      if (r.vazio) { anunciar(r.vazio); dizer(r.vazio); return; }
      if (r.ok) certas++;
      i++; i < fila.length ? mostrar() : fim();
    } }, t('seguir')));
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
        : L('Melhor fazer as missões deste galho na ordem; elas começam guiadas.', 'Better to play this branch\'s missions in order; they start guided.')));
    dizer(passou ? L('Pode pular o que já sabe.', 'Skip what you already know.') : L('Sem problema. Vamos juntos.', 'No problem. We\'ll go together.'));
    limpar(F.botoes).append(h('a', { class: 'btn barro', href: '#/' }, t('paraEstante')));
    F.corpo.querySelector('h1').focus();
  }
  mostrar();
}
