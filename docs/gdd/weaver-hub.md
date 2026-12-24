*Build together.*

Game Design Document (GDD) conceitual — 22 de dezembro de 2026

# 1. Visão e proposta de valor

O jogador entra em uma colônia de pássaros tecelões que constrói um ninho coletivo. Cada integrante propõe melhorias em um projeto compartilhado. Documentar, revisar e integrar boas contribuições fortalece o ninho; decisões precipitadas geram retrabalho que pode ser corrigido.

Compreender um fluxo colaborativo de projeto do início ao fim, preparando-se para contribuir de maneira segura, rastreável e respeitosa em repositórios reais.

**Área —** GitHub, versionamento e colaboração

**Posicionamento —** Core — fundamentos de colaboração; porta de entrada ao Raven.sh

**Mascote e direção de arte —** Pássaro tecelão. Stop motion de palha, fibras e barro; cada contribuição acrescenta uma estrutura ao ninho.

**Público —** Iniciantes em tecnologia, estudantes, profissionais de qualquer área e criadores que querem trabalhar em projetos colaborativos.

**Entrada —** Não exige programação, conta no GitHub ou instalação do Git. Um tutorial visual distingue arquivo, versão, repositório e contribuição.

**Formato —** Jogo educacional individual, gratuito, online, em português e inglês; 10 mundos, missões progressivas, dicas graduais, revisão e projeto final. Proposta em concepção, sem data de lançamento.

## Limites de escopo

Não replica a interface proprietária do GitHub: a colônia usa uma interface original com conceitos equivalentes. Git avançado no terminal, rebase complexo e implantação profissional ficam no Raven.sh e em experiências complementares.

# 2. Objetivos, narrativa e pilares

## Competências ao concluir

- Compreender Git como controle de versões e GitHub como plataforma de hospedagem e colaboração; diferenciar repositório, commit, branch e pull request.

- Construir README em Markdown, organizar issues, etiquetas, marcos e quadros; revisar contribuições.

- Interpretar licença, fork, regras de contribuição e permissões; avaliar mudanças e conflitos simples.

- Publicar projeto estático, compreender verificações automáticas, proteger segredos e preparar apresentação de portfólio.

## Universo narrativo

A colônia recebe uma missão: criar um guia digital do bairro. Pássaros fictícios representam mantenedor, autor, revisor e colaborador. O ninho se transforma em um espaço comum organizado, com ramos dedicados a propostas e galhos integrados após revisão.

## Pilares da experiência

**Aprender fazendo —** O conceito é apresentado como problema concreto. A interação gera uma consequência legível e exige correção ou defesa da decisão.

**Domínio e autonomia —** O percurso começa com interação guiada, avança para decisões independentes e termina com projeto cuja avaliação admite soluções alternativas válidas.

**Aprendizagem sem punição —** Erros são evidências de aprendizagem; não há vidas perdidas, cobrança, prazo compulsório ou bloqueio permanente. A revisão permanece disponível.

## Integração com o ecossistema

Raven.sh (Git no terminal, conflitos e automação), Silk.web (Pages), Gecko.test (testes), Mantis.sec (segredos e segurança), Falcon.cloud (deploy e operação).

# 3. Mecânicas e ciclo de jogo

## Interação central

Mesa de trabalho com árvore de arquivos, histórico, cartão de issue, comparação de alterações e corredor de revisões. Ações simuladas recriam o efeito conceitual de commits, branches, propostas e integração, sem escrever em projetos externos.

## Ciclo de uma missão

**1.** Ler o objetivo e inspecionar o estado do repositório.

**2.** Criar ou escolher uma tarefa, propor uma alteração em branch isolada.

**3.** Registrar a mudança e redigir uma proposta com propósito e evidência.

**4.** Revisar diff, comentários e verificações; ajustar quando necessário.

**5.** Integrar quando os critérios forem satisfeitos e observar o ninho crescer.

## Feedback e recomeço

Cada decisão altera o estado do repositório simulado. Uma proposta sem contexto gera pedido de esclarecimento; teste faltante, conflito ou segredo fictício bloqueia a integração. O feedback explica o impacto, não penaliza irrevogavelmente: a pessoa corrige e tenta de novo.

## Progressão

Cada mundo combina introdução contextual, treino assistido, desafio independente e verificação de recuperação. A conclusão da missão atualiza o mapa da experiência; o jogador pode rever qualquer missão. A primeira tentativa não determina a nota final.

**Dicas em três degraus —** Pergunta de orientação; pista sobre o conceito; exemplo ou solução explicada. Depois da solução, apresentar um novo caso equivalente para confirmar autonomia.

**Revisão —** Reapresentar conceitos errados em contextos diferentes. Distinguir erro conceitual, erro operacional e necessidade de acessibilidade.

# 4. Currículo e mundos 01–05

## 01. Nest

**Conteúdo —** Conta, repositório, arquivos, histórico, commits, Git versus GitHub.

**Missão —** Criar um repositório simulado e registrar duas versões de um guia.

**Aceite —** Distinguir estado atual e histórico; mensagem de commit descritiva.

## 02. Readme

**Conteúdo —** Markdown, README, estrutura do projeto e instruções.

**Missão —** Reescrever o guia para que outra pessoa saiba usar e contribuir.

**Aceite —** Documentação clara com objetivo, uso e instruções verificáveis.

## 03. Issues

**Conteúdo —** Relatos, melhorias, reprodução e critérios de aceite.

**Missão —** Transformar reclamação vaga em issue acionável.

**Aceite —** Contexto, passos, resultado esperado e escopo.

## 04. Board

**Conteúdo —** Etiquetas, marcos, responsáveis e quadro de tarefas.

**Missão —** Organizar backlog e priorizar tarefas conforme dependências.

**Aceite —** Nenhuma tarefa crítica perdida e estados coerentes.

## 05. Proposal

**Conteúdo —** Branch por interface, commits, diff e pull request.

**Missão —** Corrigir um arquivo sem alterar diretamente a versão principal.

**Aceite —** Branch independente, mudança específica e PR bem explicado.

# 5. Currículo e mundos 06–10

## 06. Review

**Conteúdo —** Revisão, comentários, testes, resolução e conflitos simples.

**Missão —** Revisar mudanças incompatíveis enviadas por dois colegas fictícios.

**Aceite —** Feedback útil, conflito resolvido sem perder a intenção e aprovação justificada.

## 07. Flock

**Conteúdo —** Open source, fork, upstream, licença e contribuição responsável.

**Missão —** Ler regras de um projeto fictício, preparar contribuição e atribuir autoria.

**Aceite —** Respeitar licença, regras, escopo e código de conduta.

## 08. Pages

**Conteúdo —** Publicação estática, artefato, configuração e visibilidade.

**Missão —** Publicar o guia na prévia simulada e validar links e conteúdo.

**Aceite —** Página funcional, sem informação privada, publicação distinguida de repositório.

## 09. Guard

**Conteúdo —** Actions, eventos, jobs, checks, proteção da main e segredos.

**Missão —** Diagnosticar uma verificação falha e um token fictício exposto.

**Aceite —** Não integrar alteração insegura; usar segredo simulado e interpretar check.

## 10. Colony

**Conteúdo —** Perfil, portfólio, trabalho em equipe e entrega.

**Missão —** Conduzir o ciclo completo de uma melhoria com equipe simulada.

**Aceite —** Histórico, issue, PR, revisão, documentação, checks e release coerentes.

# 6. Missão de referência e projeto final

## O pull request que não deveria entrar

Uma colega fictícia propõe corrigir o guia de instalação. A alteração resolve o texto, mas adiciona uma credencial de exemplo e quebra um link; a verificação automática sinaliza falha. O jogador deve evitar a integração apressada e manter uma comunicação respeitosa.

**1.** Associar a proposta à issue e examinar o diff, não apenas o título.

**2.** Identificar a credencial fictícia, solicitar sua remoção e explicar por que dados sensíveis não devem ser versionados.

**3.** Solicitar correção do link, registrar comentário específico e rodar novamente os checks simulados.

**4.** Aprovar apenas após validar a mudança e registrar o resultado; em cenário real, exposição de segredo requer revogação/rotação, não apenas apagar o texto.

**Critério de conclusão —** O estado final não contém o segredo fictício, a checagem passa, a revisão é construtiva e a integração respeita a regra do ramo principal.

## Projeto final: Ninho aberto

Criar um projeto colaborativo fictício com README, licença definida para o cenário, conjunto de issues, quadro, branch, pull request, revisão e publicação de um site estático. Entregar pacote exportável de evidências para executar em repositório próprio, se desejar.

## Rubrica de avaliação (proposta)

- Organização e documentação (25%).

- Histórico, branch e PR rastreáveis (25%).

- Revisão, colaboração e resolução (25%).

- Segurança, licenças e publicação (25%).

# 7. Experiência, interface e avaliação

## Fluxo de navegação

Início → mapa dos mundos → briefing → estação de trabalho → verificação → revisão → registro de progresso. A área de aprendizagem distingue material de referência, feedback do desafio e evidência produzida.

## Estações e telas

Mapa do ninho, estação de arquivos e branches, painel de propostas com diff lado a lado, quadro de tarefas e painel de checks. Todo estado importante tem alternativa textual, sem depender de semelhança visual com GitHub.

## Acessibilidade e localização

Comparação com marcações de adição/remoção por texto e símbolo, não só vermelho/verde; foco visível, operação por teclado, leitura linear do diff e do histórico, modo de movimento reduzido.

Oferecer português brasileiro e inglês, com glossário bilíngue e termos técnicos preservados quando apropriado. Não exigir áudio, cor isolada ou velocidade para completar missões.

## Avaliação e certificação

Proposta: concluir as missões essenciais dos dez mundos e o projeto integrador com pelo menos 75% na rubrica, sem falhas críticas de segurança, honestidade da evidência ou validade conceitual. Permitir revisão e nova tentativa. O certificado é de conclusão do produto educacional, não acreditação profissional.

**Como ficou no jogo —** Falha crítica de segurança: chave exposta que ainda funciona, celular de inscrito no site publicado ou telefone pessoal no README. Honestidade da evidência: antes do parecer, a pessoa confirma que as entregas são dela. Validade conceitual: nota mínima de 15 em 25 em cada critério, para que um assunto não compense outro.

**Indicadores para validar o design —** Conclusão por mundo, mudança entre diagnóstico e desafio final, erros recorrentes e recuperação, uso de dicas, acessibilidade e abandono. Coletar apenas métricas necessárias, com opção de privacidade e sem rastreamento intrusivo.

# 8. Escopo de desenvolvimento e validação

## Execução conceitual

Simulador de repositório e histórico com estados determinísticos, papéis fictícios e cenários de conflito; workflows e Pages em prévia local simulada. Modo real opcional usa links para documentação e instruções para repositórios sob controle do aluno, sem conceder tokens ou permissões ao jogo.

## Etapas do produto

**MVP —** Mundos 1–6, histórico de arquivos, Markdown, issues, board, branches, PR e revisão simulados; conjunto de cenários reproduzíveis.

**Expansão —** Mundos 7–10, licença e fork simulados, publicação, workflows e permissões, capstone e modo opcional de transferência para o GitHub real.

## Critérios de pronto

- Cada mundo possui objetivo de aprendizagem, missão, estados de sucesso e erro, dicas e teste independente.

- Validação dos cenários, regressão de respostas, navegação por teclado, legibilidade mobile/desktop e paridade PT-BR/EN.

- Dados, exemplos e arte possuem origem e direitos registrados; o jogo é distinguível de interfaces proprietárias.

- Piloto com pessoas do público-alvo, revisão pedagógica e correção das falhas que prejudiquem a conclusão.

## Riscos e mitigação

Mudanças de nomes e políticas da plataforma, simulação que ensina cliques em vez de conceitos, exposição acidental de tokens e contribuições indesejadas. Usar exemplos fictícios, avaliação de decisões e checagem bimestral; nunca capturar credenciais.

# 9. Pesquisa contínua e governança

Obrigação Code Fauna: realizar um ciclo de pesquisa e atualização de conhecimento (CKU) pelo menos a cada dois meses, inclusive após a publicação. O objetivo é manter o conteúdo confiável, os exemplos reproduzíveis e o currículo relevante, não simplesmente adicionar assuntos.

## Fontes e frentes de pesquisa

GitHub Docs (repos, pull requests, issues, Projects, Pages, Actions, segurança e permissões); documentação Git e materiais oficiais de licenciamento. Revisar recursos, acesso por plano, terminologia e fluxos reais; evitar prometer disponibilidade uniforme.

## Ciclo bimestral

**1.** Inventariar fontes, dependências, dados, exemplos, links e questões relatadas por alunos; registrar data e responsável.

**2.** Conferir documentação primária, alterações relevantes e evidências; classificar por impacto pedagógico, segurança e urgência.

**3.** Propor mudanças em ementa, missões, textos, traduções ou testes sem romper objetivos já estabelecidos.

**4.** Validar a mudança em ambiente isolado, executar testes de regressão e revisão de acessibilidade.

**5.** Registrar decisões, versão de conteúdo, changelog, evidências e próxima data de revisão. Publicar apenas conteúdo verificado.

**Revisão extraordinária —** Não esperar o próximo ciclo diante de falhas de segurança, mudanças materiais de política/uso, dados revogados, incompatibilidade crítica ou erro que comprometa avaliação.

**Artefatos mínimos —** Registro CKU com fonte, data de acesso, licença, item afetado, impacto, decisão, teste, versão e responsável; backlog de hipóteses ainda não confirmadas.

**Status e decisões abertas —** GDD conceitual derivado da ementa de 22/12/2026. Categoria, estimativa de escopo, rubrica, MVP, execução e condições de certificação são propostas para validação pelo autor; não representam produto implementado.
