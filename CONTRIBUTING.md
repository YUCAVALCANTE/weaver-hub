# Como contribuir

1. Abra uma issue contando o que quer mudar (erro de conteúdo, tradução, acessibilidade, ideia de missão).
2. Faça um fork, crie uma branch com nome descritivo e mande um pull request para a `main`.
3. As missões ficam em `ferramentas/ato*.py` e o projeto final em `ferramentas/projeto_final.py`. Depois de editar, rode `python3 ferramentas/gerar_conteudo.py`, `python3 ferramentas/gerar_pagina.py` e `python3 ferramentas/gerar_aulas.py`. A ementa sai de `conteudo/site.json` com `python3 scripts/gerar.py`. Nunca edite `conteudo/jogo.json`, `index.html`, `aulas/` ou `ementa/` à mão.
4. Mesa nova (a tela que simula um repositório) precisa de solução em `testes/solucoes.json`: o teste a joga nas duas línguas.
5. Rode os testes do README com a página servida localmente. O check `conteudo` precisa passar.

Regras de conteúdo: todo texto em português e inglês; casos realistas e fictícios (nenhuma empresa ou pessoa real); cada exercício com dicas e explicação de cada alternativa; cor nunca como único sinal; linguagem simples, para quem nunca usou o GitHub. O que o jogo afirma sobre o GitHub segue a documentação oficial (docs.github.com). O currículo segue o GDD em `docs/gdd/`.

Fronteiras: Git no terminal é assunto do Raven.sh; a construção de esteiras de CI/CD é do Termite.cicd.

Ao contribuir, você concorda em licenciar o código sob AGPL-3.0 e o conteúdo sob CC BY-NC-SA 4.0.
