# Auditoria de UI e UX do Weaver.hub

23/12/2026. Antes de publicar, o jogo montado passou por um crítico de arte e UX que viu **só as capturas** (computador 1440 × 900 e iPhone 13: início, volume aberto, abertura de missão, pergunta e acerto) e a linha de arte do GDD ("Arquivo vivo, mapas de conhecimento; verde profundo e ocre"), sem a explicação de quem fez. A regra: reprovou, refaz e passa de novo.

## Rodadas

**1ª rodada: reprovado.**
- Missões no PC pareciam formulário: cartões soltos sobre o feltro e a elefanta flutuando, sem chão.
- No celular, a barra de botões escondia conteúdo, a marca saía cortada ("Elephant.go") e uma lombada quebrava como "Ownershi/p".
- A orelha da elefanta era pequena demais para um elefante-da-savana, e ela tinha uma pose só.

O que foi refeito:
- Orelha em leque, cobrindo o ombro.
- Nova pose alegre: a tromba se ergue no acerto.
- Pergunta numa pasta de couro com filete dourado.
- Barra de botões encostada no fim real da tela.
- Rolagem até o retorno e a Elephant no celular.
- Lombadas sem quebrar palavra.
- Foco programático sem contorno amarelo.
- Barra de progresso com trilho.
- Volumes travados legíveis.

**2ª rodada: reprovado.** O início no PC já passou.

O que faltava:
- A moldura dourada fixa riscava o conteúdo ao rolar.
- Os retratos da hipopótamo não se reconheciam.
- O livro aberto não tinha a cor do volume.
- Os botões de certeza pareciam de formulário.

O que foi refeito:
- Moldura acompanha a página inteira.
- O livro aberto ganha a cor do volume.
- "Ex libris" no lugar do ícone solto.
- Certeza vira etiquetas de couro com ilhós.
- Estante em armário 2 × 2 no PC.
- Gavetas de alturas iguais no celular.

**3ª rodada: reprovado por pouco.**

O que faltava:
- Cabeçalhos da RACI quebrando no celular.
- Retrato da hipopótamo.
- Vazio na coluna da Elephant.

O que foi refeito:
- RACI em cartões no celular, com legenda em texto corrido.
- A Dra. Celeste ganhou óculos de auditora dourados.
- Retratos em 400 px.
- Estante do Arquivo atrás da Elephant, que fica de pé sobre o piso de couro.
- Cena do início com enquadramento fechado no celular.
- Volume centrado na tela.

**4ª rodada: reprovado.**

O que faltava:
- Uma etiqueta de livro aparecia entre as pernas da Elephant.
- O alfinete do mapa cobria o "i" de "Financeiro".
- Faltava contraste nos subtítulos dos volumes travados.

O que foi refeito:
- A estante atrás dela tem base de armário fechado.
- O rótulo do mapa saiu de baixo do alfinete.
- Os volumes travados perderam o filtro que escurecia o texto.
- Vinheta dourada no sumário.
- Degradê acima da barra de botões no celular.

**5ª rodada: APROVADO**, com ressalvas.

Atendidas antes do PR:
- Selects da RACI no estilo do papel, com seta dourada.
- A certeza fica marcada depois do acerto (ou sai, se a pessoa não escolheu).
- A estante cobre a Elephant inteira, do rabo à tromba.

Melhorias que tinham ficado para depois, FEITAS em 23/12 (o crítico reprovou duas rodadas e aprovou na terceira):
- Retratos das falas: Elephant e Dra. Celeste de frente (ferramentas/arte/retratos.py); Rafa continua de perfil, mais de perto, porque ave de frente esconde o bico, que é o que identifica o calau.
- Duas poses novas da Elephant: pensando (tromba enrolada no queixo, quando a pessoa erra) e segurando a ficha do caso (ao abrir cada missão).
- Voltar no celular: "‹ Code Fauna" num botão com borda de ouro do tamanho do ✕; na estante, a 440 px ou menos, vira um círculo só com a seta.
- O que o crítico pegou no caminho: anéis da tromba fora do contorno, cauda fora da estante (a imagem da estante encolhia pelo max-width), um risco solto sob o queixo (virou o lábio inferior), bilhete do caso atrás da estante em telas baixas (agora fica preso por cima) e o degradê do rodapé no celular, que sujava os cartões (trocado por sombra).

## Conferências de UX

- Modelo Coral/Silk:
  - a raiz abre o jogo;
  - cena viva com o cartão "Começar a jornada" e o placar de XP, nível, dias seguidos e meta da semana;
  - mapa com todos os mundos, os futuros travados;
  - missão em tela focada, um passo por vez, barra de progresso e botão fixo embaixo;
  - "Já sei um pouco" por ato;
  - sons desligáveis.
- "‹ Code Fauna" no topo de todas as telas, inclusive na missão, nas aulas e na ementa.
- Erro nunca trava:
  - cada alternativa explica por que está certa ou errada;
  - duas dicas e depois "Ver o raciocínio";
  - o retorno diz o que rever.
- Sistema mostra onde a pessoa está: "Mundo 5 · Quality · 3/3 · passo 1 de 2", barra de progresso e sumário do volume com a situação de cada missão.
- Textos fixos todos em PT e EN; privacidade e termos no rodapé.
- Teste de ponta a ponta (`testes/jogo.mjs`) joga as 36 missões, o projeto final, a revisão, o "Já sei um pouco" e o certificado, em português, inglês e no celular: 59 verificações, 0 falhas.
