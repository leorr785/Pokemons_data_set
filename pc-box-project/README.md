# PC de Armazenamento

Abre `index.html` no browser (funciona a abrir o ficheiro diretamente, sem servidor).

## Estrutura
```
index.html
css/
  base.css        variáveis, reset, fontes, botão de mute
  room.css        cena do computador
  box.css         interface da box, painéis, slots, party
  responsive.css  telemóvel e prefers-reduced-motion
js/
  audio.js        sons (Web Audio) e mute
  utils.js        helpers ($, esc) e estado (S)
  ui.js           renderização + PC.load()
  controls.js     rato, teclado, filtro, navegação de boxes
  scenes.js       transição sala ↔ box e atalhos globais
data/
  mock-data.js    dados de teste (substituir pela base de dados)
assets/
  fonts/ images/ sounds/
```
Ordem dos scripts em `index.html` importa (são scripts clássicos, partilham variáveis globais).

## Ligar dados reais
```js
PC.load({
  boxes: [{ name: "Box 1", slots: [ /* 30 × mon ou null */ ] }],
  party: [ /* 6 × mon ou null */ ]
});
```
`mon = { name, level, nature, ability, moves: [..], sprite?, hue? }`

Em `js/scenes.js`, a função `start()` chama `PC.load(mock())` se ainda não houver dados. Troca por o teu fetch/loader.

## Atalhos
Setas mover · Q/E ou PageUp/PageDown mudar box · F filtro · M mute · Esc voltar
