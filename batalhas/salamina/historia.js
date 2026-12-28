// Linhas "Na história" dos avisos: f = por fase, h = por comandante (quando sai da batalha), m = exército [lado 0, lado 1] pela metade, x = por trecho do aviso.
// Cada linha conta o que as fontes dizem, mesmo que a partida tenha seguido outro caminho. Fontes: Heródoto, livro 8 (83 a 96); Plutarco e Ésquilo onde citados.
const HIST={
 f:{
  "ent":"Heródoto conta que os gregos já recuavam de ré quando um navio ateniense saiu da linha e atacou. Aí todos entraram na luta.",
  "cho":"Atenas e Egina disputavam a honra do primeiro golpe. Os atenienses diziam que foi Amínias; os eginetas, que foi um navio deles.",
  "oes":"Heródoto não fala em combate no canal oeste. Só autores posteriores dizem que os egípcios foram mandados para fechar essa saída.",
  "esm":"Heródoto diz que os persas perderam porque lutavam sem ordem, enquanto os gregos mantinham a linha.",
  "mar":"Foram os gregos que recuaram para dentro do canal. A frota persa entrou atrás deles.",
  "fug":"Os eginetas esperavam na saída do estreito. Quem escapava dos atenienses caía nas mãos deles.",
  "cou":"Artemísia já tinha dito ao rei, antes da batalha, para não lutar no mar. Xerxes gostou do conselho e fez o contrário.",
  "ult":"Os persas não chegaram a desembarcar em Salamina. Depois da derrota, Xerxes voltou para a Ásia.",
  "psi":"Heródoto diz que Aristides levou hoplitas atenienses até a ilhota e que eles mataram todos os persas que estavam lá.",
  "ist":"Os comandantes do Peloponeso queriam mesmo lutar no istmo. Temístocles os convenceu a ficar em Salamina.",
  "blo":"Xerxes não esperou. Mandou a frota entrar no estreito e perdeu."},
 h:{
  "tem":"Temístocles sobreviveu à batalha. Anos depois foi expulso de Atenas e terminou a vida a serviço do rei persa.",
  "eur":"Euribíades sobreviveu. Esparta o premiou com uma coroa de oliveira.",
  "ami":"Amínias sobreviveu e ficou entre os atenienses mais elogiados do dia.",
  "pol":"Polícrito sobreviveu. Heródoto o põe entre os mais elogiados da batalha, junto com Amínias.",
  "adi":"Os atenienses acusavam Adimanto de fugir logo no começo. Os coríntios negavam, e Heródoto diz que o resto da Grécia concordava com eles.",
  "ari":"Aristides sobreviveu e comandou os atenienses em Plateia, no ano seguinte.",
  "xer":"Xerxes assistiu a tudo da encosta e saiu ileso.",
  "ara":"Ariabignes, irmão de Xerxes e almirante, morreu mesmo em Salamina.",
  "art":"Artemísia escapou. Perseguida, afundou um navio do próprio lado, e o rei achou que ela tinha destruído um inimigo.",
  "tet":"Heródoto não conta o que aconteceu com Tetramnesto.",
  "dam":"Damasítimo morreu assim: Artemísia, sua aliada, afundou o navio dele para escapar. Ninguém a bordo sobreviveu.",
  "aqu":"Aquêmenes não morreu em Salamina. Morreu cerca de vinte anos depois, numa revolta no Egito."},
 x:{
  "decapitar":"Heródoto conta que os fenícios culparam os jônios pela derrota. O rei não acreditou e mandou cortar a cabeça deles.",
  "onda pega":"Quem fala do vento e das ondas é Plutarco. Heródoto não menciona isso."},
 m:["Do lado grego morreram poucos. Quem caía no mar sabia nadar e chegava à ilha.", "A maior parte dos persas morreu afogada, porque não sabia nadar."]
};
