// Weaver.hub: tela focada das missões, da revisão e do teste "Já sei um pouco" (o mesmo jeito do Coral.py e do Silk.web):
// topo com "‹ Code Fauna", a marca, a barra de progresso e o ✕; conteúdo no centro; botões fixos no chão de barro.
import { oiDaTela } from './espera.js';
import { L } from './i18n.js';
import { h, limpar } from './ui.js';

export function abrirFoco(raiz, { fechar = '#/', rotuloFechar, ninho = false } = {}) {
  document.body.classList.add('em-foco');
  const barra = h('i');
  const caixa = h('div', { class: 'foco-barra', role: 'progressbar', 'aria-label': L('Progresso da missão', 'Mission progress'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, barra);
  // o ninho da missão: cada exercício resolvido tece uma faixa (img/ninho-0 a ninho-4)
  const ninhoEl = ninho ? h('img', { class: 'foco-ninho', src: 'img/ninho-0.webp', alt: '', width: 54, height: 72 }) : null;
  const rotulo = h('span', { class: 'foco-rot', hidden: true });
  const corpo = h('div', { class: 'foco-corpo' });
  const lado = h('aside', { class: 'foco-lado', 'aria-label': L('Weaver e as palavras do caso', 'Weaver and the words in this case') });
  const botoes = h('div', { class: 'piso-botoes' });
  limpar(raiz).append(h('div', { class: 'foco' },
    h('header', { class: 'foco-topo' },
      h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '‹'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
      h('span', { class: 'marca' }, 'Weaver', h('b', {}, '.hub')),
      caixa, rotulo, ninhoEl && h('span', { class: 'foco-pende' }, h('img', { class: 'foco-toco', src: 'img/toco.webp', alt: '', width: 64, height: 30 }), ninhoEl),
      h('a', { class: 'foco-fechar', href: fechar, 'aria-label': rotuloFechar || L('Fechar e voltar à acácia', 'Close and go back to the acacia') }, h('span', { 'aria-hidden': 'true' }, '✕'))),
    h('div', { class: 'palco' }, corpo, lado),
    h('div', { class: 'piso' }, h('div', { class: 'piso-dentro' }, botoes))));
  // com a pessoa parada, o bicho à vista dá um oi (o gesto é a classe `acena`, que não mexe na expressão dele)
  const tela = raiz.querySelector('.foco');
  oiDaTela(tela, () => [...tela.querySelectorAll('.no-palco'), ...tela.querySelectorAll('.retrato, .fala img, .guia-ret, .otter-cabeca')], () => {});
  return {
    corpo, lado, botoes,
    tecer(n) { if (!ninhoEl) return; ninhoEl.src = `img/ninho-${n}.webp`; if (n) { ninhoEl.classList.remove('teceu'); void ninhoEl.offsetWidth; ninhoEl.classList.add('teceu'); } },
    progresso(frac, texto) {
      rotulo.hidden = !texto; rotulo.textContent = texto || '';
      const p = Math.max(0, Math.min(1, frac));
      barra.style.width = `${(p * 100).toFixed(1)}%`;
      caixa.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    },
  };
}
export function fecharFoco() { document.body.classList.remove('em-foco'); }
