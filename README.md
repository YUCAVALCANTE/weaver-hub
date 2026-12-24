# Weaver.hub

**Build together.** GitHub para iniciantes, jogando.

A colônia de tecelões está construindo um ninho coletivo e um guia digital do bairro. Com Weaver, o tecelão-mascarado, você aprende a propor, revisar e integrar cada fio sem desmanchar o trabalho de ninguém.

- Jogar: https://yucavalcante.com/weaver-hub/
- Ementa: https://yucavalcante.com/weaver-hub/ementa/
- Aulas abertas, para ler sem jogar: https://yucavalcante.com/weaver-hub/aulas/

Faz parte da [Code Fauna](https://yucavalcante.com/code-fauna/): jogos educacionais gratuitos, open source e em português e inglês.

## O que tem no jogo

| Galho | Mundos |
|---|---|
| Tecer | 1. Repositório, histórico e commits · 2. README, Markdown e estrutura |
| Combinar | 3. Issues que dá para resolver · 4. Quadro, prioridade e marcos |
| Colaborar | 5. Branch, diff e pull request · 6. Revisão e conflitos · 7. Open source, fork e licença |
| Entregar | 8. GitHub Pages · 9. Actions, checks e segredos · 10. Release, portfólio e equipe |

- **40 missões**, quatro por mundo, cada uma com um caso, a ideia explicada, prática com dicas, uma pergunta de transferência e o caminho no GitHub de verdade.
- **A mesa**: um repositório simulado, com arquivos, commits, branches, issues, pull requests, revisão, conflitos, checks, regras de branch e releases. Nada é enviado ao GitHub e não precisa de conta.
- **Projeto final** em sete entregas, com parecer por critério. No fim dá para baixar um pacote (README, guia de contribuição, modelos de issue e de pull request, workflow) e montar o mesmo projeto num repositório seu.
- **Prática no GitHub de verdade**: 21 passos opcionais, separados por galho, para fazer na sua conta, com link para a documentação oficial.
- **Certificado** com código de validação, revisão espaçada, caderno, selos e "Já sei um pouco".

Fronteiras: Git no terminal é do [Raven.sh](https://yucavalcante.com/raven-sh/); a esteira de CI/CD é do [Termite.cicd](https://yucavalcante.com/termite-cicd/).

## Como rodar

Não tem build: HTML, CSS e módulos JavaScript.

```sh
python3 -m http.server 8765
# abra http://localhost:8765/
```

## Como mexer

| O quê | Onde | Depois |
|---|---|---|
| Missões e projeto final | `ferramentas/ato*.py`, `ferramentas/projeto_final.py`, `ferramentas/pratica.py` | `python3 ferramentas/gerar_conteudo.py`, `gerar_pagina.py` e `gerar_aulas.py` |
| Ementa | `conteudo/site.json`, `conteudo/arte/` | `python3 scripts/gerar.py` |
| Simulador de repositório | `js/jogo/repo.js` (regras) e `js/jogo/mesa.js` (tela) | testes abaixo |
| Arte do jogo | `ferramentas/arte/` | gera `img/` |
| Conta opcional | `js/jogo/conta.js`, `supabase/esquema.sql` | |

## Testes

```sh
npm install --no-save playwright@1.66.0 axe-core@4
node testes/repo.test.mjs                                    # regras do simulador
node testes/solucoes.test.mjs                                # toda mesa e todo texto têm solução, nas duas línguas
node testes/respostas.test.mjs                               # respostas boas passam e fracas não, nas duas línguas
node testes/pacote.test.mjs                                  # monta o pacote do projeto e roda o conferidor de links
node testes/jogo.mjs http://localhost:8765/                  # joga as 40 missões, o projeto e o certificado
node testes/conta.mjs http://localhost:8765/                 # conta, com o Supabase simulado
node testes/acessibilidade.mjs http://localhost:8765/        # axe em todas as telas
```

O CI (check `conteudo`) roda tudo isso e confere se os arquivos gerados estão em dia. Veja também [CONTRIBUTING.md](CONTRIBUTING.md), [ACESSIBILIDADE.md](ACESSIBILIDADE.md), [AUDITORIA-UIUX.md](AUDITORIA-UIUX.md) e [SECURITY.md](SECURITY.md).

## Licenças

Código sob AGPL-3.0 (`LICENSE`); conteúdo educacional e arte sob CC BY-NC-SA 4.0 (`LICENSE-CONTEUDO`). Nome e logo seguem a política de marca da Code Fauna.
