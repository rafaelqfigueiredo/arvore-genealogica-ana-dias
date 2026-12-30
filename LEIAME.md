# Árvore genealógica — família Dias e Cardoso

Página web com a árvore dos antepassados de uma pessoa de partida e, para cada documento lido,
a imagem como evidência, uma legenda e a transcrição em texto. Funciona sem servidor e sem internet
(só as ligações para os arquivos precisam de rede).

A página está publicada desde o início e cresce aos poucos: cada descoberta entra quando fica
concluída, e a lista de alterações, no separador **Pesquisa**, diz o que mudou e quando.
A pesquisa segue o método [genealogia-pt](https://tomasvsantos.github.io/genealogia-pt/).

## Abrir

- No computador: abrir `index.html` num navegador (duplo clique).
- Por endereço: o repositório publica a raiz do ramo `main` no GitHub Pages
  (**Settings → Pages**, *Deploy from a branch*, `main`, `/ (root)`).
  O repositório é público, por isso tudo o que aqui está fica visível para qualquer pessoa.

## O que há em cada parte

- **Árvore**: uma só árvore a partir da pessoa de partida (n.º 1). Abre na horizontal, da esquerda para
  a direita, com o lado paterno por cima e o materno por baixo; o botão **Vertical** mostra-a de baixo
  para cima, e a escolha fica guardada no navegador. Também se abre por endereço: `#/arvore/horizontal`
  ou `#/arvore/vertical`. Roda do rato para percorrer, Ctrl + roda ou dois dedos para o zoom, arrastar
  para mover, clicar numa pessoa para a ficha.
- **Documentos**: todos os assentos lidos, filtráveis por lado, tipo e texto da transcrição.
- **Pesquisa**: onde a pesquisa está e como retomá-la, o que falta, as pistas por confirmar, as terras em estudo, onde já se procurou, os livros
  lidos e a lista de alterações.
- **Sobre**: rótulos (documentado, provável, hipótese, informação, não sei), pessoas vivas e fontes.

Cada pessoa tem o número de Sosa: a pessoa de partida é o 1, o pai de n é 2n e a mãe 2n+1.
O lado (paterno ou materno) sai do número, por isso não se escreve nos dados.

## Editar

Os dados estão todos em `dados.js` (pessoas, parentes, documentos com legenda e transcrição, pesquisa,
alterações). As imagens vão em `imagens/` (tamanho para web) e `imagens/mini/` (miniaturas).
Para acrescentar um documento: juntar a imagem às duas pastas e uma entrada em `documentos`
com este formato; as pessoas citadas vão pelo `id` (por exemplo `a4`).

```js
{
  "id": "1890-batismo-amadeu", "ano": 1890, "tipo": "Batismo",
  "titulo": "Batismo de …", "data": "…", "local": "…", "cota": "…", "link": "https://…",
  "imagens": [{ "f": "1890-batismo-amadeu.jpg", "legenda": "…" }],
  "pessoas": ["a10"], "parentes": [], "estado": "documentado",
  "nota": "…", "transcricao": ["…"], "duvidas": "…"
}
```

Cada publicação junta uma linha em `alteracoes` e muda `atualizado`.

## Pessoas vivas e imagens

- As pessoas vivas aparecem por extenso, com o acordo da família. O que se sabe delas vem da família e
  está marcado como informação, porque os registos civis com menos de 100 anos não estão em linha.
- As imagens de assentos são reproduções de livros de arquivos públicos consultados em linha.
  A reutilização está sujeita às condições de cada arquivo (no DigitArq, o Despacho n.º 6852/2015).
- Se alguém aqui referido, ou um familiar, pedir uma correção ou que um nome saia, basta editar
  `dados.js` e voltar a publicar.
