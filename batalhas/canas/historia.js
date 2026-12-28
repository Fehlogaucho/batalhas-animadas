// Linhas "Na história" dos avisos: f = por fase, h = por comandante (quando sai da batalha), m = exército [lado 0, lado 1] pela metade, x = por trecho do aviso.
// Cada linha conta o que as fontes dizem, mesmo que a partida tenha seguido outro caminho. Fontes: Políbio, livro 3 (107 a 118); Tito Lívio, livro 22, onde citado.
const HIST={
 f:{
  "esc":"Políbio dá a Roma cerca de 80 mil homens a pé e mais de 6 mil a cavalo. Aníbal tinha uns 40 mil a pé e 10 mil a cavalo.",
  "mad":"Não houve ataque ao amanhecer. Os dois exércitos tiveram tempo de se arrumar.",
  "ace":"Paulo queria mesmo evitar a batalha naquela planície. No dia seguinte o comando era de Varrão, e ele aceitou.",
  "cav":"Junto ao rio, os cavaleiros iberos e gauleses desceram dos cavalos e lutaram a pé. Poucos romanos escaparam dali.",
  "cre":"Os africanos de Aníbal usavam armas e armaduras romanas, tomadas nas batalhas anteriores.",
  "arm":"Asdrúbal deixou os númidas perseguindo os aliados e levou a cavalaria pesada contra as costas das legiões.",
  "cer":"Políbio fala em cerca de 70 mil romanos mortos. Tito Lívio fala em menos, cerca de 48 mil.",
  "fur":"Só grupos soltos escaparam. Cipião, com uns 19 anos, estava entre eles e venceu Aníbal catorze anos depois, em Zama.",
  "rom":"O centro de Aníbal cedeu, mas não se partiu. Ele e o irmão Magão estavam ali para segurar os homens.",
  "noi":"Políbio conta as perdas de Aníbal: cerca de 4 mil gauleses, 1.500 iberos e africanos e 200 cavaleiros."},
 h:{
  "var":"Varrão sobreviveu. Fugiu para Venúsia, e só uns 70 cavaleiros romanos escaparam com ele.",
  "pau":"Paulo morreu em Canas, coberto de ferimentos, segundo Políbio. Tito Lívio conta que ele recusou um cavalo para fugir.",
  "ser":"Servílio comandava o centro e morreu na batalha.",
  "min":"Tito Lívio põe Minúcio na lista dos nobres mortos em Canas.",
  "cip":"Cipião escapou de Canas. Anos depois levou a guerra para a África e derrotou Aníbal.",
  "ann":"Aníbal sobreviveu a Canas e continuou na Itália por mais treze anos.",
  "mag":"Magão sobreviveu e foi a Cartago dar a notícia da vitória.",
  "asd":"Asdrúbal sobreviveu à batalha, mas não aparece mais nas fontes.",
  "maa":"Maárbal sobreviveu. Tito Lívio conta que ele queria marchar logo contra Roma.",
  "gis":"Só Plutarco fala de Gisgão, numa única cena antes da batalha. Não se sabe o que houve com ele."},
 x:{
  "ferido por uma pedra":"Tito Lívio conta que Paulo foi ferido por um fundeiro logo no começo e continuou lutando.",
  "Varrão com ela":"A cavalaria aliada fugiu mesmo antes do choque com Asdrúbal. Varrão chegou a Venúsia com uns 70 cavaleiros romanos."},
 m:["Dos 6 mil cavaleiros de Roma e aliados, Políbio diz que só uns 370 se salvaram.", "Aníbal perdeu bem menos gente que Roma. Mais da metade dos seus mortos eram gauleses."]
};
