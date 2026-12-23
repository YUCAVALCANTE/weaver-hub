"""Prática no GitHub de verdade: uma lista por galho, opcional, que a pessoa marca à medida que faz na própria conta.
As marcas ficam só no aparelho e não contam para o certificado. (passo, link em docs.github.com ou None)"""
from conteudo import T, DOCS

_D = lambda c: DOCS + c
PRATICA = T([
  {"titulo": "A sua conta e o primeiro ninho ‖ Your account and first nest", "passos": [
    ("Crie a conta e ligue a verificação em duas etapas; guarde os códigos de recuperação fora do computador. ‖ Create the account and turn on two-factor authentication; keep the recovery codes somewhere other than your computer.", _D("account-and-profile/how-tos/account-management/creating-an-account-on-github")),
    ("Crie um repositório público sobre algo seu: receitas, um time, um bairro. ‖ Create a public repository about something of yours: recipes, a team, a neighbourhood.", _D("repositories/creating-and-managing-repositories/quickstart-for-repositories")),
    ("Escreva o README: o que é, para quem, como usar e como ajudar. ‖ Write the README: what it is, who it's for, how to use it and how to help.", None),
    ("Faça mais dois commits, cada um com um assunto, e abra o histórico para ler o que contou. ‖ Make two more commits, one subject each, then open the history and read the story you told.", None)]},
  {"titulo": "O combinado à vista ‖ Agreements in plain sight", "passos": [
    ("Abra uma issue de verdade: algo que falta no seu projeto, com critérios em caixas. ‖ Open a real issue: something your project is missing, with criteria in checkboxes.", _D("issues/tracking-your-work-with-issues/using-issues/creating-an-issue")),
    ("Crie um formulário em `.github/ISSUE_TEMPLATE/` e abra uma segunda issue por ele. ‖ Create a form in `.github/ISSUE_TEMPLATE/` and use it to open a second issue.", _D("communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository")),
    ("Monte um quadro em Projects, ponha as duas issues nele e limite a coluna do meio a 2. ‖ Build a board in Projects, add both issues and limit the middle column to 2.", _D("issues/planning-and-tracking-with-projects/learning-about-projects/quickstart-for-projects"))]},
  {"titulo": "Da branch ao merge ‖ From branch to merge", "passos": [
    ("Crie uma branch, faça a mudança de uma das issues e abra o pull request com `Closes #número`. ‖ Create a branch, make the change from one of the issues and open the pull request with `Closes #number`.", _D("pull-requests/how-tos/create-pull-requests/creating-a-pull-request")),
    ("Leia o diff como se fosse de outra pessoa e deixe um comentário numa linha. ‖ Read the diff as if it were someone else's and leave a comment on a line.", None),
    ("Convide alguém para o repositório, peça uma revisão e responda aos comentários no mesmo pull request. ‖ Invite someone to the repository, ask for a review and answer the comments on the same pull request.", _D("pull-requests/how-tos/create-pull-requests/requesting-a-pull-request-review")),
    ("Faça o merge, veja a issue fechar sozinha e apague a branch. ‖ Merge it, watch the issue close on its own and delete the branch.", None),
    ("Provoque um conflito: mude a mesma linha em duas branches, integre uma e resolva a outra com **Resolve conflicts**. ‖ Cause a conflict: change the same line on two branches, merge one and fix the other with **Resolve conflicts**.", _D("pull-requests/how-tos/merge-and-close-pull-requests/resolving-a-merge-conflict-on-github")),
    ("Combine com um colega: faça um fork do projeto dele, corrija algo numa branch e abra o pull request para o original. ‖ Agree with a friend: fork their project, fix something on a branch and open the pull request to the original.", _D("pull-requests/how-tos/create-pull-requests/creating-a-pull-request-from-a-fork")),
    ("Ache um projeto vivo, com licença e CONTRIBUTING, e comente numa issue `good first issue`, só se for mesmo fazer a tarefa. ‖ Find a live project with a licence and CONTRIBUTING, and comment on a `good first issue`, only if you really intend to do it.", _D("get-started/exploring-projects-on-github/finding-ways-to-contribute-to-open-source-on-github"))]},
  {"titulo": "No ar, com a porta certa trancada ‖ Live, with the right door locked", "passos": [
    ("Publique o projeto no GitHub Pages e abra cada link pelo celular. ‖ Publish the project on GitHub Pages and open every link on a phone.", _D("pages/quickstart")),
    ("Crie um ruleset para a `main` que exija pull request. Se você trabalha sozinho, deixe as aprovações exigidas em 0: ninguém aprova o próprio pull request. ‖ Create a ruleset for `main` that requires a pull request. If you work alone, leave required approvals at 0: nobody can approve their own pull request.", _D("repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository")),
    ("Copie do pacote do projeto final o check de links, abra um pull request com um link quebrado, veja o vermelho, leia o registro e conserte. Depois, torne o check obrigatório no ruleset. ‖ Copy the link check from the final project's package, open a pull request with a broken link, see it go red, read the log and fix it. Then make the check required in the ruleset.", _D("pull-requests/reference/status-checks")),
    ("Confira se há chave, telefone ou endereço em algum arquivo ou foto. ‖ Check for keys, phone numbers or addresses in any file or photo.", None),
    ("Publique a versão `v1.0.0`, com notas para quem usa. ‖ Publish version `v1.0.0`, with notes for users.", _D("repositories/releasing-projects-on-github/managing-releases-in-a-repository"))]},
])
