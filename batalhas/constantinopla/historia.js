// Linhas "Na história" dos avisos: f = por fase, h = por comandante (quando sai da batalha), m = exército [lado 0, lado 1] pela metade, x = por trecho do aviso.
// Cada linha conta o que as fontes dizem, mesmo que a partida tenha seguido outro caminho. Fontes: relatos do cerco de 1453 (Barbaro, Leonardo de Quios, Ducas, Calcocondilas) reunidos por historiadores modernos.
const HIST={
 f:{
  "irr":"O último ataque começou de madrugada, em 29 de maio de 1453. Durou até o sol nascer.",
  "ana":"Os anatólios chegaram a entrar por uma abertura feita pela grande bombarda, mas não conseguiram ficar.",
  "sort":"Não houve essa saída. A bombarda, porém, demorava cerca de três horas para recarregar, e os defensores aproveitavam para consertar a muralha.",
  "cav":"A cavalaria otomana não entrou pela brecha. O ataque foi todo feito a pé.",
  "jan":"Os janízaros avançaram perto do amanhecer, contra homens que lutavam havia horas.",
  "fall":"A cidade caiu naquela manhã, depois de 53 dias de cerco.",
  "cou":"Halil Paxá pediu mesmo o fim do cerco, dias antes do último ataque. O sultão ficou com Zaganos."},
 h:{
  "con":"Constantino XI morreu naquela manhã, mas os relatos não concordam sobre como nem onde.",
  "giu":"Giustiniani foi ferido no último ataque e levado de navio. Morreu dias depois, e a saída dele abalou a defesa.",
  "min":"Minotto não morreu na muralha. Foi preso e executado logo depois da queda.",
  "teo":"Teófilo morreu na defesa. Conta-se que preferiu isso a ver a cidade tomada.",
  "not":"Notaras sobreviveu ao ataque, mas foi executado por ordem do sultão poucos dias depois.",
  "meh":"Mehmed II saiu vitorioso, aos 21 anos, e fez da cidade a sua capital.",
  "isa":"Ishak Paxá sobreviveu e foi grão-vizir anos depois.",
  "zag":"Zaganos sobreviveu e tomou o lugar de Halil como grão-vizir.",
  "hal":"Halil Paxá não morreu na batalha. O próprio sultão mandou executá-lo semanas depois.",
  "has":"Hasan teria sido o primeiro a subir na muralha e morrido ali. Essa história só aparece por escrito no século 16."},
 x:{
  "Giustiniani foi ferido":"As fontes discordam até sobre a gravidade. O veneziano Barbaro, que não gostava de genoveses, disse que o ferimento era leve.",
  "Kerkoporta":"A história da porta esquecida vem de um só cronista, Ducas. Muitos historiadores duvidam dela."},
 m:["Eram poucos defensores para uma muralha enorme. A estimativa mais comum é de uns 7 mil homens.", "Os cronistas da época falam em até 300 mil otomanos. Os historiadores de hoje calculam entre 50 mil e 80 mil."]
};
