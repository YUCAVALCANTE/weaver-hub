// Weaver.hub: a mesa de trabalho. É a tela do repositório simulado (js/jogo/repo.js): arquivos, histórico, issues,
// pull requests e ajustes, com os objetivos da missão conferidos ao vivo. Interface própria, com os mesmos conceitos
// que a pessoa vai encontrar no GitHub, e nada sai do navegador.
import { tx, L } from './i18n.js';
import { h, s, rico, anunciar, NOMES } from './ui.js';
import * as R_ from './repo.js';
import { markdown, pagina } from './markdown.js';
import { som } from './sons.js';

let serie = 0;
const novoId = p => `${p}-m${++serie}`;

// Resolve { pt, en } em qualquer profundidade: os arquivos da missão ficam no idioma de quem joga
// exemplo curto e de outro assunto, apagado no campo grande vazio
const EXEMPLO = {
  ci: () => L('Exemplo: Posso cuidar disto até sexta.', 'Example: I can take care of this by Friday.'),
  issC: () => L('Exemplo: A letra do cartaz some à noite…', 'Example: The poster text disappears at night…'),
  prC: () => L('Exemplo: Aumenta a letra do cartaz, porque…', 'Example: Makes the poster text bigger, because…'),
  coment: () => L('Exemplo: Essa cor some no sol, porque…', 'Example: This colour fades in the sun, because…'),
  conv: () => L('Exemplo: Boa ideia, mudei a cor.', 'Example: Good idea, I changed the colour.'),
  rev: () => L('Exemplo: Li tudo e testei no celular.', 'Example: I read it all and tested it on my phone.'),
};
const exemplo = chave => (EXEMPLO[chave.split('-')[0]] || (() => L('Escreva aqui…', 'Write here…')))();

export function noIdioma(o) {
  if (Array.isArray(o)) return o.map(noIdioma);
  if (o && typeof o === 'object') { if ('pt' in o && 'en' in o) return tx(o); return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, noIdioma(v)])); }
  return o;
}

const MOTIVOS = {
  nomeArquivo: () => L('Dê um nome ao arquivo, sem espaço nem acento, como docs/mapa.md.', 'Give the file a name without spaces or accents, like docs/map.md.'),
  nadaNaMesa: () => L('Não há mudança escolhida. Edite um arquivo e deixe marcado o que entra no commit.', 'No change selected. Edit a file and tick what goes into the commit.'),
  msg_vazia: () => L('Falta o texto: em uma linha, diga o que muda.', 'Text is missing: in one line, say what changes.'),
  msg_vaga: () => L('Isso não diz o que mudou. Imagine alguém lendo só essa linha daqui a seis meses.', 'That doesn\'t say what changed. Picture someone reading only this line six months from now.'),
  msg_curta: () => L('Curto demais. Diga a ação e o alvo, como “Corrige o horário da feira”.', 'Too short. Say the action and the target, like “Fix the market opening hours”.'),
  msg_longa: () => L('A primeira linha passou de 72 letras e seria cortada nas listas. Resuma, e use o corpo para o resto.', 'The first line is over 72 characters and would be cut off in lists. Shorten it and use the body for the rest.'),
  mainProtegida: () => L('A main está protegida: a mudança precisa vir de outra branch, por pull request.', 'main is protected: the change has to come from another branch, through a pull request.'),
  semPai: () => L('Este é o primeiro commit: não há versão anterior para voltar.', 'This is the first commit: there is no earlier version to go back to.'),
  mesaSuja: () => L('Há edições sem commit que seriam perdidas. Faça o commit ou descarte antes de seguir.', 'There are uncommitted edits that would be lost. Commit or discard them first.'),
  reverterConflito: () => L('Commits mais novos mexeram nas mesmas linhas. Reverta primeiro o mais recente.', 'Newer commits touched the same lines. Revert the most recent one first.'),
  ramoVazio: () => L('Dê um nome para a branch.', 'Name the branch.'),
  ramoNome: () => L('Use letras sem acento, números, hífen ou barra, como corrige-horario.', 'Use plain letters, numbers, hyphens or slashes, like fix-hours.'),
  ramoExiste: () => L('Já existe uma branch com esse nome.', 'A branch with that name already exists.'),
  semCommit: () => L('Faça o primeiro commit antes de criar uma branch.', 'Make the first commit before creating a branch.'),
  mesmoRamo: () => L('Você está na main. Um pull request leva mudanças de outra branch para ela.', 'You are on main. A pull request brings changes from another branch into it.'),
  prExiste: () => L('Esta branch já tem um pull request aberto. Commits novos entram nele sozinhos.', 'This branch already has an open pull request. New commits join it automatically.'),
  semDiferenca: () => L('Esta branch ainda não tem commit próprio: não há nada para propor.', 'This branch has no commit of its own yet: there is nothing to propose.'),
  comentarioCurto: () => L('Escreva um pouco mais: o que você viu, por que importa e o que sugere.', 'Write a bit more: what you saw, why it matters and what you suggest.'),
  faltaOriginal: () => L('Escolha qual é a issue original. Sem o link, a pessoa não sabe onde acompanhar.', 'Choose which issue is the original. Without the link, people don\'t know where to follow along.'),
  semRevisao: () => L('Ninguém pediu mudanças neste pull request ainda.', 'Nobody has requested changes on this pull request yet.'),
  revisaoCurta: () => L('Explique a sua decisão em uma frase, para quem ler depois.', 'Explain your decision in a sentence, for whoever reads it later.'),
  propriaProposta: () => L('Ninguém aprova a própria proposta: a revisão precisa de outros olhos.', 'Nobody approves their own proposal: review needs another pair of eyes.'),
  prFechada: () => L('Este pull request não está aberto.', 'This pull request isn\'t open.'),
  rascunho: () => L('Este pull request ainda é rascunho.', 'This pull request is still a draft.'),
  emDia: () => L('Já está em dia.', 'Already up to date.'),
  sobrouMarca: () => L('Ainda há marcas de conflito (<<<<<<<, =======, >>>>>>>) no texto. Elas não fazem parte do arquivo.', 'There are still conflict markers (<<<<<<<, =======, >>>>>>>) in the text. They are not part of the file.'),
  imp_rascunho: () => L('É um rascunho. Marque como pronto para revisão antes.', 'It\'s a draft. Mark it ready for review first.'),
  imp_conflito: () => L('Há conflito com a main. Atualize a branch e resolva antes.', 'There is a conflict with main. Update the branch and resolve it first.'),
  imp_checks: () => L('Um check obrigatório está vermelho. Abra o check e leia o motivo.', 'A required check is red. Open the check and read why.'),
  imp_mudancas: () => L('Uma revisão pediu mudanças e ainda não foi respondida com uma aprovação.', 'A review requested changes and hasn\'t been followed by an approval yet.'),
  imp_aprovacao: () => L('Falta a aprovação de outra pessoa.', 'Someone else\'s approval is missing.'),
  repoNome: () => L('Dê um nome ao repositório: letras sem acento, números, hífen, ponto ou sublinhado.', 'Name the repository: plain letters, numbers, hyphens, dots or underscores.'),
  repoVisivel: () => L('Escolha quem pode ver: público ou privado.', 'Choose who can see it: public or private.'),
  repoExiste: () => L('O repositório já foi criado.', 'The repository already exists.'),
  chaveAindaVale: () => L('Esta chave vazou e ainda funciona. Revogue primeiro; no cofre entra a nova.', 'This key leaked and still works. Revoke it first; the new one goes into the vault.'),
  semIndex: () => L('Não há index.html na raiz desta branch: o endereço do site mostraria um erro 404.', 'There is no index.html at the root of this branch: the site address would show a 404 error.'),
  versao: () => L('Use três números, como v1.2.0.', 'Use three numbers, like v1.2.0.'),
  versaoExiste: () => L('Essa versão já saiu. Uma versão publicada não muda: use o próximo número.', 'That version is already out. A published version doesn\'t change: use the next number.'),
  notasCurtas: () => L('Conte o que mudou para quem usa, em pelo menos uma frase.', 'Tell users what changed, in at least a sentence.'),
};
const CHECKS = {
  links: () => L('Links do guia', 'Guide links'), segredos: () => L('Procura de segredos', 'Secret scan'), marcas: () => L('Sobras de conflito', 'Conflict leftovers'),
};
const ABAS = {
  arquivos: () => L('Arquivos', 'Files'), historico: () => L('Histórico', 'History'), issues: () => 'Issues', prs: () => 'Pull requests', ajustes: () => L('Ajustes do projeto', 'Project settings'),
};
const VER = { aprovar: () => L('aprovou', 'approved'), pedir: () => L('pediu mudanças', 'requested changes'), comentar: () => L('comentou', 'commented') };

// ---------- diff legível sem cor: sinal, palavra escondida e número da linha ----------
export function blocoDiff(m, { aoComentar, comentarios = [] } = {}) {
  const nome = h('p', { class: 'diff-arq' }, m.arq, m.novo ? L(' · arquivo novo', ' · new file') : m.saiu ? L(' · arquivo removido', ' · file removed') : '');
  const mais = m.linhas.filter(l => l.s === '+').length, menos = m.linhas.filter(l => l.s === '-').length;
  return h('div', { class: 'diff' }, h('div', { class: 'diff-cab' }, nome, h('p', { class: 'diff-conta' }, h('span', { 'aria-hidden': 'true' }, `+${mais} −${menos}`), h('span', { class: 'visualmente-oculto' }, L(`${mais} linhas a mais e ${menos} a menos`, `${mais} lines added and ${menos} removed`)))),
    h('ol', { class: 'diff-linhas', tabindex: '0', 'aria-label': L(`Mudanças em ${m.arq}`, `Changes in ${m.arq}`) }, m.linhas.map((l, i) => {
      const cls = l.s === '+' ? 'mais' : l.s === '-' ? 'menos' : 'igual';
      const diz = l.s === '+' ? L('Adicionada: ', 'Added: ') : l.s === '-' ? L('Removida: ', 'Removed: ') : '';
      const meus = comentarios.filter(c => c.arq === m.arq && c.linha === i);
      return h('li', { class: `dl ${cls}` },
        h('span', { class: 'dl-n', 'aria-hidden': 'true' }, String(l.b ?? l.a)), h('span', { class: 'dl-s', 'aria-hidden': 'true' }, l.s === '-' ? '−' : l.s),
        h('code', {}, diz ? h('span', { class: 'visualmente-oculto' }, diz) : null, l.t || ' '),
        aoComentar && l.s !== ' ' ? h('button', { type: 'button', class: 'dl-com', 'data-f': `com-${m.arq}-${i}`, 'aria-label': L(`Comentar a linha: ${l.t}`, `Comment on line: ${l.t}`), onclick: () => aoComentar(m.arq, i, l.t) }, L('Comentar', 'Comment')) : null,
        meus.map(c => h('div', { class: `coment${c.resolvido ? ' resolvido' : ''}` }, h('b', {}, NOMES(c.quem)), ' ', c.texto, c.resolvido ? h('em', {}, L(' · resolvido', ' · resolved')) : null)));
    })));
}

// ---------- os galhos: cada branch é um galho, cada commit é uma conta de barro ----------
function galhos(R) {
  const main = R_.historico(R, 'main').slice().reverse();
  const nomes = Object.keys(R.ramos).filter(n => R.ramos[n]);
  const ids = new Map(); let k = 0;
  const outros = nomes.filter(n => n !== 'main').map(n => ({ n, cs: R_.historico(R, n).filter(c => !main.includes(c)).reverse() }));
  const todos = [...new Set([...main, ...outros.flatMap(o => o.cs)])].sort((a, b) => a.n - b.n);
  const alt = 40, PX = Math.min(84, Math.max(46, Math.floor(560 / todos.length)));
  todos.forEach(c => ids.set(c.id, { x: 26 + PX * k++, y: 22 }));
  outros.forEach((o, i) => o.cs.forEach(c => { ids.get(c.id).y = 22 + alt * (i + 1); }));
  const W = 26 + PX * Math.max(1, k) + 150, H = 44 + alt * outros.length;
  const arestas = [], contas = [], rotulos = [];
  for (const c of todos) for (const p of c.pais) {
    const a = ids.get(p), b = ids.get(c.id); if (!a) continue;
    const meio = (a.x + b.x) / 2;
    const d = a.y === b.y ? `M${a.x} ${a.y} C${meio} ${a.y + 3} ${meio} ${a.y - 2} ${b.x} ${b.y}` : b.y > a.y ? `M${a.x} ${a.y} C${a.x + 24} ${a.y} ${a.x + 8} ${b.y} ${a.x + 40} ${b.y} L${Math.max(b.x, a.x + 40)} ${b.y}` : `M${a.x} ${a.y} L${Math.max(a.x, b.x - 40)} ${a.y} C${b.x - 8} ${a.y} ${b.x - 24} ${b.y} ${b.x} ${b.y}`;
    arestas.push(s('path', { d, class: 'gl-ramo' }), s('path', { d, class: 'gl-fibra' }));
  }
  for (const c of todos) { const q = ids.get(c.id); contas.push(s('circle', { cx: q.x, cy: q.y, r: 9, class: `gl-conta${c.pais.length > 1 ? ' uniao' : ''}${c.autor === 'voce' ? ' minha' : ''}` }), s('circle', { cx: q.x - 3, cy: q.y - 3, r: 2.4, class: 'gl-brilho' })); }
  const vistos = {};
  for (const n of nomes) {
    const q = ids.get(R.ramos[n]); if (!q) continue;
    const i = n === 'main' ? 0 : outros.findIndex(o => o.n === n) + 1, y = Math.max(q.y, 22 + alt * i) + 5;
    vistos[n] = 1;
    rotulos.push(s('text', { x: 26 + PX * k - 8, y, class: `gl-nome${n === R.ramo ? ' aqui' : ''}` }, n));
    if (y - 5 !== q.y) arestas.push(s('path', { d: `M${q.x} ${q.y} C${q.x + 20} ${q.y} ${q.x + 10} ${y - 5} ${q.x + 34} ${y - 5} L${26 + PX * k - 14} ${y - 5}`, class: 'gl-ponta' }));
    else if (q.x < 26 + PX * (k - 1)) arestas.push(s('path', { d: `M${q.x} ${q.y} L${26 + PX * k - 18} ${q.y}`, class: 'gl-ponta' }));
    else { const d = `M${q.x} ${q.y} C${q.x + 14} ${q.y + 2} ${q.x + 26} ${q.y - 2} ${26 + PX * k - 22} ${q.y}`; arestas.push(s('path', { d, class: 'gl-ramo' }), s('path', { d, class: 'gl-fibra' })); }
  }
  const desc = L(`Branches: ${nomes.map(n => `${n} com ${R_.historico(R, n).length} commits`).join('; ')}. Você está em ${R.ramo}.`, `Branches: ${nomes.map(n => `${n} with ${R_.historico(R, n).length} commits`).join('; ')}. You are on ${R.ramo}.`);
  return h('div', { class: 'galhos', role: 'region', tabindex: '0', 'aria-label': L('Desenho das branches', 'Branch drawing') }, h('p', { class: 'gl-tit' }, L('Mapa das branches', 'Branch map'), h('span', { class: 'gl-aqui' }, L('você está em ', 'you are on '), h('code', {}, R.ramo))), h('div', { class: 'galhos-in', role: 'img', 'aria-label': desc }, s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true', focusable: 'false' }, arestas, contas, rotulos)));
}

// ---------- editor de conflito (também usado fora da mesa) ----------
export function editorConflito(texto, id, aoMudar) {
  const area = h('textarea', { id, class: 'editor', rows: String(Math.min(18, texto.split('\n').length + 2)), spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off' });
  area.value = texto;
  const trocar = f => { area.value = area.value.replace(/^<{7}[^\n]*\n([\s\S]*?)^={7}[^\n]*\n([\s\S]*?)^>{7}[^\n]*\n?/m, (_, a, b) => f(a, b)); aoMudar?.(area.value); som.palha(); area.focus(); pintar(); };
  const nomes = () => { const m = area.value.match(/^<{7} ?([^\n]*)\n[\s\S]*?^>{7} ?([^\n]*)/m); return m ? [m[1], m[2]] : null; };
  const barra = h('div', { class: 'conf-barra' });
  const resto = h('p', { class: 'small conf-resto', role: 'status' });
  function pintar() {
    const n = nomes(), q = (area.value.match(/^<{7}/gm) || []).length;
    resto.textContent = q ? L(`${q} trecho${q > 1 ? 's' : ''} em conflito. Escolha um atalho ou edite o texto à mão.`, `${q} conflicting hunk${q > 1 ? 's' : ''}. Pick a shortcut or edit the text by hand.`) : L('Nenhuma marca sobrando. Releia o resultado inteiro antes de guardar.', 'No markers left. Reread the whole result before saving.');
    barra.replaceChildren(...(n ? [
      h('button', { type: 'button', class: 'btn mini palha', onclick: () => trocar(a => a) }, L(`Ficar com ${n[0]}`, `Keep ${n[0]}`)),
      h('button', { type: 'button', class: 'btn mini palha', onclick: () => trocar((a, b) => b) }, L(`Ficar com ${n[1]}`, `Keep ${n[1]}`)),
      h('button', { type: 'button', class: 'btn mini palha', onclick: () => trocar((a, b) => a + b) }, L('Ficar com os dois', 'Keep both'))] : []));
  }
  area.addEventListener('input', () => { aoMudar?.(area.value); pintar(); });
  pintar();
  return { el: h('div', { class: 'conf' }, barra, area, resto), area };
}

// ---------- a mesa ----------
export function montarMesa(ex) {
  const inicio = noIdioma(ex.inicio);
  const eventos = noIdioma(ex.eventos || []);
  const objetivos = ex.objetivos.map(o => ({ texto: o.texto, dica: o.dica, teste: noIdioma(o.teste), critico: !!o.critico }));
  const pode = new Set(ex.pode || []);
  const abas = ex.abas || ['arquivos', 'historico'];
  let R = R_.criar(inicio);
  let aba = ex.aba || abas[0], arq = ex.arquivo ? tx(ex.arquivo) : null, prAberto = null, editando = null, verMd = true, travado = false;
  let aviso = null, comentando = null, commitAberto = null, mexeu = false, certeza = false;
  const fala = [];              // o que os colegas disseram
  const guardado = {};          // campos em digitação, para não se perderem quando a tela é refeita
  const raiz = h('div', { class: 'mesa' });

  const feito = o => R_.testar(R, o.teste);
  function fazer(acao, { depois } = {}) {
    const antes = objetivos.filter(feito).length;
    const r = R_.agir(R, acao);
    aviso = r.ok ? null : { texto: (MOTIVOS[r.motivo] || (() => L('Não deu para fazer isso agora.', 'That can\'t be done right now.')))() };
    if (r.ok) {
      mexeu = true;
      som.palha();
      const d = R_.reagir(R, eventos);
      d.forEach(x => fala.push(x));
      depois?.(r);
      const agora = objetivos.filter(feito).length;
      if (agora > antes) { som.conta(); anunciar(L(`Objetivo cumprido: ${agora} de ${objetivos.length}.`, `Goal met: ${agora} of ${objetivos.length}.`)); }
      if (d.length) anunciar(d.map(x => `${NOMES(x.quem)}: ${x.texto}`).join(' '));
    } else { som.erro(); anunciar(aviso.texto); }
    pintar();
    return r;
  }
  const campo = (chave, attrs, area = false) => {
    if (area && !attrs?.placeholder) attrs = { ...attrs, placeholder: exemplo(chave) };
    const el = h(area ? 'textarea' : 'input', { type: area ? null : 'text', autocomplete: 'off', 'data-f': chave, ...attrs, oninput: e => { guardado[chave] = e.target.value; attrs?.aoDigitar?.(e.target.value); } });
    el.removeAttribute('aodigitar'); el.value = guardado[chave] ?? attrs?.valor ?? ''; el.removeAttribute('valor');
    return el;
  };
  const botao = (rot, fn, cls = '', f) => h('button', { type: 'button', class: `btn mini ${cls}`, 'data-f': f || rot, onclick: fn, disabled: travado }, rot);
  const caixa = (rot, el, id) => { el.id = id; return h('div', { class: 'campo' }, h('label', { for: id }, rot), el); };

  // --- voltar ao começo: só aparece depois da primeira mudança, e pergunta antes de apagar ---
  function recomecar() {
    R = R_.criar(inicio);
    aba = ex.aba || abas[0]; arq = ex.arquivo ? tx(ex.arquivo) : null;
    prAberto = editando = aviso = comentando = commitAberto = null; mexeu = certeza = false;
    fala.length = 0; fora.clear(); Object.keys(guardado).forEach(k => delete guardado[k]);
    R_.reagir(R, eventos).forEach(x => fala.push(x));
    som.palha(); anunciar(L('A mesa voltou ao começo.', 'The bench is back to the start.'));
    pintar(); foco(`aba-${aba}`);
  }
  function rodapeMesa() {
    if (!mexeu || travado) return null;
    if (!certeza) return h('div', { class: 'mesa-volta' }, botao(L('Recomeçar a mesa', 'Start this bench over'), () => { certeza = true; pintar(); foco('volta-nao'); }, 'palha', 'volta'));
    return h('div', { class: 'mesa-volta', role: 'group', 'aria-label': L('Recomeçar a mesa', 'Start this bench over') }, h('p', {}, L('Tudo o que você fez nesta mesa some. Recomeçar?', 'Everything you did on this bench will be gone. Start over?')),
      botao(L('Sim, recomeçar', 'Yes, start over'), recomecar, 'barro', 'volta-sim'), botao(L('Não, continuar', 'No, keep going'), () => { certeza = false; pintar(); foco('volta'); }, 'palha', 'volta-nao'));
  }

  // --- objetivos ---
  function painelObjetivos() {
    return h('section', { class: 'objetivos', 'aria-label': L('Objetivos da mesa', 'Bench goals') }, h('p', { class: 'nota-tit' }, L('Para fechar esta mesa', 'To finish this bench')),
      h('ul', {}, objetivos.map(o => { const k = feito(o); return h('li', { class: k ? 'feito' : '' }, h('span', { class: 'obj-m', 'aria-hidden': 'true' }), h('span', { class: 'visualmente-oculto' }, k ? L('Feito: ', 'Done: ') : L('Falta: ', 'To do: ')), rico(o.texto, 'span')); })));
  }

  // --- arquivos ---
  function painelArquivos() {
    const ar = R_.naMesa(R), nomes = Object.keys(ar).sort();
    if (arq && !(arq in ar) && editando !== arq) arq = null;
    if (!arq && nomes.length) arq = nomes.includes('README.md') ? 'README.md' : nomes[0];
    const suj = Object.keys(R.mesa);
    const lista = h('ul', { class: 'arvore' }, nomes.map(n => h('li', {}, h('button', { type: 'button', class: `folha${n === arq ? ' aberta' : ''}`, 'aria-current': n === arq ? 'true' : null, 'data-f': `arq-${n}`, onclick: () => { arq = n; editando = null; pintar(); } }, n, suj.includes(n) ? h('span', { class: 'etq-mudou' }, L('editado', 'edited')) : null))));
    const novo = pode.has('novoArquivo') ? h('div', { class: 'novo-arq' }, caixa(L('Novo arquivo', 'New file'), campo('novoArq', { placeholder: 'guia.md' }), novoId('na')),
      botao(L('Criar', 'Create'), () => { const n = (guardado.novoArq || '').trim(); if (n in ar) { arq = n; editando = null; pintar(); return; } const r = fazer({ tipo: 'editar', arq: n, texto: '' }); if (r.ok) { arq = n; editando = n; guardado.novoArq = ''; guardado[`ed-${n}`] = ''; pintar(); foco(`ed-${n}`); } }, 'palha')) : null;
    const texto = arq ? ar[arq] ?? '' : '';
    let visor;
    if (!arq) visor = h('p', { class: 'vazio-mesa' }, L('O repositório ainda está vazio.', 'The repository is still empty.'));
    else if (editando === arq) {
      const chave = `ed-${arq}`; if (guardado[chave] == null) guardado[chave] = texto;
      const area = campo(chave, { class: 'editor', rows: String(Math.max(8, Math.min(20, texto.split('\n').length + 2))), spellcheck: 'false', autocapitalize: 'off' }, true);
      visor = h('div', {}, caixa(L(`Editando ${arq}`, `Editing ${arq}`), area, novoId('ed')), h('div', { class: 'acoes' },
        botao(L('Pôr na mesa', 'Put on the bench'), () => { const v = guardado[chave].replace(/\n*$/, '\n'); fazer({ tipo: 'editar', arq, texto: v }, { depois: () => { editando = null; delete guardado[chave]; } }); }, 'barro'),
        botao(L('Cancelar', 'Cancel'), () => { delete guardado[chave]; editando = null; pintar(); }, 'palha')));
    } else {
      const ehMd = /\.md$/.test(arq), ehHtml = /\.html$/.test(arq);
      visor = h('div', {}, h('div', { class: 'visor-cab' }, h('p', { class: 'visor-nome' }, arq),
        ehMd || ehHtml ? h('div', { class: 'seg', role: 'group', 'aria-label': L('Modo de leitura', 'Reading mode') }, [[true, L('Página', 'Page')], [false, L('Texto', 'Source')]].map(([v, r]) => h('button', { type: 'button', 'aria-pressed': String(verMd === v), 'data-f': `modo-${v}`, onclick: () => { verMd = v; pintar(); } }, r))) : null,
        pode.has('editar') && !(ex.fixos || []).includes(arq) ? botao(L('Editar', 'Edit'), () => { editando = arq; pintar(); foco(`ed-${arq}`); }, 'barro', 'editar') : null,
        pode.has('apagar') && !(ex.fixos || []).includes(arq) ? botao(L('Apagar arquivo', 'Delete file'), () => fazer({ tipo: 'editar', arq, texto: null }, { depois: () => { arq = null; } }), 'palha', 'apagar') : null),
        texto === '' ? h('p', { class: 'small' }, L('(arquivo vazio)', '(empty file)')) : ehMd && verMd ? markdown(texto) : ehHtml && verMd ? pagina(texto) : h('pre', { class: 'fonte', tabindex: '0', 'aria-label': arq }, h('code', {}, texto)));
    }
    return h('div', { class: 'p-arq' }, h('div', { class: 'p-lado' }, h('p', { class: 'nota-tit' }, L(`Arquivos em ${R.ramo}`, `Files on ${R.ramo}`)), lista, novo), h('div', { class: 'visor' }, visor), suj.length || pode.has('commit') ? painelCommit(suj) : null);
  }

  // --- o que entra no commit ---
  const fora = new Set();
  function painelCommit(suj) {
    if (!pode.has('commit')) return null;
    const ar = R_.arquivosDe(R, R.ramo);
    return h('section', { class: 'commit', 'aria-label': L('Próximo commit', 'Next commit') }, h('p', { class: 'nota-tit' }, L('Próximo commit', 'Next commit'), h('span', { class: 'onde' }, L(`na branch ${R.ramo}`, `on branch ${R.ramo}`))),
      suj.length ? [h('ul', { class: 'entra' }, suj.map(k => { const id = novoId('ent'), c = h('input', { type: 'checkbox', id, 'data-f': `ent-${k}`, onchange: () => { c.checked ? fora.delete(k) : fora.add(k); } }); c.checked = !fora.has(k);
        return h('li', {}, c, h('label', { for: id }, k), h('details', {}, h('summary', {}, L('ver mudança', 'see change')), R_.comparar({ [k]: ar[k] ?? '' }, { [k]: R.mesa[k] ?? '' }).map(m => blocoDiff({ ...m, novo: !(k in ar) }))),
          botao(L('Descartar', 'Discard'), () => fazer({ tipo: 'descartar', arq: k }), 'palha', `desc-${k}`)); })),
      caixa(L('Mensagem do commit', 'Commit message'), campo('msg', { maxlength: '200', placeholder: L('O que esta mudança faz', 'What this change does') }), novoId('msg')),
      botao(L('Fazer commit', 'Commit'), () => fazer({ tipo: 'commit', msg: guardado.msg || '', arquivos: suj.filter(k => !fora.has(k)) }, { depois: () => { guardado.msg = ''; fora.clear(); } }), 'barro')]
        : h('p', { class: 'small' }, L('A mesa está limpa: tudo o que você editou já está no histórico.', 'The bench is clean: everything you edited is already in the history.')));
  }

  // --- branches ---
  function barraRamos() {
    if (!pode.has('ramo') && Object.keys(R.ramos).filter(n => !n.includes(':')).length < 2) return null;
    const id = novoId('rm'), sel = h('select', { id, 'data-f': 'ramo', disabled: travado, onchange: e => { const v = e.target.value; fazer({ tipo: 'trocar', ramo: v }); } }, Object.keys(R.ramos).filter(n => !n.includes(':')).map(n => h('option', { value: n, selected: n === R.ramo }, n)));
    return h('div', { class: 'ramos' }, h('div', { class: 'campo' }, h('label', { for: id }, L('Você está na branch', 'You are on branch')), sel),
      pode.has('ramo') ? h('div', { class: 'novo-ramo' }, caixa(L('Nova branch a partir daqui', 'New branch from here'), campo('ramoNovo', { placeholder: L('corrige-horario', 'fix-hours'), autocapitalize: 'off' }), novoId('rn')), botao(L('Criar branch', 'Create branch'), () => fazer({ tipo: 'ramo', nome: guardado.ramoNovo || '' }, { depois: () => { guardado.ramoNovo = ''; } }), 'palha')) : null);
  }

  // --- histórico ---
  function painelHistorico() {
    const hs = R_.historico(R, R.ramo);
    if (!hs.length) return h('p', { class: 'vazio-mesa' }, L('Nenhum commit ainda. O histórico começa no primeiro.', 'No commits yet. History starts with the first one.'));
    return h('ol', { class: 'hist' }, hs.map(c => {
      const ab = commitAberto === c.id, ms = R_.mudancas(R, c.id);
      return h('li', { class: ab ? 'aberto' : '' }, h('button', { type: 'button', class: 'hist-b', 'aria-expanded': String(ab), 'data-f': `c-${c.id}`, onclick: () => { commitAberto = ab ? null : c.id; pintar(); } }, h('b', {}, c.msg.split('\n')[0]), h('span', { class: 'hist-m' }, h('code', {}, c.id), ` · ${NOMES(c.autor)}`, c.pais.length > 1 ? L(' · junta duas linhas', ' · joins two lines') : '')),
        ab ? h('div', { class: 'hist-d' }, c.msg.includes('\n') ? h('p', { class: 'corpo-msg' }, c.msg.split('\n').slice(1).join('\n').trim()) : null, ms.map(m => blocoDiff(m)), pode.has('reverter') ? botao(L('Reverter este commit', 'Revert this commit'), () => fazer({ tipo: 'reverter', commit: c.id }, { depois: () => { commitAberto = null; } }), 'palha', `rev-${c.id}`) : null) : null);
    }));
  }

  // --- issues ---
  function painelIssues() {
    return h('div', { class: 'p-iss' }, h('ul', { class: 'issues' }, R.issues.map(i => h('li', { class: i.aberta === false ? 'fechada' : '' }, h('details', {}, h('summary', { 'data-k': `issue-${i.n}` }, h('span', { class: 'iss-n' }, `#${i.n}`), ' ', h('b', {}, i.titulo), ' ', h('span', { class: 'etq' }, i.aberta === false ? (i.razao === 'naoPlanejada' ? L('fechada, não planejada', 'closed, not planned') : i.razao === 'duplicada' ? L(`fechada, duplicada${i.original ? ` da #${i.original}` : ''}`, `closed, duplicate${i.original ? ` of #${i.original}` : ''}`) : L('fechada', 'closed')) : L('aberta', 'open')), (i.rotulos || []).map(r => h('span', { class: 'etq rot' }, r)), i.responsavel ? h('span', { class: 'etq' }, L('com ', 'with '), NOMES(i.responsavel)) : null, i.marco ? h('span', { class: 'etq' }, i.marco) : null),
      markdown(i.corpo || ''), (i.conversa || []).map(c => h('div', { class: 'coment' }, h('b', {}, NOMES(c.quem)), markdown(c.texto))),
      pode.has('organizar') ? organizar(i) : null,
      pode.has('comentarIssue') ? h('div', { class: 'forma' }, caixa(L(`Comentar na #${i.n}`, `Comment on #${i.n}`), campo(`ci-${i.n}`, { rows: '5' }, true), novoId('ci')), h('div', { class: 'acoes' }, botao(L('Comentar', 'Comment'), () => fazer({ tipo: 'comentarIssue', n: i.n, texto: guardado[`ci-${i.n}`] || '' }, { depois: () => { guardado[`ci-${i.n}`] = ''; } }), 'barro', `eci-${i.n}`),
        pode.has('reabrirIssue') && i.aberta === false ? botao(L('Reabrir issue', 'Reopen issue'), () => fazer({ tipo: 'reabrirIssue', n: i.n }), 'palha', `ri-${i.n}`) : null)) : null,
      pode.has('fecharIssue') && i.aberta !== false ? h('div', { class: 'acoes' }, h('div', { class: 'campo linha' }, h('label', { for: `dup-${i.n}` }, L('Se for duplicada, a original é', 'If duplicate, the original is')), h('select', { id: `dup-${i.n}`, 'data-f': `dup-${i.n}`, onchange: e => { guardado[`dup-${i.n}`] = e.target.value; } }, h('option', { value: '' }, '…'), R.issues.filter(x => x.n !== i.n).map(x => h('option', { value: String(x.n), selected: guardado[`dup-${i.n}`] === String(x.n) }, `#${x.n}`)))), [['feita', L('Fechar como concluída', 'Close as completed')], ['naoPlanejada', L('Fechar como não planejada', 'Close as not planned')], ['duplicada', L('Fechar como duplicada', 'Close as duplicate')]].map(([z, r]) => botao(r, () => fazer({ tipo: 'fecharIssue', n: i.n, razao: z, ...(z === 'duplicada' ? { original: +guardado[`dup-${i.n}`] || null } : {}) }), 'palha', `fi-${i.n}-${z}`))) : null)))),
    pode.has('issue') ? h('section', { class: 'forma' }, h('p', { class: 'nota-tit' }, L('Nova issue', 'New issue')), caixa(L('Título', 'Title'), campo('issT', { maxlength: '120' }), novoId('it')), caixa(L('Descrição (Markdown)', 'Description (Markdown)'), campo('issC', { rows: '6' }, true), novoId('ic')), botao(L('Abrir issue', 'Open issue'), () => fazer({ tipo: 'issue', titulo: guardado.issT || '', corpo: guardado.issC || '' }, { depois: () => { guardado.issT = guardado.issC = ''; } }), 'barro')) : null);
  }

  // --- criar o repositório ---
  function telaCriar() {
    const q = novoId('vis'), lm = novoId('lm');
    const op = (v, rot, d) => { const id = novoId('vs'), c = h('input', { type: 'radio', name: q, id, 'data-f': `vis-${v}`, onchange: () => { guardado.vis = v; } }); c.checked = guardado.vis === v; return h('li', {}, c, h('label', { for: id }, h('b', {}, rot), ' ', d)); };
    const c = h('input', { type: 'checkbox', id: lm, 'data-f': 'leiame', onchange: () => { guardado.leiame = c.checked; } }); c.checked = !!guardado.leiame;
    return h('section', { class: 'forma criar' }, h('p', { class: 'nota-tit' }, L('Novo repositório', 'New repository')),
      caixa(L('Nome do repositório', 'Repository name'), campo('repoN', { maxlength: '60', autocapitalize: 'off', spellcheck: 'false' }), novoId('rp')),
      h('fieldset', { class: 'quem-ve' }, h('legend', {}, L('Quem pode ver', 'Who can see it')), h('ul', { class: 'entra' }, op('pub', L('Público', 'Public'), L('Qualquer pessoa na internet lê. Você escolhe quem escreve.', 'Anyone on the internet can read. You choose who can write.')), op('priv', L('Privado', 'Private'), L('Só lê quem você convidar.', 'Only people you invite can read.')))),
      h('ul', { class: 'entra' }, h('li', {}, c, h('label', { for: lm }, L('Criar com um README', 'Create with a README')))),
      h('div', { class: 'acoes' }, botao(L('Criar repositório', 'Create repository'), () => fazer({ tipo: 'criarRepo', nome: guardado.repoN || '', publico: guardado.vis ? guardado.vis === 'pub' : null, leiame: !!guardado.leiame }), 'barro', 'criar-repo')));
  }

  // --- etiquetas, responsável e marco de uma issue ---
  function organizar(i) {
    const lista = (rot, chave, vazio, atual, ops, nome, fn) => { const id = novoId(chave); return h('div', { class: 'campo' }, h('label', { for: id }, rot), h('select', { id, 'data-f': `${chave}-${i.n}`, onchange: e => fn(e.target.value) }, h('option', { value: '' }, vazio), ops.map(o => h('option', { value: o, selected: o === atual }, nome(o))))); };
    return h('div', { class: 'organiza' }, h('fieldset', {}, h('legend', {}, L(`Etiquetas da #${i.n}`, `Labels on #${i.n}`)), h('ul', { class: 'entra' }, R.etiquetas.map(e => { const id = novoId('et'), c = h('input', { type: 'checkbox', id, 'data-f': `et-${i.n}-${e}`, onchange: () => fazer({ tipo: 'etiquetar', n: i.n, rotulo: e, tirar: !c.checked }) }); c.checked = (i.rotulos || []).includes(e); return h('li', {}, c, h('label', { for: id }, e)); }))),
      lista(L('Responsável', 'Assignee'), 'resp', L('ninguém', 'nobody'), i.responsavel, R.equipe, NOMES, v => fazer({ tipo: 'atribuir', n: i.n, quem: v || null })), lista(L('Marco', 'Milestone'), 'marco', L('nenhum', 'none'), i.marco, R.marcos, o => o, v => fazer({ tipo: 'marcar', n: i.n, marco: v || null })));
  }

  // --- pull requests ---
  const nomeEstado = p => ({ aberto: L('aberto', 'open'), rascunho: L('rascunho', 'draft'), integrado: L('integrado', 'merged'), fechado: L('fechado', 'closed') })[p.estado];
  function painelPrs() {
    const pr = prAberto != null ? R.prs.find(p => p.n === prAberto) : null;
    if (pr) return telaPr(pr);
    const podeAbrir = pode.has('abrirPR') && R.ramo !== 'main' && !R.prs.some(p => p.de === R.ramo && /aberto|rascunho/.test(p.estado));
    return h('div', { class: 'p-prs' }, R.prs.length ? h('ul', { class: 'prs' }, R.prs.map(p => h('li', {}, h('button', { type: 'button', class: 'pr-b', 'data-f': `pr-${p.n}`, onclick: () => { prAberto = p.n; comentando = null; pintar(); foco('voltar-prs'); } }, h('span', { class: 'iss-n' }, `#${p.n}`), ' ', h('b', {}, p.titulo), h('span', { class: 'hist-m' }, `${NOMES(p.autor)} · `, h('code', {}, p.de), ' → ', h('code', {}, p.para), ` · ${nomeEstado(p)}`))))) : h('p', { class: 'vazio-mesa' }, L('Nenhum pull request ainda.', 'No pull requests yet.')),
    podeAbrir ? h('section', { class: 'forma' }, h('p', { class: 'nota-tit' }, L('Abrir pull request', 'Open a pull request')), h('p', { class: 'small' }, L('Leva ', 'Brings '), h('code', {}, R.ramo), L(' para ', ' into '), h('code', {}, R.original ? `${R.original.nome}: main` : 'main'), R.original ? L(', no projeto original.', ', in the original project.') : '.'),
      caixa(L('Título', 'Title'), campo('prT', { maxlength: '120' }), novoId('pt')), caixa(L('Descrição: o que muda, por quê, como conferir', 'Description: what changes, why, how to check'), campo('prC', { rows: '6' }, true), novoId('pc')),
      h('div', { class: 'acoes' }, botao(L('Abrir pull request', 'Open pull request'), () => fazer({ tipo: 'abrirPR', titulo: guardado.prT || '', corpo: guardado.prC || '' }, { depois: r => { prAberto = r.n; guardado.prT = guardado.prC = ''; } }), 'barro', 'abrir-pr'))) : pode.has('abrirPR') && R.ramo === 'main' ? h('p', { class: 'small' }, L('Para abrir um pull request, vá para a branch com a mudança.', 'To open a pull request, switch to the branch with the change.')) : null);
  }
  function telaPr(pr) {
    const ms = R_.diffPR(R, pr), aberto = /aberto|rascunho/.test(pr.estado), cks = R_.checksPR(R, pr), imp = aberto ? R_.impedimentos(R, pr) : [], atr = aberto ? R_.atrasado(R, pr) : 0;
    if (R.conflito?.pr === pr.n) return telaConflito(pr);
    const comentar = (a, i, alvo) => { comentando = { a, i, alvo }; pintar(); foco('coment'); };
    const id = novoId('mod');
    return h('div', { class: 'pr' }, botao(L('‹ Todos os pull requests', '‹ All pull requests'), () => { prAberto = null; pintar(); }, 'palha', 'voltar-prs'),
      h('p', { class: 'pr-tit' }, pr.titulo, ' ', h('span', { class: 'iss-n' }, `#${pr.n}`)), h('p', { class: 'hist-m' }, h('span', { class: `etq est-${pr.estado}` }, nomeEstado(pr)), ` ${NOMES(pr.autor)} · `, h('code', {}, pr.de), pr.de.includes(':') ? h('span', { class: 'etq' }, L('vem de um fork', 'from a fork')) : null, ' → ', h('code', {}, R.original ? `${R.original.nome}: ${pr.para}` : pr.para)),
      pode.has('editarPR') && aberto && pr.autor === 'voce' ? h('details', { class: 'forma' }, h('summary', {}, L('Editar título e descrição', 'Edit title and description')), caixa(L('Título', 'Title'), campo(`et-${pr.n}`, { maxlength: '120', valor: pr.titulo }), novoId('et')), caixa(L('Descrição', 'Description'), campo(`ec-${pr.n}`, { rows: '6', valor: pr.corpo }, true), novoId('ec')), botao(L('Guardar', 'Save'), () => fazer({ tipo: 'editarPR', pr: pr.n, titulo: guardado[`et-${pr.n}`] ?? pr.titulo, corpo: guardado[`ec-${pr.n}`] ?? pr.corpo }, { depois: () => { delete guardado[`et-${pr.n}`]; delete guardado[`ec-${pr.n}`]; } }), 'barro', 'salvar-pr')) : null,
      pr.corpo ? h('div', { class: 'pr-corpo' }, markdown(pr.corpo)) : h('p', { class: 'small' }, L('Sem descrição.', 'No description.')),
      h('p', { class: 'nota-tit' }, L('O que muda', 'What changes')), ms.length ? ms.map(m => blocoDiff(m, { aoComentar: pode.has('comentar') && aberto && !travado ? comentar : null, comentarios: pr.comentarios })) : h('p', { class: 'small' }, L('Sem diferença em relação à main.', 'No difference from main.')),
      comentando ? h('section', { class: 'forma' }, h('p', { class: 'small' }, L('Sobre a linha: ', 'About the line: '), h('code', {}, comentando.alvo)), caixa(L('Seu comentário', 'Your comment'), campo('coment', { rows: '3' }, true), novoId('cm')), h('div', { class: 'acoes' }, botao(L('Comentar', 'Comment'), () => fazer({ tipo: 'comentar', pr: pr.n, arq: comentando.a, linha: comentando.i, alvo: comentando.alvo, texto: guardado.coment || '' }, { depois: () => { comentando = null; guardado.coment = ''; } }), 'barro', 'env-coment'), botao(L('Cancelar', 'Cancel'), () => { comentando = null; pintar(); }, 'palha'))) : null,
      pr.comentarios.filter(c => c.linha == null).map(c => h('div', { class: 'coment' }, h('b', {}, NOMES(c.quem)), ' ', c.texto)),
      pode.has('conversar') && aberto ? h('section', { class: 'forma' }, caixa(L('Responder na conversa', 'Reply in the conversation'), campo(`conv-${pr.n}`, { rows: '3' }, true), novoId('cv')), h('div', { class: 'acoes' }, botao(L('Responder', 'Reply'), () => fazer({ tipo: 'comentar', pr: pr.n, texto: guardado[`conv-${pr.n}`] || '' }, { depois: () => { guardado[`conv-${pr.n}`] = ''; } }), 'barro', 'env-conv'),
        pr.revisoes.some(r => r.tipo === 'pedir') && !pr.repedida ? botao(L('Pedir nova revisão', 'Re-request review'), () => fazer({ tipo: 'pedirRevisao', pr: pr.n }), 'palha', 'pedir-rev') : null, pr.repedida ? h('p', { class: 'small' }, L('Nova revisão pedida.', 'Review re-requested.')) : null)) : null,
      h('p', { class: 'nota-tit' }, 'Checks'), h('ul', { class: 'checks' }, cks.map(c => h('li', { class: c.ok ? 'ok' : 'nao' }, h('span', { class: 'ck-m', 'aria-hidden': 'true' }, c.ok ? '✓' : '✕'), h('b', {}, CHECKS[c.id]()), ' ', c.ok ? L('passou', 'passed') : L('falhou', 'failed'), c.ok ? null : h('pre', { class: 'log', tabindex: '0', 'aria-label': L('Registro do check', 'Check log') }, c.id === 'links' ? c.det.map(d => L(`ERRO link não encontrado: ${d}`, `ERROR link not found: ${d}`)).join('\n') : c.id === 'segredos' ? c.det.map(d => L(`ERRO chave de acesso no arquivo ${d}`, `ERROR access key in file ${d}`)).join('\n') : c.det.map(d => L(`ERRO marca de conflito em ${d}`, `ERROR conflict marker in ${d}`)).join('\n'))))),
      pr.revisoes.length || (pr.vereditos || []).length ? [h('p', { class: 'nota-tit' }, L('Revisões', 'Reviews')), h('ul', { class: 'revs' }, pr.revisoes.map(r => h('li', { class: `rv-${r.tipo}` }, h('b', {}, `${NOMES(r.quem)} ${VER[r.tipo]()}`), r.texto ? `: ${r.texto}` : '')))] : null,
      pode.has('revisar') && pr.estado === 'aberto' && pr.autor !== 'voce' ? h('section', { class: 'forma' }, h('p', { class: 'nota-tit' }, L('Sua revisão', 'Your review')), caixa(L('Resumo da revisão', 'Review summary'), campo(`rev-${pr.n}`, { rows: '3' }, true), novoId('rv')), h('div', { class: 'acoes' }, [['aprovar', L('Aprovar', 'Approve')], ['pedir', L('Pedir mudanças', 'Request changes')], ['comentar', L('Só comentar', 'Just comment')]].map(([v, r]) => botao(r, () => fazer({ tipo: 'revisar', pr: pr.n, veredito: v, texto: guardado[`rev-${pr.n}`] || '' }, { depois: () => { guardado[`rev-${pr.n}`] = ''; } }), v === 'aprovar' ? 'barro' : 'palha', `v-${v}`)))) : null,
      aberto && !pode.has('integrar') && !imp.length && !(atr && pode.has('atualizar')) && pr.estado !== 'rascunho' ? h('p', { class: 'small' }, L('O merge deste PR fica com quem cuida do projeto.', 'Merging this PR is up to the project\'s maintainers.')) : aberto ? h('section', { class: 'integra' }, h('p', { class: 'nota-tit' }, L('Integrar na main', 'Merge into main')),
        imp.length ? h('ul', { class: 'imps' }, imp.map(i => h('li', {}, MOTIVOS[`imp_${i}`]()))) : h('p', { class: 'small' }, L('Nada impede a integração. A decisão é sua.', 'Nothing blocks the merge. The decision is yours.')),
        atr ? h('p', { class: 'small' }, L(`A main andou ${atr} commit${atr > 1 ? 's' : ''} desde que esta branch nasceu.`, `main has moved ${atr} commit${atr > 1 ? 's' : ''} since this branch was created.`)) : null,
        h('div', { class: 'acoes' }, atr && pode.has('atualizar') ? botao(L('Atualizar a branch com a main', 'Update branch with main'), () => fazer({ tipo: 'atualizarRamo', pr: pr.n }), 'palha', 'atualizar') : null,
          pr.estado === 'rascunho' ? botao(L('Pronto para revisão', 'Ready for review'), () => fazer({ tipo: 'pronto', pr: pr.n }), 'palha') : null,
          pode.has('integrar') ? [pode.has('modo') ? h('div', { class: 'campo linha' }, h('label', { for: id }, L('Forma', 'Method')), h('select', { id, 'data-f': 'modo', onchange: e => { guardado.modo = e.target.value; } }, [['merge', 'merge commit'], ['squash', 'squash']].map(([v, r]) => h('option', { value: v, selected: (guardado.modo || 'merge') === v }, r)))) : null, botao(L('Fazer merge', 'Merge'), () => fazer({ tipo: 'integrar', pr: pr.n, modo: guardado.modo || 'merge' }), 'barro', 'merge')] : null)) : null);
  }
  function telaConflito(pr) {
    const c = R.conflito;
    return h('div', { class: 'pr' }, h('p', { class: 'pr-tit' }, L('Resolver o conflito', 'Resolve the conflict')), h('p', { class: 'small' }, L(`Entre as marcas, a primeira parte é a versão de ${pr.de}; a segunda, a da ${pr.para}. O arquivo final é o que você deixar escrito.`, `Between the markers, the first part is ${pr.de}'s version; the second is ${pr.para}'s. The final file is whatever you leave written.`)),
      c.arquivos.map(k => { const id = novoId('cf'); const e = editorConflito(guardado[`cf-${k}`] ?? c.textos[k], id, v => { guardado[`cf-${k}`] = v; }); e.area.dataset.f = `cf-${k}`; return h('div', { class: 'campo' }, h('label', { for: id }, k), e.el); }),
      h('div', { class: 'acoes' }, botao(L('Guardar a resolução', 'Save the resolution'), () => fazer({ tipo: 'resolverConflito', textos: Object.fromEntries(c.arquivos.map(k => [k, (guardado[`cf-${k}`] ?? c.textos[k]).replace(/\n*$/, '\n')])) }, { depois: () => c.arquivos.forEach(k => delete guardado[`cf-${k}`]) }), 'barro', 'guardar-conf'), botao(L('Voltar sem resolver', 'Go back without resolving'), () => { c.arquivos.forEach(k => delete guardado[`cf-${k}`]); fazer({ tipo: 'cancelarConflito' }); }, 'palha')));
  }

  // --- ajustes: regras, chaves, publicação, versões ---
  function painelAjustes() {
    const bl = [];
    if (pode.has('regras')) { const op = (ch, rot, on, val) => { const id = novoId('rg'); const c = h('input', { type: 'checkbox', id, 'data-f': `rg-${ch}`, onchange: () => fazer({ tipo: 'regras', regras: { [ch]: c.checked ? val : (ch === 'aprovacoes' ? 0 : false) } }) }); c.checked = on; return h('li', {}, c, h('label', { for: id }, rot)); };
      bl.push(h('section', { class: 'forma' }, h('p', { class: 'nota-tit' }, L('Regras da main', 'Rules for main')), h('ul', { class: 'entra' }, op('prObrigatorio', L('Exigir pull request antes de integrar', 'Require a pull request before merging'), !!R.regras.prObrigatorio, true), op('aprovacoes', L('Exigir 1 aprovação de outra pessoa', 'Require 1 approval from someone else'), R.regras.aprovacoes > 0, 1), op('checks', L('Exigir que os checks passem', 'Require checks to pass'), !!R.regras.checks, true)))); }
    if (R.chaves.length) bl.push(h('section', { class: 'forma' }, h('p', { class: 'nota-tit' }, L('Chaves de acesso', 'Access keys')), h('ul', { class: 'entra' }, R.chaves.map(c => h('li', {}, h('code', {}, c.id), ` · ${c.uso} · `, h('b', {}, c.revogada ? L('revogada', 'revoked') : L('ativa', 'active')), pode.has('revogar') && !c.revogada ? botao(L('Revogar', 'Revoke'), () => fazer({ tipo: 'revogar', id: c.id }), 'barro', `rv-${c.id}`) : null, pode.has('cofre') && c.segredo && !R.cofre.includes(c.segredo) ? botao(L(`Gerar outra e guardar no cofre como ${c.segredo}`, `Create a new one and store it in the vault as ${c.segredo}`), () => fazer({ tipo: 'guardarNoCofre', id: c.id, nome: c.segredo }), 'palha', `cf-${c.id}`) : null))), R.cofre.length ? h('p', { class: 'small' }, L('No cofre: ', 'In the vault: '), R.cofre.map((c, i) => [i ? ', ' : '', h('code', {}, c)])) : null));
    if (pode.has('publicar')) { const P = R.paginas, q = P.publicado ? R_.linksQuebrados(P.publicado) : [];
      bl.push(h('section', { class: 'forma' }, h('p', { class: 'nota-tit' }, L('Publicação do site', 'Site publishing')), h('p', { class: 'small' }, L('Publica a pasta principal da main em ', 'Publishes main\'s root folder at '), h('code', {}, `colonia.example/${R.nome}/`), '.'), botao(P.publicado ? L('Publicar de novo', 'Publish again') : L('Publicar', 'Publish'), () => fazer({ tipo: 'publicar' }), 'barro', 'publicar'),
        P.publicado ? h('div', { class: 'site' }, h('p', { class: 'site-end' }, `colonia.example/${R.nome}/`), pagina(P.publicado['index.html'] || ''), q.length ? h('p', { class: 'site-erro' }, L('Links que abrem um 404: ', 'Links that open a 404: '), q.map(x => x.alvo).join(', ')) : h('p', { class: 'small' }, L('Todos os links abrem.', 'Every link opens.')), h('p', { class: 'small' }, L('Qualquer pessoa também consegue abrir: ', 'Anyone can also open: '), Object.keys(P.publicado).join(', '))) : null)); }
    if (pode.has('release')) bl.push(h('section', { class: 'forma' }, h('p', { class: 'nota-tit' }, L('Nova versão (release)', 'New version (release)')), R.releases.length ? h('p', { class: 'small' }, L('Já publicadas: ', 'Already out: '), R.releases.map(r => r.versao).join(', ')) : null, caixa(L('Número da versão', 'Version number'), campo('relV', { placeholder: 'v1.0.0', autocapitalize: 'off' }), novoId('rv')), caixa(L('Notas para quem usa', 'Notes for users'), campo('relN', { rows: '4' }, true), novoId('rn')), botao(L('Publicar versão', 'Publish version'), () => fazer({ tipo: 'release', versao: guardado.relV || '', notas: guardado.relN || '' }, { depois: () => { guardado.relV = guardado.relN = ''; } }), 'barro', 'release')));
    if (R.original) bl.push(h('section', { class: 'forma' }, h('p', { class: 'nota-tit' }, L('Projeto original (upstream)', 'Original project (upstream)')), h('p', { class: 'small' }, R.original.trazido ? L('Seu fork está em dia com ', 'Your fork is up to date with ') : L(`Seu fork está ${R.original.novos.length} commits atrás de `, `Your fork is ${R.original.novos.length} commits behind `), h('code', {}, R.original.nome), '.'), !R.original.trazido ? botao(L('Sincronizar o fork', 'Sync fork'), () => fazer({ tipo: 'sincronizar' }), 'barro', 'sinc') : null));
    return h('div', { class: 'p-aj' }, bl);
  }

  const PAINEL = { arquivos: painelArquivos, historico: painelHistorico, issues: painelIssues, prs: painelPrs, ajustes: painelAjustes };
  const idP = novoId('painel');
  function foco(f) { raiz.querySelector(`[data-f="${CSS.escape(f)}"]`)?.focus({ preventScroll: false }); }
  function pintar() {
    const ativo = raiz.contains(document.activeElement) ? document.activeElement.dataset?.f : null;
    const pos = ativo && 'selectionStart' in (document.activeElement || {}) ? document.activeElement.selectionStart : null;
    const chave = x => x.dataset.k || x.textContent;
    const abertos = new Set([...raiz.querySelectorAll('details[open] > summary')].map(chave));
    const tabs = h('div', { class: 'abas', role: 'tablist', 'aria-label': L('Partes do repositório', 'Parts of the repository') }, abas.map(a => h('button', { type: 'button', role: 'tab', id: `${idP}-${a}`, 'aria-selected': String(a === aba), 'aria-controls': idP, tabindex: a === aba ? '0' : '-1', 'data-f': `aba-${a}`, onclick: () => { aba = a; aviso = null; pintar(); }, onkeydown: e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); aba = abas[(abas.indexOf(aba) + d + abas.length) % abas.length]; aviso = null; pintar(); foco(`aba-${aba}`); } }, ABAS[a](), a === 'prs' && R.prs.filter(p => p.estado === 'aberto').length ? h('span', { class: 'conta-aba' }, ` ${R.prs.filter(p => p.estado === 'aberto').length}`) : null)));
    raiz.replaceChildren(...[painelObjetivos(), R.ramos.main ? galhos(R) : null, !R.criado ? h('div', { class: 'mesa-tampo' }, aviso ? h('p', { class: 'mesa-aviso', role: 'alert' }, aviso.texto) : null, telaCriar()) : h('div', { class: 'mesa-tampo' }, h('p', { class: 'repo-nome' }, `colonia/${R.nome}`, pode.has('criarRepo') ? h('span', { class: 'etq' }, R.publico ? L('público', 'public') : L('privado', 'private')) : null), barraRamos(), tabs, aviso ? h('p', { class: 'mesa-aviso', role: 'alert' }, aviso.texto) : null,
      h('div', { class: 'mesa-painel', role: 'tabpanel', id: idP, 'aria-labelledby': `${idP}-${aba}` }, PAINEL[aba]())), fala.length ? h('ul', { class: 'colegas', 'aria-label': L('O que os colegas disseram', 'What colleagues said') }, fala.map(f => h('li', {}, h('b', {}, NOMES(f.quem)), ' ', f.texto))) : null, rodapeMesa()].filter(Boolean));
    if (travado) raiz.querySelectorAll('button:not([role=tab]), input, textarea, select').forEach(b => { b.disabled = true; });
    raiz.querySelectorAll('details > summary').forEach(x => { if (abertos.has(chave(x))) x.parentElement.open = true; });
    if (ativo) { foco(ativo); const el = document.activeElement; if (pos != null && el?.dataset?.f === ativo) try { el.setSelectionRange(pos, pos); } catch { /* campo sem seleção */ } }
  }
  R_.reagir(R, eventos).forEach(x => fala.push(x));
  pintar();
  return {
    el: raiz, focar: () => raiz.querySelector('[role=tab], input'),
    // usado pelos testes (testes/ajudante.mjs) para jogar a solução anotada no conteúdo
    fazer, estado: () => R,
    conferir() {
      const faltam = objetivos.filter(o => !feito(o));
      if (!faltam.length) return { ok: true };
      const d = faltam[0];
      return { ok: false, quase: faltam.length === 1, porque: d.dica, msg: L(`Falta: ${tx(d.texto)}`, `Still to do: ${tx(d.texto)}`), detalhe: `faltam ${faltam.length}` };
    },
    parcial() {
      const itens = objetivos.map(o => ({ ok: feito(o), rot: o.texto, dica: o.dica, critico: o.critico }));
      return { f: itens.filter(i => i.ok).length / itens.length, itens, critico: itens.some(i => i.critico && !i.ok), arquivos: { ...R_.arquivosDe(R, 'main') }, prs: R.prs.filter(p => p.autor === 'voce').map(p => ({ titulo: p.titulo, corpo: p.corpo })), revisoes: R.prs.flatMap(p => p.revisoes.filter(r => r.quem === 'voce').map(r => ({ pr: p.n, tipo: r.tipo, texto: r.texto }))) };
    },
    travar() { travado = true; pintar(); },
  };
}
