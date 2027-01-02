// Weaver.hub: textos fixos da interface em PT e EN. tx() lê os textos {pt, en} do conteúdo.
const CHAVE_IDIOMA = 'code-fauna-idioma';
let lang = 'pt';
export const getLang = () => lang;
export function setLang(l, guardar = false) {
  lang = l === 'en' ? 'en' : 'pt';
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  if (guardar) { try { localStorage.setItem(CHAVE_IDIOMA, lang); } catch { /* sem armazenamento */ } }
}
// Idioma: ?lang= na URL, depois o escolhido em qualquer jogo da Code Fauna, depois o do navegador.
export function idiomaInicial() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'pt') return q;
  try { const g = localStorage.getItem(CHAVE_IDIOMA); if (g === 'en' || g === 'pt') return g; } catch { /* nada */ }
  return /^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en';
}
export const tx = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.pt ?? '');
export const L = (pt, en) => lang === 'en' ? en : pt;

const T = {
  pt: {
    titulo: 'Curso de GitHub para iniciantes grátis, jogando · Weaver.hub',
    voltarCf: 'Voltar para a Code Fauna', ajustes: 'Ajustes', fechar: 'Fechar', idioma: 'Idioma', inicio: 'Início',
    lead: 'A colônia de tecelões cuida de um guia do bairro que muita gente usa. Com o Weaver, você aprende GitHub mexendo num projeto de verdade: conserta uma rota, revisa a mudança de um colega, resolve conflitos e publica o site.',
    comecar: 'Começar a jornada', continuar: 'Continuar', continuarMissao: 'Continuar: {m}', primeiraVez: 'Não precisa de conta no GitHub nem de saber programar.',
    xp: 'XP', nivel: 'Nível', sequencia: 'Dias seguidos', meta: 'Meta da semana', metaDias: '{a} de {b} dias', semMeta: 'Definir meta',
    
    ato: 'Galho {n}', mundo: 'Ninho {n}', missoesDe: '{a} de {b} missões', travado: 'Abre depois do ninho {n}', aberto: 'Aberto', completo: 'Completo',
    revisao: 'Revisão', revisaoTx: '{n} fios para hoje', revisaoNada: 'Nada para hoje', diario: 'Caderno de regras', diarioTx: '{n} regras anotadas',
    conquistas: 'Selos', conquistasTx: '{a} de {b} selos', certificado: 'Certificado', certificadoTx: '{a} de {b} missões + projeto', certificadoOk: 'Tudo pronto', jaSei: 'Já sei um pouco', jaSeiTx: 'Teste rápido por galho',
    projeto: 'Projeto final', projetoTx: 'Ninho aberto',
    sumario: 'Missões', vaiSaber: 'Quando este ninho ficar pronto, você sabe', desafioAto: 'Desafio', nova: 'Nova', emAndamento: 'Em andamento', concluida: 'Concluída', pulada: 'Liberada pelo teste',
    jogar: 'Jogar', jogarDeNovo: 'Jogar de novo', retomar: 'Retomar', voltarEstante: 'Voltar à acácia',
    passo: 'Passo {a} de {b}', verificar: 'Verificar', seguir: 'Seguir', pedirDica: 'Pedir dica', dicaN: 'Dica {a} de {b}', exemplo: 'Ver o raciocínio', comecarMissao: 'Começar a missão',
    certo: 'Isso!', quase: 'Quase', ainda: 'Ainda não', escolhaUma: 'Escolha uma opção antes de verificar.', escolhaAlgo: 'Marque pelo menos uma opção.', classifiqueTodos: 'Falta escolher um lugar para algum item.', preenchaTudo: 'Falta completar alguma lacuna.', digiteNumero: 'Escreva um número, como 12 ou 12,5.', 
    certeza: 'Antes de verificar: quanta certeza você tem?', certeza1: 'Chute', certeza2: 'Acho que sim', certeza3: 'Tenho certeza',
    calibrou: 'Você tinha certeza e acertou: confiança bem calibrada.', surpresa: 'Você tinha certeza e não era isso. Ótimo: é a surpresa que mais ensina.',
    casoNovo: 'Caso novo', casoNovoTx: 'Outro projeto, a mesma ideia. Tente sem ver o raciocínio.', regraDiario: 'Para o caderno', ideia: 'A ideia', termos: 'Palavras do caso',
    fimTitulo: 'Missão concluída', fimXp: '+{n} XP', fimNivel: 'Domínio: {n}', nivel1: 'Reconhecer', nivel2: 'Aplicar', nivel3: 'Transferir', nivelLista1: 'com a resposta de exemplo', nivelLista2: 'resolvida sem exemplo', nivelLista3: 'resolveu um caso novo',
    nivelExp1: 'Você usou o raciocínio pronto em alguma etapa. Volte depois e resolva sem ele para subir de domínio.', nivelExp2: 'Resolveu as etapas sozinho. Jogue de novo errando no máximo uma pergunta e acerte o caso novo sem ajuda para chegar a Transferir.', nivelExp3: 'Resolveu tudo e ainda levou a ideia para um caso novo.',
    proxima: 'Próxima missão', paraEstante: 'Voltar à acácia', retomando: 'Você parou aqui da última vez.',
    ordemCima: 'Subir', ordemBaixo: 'Descer', posicao: 'posição {a} de {b}',
    textoMaior: 'Texto maior', contraste: 'Mais contraste', animacoes: 'Animações', sons: 'Sons', metricas: 'Métricas anônimas', metricasTx: 'Ajudam a descobrir onde as pessoas travam. Nada que você digita sai do aparelho.',
    apagar: 'Apagar meu progresso neste aparelho', apagarQ: 'Tem certeza? Clique de novo para apagar.', apagado: 'Progresso apagado.', sim: 'Ligado', nao: 'Desligado', auto: 'Seguir o sistema',
    
    rodape: 'Weaver.hub faz parte da Code Fauna. Gratuito e open source.', privacidade: 'Privacidade', termosUso: 'Termos de uso', ementa: 'Ementa', codigo: 'Código no GitHub',
    erroCarregar: 'Não deu para abrir o jogo. Tente atualizar a página.', semArmazenamento: 'Este navegador não deixa guardar o progresso. Dá para jogar, mas ele some ao fechar.',
    nivelNome1: 'Primeiro fio', nivelNome2: 'Aprendiz', nivelNome3: 'Tecelão', nivelNome4: 'Revisor', nivelNome5: 'Mantenedor', nivelNome6: 'Guardião', nivelNome7: 'Mestre da colônia', nivelNome8: 'Voz da acácia', nivelNome9: 'Guia dos tecelões', nivelNome10: 'Lenda da savana',
    arvore: 'A acácia da colônia', arvoreTx: 'Quatro galhos, dez ninhos. Cada missão tece uma faixa do ninho; a quarta é um desafio em que você decide sozinho.', atalhos: 'Atalhos', projetoTrava: 'Abre com os dez ninhos prontos', escrevaAlgo: 'Escreva o texto antes de verificar.', marqueLinha: 'Marque pelo menos uma linha.', real: 'No GitHub de verdade', realLink: 'Ver na documentação do GitHub',
  },
  en: {
    titulo: 'Free GitHub course for beginners, as a game · Weaver.hub',
    voltarCf: 'Back to Code Fauna', ajustes: 'Settings', fechar: 'Close', idioma: 'Language', inicio: 'Home',
    lead: 'The weaver colony looks after a neighbourhood guide that many people use. With Weaver, you learn GitHub by working on a real project: fix a route, review a colleague\'s change, resolve conflicts and publish the website.',
    comecar: 'Start the journey', continuar: 'Continue', continuarMissao: 'Continue: {m}', primeiraVez: 'No GitHub account or programming needed.',
    xp: 'XP', nivel: 'Level', sequencia: 'Day streak', meta: 'Weekly goal', metaDias: '{a} of {b} days', semMeta: 'Set a goal',
    
    ato: 'Branch {n}', mundo: 'Nest {n}', missoesDe: '{a} of {b} missions', travado: 'Opens after nest {n}', aberto: 'Open', completo: 'Complete',
    revisao: 'Review', revisaoTx: '{n} strands for today', revisaoNada: 'Nothing for today', diario: 'Rule notebook', diarioTx: '{n} rules written down',
    conquistas: 'Seals', conquistasTx: '{a} of {b} seals', certificado: 'Certificate', certificadoTx: '{a} of {b} missions + project', certificadoOk: 'All done', jaSei: 'I know a bit', jaSeiTx: 'Quick test per branch',
    projeto: 'Final project', projetoTx: 'Open nest',
    sumario: 'Missions', vaiSaber: 'Once this nest is done, you can', desafioAto: 'Challenge', nova: 'New', emAndamento: 'In progress', concluida: 'Completed', pulada: 'Unlocked by the test',
    jogar: 'Play', jogarDeNovo: 'Play again', retomar: 'Resume', voltarEstante: 'Back to the acacia',
    passo: 'Step {a} of {b}', verificar: 'Check', seguir: 'Continue', pedirDica: 'Get a hint', dicaN: 'Hint {a} of {b}', exemplo: 'See the reasoning', comecarMissao: 'Start the mission',
    certo: 'That\'s it!', quase: 'Almost', ainda: 'Not yet', escolhaUma: 'Pick an option before checking.', escolhaAlgo: 'Mark at least one option.', classifiqueTodos: 'Some item still needs a place.', preenchaTudo: 'Some blank is still empty.', digiteNumero: 'Type a number, such as 12 or 12.5.', 
    certeza: 'Before checking: how sure are you?', certeza1: 'Guess', certeza2: 'I think so', certeza3: 'I\'m sure',
    calibrou: 'You were sure and you were right: well-calibrated confidence.', surpresa: 'You were sure and it wasn\'t that. Great: this is the surprise that teaches most.',
    casoNovo: 'New case', casoNovoTx: 'Another project, the same idea. Try without seeing the reasoning.', regraDiario: 'For the notebook', ideia: 'The idea', termos: 'Words in this case',
    fimTitulo: 'Mission complete', fimXp: '+{n} XP', fimNivel: 'Mastery: {n}', nivel1: 'Recognise', nivel2: 'Apply', nivel3: 'Transfer', nivelLista1: 'with the sample answer', nivelLista2: 'solved without the sample', nivelLista3: 'solved a new case',
    nivelExp1: 'You used the ready-made reasoning in some step. Come back later and solve it without it to level up.', nivelExp2: 'You solved the steps on your own. Play again with one wrong answer at most, and get the new case right without help to reach Transfer.', nivelExp3: 'You solved everything and carried the idea into a new case.',
    proxima: 'Next mission', paraEstante: 'Back to the acacia', retomando: 'You stopped here last time.',
    ordemCima: 'Move up', ordemBaixo: 'Move down', posicao: 'position {a} of {b}',
    textoMaior: 'Larger text', contraste: 'More contrast', animacoes: 'Animations', sons: 'Sounds', metricas: 'Anonymous metrics', metricasTx: 'They help find where people get stuck. Nothing you type leaves your device.',
    apagar: 'Delete my progress on this device', apagarQ: 'Are you sure? Click again to delete.', apagado: 'Progress deleted.', sim: 'On', nao: 'Off', auto: 'Follow the system',
    
    rodape: 'Weaver.hub is part of Code Fauna. Free and open source.', privacidade: 'Privacy', termosUso: 'Terms of use', ementa: 'Syllabus', codigo: 'Code on GitHub',
    erroCarregar: 'Could not open the game. Try reloading the page.', semArmazenamento: 'This browser won\'t let us save progress. You can play, but it is lost when you close it.',
    nivelNome1: 'First strand', nivelNome2: 'Apprentice', nivelNome3: 'Weaver', nivelNome4: 'Reviewer', nivelNome5: 'Maintainer', nivelNome6: 'Guardian', nivelNome7: 'Colony master', nivelNome8: 'Voice of the acacia', nivelNome9: 'Guide of the weavers', nivelNome10: 'Savannah legend',
    arvore: 'The colony\'s acacia', arvoreTx: 'Four branches, ten nests. Each mission weaves one band of the nest; the fourth is a challenge you decide on your own.', atalhos: 'Shortcuts', projetoTrava: 'Opens once all ten nests are done', escrevaAlgo: 'Write the text before checking.', marqueLinha: 'Mark at least one line.', real: 'On the real GitHub', realLink: 'See GitHub\'s documentation',
  },
};

export function t(chave, vars) {
  let s = T[lang][chave] ?? T.pt[chave] ?? chave;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}
