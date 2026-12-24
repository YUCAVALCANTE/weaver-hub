# Acessibilidade do Weaver.hub

Auditoria feita em 23/12/2026. Meta: WCAG 2.2 nível AA em todas as telas do jogo, da ementa, das aulas e da página 404.

## Como foi feita

O script `testes/acessibilidade.mjs` abre o site no Chromium (Playwright) e passa o [axe-core](https://github.com/dequelabs/axe-core) com as regras WCAG 2.0, 2.1 e 2.2 (A e AA) e as boas práticas. Em cada tela ele também confere:

- se a página rola para o lado (não pode; WCAG 1.4.10);
- se algum alvo de toque fica menor que 24 × 24 px (WCAG 2.5.8), fora links dentro de texto corrido.

Roda em três tamanhos: computador (1280 × 900), iPhone 13 e 320 px de largura, em português (com "reduzir movimento" ligado) e em inglês. O check `conteudo` roda a auditoria em todo pull request, que só entra com zero problemas.

## Telas auditadas

- Início com progresso, ajustes, ninho aberto, caderno, selos, certificado, revisão espaçada, "Já sei um pouco" e projeto final, inclusive uma entrega na mesa e um pull request aberto.
- Missão em tela focada: abertura; uma pergunta de cada tipo (escolha, várias certas, classificar, ordenar, conta, lacunas, texto, revisar um diff, quadro e mesa), cada uma vazia, com o aviso de resposta em branco e com o acerto; e uma resposta errada.
- Ementa, índice das aulas, aulas dos mundos 1 e 10 e página 404.

## O que a auditoria achou e como ficou

| Problema | Onde | Critério | Correção |
|---|---|---|---|
| Página rolando para o lado em 320 px | topo, mapa e título de aula com nome de arquivo comprido | 1.4.10 | topo mais compacto; o nome comprido quebra |
| Região que rola sem foco de teclado | código com lacunas, diff da revisão, desenho das branches | 2.1.1 | a região recebe foco e tem nome |
| Caixa de marcar com 22 px | ajustes e revisão do diff | 2.5.8 | 24 px |
| Dois blocos de navegação com o mesmo nome | início | boas práticas | cada um tem nome próprio |

## O que mais o jogo faz

- Tudo funciona pelo teclado: escolhas são campos nativos dentro de rótulos; ordenar tem botões "subir" e "descer"; o quadro move cartões por seletor, sem exigir arrastar; na mesa, tudo são botões, abas e formulários.
- No diff, linha que entra e linha que sai têm sinal (+ e −), não só cor. O desenho das branches tem descrição em texto.
- O foco vai para o título de cada passo; acerto e erro são anunciados e explicados em texto.
- "Reduzir movimento" (do sistema ou dos ajustes) para as animações.
- Texto maior, alto contraste e sons desligados por padrão.
- Páginas de aula legíveis sem JavaScript.
