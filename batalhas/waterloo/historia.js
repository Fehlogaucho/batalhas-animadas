// Linhas "Na história" dos avisos: f = por fase, h = por comandante (quando sai da batalha), m = exército [lado 0, lado 1] pela metade, x = por trecho do aviso.
// Cada linha conta o que as fontes dizem, mesmo que a partida tenha seguido outro caminho.
const HIST={
 f:{
  "hou":"O ataque a Hougoumont começou perto das onze e meia. A casa resistiu o dia inteiro.",
  "der":"As colunas subiram por volta de uma e meia e foram desfeitas pela cavalaria pesada britânica.",
  "ney":"Foram cerca de doze cargas em duas horas. Nenhum quadrado foi rompido.",
  "pla":"Os primeiros prussianos atacaram perto das quatro e meia. Plancenoit trocou de mãos várias vezes.",
  "lhs":"La Haye Sainte caiu por volta das seis, quando a munição acabou.",
  "gua":"A Guarda subiu às sete e meia e recuou sob o fogo de Maitland e do 52º.",
  "fug":"Às oito e quinze, Wellington mandou a linha inteira avançar.",
  "lam":"Isto não aconteceu. Napoleão esperou o chão secar e só atacou perto das onze e meia.",
  "gro":"Grouchy ouviu os canhões de longe e continuou atrás de outro corpo prussiano, em Wavre.",
  "ata":"Wellington só saiu da crista no fim do dia, depois que a Guarda recuou.",
  "bru":"Os franceses nunca chegaram a Mont-Saint-Jean. O povo de Bruxelas ouviu os canhões e muita gente fugiu.",
  "ret":"Napoleão preferiu arriscar a Guarda. O exército se desfez em menos de uma hora."},
 h:{
  "wel":"Wellington saiu ileso, embora quase todos os seus ajudantes tenham sido feridos ou mortos.",
  "pic":"Picton morreu com um tiro na cabeça ao mandar a divisão avançar.",
  "uxb":"Uxbridge perdeu a perna no fim do dia e viveu mais 39 anos.",
  "mac":"Macdonell foi ferido, mas ficou no comando da casa. Morreu em 1857, já general.",
  "bag":"Baring perdeu mais de um cavalo no dia, sobreviveu e escreveu o relato da defesa.",
  "ora":"O príncipe levou um tiro no ombro. Em 1840 virou o rei Guilherme II dos Países Baixos.",
  "blu":"Blücher saiu inteiro e mandou perseguir os franceses durante a noite.",
  "nap":"Napoleão deixou o campo dentro de um quadrado da Guarda e abdicou quatro dias depois.",
  "ney":"Ney perdeu vários cavalos e saiu vivo. Foi fuzilado em Paris em dezembro de 1815.",
  "jeb":"Jérôme sobreviveu e viu o sobrinho virar Napoleão III.",
  "erl":"D’Erlon fugiu para a Baviera e virou marechal em 1843.",
  "lbo":"Lobau foi capturado naquela noite. Virou marechal em 1831.",
  "cam":"Cambronne foi ferido na cabeça e capturado perto do fim."},
 x:{
  "O portão de Hougoumont é fechado":"Macdonell e poucos homens fecharam o portão. Dos franceses que entraram, conta-se que só um menino tambor foi poupado.",
  "não para e vai até os canhões":"A cavalaria pesada foi longe demais. Os lanceiros a pegaram na volta, e o general Ponsonby morreu ali.",
  "Hougoumont pega fogo":"Granadas incendiaram os prédios no meio da tarde. Muitos feridos morreram lá dentro.",
  "La Haye Sainte cai":"Dos cerca de 400 homens de Baring, perto de 40 ainda podiam lutar no fim.",
  "De pé, guardas":"Os homens de Maitland estavam deitados e atiraram a poucos metros.",
  "A Guarda recua":"O grito correu pelo exército francês e quebrou o ânimo de todos.",
  "encravados":"Isto não aconteceu. Bastava um prego no ouvido das peças, e ninguém se lembrou.",
  "se encontram perto":"Os dois se encontraram por volta das nove. Blücher teria dito em francês: “Quelle affaire!”"},
 m:["Os aliados e os prussianos tiveram perto de 24 mil mortos e feridos.","Os franceses tiveram mais de 25 mil mortos e feridos, além de milhares de prisioneiros."]
};
