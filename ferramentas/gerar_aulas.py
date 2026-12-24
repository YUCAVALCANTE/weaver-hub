#!/usr/bin/env python3
"""Gera as páginas estáticas das aulas do Weaver.hub (SEO e leitura sem JavaScript).

aulas/index.html lista os 10 mundos; aulas/NN/index.html traz, para cada mundo, as quatro missões com o caso,
a ideia central, as palavras novas, o que se pratica (com a explicação), onde fica no GitHub e a regra, mais o convite para praticar no jogo.
O conteúdo vem de conteudo/jogo.json (gerado por ferramentas/gerar_conteudo.py).

    python3 ferramentas/gerar_aulas.py             # grava aulas/ e imprime as URLs para o sitemap
    python3 ferramentas/gerar_aulas.py --conferir  # falha se alguma página estiver desatualizada (CI)
"""
import html
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PT = lambda o: o["pt"] if isinstance(o, dict) else o  # texto igual nas duas línguas vem como texto puro
EN = lambda o: o["en"] if isinstance(o, dict) else o
URL = "https://yucavalcante.com/weaver-hub/"
CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https://*.goatcounter.com; font-src 'self'; "
       "connect-src 'self' https://*.goatcounter.com; object-src 'none'; base-uri 'self'; form-action 'none'")


def e(s):
    return html.escape(str(s), quote=True)


def rico(s):
    s = re.sub(r"`([^`]+)`", lambda m: f'<code class="curto">{m[1]}</code>' if len(m[1]) <= 26 else f"<code>{m[1]}</code>", e(s))
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    return re.sub(r"\*([^*\s][^*]*)\*", r"<em>\1</em>", s)


def plano(s):
    return re.sub(r"\*\*([^*]+)\*\*", r"\1", str(s)).replace("`", "").replace("*", "")


def cabeca(titulo, descricao, url, nivel, ld):
    r = "../" * nivel
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{e(titulo)}</title>
<meta name="description" content="{e(descricao)}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#f6ead2">
<link rel="icon" href="{r}img/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="article">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(descricao)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{URL}img/og.jpg">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="{r}css/jogo.css?v=1">
<link rel="stylesheet" href="{r}css/aula.css?v=1">
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1).replace("</", "<\\/")}
</script>
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
<body class="aula">
<a class="pular" href="#aula">Pular para o conteúdo</a>
<header class="topo">
  <div class="topo-in">
    <a class="voltar-cf" href="/code-fauna/" aria-label="Voltar para a Code Fauna"><span aria-hidden="true">‹</span><span class="vt" aria-hidden="true">Code Fauna</span></a>
    <a class="marca" href="{r}">Weaver<b>.hub</b></a>
    <nav class="topo-acoes" aria-label="Atalhos"><a class="btn barro mini" href="{r}">Jogar</a></nav>
  </div>
</header>
'''


RODAPE = '''<footer class="rodape">
  <p>Weaver.hub faz parte da <a href="/code-fauna/">Code Fauna</a>: jogos educacionais gratuitos e open source. Conteúdo sob CC BY-NC-SA 4.0. A colônia e seus casos são fictícios; os nomes e as telas do GitHub podem mudar com o tempo.</p>
  <p class="links"><a href="/code-fauna/privacidade/">Privacidade</a> <a href="/code-fauna/termos/">Termos de uso</a></p>
</footer>
</body>
</html>
'''


def curso():
    return {"@type": "Course", "name": "Weaver.hub · Curso de GitHub para iniciantes grátis", "url": URL,
            "provider": {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"}}


def pagina_mundo(C, m):
    n = m["numero"]
    url = f"{URL}aulas/{n:02d}/"
    titulo = f'{PT(m["tema"])}: aula grátis de GitHub · Weaver.hub'
    desc = f'Mundo {n} do Weaver.hub: {PT(m["sabe"])} Quatro casos com a ideia, as palavras novas, a prática e a regra de cada um.'
    termos = [plano(PT(t["t"])) for mid in m["missoes"] for t in C["missoes"][mid].get("termos", [])]
    ld = [{"@context": "https://schema.org", "@type": "LearningResource", "name": plano(PT(m["tema"])), "description": desc, "url": url,
           "inLanguage": "pt-BR", "isAccessibleForFree": True, "learningResourceType": ["Lesson", "Game"], "educationalLevel": "Iniciante",
           "teaches": termos, "image": URL + "img/og.jpg", "isPartOf": curso(), "license": "https://creativecommons.org/licenses/by-nc-sa/4.0/"},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
              {"@type": "ListItem", "position": 1, "name": "Code Fauna", "item": "https://yucavalcante.com/code-fauna/"},
              {"@type": "ListItem", "position": 2, "name": "Weaver.hub", "item": URL},
              {"@type": "ListItem", "position": 3, "name": "Aulas", "item": URL + "aulas/"},
              {"@type": "ListItem", "position": 4, "name": plano(PT(m["tema"])), "item": url}]}]
    blocos = []
    for k, mid in enumerate(m["missoes"]):
        mi = C["missoes"][mid]
        ts = "\n".join(f'          <div><dt>{e(PT(t["t"]))}</dt><dd>{rico(PT(t["d"]))}</dd></div>' for t in mi.get("termos", []))
        pr = "\n".join(f'        <li><strong>{rico(PT(x["enunciado"]))}</strong> {rico(PT(x["explica"]))}</li>' for x in mi["etapas"])
        blocos.append(f'''    <section class="folha capitulo" aria-labelledby="c{k}">
      <p class="kicker">Missão {n}.{k + 1}</p>
      <h2 id="c{k}">{rico(PT(mi["titulo"]))}</h2>
      <div class="fala"><img class="retrato" src="../../img/retrato-{mi["quem"]}.webp" alt="" width="96" height="96" loading="lazy"><div class="fala-papel"><p class="fala-quem">{QUEM[mi["quem"]]}</p><p>{rico(PT(mi["abertura"]))}</p></div></div>
      <h3>A ideia</h3>
      <p>{rico(PT(mi["ideia"]))}</p>
      {f'<h3>Palavras novas</h3>{chr(10)}        <dl class="aula-termos">{chr(10)}{ts}{chr(10)}        </dl>' if ts else ""}
      <h3>O que você pratica</h3>
      <ol class="pratica">
{pr}
      </ol>
      <h3>No GitHub de verdade</h3>
      <p>{rico(PT(mi["real"]["texto"]))} <a href="{e(mi["real"]["url"])}">Ver na documentação do GitHub</a></p>
      <p class="regra-aula"><span>Para o caderno:</span> {rico(PT(mi["regra"]))}</p>
      <p lang="en" class="em-ingles"><span>In English:</span> {rico(EN(mi["titulo"]))}. {rico(EN(mi["regra"]))}</p>
    </section>''')
    ant = f'<a href="../{n - 1:02d}/">‹ Mundo {n - 1}</a>' if n > 1 else '<span></span>'
    prox = f'<a href="../{n + 1:02d}/">Mundo {n + 1} ›</a>' if n < len(C["mundos"]) else '<a href="../../#/projeto">Projeto final ›</a>'
    return cabeca(titulo, desc, url, 2, ld) + f'''<main id="aula" class="aula-in">
  <nav class="trilha" aria-label="Você está em"><a href="../../">Weaver.hub</a> › <a href="../">Aulas</a> › Mundo {n}</nav>
  <header class="aula-topo">
    <p class="kicker">Aula grátis · Mundo {n} · {e(m["nome_pt"])}</p>
    <h1>{e(PT(m["tema"]))}</h1>
    <p class="sub">{rico(PT(m["missao"]))} Ao final, você vai saber: {rico(PT(m["sabe"])[0].lower() + PT(m["sabe"])[1:])}</p>
    <p><a class="btn barro" href="../../#/mundo/{n}">Praticar este mundo jogando</a></p>
  </header>
{chr(10).join(blocos)}
  <nav class="vizinhos" aria-label="Outros mundos">{ant} {prox}</nav>
</main>
''' + RODAPE


QUEM = {"weaver": "Weaver, tecelão", "chico": "Chico, tico-tico", "jao": "Mestre Jão, joão-de-barro"}   # como em js/jogo/ui.js


def pagina_indice(C):
    url = URL + "aulas/"
    titulo = "Aulas grátis de GitHub para iniciantes · Weaver.hub"
    desc = "As 10 aulas do Weaver.hub para ler sem instalar nada: commits, README, issues, quadros, branches, pull requests, revisão, conflitos, forks, licenças, GitHub Pages, Actions e releases."
    ld = [{"@context": "https://schema.org", "@type": "ItemList", "name": titulo, "url": url, "itemListElement": [
        {"@type": "ListItem", "position": m["numero"], "url": f'{URL}aulas/{m["numero"]:02d}/', "name": plano(PT(m["tema"]))} for m in C["mundos"]]}]
    atos = []
    for a, ato in enumerate(C["atos"], 1):
        itens = "\n".join(f'        <li><a href="{m["numero"]:02d}/"><span class="num">{m["numero"]}</span> <span><strong>{e(PT(m["tema"]))}</strong><br>{rico(PT(m["sabe"]))}</span></a></li>'
                          for m in C["mundos"] if m["ato"] == a)
        atos.append(f'    <section class="folha capitulo" aria-labelledby="a{a}">\n      <h2 id="a{a}">Galho {a} · {e(PT(ato))}</h2>\n      <ol class="indice">\n{itens}\n      </ol>\n    </section>')
    return cabeca(titulo, desc, url, 1, ld) + f'''<main id="aula" class="aula-in">
  <nav class="trilha" aria-label="Você está em"><a href="../">Weaver.hub</a> › Aulas</nav>
  <header class="aula-topo">
    <p class="kicker">Curso grátis · 10 mundos · 40 casos</p>
    <h1>Aulas de GitHub para iniciantes</h1>
    <p class="sub">{e(desc)} Cada aula resume o que o jogo ensina; para praticar com casos, dicas e revisão, jogue.</p>
    <p><a class="btn barro" href="../">Jogar o Weaver.hub</a> <a class="btn palha" href="../ementa/">Ver a ementa</a></p>
  </header>
{chr(10).join(atos)}
</main>
''' + RODAPE


def arquivos():
    C = json.loads((RAIZ / "conteudo/jogo.json").read_text(encoding="utf-8"))
    out = {RAIZ / "aulas/index.html": pagina_indice(C)}
    for m in C["mundos"]:
        out[RAIZ / f'aulas/{m["numero"]:02d}/index.html'] = pagina_mundo(C, m)
    return out, C


def main():
    conferir = "--conferir" in sys.argv
    arqs, C = arquivos()
    ruins = []
    for p, txt in arqs.items():
        if conferir:
            if not p.exists() or p.read_text(encoding="utf-8") != txt:
                ruins.append(str(p.relative_to(RAIZ)))
        else:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(txt, encoding="utf-8")
    if conferir:
        if ruins:
            print("Páginas de aula desatualizadas (rode python3 ferramentas/gerar_aulas.py):", *ruins, sep="\n  ")
            sys.exit(1)
        print("páginas de aula em dia")
    else:
        print("URLs para o sitemap:", URL, URL + "ementa/", URL + "aulas/", *[f'{URL}aulas/{m["numero"]:02d}/' for m in C["mundos"]], sep="\n  ")


if __name__ == "__main__":
    main()
