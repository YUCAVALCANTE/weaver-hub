// Weaver.hub: os tipos de exercício. Cada um monta a sua área e sabe conferir a própria resposta.
//   escolha     uma peça certa entre três ou quatro (rádio nativo, com o porquê de cada uma)
//   multipla    marcar todas as que valem
//   classificar pôr cada item num ninho (um grupo de rádios por item)
//   ordenar     pôr em ordem com Subir e Descer
//   numero      calcular ou contar a partir do que está na tela
//   lacunas     completar código (YAML, HTML, Markdown) com listas
//   texto       escrever de verdade, com critérios ao vivo e prévia; também resolve conflito
//   revisar     ler um diff e marcar as linhas com problema
//   quadro      mover cartões de um quadro, com limite e dependências
//   mesa        o repositório simulado inteiro (js/jogo/mesa.js)
// Contextos (antes do exercício): tabela, nota, ficha, fluxo, codigo, diff, historico, log e md.
import { t, tx, L } from './i18n.js';
import { h, rico, numeroBR, NOMES } from './ui.js';
import { diff } from './repo.js';
import { markdown } from './markdown.js';
import { montarMesa, blocoDiff, editorConflito } from './mesa.js';

let serie = 0;
const novoId = p => `${p}-${++serie}`;

// Já há uma resposta para verificar? Vale para rádios, caixas, listas e campos; ordenar, quadro e mesa já nascem com uma.
export function respondido(el) {
  if (el.matches('.mesa, .quadro') || el.querySelector('.mesa, .quadro')) return true;
  const e = [...el.querySelectorAll('input, select, textarea')], tipo = (...x) => e.filter(i => x.includes(i.type));
  const grupos = [...new Set(tipo('radio').map(r => r.name))], cx = tipo('checkbox');
  return grupos.every(g => e.some(i => i.name === g && i.checked)) && (!cx.length || cx.some(i => i.checked))
    && e.filter(i => i.matches('select, textarea') || ['text', 'number'].includes(i.type)).every(i => i.value.trim() !== '');
}

// ---------- contextos ----------
export function contexto(c) {
  if (c.tipo === 'tabela') return tabela(c.colunas, c.linhas, c.legenda);
  if (c.tipo === 'nota') return h('div', { class: 'nota-papel' }, c.titulo ? h('p', { class: 'nota-tit' }, tx(c.titulo)) : null, rico(c.texto));
  if (c.tipo === 'ficha') return h('dl', { class: 'ficha-cat' }, c.titulo ? h('p', { class: 'nota-tit' }, tx(c.titulo)) : null,
    c.linhas.map(([k, v]) => h('div', {}, h('dt', {}, tx(k)), h('dd', {}, tx(v)))));
  if (c.tipo === 'fluxo') return fluxo(c);
  if (c.tipo === 'codigo' || c.tipo === 'log') return h('div', { class: `bloco-cod${c.tipo === 'log' ? ' de-log' : ''}` }, c.arq ? h('p', { class: 'cod-arq' }, tx(c.arq)) : null, h('pre', { class: 'cod', tabindex: '0', 'aria-label': tx(c.arq) || L('Código', 'Code') }, h('code', {}, tx(c.texto))));
  if (c.tipo === 'diff') return blocoDiff({ arq: tx(c.arq), linhas: diff(tx(c.antes), tx(c.depois)) });
  if (c.tipo === 'historico') return h('ol', { class: 'hist so-ler' }, c.commits.map(k => h('li', {}, h('div', { class: 'hist-b' }, h('b', {}, tx(k.msg)), h('span', { class: 'hist-m' }, h('code', {}, k.id), ` · ${NOMES(k.quem)}`, k.quando ? ` · ${tx(k.quando)}` : '', k.arqs ? ` · ${tx(k.arqs)}` : '')))));
  if (c.tipo === 'md') return h('div', { class: 'nota-papel folha-md' }, c.titulo ? h('p', { class: 'nota-tit' }, tx(c.titulo)) : null, markdown(tx(c.texto)));
  return null;
}

function tabela(colunas, linhas, legenda, marcar) {
  return h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': tx(legenda) || L('Tabela', 'Table') },
    h('table', { class: 'tab-papel' },
      legenda ? h('caption', {}, tx(legenda)) : null,
      h('thead', {}, h('tr', {}, colunas.map(c => h('th', { scope: 'col' }, tx(c))))),
      h('tbody', {}, linhas.map((l, i) => {
        const tr = h('tr', {}, l.map(v => v === '' || v == null
          ? h('td', { class: 'vazio' }, h('span', { 'aria-hidden': 'true' }, '—'), h('span', { class: 'visualmente-oculto' }, L('vazio', 'empty')))
          : h('td', { class: typeof v === 'number' ? 'num' : null }, typeof v === 'number' ? numeroBR(v) : tx(v))));
        if (marcar) marcar(tr, i);
        return tr;
      }))));
}

// Fluxo desenhado como ninhos ligados por um fio: colunas de caixas ligadas da esquerda para a direita
function fluxo(c) {
  return h('figure', { class: 'fluxo' },
    h('ol', { class: 'fluxo-cols' }, c.colunas.map(col => h('li', {}, h('ul', {}, col.map(n => h('li', { class: `no${n.destaque ? ' destaque' : ''}` }, tx(n.t))))))),
    c.legenda ? h('figcaption', {}, tx(c.legenda)) : null);
}

// ---------- fichas (rádio e caixa) ----------
function fichas(tipo, opcoes, nome, rotulo) {
  const lista = h('div', { class: 'fichas', role: tipo === 'radio' ? 'radiogroup' : 'group', 'aria-label': rotulo });
  const inputs = opcoes.map((o, i) => {
    const id = novoId('op');
    const inp = h('input', { type: tipo, id, name: nome, value: String(i), class: 'visualmente-oculto' });
    lista.append(h('label', { class: `ficha ficha-${tipo}`, for: id }, inp, h('span', { class: 'l', 'aria-hidden': 'true' }, 'ABCDEFG'[i]), rico(o.texto, 'span', { class: 'ft' }), h('span', { class: 'marc', 'aria-hidden': 'true' })));
    return inp;
  });
  return { lista, inputs };
}

// depois de verificar: visto verde na certa, sinal vermelho na errada; o sinal sai quando a pessoa muda a escolha
function marcar(inp, certa) {
  const f = inp.closest('.ficha');
  f.classList.add(certa ? 'certa' : 'errada');
  if (!certa) f.parentElement.addEventListener('change', () => f.classList.remove('errada'), { once: true });
}

// ---------- tipos ----------
const TIPOS = {
  escolha(ex) {
    const { lista, inputs } = fichas('radio', ex.opcoes, novoId('esc'), tx(ex.enunciado));
    return {
      el: lista, focar: () => inputs[0],
      conferir() {
        const i = inputs.findIndex(x => x.checked);
        if (i < 0) return { vazio: t('escolhaUma') };
        const o = ex.opcoes[i];
        marcar(inputs[i], !!o.certa);
        return { ok: !!o.certa, porque: o.porque, detalhe: `opcao ${'ABCDEFG'[i]}` };
      },
      travar() { inputs.forEach(x => { x.disabled = true; }); },
    };
  },
  multipla(ex) {
    const { lista, inputs } = fichas('checkbox', ex.opcoes, novoId('mul'), tx(ex.enunciado));
    return {
      el: h('div', {}, h('p', { class: 'instrucao' }, L('Marque todas as que valem.', 'Mark every one that applies.')), lista), focar: () => inputs[0],
      conferir() {
        const marc = inputs.map(x => x.checked);
        if (!marc.some(Boolean)) return { vazio: t('escolhaAlgo') };
        const faltam = ex.opcoes.filter((o, i) => o.certa && !marc[i]).length;
        const sobram = ex.opcoes.filter((o, i) => !o.certa && marc[i]).length;
        if (!faltam && !sobram) { inputs.forEach(x => { if (x.checked) marcar(x, true); }); return { ok: true }; }
        const msg = [faltam ? L(`Falta marcar ${faltam}.`, `${faltam} still unmarked.`) : '', sobram ? L(`${sobram} marcada${sobram > 1 ? 's' : ''} não vale${sobram > 1 ? 'm' : ''}.`, `${sobram} marked one${sobram > 1 ? 's don\'t' : ' doesn\'t'} apply.`) : ''].join(' ').trim();
        return { ok: false, quase: faltam + sobram === 1, msg, detalhe: `faltam ${faltam} sobram ${sobram}` };
      },
      travar() { inputs.forEach(x => { x.disabled = true; }); },
    };
  },
  classificar(ex) {
    const grupos = ex.itens.map((it, i) => {
      const nome = novoId('cl');
      const radios = ex.categorias.map(c => {
        const id = novoId('cat');
        const r = h('input', { type: 'radio', name: nome, id, value: c.id, class: 'visualmente-oculto' });
        return { r, lab: h('label', { class: 'gaveta-op', for: id }, r, h('span', {}, tx(c.nome))) };
      });
      const fs = h('fieldset', { class: 'item-cl' }, h('legend', {}, rico(it.texto, 'span')), h('div', { class: 'gavetas-op' }, radios.map(x => x.lab)));
      return { fs, radios, it };
    });
    return {
      el: h('div', { class: 'classificar' }, grupos.map(g => g.fs)), focar: () => grupos[0].radios[0].r,
      conferir() {
        const esc = grupos.map(g => g.radios.find(x => x.r.checked)?.r.value);
        if (esc.some(v => !v)) return { vazio: t('classifiqueTodos') };
        const erradas = grupos.filter((g, i) => esc[i] !== g.it.cat);
        grupos.forEach((g, i) => g.fs.classList.toggle('errado', esc[i] !== g.it.cat));
        if (!erradas.length) return { ok: true };
        return { ok: false, quase: erradas.length === 1, msg: L(`${erradas.length} ${erradas.length > 1 ? 'itens estão no ninho errado' : 'item está no ninho errado'} (marcados com contorno).`, `${erradas.length} item${erradas.length > 1 ? 's are' : ' is'} in the wrong nest (outlined).`), detalhe: `erradas ${erradas.length}` };
      },
      travar() { grupos.forEach(g => { g.fs.classList.remove('errado'); g.radios.forEach(x => { x.r.disabled = true; }); }); },
    };
  },
  ordenar(ex) {
    // embaralha de um jeito fixo (sempre o mesmo para a mesma missão) e nunca deixa já na ordem certa
    const n = ex.itens.length;
    let semente = JSON.stringify(ex.itens).length + n * 7919;
    const sorte = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
    const ordem = ex.itens.map((_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
    if (ordem.every((x, i) => x === i || (ex.livres?.includes(x) && ex.livres.includes(i)))) ordem.reverse();
    const lista = h('ol', { class: 'ordenar' });
    let travado = false;
    const pintar = (foco) => {
      lista.replaceChildren(...ordem.map((idx, pos) => {
        const cima = h('button', { type: 'button', class: 'ord-btn', disabled: pos === 0 || travado, 'aria-label': `${t('ordemCima')}: ${tx(ex.itens[idx])}`, onclick: () => mover(pos, -1) }, h('span', { 'aria-hidden': 'true' }, '▲'));
        const baixo = h('button', { type: 'button', class: 'ord-btn', disabled: pos === n - 1 || travado, 'aria-label': `${t('ordemBaixo')}: ${tx(ex.itens[idx])}`, onclick: () => mover(pos, 1) }, h('span', { 'aria-hidden': 'true' }, '▼'));
        return h('li', { class: 'ord-item' }, h('span', { class: 'ord-n', 'aria-hidden': 'true' }, String(pos + 1)), rico(ex.itens[idx], 'span', { class: 'ft' }), h('span', { class: 'ord-acoes' }, cima, baixo));
      }));
      if (foco) {
        const [pos, dir] = foco;
        const alvo = lista.children[pos]?.querySelectorAll('button')[dir < 0 ? 0 : 1];
        (alvo && !alvo.disabled ? alvo : lista.children[pos]?.querySelector('button:not([disabled])'))?.focus();
      }
    };
    const mover = (pos, d) => {
      const novo = pos + d;
      [ordem[pos], ordem[novo]] = [ordem[novo], ordem[pos]];
      pintar([novo, d]);
      const vivo = document.getElementById('anuncio');
      if (vivo) vivo.textContent = `${tx(ex.itens[ordem[novo]])}: ${t('posicao', { a: novo + 1, b: n })}`;
    };
    pintar();
    return {
      el: h('div', {}, h('p', { class: 'instrucao' }, L('Use Subir e Descer até a ordem fazer sentido.', 'Use Up and Down until the order makes sense.')), lista),
      focar: () => lista.querySelector('button:not([disabled])'),
      conferir() {
        const livre = i => ex.livres?.includes(i);
        const fora = ordem.filter((x, i) => x !== i && !(livre(x) && livre(i))).length;
        if (!fora) return { ok: true };
        return { ok: false, quase: fora === 2, msg: L(`${fora} etapas fora do lugar.`, `${fora} steps out of place.`), detalhe: `fora ${fora}` };
      },
      travar() { travado = true; pintar(); },
    };
  },
  // código com lacunas: cada buraco é uma lista de opções
  lacunas(ex) {
    const sel = {};
    // dois ou mais espaços no meio da linha separam colunas (CODEOWNERS): a segunda fica alinhada, seja qual for a lacuna
    const colunas = l => { const m = l.match(/^(\S.*?) {2,}(\S.*)$/); return m ? [m[1], m[2]] : [l]; };
    const linhas = tx(ex.codigo).split('\n').map(l => h('span', { class: 'cod-l' }, colunas(l).map((parte, i, todas) => { const pedaco = parte.split(/(\[\[\w+\]\])/).map(p => {
      const m = p.match(/^\[\[(\w+)\]\]$/); if (!m) return p;
      const b = ex.buracos[m[1]];
      return (sel[m[1]] = h('select', { class: 'lacuna', 'aria-label': tx(b.rot) }, h('option', { value: '' }, L('escolha', 'choose')), b.ops.map((o, i) => h('option', { value: String(i) }, tx(o)))));
    }); return todas.length > 1 ? h('span', { class: `cod-c${i + 1}` }, pedaco) : h('span', {}, pedaco); }), '\n'));
    const ids = Object.keys(sel);
    return {
      el: h('div', { class: 'lacunas' }, h('p', { class: 'instrucao' }, L('Complete cada lacuna.', 'Fill in each blank.')), h('div', { class: 'bloco-cod' }, ex.arq ? h('p', { class: 'cod-arq' }, tx(ex.arq)) : null, h('div', { class: 'cod', role: 'group', tabindex: '0', 'aria-label': tx(ex.arq) || L('Texto com lacunas', 'Text with blanks') }, linhas))),
      focar: () => sel[ids[0]],
      conferir() {
        if (ids.some(i => sel[i].value === '')) return { vazio: t('preenchaTudo') };
        const er = ids.filter(i => +sel[i].value !== ex.buracos[i].certa);
        ids.forEach(i => { sel[i].classList.toggle('errado', er.includes(i)); er.includes(i) ? sel[i].setAttribute('aria-invalid', 'true') : sel[i].removeAttribute('aria-invalid'); });
        if (!er.length) return { ok: true };
        return { ok: false, quase: er.length === 1, porque: ex.buracos[er[0]].porque, msg: L(`${er.length} lacuna${er.length > 1 ? 's' : ''} para rever: ${er.map(i => tx(ex.buracos[i].rot)).join(', ')}.`, `${er.length} blank${er.length > 1 ? 's' : ''} to review: ${er.map(i => tx(ex.buracos[i].rot)).join(', ')}.`), detalhe: `lacunas ${er.join(' ')}` };
      },
      travar() { ids.forEach(i => { sel[i].disabled = true; sel[i].classList.remove('errado'); }); },
    };
  },
  // escrever de verdade: um texto com critérios conferidos ao vivo (Markdown com prévia, conflito com atalhos ou texto puro)
  texto(ex) {
    const id = novoId('tx'), conf = ex.modo === 'conflito';
    const crit = ex.criterios.map(c => ({ ...c, li: h('li', {}, h('span', { class: 'obj-m', 'aria-hidden': 'true' }), h('span', { class: 'visualmente-oculto' }), rico(c.rot, 'span')) }));
    const vale = (c, bruto, v = bruto.replace(/’/g, "'")) => c.linhas ? v.split('\n')[0].length <= c.linhas && v.trim().length > 0 : c.rx.every(r => new RegExp(tx(r), c.caixa ? 'm' : 'im').test(c.linha1 ? v.trimStart().split('\n')[0] : v)) !== !!c.nao;
    let area, visor = null, corpo;
    const mudou = () => {
      crit.forEach(c => { const k = area.value.trim() !== '' && vale(c, area.value); c.li.className = k ? 'feito' : ''; c.li.children[1].textContent = k ? L('Feito: ', 'Done: ') : L('Falta: ', 'To do: '); });
      if (visor) visor.replaceChildren(markdown(area.value));
    };
    if (conf) { const e = editorConflito(tx(ex.inicio), id, () => mudou()); area = e.area; corpo = e.el; }
    else {
      area = h('textarea', { id, class: 'editor', rows: String(ex.linhas || 8), spellcheck: 'false', autocapitalize: 'off', placeholder: ex.exemplo ? tx(ex.exemplo) : null, oninput: mudou });
      area.value = tx(ex.inicio) || '';
      if (ex.modo === 'md') visor = h('div', { class: 'previa', tabindex: '0', role: 'region', 'aria-label': L('Prévia', 'Preview') });
      corpo = visor ? h('div', { class: 'dupla' }, area, h('div', { class: 'previa-cx' }, h('p', { class: 'nota-tit' }, L('Prévia', 'Preview')), visor)) : area;
    }
    mudou();
    return {
      el: h('div', { class: 'escrever' }, h('label', { for: id, class: 'instrucao' }, tx(ex.rotulo) || L('Escreva aqui', 'Write here')), corpo, h('ul', { class: 'criterios', 'aria-label': L('O que o texto precisa ter', 'What the text needs') }, crit.map(c => c.li))),
      focar: () => area,
      conferir() {
        const v = area.value;
        if (!v.trim()) return { vazio: t('escrevaAlgo') };
        const fal = crit.filter(c => !vale(c, v));
        if (!fal.length) return { ok: true };
        return { ok: false, quase: fal.length === 1, porque: fal[0].porque, msg: L(`Falta: ${tx(fal[0].rot)}`, `Still to do: ${tx(fal[0].rot)}`), detalhe: `criterios ${fal.length}` };
      },
      // para o projeto final: quanto já está pronto, mesmo incompleto
      parcial: () => ({ f: crit.filter(c => area.value.trim() && vale(c, area.value)).length / crit.length, itens: crit.map(c => ({ ok: !!area.value.trim() && vale(c, area.value), rot: c.rot, dica: c.porque })), critico: crit.some(c => c.critico && !!area.value.trim() && !vale(c, area.value)), texto: area.value }),
      travar() { area.disabled = true; corpo.querySelectorAll('button').forEach(b => { b.disabled = true; }); },
    };
  },
  // ler um diff e marcar as linhas que não podem passar
  revisar(ex) {
    const marc = [];
    const arqs = ex.arquivos.map(a => {
      const ls = diff(tx(a.antes), tx(a.depois)).map((l, i) => {
        const li = h('li', { class: `dl ${l.s === '+' ? 'mais' : l.s === '-' ? 'menos' : 'igual'}` });
        const num = h('span', { class: 'dl-n', 'aria-hidden': 'true' }, String(l.b ?? l.a)), sin = h('span', { class: 'dl-s', 'aria-hidden': 'true' }, l.s === '-' ? '−' : l.s);
        if (l.s === '+') {
          const id = novoId('rv'), c = h('input', { type: 'checkbox', id, class: 'dl-ck', onchange: () => li.classList.toggle('marcada', c.checked) });
          const p = ex.problemas.find(q => q.arq === a.nome && l.t.includes(tx(q.trecho)));
          marc.push({ c, p, li });
          li.append(num, sin, c, h('label', { for: id }, h('span', { class: 'visualmente-oculto' }, L('Marcar a linha adicionada: ', 'Mark the added line: ')), h('code', {}, l.t || ' ')));
        } else li.append(num, sin, h('code', {}, l.s === '-' ? h('span', { class: 'visualmente-oculto' }, L('Removida: ', 'Removed: ')) : null, l.t || ' '));
        return li;
      });
      return h('div', { class: 'diff' }, h('div', { class: 'diff-cab' }, h('p', { class: 'diff-arq' }, a.nome)), h('ol', { class: 'diff-linhas', tabindex: '0', 'aria-label': L(`Mudanças em ${a.nome}`, `Changes in ${a.nome}`) }, ls));
    });
    return {
      el: h('div', { class: 'revisar' }, h('p', { class: 'instrucao' }, L('Marque as linhas adicionadas que precisam de comentário antes de entrar.', 'Mark the added lines that need a comment before going in.')), arqs),
      focar: () => marc[0].c,
      conferir() {
        if (!marc.some(m => m.c.checked)) return { vazio: t('marqueLinha') };
        const f = marc.filter(m => m.p && !m.c.checked), s = marc.filter(m => !m.p && m.c.checked);
        if (!f.length && !s.length) return { ok: true };
        const msg = [f.length ? L(`${f.length} problema${f.length > 1 ? 's passaram' : ' passou'} sem comentário.`, `${f.length} problem${f.length > 1 ? 's' : ''} went by without a comment.`) : '', s.length ? L(`${s.length} linha${s.length > 1 ? 's marcadas estão certas' : ' marcada está certa'}.`, `${s.length} marked line${s.length > 1 ? 's are' : ' is'} fine.`) : ''].join(' ').trim();
        return { ok: false, quase: f.length + s.length === 1, msg, porque: f[0]?.p.pista, detalhe: `faltam ${f.length} sobram ${s.length}` };
      },
      travar() { marc.forEach(m => { m.c.disabled = true; if (m.p) m.li.append(h('p', { class: 'coment' }, tx(m.p.porque))); }); },
    };
  },
  // quadro de tarefas: mover cartões entre colunas, com limite e dependências à vista
  quadro(ex) {
    const onde = Object.fromEntries(ex.cartoes.map(c => [c.id, c.col]));
    const nomeC = id => tx(ex.colunas.find(c => c.id === id).nome);
    const raiz = h('div', { class: 'quadro' });
    const avisos = h('ul', { class: 'quadro-avisos', 'aria-live': 'polite' });
    let travado = false;
    const pintar = foco => {
      raiz.replaceChildren(...ex.colunas.map(col => {
        const cs = ex.cartoes.filter(c => onde[c.id] === col.id), cheio = col.limite && cs.length > col.limite;
        return h('section', { class: `coluna${cheio ? ' cheia' : ''}`, 'aria-label': tx(col.nome) }, h('p', { class: 'col-nome' }, tx(col.nome), ' ', h('span', {}, col.limite ? L(`${cs.length} de até ${col.limite}`, `${cs.length} of up to ${col.limite}`) : String(cs.length))),
          cs.length ? null : h('p', { class: 'col-vazia' }, L('Nenhum cartão', 'No cards')), h('ul', {}, cs.map(c => { const id = novoId('mv');
            const s = h('select', { id, 'data-c': c.id, disabled: travado, onchange: e => { onde[c.id] = e.target.value; pintar(c.id); } }, ex.colunas.map(k => h('option', { value: k.id, selected: k.id === col.id }, tx(k.nome))));
            return h('li', { class: 'cartao-q' }, h('p', {}, h('b', {}, `#${c.id} `), tx(c.texto)), c.nota ? h('p', { class: 'small' }, tx(c.nota)) : null, c.dep?.length ? h('p', { class: 'small dep' }, L('Depende de ', 'Blocked by '), c.dep.map(d => `#${d}`).join(', ')) : null,
              h('div', { class: 'campo linha' }, h('label', { for: id }, L('Coluna', 'Column'), h('span', { class: 'visualmente-oculto' }, ` #${c.id}`)), s)); })));
      }));
      const av = ex.colunas.filter(c => c.limite && ex.cartoes.filter(k => onde[k.id] === c.id).length > c.limite).map(c => L(`“${tx(c.nome)}” passou do limite de ${c.limite}.`, `“${tx(c.nome)}” is over its limit of ${c.limite}.`));
      avisos.replaceChildren(...av.map(a => h('li', {}, a)));
      if (foco) raiz.querySelector(`[data-c="${foco}"]`)?.focus();
    };
    pintar();
    return {
      el: h('div', {}, h('p', { class: 'instrucao' }, L('Troque a coluna de cada cartão pela lista dele.', 'Change each card\'s column with its list.')), raiz, avisos),
      focar: () => raiz.querySelector('select'),
      conferir() {
        const er = ex.cartoes.filter(c => !c.certo.includes(onde[c.id]));
        if (!er.length) return { ok: true };
        return { ok: false, quase: er.length === 1, porque: er[0].porque, msg: L(`${er.length} cartão${er.length > 1 ? 's' : ''} fora do lugar. Comece pelo #${er[0].id}, que está em “${nomeC(onde[er[0].id])}”.`, `${er.length} card${er.length > 1 ? 's' : ''} out of place. Start with #${er[0].id}, which is in “${nomeC(onde[er[0].id])}”.`).replace('cartãos', 'cartões'), detalhe: `fora ${er.length}` };
      },
      parcial() { const its = ex.cartoes.map(c => ({ ok: c.certo.includes(onde[c.id]), rot: c.texto, dica: c.porque })); return { f: its.filter(i => i.ok).length / its.length, itens: its, quadro: ex.colunas.map(k => ({ nome: k.nome, cartoes: ex.cartoes.filter(c => onde[c.id] === k.id).map(c => c.texto) })) }; },
      travar() { travado = true; pintar(); },
    };
  },
  mesa(ex) { return montarMesa(ex); },
  numero(ex) {
    const id = novoId('num');
    const inp = h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'num-campo' });
    return {
      el: h('p', { class: 'num-linha' }, h('label', { for: id }, tx(ex.rotulo) || L('Sua resposta', 'Your answer')), h('span', { class: 'num-caixa' }, inp, ex.unidade ? h('span', { class: 'num-un' }, tx(ex.unidade)) : null)),
      focar: () => inp,
      conferir() {
        const v = parseFloat(inp.value.replace(/\s/g, '').replace('%', '').replace(',', '.'));
        if (!isFinite(v)) return { vazio: t('digiteNumero') };
        const ok = Math.abs(v - ex.resposta) <= (ex.tolerancia ?? 0.05);
        if (ok) return { ok: true };
        return { ok: false, porque: ex.dicaErro, detalhe: 'numero' };
      },
      travar() { inp.disabled = true; },
    };
  },
};

export function montarExercicio(ex) {
  const tipo = TIPOS[ex.tipo];
  if (!tipo) throw new Error(`tipo de exercício desconhecido: ${ex.tipo}`);
  return tipo(ex);
}
