// Weaver.hub: uma missão inteira em tela focada.
// Abertura (o caso e a ideia) → 3 ou 4 etapas → caso novo (transferência) → regra e onde fica no GitHub → resultado.
import { aindaFechada } from './cuidados.js';
import { t, tx, L, getLang } from './i18n.js';
import { h, rico, fala, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { montarExercicio, contexto, respondido } from './exercicios.js';
import { tecelaoVivo } from './mascote.js';
import { emblema } from './icones.js';
import { som } from './sons.js';
import { vozDoBicho } from './voz.js';
import { ev } from './metricas.js';
import { dominio, liberada } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const XP_ETAPA = 10, XP_TRANSF = 20, XP_MISSAO = 25;

// Nas perguntas de resposta pronta, chutar até acertar não dá a marca máxima. Onde se monta, roda ou escreve, tentar faz parte e não conta.
const RESPOSTA = ['escolha', 'multipla', 'classificar', 'ordenar', 'numero'];

export function telaMissao(C, raiz, id) {
  const mi = C.missoes[id];
  if (!mi || !liberada(C, id)) { if (mi) aindaFechada(); location.replace('#/'); return; }
  const mundo = C.mundos[mi.mundo - 1];
  const posNoMundo = mundo.missoes.indexOf(id) + 1;
  const reg = E.missao(id);
  const passos = ['abertura', ...mi.etapas.map((_, i) => i), 'transf', 'regra'];
  const total = passos.length;
  let passo = Math.min(reg.passo || 0, total - 1);
  const retomou = passo > 0;
  const ganhasAntes = idsGanhas(C, E.estado());
  let xpGanho = 0;
  const F = abrirFoco(raiz, { ninho: true });
  const feitos = () => Object.keys(reg.etapas).length + (reg.transf ? 1 : 0);
  const vivo = tecelaoVivo({ classe: 'no-palco' });
  const balao = h('div', { class: 'balao', role: 'status' });
  const pinoCaso = h('div', { class: 'caso-preso' });
  // nota presa ao lado: o caso na abertura; nas perguntas, as palavras do caso para consultar (não repete o título)
  const notaCaso = () => limpar(pinoCaso).append(h('p', { class: 'nota-tit' }, L('O caso', 'The case')), h('p', { class: 'caso-tit' }, tx(mi.titulo)), rico(mi.resumo || mi.abertura));
  const notaTermos = () => (mi.termos || []).length ? limpar(pinoCaso).append(h('p', { class: 'nota-tit' }, L('Palavras do caso', 'Words in this case')),
    h('dl', { class: 'nota-termos' }, mi.termos.map(tm => h('div', {}, h('dt', {}, tx(tm.t)), h('dd', {}, rico(tm.d, 'span'))))) ) : notaCaso();
  notaCaso();
  F.lado.append(pinoCaso, h('div', { class: 'lado-base' }, balao, vivo.el));
  ev('licao_inicio', { licao: id });

  const kicker = extra => h('p', { class: 'kicker' }, `${t('mundo', { n: mundo.numero })} · `, tx({ pt: mundo.nome_pt, en: mundo.nome }), ` · ${posNoMundo}/${mundo.missoes.length}${extra ? ` · ${extra}` : ''}`);
  const dizer = (txt) => { limpar(balao).append(typeof txt === 'string' ? h('p', {}, txt) : rico(txt)); };
  const botao = (rot, cls, fn, attrs = {}) => h('button', { type: 'button', class: `btn ${cls || ''}`, onclick: fn, ...attrs }, rot);

  function ir(n) {
    passo = n;
    E.salvarPasso(id, Math.min(passo, total - 1));
    F.progresso(passo / total);
    F.tecer(Math.min(4, feitos()));
    // a mesa de trabalho pede a largura toda; o Weaver espera ao lado, menor
    const atual = typeof passos[passo] === 'number' ? mi.etapas[passos[passo]] : passos[passo] === 'transf' ? mi.transf : null;
    F.corpo.parentElement.classList.toggle('larga', ['mesa', 'quadro'].includes(atual?.tipo));
    som.palha();
    const p = passos[passo];
    if (p === 'abertura') { vivo.reagir('com-fio'); return abertura(); }
    vivo.neutra();
    if (p === 'transf') return exercicio(mi.transf, true);
    if (p === 'regra') return regra();
    return exercicio(mi.etapas[p], false, p);
  }
  function focarTitulo() { const t1 = F.corpo.querySelector('h1'); if (t1) { t1.focus({ preventScroll: true }); scrollTo({ top: 0 }); } }

  function abertura() {
    notaCaso();
    limpar(F.corpo).append(
      kicker(mi.desafio ? t('desafioAto') : ''),
      rico(mi.titulo, 'h1', { tabindex: '-1' }),
      fala(mi.quem, rico(mi.abertura)),
      h('section', { class: 'ideia' }, h('h2', {}, t('ideia')), rico(mi.ideia)),
      mi.termos?.length ? h('section', { class: 'termos' }, h('h2', {}, t('termos')),
        h('dl', {}, mi.termos.map(x => h('div', { class: 'termo' }, h('dt', {}, tx(x.t)), h('dd', {}, rico(x.d, 'span')))))) : null,
      (mi.exemplo || []).map(contexto));
    dizer(retomou && passo === 0 ? t('retomando') : L('Leia o caso com calma. Depois é com você.', 'Read the case calmly. Then it\'s your turn.'));
    limpar(F.botoes).append(botao(t('comecarMissao'), 'barro', () => ir(1)));
    focarTitulo();
  }

  function exercicio(ex, transf, indice) {
    notaTermos();
    const x = montarExercicio(ex);
    const retorno = h('div', { class: 'retorno', hidden: true });
    let chutes = 0, pista = 0, demo = false, resolvido = false, certeza = null;
    const npistas = (ex.pistas || []).length;
    const certezaEl = (!transf && indice === 0) ? h('fieldset', { class: 'certeza' }, h('legend', {}, t('certeza')),
      ...[1, 2, 3].map(n => { const idc = `cz-${n}`; const r = h('input', { type: 'radio', name: 'certeza', id: idc, value: String(n), class: 'visualmente-oculto', onchange: () => { certeza = n; } }); return h('label', { for: idc, class: 'cz' }, r, h('span', {}, t(`certeza${n}`))); })) : null;
    limpar(F.corpo).append(
      transf ? kicker(t('casoNovo')) : kicker(L(`passo\u00a0${indice + 1}\u00a0de\u00a0${mi.etapas.length}`, `step\u00a0${indice + 1}\u00a0of\u00a0${mi.etapas.length}`)),
      rico(ex.enunciado, 'h1', { tabindex: '-1' }),
      transf ? h('p', { class: 'sub' }, t('casoNovoTx')) : null,
      ex.apoio ? rico(ex.apoio, 'p', { class: 'apoio' }) : null,
      (ex.contexto || []).map(contexto),
      x.el, certezaEl, retorno);
    dizer(ex.fala || (transf ? L('Caso novo. Mesma ideia, outro lugar.', 'New case. Same idea, different place.') : ex.tipo === 'mesa' ? L('A mesa é sua. Mexa à vontade: nada aqui quebra de verdade.', 'The bench is yours. Try things out: nothing here breaks for real.') : ex.tipo === 'texto' ? L('Escreva do seu jeito. Eu só olho se nada importante ficou de fora.', 'Write it your way. I only check that nothing important is missing.') : L('Escolha com calma; dá para tentar de novo.', 'Take your time; you can try again.')));

    const bDica = botao(t('pedirDica'), 'palha', () => {
      if (pista < npistas) {
        pista++;
        dizer(ex.pistas[pista - 1]);
        bDica.textContent = pista < npistas ? `${t('pedirDica')} (${pista + 1}/${npistas + 1})` : t('exemplo');
        vivo.reagir('pensa');
      } else {
        demo = true;
        limpar(balao).append(h('p', { class: 'balao-tit' }, t('exemplo')), rico(ex.explica));
        bDica.disabled = true;
        if (ex.modelo) x.el.after(h('div', { class: 'nota-papel modelo' }, h('p', { class: 'nota-tit' }, L('Um jeito de responder (não precisa ser igual)', 'One way to answer (yours needn\'t match)')), h('pre', { tabindex: '0', role: 'region', 'aria-label': L('Resposta de exemplo', 'Sample answer') }, tx(ex.modelo))));
      }
      anunciar(balao.textContent);
    });
    const bVer = botao(t('verificar'), 'barro', conferir);
    limpar(F.botoes).append(bDica, bVer);
    // enquanto não há resposta, o botão fica apagado; quem apertar mesmo assim lê o que falta
    const acende = () => bVer.classList.toggle('espera', !respondido(x.el)); acende();
    ['input', 'change', 'click'].forEach(e => x.el.addEventListener(e, () => requestAnimationFrame(acende)));
    focarTitulo();

    function conferir() {
      if (resolvido) return;
      const r = x.conferir();
      retorno.hidden = false;
      if (r.vazio) { limpar(retorno).append(h('p', { class: 'retorno-tit' }, r.vazio)); retorno.className = 'retorno aviso'; retorno.setAttribute('role', 'status'); anunciar(r.vazio); return; }
      const chave = `${id}.${transf ? 'T' : indice + 1}`;
      ev('resposta', { licao: id, exercicio: chave, acertou: !!r.ok, detalhe: r.detalhe });
      if (!transf && indice === 0 && certeza) E.registrarPrevisao(id, 0, { certeza, acertou: !!r.ok });
      if (r.ok) {
        resolvido = true;
        x.travar();
        // depois de acertar, a certeza fica marcada e travada; se a pessoa não escolheu, o bloco sai
        if (certezaEl) { if (certeza) certezaEl.querySelectorAll('input').forEach(i => { i.disabled = true; }); else certezaEl.hidden = true; }
        const primeira = transf ? !reg.transf : !reg.etapas[indice];
        E.registrarEtapa(id, indice, { pista, demo, transf, erro: chutes });
        if (primeira) { const g = (transf ? XP_TRANSF : XP_ETAPA) / (demo ? 2 : 1); xpGanho += g; E.ganharXp(g); }
        retorno.className = 'retorno ok'; retorno.setAttribute('role', 'status');
        limpar(retorno).append(h('p', { class: 'retorno-tit' }, t('certo')),
          certeza === 3 && !transf && indice === 0 ? h('p', { class: 'calibra' }, t('calibrou')) : null,
          r.porque ? rico(r.porque) : null, rico(ex.explica));
        dizer(ex.falaOk || L('Isso. Mais uma faixa no ninho.', 'Right. One more band on the nest.'));
        vivo.reagir('feliz'); som.certo(); F.tecer(Math.min(4, feitos()));
        limpar(F.botoes).append(botao(t('seguir'), 'barro', () => ir(passo + 1)));
        F.botoes.querySelector('button').focus();
        mostrarRetorno(retorno);
        anunciar(`${t('certo')} ${retorno.textContent}`);
      } else {
        if (RESPOSTA.includes(ex.tipo)) chutes++;
        if (r.porque || r.msg) E.registrarErro(id, r.detalhe || '');
        retorno.className = 'retorno nao'; retorno.setAttribute('role', 'alert');
        limpar(retorno).append(h('p', { class: 'retorno-tit' }, r.quase ? t('quase') : t('ainda')),
          certeza === 3 && !transf && indice === 0 ? h('p', { class: 'calibra' }, t('surpresa')) : null,
          r.porque ? rico(r.porque) : null, r.msg ? rico(r.msg) : null,
          h('p', { class: 'small' }, L('Ajuste e verifique de novo, ou peça uma dica.', 'Adjust and check again, or get a hint.')));
        vivo.reagir('pensa'); som.erro();
        mostrarRetorno(retorno);
        if (pista === 0 && npistas) dizer(ex.pistas[0]), pista = 1, bDica.textContent = pista < npistas ? `${t('pedirDica')} (${pista + 1}/${npistas + 1})` : t('exemplo');
      }
    }
  }

  // no celular, o retorno e o Weaver ficam abaixo da pergunta: rola até eles, acima do piso de botões
  function mostrarRetorno(el) {
    if (!matchMedia('(max-width: 760px)').matches) return;
    const alvo = F.lado.querySelector('.lado-base') || el;
    alvo.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function regra() {
    limpar(F.corpo).append(kicker(), h('h1', { tabindex: '-1' }, t('regraDiario')),
      h('div', { class: 'caderno-regra' }, h('p', { class: 'lr-tit' }, tx(mi.titulo)), rico(mi.regra, 'p', { class: 'lr-regra' })),
      h('section', { class: 'real' }, h('h2', {}, t('real')), rico(mi.real.texto), h('p', {}, h('a', { href: getLang() === 'en' ? mi.real.url.replace('/pt/', '/en/') : mi.real.url, target: '_blank', rel: 'noopener' }, t('realLink'), h('span', { class: 'visualmente-oculto' }, L(' (abre em outra aba)', ' (opens in a new tab)'))))));
    dizer(L('Essa vai para o caderno. E ao lado está onde fica no GitHub de verdade.', 'This one goes in the notebook. And here\'s where it lives on the real GitHub.'));
    vivo.reagir('feliz');
    limpar(F.botoes).append(botao(L('Anotar e concluir', 'Write it down and finish'), 'barro', concluir));
    focarTitulo();
  }

  function concluir() {
    const primeira = !E.estado().missoes[id]?.concluida;
    E.concluirMissao(id);
    if (primeira) { xpGanho += XP_MISSAO; E.ganharXp(XP_MISSAO); }
    ev('licao_fim', { licao: id });
    F.progresso(1);
    som.fim();
    setTimeout(() => { if (F.corpo.isConnected && F.corpo.querySelector('.fim')) vozDoBicho(); }, 2400); // depois da música, o bicho comemora
    const d = dominio(C, id);
    const novas = novasDesde(C, E.estado(), ganhasAntes);
    const idx = C.ordem.indexOf(id);
    const prox = C.ordem[idx + 1];
    const galhoPronto = C.mundos.filter(m => m.ato === mundo.ato).every(m => m.missoes.every(x => E.estado().missoes[x]?.concluida));
    const projetoAberto = !prox && C.projeto;
    limpar(F.corpo).append(h('div', { class: 'fim' },
      h('p', { class: 'kicker' }, tx(mi.titulo)),
      h('h1', { tabindex: '-1' }, t('fimTitulo')),
      h('div', { class: 'ninho-fim', 'aria-hidden': 'true' }, h('img', { src: `img/ninho-${mundo.missoes.filter(x => E.estado().missoes[x]?.concluida).length}.webp`, alt: '', width: 132, height: 176 }), emblema(mundo.icone)),
      h('p', { class: 'fim-xp' }, xpGanho ? t('fimXp', { n: xpGanho }) : L('Sem XP novo: esta você já tinha feito.', 'No new XP: you had done this one before.')),
      h('p', { class: 'fim-nivel' }, t('fimNivel', { n: t(`nivel${d}`) })),
      h('p', { class: 'small' }, t(`nivelExp${d}`)),
      mi.desafio && galhoPronto ? h('p', { class: 'fim-pratica' }, L('Este galho está completo. ', 'This branch is complete. '), h('a', { href: `#/pratica/${mundo.ato}` }, L('Faça o mesmo na sua conta do GitHub', 'Now do it on your own GitHub account')), '.') : null,
      avisoNovas(novas)));
    dizer(mi.desafio ? L('Este ninho está pronto. Quem quiser, já pode morar nele.', 'This nest is done. Anyone who likes can move in.') : L('Uma faixa a mais, e ela segura as outras.', 'One more band, and it holds the others.'));
    vivo.reagir('feliz');
    limpar(F.botoes).append(
      botao(t('paraEstante'), 'palha', () => { location.hash = '#/'; }),
      prox ? botao(t('proxima'), 'barro', () => { location.hash = `#/missao/${prox}`; }) : projetoAberto ? botao(t('projeto'), 'barro', () => { location.hash = '#/projeto'; }) : null);
    focarTitulo();
    anunciar(`${t('fimTitulo')}. ${xpGanho ? t('fimXp', { n: xpGanho }) : ''}`);
  }

  ir(passo);
}
