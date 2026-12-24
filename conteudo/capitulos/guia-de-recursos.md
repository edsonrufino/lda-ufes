---
titulo: "Guia de recursos"
subtitulo: "Exemplos de todos os recursos disponíveis para autores"
---

Este capítulo mostra cada recurso disponível. Abra o arquivo `conteudo/capitulos/guia-de-recursos.md` para ver como cada exemplo foi escrito e copie o que precisar.

## Títulos e texto

Use `##` para seções e `###` para subseções. Elas entram automaticamente no sumário. **Não pule níveis** (de `##` direto para `####`).

Texto com **negrito**, _itálico_, :destaque[destaque na cor do livro] e um termo que :semquebra[não deve quebrar].

### Listas

1. Primeiro passo
2. Segundo passo
3. Terceiro passo

## Links

Links para outros capítulos: [voltar ao primeiro capítulo](../capitulo-1/).

Links para outros sites: [Diretrizes de Acessibilidade para Conteúdo Web (WCAG)](https://www.w3.org/WAI/standards-guidelines/wcag/).

Evite textos como "clique aqui": diga para onde o link leva.

## Figuras

:::figura[Ciclo de aprendizagem experiencial. Fonte: elaborado pelos autores.]{#fig-ciclo}
![Diagrama circular com quatro etapas ligadas por setas: experiência, reflexão, conceituação e experimentação.](ciclo-aprendizagem.svg)

O diagrama mostra um ciclo. A etapa Experiência leva à Reflexão, que leva à Conceituação, que leva à Experimentação, que volta à Experiência.
:::

As figuras são numeradas sozinhas. Para citar uma figura no texto, use o nome dela depois de `@`: a @fig-ciclo resume as etapas descritas por Kolb [@kolb1984, p. 42].

O texto entre colchetes depois de `:::figura` é a legenda. O :termo[texto alternativo] fica entre os colchetes da imagem e diz o que ela mostra. O parágrafo depois da imagem, opcional, é a descrição detalhada: use para gráficos e diagramas.

## Equações

Escreva equações em LaTeX entre `$` (no meio do texto) ou `$$` (em destaque). Elas são convertidas em MathML, que :termo[leitores de tela]{nome="leitor de tela"} conseguem ler.

No meio do texto: a área do círculo é $A = \pi r^2$.

:::equacao{#eq-bhaskara}
$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$
:::

A @eq-bhaskara dá as raízes de uma equação do segundo grau.

## Notas e caixas

:::nota
Uma nota destaca uma observação complementar ao texto.
:::

:::informacao
Caixa de informação.
:::

:::atencao
Caixa de atenção: o tipo aparece escrito, não só pela cor.
:::

:::sucesso
Caixa de sucesso.
:::

:::cuidado
Caixa de cuidado.
:::

## Citações

Uma citação curta fica no próprio parágrafo, com a referência entre colchetes [@freire1996].

Uma citação longa usa o bloco `:::citacao`:

:::citacao{fonte="Freire (1996, p. 47)"}
Ensinar não é transferir conhecimento, mas criar as possibilidades para a sua própria produção ou a sua construção.
:::

As referências citadas aparecem sozinhas no fim do capítulo, no padrão ABNT, a partir do arquivo `conteudo/referencias.bib`.

## Tabelas

A @tab-formatos compara três formatos de publicação.

:::tabela[Comparação entre formatos de publicação]{#tab-formatos}
| Formato | Funciona sem internet | Adapta ao tamanho da tela |
| ------- | --------------------- | ------------------------- |
| HTML    | Sim, após baixar      | Sim                       |
| PDF     | Sim                   | Não                       |
| EPUB    | Sim                   | Sim                       |
:::

## Atividades

:::atividade[Atividade 1]
Explique, com suas palavras, por que o texto alternativo de uma imagem deve descrever o conteúdo e não apenas dizer "imagem".
:::

As diretrizes de acessibilidade usadas neste modelo são as da WCAG 2.2 [@w3c2023].
