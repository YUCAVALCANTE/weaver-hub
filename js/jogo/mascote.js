// Weaver.hub: o Weaver vivo, em camadas de massinha (cauda, corpo, cabeça e asa) que o CSS anima como stop motion:
// em poucos quadros, aos pulinhos. Respira, pisca, mexe a cauda; ao abrir a missão traz um fio no bico;
// no acerto canta e levanta a asa; no erro inclina a cabeça e olha para cima, pensando, até a próxima tentativa.
// Com "reduzir movimento" fica parado (as reações viram só uma troca de pose).
import { h } from './ui.js';

// as camadas são pedidas assim que o jogo abre, para o Weaver já estar no galho quando a missão aparecer
['cauda', 'corpo', 'cabeca', 'cabeca-fio', 'cabeca-feliz', 'cabeca-pensa', 'palpebra', 'asa'].forEach(n => { new Image().src = `img/weaver-${n}.webp`; });
const POSES = ['feliz', 'pensa', 'com-fio'];
export function tecelaoVivo({ classe = '' } = {}) {
  const camada = n => h('img', { class: `tv-${n}`, src: `img/weaver-${n}.webp`, alt: '', width: 292, height: 250, decoding: 'async' });
  const el = h('div', { class: `tecelao-vivo ${classe}`, 'aria-hidden': 'true' },
    classe === 'na-cena' ? null : h('img', { class: 'tv-galho', src: 'img/galho.webp', alt: '', width: 2100, height: 140 }),
    camada('cauda'), camada('corpo'), h('div', { class: 'tv-cabeca-g' }, camada('cabeca'), camada('cabeca-fio'), camada('cabeca-feliz'), camada('cabeca-pensa'), camada('palpebra')), camada('asa'));
  const pronto = () => el.classList.add('pronto');
  Promise.allSettled([...el.querySelectorAll('img')].map(i => i.decode())).then(pronto);
  return {
    el,
    reagir(tipo) {
      el.classList.remove(...POSES);
      void el.offsetWidth;
      el.classList.add(tipo);
    },
    neutra() { el.classList.remove(...POSES); },
  };
}
