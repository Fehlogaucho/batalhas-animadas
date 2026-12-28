// Linhas "Na história" dos avisos: f = por fase, h = por comandante (quando sai da batalha), m = exército [lado 0, lado 1] pela metade, x = por trecho do aviso.
// Cada linha conta o que as fontes dizem, mesmo que a partida tenha seguido outro caminho. Fontes: Políbio, livro 15 (5 a 16); Tito Lívio, livro 30, onde citado.
const HIST={
 f:{
  "par":"Políbio descreve o encontro dos dois generais, só com intérpretes ao lado. Alguns historiadores duvidam que ele tenha acontecido.",
  "ele":"Políbio fala em mais de 80 elefantes. As trombetas romanas assustaram parte deles logo no começo.",
  "ala":"Os elefantes foram contra a infantaria. Alguns se assustaram e atrapalharam a própria cavalaria de Cartago.",
  "cav":"Lélio e Massinissa aproveitaram a confusão dos elefantes, venceram as duas alas e saíram em perseguição.",
  "mar":"A cavalaria voltou só no fim. Políbio diz que ela chegou na hora certa, como por providência.",
  "lin":"Os mercenários se sentiram abandonados e, ao recuar, atacaram os próprios cartagineses.",
  "vet":"O chão estava tão coberto de sangue e corpos que Cipião precisou parar e refazer a linha antes de continuar.",
  "con":"Aníbal não atacou nessa hora. Manteve os veteranos parados e mandou os fugitivos para as pontas.",
  "cer":"Políbio diz que os dois lados eram quase iguais em número e coragem. A volta da cavalaria decidiu.",
  "aco":"Roma venceu em Zama. Cartago aceitou a paz no ano seguinte."},
 h:{
  "cip":"Cipião venceu em Zama e ganhou o nome de Africano.",
  "mas":"Massinissa sobreviveu e reinou por mais de cinquenta anos.",
  "lel":"Lélio sobreviveu. Já velho, contou a Políbio o que sabia de Cipião.",
  "dec":"Décimo é um personagem do jogo. As fontes não citam os centuriões de Zama.",
  "ani":"Aníbal escapou com poucos cavaleiros até Hadrumeto e aconselhou Cartago a aceitar a paz.",
  "tiq":"Políbio diz que Tiqueu trouxe 2 mil cavaleiros. Não se sabe o que aconteceu com ele.",
  "han":"Hanão é um personagem do jogo. As fontes não dizem quem comandava a cavalaria de Cartago.",
  "vis":"Vismaro é um personagem do jogo. Políbio fala dos mercenários, mas não diz o nome de nenhum chefe."},
 x:{
  "perseguem os fugitivos":"Lélio e Massinissa foram atrás dos fugitivos para longe. Por um bom tempo, a batalha ficou sem cavalaria.",
  "ninguém passa":"Políbio conta que os mercenários em fuga chegaram a lutar contra a segunda linha de Aníbal.",
  "pelas costas de Aníbal":"Foi assim que a batalha terminou: a maioria dos veteranos morreu em formação, segundo Políbio."},
 m:["Políbio calcula mais de 1.500 romanos mortos em Zama.", "Políbio fala em 20 mil mortos de Cartago e quase o mesmo número de presos."]
};
