// Weaver.hub: abertura do jogo, rotas e telas da acácia (início, ninho, caderno, selos).
// Rotas: #/  #/mundo/N  #/missao/ID  #/revisao  #/diagnostico[/N]  #/projeto  #/diario  #/pratica[/N]  #/conquistas  #/certificado
import { aindaFechada } from './cuidados.js';
import { t, tx, L, getLang, setLang, idiomaInicial } from './i18n.js';
import { h, laco, s, rico, anunciar, limpar, retrato, cliqueSeparado } from './ui.js';
import * as E from './estado.js';
import { tecelaoVivo } from './mascote.js';
import { icone, emblema } from './icones.js';
import { telaMissao } from './missao.js';
import { telaRevisao, itensDevidos } from './revisao.js';
import { telaDiagnostico } from './diagnostico.js';
import { telaProjeto } from './projeto.js';
import { LINKS_MJS, WORKFLOW } from './pacote.js';
import { telaCertificado } from './certificado.js';
import { calcularConquistas, selo } from './conquistas.js';
import { fecharFoco } from './foco.js';
import { situacao, mundoLiberado, feitasNoMundo, proximaMissao, totalFeitas, dominio } from './progresso.js';
import { iniciarMetricas } from './metricas.js';
import { vozDoBicho, ligarVoz, vozLigada } from './voz.js';
import { andarNoMapa } from './caminho.js';
import { iniciarConta, botaoConta, usuario, telaDeConsulta } from './conta.js';

const raiz = document.getElementById('app');
const topo = document.getElementById('topo');
let C = null;

// clicar no Weaver, em qualquer tela, faz ele falar
document.addEventListener('click', e => { if (e.target.closest?.('.tecelao-vivo')) vozDoBicho(); });

// ---------- ajustes visuais ----------
function aplicarAjustes() {
  const a = E.estado().ajustes;
  ligarVoz(a.somBicho ?? a.sons !== false); // quem já jogava sem som continua sem som
  document.documentElement.classList.toggle('texto-maior', !!a.textoMaior);
  document.documentElement.classList.toggle('contraste', !!a.contraste);
  const reduz = a.animacoes === false || (a.animacoes == null && matchMedia('(prefers-reduced-motion: reduce)').matches);
  document.documentElement.classList.toggle('sem-movimento', reduz);
}

function abrirAjustes() {
  const voltar = document.activeElement;
  const a = E.estado().ajustes;
  const fechar = () => { dlg.close(); dlg.remove(); voltar?.focus?.(); };
  const alternar = (chave, rot, desc) => {
    const id = `aj-${chave}`;
    const c = h('input', { type: 'checkbox', id, role: 'switch', onchange: () => { if (chave === 'sons') E.ajustar('somBicho', vozLigada()); E.ajustar(chave, c.checked); aplicarAjustes(); if (chave === 'somBicho') vozDoBicho(); } });
    c.checked = chave === 'animacoes' ? !document.documentElement.classList.contains('sem-movimento') : chave === 'somBicho' ? vozLigada() : a[chave] !== false && !!a[chave];
    return h('div', { class: 'aj-linha' }, h('label', { for: id }, rot), c, desc ? h('p', { class: 'small' }, desc) : null);
  };
  let confirmar = false; const separado = cliqueSeparado();
  const apagar = h('button', { type: 'button', class: 'btn perigo', onclick: e => {
    if (!separado(e)) return;
    if (!confirmar) { confirmar = true; apagar.textContent = t('apagarQ'); return; }
    E.limparProgresso(usuario()?.id); anunciar(t('apagado')); fechar(); rota();
  } }, usuario() ? L('Apagar meu progresso neste aparelho e na conta', 'Delete my progress on this device and in the account') : t('apagar'));
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajustes')), h('button', { type: 'button', class: 'botao-icone', 'aria-label': t('fechar'), onclick: fechar }, '✕')),
    h('div', { class: 'aj-linha' }, h('span', { id: 'aj-idioma' }, t('idioma')),
      h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'aj-idioma' }, ['pt', 'en'].map(l => h('button', { type: 'button', 'aria-pressed': String(getLang() === l), onclick: () => { trocarIdioma(l); fechar(); } }, l === 'pt' ? 'Português' : 'English')))),
    alternar('textoMaior', t('textoMaior')), alternar('contraste', t('contraste')), alternar('animacoes', t('animacoes')), alternar('sons', L('Sons do jogo', 'Game sounds')), alternar('somBicho', L('Som do bicho', 'Animal sounds')),
    alternar('metricas', t('metricas'), t('metricasTx')), h('hr'), apagar);
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();
}

function trocarIdioma(l) {
  setLang(l, true);
  document.title = t('titulo');
  const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u);
  rota();
}

// ---------- topo ----------
function montarTopo() {
  limpar(topo).append(h('div', { class: 'topo-in' },
    h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': t('voltarCf') }, h('span', { 'aria-hidden': 'true' }, '‹'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
    h('a', { class: 'marca', href: '#/' }, 'Weaver', h('b', {}, '.hub')),
    h('nav', { class: 'topo-acoes', 'aria-label': L('Idioma, ajustes e conta', 'Language, settings and account') },
      h('button', { type: 'button', class: 'botao-icone idioma', 'aria-label': L('EN · mudar para inglês', 'PT · switch to Portuguese'), onclick: () => trocarIdioma(getLang() === 'pt' ? 'en' : 'pt') }, getLang() === 'pt' ? 'EN' : 'PT'),
      h('button', { type: 'button', class: 'botao-icone', 'aria-label': t('ajustes'), onclick: abrirAjustes }, icone('engrenagem')),
      botaoConta())));
}

const rodape = () => h('footer', { class: 'rodape' },
  h('p', {}, t('rodape')),
  h('p', { class: 'links' }, h('a', { href: 'ementa/' }, t('ementa')), h('a', { href: '/code-fauna/privacidade/' }, t('privacidade')), h('a', { href: '/code-fauna/termos/' }, t('termosUso')), h('a', { href: 'https://github.com/YUCAVALCANTE/weaver-hub' }, t('codigo'))));

// ---------- início: a cena com o Weaver vivo, o placar, os atalhos e a acácia com os dez ninhos ----------
function telaInicio() {
  const st = E.estado();
  const prox = proximaMissao(C);
  const nv = E.nivel();
  const novo = !Object.keys(st.missoes).length;
  const vivo = tecelaoVivo({ classe: 'na-cena' });
  setTimeout(() => vivo.reagir('com-fio'), 700);
  const proxDef = prox && C.missoes[prox];
  const projetoFeito = !!st.missoes[C.projeto.id]?.concluida;
  const cena = h('section', { class: 'cena', 'aria-labelledby': 'titulo' },
    h('div', { class: 'cena-in' },
      h('img', { class: 'cena-fundo', src: 'img/cena.webp', width: 1440, height: 860, fetchpriority: 'high', alt: L('Savana de barro ao entardecer: uma acácia com três ninhos de palha pendurados e o Weaver, um tecelão-mascarado amarelo de cara preta, pousado num galho com um fio de palha.', 'Clay savanna at dusk: an acacia with three hanging straw nests and Weaver, a yellow weaver bird with a black face, perched on a branch with a strand of straw.') }),
      vivo.el),
    h('div', { class: 'entrada' },
      h('p', { class: 'kicker' }, L('GitHub para iniciantes', 'GitHub for beginners')),
      h('h1', { id: 'titulo', tabindex: '-1' }, 'Weaver', h('span', {}, '.hub')),
      h('p', { class: 'slogan', lang: 'en' }, 'Different worlds. Different languages. One journey.'),
      h('p', { class: 'lead' }, t('lead')),
      proxDef ? h('a', { class: 'btn barro grande', href: `#/missao/${prox}` }, novo ? t('comecar') : t('continuarMissao', { m: tx(proxDef.titulo).replace(/[`*]/g, '') }))
        : !projetoFeito ? h('a', { class: 'btn barro grande', href: '#/projeto' }, t('projeto'))
          : h('a', { class: 'btn barro grande', href: '#/certificado' }, t('certificado')),
      novo ? h('p', { class: 'small' }, t('primeiraVez'), ' ', h('a', { href: '#/diagnostico' }, t('jaSei'))) : null));
  const meta = st.meta?.porSemana || 0;
  const placar = h('section', { class: 'placar', 'aria-label': L('Seu placar', 'Your score') },
    h('dl', {},
      h('div', {}, h('dt', {}, t('xp')), h('dd', {}, String(st.xp || 0))),
      h('div', {}, h('dt', {}, t('nivel')), h('dd', {}, `${nv.n}`, h('small', {}, t(`nivelNome${nv.n}`)))),
      h('div', {}, h('dt', {}, t('sequencia')), h('dd', {}, String(E.sequencia())))),
    h('div', { class: 'meta' }, h('span', { id: 'meta-rot' }, t('meta')),
      h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'meta-rot' }, [2, 3, 5].map(n => h('button', { type: 'button', 'aria-pressed': String(meta === n), onclick: () => { E.definirMeta(meta === n ? 0 : n); rota(); } }, L(`${n} dias`, `${n} days`)))),
      meta ? h('p', { class: 'small' }, t('metaDias', { a: Math.min(E.diasNaSemana(), meta), b: meta })) : null));
  const conq = calcularConquistas(C, st);
  const atalho = (href, em, rot, sub) => h('li', {}, h('a', { class: 'atalho', href }, emblema(em), h('span', {}, h('b', {}, rot), h('small', {}, sub))));
  const atalhos = h('nav', { class: 'atalhos', 'aria-label': t('atalhos') }, h('ul', {},
    atalho('#/diario', 'diario', t('diario'), t('diarioTx', { n: totalFeitas(C) })),
    atalho('#/pratica', 'galho', L('No GitHub de verdade', 'On the real GitHub'), L(`${praticaFeita()} de ${praticaTotal()} passos`, `${praticaFeita()} of ${praticaTotal()} steps`)),
    atalho('#/conquistas', 'medalha', t('conquistas'), t('conquistasTx', { a: conq.filter(c => c.ganha).length, b: conq.length })),
    atalho('#/diagnostico', 'alvo', t('jaSei'), t('jaSeiTx')),
    atalho('#/certificado', 'certificado', t('certificado'), t(projetoFeito ? 'certificadoOk' : 'certificadoTx', { a: totalFeitas(C), b: C.ordem.length }))));
  limpar(raiz).append(h('div', { class: 'casa' }, cena, h('div', { class: 'faixa' }, placar, atalhos), arvore(projetoFeito), rodape()));
  andarNoMapa(raiz.querySelector('.marco-anda'), [...raiz.querySelectorAll('.ninho[data-mundo]')].map(el => ({ id: el.dataset.mundo, el })), String(proxDef?.mundo ?? ''), { olha: -1 });
}

// Os lugares dos ninhos no desenho (img/mapa.webp, 1112 × 1104) e no do celular (img/mapa-celular.webp, 390 × 2682), em pixels do desenho.
const LUGAR = [[190, 294], [360, 294], [752, 294], [922, 294], [92, 606], [248, 606], [404, 606], [710, 606], [866, 606], [1022, 606]];
const LUGAR_C = [[100, 290], [290, 290], [100, 646], [290, 646], [100, 1002], [290, 1002], [290, 1352], [100, 1702], [290, 1702], [100, 2052]];
const GALHO = [[276, 224], [814, 224], [204, 554], [908, 554]], GALHO_C = [[195, 204], [195, 560], [195, 916], [195, 1616]];
const lugar = ([x, y], [a, b]) => `--x:${(x / 11.12).toFixed(2)}%;--y:${(y / 11.04).toFixed(2)}%;--cx:${(a / 3.9).toFixed(2)}%;--cy:${(b / 26.82).toFixed(2)}%`;

function arvore(projetoFeito) {
  const dev = itensDevidos(C).length;
  const projetoAberto = totalFeitas(C) === C.ordem.length;
  const prox = C.missoes[proximaMissao(C)]?.mundo;
  const bicho = (cls, href, rot, sub) => { const dentro = [h('b', {}, rot), h('small', {}, sub)]; return h('div', { class: `no-chao ${cls}` }, href ? h('a', { class: 'plaquinha', href }, dentro) : h('span', { class: 'plaquinha fechada' }, dentro)); };
  return h('section', { class: 'acacia', 'aria-labelledby': 'arv-t' },
    h('h2', { id: 'arv-t' }, t('arvore')), h('p', { class: 'sub' }, t('arvoreTx')),
    h('div', { class: 'mapa' },
      h('div', { class: 'mapa-in' },
        h('picture', {}, h('source', { media: '(max-width: 760px)', srcset: 'img/mapa-celular.webp', width: 390, height: 2682 }), h('img', { class: 'mapa-fundo', src: 'img/mapa.webp', alt: '', width: 1112, height: 1104, loading: 'lazy' })),
        C.atos.map((a, i) => h('section', { class: 'galho', 'aria-labelledby': `ato-${i + 1}` },
          h('h3', { id: `ato-${i + 1}`, class: 'galho-nome', style: lugar(GALHO[i], GALHO_C[i]) }, `${t('ato', { n: i + 1 })} · ${tx(a)}`),
          h('ul', {}, C.mundos.filter(m => m.ato === i + 1).map(ninho)))),
        prox ? h('span', { class: `nh-weaver${POUSO_C[prox - 1] ? '' : ' so-largo'}`, 'aria-hidden': 'true', style: lugar(POUSO[prox - 1], POUSO_C[prox - 1] || [0, 0]) }, h('span', { class: 'marco-anda' }, h('img', { src: 'img/weaver.webp', alt: '', width: 292, height: 250 }))) : null,
        bicho('do-chico', dev ? '#/revisao' : null, L('Revisão do dia', 'Daily review'), dev ? t('revisaoTx', { n: dev }) : t('revisaoNada')),
        bicho('do-jao', projetoAberto ? '#/projeto' : null, t('projeto'), projetoFeito ? L('Aprovado', 'Passed') : projetoAberto ? t('projetoTx') : t('projetoTrava')))));
}

// Onde o Weaver pousa ao lado do próximo ninho: a borda de cima do galho, nos dois desenhos
const POUSO = [[160, 253], [407, 286], [705, 286], [945, 253], [80, 571], [312, 585], [455, 600], [657, 600], [795, 585], [1040, 571]];
const POUSO_C = [[50, 250], [342, 250], [50, 606], [342, 606], [50, 962], [342, 962], [345, 1313], [50, 1662], [342, 1662], [45, 2013]];
const TRACO = { visto: ['M3 8.5 L6.5 12 L13 4.5'], fio: ['M2 11 C5 3 8 13 14 5'], cadeado: ['M4.8 7.5 V5.2 a3.2 3.2 0 0 1 6.4 0 V7.5', 'M3 7.5 H13 V14 H3Z'] };
const SINAL = n => s('svg', { class: `sinal ${n}`, viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': 'true', focusable: 'false' }, TRACO[n].map(d => s('path', { d })));
function ninho(m) {
  const lib = mundoLiberado(C, m), f = feitasNoMundo(m), n = m.numero, pronto = f === m.missoes.length;
  const atual = lib && !pronto && C.missoes[proximaMissao(C)]?.mundo === n;
  const dentro = [
    h('img', { class: 'nh-img', src: `img/ninho-${f}${n % 2 ? '' : 'b'}.webp`, alt: '', width: 132, height: 176, loading: 'lazy' }),
    emblema(m.icone, 'nh-em'),
    h('span', { class: 'nh-placa' }, h('b', {}, `${n}. ${tx({ pt: m.nome_pt, en: m.nome })}`), h('small', {}, tx(m.tema)),
      h('small', { class: 'nh-est' }, SINAL(pronto ? 'visto' : lib ? 'fio' : 'cadeado'), pronto ? L('Pronto', 'Done') : lib ? L(`${atual ? 'Agora' : 'Aberto'} · ${f} de ${m.missoes.length}`, `${atual ? 'Now' : 'Open'} · ${f} of ${m.missoes.length}`) : L(`Abre depois do ${n - 1}`, `Opens after ${n - 1}`)))];
  return h('li', { class: `ninho${lib ? '' : ' travado'}${f === m.missoes.length ? ' completo' : ''}${atual ? ' atual' : ''}`, 'data-mundo': n, style: lugar(LUGAR[n - 1], LUGAR_C[n - 1]) },
    lib ? h('a', { href: `#/mundo/${n}` }, dentro) : h('span', { class: 'nh-in' }, dentro));
}

// ---------- um ninho aberto: a missão do mundo e as quatro faixas a tecer ----------
function telaMundo(n) {
  const m = C.mundos[n - 1];
  if (!m || !mundoLiberado(C, m)) { if (m) aindaFechada(); location.replace('#/'); return; }
  const f = feitasNoMundo(m);
  limpar(raiz).append(h('div', { class: 'pagina-ninho' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('div', { class: 'pn-in' },
      h('div', { class: 'pn-ninho', 'aria-hidden': 'true' }, h('img', { class: 'pn-galho', src: 'img/galho-esq.webp', alt: '', width: 620, height: 90 }), h('img', { src: `img/ninho-${f}${n % 2 ? '' : 'b'}.webp`, alt: '', width: 264, height: 352 }), laco(), emblema(m.icone)),
      h('section', { class: 'folha pn-sobre' },
        h('p', { class: 'kicker' }, `${t('ato', { n: m.ato })} · ${tx(C.atos[m.ato - 1])} · ${t('mundo', { n: m.numero })}`),
        h('h1', { tabindex: '-1' }, tx({ pt: m.nome_pt, en: m.nome }), h('small', {}, tx(m.tema))),
        rico(m.missao, 'p', { class: 'lead' }),
        h('h2', {}, t('vaiSaber')), rico(m.sabe)),
      h('section', { class: 'pn-fio', 'aria-labelledby': 'sum-t' },
        h('h2', { id: 'sum-t' }, t('sumario')),
        h('ol', {}, m.missoes.map((id, i) => {
          const mi = C.missoes[id], sit = situacao(C, id), d = dominio(C, id);
          const acao = t(sit === 'concluida' ? 'jogarDeNovo' : sit === 'emAndamento' ? 'retomar' : 'jogar');
          return h('li', { class: `cap ${sit}${mi.desafio ? ' desafio' : ''}` },
            h('span', { class: 'cap-n', 'aria-hidden': 'true' }, sit === 'concluida' ? '✓' : String(i + 1)),
            retrato(mi.quem || 'weaver', 'mini'),
            h('div', { class: 'cap-tx' },
              h('p', { class: 'cap-tit' }, rico(mi.titulo, 'span'), mi.desafio ? h('span', { class: 'tag' }, t('desafioAto')) : null),
              h('p', { class: 'cap-sit' }, t(sit === 'travada' ? 'nova' : sit), d ? ` · ${t(`nivelLista${d}`)}` : '')),
            sit === 'travada' ? h('span', { class: 'cap-trava' }, L('Depois da anterior', 'After the previous one'))
              : h('a', { class: `btn ${sit === 'concluida' ? 'palha' : 'barro'} mini`, href: `#/missao/${id}`, 'aria-label': `${acao}: ${tx(mi.titulo).replace(/[`*]/g, '')}` }, acao));
        }))))), rodape());
  raiz.querySelector('h1').focus();
}

// ---------- diário: as regras das missões concluídas, no caderno ----------
function telaDiario() {
  const feitas = C.ordem.filter(id => E.estado().missoes[id]?.concluida);
  limpar(raiz).append(h('div', { class: 'pagina-solta' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('article', { class: 'folha caderno' }, h('div', { class: 'cad-cab' }, h('h1', { tabindex: '-1' }, t('diario')), retrato('jao', 'mini')),
      feitas.length ? C.mundos.filter(m => m.missoes.some(id => feitas.includes(id))).map(m => h('section', {},
        h('h2', {}, `${m.numero}. `, `${tx({ pt: m.nome_pt, en: m.nome })} · ${tx(m.tema)}`),
        h('ul', {}, m.missoes.filter(id => feitas.includes(id)).map(id => h('li', {}, rico(C.missoes[id].titulo, 'b'), rico(C.missoes[id].regra, 'span'))))))
        : h('p', {}, L('O caderno está em branco. Cada missão concluída deixa aqui a sua regra.', 'The notebook is blank. Each mission you complete leaves its rule here.')))), rodape());
  raiz.querySelector('h1').focus();
}

// ---------- prática: passos para fazer na própria conta do GitHub, marcados à mão e guardados só no aparelho ----------
const praticaTotal = () => C.pratica.reduce((s, a) => s + a.passos.length, 0);
const praticaFeita = () => C.pratica.reduce((s, a, i) => s + a.passos.filter((_, k) => E.estado().pratica?.[`${i + 1}.${k + 1}`]).length, 0);
// um arquivo para levar à conta de verdade: fechado de início, com botão de copiar
function arquivoPronto([nome, texto]) {
  const copiar = h('button', { type: 'button', class: 'btn palha mini', onclick: async () => {
    try { await navigator.clipboard.writeText(texto); anunciar(copiar.textContent = L('Copiado', 'Copied')); } catch { getSelection().selectAllChildren(pre); }
  } }, L('Copiar', 'Copy'));
  const pre = h('pre', { class: 'cod', tabindex: '0', 'aria-label': nome }, texto);
  return h('details', { class: 'arq-pronto' }, h('summary', {}, L('Arquivo ', 'File '), h('code', {}, nome.split('/').flatMap((p, i, a) => i < a.length - 1 ? [`${p}/`, h('wbr')] : [p]))), h('div', { class: 'acoes' }, copiar), h('div', { class: 'bloco-cod' }, pre));
}
function telaPratica(ato) {
  const conta = h('p', { class: 'pr-conta', role: 'status' });
  const dizerConta = () => { conta.textContent = L(`${praticaFeita()} de ${praticaTotal()} passos feitos`, `${praticaFeita()} of ${praticaTotal()} steps done`); };
  dizerConta();
  limpar(raiz).append(h('div', { class: 'pagina-solta' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('article', { class: 'folha pratica' }, h('h1', { tabindex: '-1' }, L('No GitHub de verdade', 'On the real GitHub')),
      h('p', { class: 'sub' }, L('Aqui dentro nada quebra. Lá fora também dá para começar pequeno: alguns passos por galho, na sua conta. É opcional, não conta para o certificado e as marcas ficam só neste aparelho.', 'Nothing breaks in here. Out there you can start small too: a few steps per branch, on your own account. It\'s optional, doesn\'t count towards the certificate, and the ticks stay on this device.')),
      conta,
      C.pratica.map((a, i) => h('section', { id: `pratica-${i + 1}` },
        h('h2', { tabindex: '-1' }, h('small', {}, `${t('ato', { n: i + 1 })} · ${tx(C.atos[i])}`), tx(a.titulo)),
        h('ul', { class: 'pr-passos' }, a.passos.map(([txt, url], k) => {
          const chave = `${i + 1}.${k + 1}`, idc = `pr-${i + 1}-${k + 1}`;
          const cx = h('input', { type: 'checkbox', id: idc, onchange: () => { const p = E.estado().pratica = E.estado().pratica || {}; if (cx.checked) p[chave] = true; else delete p[chave]; E.salvar(); dizerConta(); } });
          cx.checked = !!E.estado().pratica?.[chave];
          return h('li', {}, cx, h('div', {}, h('label', { for: idc }, rico(txt, 'span')),
            url ? h('a', { href: getLang() === 'en' ? url.replace('/pt/', '/en/') : url, target: '_blank', rel: 'noopener' }, L('Como fazer, na documentação', 'How to, in the docs'), h('span', { class: 'visualmente-oculto' }, L(` do passo ${k + 1} (abre em outra aba)`, ` for step ${k + 1} (opens in a new tab)`))) : null));
        })), i === 3 ? [['.github/workflows/links.yml', WORKFLOW], ['scripts/links.mjs', LINKS_MJS]].map(arquivoPronto) : null)))), rodape());
  const alvo = ato && raiz.querySelector(`#pratica-${ato} h2`);
  (alvo || raiz.querySelector('h1')).focus();
  alvo?.scrollIntoView({ block: 'start' });
}

function telaConquistas() {
  const lista = calcularConquistas(C, E.estado());
  limpar(raiz).append(h('div', { class: 'pagina-solta' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('article', { class: 'folha selos-pag' }, h('h1', { tabindex: '-1' }, t('conquistas')),
      h('p', { class: 'sub' }, L('Selos de barro por coisas que o jogo consegue ver você fazer. Não liberam nada: só celebram.', 'Clay seals for things the game can see you do. They unlock nothing: they just celebrate.')),
      h('ul', { class: 'selos' }, lista.map(c => h('li', { class: `${c.ganha ? 'ganho' : ''}${c.id === 'projeto' ? ' maior' : ''}` }, selo(c, c.ganha),
        h('p', { class: 'selo-nome' }, L(c.nome.pt, c.nome.en)), h('p', { class: 'small' }, L(c.desc.pt, c.desc.en)),
        h('p', { class: 'selo-prog' }, c.ganha ? L('Ganho', 'Earned') : `${c.a}/${c.b}`)))))), rodape());
  raiz.querySelector('h1').focus();
}

// ---------- roteador ----------
function rota() {
  if (!C) return;
  document.querySelectorAll('dialog[open]').forEach(d => { if (!d.classList.contains('ajustes')) return; });
  const [, tela, arg] = (location.hash || '#/').replace(/^#/, '').split('/');
  fecharFoco();
  document.body.classList.remove('na-savana');
  montarTopo();
  document.title = t('titulo');
  if (tela === 'missao') telaMissao(C, raiz, arg);
  else if (tela === 'mundo') telaMundo(+arg);
  else if (tela === 'revisao') telaRevisao(C, raiz);
  else if (tela === 'diagnostico') telaDiagnostico(C, raiz, arg ? +arg : null);
  else if (tela === 'projeto') telaProjeto(C, raiz);
  else if (tela === 'diario') telaDiario();
  else if (tela === 'pratica') telaPratica(arg);
  else if (tela === 'conquistas') telaConquistas();
  else if (tela === 'certificado') { limpar(raiz); telaCertificado(C, raiz); raiz.querySelector('h1')?.focus(); }
  else { telaInicio(); if (rota.vezes++) raiz.querySelector('h1')?.focus(); else scrollTo(0, 0); }
}
rota.vezes = 0;

async function iniciar() {
  E.carregar();
  setLang(idiomaInicial());
  aplicarAjustes();
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', aplicarAjustes);
  try {
    const r = await fetch('conteudo/jogo.json?v=1');
    C = await r.json();
  } catch {
    limpar(raiz).append(h('p', { class: 'erro-carga' }, t('erroCarregar')));
    return;
  }
  addEventListener('hashchange', rota);
  iniciarMetricas();
  rota();
  if (!E.armazenamentoOk()) anunciar(t('semArmazenamento'));
  const aoMudarConta = () => { if (!document.body.classList.contains('em-foco')) rota(); else montarTopo(); };
  // Chegou progresso da conta ou de outra aba: a tela não é refeita por baixo de quem está respondendo, escrevendo ou navegando nela.
  let quem = usuario()?.id;
  const semAtrapalhar = () => {
    const trocou = quem !== usuario()?.id, foco = document.activeElement, campos = 'input, textarea, select, [contenteditable="true"]';
    quem = usuario()?.id;
    const ocupada = raiz.contains(foco) && (trocou ? foco.matches(campos) : foco !== raiz && !foco.matches('h1'));
    if (ocupada || (!trocou && (!telaDeConsulta() || raiz.querySelector('input[type="text"], textarea, [contenteditable="true"]')))) { montarTopo(); return; }
    const y = scrollY; aoMudarConta(); if (!trocou) scrollTo(0, y);
  };
  E.quandoVierDeFora(() => { aplicarAjustes(); semAtrapalhar(); });
  iniciarConta(semAtrapalhar);
}
iniciar();
