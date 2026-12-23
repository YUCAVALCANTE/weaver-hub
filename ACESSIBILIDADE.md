# Acessibilidade do Weaver.hub

Auditoria feita em 23/12/2026, no mesmo formato da do Silk.web e do Finch.stat. Meta: WCAG 2.2 nível AA em todas as telas do jogo, da ementa, das aulas e da página 404.

## Como foi feita

O script `testes/acessibilidade.mjs` abre o site no Chromium (Playwright) e passa o [axe-core](https://github.com/dequelabs/axe-core) com as regras WCAG 2.0, 2.1 e 2.2 (A e AA) e as boas práticas. Além do axe, ele confere em cada tela:

- se a página rola para o lado (não pode; WCAG 1.4.10);
- se algum alvo de toque fica menor que 24 × 24 px (WCAG 2.5.8), fora links dentro de texto corrido.

Roda em três tamanhos: computador (1280 × 900), celular (iPhone 13) e 320 px de largura. As telas do jogo rodam em português (com "reduzir movimento" ligado) e em inglês. O CI (`.github/workflows/testes.yml`, check `conteudo`) roda a auditoria em todo PR, e o PR só entra com zero problemas.

## Telas auditadas

- Início com progresso (cena viva, placar, gavetas e a estante com os 12 volumes, os futuros travados) e a janela de ajustes.
- Volume aberto (sumário do mundo), diário de regras, selos, certificado, revisão espaçada, "Já sei um pouco" e projeto final.
- Missão em tela focada: abertura; uma pergunta de cada um dos 7 tipos (escolha, várias certas, classificar, ordenar, matriz RACI, laboratório de regras e conta), cada uma vazia, com o aviso de resposta em branco e com o acerto depois de uma dica; e uma resposta errada.
- Ementa (`/ementa/`), índice das aulas, as aulas dos mundos 1 e 10 e a página 404.

## O que a auditoria achou e como ficou

| Problema | Onde | Critério | Correção |
|---|---|---|---|
| Nome acessível diferente do texto visível | botão EN/PT do topo | 2.5.3 | o nome começa com o texto visível ("EN · mudar para inglês") |
| Marca "Weaver.hub" com 23 px de altura | topo de todas as telas | 2.5.8 | altura mínima de 44 px |
| Página rolando para o lado em 320 px | topo (marca, idioma, ajustes e conta) | 1.4.10 | espaçamento menor e o botão de idioma vai para a janela de ajustes abaixo de 440 px |
| Página rolando para o lado em 320 px | laboratório de regras e tabelas | 1.4.10 | a região da tabela passou a conter os textos ocultos para leitor de tela; a tabela rola dentro de uma região com nome e foco de teclado |
| Matriz RACI cortada no celular | pergunta RACI | 1.4.10 | abaixo de 560 px cada atividade vira um cartão, com o nome do papel escrito ao lado de cada escolha |
| Destaque em cor clara sobre papel (contraste) | "Para o diário" nas aulas | 1.4.3 | classe própria com texto escuro |

Resultado: **0 problemas** nas três larguras, em português e inglês.

## O que mais o jogo faz

- Tudo funciona pelo teclado: escolhas são `radio` e `checkbox` nativos dentro de rótulos; ordenar tem botões "subir" e "descer"; RACI usa `select` com nome por célula ("Corrigir um endereço errado · Guardião").
- O foco vai para o título de cada passo da missão; acerto e erro são anunciados (`role=status` / `role=alert`) e explicados em texto, nunca só por cor.
- "Reduzir movimento" (do sistema ou dos ajustes) para a Elephant e as transições; a reação ao acerto vira só a troca de pose.
- Ajustes de texto maior e de alto contraste; sons desligados por padrão.
- Páginas de aula legíveis sem JavaScript.
