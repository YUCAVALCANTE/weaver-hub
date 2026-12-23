// Weaver.hub: a engrenagem do topo em traço (24 × 24) e os emblemas de massinha (img/emblema-*.webp) dos ninhos, atalhos e selos.
import { s, h } from './ui.js';
export const ICONES = {
  engrenagem: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
};
export function icone(nome, classe = '') {
  return s('svg', { viewBox: '0 0 24 24', class: `ico ${classe}`, 'aria-hidden': 'true', focusable: 'false' },
    s('path', { d: ICONES[nome], fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
}
export const emblema = (nome, classe = '') => h('img', { class: `emblema ${classe}`, src: `img/emblema-${nome}.webp`, alt: '', width: 84, height: 86, loading: 'lazy' });
