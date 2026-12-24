// Weaver.hub: o repositório de verdade por trás da mesa de trabalho. Nada daqui sai do navegador.
// É um Git em miniatura, sem tela: arquivos, commits com pai, ramos, diff por linha, junção em três vias (com conflito),
// issues, propostas (pull requests), revisões, checks que leem os arquivos de fato, regras da main, publicação e release.
// Tudo é determinístico: a mesma sequência de ações dá sempre o mesmo resultado (testes/repo.test.mjs confere).

const clone = o => JSON.parse(JSON.stringify(o));
const linhas = t => (t === '' || t == null ? [] : String(t).replace(/\n$/, '').split('\n'));

// ---------- diff por linha (maior subsequência comum) ----------
function lcs(a, b) {
  const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const pares = [];
  for (let i = 0, j = 0; i < n && j < m;) { if (a[i] === b[j]) { pares.push([i, j]); i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  return pares;
}
// Devolve [{ s: ' ' | '-' | '+', t, a, b }] com o número da linha antiga (a) e da nova (b)
export function diff(antes, depois) {
  const a = linhas(antes), b = linhas(depois), out = [];
  let i = 0, j = 0;
  for (const [x, y] of [...lcs(a, b), [a.length, b.length]]) {
    while (i < x) { out.push({ s: '-', t: a[i], a: i + 1 }); i++; }
    while (j < y) { out.push({ s: '+', t: b[j], b: j + 1 }); j++; }
    if (i < a.length && j < b.length) { out.push({ s: ' ', t: a[i], a: i + 1, b: j + 1 }); i++; j++; }
  }
  return out;
}

// ---------- junção em três vias, por linha ----------
export const MARCA = { nossa: '<<<<<<<', meio: '=======', deles: '>>>>>>>' };
export function juntarTexto(base, nossa, deles, rotNossa = 'main', rotDeles = 'proposta') {
  if (nossa === deles) return { texto: nossa, conflito: false };
  if (base === nossa) return { texto: deles, conflito: false };
  if (base === deles) return { texto: nossa, conflito: false };
  const o = linhas(base), a = linhas(nossa), b = linhas(deles);
  const ma = new Map(lcs(o, a)), mb = new Map(lcs(o, b));
  const out = []; let conflito = false, io = 0, ia = 0, ib = 0;
  while (io <= o.length) {
    // próxima linha da base que continua nos dois lados
    let k = io;
    while (k < o.length && !(ma.has(k) && mb.has(k))) k++;
    const fa = k < o.length ? ma.get(k) : a.length, fb = k < o.length ? mb.get(k) : b.length;
    const po = o.slice(io, k), pa = a.slice(ia, fa), pb = b.slice(ib, fb);
    const j = x => x.join('\n');
    if (j(pa) === j(pb)) out.push(...pa);
    else if (j(pa) === j(po)) out.push(...pb);
    else if (j(pb) === j(po)) out.push(...pa);
    else { conflito = true; out.push(`${MARCA.nossa} ${rotNossa}`, ...pa, MARCA.meio, ...pb, `${MARCA.deles} ${rotDeles}`); }
    if (k >= o.length) break;
    out.push(o[k]); io = k + 1; ia = fa + 1; ib = fb + 1;
  }
  return { texto: out.join('\n') + '\n', conflito };
}
export const temMarca = t => /^(<{7}|={7}|>{7})/m.test(t || '');

// ---------- estado ----------
// inicio: { arquivos, historico: [{ msg, autor, arq: {caminho: texto | null}, dias }], ramos: { nome: [commits] }, issues, prs, regras, ... }
export function criar(inicio = {}) {
  const R = {
    nome: inicio.nome || 'guia-do-bairro', eu: 'voce', commits: {}, ramos: {}, ramo: 'main', mesa: clone(inicio.mesa || {}), seq: 0,
    issues: clone(inicio.issues || []).map(i => ({ ...i, antiga: true })), prs: [], regras: { prObrigatorio: false, aprovacoes: 0, checks: false, ...(inicio.regras || {}) },
    paginas: { ligado: false, ramo: null, publicado: null, ...(inicio.paginas || {}) }, chaves: clone(inicio.chaves || []), cofre: clone(inicio.cofre || []),
    releases: clone(inicio.releases || []).map(r => ({ ...r, antiga: true })), original: inicio.original ? { ...inicio.original } : null, fatos: {}, conflito: null, avisos: [],
  };
  let pai = null;
  for (const c of inicio.historico || []) pai = novoCommit(R, { ...c, pais: pai ? [pai] : [], base: pai });
  R.ramos.main = pai;
  if (inicio.semMain) { R.ramos.main = null; }
  R.criado = !inicio.semRepo; R.publico = !inicio.semRepo;
  R.etiquetas = clone(inicio.etiquetas || []); R.equipe = clone(inicio.equipe || []); R.marcos = clone(inicio.marcos || []);
  for (const [nome, r] of Object.entries(inicio.ramos || {})) {
    let p = r.de ? achar(R, r.de) : R.ramos.main;
    for (const c of r.commits || []) p = novoCommit(R, { ...c, pais: p ? [p] : [], base: p });
    R.ramos[nome] = p;
  }
  // commits que entraram na main depois que os ramos nasceram
  for (const c of inicio.depois || []) R.ramos.main = novoCommit(R, { ...c, pais: [R.ramos.main], base: R.ramos.main });
  for (const p of inicio.prs || []) R.prs.push({ corpo: '', para: 'main', estado: 'aberto', autor: 'chico', revisoes: [], comentarios: [], ...clone(p), antiga: true });
  if (inicio.ramo) R.ramo = inicio.ramo;
  return R;
}
const HEX = '0123456789abcdef';
function novoCommit(R, { msg, autor = 'voce', arq = {}, pais = [], base = null, dias = 0, tag }) {
  R.seq++;
  // identificador curto parecido com o do Git: muda se muda qualquer coisa do commit
  let h = 2166136261;
  for (const ch of JSON.stringify([msg, autor, arq, pais, R.seq])) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  let id = ''; for (let i = 0; i < 7; i++) { id += HEX[h % 16]; h = (Math.imul(h, 48271) + 11) >>> 0; }
  while (R.commits[id]) id = id.slice(1) + HEX[R.seq % 16];
  const antes = base ? R.commits[base].arq : {};
  const todos = { ...antes, ...clone(arq) };
  for (const k of Object.keys(todos)) if (todos[k] == null) delete todos[k];
  R.commits[id] = { id, msg, autor, pais, arq: todos, dias, n: R.seq, ...(tag ? { tag } : {}) };
  return id;
}
function achar(R, tag) { return Object.values(R.commits).find(c => c.tag === tag || c.id === tag)?.id ?? null; }

export const ponta = (R, ramo) => R.ramos[ramo] ? R.commits[R.ramos[ramo]] : null;
export const arquivosDe = (R, ramo) => ponta(R, ramo)?.arq || {};
// O que está na mesa: a última versão do ramo mais as edições ainda não guardadas
export function naMesa(R) { const x = { ...arquivosDe(R, R.ramo), ...R.mesa }; for (const k of Object.keys(x)) if (x[k] == null) delete x[k]; return x; }
export function historico(R, ramo) {
  const vis = new Set(), fila = [R.ramos[ramo]].filter(Boolean);
  while (fila.length) { const id = fila.pop(); if (vis.has(id)) continue; vis.add(id); fila.push(...R.commits[id].pais); }
  return [...vis].map(i => R.commits[i]).sort((a, b) => b.n - a.n);
}
export function mudancas(R, id) {
  const c = R.commits[id], p = c.pais[0] ? R.commits[c.pais[0]].arq : {};
  return comparar(p, c.arq);
}
export function comparar(antes, depois) {
  return [...new Set([...Object.keys(antes), ...Object.keys(depois)])].sort().filter(k => antes[k] !== depois[k]).map(k => ({ arq: k, linhas: diff(antes[k] ?? '', depois[k] ?? ''), novo: !(k in antes), saiu: !(k in depois) }));
}
// Ancestral comum mais recente de dois ramos: a "base" da comparação
export function baseComum(R, a, b) {
  const h = new Set(historico(R, a).map(c => c.id));
  return historico(R, b).find(c => h.has(c.id)) || null;
}
export function diffPR(R, pr) {
  if (pr.fotografia) return comparar(pr.fotografia.antes, pr.fotografia.depois);
  const b = baseComum(R, pr.para, pr.de);
  return comparar(b?.arq || {}, arquivosDe(R, pr.de));
}
export function commitsPR(R, pr) {
  const h = new Set(historico(R, pr.para).map(c => c.id));
  return historico(R, pr.de).filter(c => !h.has(c.id));
}
export const atrasado = (R, pr) => { const h = new Set(historico(R, pr.de).map(c => c.id)); return historico(R, pr.para).filter(c => !h.has(c.id)).length; };
export function conflitosPR(R, pr) {
  const b = baseComum(R, pr.para, pr.de)?.arq || {}, n = arquivosDe(R, pr.para), d = arquivosDe(R, pr.de);
  return Object.keys({ ...n, ...d }).filter(k => k in n && k in d && juntarTexto(b[k] ?? '', n[k], d[k]).conflito);
}
function juntarArvores(R, idNossa, idDeles, base, rN, rD) {
  const n = R.commits[idNossa].arq, d = R.commits[idDeles].arq, b = base?.arq || {}, out = {}, conf = [];
  for (const k of new Set([...Object.keys(n), ...Object.keys(d)])) {
    if (n[k] === d[k]) { out[k] = n[k]; continue; }
    if (!(k in n)) { out[k] = k in b && b[k] === d[k] ? null : d[k]; continue; }
    if (!(k in d)) { out[k] = k in b && b[k] === n[k] ? null : n[k]; continue; }
    const j = juntarTexto(b[k] ?? '', n[k], d[k], rN, rD);
    out[k] = j.texto; if (j.conflito) conf.push(k);
  }
  return { arq: out, conf };
}

// ---------- mensagens: regras que dá para conferir ----------
const VAGAS = /^(update|updates|updated|ajustes?|ajuste final|altera[cç][aã]o|altera[cç][oõ]es|mudan[cç]as?|changes?|corre[cç][aã]o|corre[cç][oõ]es|fix|fixes|fixed|coisas?|stuff|things|final|teste?|test|testing|wip|asdf.*|novo|nova|new|v\d+|commit|oi|ok|pronto|done|arquivo|file|vers[aã]o( final)?|agora vai|melhorias?|improvements?)[.! ]*$/i;
export function avaliarMensagem(msg) {
  const m = String(msg || '').trim(), t = m.split('\n')[0].trim();
  if (!t) return 'vazia';
  if (VAGAS.test(t)) return 'vaga';
  if (t.length > 72) return 'longa';
  const ps = t.split(/\s+/);
  if (ps.length < 3 || ps.filter(p => p.length > 2).length < 2) return 'curta';
  return null;
}
export const fecha = txt => [...String(txt || '').matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?):?\s+#(\d+)/gi)].map(m => +m[1]);

// ---------- checks: leem os arquivos de verdade ----------
export const CHAVE = /\b(?:tecela_live|weaver_live)_[A-Za-z0-9]{8,}\b/;
export function linksQuebrados(arqs) {
  const fora = [];
  for (const [k, txt] of Object.entries(arqs)) {
    if (!/\.(md|html)$/.test(k)) continue;
    const pasta = k.includes('/') ? k.slice(0, k.lastIndexOf('/') + 1) : '';
    const semCodigo = String(txt).replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
    const alvos = [...semCodigo.matchAll(/!?\[[^\]]*\]\(([^)\s]+)[^)]*\)/g), ...semCodigo.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
    for (const a of alvos) {
      if (/^(https?:|mailto:|#)/.test(a)) continue;
      const lim = a.replace(/[#?].*$/, '');
      if (lim.startsWith('/')) { fora.push({ arq: k, alvo: a, raiz: true }); continue; }
      const partes = [];
      for (const p of (pasta + lim).split('/')) { if (p === '..') partes.pop(); else if (p && p !== '.') partes.push(p); }
      const alvo = partes.join('/');
      if (!(alvo in arqs) && !((alvo ? alvo + '/' : '') + 'index.html' in arqs)) fora.push({ arq: k, alvo: a });
    }
  }
  return fora;
}
export function achaChave(arqs) { return Object.entries(arqs).filter(([, t]) => CHAVE.test(t)).map(([k]) => k); }
export function rodarChecks(arqs) {
  const l = linksQuebrados(arqs), s = achaChave(arqs), m = Object.keys(arqs).filter(k => temMarca(arqs[k]));
  return [
    { id: 'links', ok: !l.length, det: l.map(x => `${x.arq} → ${x.alvo}`) },
    { id: 'segredos', ok: !s.length, det: s },
    { id: 'marcas', ok: !m.length, det: m },
  ];
}
export const checksPR = (R, pr) => rodarChecks(pr.fotografia ? pr.fotografia.depois : arquivosDe(R, pr.de));

// ---------- por que uma proposta não entra (o mesmo que o painel mostra) ----------
export function impedimentos(R, pr) {
  const x = [];
  if (pr.estado === 'rascunho') x.push('rascunho');
  if (conflitosPR(R, pr).length) x.push('conflito');
  if (R.regras.checks && checksPR(R, pr).some(c => !c.ok)) x.push('checks');
  const ultima = {};
  pr.revisoes.forEach(r => { if (r.tipo !== 'comentar') ultima[r.quem] = r.tipo; });
  if (Object.values(ultima).includes('pedir')) x.push('mudancas');
  // quem escreveu a proposta não conta como aprovação
  if (Object.entries(ultima).filter(([q, tp]) => tp === 'aprovar' && q !== pr.autor).length < R.regras.aprovacoes) x.push('aprovacao');
  return x;
}

// ---------- ações ----------
// agir(R, acao) muda R e devolve { ok, motivo }. O motivo é uma chave de texto (mesa.js traduz).
export function agir(R, a) {
  const nao = (motivo, dados) => ({ ok: false, motivo, dados });
  const pr = a.pr != null ? R.prs.find(p => p.n === a.pr) : null;
  switch (a.tipo) {
    case 'criarRepo': {
      if (R.criado) return nao('repoExiste');
      const nome = String(a.nome || '').trim();
      if (!/^[A-Za-z0-9._-]+$/.test(nome)) return nao('repoNome');
      if (a.publico == null) return nao('repoVisivel');
      R.nome = nome; R.publico = !!a.publico; R.criado = true; R.fatos.criou = ++R.seq;
      if (a.leiame) R.ramos.main = novoCommit(R, { msg: 'Initial commit', arq: { 'README.md': `# ${nome}\n` } });
      return { ok: true };
    }
    case 'editar': {
      const atual = arquivosDe(R, R.ramo)[a.arq];
      if (!a.arq || !/^[\w.\-/]+$/.test(a.arq) || /^\/|\/$|\/\//.test(a.arq)) return nao('nomeArquivo');
      if ((atual ?? null) === (a.texto ?? null)) delete R.mesa[a.arq]; else R.mesa[a.arq] = a.texto;
      return { ok: true };
    }
    case 'descartar': delete R.mesa[a.arq]; return { ok: true };
    case 'commit': {
      const arqs = (a.arquivos || Object.keys(R.mesa)).filter(k => k in R.mesa);
      if (!arqs.length) return nao('nadaNaMesa');
      const m = avaliarMensagem(a.msg);
      if (m) return nao(`msg_${m}`);
      if (R.ramo === 'main' && R.regras.prObrigatorio) return nao('mainProtegida');
      const p = R.ramos[R.ramo];
      const id = novoCommit(R, { msg: a.msg.trim(), arq: Object.fromEntries(arqs.map(k => [k, R.mesa[k]])), pais: p ? [p] : [], base: p });
      R.ramos[R.ramo] = id;
      if (R.ramo === 'main') R.fatos.commitNaMain = (R.fatos.commitNaMain || 0) + 1;
      arqs.forEach(k => delete R.mesa[k]);
      depoisDeMudar(R, R.ramo);
      return { ok: true, id };
    }
    case 'reverter': {
      const c = R.commits[a.commit];
      if (!c || !c.pais.length) return nao('semPai');
      if (Object.keys(R.mesa).length) return nao('mesaSuja');
      if (R.ramo === 'main' && R.regras.prObrigatorio) return nao('mainProtegida');
      const pai = R.commits[c.pais[0]].arq, agora = arquivosDe(R, R.ramo), novo = {};
      for (const k of new Set([...Object.keys(pai), ...Object.keys(c.arq)])) {
        if (pai[k] === c.arq[k]) continue;
        if (!(k in pai)) { novo[k] = null; continue; }
        const j = juntarTexto(c.arq[k] ?? '', agora[k] ?? '', pai[k]);
        if (j.conflito) return nao('reverterConflito');
        novo[k] = j.texto;
      }
      const p = R.ramos[R.ramo];
      R.ramos[R.ramo] = novoCommit(R, { msg: `Revert "${c.msg.split('\n')[0]}"`, arq: novo, pais: [p], base: p });
      R.commits[R.ramos[R.ramo]].reverte = c.id;
      depoisDeMudar(R, R.ramo);
      return { ok: true };
    }
    case 'ramo': {
      const nome = String(a.nome || '').trim();
      if (!nome) return nao('ramoVazio');
      if (!/^[A-Za-z0-9][\w\-/.]*[A-Za-z0-9]$/.test(nome)) return nao('ramoNome');
      if (nome in R.ramos) return nao('ramoExiste');
      if (!R.ramos[a.de || R.ramo]) return nao('semCommit');
      R.ramos[nome] = R.ramos[a.de || R.ramo]; R.ramo = nome;   // as edições da mesa vão junto, como no Git
      return { ok: true };
    }
    case 'trocar': {
      if (!(a.ramo in R.ramos)) return nao('ramoNome');
      // como no Git: as edições vão junto se o arquivo é igual nas duas branches; se não é, seriam perdidas
      const la = arquivosDe(R, a.ramo), ca = arquivosDe(R, R.ramo);
      if (Object.keys(R.mesa).some(k => la[k] !== ca[k])) return nao('mesaSuja');
      R.ramo = a.ramo; return { ok: true };
    }
    case 'abrirPR': {
      const de = a.de || R.ramo, para = a.para || 'main';
      if (de === para) return nao('mesmoRamo');
      if (R.prs.some(p => p.de === de && /aberto|rascunho/.test(p.estado))) return nao('prExiste');
      if (!commitsPR(R, { de, para }).length) return nao('semDiferenca');
      const m = avaliarMensagem(a.titulo); if (m) return nao(`msg_${m}`);
      const n = Math.max(0, ...R.issues.map(i => i.n), ...R.prs.map(p => p.n)) + 1;
      R.prs.push({ n, titulo: a.titulo.trim(), corpo: a.corpo || '', de, para, estado: a.rascunho ? 'rascunho' : 'aberto', autor: 'voce', revisoes: [], comentarios: [] });
      return { ok: true, n };
    }
    case 'pronto': if (pr?.estado !== 'rascunho') return nao('prFechada'); pr.estado = 'aberto'; return { ok: true };
    case 'editarPR': { if (!pr) return nao('prFechada'); const m = avaliarMensagem(a.titulo); if (m) return nao(`msg_${m}`); pr.titulo = a.titulo.trim(); pr.corpo = a.corpo || ''; return { ok: true }; }
    case 'comentar': {
      if (!pr || !/aberto|rascunho/.test(pr.estado)) return nao('prFechada');
      if (String(a.texto || '').trim().length < 12) return nao('comentarioCurto');
      pr.comentarios.push({ quem: 'voce', arq: a.arq, linha: a.linha, alvo: a.alvo, texto: a.texto.trim(), resolvido: false });
      return { ok: true };
    }
    case 'resolver': { const c = pr?.comentarios[a.i]; if (!c) return nao('prFechada'); c.resolvido = true; return { ok: true }; }
    case 'revisar': {
      if (!pr || pr.estado !== 'aberto') return nao(pr?.estado === 'rascunho' ? 'rascunho' : 'prFechada');
      if (pr.autor === 'voce' && a.veredito !== 'comentar') return nao('propriaProposta');
      if (String(a.texto || '').trim().length < 12) return nao('revisaoCurta');
      if (a.veredito === 'aprovar' && checksPR(R, pr).some(c => !c.ok)) R.fatos.aprovouVermelho = true;
      pr.revisoes.push({ quem: 'voce', tipo: a.veredito, texto: a.texto.trim() });
      (pr.vereditos = pr.vereditos || []).push(a.veredito);
      return { ok: true };
    }
    case 'atualizarRamo': {   // traz a main para dentro do ramo da proposta
      if (!pr) return nao('prFechada');
      if (Object.keys(R.mesa).length) return nao('mesaSuja');
      const base = baseComum(R, pr.para, pr.de), nossa = R.ramos[pr.de], deles = R.ramos[pr.para];
      if (!atrasado(R, pr)) return nao('emDia');
      const j = juntarArvores(R, nossa, deles, base, pr.de, pr.para);
      if (j.conf.length) { R.conflito = { pr: pr.n, arquivos: j.conf, textos: Object.fromEntries(j.conf.map(k => [k, j.arq[k]])), resto: j.arq }; return { ok: true, conflito: true }; }
      R.ramos[pr.de] = novoCommit(R, { msg: `Merge branch '${pr.para}' into ${pr.de}`, arq: j.arq, pais: [nossa, deles], base: nossa });
      R.fatos.atualizou = true;
      depoisDeMudar(R, pr.de);
      return { ok: true };
    }
    case 'resolverConflito': {
      const c = R.conflito; if (!c) return nao('prFechada');
      const p = R.prs.find(x => x.n === c.pr);
      for (const k of c.arquivos) if (temMarca(a.textos[k])) return nao('sobrouMarca');
      const nossa = R.ramos[p.de], deles = R.ramos[p.para];
      R.ramos[p.de] = novoCommit(R, { msg: `Merge branch '${p.para}' into ${p.de}`, arq: { ...c.resto, ...a.textos }, pais: [nossa, deles], base: nossa });
      R.conflito = null; R.fatos.resolveuConflito = true; R.fatos.atualizou = true;
      depoisDeMudar(R, p.de);
      return { ok: true };
    }
    case 'cancelarConflito': R.conflito = null; return { ok: true };
    case 'integrar': {
      if (!pr || !/aberto|rascunho/.test(pr.estado)) return nao('prFechada');
      const imp = impedimentos(R, pr); if (imp.length) return nao(`imp_${imp[0]}`);
      if (checksPR(R, pr).some(c => !c.ok)) R.fatos.integrouVermelho = true;
      const base = baseComum(R, pr.para, pr.de), nossa = R.ramos[pr.para], deles = R.ramos[pr.de];
      pr.fotografia = { antes: base?.arq || {}, depois: arquivosDe(R, pr.de) };
      pr.commitsFinais = commitsPR(R, { de: pr.de, para: pr.para }).length;
      const { arq } = juntarArvores(R, nossa, deles, base, pr.para, pr.de);
      const modo = a.modo || 'merge';
      if (modo === 'squash') R.ramos[pr.para] = novoCommit(R, { msg: `${pr.titulo} (#${pr.n})`, autor: pr.autor, arq, pais: [nossa], base: nossa });
      else R.ramos[pr.para] = novoCommit(R, { msg: `Merge pull request #${pr.n}: ${pr.titulo}`, arq, pais: [nossa, deles], base: nossa });
      pr.estado = 'integrado'; pr.modo = modo;
      for (const n of fecha(pr.corpo)) { const i = R.issues.find(x => x.n === n); if (i) { i.aberta = false; i.razao = 'feita'; i.por = pr.n; } }
      R.fatos.integrou = (R.fatos.integrou || 0) + 1;
      (R.fatos.ordem = R.fatos.ordem || []).push(pr.n);
      return { ok: true };
    }
    case 'fecharPR': if (!pr) return nao('prFechada'); pr.estado = 'fechado'; return { ok: true };
    case 'issue': {
      const m = avaliarMensagem(a.titulo); if (m) return nao(`msg_${m}`);
      const n = Math.max(0, ...R.issues.map(i => i.n), ...R.prs.map(p => p.n)) + 1;
      R.issues.push({ n, titulo: a.titulo.trim(), corpo: a.corpo || '', aberta: true, autor: 'voce', rotulos: a.rotulos || [] });
      return { ok: true, n };
    }
    case 'fecharIssue': {
      const i = R.issues.find(x => x.n === a.n); if (!i) return nao('prFechada');
      if (a.razao === 'duplicada' && !R.issues.some(x => x.n === a.original && x.n !== a.n)) return nao('faltaOriginal');
      i.aberta = false; i.razao = a.razao; if (a.razao === 'duplicada') i.original = a.original;
      return { ok: true };
    }
    // organizar: etiquetas (liga e desliga), responsável e marco
    case 'etiquetar': {
      const i = R.issues.find(x => x.n === a.n); if (!i || !R.etiquetas.includes(a.rotulo)) return nao('prFechada');
      const s = new Set(i.rotulos || []); a.tirar ? s.delete(a.rotulo) : s.add(a.rotulo); i.rotulos = R.etiquetas.filter(e => s.has(e)); return { ok: true };
    }
    case 'atribuir': { const i = R.issues.find(x => x.n === a.n); if (!i || (a.quem && !R.equipe.includes(a.quem))) return nao('prFechada'); i.responsavel = a.quem || null; return { ok: true }; }
    case 'marcar': { const i = R.issues.find(x => x.n === a.n); if (!i || (a.marco && !R.marcos.includes(a.marco))) return nao('prFechada'); i.marco = a.marco || null; return { ok: true }; }
    case 'reabrirIssue': { const i = R.issues.find(x => x.n === a.n); if (!i || i.aberta !== false) return nao('prFechada'); i.aberta = true; delete i.razao; return { ok: true }; }
    case 'comentarIssue': {
      const i = R.issues.find(x => x.n === a.n); if (!i) return nao('prFechada');
      if (String(a.texto || '').trim().length < 12) return nao('comentarioCurto');
      (i.conversa = i.conversa || []).push({ quem: 'voce', texto: a.texto.trim() }); return { ok: true };
    }
    // quem escreveu a proposta avisa que ajustou e quer outra leitura
    case 'pedirRevisao': {
      if (!pr || pr.estado !== 'aberto') return nao('prFechada');
      if (!pr.revisoes.some(r => r.tipo === 'pedir')) return nao('semRevisao');
      pr.repedida = true; return { ok: true };
    }
    case 'regras': R.regras = { ...R.regras, ...a.regras }; return { ok: true };
    case 'revogar': { const c = R.chaves.find(x => x.id === a.id); if (!c) return nao('prFechada'); c.revogada = true; R.fatos.revogouEm = ++R.seq; return { ok: true }; }
    case 'guardarNoCofre': {
      const c = R.chaves.find(x => x.id === a.id); if (c && !c.revogada) return nao('chaveAindaVale');
      if (!R.cofre.includes(a.nome)) R.cofre.push(a.nome); return { ok: true };
    }
    case 'publicar': {
      const ar = arquivosDe(R, a.ramo || 'main');
      if (!('index.html' in ar)) return nao('semIndex');
      R.paginas = { ligado: true, ramo: a.ramo || 'main', publicado: { ...ar } }; R.fatos.publicou = (R.fatos.publicou || 0) + 1;
      return { ok: true };
    }
    case 'release': {
      const v = String(a.versao || '').trim();
      if (!/^v?\d+\.\d+\.\d+$/.test(v)) return nao('versao');
      if (R.releases.some(r => r.versao === v)) return nao('versaoExiste');
      if (String(a.notas || '').trim().length < 20) return nao('notasCurtas');
      R.releases.push({ versao: v, notas: a.notas.trim(), commit: R.ramos.main }); return { ok: true };
    }
    case 'sincronizar': {   // traz para a main do fork o que mudou no projeto original
      if (!R.original) return nao('emDia');
      if (R.original.trazido) return nao('emDia');
      for (const c of R.original.novos) R.ramos.main = novoCommit(R, { ...c, pais: [R.ramos.main], base: R.ramos.main });
      R.original.trazido = true; return { ok: true };
    }
    default: return nao('desconhecida');
  }
}
// Commit novo num ramo com proposta aberta: aprovações antigas valiam para outro código
function depoisDeMudar(R, ramo) {
  for (const p of R.prs) if (p.de === ramo && p.estado === 'aberto') p.revisoes = p.revisoes.filter(r => r.tipo !== 'aprovar');
}

// ---------- colegas: respondem ao que a pessoa faz, sempre do mesmo jeito ----------
// eventos: [{ id, quando: <teste>, faz: [ { tipo:'commit', ramo, autor, msg, arq } | { tipo:'revisao', pr, quem, veredito, texto } | { tipo:'resolverTudo', pr } ], diz }]
export function reagir(R, eventos = []) {
  const ditos = [];
  R.fatos.eventos = R.fatos.eventos || [];
  for (const ev of eventos) {
    if (R.fatos.eventos.includes(ev.id) || !testar(R, ev.quando)) continue;
    R.fatos.eventos.push(ev.id);
    for (const f of ev.faz || []) {
      const alvo = f.pr === 'meu' ? R.prs.find(p => p.autor === 'voce' && /aberto/.test(p.estado)) : R.prs.find(p => p.n === f.pr);
      if (f.tipo === 'commit') {
        const nome = f.ramo || alvo?.de, p = R.ramos[nome];
        const arq = {};
        for (const [k, v] of Object.entries(f.arq || {})) arq[k] = v;
        for (const [k, trocas] of Object.entries(f.troca || {})) { let s = arquivosDe(R, nome)[k] || ''; for (const [x, y] of trocas) s = s.replace(new RegExp(x), y); arq[k] = s; }
        R.ramos[nome] = novoCommit(R, { msg: f.msg, autor: f.autor || 'chico', arq, pais: [p], base: p });
        depoisDeMudar(R, nome);
      } else if (f.tipo === 'revisao' && alvo) alvo.revisoes.push({ quem: f.quem || 'jao', tipo: f.veredito, texto: f.texto });
      else if (f.tipo === 'resolverTudo' && alvo) alvo.comentarios.forEach(c => { c.resolvido = true; });
      else if (f.tipo === 'fato') R.fatos[f.nome] = true;
      else if (f.tipo === 'comentario' && alvo) alvo.comentarios.push({ quem: f.quem || 'jao', arq: f.arq, texto: f.texto, resolvido: false });
    }
    if (ev.diz) ditos.push(ev.diz);
  }
  return ditos;
}

// ---------- testes: a linguagem dos objetivos (JSON) ----------
// Um teste é uma lista [nome, ...argumentos]; ["e", t1, t2], ["ou", ...] e ["nao", t] combinam.
const alvoPR = (R, q) => q === 'meu' ? R.prs.filter(p => p.autor === 'voce').slice(-1)[0] : R.prs.find(p => p.n === q);
const re = s => new RegExp(s, 'i');
export function testar(R, q) {
  const [nome, ...x] = q;
  switch (nome) {
    case 'e': return x.every(k => testar(R, k));
    case 'ou': return x.some(k => testar(R, k));
    case 'nao': return !testar(R, x[0]);
    case 'fato': return x.length > 1 ? (R.fatos[x[0]] || 0) >= x[1] : !!R.fatos[x[0]];
    case 'commits': return historico(R, x[0]).length >= x[1];
    case 'meusCommits': return Object.values(R.commits).filter(c => c.autor === 'voce' && c.pais.length < 2 && !c.reverte && (!x[1] || historico(R, x[1]).some(k => k.id === c.id))).length >= x[0];
    case 'existe': return x[1] in arquivosDe(R, x[0]);
    case 'tem': return re(x[2]).test(arquivosDe(R, x[0])[x[1]] || '');
    case 'temAqui': return re(x[1]).test(arquivosDe(R, R.ramo)[x[0]] || '');
    case 'temNoPr': { const p = alvoPR(R, x[0]); return !!p && re(x[2]).test((p.fotografia ? p.fotografia.depois : arquivosDe(R, p.de))[x[1]] || ''); }
    case 'emOutroRamo': return Object.keys(R.ramos).some(n => n !== 'main' && !R.prs.some(p => p.de === n) && re(x[1]).test(arquivosDe(R, n)[x[0]] || '') && (!x[2] || re(x[3]).test(arquivosDe(R, n)[x[2]] || '')));
    case 'algumArquivo': return Object.entries(arquivosDe(R, x[0])).some(([k, t]) => re(x[2] || '').test(k) && re(x[1]).test(t));
    case 'inicioLiga': return Object.entries(arquivosDe(R, 'main')).some(([k, t]) => k !== 'index.html' && re(x[0]).test(t) && (arquivosDe(R, 'main')['index.html'] || '').includes(`"${k}"`));
    case 'historicoSem': return !historico(R, x[0]).some(c => x[1] in c.arq);
    case 'mesaTem': return re(x[1]).test(naMesa(R)[x[0]] || '');
    case 'mesaLimpa': return !Object.keys(R.mesa).length;
    case 'commitSo': return historico(R, x[0]).some(c => { const m = c.autor === 'voce' ? mudancas(R, c.id).map(k => k.arq) : []; return m.length === x[1].length && x[1].every(k => m.includes(k)); });
    case 'separados': return !historico(R, x[0]).some(c => { const m = c.autor === 'voce' && c.pais.length < 2 ? mudancas(R, c.id).map(k => k.arq) : []; return x[1].every(k => m.includes(k)); });
    case 'revertido': return historico(R, 'main').some(c => c.reverte && R.commits[c.reverte].tag === x[0]);
    case 'ramoCriado': return Object.keys(R.ramos).length > x[0];
    case 'estouFora': return R.ramo !== 'main';
    case 'pr': { const p = alvoPR(R, x[0]); return !!p && (!x[1] || p.estado === x[1]); }
    case 'prFecha': { const p = alvoPR(R, x[0]); return !!p && fecha(p.corpo).includes(x[1]); }
    case 'prCorpo': { const p = alvoPR(R, x[0]); return !!p && re(x[1]).test(p.corpo); }
    case 'prExplica': { const p = alvoPR(R, x[0]); return !!p && p.corpo.replace(/#\d+/g, '').trim().length >= x[1]; }
    case 'prArquivos': { const p = alvoPR(R, x[0]); if (!p) return false; const m = diffPR(R, p).map(k => k.arq); return m.length > 0 && m.every(k => x[1].includes(k)); }
    case 'checksOk': { const p = alvoPR(R, x[0]); return !!p && checksPR(R, p).every(c => c.ok); }
    case 'mainOk': return rodarChecks(arquivosDe(R, 'main')).every(c => c.ok);
    case 'semConflito': { const p = alvoPR(R, x[0]); return !!p && (p.estado === 'integrado' || !conflitosPR(R, p).length); }
    case 'emDia': { const p = alvoPR(R, x[0]); return !!p && (p.estado === 'integrado' || !atrasado(R, p)); }
    case 'revisei': { const p = alvoPR(R, x[0]); return !!p?.vereditos?.includes(x[1]); }
    case 'comentei': { const p = alvoPR(R, x[0]); return !!p && p.comentarios.some(c => c.quem === 'voce' && re(x[1]).test(c.alvo || '')); }
    case 'comenteiLinha': { const p = alvoPR(R, x[0]); return !!p && p.comentarios.some(c => c.quem === 'voce' && re(x[1]).test(c.alvo || '') && re(x[2]).test(c.texto.replace(/’/g, "'"))); }
    case 'comenteiTexto': { const p = alvoPR(R, x[0]); return !!p && p.comentarios.some(c => c.quem === 'voce' && re(x[1]).test(c.texto)); }
    case 'prNovo': return R.prs.filter(p => p.autor === 'voce' && !p.antiga).length >= x[0];
    case 'prFechouMinhaIssue': return R.issues.some(i => !i.antiga && i.autor === 'voce' && i.por != null);
    case 'issueFechada': { const i = R.issues.find(k => k.n === x[0]); return !!i && !i.aberta && (!x[1] || i.razao === x[1]) && (!x[2] || i.original === x[2]); }
    case 'repo': return re(x[0]).test(R.nome);
    case 'publico': return !!R.criado && !!R.publico;
    case 'rotulos': { const i = R.issues.find(k => k.n === x[0]), r = i?.rotulos || []; return r.length === x[1].length && x[1].every(k => r.includes(k)); }
    case 'responsavel': return (R.issues.find(k => k.n === x[0])?.responsavel || null) === (x[1] || null);
    case 'marco': return (R.issues.find(k => k.n === x[0])?.marco || null) === (x[1] || null);
    case 'issueAberta': return R.issues.some(k => k.n === x[0] && k.aberta !== false);
    case 'comenteiIssue': return !!R.issues.find(k => k.n === x[0])?.conversa?.some(c => c.quem === 'voce' && new RegExp(x[1], x[2] === 'caixa' ? '' : 'i').test(c.texto));
    case 'conversei': { const p = alvoPR(R, x[0]); return !!p && p.comentarios.some(c => c.quem === 'voce' && c.arq == null && re(x[1]).test(c.texto)); }
    case 'repedi': return !!alvoPR(R, x[0])?.repedida;
    case 'issueNova': return R.issues.some(i => i.autor === 'voce' && !i.antiga && re(x[0]).test(`${i.titulo}\n${i.corpo}`));
    case 'issueNovaCaso': return R.issues.some(i => i.autor === 'voce' && !i.antiga && new RegExp(x[0]).test(`${i.titulo}\n${i.corpo}`));
    case 'regra': return x[1] === undefined ? !!R.regras[x[0]] : R.regras[x[0]] >= x[1];
    case 'revogada': return !!R.chaves.find(c => c.id === x[0])?.revogada;
    case 'cofre': return R.cofre.includes(x[0]);
    case 'publicado': return !!R.paginas.publicado && (!x[0] || re(x[1]).test(R.paginas.publicado[x[0]] || ''));
    case 'publicadoSem': return !!R.paginas.publicado && !Object.values(R.paginas.publicado).some(t => re(x[0]).test(t));
    case 'publicadoOk': return !!R.paginas.publicado && !linksQuebrados(R.paginas.publicado).length;
    case 'publicadoTem': return Object.entries(R.paginas.publicado || {}).some(([k, t]) => re(x[1] || '').test(k) && re(x[0]).test(t));
    case 'release': return R.releases.some(r => !r.antiga && r.versao.replace(/^v/, '') === x[0]);
    case 'releaseNotas': return R.releases.some(r => !r.antiga && re(x[0]).test(r.notas));
    case 'sincronizado': return !!R.original?.trazido;
    case 'ordem': return JSON.stringify(R.fatos.ordem || []) === JSON.stringify(x[0]);
    default: throw new Error(`teste desconhecido: ${nome}`);
  }
}
