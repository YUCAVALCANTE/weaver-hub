"""Weaver.hub: peças para escrever o conteúdo das missões em Python, com PT e EN lado a lado.

Um texto bilíngue é uma cadeia só, com as duas línguas separadas por ‖ ("Olá ‖ Hello"); sem ‖, vale para as duas.
Os arquivos ato1.py … ato4.py usam estas funções; gerar_conteudo.py junta tudo em conteudo/jogo.json e põe as
soluções das mesas e dos textos em testes/solucoes.json (o jogo não carrega as soluções)."""
import re

DOCS = "https://docs.github.com/pt/"


def L(pt, en):
    return {"pt": pt, "en": en}


def T(s):
    """'pt ‖ en' vira {pt, en}, em qualquer profundidade."""
    if isinstance(s, str):
        if "‖" not in s:
            return s
        assert s.count("‖") == 1, s
        pt, en = s.split("‖")
        # num texto de várias linhas, as quebras em volta do ‖ são só para ler melhor aqui
        en = en.lstrip(" \n")
        return L(pt.rstrip(" \n") + ("\n" if en.endswith("\n") else ""), en)
    if isinstance(s, dict):
        return {k: T(v) for k, v in s.items()}
    if isinstance(s, (list, tuple)):
        return [T(x) for x in s]
    return s


# ---------- contextos ----------
def _t(**k):
    return {a: b for a, b in k.items() if b is not None}
def tabela(colunas, linhas, legenda=None):
    return _t(tipo="tabela", colunas=colunas, linhas=linhas, legenda=legenda)
def nota(texto, titulo=None):
    return _t(tipo="nota", texto=texto, titulo=titulo)
def ficha(titulo, *linhas):
    return _t(tipo="ficha", titulo=titulo, linhas=[list(x) for x in linhas])
def fluxo(colunas, legenda=None):
    """colunas = [[nó, nó], [nó], ...]; nó = texto ou (texto, True) para destacar"""
    return _t(tipo="fluxo", colunas=[[{"t": n[0], "destaque": True} if isinstance(n, tuple) else {"t": n} for n in c] for c in colunas], legenda=legenda)
def codigo(texto, arq=None):
    return _t(tipo="codigo", texto=texto.strip("\n"), arq=arq)
def log(texto, arq=None):
    return _t(tipo="log", texto=texto.strip("\n"), arq=arq)
def md(texto, titulo=None):
    return _t(tipo="md", texto=texto.strip("\n"), titulo=titulo)
def difer(arq, antes, depois):
    return _t(tipo="diff", arq=arq, antes=antes, depois=depois)
def historico(*commits):
    """commits = (id, mensagem, quem, quando, arquivos), do mais novo para o mais antigo"""
    return _t(tipo="historico", commits=[_t(id=c[0], msg=c[1], quem=c[2], quando=c[3] if len(c) > 3 else None, arqs=c[4] if len(c) > 4 else None) for c in commits])


# ---------- exercícios ----------
def _base(tipo, enunciado, explica, pistas, contexto=None, **extra):
    assert len(pistas) == 2, enunciado
    d = {"tipo": tipo, "enunciado": enunciado, "explica": explica, "pistas": list(pistas)}
    if contexto:
        d["contexto"] = contexto
    d.update({k: v for k, v in extra.items() if v is not None})
    return d

_giro = [0]

def escolha(enunciado, certa, erradas, explica, *pistas, ctx=None, apoio=None):
    """certa = (texto, porquê); erradas = [(texto, porquê), ...]. A posição da certa gira (A, B, C, A...)."""
    alvo = _giro[0] % (len(erradas) + 1)
    _giro[0] += 1
    ops = [{"texto": t, "certa": False, "porque": p} for t, p in erradas]
    ops.insert(alvo, {"texto": certa[0], "certa": True, "porque": certa[1]})
    return _base("escolha", enunciado, explica, pistas, ctx, apoio=apoio, opcoes=ops)

def multipla(enunciado, opcoes, explica, *pistas, ctx=None, apoio=None):
    """opcoes = [(texto, certa)]"""
    assert any(c for _, c in opcoes) and not all(c for _, c in opcoes), enunciado
    return _base("multipla", enunciado, explica, pistas, ctx, apoio=apoio, opcoes=[{"texto": t, "certa": bool(c)} for t, c in opcoes])

def classificar(enunciado, categorias, itens, explica, *pistas, ctx=None, apoio=None):
    """categorias = {id: nome}; itens = [(texto, id)]"""
    assert {i[1] for i in itens} <= set(categorias), enunciado
    return _base("classificar", enunciado, explica, pistas, ctx, apoio=apoio,
                 categorias=[{"id": i, "nome": n} for i, n in categorias.items()], itens=[{"texto": t, "cat": c} for t, c in itens])

def ordenar(enunciado, itens, explica, *pistas, ctx=None, apoio=None, livres=None):
    """itens já na ordem certa; o jogo embaralha. livres = posições vizinhas que valem em qualquer ordem entre si, ex.: [3, 4]"""
    return _base("ordenar", enunciado, explica, pistas, ctx, apoio=apoio, itens=itens, livres=livres)

def numero(enunciado, resposta, explica, *pistas, ctx=None, unidade=None, rotulo=None, erro=None, apoio=None):
    return _base("numero", enunciado, explica, pistas, ctx, apoio=apoio, resposta=resposta, unidade=unidade, tolerancia=0.01, rotulo=rotulo, dicaErro=erro)

def lacunas(enunciado, codigo, buracos, explica, *pistas, arq=None, ctx=None, apoio=None):
    """codigo com [[id]]; buracos = {id: (rótulo, [certa, errada, ...], porquê)}. A ordem das opções gira."""
    saida = {}
    for k, (rot, ops, porque) in buracos.items():
        assert f"[[{k}]]" in codigo, (enunciado, k)
        alvo = _giro[0] % len(ops); _giro[0] += 1
        o = list(ops[1:]); o.insert(alvo, ops[0])
        saida[k] = {"rot": rot, "ops": o, "certa": alvo, "porque": porque}
    return _base("lacunas", enunciado, explica, pistas, ctx, apoio=apoio, codigo=codigo.strip("\n"), buracos=saida, arq=arq)

# exemplo curto que aparece apagado no campo vazio: sempre de outro assunto, para mostrar a forma sem dar a resposta
EXEMPLOS = {
    "Mensagem do commit": "Exemplo: Troca a foto da capa ‖ Example: Replace the cover photo",
    "Arquivo .gitignore": "Um arquivo, pasta ou padrão por linha ‖ One file, folder or pattern per line",
    "Título na primeira linha": "Exemplo: Letra pequena demais no cartaz ‖ Example: Poster text is too small",
    "Recado": "Exemplo: Bom dia! O cartaz fica pronto na quinta. ‖ Example: Good morning! The poster will be ready on Thursday.",
    "Descrição da issue": "Exemplo: A letra do cartaz some à noite… ‖ Example: The poster text disappears at night…",
    "Descrição": "Exemplo: Aumenta a letra do cartaz, porque… ‖ Example: Makes the poster text bigger, because…",
    "Seu comentário": "Exemplo: Essa cor some no sol, porque… ‖ Example: This colour fades in the sun, because…",
    "Comentário": "Exemplo: Ficou a letra maior, porque… ‖ Example: We kept the bigger text, because…",
    "Crédito": "Exemplo: “Flor do campo”, foto de… ‖ Example: “Field flower”, photo by…",
    "Notas da versão": "Exemplo: ## Cartaz 1.1 ‖ Example: ## Poster 1.1",
    "README.md do perfil": "Exemplo: # Oi, eu sou a Lia ‖ Example: # Hi, I'm Lia",
    "Registro de decisão": "Exemplo: # Um cartaz por rua ‖ Example: # One poster per street",
    "Sua resposta": "Exemplo: Oi, Edu! Obrigado por escrever. ‖ Example: Hi, Edu! Thanks for writing.",
    "README.md": "Exemplo: # Cartazes da rua ‖ Example: # Street posters",
}
def texto(enunciado, criterios, solucao, explica, *pistas, inicio="", modo="puro", linhas=None, rotulo=None, ctx=None, apoio=None):
    """criterios = [(rótulo, regex | [regex] | ('nao', regex) | ('linha', n), porquê)]. modo: puro, md ou conflito.
    solucao vai para os testes e, nas missões, aparece como modelo depois da última dica."""
    cs = []
    for rot, rx, porque, *critico in criterios:   # um quarto valor verdadeiro marca falha crítica (projeto final)
        c = {"rot": rot, "porque": porque}
        if critico and critico[0]:
            c["critico"] = True
        if isinstance(rx, tuple) and rx[0] == "linha":
            c["linhas"] = rx[1]
        elif isinstance(rx, tuple) and rx[0] == "titulo":   # vale só para a primeira linha
            c["rx"], c["linha1"] = [rx[1]], True
        elif isinstance(rx, tuple) and rx[0] == "maiusculas":   # proibido, e aqui maiúscula e minúscula são diferentes
            c["rx"], c["nao"], c["caixa"] = [rx[1]], True, True
        elif isinstance(rx, tuple) and rx[0] == "nao":
            c["rx"], c["nao"] = [rx[1]], True
        else:
            c["rx"] = rx if isinstance(rx, list) else [rx]
        cs.append(c)
    exemplo = None if inicio else next((v for k, v in EXEMPLOS.items() if (rotulo or "").startswith(k)), None)
    assert inicio or exemplo, "campo de texto sem começo e sem exemplo: " + str(rotulo)
    return _base("texto", enunciado, explica, pistas, ctx, apoio=apoio, exemplo=exemplo, criterios=cs, inicio=inicio, modo=modo, linhas=linhas, rotulo=rotulo, modelo=solucao, _solucao=solucao)

def revisar(enunciado, arquivos, problemas, explica, *pistas, ctx=None, apoio=None):
    """arquivos = [(nome, antes, depois)]; problemas = [(arquivo, trecho da linha, porquê, pista)]"""
    return _base("revisar", enunciado, explica, pistas, ctx, apoio=apoio, arquivos=[{"nome": n, "antes": a, "depois": d} for n, a, d in arquivos],
                 problemas=[{"arq": a, "trecho": t, "porque": p, "pista": q} for a, t, p, q in problemas])

COLUNAS = [("fila", "A fazer ‖ To do"), ("agora", "Fazendo ‖ In progress"), ("rev", "Em revisão ‖ In review"), ("feito", "Feito ‖ Done")]
def quadro(enunciado, cartoes, explica, *pistas, limites=None, ctx=None, apoio=None, colunas=COLUNAS):
    """cartoes = [(id, texto, coluna inicial, coluna certa | [certas], porquê, {dep:[...], nota:...})]"""
    lim = limites or {}
    cs = []
    for c in cartoes:
        i, t, col, certo, porque, *r = c
        r = r[0] if r else {}
        cs.append(_t(id=str(i), texto=t, col=col, certo=certo if isinstance(certo, list) else [certo], porque=porque, dep=[str(x) for x in r.get("dep", [])] or None, nota=r.get("nota")))
    return _base("quadro", enunciado, explica, pistas, ctx, apoio=apoio, colunas=[_t(id=i, nome=n, limite=lim.get(i)) for i, n in colunas], cartoes=cs)

def mesa(enunciado, inicio, objetivos, solucao, explica, *pistas, pode, abas=("arquivos", "historico"), eventos=None, aba=None, arquivo=None, fixos=None, ctx=None, apoio=None):
    """inicio: o repositório (js/jogo/repo.js, criar); objetivos = [(texto, teste, dica)]; pode = ações liberadas;
    solucao = ações que cumprem tudo (só para os testes)."""
    return _base("mesa", enunciado, explica, pistas, ctx, apoio=apoio, inicio=inicio, objetivos=[_t(texto=o[0], teste=o[1], dica=o[2], critico=(len(o) > 3 and o[3]) or None) for o in objetivos],
                 pode=list(pode), abas=list(abas), eventos=eventos, aba=aba, arquivo=arquivo, fixos=fixos, _solucao=solucao)


# ---------- missão ----------
def missao(id, mundo, titulo, quem, abertura, ideia, termos, etapas, transf, regra, revisao, real, resumo, exemplo=None, desafio=False):
    """real = (texto, caminho em docs.github.com): o quadro "No GitHub de verdade". exemplo = contextos mostrados na abertura."""
    assert quem in ("weaver", "chico", "jao"), id
    revisao = revisao if isinstance(revisao, list) else [revisao]
    assert all(r["tipo"] == "escolha" for r in revisao) and revisao, id
    d = {"id": id, "mundo": mundo, "titulo": titulo, "quem": quem, "abertura": abertura, "ideia": ideia, "termos": [{"t": t, "d": x} for t, x in termos],
         "etapas": etapas, "transf": transf, "regra": regra, "revisao": revisao, "real": {"texto": real[0], "url": DOCS + real[1]}, "resumo": resumo}
    if exemplo:
        d["exemplo"] = exemplo
    if desafio:
        d["desafio"] = True
    return T(d)


# ---------- mundos e atos ----------
ATOS = [L("Tecer", "Weave"), L("Combinar", "Plan"), L("Colaborar", "Collaborate"), L("Entregar", "Ship")]
MUNDOS = [
    (1, 1, "Nest", "ninho", L("Repositório, histórico e commits", "Repository, history and commits")),
    (2, 1, "Readme", "folha", L("README, Markdown e estrutura", "README, Markdown and structure")),
    (3, 2, "Issues", "balao", L("Issues que dá para resolver", "Issues someone can act on")),
    (4, 2, "Board", "quadro", L("Quadro, prioridade e marcos", "Board, priorities and milestones")),
    (5, 3, "Proposal", "galho", L("Branch, diff e pull request", "Branches, diffs and pull requests")),
    (6, 3, "Review", "lupa", L("Revisão e conflitos", "Review and conflicts")),
    (7, 3, "Flock", "asas", L("Open source, fork e licença", "Open source, forks and licences")),
    (8, 4, "Pages", "janela", L("Publicar com GitHub Pages", "Publishing with GitHub Pages")),
    (9, 4, "Guard", "escudo", L("Actions, checks e segredos", "Actions, checks and secrets")),
    (10, 4, "Colony", "colonia", L("Release, portfólio e equipe", "Releases, portfolio and teamwork")),
]
