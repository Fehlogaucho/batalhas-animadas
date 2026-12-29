// Linhas "Na história" dos avisos: f = por fase, h = por comandante (quando sai da batalha), m = exército [lado 0, lado 1] pela metade, x = por trecho do aviso.
// Cada linha conta o que as fontes dizem, mesmo que a partida tenha seguido outro caminho. Fonte principal: César, Guerra das Gálias, livro 7 (68 a 90). Só temos o lado do vencedor.
const HIST={
 f:{
  "lin":"César diz que a linha de dentro tinha 11 milhas romanas, uns 16 km, com 23 fortes.",
  "fome":"César conta que os mandúbios pediram para ser presos em troca de comida, e que ele mandou recusar.",
  "rel":"A luta de cavalaria foi do meio-dia até quase o pôr do sol, à vista dos três exércitos.",
  "noi":"Os gauleses levaram feixes, escadas e ganchos. Muitos se feriram nas armadilhas antes de chegar à paliçada.",
  "rea":"César diz que Vercassivelauno levou 60 mil homens escolhidos, por trás do morro, durante a noite.",
  "ass":"Este assalto não existiu. Em Gergóvia, meses antes, um ataque parecido custou quase 700 romanos.",
  "fuga":"Esta fuga não existiu. Só a cavalaria saiu, de noite, antes de o cerco se fechar.",
  "ger":"Este ataque geral não existiu. César conta que boa parte do socorro não entrou na luta do último dia.",
  "rom":"Em 52 a.C. as linhas não caíram, mas César escreve que os homens dele já não tinham armas nem força.",
  "ren":"César escreveu que Vercingetórix foi entregue. Plutarco, mais de cem anos depois, conta uma cena a cavalo que talvez seja lenda."},
 h:{
  "ces":"César sobreviveu a Alésia. Foi morto em Roma oito anos depois, em 44 a.C.",
  "lab":"Labieno sobreviveu. Na guerra civil, trocou de lado e morreu lutando contra César, em 45 a.C.",
  "ant":"Marco Antônio sobreviveu e, anos depois, disputou o poder de Roma ao lado de Cleópatra.",
  "bru":"Décimo Bruto sobreviveu. Estava entre os homens que mataram César em 44 a.C.",
  "tre":"Trebônio sobreviveu. Também participou da conspiração contra César.",
  "reg":"Regino comandava o campo do norte com Canínio Rébilo. Os dois tinham duas legiões.",
  "ver":"Vercingetórix se rendeu, ficou seis anos preso e foi morto em Roma, em 46 a.C.",
  "cri":"Critognato só aparece uma vez no livro de César, num discurso. Não se sabe o que houve com ele.",
  "com":"Cômio escapou de Alésia e, mais tarde, fugiu para a Britânia.",
  "vca":"Vercassivelauno foi preso vivo durante a fuga.",
  "sed":"Sédulo, chefe dos lemovices, morreu no monte Réa.",
  "vir":"Viridomaro era um dos quatro chefes do socorro. César não conta o fim dele."},
 x:{
  "manto vermelho":"César diz que os homens o reconheceram de longe pela cor do manto que usava nas batalhas.",
  "dar a volta por fora":"Quando essa cavalaria apareceu nas costas, os gauleses do monte Réa viraram e fugiram.",
  "os germanos":"César conta que foram os germanos que romperam a cavalaria gaulesa, num só ponto.",
  "seis coortes":"César deu a Labieno liberdade para sair e atacar se não desse mais para segurar a linha.",
  "sete coortes":"César mandou primeiro Bruto, depois Fábio, e por fim foi ele mesmo com tropas descansadas."},
 m:["César não diz quantos homens perdeu. Estimativas modernas falam em cerca de 12 mil, entre mortos e feridos.", "César escreveu que, sem o cansaço dos romanos, todo o exército gaulês teria sido destruído na fuga."]
};
