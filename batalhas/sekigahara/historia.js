// Linhas "Na história" dos avisos: f = por fase, h = por comandante (quando sai da batalha), m = exército [lado 0, lado 1] pela metade, x = por trecho do aviso.
// Cada linha conta o que as fontes dizem, mesmo que a partida tenha seguido outro caminho. Os números de Sekigahara variam muito de uma fonte para outra.
const HIST={
 f:{
  "nev":"Os dois exércitos chegaram de noite, debaixo de chuva. A luta só começou quando a neblina abriu, por volta das oito.",
  "man":"A luta ficou empatada por horas. Milhares de homens do Oeste nem saíram do lugar.",
  "mat":"Kobayakawa já trocava cartas com Ieyasu antes da batalha. O tiro contra o monte Matsuo é famoso, mas os historiadores duvidam dele.",
  "tra":"Quatro senhores do pé do monte mudaram de lado logo depois de Kobayakawa. Com isso, o flanco do Oeste ruiu.",
  "shi":"Shimazu atravessou o exército do Leste e fugiu pela estrada de Ise. Perto de 80 dos seus homens chegaram a Satsuma.",
  "esc":"Isto não aconteceu. Na véspera, segundo relatos tardios, Shimazu teria sugerido um ataque noturno, e Ishida recusou.",
  "gua":"A guarda de Tokugawa quase não precisou lutar. A traição decidiu antes.",
  "cer":"Kobayakawa desceu contra o Oeste, e os Mōri nunca saíram do monte Nangu."},
 h:{
  "iey":"Ieyasu saiu vivo e virou xogum em 1603. A família dele governou por mais de 250 anos.",
  "nao":"Naomasa levou um tiro ao perseguir Shimazu e morreu cerca de dois anos depois.",
  "fuk":"Fukushima sobreviveu e ganhou Hiroshima como prêmio.",
  "kur":"Kuroda sobreviveu e recebeu a província de Chikuzen, onde ergueu Fukuoka.",
  "hon":"Honda saiu ileso. Diz a tradição que ele nunca teve um ferimento sério em batalha.",
  "ish":"Ishida fugiu para os montes, foi preso dias depois e executado em Quioto.",
  "sak":"Sakon foi baleado pelos homens de Kuroda. O corpo dele nunca foi identificado.",
  "uki":"Ukita fugiu para Satsuma e acabou exilado na ilha de Hachijō, onde viveu até 1655.",
  "ota":"Ōtani tirou a própria vida no campo, quando a linha dele foi cercada.",
  "shz":"Shimazu Yoshihiro voltou para casa e morreu em 1619, aos 84 anos.",
  "kob":"Kobayakawa ganhou as terras de Ukita e morreu dois anos depois, com cerca de 20 anos.",
  "kik":"Kikkawa segurou os Mōri no monte, mas o clã perdeu a maior parte das terras."},
 x:{
  "monte Sasao":"Ishida tinha alguns canhões no monte Sasao, mas eles não mudaram o resultado.",
  "tiros assustam":"A história do tiro aparece em textos escritos bem depois da batalha.",
  "irrita com os tiros":"A história do tiro aparece em textos escritos bem depois da batalha.",
  "mensageiro":"Cartas decidiram boa parte desta campanha. Ieyasu escreveu a dezenas de senhores antes de sair de Edo."},
 m:["Não há conta segura das perdas do Leste. Elas foram bem menores que as do Oeste.","As contas de mortos do Oeste vão de poucos milhares a mais de 30 mil."]
};
