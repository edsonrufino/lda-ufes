# Guia para autores

Este guia mostra como escrever um livro com o modelo LDA. Você não precisa saber programar.

Antes de começar, abra o livro no seu computador. Os passos estão no [README](README.md#como-abrir-o-livro-no-seu-computador). Assim, você vê cada mudança no navegador assim que salva o arquivo.

## Sumário

1. [Onde você escreve](#1-onde-você-escreve)
2. [Como preencher os dados do livro](#2-como-preencher-os-dados-do-livro)
3. [Como criar um capítulo](#3-como-criar-um-capítulo)
4. [Como organizar o texto com títulos](#4-como-organizar-o-texto-com-títulos)
5. [Como formatar o texto](#5-como-formatar-o-texto)
6. [Como colocar imagens](#6-como-colocar-imagens)
7. [Como colocar links](#7-como-colocar-links)
8. [Como escrever equações](#8-como-escrever-equações)
9. [Como usar caixas, citações, tabelas e atividades](#9-como-usar-caixas-citações-tabelas-e-atividades)
10. [Como entender os avisos](#10-como-entender-os-avisos)
11. [Antes de publicar](#11-antes-de-publicar)
12. [Glossário](#12-glossário)

## 1. Onde você escreve

Você só mexe na pasta `conteudo`:

- `livro.yaml`: os dados gerais do livro;
- `capitulos`: um arquivo para cada capítulo;
- `imagens`: as figuras e a capa.

Use um editor de texto simples, como o [Visual Studio Code](https://code.visualstudio.com) (gratuito). Não use o Word: ele muda a formatação do arquivo.

## 2. Como preencher os dados do livro

Abra o arquivo `conteudo/livro.yaml`. Ele já vem preenchido com um exemplo.

Troque o texto que está **depois** dos dois-pontos. Não mude o nome antes dos dois-pontos.

```yaml
titulo: Introdução à Física
ano: 2026
autores:
  - nome: Maria Souza
  - nome: João Lima
```

Cuidados:

- **Os espaços no começo da linha importam.** Mantenha o mesmo recuo do exemplo.
- **Linhas que começam com `#` são comentários.** Elas explicam o campo e não aparecem no livro.
- **Use aspas quando o texto tiver dois-pontos.** Exemplo: `rodape: "Edição: 2026"`.

## 3. Como criar um capítulo

1. Na pasta `conteudo/capitulos`, copie um capítulo que já existe.
2. Mude o nome do arquivo. Use letras minúsculas, sem acentos e com hífen no lugar do espaço. O nome vira o endereço da página: `leis-de-newton.mdx` fica em `/leis-de-newton/`.
3. Preencha o cabeçalho do capítulo. É o bloco entre as duas linhas `---`, no início do arquivo:

   ```yaml
   ---
   title: "Leis de Newton"
   order: 2
   subtitle: "Como as forças mudam o movimento"
   ---
   ```

4. Escreva o texto abaixo do cabeçalho.

### Campos do cabeçalho

| Campo | Obrigatório? | O que é |
| --- | --- | --- |
| `title` | Sim | Título do capítulo. |
| `order` | Sim | Posição no sumário: 1, 2, 3… |
| `subtitle` | Não | Frase que aparece abaixo do título. |
| `template` | Não | `chapter` para capítulo numerado (é o padrão) ou `page` para página sem número, como "Apresentação". |
| `cover` | Não | Nome da imagem que aparece no topo do capítulo. A imagem fica em `conteudo/imagens`. |
| `coverAlt` | Não | Descrição da imagem do topo. Deixe `""` se a imagem for só decorativa. |
| `draft` | Não | Use `true` para um capítulo em rascunho. Ele aparece enquanto você escreve, mas fica fora do livro publicado. |

Se faltar um campo obrigatório, o livro não é gerado. O terminal mostra uma mensagem com o nome do arquivo e do campo que falta.

## 4. Como organizar o texto com títulos

O título do capítulo já está no cabeçalho. Dentro do texto, use:

| Você escreve | Vira | Aparece no sumário? |
| --- | --- | --- |
| `## Seção` | título de seção | Sim |
| `### Subseção` | título dentro da seção | Sim, com recuo |
| `#### Item` | título dentro da subseção | Não |

**Não pule níveis.** Depois de `##`, use `###`, e não `####`.

Por quê? Pessoas cegas navegam pelo livro de título em título. Um nível pulado dá a impressão de que falta uma parte.

Não use um `#` sozinho no texto. Esse nível é do título do capítulo. Se você usar, o modelo troca por `##` e mostra um aviso.

## 5. Como formatar o texto

| Você escreve | Resultado |
| --- | --- |
| `**texto**` | **negrito** |
| `_texto_` | _itálico_ |
| `<Strong>texto</Strong>` | negrito na cor do livro |
| `- item` | lista com marcadores |
| `1. item` | lista numerada |

Deixe uma linha em branco entre um parágrafo e outro.

Para que uma expressão não seja quebrada no fim da linha, como "NBR 9050", use `<NoBreak>NBR 9050</NoBreak>`. Isso vale para telas maiores. No celular, a expressão pode quebrar, para o texto caber na tela.

## 6. Como colocar imagens

1. Copie a imagem para a pasta `conteudo/imagens`.
2. No capítulo, escreva:

   ```mdx
   <Figure
     src="grafico-vendas.png"
     alt="Gráfico de barras: as vendas cresceram de 10 mil para 40 mil entre 2020 e 2024."
   >
     Figura 1 – Evolução das vendas. Fonte: IBGE (2024).
   </Figure>
   ```

O texto entre `<Figure>` e `</Figure>` é a legenda. Todos os leitores veem a legenda.

### Como escrever o texto alternativo (`alt`)

O texto alternativo descreve a imagem para quem não pode vê-la. O leitor de tela lê esse texto em voz alta.

- **Toda imagem precisa de `alt`.**
- **Diga o que a imagem mostra e o que ela quer dizer.** Não comece com "Imagem de" ou "Foto de".
- **Seja breve:** até cerca de 150 caracteres.
- **Não repita a legenda.**
- **Imagem só decorativa?** Use `alt=""`. O leitor de tela vai pular a imagem.

| Evite | Prefira |
| --- | --- |
| `alt="gráfico"` | `alt="Gráfico de barras: as vendas cresceram de 10 mil para 40 mil entre 2020 e 2024."` |
| `alt="Imagem de uma célula"` | `alt="Célula animal com núcleo no centro e mitocôndrias em volta."` |

### Gráficos, diagramas e mapas

Essas imagens têm informação demais para caber no `alt`. Acrescente uma descrição completa no campo `descricao`:

```mdx
<Figure
  src="ciclo.svg"
  alt="Diagrama circular com as quatro etapas do ciclo de aprendizagem."
  descricao="A etapa Experiência leva à Reflexão. A Reflexão leva à Conceituação. A Conceituação leva à Experimentação, que volta à Experiência."
>
  Figura 2 – Ciclo de aprendizagem.
</Figure>
```

A descrição aparece num botão "Ver descrição detalhada da imagem", que todo leitor pode abrir.

## 7. Como colocar links

**Para outro capítulo do livro:**

```mdx
[Veja o capítulo sobre as Leis de Newton](../leis-de-newton/)
```

**Para outro site:**

```mdx
<Link href="https://www.ibge.gov.br">site do IBGE</Link>
```

Esse link abre numa nova aba. O modelo avisa isso a quem usa leitor de tela.

**O texto do link deve dizer para onde ele leva.** Muitos leitores de tela listam só os links da página, fora da frase.

| Evite | Prefira |
| --- | --- |
| Para saber mais, [clique aqui](…). | Leia o [relatório anual do IBGE](…). |

## 8. Como escrever equações

Escreva as equações em LaTeX, a linguagem padrão para fórmulas matemáticas. O leitor de tela consegue ler a fórmula parte por parte.

**No meio da frase**, coloque a fórmula entre `$`:

```mdx
A energia é dada por $E = mc^2$.
```

**Em destaque e com número**, use:

```mdx
<Equation id="2.1">

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

</Equation>
```

Deixe uma linha em branco antes e depois de cada `$$`.

Não use imagem de equação: o leitor de tela não consegue ler. Se não houver outra saída, use `<Equation id="2.1" imgSrc="formula.png" alt="…">` e escreva no `alt` como a fórmula é lida em voz alta. Exemplo: "x é igual a menos b, mais ou menos a raiz de b ao quadrado menos 4ac, tudo dividido por 2a".

## 9. Como usar caixas, citações, tabelas e atividades

### Nota

Para uma observação que complementa o texto:

```mdx
<Note>
A gravidade na Lua é cerca de um sexto da gravidade na Terra.
</Note>
```

### Caixa de destaque

```mdx
<Box type="warning">
Use óculos de proteção durante o experimento.
</Box>
```

O tipo aparece escrito no topo da caixa. Assim, ninguém depende só da cor para entender.

| `type` | Aparece escrito |
| --- | --- |
| `info` | Informação |
| `warning` | Atenção |
| `success` | Sucesso |
| `danger` | Cuidado |

### Citação longa

```mdx
<Blockquote fonte="Paulo Freire, Pedagogia da Autonomia">
Ensinar não é transferir conhecimento, mas criar as possibilidades para a sua própria produção ou a sua construção.
</Blockquote>
```

### Tabela

```mdx
<Table caption="Tabela 1 – Planetas do Sistema Solar">

| Planeta | Distância do Sol | Luas |
| ------- | ---------------- | ---- |
| Terra   | 150 milhões de km | 1   |
| Marte   | 228 milhões de km | 2   |

</Table>
```

- O `caption` é o título da tabela. Todos os leitores veem esse título.
- A primeira linha é o cabeçalho das colunas.
- Use tabela só para dados. Não use tabela para posicionar textos ou imagens na página.

### Atividade

```mdx
<Activity title="Atividade 1">
Explique, com suas palavras, a diferença entre massa e peso.
</Activity>
```

## 10. Como entender os avisos

Enquanto você escreve, o modelo confere alguns cuidados de acessibilidade. Quando encontra um problema, ele mostra um aviso no terminal. O aviso diz o arquivo e a linha:

```
[LDA] Verificação de acessibilidade do conteúdo:
  - conteudo/capitulos/leis-de-newton.mdx:42  Imagem "../imagens/foto.jpg" sem texto alternativo. ...
  - conteudo/capitulos/leis-de-newton.mdx:57  Link com texto genérico ("aqui"). Diga para onde o link leva.
```

No exemplo, `:42` quer dizer linha 42. A maioria dos editores mostra o número da linha na margem esquerda.

| Aviso | O que fazer |
| --- | --- |
| Imagem sem texto alternativo | Escreva o `alt`. Veja a [seção 6](#6-como-colocar-imagens). |
| Link com texto genérico | Troque "clique aqui" pelo nome do destino. Veja a [seção 7](#7-como-colocar-links). |
| O título pulou de nível | Use `###` depois de `##`. Veja a [seção 4](#4-como-organizar-o-texto-com-títulos). |
| Título de nível 1 no conteúdo | Troque `#` por `##`. |

Os avisos não impedem a geração do livro. Para impedir a publicação enquanto houver avisos, quem publica pode ativar o modo estrito (`LDA_ESTRITO=1`). Veja o [README](README.md#variáveis-de-ambiente).

## 11. Antes de publicar

Confira cada item:

- [ ] Toda imagem tem `alt`. Imagens decorativas têm `alt=""`.
- [ ] Gráficos, diagramas e mapas têm `descricao`.
- [ ] Os títulos seguem a ordem `##` e `###`, sem pular níveis.
- [ ] Os links dizem para onde levam.
- [ ] As equações estão em LaTeX, e não em imagem.
- [ ] As tabelas têm `caption` e cabeçalho.
- [ ] Nenhuma informação depende só da cor. Evite, por exemplo, "a resposta certa está em vermelho".
- [ ] Os vídeos têm legenda, e os áudios têm transcrição.
- [ ] O terminal não mostra nenhum aviso `[LDA]`.
- [ ] O texto está em linguagem simples (veja abaixo).

### Dicas de linguagem simples

O seu livro também fica mais acessível quando o texto é fácil de entender. A norma ABNT NBR ISO 24495-1 recomenda:

- **Pense em quem vai ler.** O que essa pessoa já sabe? O que ela precisa fazer com o texto?
- **Comece pelo mais importante.**
- **Use frases curtas,** com uma ideia por frase.
- **Prefira a voz ativa.** "A equipe analisou os dados", e não "Os dados foram analisados pela equipe".
- **Use palavras comuns.** Explique cada termo técnico na primeira vez que ele aparece.
- **Use sempre o mesmo nome para a mesma coisa.**
- **Use títulos que digam o que vem na seção.**
- **Use listas** para passos e itens.
- **Peça a alguém do público** para ler o texto antes de publicar.

## 12. Glossário

**Cabeçalho do capítulo:** o bloco entre as linhas `---` no início de cada capítulo. Guarda o título, a ordem e outros dados.

**LaTeX:** linguagem para escrever fórmulas matemáticas com texto. Exemplo: `\frac{a}{b}` vira a fração "a sobre b".

**Leitor de tela:** programa que lê em voz alta o que está na tela. Pessoas cegas ou com baixa visão usam esse programa.

**MDX:** o formato dos capítulos. É texto comum com algumas marcações, como `##` para títulos e `<Figure>` para figuras.

**Terminal:** janela onde você digita comandos para o computador.

**Texto alternativo (`alt`):** descrição curta de uma imagem para quem não pode vê-la.

**YAML:** o formato do arquivo `livro.yaml`. Cada linha tem um nome, dois-pontos e um valor.
