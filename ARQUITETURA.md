# Arquitetura do LDA

Este documento explica **como o modelo funciona por dentro**: de onde vem cada coisa, por onde o texto passa até virar página e onde mexer para mudar cada parte. Ele é para quem mantém o modelo. Para escrever livros, veja o [Guia para autores](AUTORIA.md).

## Visão geral

O LDA é um site estático gerado pelo [Astro](https://astro.build). Na geração (`npm run build`), cada capítulo em Markdown vira uma página HTML pronta, na pasta `dist/`. O navegador recebe HTML e CSS completos; o JavaScript só acrescenta busca, ajustes de leitura e pequenos comportamentos.

```
 conteudo/                          src/                                  dist/
 ─────────                          ────                                  ─────
 livro.yaml ─────┐                  content.config.ts (valida)            index.html
 sumario.yaml ───┼──► coleções ───► lib/livro.ts (ordem, numeração) ───►  capitulo-1/index.html
 capitulos/*.md ─┤    do Astro      pages/*.astro (páginas)               pesquisa/index.html
 imagens/ ───────┤                  layouts/Base.astro (moldura)          indice-busca.json
 referencias.bib ┘                  plugins/ (Markdown → HTML)            _astro/ (CSS, JS, imagens)
```

## Pastas

| Pasta | O que tem | Quem mexe |
| --- | --- | --- |
| `conteudo/` | O livro: dados, ordem, capítulos, imagens, referências | Equipe de produção |
| `para-autores/` | Guia e documento de exemplo para autores | Equipe de produção |
| `src/content.config.ts` | **O contrato do conteúdo**: quais campos existem e quais são obrigatórios | Quem mantém o modelo, com cuidado |
| `src/lib/` | Leitura do livro (ordem, partes, seções), imagens, endereços | Quem mantém o modelo |
| `src/plugins/` | Conversão do Markdown: blocos `:::`, numeração, avisos, âncoras, referências | Quem mantém o modelo |
| `src/pages/` | As páginas do site: início, capítulo, busca, 404, índice da busca | Quem mantém o modelo |
| `src/layouts/Base.astro` | A moldura de todas as páginas: `<head>`, metadados, cabeçalho, rodapé, painel de ajustes | Quem mantém o modelo |
| `src/components/` | Peças da interface, agrupadas por área (`ajustes`, `inicio`, `layout`, `tutorial`, `ui`) | Quem mantém o modelo |
| `src/scripts/` | JavaScript do navegador: busca, foco em âncoras, preferências | Quem mantém o modelo |
| `src/styles/` | CSS global (Tailwind v4), temas e estilos do texto (`.prosa`) | Quem mantém o modelo |
| `src/citacao/` | Estilo ABNT e idioma das citações (CSL, licença CC BY-SA 3.0) | Raramente |
| `scripts/` | Importador e teste de acessibilidade (Node.js) | Quem mantém o modelo |
| `.github/workflows/` | Testes automáticos, prévia no Pages e pacote de cada versão | Quem mantém o modelo |

## O contrato do conteúdo

Tudo o que está em `conteudo/` segue um esquema validado em `src/content.config.ts` (com zod). Se um campo obrigatório falta ou um nome está errado, a geração para e mostra o arquivo e o campo.

| Arquivo | Coleção | Campos principais |
| --- | --- | --- |
| `livro.yaml` | `livro` | `titulo`, `autores`, `ano`, `descricao`, `isbn`, `editora`, `licenca`, `acessibilidade.resumo`, capa, rodapé, ficha |
| `sumario.yaml` | `sumario` | lista de nomes de capítulos, ou `{ parte, capitulos }` |
| `capitulos/*.md` | `capitulos` | `titulo` (obrigatório), `subtitulo`, `tipo` (`capitulo`/`pagina`), `capa`, `capaAlt`, `rascunho` |

**Mudar o contrato é uma decisão de projeto**, porque afeta todos os livros já feitos e o importador. Antes, registre no [PLANEJAMENTO.md](PLANEJAMENTO.md#registro-de-decisões). Sempre que possível, acrescente campos opcionais em vez de renomear ou remover. Se renomear, inclua o nome antigo em `CAMPOS_ANTIGOS` (em `content.config.ts`) para que o erro diga qual é o nome novo.

## Do Markdown ao HTML

A conversão é feita pelo unified (remark para Markdown, rehype para HTML), configurada em `astro.config.mjs`. A ordem importa:

| Ordem | Plugin | O que faz |
| --- | --- | --- |
| 1 | `remark-math` | Reconhece `$...$` e `$$...$$` |
| 2 | `remark-directive` | Reconhece a sintaxe `:::nome[rótulo]{atributos}` |
| 3 | `plugins/remark-diretivas.mjs` | Transforma cada bloco `:::` no HTML acessível (caixas, atividades, figuras, tabelas, equações), numera itens, resolve `@fig-`/`@tab-`/`@eq-` e confere chaves de citação |
| 4 | `plugins/remark-lda.mjs` | Verificações de acessibilidade do texto (imagem sem `alt`, título pulando nível, link genérico). Com `LDA_ESTRITO=1`, os avisos viram erro |
| 5 | `rehypeLegendaTabela` (em `remark-diretivas.mjs`) | Move o título da tabela para dentro dela, como `<caption>` |
| 6 | `rehype-citation` + `plugins/rehype-referencias.mjs` | Citações `[@chave]` no formato ABNT e lista de referências com título (só se houver `referencias.bib`) |
| 7 | `plugins/rehype-ids.mjs` | Âncoras únicas e sem acentos para os títulos |
| 8 | `rehype-katex` | Equações em MathML (lido por leitores de tela) + visual KaTeX |

A **numeração** precisa conhecer o livro inteiro (para `@fig-` apontar para outro capítulo). Por isso `plugins/numeracao.mjs` lê `sumario.yaml` e os capítulos uma vez e guarda um índice, refeito quando algum arquivo muda.

### Como acrescentar um novo tipo de bloco

1. Em `src/plugins/remark-diretivas.mjs`, inclua o nome em `BLOCOS` e escreva a transformação, seguindo os blocos que já existem. Use elementos HTML com significado (`aside`, `section`, `figure`) e, se precisar de ARIA, siga o [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/).
2. Em `src/styles/global.css`, crie o estilo dentro de `.prosa`, com contraste conferido nos quatro temas.
3. Mostre o bloco em `conteudo/capitulos/guia-de-recursos.md` (o teste de acessibilidade abre essa página).
4. Documente no [AUTORIA.md](AUTORIA.md), seção 9.
5. Se o autor puder marcá-lo no Word, acrescente o marcador em `MARCADORES` (`scripts/importar.mjs`) e no guia [para autores](para-autores/como-preparar-seu-texto.md).

## Páginas e interface

- `src/pages/index.astro`: início (banner, apresentação, sumário, ficha catalográfica).
- `src/pages/[capitulo].astro`: uma página por capítulo, com sumário lateral, navegação anterior/próximo e as seções.
- `src/pages/pesquisa.astro` + `src/scripts/busca.ts`: busca no navegador, a partir de `indice-busca.json` (gerado por `src/pages/indice-busca.json.ts`).
- `src/layouts/Base.astro`: título da aba, idioma, link "Pular para o conteúdo", metadados (incluindo JSON-LD de livro com propriedades de acessibilidade) e o script que aplica tema e tamanho de fonte **antes** da primeira pintura.
- `src/scripts/preferencias.ts`: ajustes de leitura (tema, fonte, espaçamento, animações), guardados no navegador.
- `src/scripts/navegacao.ts`: ao seguir um link para uma seção, leva o foco ao título de destino.
- `src/components/layout/Cabecalho.astro`: cabeçalho com a **regra 0**. Ele mede a própria altura e só fica fixo enquanto ocupa até 25% da altura da janela; acima disso, ganha o atributo `data-solto` e rola com a página. Duas variáveis CSS saem daí: `--lda-altura-cabecalho` (espaço reservado no topo, sempre a altura real) e `--lda-cabecalho-fixo` (quanto da janela ele cobre: a altura, ou 0 quando solto). Use a segunda para tudo que precisa ficar visível abaixo dele: `scroll-padding-top`, elementos `sticky` e alturas máximas de painéis.

Os componentes interativos (painel de ajustes, sumário móvel, tutorial) usam HTML nativo sempre que possível (`<dialog>`, `<button>`, `<input type="radio">`). Antes de trocar um deles por uma versão "feita à mão", confira se o comportamento de teclado e leitor de tela continua igual.

## Testes

| O quê | Onde | Quando roda |
| --- | --- | --- |
| Tipos do código | `npm run check` | Em cada envio e pull request |
| Acessibilidade: axe-core (WCAG 2.0 a 2.2, A e AA) em 6 páginas × 4 temas × 2 telas; teclado, foco, Esc, reflow em 320 px, cabeçalho fixo (regra 0), busca; links e âncoras | `scripts/testar-acessibilidade.mjs` (`npm run test:a11y`) | Em cada envio e pull request, e antes de gerar o pacote de uma versão |
| Avisos do conteúdo em modo estrito | `LDA_ESTRITO=1` | Junto com o teste de acessibilidade |
| Importador | documento `para-autores/exemplo-de-capitulo.docx` | Em cada envio e pull request |

Os testes automáticos pegam boa parte dos problemas, mas não todos. Leitores de tela, compreensão do texto e uso real precisam de teste manual e com pessoas (veja [ACESSIBILIDADE.md](ACESSIBILIDADE.md#o-que-ainda-precisa-de-teste-manual)).

## Publicação

- `.github/workflows/acessibilidade.yml`: testes.
- `.github/workflows/publicar.yml`: prévia no GitHub Pages a cada envio para a `main`.
- `.github/workflows/versao.yml`: pacote `.zip` para a STI a cada versão (*release*), com o endereço das variáveis `LDA_SITE` e `LDA_BASE` do repositório.

## Dependências principais

| Pacote | Para quê |
| --- | --- |
| `astro`, `@astrojs/mdx` | Geração do site e suporte a `.mdx` |
| `tailwindcss`, `@tailwindcss/vite` | Estilos |
| `remark-directive`, `remark-math`, `rehype-katex` | Blocos `:::` e equações |
| `rehype-citation` | Citações e referências (CSL) |
| `github-slugger` | Âncoras dos títulos |
| `unified`, `remark-parse`, `remark-gfm`, `remark-stringify` | Importador |
| `playwright`, `axe-core` | Teste de acessibilidade |
| Pandoc (programa externo) | Leitura de `.docx` no importador |
