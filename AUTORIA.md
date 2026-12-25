# Guia para autores

Este guia mostra como montar um livro com o modelo LDA. Ele é para quem cuida dos arquivos do livro: a equipe de produção ou o autor que quer escrever direto no modelo. Você não precisa saber programar.

**O autor escreve no Word ou no Google Docs?** Envie a ele o guia [Como preparar seu texto](para-autores/como-preparar-seu-texto.md) e o [documento de exemplo](para-autores/exemplo-de-capitulo.docx). Quando o texto chegar, transforme-o em capítulo com o importador (veja [Se o texto veio do Word ou do Google Docs](#se-o-texto-veio-do-word-ou-do-google-docs)).

Antes de começar, abra o livro no seu computador. Os passos estão no [README](README.md#como-abrir-o-livro-no-seu-computador). Assim, você vê cada mudança no navegador assim que salva o arquivo.

## Sumário

1. [Onde você escreve](#1-onde-você-escreve)
2. [Como preencher os dados do livro](#2-como-preencher-os-dados-do-livro)
3. [Como criar um capítulo e definir a ordem](#3-como-criar-um-capítulo-e-definir-a-ordem)
4. [Como organizar o texto com títulos](#4-como-organizar-o-texto-com-títulos)
5. [Como formatar o texto](#5-como-formatar-o-texto)
6. [Como colocar imagens](#6-como-colocar-imagens)
7. [Como colocar links](#7-como-colocar-links)
8. [Como escrever equações](#8-como-escrever-equações)
9. [Como usar caixas, citações, tabelas e atividades](#9-como-usar-caixas-citações-tabelas-e-atividades)
10. [Como citar figuras, tabelas e equações no texto](#10-como-citar-figuras-tabelas-e-equações-no-texto)
11. [Como citar autores e montar as referências](#11-como-citar-autores-e-montar-as-referências)
12. [Como entender os avisos](#12-como-entender-os-avisos)
13. [Antes de publicar](#13-antes-de-publicar)
14. [Glossário](#14-glossário)

## 1. Onde você escreve

Você só mexe na pasta `conteudo`:

- `livro.yaml`: os dados gerais do livro;
- `sumario.yaml`: a ordem dos capítulos;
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

## 3. Como criar um capítulo e definir a ordem

1. Na pasta `conteudo/capitulos`, copie um capítulo que já existe.
2. Mude o nome do arquivo. Use letras minúsculas, sem acentos e com hífen no lugar do espaço. O nome vira o endereço da página: `leis-de-newton.md` fica em `/leis-de-newton/`.
3. Preencha o cabeçalho do capítulo. É o bloco entre as duas linhas `---`, no início do arquivo:

   ```yaml
   ---
   titulo: "Leis de Newton"
   subtitulo: "Como as forças mudam o movimento"
   ---
   ```

4. Escreva o texto abaixo do cabeçalho.
5. Coloque o nome do arquivo, sem o `.md`, no `conteudo/sumario.yaml`, na posição em que o capítulo deve aparecer.

### Campos do cabeçalho

| Campo | Obrigatório? | O que é |
| --- | --- | --- |
| `titulo` | Sim | Título do capítulo. |
| `subtitulo` | Não | Frase que aparece abaixo do título. |
| `tipo` | Não | `capitulo` para capítulo numerado (é o padrão) ou `pagina` para página sem número, como "Apresentação". |
| `capa` | Não | Nome da imagem que aparece no topo do capítulo. A imagem fica em `conteudo/imagens`. |
| `capaAlt` | Não | Descrição da imagem do topo. Deixe `""` se a imagem for só decorativa. |
| `rascunho` | Não | Use `true` para um capítulo em rascunho. Ele aparece enquanto você escreve, mas fica fora do livro publicado. |

Se faltar um campo obrigatório ou se um nome estiver errado, o livro não é gerado. O terminal mostra o arquivo e o campo com problema.

### A ordem do livro: `sumario.yaml`

O arquivo `conteudo/sumario.yaml` lista os capítulos na ordem em que aparecem. Os capítulos são numerados nessa ordem. Páginas (`tipo: pagina`) não recebem número.

```yaml
- apresentacao
- leis-de-newton
- energia
```

Para agrupar capítulos em partes, use `parte` e `capitulos`:

```yaml
- apresentacao
- parte: "Parte I – Mecânica"
  capitulos:
    - leis-de-newton
    - energia
- parte: "Parte II – Ondas"
  capitulos:
    - som
```

Cuidados:

- **Um capítulo que não estiver no `sumario.yaml` não aparece no livro.** O terminal avisa.
- **Se o `sumario.yaml` citar um arquivo que não existe,** o livro não é gerado, e o terminal mostra os nomes disponíveis.

### Se o texto veio do Word ou do Google Docs

O importador transforma o arquivo do autor em capítulo. Ele cria o arquivo `.md`, copia as imagens, monta as figuras e tabelas com legenda, converte as equações e lista o que você ainda precisa resolver.

**Antes da primeira vez,** instale o [Pandoc](https://pandoc.org/installing.html), o programa que lê arquivos do Word. Basta baixar o instalador e seguir os passos. Para conferir, digite `pandoc --version` no terminal.

**Para importar:**

1. Guarde o arquivo do autor em qualquer pasta. Do Google Docs, baixe em *Arquivo → Fazer download → Microsoft Word (.docx)*.
2. No terminal, na pasta do livro, digite (troque pelo caminho do arquivo):

   ```bash
   npm run importar -- caminho/do/capitulo.docx
   ```

3. O terminal mostra o capítulo criado e uma lista numerada de **pendências**. Exemplo: "Imagem sem texto alternativo" ou "O título pula do nível 2 para o 4".
4. Abra o capítulo em `conteudo/capitulos`, resolva cada pendência e confira o resultado no navegador.

O importador reconhece:

| No arquivo do autor | No capítulo |
| --- | --- |
| Estilos Título 1, 2 e 3 | Título do capítulo, `##` e `###` |
| Imagem com texto alternativo e legenda "Figura 1 – ..." seguida de "Fonte: ..." | `:::figura[Legenda. Fonte: ...]` |
| Tabela com legenda "Tabela 1 – ..." acima | `:::tabela[Legenda]` |
| Equação do editor de equações | Equação em LaTeX (`$$ ... $$`) |
| Nota de rodapé | Nota de rodapé (`[^1]`) |
| Marcadores `[ATIVIDADE: Título]` ... `[FIM DA ATIVIDADE]` | `:::atividade[Título]` |
| `[NOTA]`, `[ATENÇÃO]`, `[SAIBA MAIS]` ... `[FIM DA ...]` | `:::nota`, `:::atencao`, `:::informacao` |
| `[CITAÇÃO: Autor, ano]` ... `[FIM DA CITAÇÃO]` | `:::citacao{fonte="Autor, ano"}` |

Opções:

- `--nome leis-de-newton`: escolhe o nome do arquivo. Sem ela, o nome vem do título.
- `--substituir`: troca um capítulo que já existe. Use com cuidado: as correções feitas nele se perdem.
- `--sem-sumario`: não acrescenta o capítulo ao `sumario.yaml`.

O importador também aceita Markdown (`.md`), como o que o Google Docs exporta em *Arquivo → Fazer download → Markdown*.

> **Importante:** depois da importação, o `.md` passa a ser o texto oficial. Peça ao autor que mande as próximas correções por comentário ou lista, e faça-as no `.md`. Se o autor mandar um `.docx` novo, importar de novo apaga tudo o que você já corrigiu.

O importador não cria referências cruzadas (`@fig-...`) nem citações do `.bib` (`[@chave]`). Acrescente esses recursos à mão, se quiser (seções [10](#10-como-citar-figuras-tabelas-e-equações-no-texto) e [11](#11-como-citar-autores-e-montar-as-referências)).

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
| `:destaque[texto]` | negrito na cor do livro |
| `:termo[palavra]` | palavra com explicação, que o leitor abre no próprio texto |
| `- item` | lista com marcadores |
| `1. item` | lista numerada |

Deixe uma linha em branco entre um parágrafo e outro.

Para que uma expressão não seja quebrada no fim da linha, como "NBR 9050", use `:semquebra[NBR 9050]`. Isso vale para telas maiores. No celular, a expressão pode quebrar, para o texto caber na tela.

### Palavras explicadas no texto

1. Escreva a palavra e a explicação em `conteudo/glossario.yaml`:

   ```yaml
   - termo: leitor de tela
     definicao: Programa que lê em voz alta, ou mostra em braille, o que aparece na tela.
   ```

2. No capítulo, marque a palavra com `:termo[leitor de tela]`.
3. Se o texto for diferente do termo do glossário, diga qual é o termo: `:termo[leitores de tela]{nome="leitor de tela"}`.

Se a palavra não estiver no glossário, ela fica como texto comum e aparece um aviso. Marque cada termo só na primeira vez que ele surgir no capítulo.

A caixa da explicação tem o botão **Ver em Libras**. Ele abre o VLibras, serviço do governo federal, e traduz o termo. A tradução é automática: confira o resultado com uma pessoa que saiba Libras, principalmente em termos técnicos. Para tirar o botão do livro, escreva `vlibras: false` em `acessibilidade`, no arquivo `conteudo/livro.yaml`.

### Palavras em outro idioma

Marque o idioma para o leitor de tela usar a pronúncia certa:

```md
O termo <span lang="en">open source</span> aparece em vários textos.
```

Use `en` para inglês, `es` para espanhol e `fr` para francês. Não é preciso marcar nomes próprios nem palavras já comuns em português, como "software".

### Recursos que ainda têm falhas

Evite estes três até o modelo ser corrigido (veja a [revisão de qualidade](QUALIDADE.md#o-que-corrigir)):

- **Bloco de código:** o texto quase não aparece no tema claro.
- **Nota de rodapé:** o leitor de tela anuncia o título em inglês. Se puder, use uma caixa `:::nota`.
- **Vídeo incorporado:** pode passar da largura da tela no celular. Prefira um link para o vídeo.

## 6. Como colocar imagens

1. Copie a imagem para a pasta `conteudo/imagens`.
2. No capítulo, escreva:

   ```md
   :::figura[Evolução das vendas. Fonte: IBGE (2024).]
   ![Gráfico de barras: as vendas cresceram de 10 mil para 40 mil entre 2020 e 2024.](grafico-vendas.png)
   :::
   ```

O texto entre colchetes logo depois de `:::figura` é a **legenda**. Todos os leitores veem a legenda.

**Não escreva "Figura 1" na legenda.** O livro numera as figuras sozinho, na ordem em que aparecem: Figura 2.1, Figura 2.2… no capítulo 2. Se um capítulo mudar de lugar, os números mudam junto.

O texto entre os colchetes da imagem, depois de `!`, é o **texto alternativo**.

Basta escrever o nome do arquivo: o livro procura a imagem na pasta `conteudo/imagens`.

Uma imagem sem legenda pode ficar fora do bloco: `![texto alternativo](foto.jpg)`.

### Como escrever o texto alternativo

O texto alternativo descreve a imagem para quem não pode vê-la. O leitor de tela lê esse texto em voz alta.

- **Toda imagem precisa de texto alternativo.**
- **Diga o que a imagem mostra e o que ela quer dizer.** Não comece com "Imagem de" ou "Foto de".
- **Seja breve:** até cerca de 150 caracteres.
- **Não repita a legenda.**
- **Imagem só decorativa?** Deixe os colchetes vazios: `![](enfeite.png)`. O livro avisa, para você confirmar que é decorativa.

| Evite | Prefira |
| --- | --- |
| `![gráfico](vendas.png)` | `![Gráfico de barras: as vendas cresceram de 10 mil para 40 mil entre 2020 e 2024.](vendas.png)` |
| `![Imagem de uma célula](celula.png)` | `![Célula animal com núcleo no centro e mitocôndrias em volta.](celula.png)` |

### Gráficos, diagramas e mapas

Essas imagens têm informação demais para caber no texto alternativo. Escreva uma descrição completa **depois da imagem, dentro do bloco**:

```md
:::figura[Ciclo de aprendizagem.]
![Diagrama circular com as quatro etapas do ciclo de aprendizagem.](ciclo.svg)

A etapa Experiência leva à Reflexão. A Reflexão leva à Conceituação.
A Conceituação leva à Experimentação, que volta à Experiência.
:::
```

A descrição aparece num botão "Ver descrição detalhada da imagem", que todo leitor pode abrir.

## 7. Como colocar links

**Para outro capítulo do livro:**

```md
[Veja o capítulo sobre as Leis de Newton](../leis-de-newton/)
```

**Para outro site:**

```md
[site do IBGE](https://www.ibge.gov.br)
```

Os links abrem na mesma aba. Assim, o leitor decide se quer abrir em outra aba, e o botão "voltar" do navegador continua funcionando.

**O texto do link deve dizer para onde ele leva.** Muitos leitores de tela listam só os links da página, fora da frase.

| Evite | Prefira |
| --- | --- |
| Para saber mais, [clique aqui](…). | Leia o [relatório anual do IBGE](…). |

## 8. Como escrever equações

Escreva as equações em LaTeX, a linguagem padrão para fórmulas matemáticas. O leitor de tela consegue ler a fórmula parte por parte.

**No meio da frase**, coloque a fórmula entre `$`:

```md
A energia é dada por $E = mc^2$.
```

**Em destaque e com número**, use:

```md
:::equacao
$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$
:::
```

**Preço em reais:** escreva uma barra invertida antes do cifrão, assim: `R\$ 10`. Sem ela, dois preços no mesmo parágrafo viram uma fórmula, e o sistema não avisa. Se o texto veio do Word pelo importador, isso já está feito.

Não use imagem de equação: o leitor de tela não consegue ler. Se não houver outra saída, use uma figura e escreva no texto alternativo como a fórmula é lida em voz alta. Exemplo: "x é igual a menos b, mais ou menos a raiz de b ao quadrado menos 4ac, tudo dividido por 2a".

## 9. Como usar caixas, citações, tabelas e atividades

Todos estes recursos usam a mesma forma: uma linha que abre com `:::` e o nome do bloco, o conteúdo, e uma linha só com `:::` para fechar.

### Nota

Para uma observação que complementa o texto:

```md
:::nota
A gravidade na Lua é cerca de um sexto da gravidade na Terra.
:::
```

### Caixas de destaque

```md
:::atencao
Use óculos de proteção durante o experimento.
:::
```

O tipo aparece escrito no topo da caixa. Assim, ninguém depende só da cor para entender.

| Bloco | Aparece escrito |
| --- | --- |
| `:::informacao` | Informação |
| `:::atencao` | Atenção |
| `:::sucesso` | Sucesso |
| `:::cuidado` | Cuidado |

Para trocar o texto do topo, escreva-o entre colchetes: `:::atencao[Antes de começar]`.

### Citação longa

```md
:::citacao{fonte="Paulo Freire, Pedagogia da Autonomia"}
Ensinar não é transferir conhecimento, mas criar as possibilidades para a sua própria produção ou a sua construção.
:::
```

### Tabela

```md
:::tabela[Planetas do Sistema Solar]
| Planeta | Distância do Sol  | Luas |
| ------- | ----------------- | ---- |
| Terra   | 150 milhões de km | 1    |
| Marte   | 228 milhões de km | 2    |
:::
```

- O texto entre colchetes é o título da tabela. Todos os leitores veem esse título. Não escreva "Tabela 1": o número é automático.
- A primeira linha é o cabeçalho das colunas.
- Use tabela só para dados. Não use tabela para posicionar textos ou imagens na página.

### Atividade

```md
:::atividade[Atividade 1]
Explique, com suas palavras, a diferença entre massa e peso.
:::
```

## 10. Como citar figuras, tabelas e equações no texto

Dê um nome à figura, tabela ou equação, entre chaves e depois de `#`, na linha que abre o bloco:

```md
:::figura[Ciclo de aprendizagem.]{#fig-ciclo}
![Diagrama circular com as quatro etapas do ciclo.](ciclo.svg)
:::
```

No texto, escreva o nome depois de `@`:

```md
A @fig-ciclo mostra as quatro etapas.
```

No livro, `@fig-ciclo` vira um link com o número certo: "A **Figura 2.1** mostra as quatro etapas". O número se atualiza sozinho se a figura mudar de lugar, até mesmo se ela estiver em outro capítulo.

| O que citar | Comece o nome com | Exemplo |
| --- | --- | --- |
| Figura | `fig-` | `{#fig-ciclo}` e `@fig-ciclo` |
| Tabela | `tab-` | `{#tab-planetas}` e `@tab-planetas` |
| Equação | `eq-` | `{#eq-bhaskara}` e `@eq-bhaskara` |

Regras para o nome: letras minúsculas sem acento, números e hífens. Cada nome só pode ser usado uma vez no livro inteiro.

## 11. Como citar autores e montar as referências

As referências ficam num só arquivo, `conteudo/referencias.bib`, no formato BibTeX. A maioria dos gerenciadores de referências exporta nesse formato: Zotero, Mendeley e Google Acadêmico.

Cada referência tem uma **chave**, a primeira palavra depois da chave de abertura:

```bibtex
@book{freire1996,
  author    = {Freire, Paulo},
  title     = {Pedagogia da autonomia},
  publisher = {Paz e Terra},
  address   = {São Paulo},
  year      = {1996}
}
```

No texto, cite com a chave entre colchetes, depois de `@`:

| Você escreve | Resultado |
| --- | --- |
| `[@freire1996]` | (Freire, 1996) |
| `[@freire1996, p. 47]` | (Freire, 1996, p. 47) |
| `[@freire1996; @kolb1984]` | (Freire, 1996; Kolb, 1984) |

O livro monta sozinho a seção **Referências**, no padrão ABNT, no fim de cada capítulo que faz citações. Ela traz só as obras citadas naquele capítulo. Cada citação no texto é um link para a sua referência.

Cuidados:

- **Não escreva a lista de referências à mão** nos capítulos que usam citações. Ela seria repetida.
- **Não use `@` nos comentários do arquivo `.bib`** (linhas que começam com `%`). O `@` marca o início de uma referência.
- **Uma chave que não existe** no `.bib` aparece como texto e gera aviso.

## 12. Como entender os avisos

Enquanto você escreve, o modelo confere alguns cuidados de acessibilidade. Quando encontra um problema, ele mostra um aviso no terminal. O aviso diz o arquivo e a linha:

```
[LDA] Verificação de acessibilidade do conteúdo:
  - conteudo/capitulos/leis-de-newton.md:42  Imagem "foto.jpg" sem texto alternativo. ...
  - conteudo/capitulos/leis-de-newton.md:57  Link com texto genérico ("aqui"). Diga para onde o link leva.
```

Se você trabalha direto no GitHub, sem terminal, os avisos ficam em **Actions**: abra a última linha, depois **build** e **Gerar o livro**.

No exemplo, `:42` quer dizer linha 42. A maioria dos editores mostra o número da linha na margem esquerda.

| Aviso | O que fazer |
| --- | --- |
| Imagem sem texto alternativo | Escreva o texto alternativo. Veja a [seção 6](#6-como-colocar-imagens). |
| Bloco desconhecido | Confira o nome depois de `:::`. Os nomes estão na [seção 9](#9-como-usar-caixas-citações-tabelas-e-atividades). |
| Figura sem imagem, tabela sem tabela | Coloque a imagem ou a tabela entre as linhas `:::` do bloco. |
| Referência não encontrada | Confira se o nome depois de `@` é igual ao que está entre chaves no bloco. Veja a [seção 10](#10-como-citar-figuras-tabelas-e-equações-no-texto). |
| Identificador usado em mais de um lugar | Dê um nome diferente a cada figura, tabela e equação. |
| Link com texto genérico | Troque "clique aqui" pelo nome do destino. Veja a [seção 7](#7-como-colocar-links). |
| O título pulou de nível | Use `###` depois de `##`. Veja a [seção 4](#4-como-organizar-o-texto-com-títulos). |
| Título de nível 1 no conteúdo | Troque `#` por `##`. |

Os avisos não impedem a geração do livro. Para impedir a publicação enquanto houver avisos, quem publica pode ativar o modo estrito (`LDA_ESTRITO=1`). Veja o [README](README.md#variáveis-de-ambiente).

## 13. Antes de publicar

Confira cada item:

- [ ] Toda imagem tem texto alternativo. Imagens decorativas têm os colchetes vazios.
- [ ] Gráficos, diagramas e mapas têm descrição detalhada.
- [ ] Os títulos seguem a ordem `##` e `###`, sem pular níveis.
- [ ] Os links dizem para onde levam.
- [ ] As equações estão em LaTeX, e não em imagem.
- [ ] Os preços em reais aparecem certos na prévia (`R\$ 10`).
- [ ] As tabelas têm título e cabeçalho.
- [ ] As legendas não trazem "Figura 1" ou "Tabela 1" escritos à mão.
- [ ] Todas as obras citadas estão no `referencias.bib`.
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

## 14. Glossário

**BibTeX:** formato de arquivo para guardar referências bibliográficas. Gerenciadores como o Zotero exportam nesse formato.

**Cabeçalho do capítulo:** o bloco entre as linhas `---` no início de cada capítulo. Guarda o título, a ordem e outros dados.

**LaTeX:** linguagem para escrever fórmulas matemáticas com texto. Exemplo: `\frac{a}{b}` vira a fração "a sobre b".

**Leitor de tela:** programa que lê em voz alta o que está na tela. Pessoas cegas ou com baixa visão usam esse programa.

**Markdown:** o formato dos capítulos. É texto comum com algumas marcações, como `##` para títulos e `**` para negrito. O LDA acrescenta os blocos com `:::`, como `:::nota` e `:::figura`.

**Terminal:** janela onde você digita comandos para o computador.

**Texto alternativo:** descrição curta de uma imagem para quem não pode vê-la.

**YAML:** o formato do arquivo `livro.yaml`. Cada linha tem um nome, dois-pontos e um valor.
