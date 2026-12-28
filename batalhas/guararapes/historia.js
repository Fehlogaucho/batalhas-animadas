// Linhas "Na história" dos avisos: f = por fase, h = por comandante (quando sai da batalha), m = exército [lado 0, lado 1] pela metade, x = por trecho do aviso.
// Cada linha conta o que as fontes dizem, mesmo que a partida tenha seguido outro caminho. Fontes: relatos luso-brasileiros e holandeses da batalha de 19 de fevereiro de 1649, reunidos por historiadores modernos.
const HIST={
 f:{
  "esp":"Era a segunda batalha no mesmo lugar. Dez meses antes, em abril de 1648, os holandeses já tinham perdido ali.",
  "des":"Os holandeses eram cerca de 3.500, contra uns 2.600 de Barreto. Foram atacados quando já voltavam para o Recife.",
  "boq":"Boqueirão era a passagem estreita entre o morro e o alagado. Quem a fechasse cortava a volta para o Recife.",
  "mon":"O coronel Brinck morreu nesta batalha, e os canhões ficaram com os luso-brasileiros.",
  "fug":"A conta mais citada é de 1.045 holandeses mortos, feridos ou presos. Do outro lado, 45 mortos e 200 feridos.",
  "mor":"Barreto não atacou o alto. Esperou os holandeses descerem.",
  "mat":"Os holandeses não entraram na mata. Ficaram no alto até decidir voltar.",
  "noi":"A volta foi de dia, à tarde, e foi aí que veio o ataque.",
  "con":"Os holandeses não avançaram para o sul. Depois desta derrota, quase não saíram mais do Recife."},
 h:{
  "bar":"Barreto sobreviveu e recebeu a rendição do Recife em 1654.",
  "vie":"Fernandes Vieira sobreviveu. Depois governou a Paraíba e Angola.",
  "vid":"Vidal de Negreiros sobreviveu. Depois governou o Maranhão, Pernambuco e Angola.",
  "dia":"Henrique Dias sobreviveu e foi a Portugal cobrar do rei a liberdade dos seus soldados.",
  "cam":"Diogo Camarão sobreviveu. Tinha herdado o comando de Filipe Camarão, morto meses antes.",
  "car":"Dias Cardoso sobreviveu. Hoje é patrono das Forças Especiais do Exército.",
  "bri":"Brinck morreu mesmo nesta batalha, perto das próprias tendas.",
  "gie":"O vice-almirante Gielissen também morreu na batalha, com os marinheiros que lutavam em terra.",
  "els":"Não é certo que Van Elst estivesse aqui. Alguns relatos dizem que ele morreu ou foi preso na primeira batalha.",
  "hau":"A presença de Hautyn também é incerta. Algumas listas o dão por ferido ou morto em 1648."},
 x:{
  "canhões foram tomados":"Os canhões tomados ficaram com o exército de Barreto."},
 m:["As perdas do lado luso-brasileiro foram pequenas: 45 mortos e 200 feridos, na conta mais citada.", "Os holandeses perderam mais de mil homens, quase um em cada três."]
};
