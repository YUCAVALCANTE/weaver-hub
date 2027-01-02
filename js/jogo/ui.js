// Weaver.hub: peças de tela (HTML e SVG sem innerHTML; o texto do conteúdo nunca vira HTML).
import { tx, L } from './i18n.js';

// as voltas do cordão no galho, desenhadas por cima dele
export const laco = (alto = false) => h('img', { class: 'laco', src: alto ? 'img/laco-alto.webp' : 'img/laco.webp', alt: '', width: 40, height: alto ? 74 : 46 });
export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v; // pelo CSSOM: a CSP não deixa atributo style
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...filhos) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) el.setAttribute(k, v === true ? '' : v);
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}

let vivo;
export function anunciar(msg) {
  vivo = vivo || document.getElementById('anuncio');
  if (!vivo) return;
  vivo.textContent = '';
  setTimeout(() => { vivo.textContent = msg; }, 50);
}

// Ação sem volta: o primeiro clique só pergunta e quem confirma é outro clique, separado.
// Duplo clique, toque duplo e tecla segurada contam como um clique só.
export function cliqueSeparado() {
  let ultimo = -1e9;
  return e => { const colado = e.detail > 1 || e.timeStamp - ultimo < 600; ultimo = e.timeStamp; return !colado; };
}

export const limpar = el => {
  el.replaceChildren();
  return { append: (...k) => { el.append(...k.flat(Infinity).filter(x => x != null && x !== false)); return el; } };
};

// Texto do conteúdo com **destaque** e `código` (nada de HTML vindo do JSON)
export function rico(o, tag = 'p', attrs = {}) {
  const el = h(tag, attrs);
  String(tx(o)).split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/).forEach(p => {
    if (/^\*\*[^*]+\*\*$/.test(p)) el.append(h('strong', {}, p.slice(2, -2)));
    else if (/^`[^`]+`$/.test(p)) el.append(h('code', { class: p.length <= 28 ? 'curto' : null }, p.slice(1, -1)));
    else if (/^\*[^*\s][^*]*\*$/.test(p)) el.append(h('em', {}, p.slice(1, -1)));
    else if (p) el.append(p);
  });
  return el;
}

const QUEM = { weaver: ['Weaver, tecelão', 'Weaver, the weaver bird'], chico: ['Chico, tico-tico', 'Chico, the sparrow'], jao: ['Mestre Jão, joão-de-barro', 'Master Jão, the hornero'] };
export const nomeQuem = q => L(...(QUEM[q] || QUEM.weaver));
// nome curto, para autoria de commit e comentário
const CURTO = { voce: ['Você', 'You'], weaver: ['Weaver', 'Weaver'], chico: ['Chico', 'Chico'], jao: ['Mestre Jão', 'Master Jão'], robo: ['robô dos checks', 'checks bot'] };
export const NOMES = q => CURTO[q] ? L(...CURTO[q]) : q;
export const retrato = (quem, classe = '') => h('img', { class: `retrato ${classe}`, src: `img/retrato-${quem}.webp`, alt: '', width: 96, height: 96 });

// Fala de um personagem: o retrato num ninho e uma placa de barro ao lado
export function fala(quem, ...conteudo) {
  return h('div', { class: `fala fala-${quem}` }, retrato(quem), h('div', { class: 'fala-papel' }, h('p', { class: 'fala-quem' }, nomeQuem(quem)), ...conteudo));
}

export const numeroBR = n => String(n).replace('.', L(',', '.'));
