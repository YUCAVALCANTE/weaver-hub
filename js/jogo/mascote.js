// Weaver.hub: o Weaver vivo, em camadas de massinha (cauda, corpo, cabeça e asa) que o CSS anima como stop motion:
// em poucos quadros, aos pulinhos. Respira, pisca, mexe a cauda; ao abrir a missão traz um fio no bico;
// no acerto canta e levanta a asa; no erro inclina a cabeça e olha para cima, pensando.
// Com "reduzir movimento" fica parado (as reações viram só uma troca de pose).
import { h } from './ui.js';

const POSES = ['feliz', 'pensa', 'com-fio'];
export function tecelaoVivo({ classe = '' } = {}) {
  const camada = n => h('img', { class: `tv-${n}`, src: `img/weaver-${n}.webp`, alt: '', width: 292, height: 250, decoding: 'async' });
  const el = h('div', { class: `tecelao-vivo ${classe}`, 'aria-hidden': 'true' },
    camada('cauda'), camada('corpo'), h('div', { class: 'tv-cabeca-g' }, camada('cabeca'), camada('cabeca-fio'), camada('cabeca-feliz'), camada('cabeca-pensa'), camada('palpebra')), camada('asa'));
  const pronto = () => el.classList.add('pronto');
  Promise.allSettled([...el.querySelectorAll('img')].map(i => i.decode())).then(pronto);
  let tempo = null;
  return {
    el,
    reagir(tipo) {
      el.classList.remove(...POSES);
      void el.offsetWidth;
      el.classList.add(tipo);
      clearTimeout(tempo);
      if (tipo === 'pensa') tempo = setTimeout(() => el.classList.remove(tipo), 2600);
    },
    neutra() { clearTimeout(tempo); el.classList.remove(...POSES); },
  };
}
