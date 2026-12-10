# Guia de autoria

Este guia é para quem escreve o livro. Você só precisa mexer na pasta `conteudo/`.

## 1. Dados do livro: `conteudo/livro.yaml`

Título, autores, texto de apresentação, imagem da capa, rodapé e ficha catalográfica. O arquivo tem comentários explicando cada campo. Cuidado com o recuo: no YAML, os espaços no começo da linha importam.

## 2. Capítulos: `conteudo/capitulos/`

Cada capítulo é um arquivo `.mdx` (Markdown com alguns componentes extras). O nome do arquivo vira o endereço da página: `introducao.mdx` → `/introducao/`. Use letras minúsculas, sem acentos nem espaços.

Todo capítulo começa com um cabeçalho entre `---`:

```yaml
---
title: "Introdução"            # obrigatório
order: 1                       # obrigatório: posição no sumário
subtitle: "Um subtítulo"       # opcional
template: "chapter"            # "chapter" (numerado) ou "page" (sem número)
cover: "capa-introducao.jpg"   # opcional: imagem do topo
coverAlt: ""                   # descrição da imagem do topo; "" se for decorativa
draft: false                   # true esconde o capítulo do livro
---
```

Se faltar um campo obrigatório, o build para e diz qual arquivo e qual campo.

## 3. Títulos

O título do capítulo (`title`) já é o título principal da página. Dentro do texto:

- `## Seção` – aparece no sumário;
- `### Subseção` – aparece no sumário, recuada;
- `####` em diante – só no texto.

**Não pule níveis** (de `##` direto para `####`): leitores de tela usam os títulos para navegar. O build avisa quando isso acontece. Não use `#` no texto: ele é convertido em `##`, com um aviso.

## 4. Imagens

Coloque o arquivo em `conteudo/imagens/` e use o nome dele:

```mdx
<Figure src="grafico-vendas.png" alt="Gráfico de barras: vendas cresceram de 10 para 40 mil entre 2020 e 2024.">
  Figura 1 – Evolução das vendas. Fonte: IBGE (2024).
</Figure>
```

- **`alt` é obrigatório.** Diga o que a imagem mostra e o que ela significa no texto, não "imagem de...". Até cerca de 150 caracteres.
- Para gráficos, diagramas e mapas, acrescente `descricao="..."` com a explicação completa. Ela aparece num bloco "Ver descrição detalhada da imagem" que o leitor pode abrir.
- Imagem só decorativa: `alt=""`.
- A legenda (entre as tags) é visível para todos e não substitui o `alt`.

Em Markdown puro: `![texto alternativo](../imagens/foto.jpg)`.

## 5. Links

- Dentro do livro: `[voltar à introdução](../introducao/)`.
- Externos, abrindo em nova aba: `<Link href="https://...">nome do site ou documento</Link>`. O componente avisa ao leitor de tela que abre em nova aba.
- O texto do link deve dizer para onde ele leva. O build avisa quando encontra "clique aqui", "saiba mais", "aqui" e semelhantes.

## 6. Equações

Escreva em LaTeX. Elas viram MathML, que leitores de tela leem fórmula por fórmula.

- No meio do texto: `$E = mc^2$`.
- Em destaque e numerada:

```mdx
<Equation id="2.1">

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

</Equation>
```

Deixe uma linha em branco antes e depois de `$$`. Se precisar usar uma equação em imagem (não recomendado), informe `imgSrc` e `alt` com a leitura da fórmula por extenso.

## 7. Outros componentes

| Componente | Para quê | Exemplo |
| --- | --- | --- |
| `<Note>` | Observação complementar | `<Note>Texto</Note>` |
| `<Box type="...">` | Caixa de destaque: `info`, `warning`, `success`, `danger` | `<Box type="warning">Texto</Box>` |
| `<Blockquote fonte="...">` | Citação longa com autoria | `<Blockquote fonte="Freire, 1996">Texto</Blockquote>` |
| `<Table caption="...">` | Tabela com título | envolva uma tabela Markdown |
| `<Activity title="...">` | Atividade ou exercício | `<Activity title="Atividade 1">Texto</Activity>` |
| `<Strong>` | Destaque na cor do livro | `<Strong>termo</Strong>` |
| `<NoBreak>` | Termo que não deve quebrar de linha em telas maiores | `<NoBreak>NBR 9050</NoBreak>` |

Veja todos em uso no capítulo `guia-de-componentes.mdx`.

Tabelas: use a primeira linha como cabeçalho e não use tabelas para diagramar.

## 8. Avisos e modo estrito

Ao rodar `npm run dev` ou `npm run build`, os problemas de acessibilidade do conteúdo aparecem no terminal com o prefixo `[LDA]`, o arquivo e a linha:

```
[LDA] Verificação de acessibilidade do conteúdo:
  - conteudo/capitulos/introducao.mdx:42  Imagem "../imagens/foto.jpg" sem texto alternativo. ...
  - conteudo/capitulos/introducao.mdx:57  Link com texto genérico ("aqui"). Diga para onde o link leva.
```

Para que esses avisos impeçam a publicação, gere o site com `LDA_ESTRITO=1 npm run build`.

## 9. Lista de verificação antes de publicar

- [ ] Toda imagem tem `alt` (ou `alt=""` se decorativa); gráficos têm `descricao`.
- [ ] Os títulos seguem a ordem `##` → `###` sem pular níveis.
- [ ] Os links dizem para onde levam.
- [ ] Equações estão em LaTeX, não em imagem.
- [ ] Tabelas têm `caption` e cabeçalho.
- [ ] Informação nenhuma depende só de cor ("a resposta em vermelho").
- [ ] Vídeos têm legendas e áudios têm transcrição.
- [ ] `npm run build` termina sem avisos `[LDA]`.
