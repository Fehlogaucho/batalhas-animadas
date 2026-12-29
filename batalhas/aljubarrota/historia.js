// Linhas "Na história" dos avisos: f = por fase, h = por comandante (quando sai da batalha), m = exército [lado 0, lado 1] pela metade, x = por trecho do aviso.
// Cada linha conta o que as fontes dizem, mesmo que a partida tenha seguido outro caminho.
const HIST={
 f:{
  "pri":"Os castelhanos viram a encosta do norte, não atacaram e deram a volta pelo oeste.",
  "cov":"Escavações de 1958 a 1960 acharam cerca de 830 covas e dezenas de fossos.",
  "fra":"Os franceses foram os primeiros a atacar, por volta das seis da tarde. Quase todos morreram ou foram presos.",
  "van":"A vanguarda portuguesa foi rompida no centro. As alas fecharam, e D. João I trouxe a reserva.",
  "est":"O estandarte de Castela caiu, e a notícia espalhou o pânico. Tudo durou menos de uma hora.",
  "fug":"O rei Juan fugiu para Santarém naquela noite e voltou para Sevilha de navio.",
  "des":"Isto não aconteceu. Nuno Álvares deixou a coluna passar e só mudou o exército de lugar.",
  "nor":"Isto não aconteceu. A subida do norte era íngreme demais, e os castelhanos a evitaram.",
  "man":"Isto não aconteceu. Jean de Rye pediu que esperassem, mas os mais jovens quiseram atacar logo.",
  "rom":"Isto não aconteceu. A reserva do rei tapou a brecha antes que a linha se desfizesse."},
 h:{
  "nun":"Nuno Álvares saiu vivo, venceu de novo em Valverde e virou santo em 2009.",
  "joa":"D. João I reinou 48 anos. Está enterrado no mosteiro que prometeu.",
  "mem":"As crônicas dizem que Mem Rodrigues saiu muito ferido, mas sobreviveu.",
  "ant":"Antão Vasques sobreviveu. Conta-se que levou a bandeira de Castela ao rei.",
  "lou":"O arcebispo sobreviveu. A tradição fala de um corte no rosto.",
  "nor":"Pouco se sabe do capitão inglês depois da batalha.",
  "jua":"O rei Juan escapou, vestiu luto e morreu cinco anos depois, ao cair do cavalo.",
  "ped":"Pedro Álvares Pereira, irmão de Nuno, morreu na batalha, do lado de Castela.",
  "alc":"O mestre de Alcântara conseguiu sair com parte dos homens.",
  "rye":"O destino de Jean de Rye não é claro nas fontes.",
  "aya":"López de Ayala foi preso e escreveu depois uma das melhores crônicas da batalha.",
  "men":"Pedro González de Mendoza morreu. A tradição diz que deu o cavalo ao rei.",
  "bri":"A padeira é lenda. Ela só aparece escrita muito tempo depois."},
 x:{
  "primeira cova de lobo":"As covas ficavam cobertas de ramos, em filas. O desenho do jogo segue o que as escavações acharam.",
  "trons disparam":"Fernão Lopes conta que as pedras mataram dois irmãos escudeiros e um inglês.",
  "Os arcos longos":"Froissart dá aos arqueiros ingleses um papel grande. Os cronistas portugueses falam menos deles.",
  "se rompe no centro":"Fernão Lopes conta que os castelhanos entraram pelo meio e que as alas se dobraram sobre eles.",
  "Martim de Macedo":"Martim Gonçalves de Macedo salvou o rei, conta a tradição, matando Sandoval com a acha.",
  "Uma ordem terrível":"Froissart conta que os portugueses mataram os prisioneiros franceses. Outros cronistas não confirmam.",
  "Cavalaria nas carroças":"O mestre de Alcântara atacou as carroças por trás. Foi a última luta do dia.",
  "corre para as carroças":"Nuno Álvares foi até a retaguarda socorrer os peões, já perto do fim.",
  "foge a cavalo":"Doente, o rei saiu numa mula e depois num cavalo. Chegou a Santarém de madrugada.",
  "O rei Juan se entrega":"Isto não aconteceu. O rei escapou para Santarém.",
  "é capturado":"Isto não aconteceu. O rei escapou para Santarém.",
  "Uma padeira":"É lenda. Nenhuma crônica da época fala dela.",
  "Sete! A padeira":"A lenda fala em sete castelhanos escondidos no forno."},
 m:["As perdas portuguesas costumam ser estimadas em menos de mil homens.","As estimativas falam em alguns milhares de castelhanos mortos, muitos deles na fuga."]
};
