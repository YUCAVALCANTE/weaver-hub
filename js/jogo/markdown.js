// Weaver.hub: Markdown e HTML simples viram nós da página, sem innerHTML. Serve para a prévia do README e do site.
// Os títulos da prévia não são títulos da tela do jogo: entram como parágrafos com o nível dito em texto para leitores de tela.
// Links da prévia não saem do jogo: aparecem sublinhados, com o destino à vista.
import { h } from './ui.js';
import { L } from './i18n.js';

const titulo = (n, ...f) => h('p', { class: `md-t md-t${n}` }, h('span', { class: 'visualmente-oculto' }, L(`Título ${n}: `, `Heading ${n}: `)), ...f);
const link = (txt, alvo) => h('span', { class: 'md-link', title: alvo }, txt, h('span', { class: 'visualmente-oculto' }, L(` (link para ${alvo})`, ` (link to ${alvo})`)));
const figura = (alt, alvo) => h('span', { class: `md-img${alt ? '' : ' sem-alt'}` }, h('b', {}, L('imagem ', 'image ')), alvo.split('/').pop(), ' · ', alt || L('sem texto alternativo', 'no alt text'));

export function emLinha(txt) {
  const out = [], rx = /(`[^`]+`)|(!\[[^\]]*\]\([^)]*\))|(\[[^\]]+\]\([^)]*\))|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g;
  let i = 0;
  for (const m of txt.matchAll(rx)) {
    if (m.index > i) out.push(txt.slice(i, m.index));
    const s = m[0]; i = m.index + s.length;
    if (m[1]) out.push(h('code', {}, s.slice(1, -1)));
    else if (m[2]) { const [, a, b] = s.match(/!\[([^\]]*)\]\(([^)]*)\)/); out.push(figura(a, b)); }
    else if (m[3]) { const [, a, b] = s.match(/\[([^\]]+)\]\(([^)]*)\)/); out.push(link(a, b)); }
    else if (m[4]) out.push(h('strong', {}, s.slice(2, -2)));
    else out.push(h('em', {}, s.slice(1, -1)));
  }
  if (i < txt.length) out.push(txt.slice(i));
  return out;
}

export function markdown(txt) {
  const ls = String(txt || '').split('\n'), out = [];
  let i = 0;
  while (i < ls.length) {
    const l = ls[i];
    if (!l.trim()) { i++; continue; }
    if (/^```/.test(l)) {
      const c = []; i++;
      while (i < ls.length && !/^```/.test(ls[i])) c.push(ls[i++]);
      i++; out.push(h('pre', { tabindex: '0' }, h('code', {}, c.join('\n')))); continue;
    }
    const t = l.match(/^(#{1,6})\s+(.*)$/);
    if (t) { out.push(titulo(t[1].length, emLinha(t[2]))); i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out.push(h('hr')); i++; continue; }
    if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) {
      const num = /^\s*\d+[.)]/.test(l), itens = [];
      while (i < ls.length && /^\s*([-*+]|\d+[.)])\s+/.test(ls[i])) {
        const c = ls[i].replace(/^\s*([-*+]|\d+[.)])\s+/, ''), tk = c.match(/^\[([ xX])\]\s+(.*)$/);
        itens.push(h('li', { class: tk ? 'md-tarefa' : null }, tk ? [h('span', { class: `md-caixa${tk[1] === ' ' ? '' : ' feita'}` }, tk[1] === ' ' ? L('a fazer', 'to do') : L('feito', 'done')), ' ', emLinha(tk[2])] : emLinha(c))); i++;
      }
      out.push(h(num ? 'ol' : 'ul', {}, itens)); continue;
    }
    if (/^>\s?/.test(l)) { const c = []; while (i < ls.length && /^>\s?/.test(ls[i])) c.push(ls[i++].replace(/^>\s?/, '')); out.push(h('blockquote', {}, h('p', {}, emLinha(c.join(' '))))); continue; }
    if (/^\|/.test(l) && /^\|[\s:|-]+\|?\s*$/.test(ls[i + 1] || '')) {
      const cel = x => x.replace(/^\||\|\s*$/g, '').split('|').map(y => y.trim());
      const cab = cel(l), corpo = []; i += 2;
      while (i < ls.length && /^\|/.test(ls[i])) corpo.push(cel(ls[i++]));
      out.push(h('table', {}, h('thead', {}, h('tr', {}, cab.map(c => h('th', { scope: 'col' }, emLinha(c))))), h('tbody', {}, corpo.map(r => h('tr', {}, r.map(c => h('td', {}, emLinha(c)))))))); continue;
    }
    const p = [];
    while (i < ls.length && ls[i].trim() && !/^(#{1,6}\s|```|>|\s*([-*+]|\d+[.)])\s|\|)/.test(ls[i])) p.push(ls[i++]);
    if (!p.length) p.push(ls[i++]);
    out.push(h('p', {}, emLinha(p.join(' '))));
  }
  return h('div', { class: 'md' }, out);
}

// Prévia de uma página: lê o HTML sem executar nada e copia só os elementos conhecidos
export function pagina(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const copia = n => {
    if (n.nodeType === 3) return n.textContent;
    if (n.nodeType !== 1) return null;
    const f = [...n.childNodes].map(copia), tag = n.tagName.toLowerCase();
    if (/^h[1-6]$/.test(tag)) return titulo(+tag[1], f);
    if (tag === 'a') return link(f, n.getAttribute('href') || '');
    if (tag === 'img') return figura(n.getAttribute('alt'), n.getAttribute('src') || '');
    if (['p', 'ul', 'ol', 'li', 'strong', 'em', 'code'].includes(tag)) return h(tag, {}, f);
    if (['script', 'style', 'title', 'meta', 'link'].includes(tag)) return null;
    return f;
  };
  return h('div', { class: 'md' }, [...doc.body.childNodes].map(copia));
}
