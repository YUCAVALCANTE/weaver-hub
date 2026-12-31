"""Gera o index.html do jogo: a casca que o JavaScript preenche, com texto estático para busca (a lista dos 10 mundos
e das 40 missões), JSON-LD de curso e CSP sem script inline. Uso: python3 ferramentas/gerar_pagina.py [--conferir]"""
import html, json, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
C = json.loads((RAIZ / "conteudo" / "jogo.json").read_text(encoding="utf-8"))
e = lambda s: html.escape(str(s), quote=False)
PT = lambda o: o["pt"] if isinstance(o, dict) else o  # texto igual nas duas línguas vem como texto puro
EN = lambda o: o["en"] if isinstance(o, dict) else o
URL = "https://yucavalcante.com/weaver-hub/"
DESC = ("Curso de GitHub para iniciantes grátis, em forma de jogo: commits, README, issues, branches, pull requests, revisão, "
        "conflitos, open source, GitHub Pages e Actions, praticando num repositório simulado. Sem instalar nada e com a primeira missão sem conta.")
ld = {"@context": "https://schema.org", "@type": "Course", "name": "Weaver.hub · Curso de GitHub para iniciantes grátis",
      "description": "GitHub e colaboração em projetos, praticando: histórico e commits, README e Markdown, issues e quadros, branches e pull requests, revisão e conflitos, forks e licenças, GitHub Pages, checks, segredos, releases e trabalho em equipe. Gratuito, em português e inglês, com projeto final e certificado.",
      "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "url": URL, "image": URL + "img/og.jpg",
      "provider": {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"},
      "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "online", "courseWorkload": "PT12H"},
      "offers": {"@type": "Offer", "price": "0", "priceCurrency": "BRL", "category": "Free"},
      "syllabusSections": [{"@type": "Syllabus", "name": f"Mundo {m['numero']} · {m['nome_pt']}", "description": PT(m["tema"])} for m in C["mundos"]]}
lista = "\n".join(
    f'      <li><a href="aulas/{m["numero"]:02d}/">Mundo {m["numero"]} · {e(m["nome_pt"])} · {e(PT(m["tema"]))}</a>: '
    + "; ".join(e(C["missoes"][i]["titulo"]["pt"].replace("`", "")) for i in m["missoes"]) + "</li>" for m in C["mundos"])
CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://*.goatcounter.com; font-src 'self'; "
       "connect-src 'self' https://mssudkzjvzbbdnlwnxso.supabase.co https://*.goatcounter.com; object-src 'none'; base-uri 'self'; form-action 'none'")
pagina = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>Curso de GitHub para iniciantes grátis, jogando · Weaver.hub</title>
<meta name="description" content="{e(DESC)}">
<meta name="theme-color" content="#f6dfa9">
<link rel="canonical" href="{URL}">
<link rel="alternate" hreflang="pt-BR" href="{URL}">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
<meta property="og:type" content="website">
<meta property="og:title" content="Weaver.hub · GitHub para iniciantes, jogando">
<meta property="og:description" content="Do primeiro commit à colaboração em equipe, grátis, com um tecelão que constrói ninhos fio a fio.">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{URL}img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<link rel="preload" href="fontes/fraunces-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/jogo.css?v=1">
<link rel="modulepreload" href="js/jogo/app.js">
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
<body>
<a class="pular" href="#app">Pular para o conteúdo / Skip to content</a>
<header id="topo" class="topo"></header>
<main id="app" tabindex="-1">
  <div class="carregando">
    <h1>Weaver.hub: curso de GitHub para iniciantes grátis, jogando</h1>
    <p>Aprenda GitHub do zero mexendo num projeto de verdade: a colônia de tecelões cuida de um guia do bairro, e você conserta rotas, escreve issues, revisa mudanças, resolve conflitos e publica o site. Dez mundos, 40 missões e um projeto final. Abrindo a acácia…</p>
    <ol>
{lista}
    </ol>
    <noscript><p>O jogo precisa de JavaScript ligado. / The game needs JavaScript enabled. <a href="ementa/">Ver a ementa / See the syllabus</a> · <a href="aulas/">Ler as aulas / Read the lessons</a></p></noscript>
  </div>
</main>
<div id="anuncio" class="visualmente-oculto" aria-live="polite"></div>
<script type="module" src="js/jogo/app.js"></script>
</body>
</html>
'''
arq = RAIZ / "index.html"
if "--conferir" in sys.argv:
    if not arq.exists() or arq.read_text(encoding="utf-8") != pagina:
        sys.exit("index.html desatualizado: rode python3 ferramentas/gerar_pagina.py")
    print("index.html em dia.")
else:
    arq.write_text(pagina, encoding="utf-8")
    print("index.html gerado.")
