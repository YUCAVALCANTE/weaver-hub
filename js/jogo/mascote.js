// Weaver.hub: a Elephant viva, em camadas de couro (corpo, cabeça, olho e orelha) que o CSS anima:
// respira, pisca, abana a orelha; ao abrir a missão mostra a ficha do caso; no acerto ergue a tromba (pose alegre)
// e abana mais; no erro enrola a tromba no queixo e inclina a cabeça, pensando.
// Com "reduzir movimento" fica parada (as reações viram só uma troca de pose).
import { h } from './ui.js';

export function tecelaoVivo({ classe = '' } = {}) {
  const camada = n => h('img', { class: `el-${n}`, src: `img/elefante-${n}.webp`, alt: '', width: 572, height: 382, decoding: 'async' });
  const el = h('div', { class: `tecelao-vivo ${classe}`, 'aria-hidden': 'true' },
    camada('corpo'), h('div', { class: 'el-cabeca-g' }, camada('cabeca'), camada('cabeca-alegre'), camada('cabeca-pensa'), camada('cabeca-ficha'), camada('olho'), camada('orelha')));
  let tempo = null;
  return {
    el,
    reagir(tipo) {
      el.classList.remove('feliz', 'pensa', 'com-ficha');
      void el.offsetWidth;
      el.classList.add(tipo);
      clearTimeout(tempo);
      // a alegria (tromba erguida) e a ficha ficam até a próxima reação; o "pensando" passa sozinho
      if (tipo === 'pensa') tempo = setTimeout(() => el.classList.remove(tipo), 2600);
    },
    neutra() { clearTimeout(tempo); el.classList.remove('feliz', 'pensa', 'com-ficha'); },
  };
}
