// Weaver.hub: os controles do topo (ajustes) em traço (24 × 24) e os emblemas de massinha (img/emblema-*.webp) dos ninhos, atalhos e selos.
import { s, h } from './ui.js';
export const ICONES = {
  engrenagem: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5M8 14.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5',
};
export function icone(nome, classe = '') {
  return s('svg', { viewBox: '0 0 24 24', class: `ico ${classe}`, 'aria-hidden': 'true', focusable: 'false' },
    s('path', { d: ICONES[nome], fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
}
export const emblema = (nome, classe = '') => h('img', { class: `emblema ${classe}`, src: `img/emblema-${nome}.webp`, alt: '', width: 84, height: 86, loading: 'lazy' });
