# E Se Você Comandasse?

*Grandes batalhas da humanidade*

Jogo de batalhas históricas em tempo real, direto no navegador. O menu é um globo que se abre em mapa-múndi, com um disco do tempo de 1274 a.C. a 1944.

**Jogar:** https://fehlogaucho.github.io/batalhas-animadas/

Batalhas prontas: Salamina, Gaugamela, Canas, Zama, Alésia, Poitiers (732), Aljubarrota, Constantinopla, Sekigahara, Guararapes, Waterloo e Tuiuti.

## Pastas

| Caminho | O que é |
| --- | --- |
| `index.html`, `app.js`, `globe.js`, `sound.js` | Menu, globo e som |
| `data.js` | Lista de batalhas e idades |
| `comandantes.js` | Biografia de cada comandante |
| `extras.js`, `extras.css` | Escolha por comandante e por idade, ficha e configurações |
| `art/`, `tex/`, `film/`, `lib/` | Miniaturas, mapas, capas dos filmes e three.js |
| `batalhas/<id>/` | Cada batalha, completa e independente |

## Filmes de abertura

O filme de cada batalha fica em `batalhas/<id>/art/intro.mp4`. Os botões de filme do menu só aparecem quando o arquivo existe.

## Motor de luz

`luz.js` é igual em todas as batalhas. Desenha chão, água, tropas, sombras e partículas em WebGL2, numa tela por baixo da tela 2D dos nomes e bandeiras. Sem WebGL2, ou com "Clássico" escolhido na tela inicial, o jogo usa o desenho antigo. Mudou um, copie para as outras pastas.

## Painel da batalha

`painel.js` e `painel.css` são iguais em todas as batalhas. Mudou um, copie para as outras pastas.

- **Tela larga (700 px ou mais):** ilhas soltas sobre o campo. Em cima, placar, velocidade, pausa e opções. Embaixo, o escolhido, as cartas por comandante, as ordens numeradas e o mapa pequeno.
- **Celular em pé:** faixa fina em cima, campo no meio e comando embaixo.
- Cada batalha chama `Painel.init` (título, lados e funções de pausa, câmera, zoom e seleção) e `Painel.tick` a cada quadro. A câmera usa `Painel.folga` e `Painel.desvio` para o campo não terminar atrás dos menus.

## Nova batalha

1. Coloque a batalha em `batalhas/<id>/`, com um `index.html`.
2. No `data.js`, preencha `jogo:'batalhas/<id>/'` e mude `st` para `'pronta'`.
3. Acrescente os comandantes em `comandantes.js`, com o retrato em `art/c_<batalha>_<retrato>.webp`.

## Rodar no computador

O menu usa módulos, então precisa de um servidor local:

```
python3 -m http.server
```

Depois abra http://localhost:8000.

## Créditos

- Fotos do acervo: Wikimedia Commons. Autor e licença de cada foto estão em `batalhas/<id>/acervo-dados.js` e aparecem no jogo.
- Territórios do mapa: Historical Basemaps (GPL-3.0) e Natural Earth.
- 3D do menu: three.js (MIT).
