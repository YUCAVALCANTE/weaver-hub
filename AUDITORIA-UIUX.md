# Auditoria de UI, UX e conteúdo do Weaver.hub

23 e 24/12/2026. Antes de publicar, o jogo montado passou por dois revisores que não participaram da construção:

- **Crítico de arte e tela**: vê só as capturas (computador 1440 × 900, tela larga e celular de 390 px), a régua de arte aprovada e a técnica do GDD (stop motion de palha, fibras e barro).
- **Especialista em GitHub e ensino**: lê só o conteúdo (missões, gabaritos, critérios das respostas livres, projeto final e o pacote que a pessoa baixa) e confere com a documentação oficial do GitHub.

A regra: tudo o que apontam se corrige, inclusive o que chamam de leve ou opcional, e a versão corrigida é conferida de novo.

## Rodadas

| Rodada | Arte e tela | Conteúdo |
|---|---|---|
| 1ª | Reprovado, 38 pontos | Pronto com correções |
| 2ª | Reprovado por pouco, 27 pontos | Pronto com correções, 28 pontos |
| 3ª | Reprovado por pouco, 22 pontos | Pronto com correções, 40 pontos |
| 4ª | Aprovado com retoques, 13 pontos | Pronto com correções, 27 pontos, nenhum grave |
| 5ª | Aprovado com retoques, 12 pontos | Pronto com correções, 17 pontos; gabaritos, links e pacote sem erro |
| Conferência das correções | **Aprovado**; três miudezas, também feitas | Oito critérios de resposta reajustados com o texto que o especialista propôs e testou |

## O que mudou por causa deles

**Arte e tela**
- Tudo o que pende tem cordão que abraça o galho: ninhos do mapa, da capa, do 404, do certificado e do topo da missão.
- Mesa, avisos, abas, listas e formulários viraram placas de barro e palha, em vez de cartões brancos.
- Selos por ganhar são de barro cru, não uma versão apagada por filtro.
- Mapa próprio para o celular, com o Weaver pousado no ninho da vez.
- Fundo das lições sem árvore cortada pelo painel e sem capim atrás do Weaver.
- Páginas de leitura (caderno, prática, selos, aulas) com galho, ninhos e acácia nas laterais.

**Conteúdo**
- Exercícios novos: criar o repositório, organizar issues com etiqueta, responsável e marco, e completar o `CODEOWNERS`.
- Critérios das respostas livres aceitam muitos jeitos certos de escrever e recusam os fracos. São 210 respostas de exemplo em `testes/respostas.test.mjs`; quando alguém contar que uma boa foi recusada, ela entra lá.
- O pacote do projeto final é montado e testado nas duas línguas (`testes/pacote.test.mjs`), e a primeira issue fica por resolver, para a pessoa praticar.
- "Já sei um pouco" pergunta os assuntos centrais de cada galho e diz o que rever.
- Caminhos no GitHub de verdade revisados na documentação: editar pelo lápis, criar arquivo e pasta, **Propose changes**, **Submit review**.

## O que não deu para confirmar na documentação

Rótulos que dependem de entrar numa conta e podem mudar: "Password and authentication", "Details" ao lado do check, o selo "First-time contributor", "pages build and deployment" e "Keep my email addresses private". Nada na documentação os contradiz.

## Conferências de UX

- A raiz abre o jogo: cena viva, continuar de onde parou, XP, nível, dias seguidos e meta da semana.
- Missão em tela focada, um passo por vez, com barra de progresso, o ninho que vai sendo tecido e botões fixos embaixo.
- "Verificar" fica apagado até haver resposta; quem apertar assim mesmo lê o que falta.
- Erro nunca trava: o retorno diz o porquê, há dicas e, depois, um jeito de responder.
- "‹ Code Fauna" no topo de todas as telas, inclusive nas aulas e na ementa.
- Português e inglês em todo o jogo; sons desligáveis; "reduzir movimento" respeitado.
- Testes no navegador: 40 missões, projeto final e certificado (`testes/jogo.mjs`), conta (`testes/conta.mjs`) e axe WCAG 2.2 AA em todas as telas, em três larguras e nas duas línguas (`testes/acessibilidade.mjs`), sem falhas.
