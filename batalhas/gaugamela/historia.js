// Linhas "Na história" dos avisos: f = por fase, h = por comandante (quando sai da batalha), m = exército [lado 0, lado 1] pela metade, x = por trecho do aviso.
// Cada linha conta o que as fontes dizem, mesmo que a partida tenha seguido outro caminho. Fontes: Arriano, Anábase, livro 3 (8 a 16); Plutarco e Cúrcio onde citados.
const HIST={
 f:{
  "adv":"Arriano conta que Alexandre avançou para a direita até quase sair do terreno que Dario tinha mandado aplainar.",
  "noi":"Parmênio sugeriu atacar de noite. Alexandre respondeu que seria vergonhoso roubar a vitória.",
  "car":"Os agrianos e os lançadores de dardos acertaram os cavalos e puxaram os condutores para o chão. Segundo Arriano, os carros quase não fizeram estrago.",
  "gap":"A cavalaria persa saiu para cercar os macedônios e abriu um buraco na própria linha. Alexandre entrou por ali.",
  "par":"Uns 60 Companheiros morreram no combate contra a cavalaria persa que voltava, e Heféstion ficou ferido.",
  "per":"Alexandre só retomou a perseguição depois de socorrer a esquerda. Chegou a Arbela, mas Dario já tinha ido embora.",
  "con":"Arriano diz que Dario foi o primeiro a virar e fugir. Outros autores dão a ele um papel mais corajoso.",
  "ale":"Alexandre não morreu em Gaugamela. Viveu mais oito anos e chegou à Índia."},
 h:{
  "ale":"Alexandre sobreviveu e seguiu até a Índia. Morreu na Babilônia, em 323 a.C.",
  "par":"Parmênio sobreviveu à batalha. No ano seguinte, Alexandre mandou matá-lo.",
  "fil":"Filotas sobreviveu. Foi acusado de traição e executado no ano seguinte.",
  "cra":"Crátero sobreviveu e se tornou um dos principais generais de Alexandre.",
  "are":"Arriano conta que a carga de Aretes rompeu os persas que tentavam dar a volta. Depois ele some das fontes.",
  "dar":"Dario escapou de Gaugamela para o leste. Foi morto por Besso no ano seguinte.",
  "bes":"Besso fugiu com Dario, matou o rei e se proclamou sucessor. Alexandre mandou executá-lo.",
  "maz":"Mazeu sobreviveu, entregou a Babilônia e foi mantido como governador por Alexandre.",
  "pat":"Arriano diz que cerca de 2 mil gregos fugiram com Dario. Patrão era um dos chefes deles.",
  "bup":"Arriano cita Búpares uma única vez, como chefe dos babilônios."},
 x:{
  "acampamento está sendo saqueado":"Arriano conta que persas e indianos passaram pela falange e chegaram às bagagens. A segunda linha voltou e os expulsou."},
 m:["Arriano fala em só 100 mortos entre os homens de Alexandre e mais de mil cavalos perdidos. Os historiadores acham pouco.", "Arriano repete o número de 300 mil persas mortos. Nenhum historiador de hoje acredita nisso."]
};
