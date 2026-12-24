# Arquitetura do LDA

Este documento explica **como o modelo funciona por dentro**: de onde vem cada coisa, por onde o texto passa até virar página e onde mexer para mudar cada parte. Ele é para quem mantém o modelo. Para escrever livros, veja o [Guia para autores](AUTORIA.md).

## Visão geral

O LDA é um site estático gerado pelo [Astro](https://astro.build). Na geração (`npm run build`), cada capítulo em Markdown vira uma página HTML pronta, na pasta `dist/`. O navegador recebe HTML e CSS completos; o JavaScript só acrescenta busca, ajustes de leitura e pequenos comportamentos.

```
 conteudo/                          src/                                  dist/
 ─────────                          ────                                  ─────
 livro.yaml ─────┐                  content.config.ts (valida)            index.html
 sumario.yaml ───┼──► coleções ───► lib/livro.ts (ordem, numeração) ───►  capitulo-1/index.html
 capitulos/*.md ─┤    do Astro      pages/*.astro (páginas)               indice-busca.json  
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
| `src/layouts/Base.astro` | A moldura de todas as páginas: `<head>`, metadados, sumário, ajustes e boas-vindas | Quem mantém o modelo |
| `src/components/` | Peças da interface, agrupadas por área (`layout`, `leitura`, `inicio`, `ui`) | Quem mantém o modelo |
| `src/scripts/` | JavaScript do navegador: leitura (ajustes, sumário, voz, posição) e busca | Quem mantém o modelo |
| `src/styles/temas.css` | **Identidade do livro**: cores dos três temas, fontes e cantos | Quem cuida do visual de cada livro |
| `src/styles/partes/` | O resto do CSS, sem framework, um arquivo por assunto | Quem mantém o modelo |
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
2. Em `src/styles/partes/blocos.css`, crie o estilo, usando só as cores de `temas.css` (`var(--nota)`, `var(--primaria)`...). Se precisar de uma cor nova, crie-a nos três temas e acrescente o par em `src/plugins/conferir-temas.mjs`.
3. Mostre o bloco em `conteudo/capitulos/guia-de-recursos.md` (o teste de acessibilidade abre essa página).
4. Documente no [AUTORIA.md](AUTORIA.md), seção 9.
5. Se o autor puder marcá-lo no Word, acrescente o marcador em `MARCADORES` (`scripts/importar.mjs`) e no guia [para autores](para-autores/como-preparar-seu-texto.md).

## Páginas e interface

- `src/pages/index.astro`: capa, com continuar de onde parou, apresentação, sumário completo e ficha catalográfica.
- `src/pages/[capitulo].astro`: uma página por capítulo, com o tocador de leitura, o texto, a navegação entre capítulos e o glossário.
- `src/components/leitura/Busca.astro` + `src/scripts/busca.js`: busca em painel, por cima da página, a partir de `indice-busca.json`. Ignora acentos e sugere a palavra parecida. O resultado abre o capítulo com `?busca=termo`; se for no mesmo capítulo, vai ao trecho sem recarregar.
- `src/layouts/Base.astro`: título da aba, idioma, link "Pular para o conteúdo", metadados (incluindo JSON-LD de livro com propriedades de acessibilidade), o sumário, os ajustes, as boas-vindas e o script que aplica os ajustes **antes** da primeira pintura.
- `src/scripts/leitura.js`: ajustes de leitura, sumário, boas-vindas, leitura em voz alta com realce, continuar de onde parou, termo buscado no texto, foco em âncoras e a regra 0.
- `src/scripts/vlibras.js`: abre o VLibras oficial a partir do glossário. O serviço só é carregado depois do clique, de `vlibras.gov.br`, que entrega os arquivos pela rede jsDelivr. Se a rede da instituição bloquear um dos dois, o botão mostra um erro. O script usa duas partes internas do VLibras (`window.vlibras.translateAndPlay` e a marca `__vlibrasSyntheticClick`). Se o VLibras mudar, é aqui que se ajusta. O teste do GitHub usa um VLibras simulado; confira o real a cada nova versão do modelo.
- `src/lib/glossario.mjs`: lê `conteudo/glossario.yaml` para o `:termo[...]` e para as caixas de explicação.

### CSS: um arquivo para editar e as partes

- **`temas.css`** só tem variáveis (`--primaria`, `--fundo`...). É o único que conhece os temas. O script de `Base.astro` transforma a escolha "igual ao aparelho" em `data-cores="claro"` ou `"escuro"`, por isso cada paleta é escrita uma vez só.
- **`partes/`** usa essas variáveis:

  | Arquivo | O que tem |
  | --- | --- |
  | `preferencias.css` | O que muda quando o leitor escolhe algo em Ajustes |
  | `base.css` | Página, elementos comuns do HTML, foco e campos |
  | `texto.css` | Coluna de leitura, o que vem do Markdown e os realces da voz e da busca |
  | `blocos.css` | Os blocos `:::nota`, `:::figura`, `:termo` e outros |
  | `botoes.css` | Botões e ícones |
  | `barra.css` | O título no alto, a barra de ferramentas embaixo e a linha de progresso |
  | `paineis.css` | Painéis, sumário, ajustes e boas-vindas |
  | `leitura.css` | Voz alta, busca e glossário |
  | `capa.css` | Capa, ficha catalográfica e rodapé |
  | `utilitarios.css` | Classes de apoio, movimento reduzido e impressão |

- **`global.css`** só junta os arquivos, na ordem certa. No papel, o livro sai sempre com as cores do tema claro.
- **Camadas (`@layer`)**: `terceiros`, `temas`, `preferencias`, `base`, `texto`, `componentes`, `utilitarios`. A última sempre vence a anterior, então não se usa `!important`. Uma regra escrita por engano em `temas.css` perde para as de `partes/` e não desarruma a página.
- **`src/plugins/conferir-temas.mjs`** confere `temas.css` a cada geração do site: sintaxe, cores que faltam e contraste (7:1 para texto, 3:1 para bordas e marcas). Com `LDA_ESTRITO=1`, o aviso vira erro.

### Texto justificado

O navegador só separa sílabas se tiver um dicionário de português, e nem todo aparelho tem. Por isso `src/scripts/hifenizacao.js` marca as sílabas com hífens opcionais (U+00AD), usando a biblioteca [hyphen](https://github.com/ytiurin/hyphen) (3 KB, carregada só quando alguém escolhe o texto justificado).

- As posições usadas pela voz, pela busca e pelos realces não contam essas marcas (`textoComNos` e `posicaoNoNo`, em `leitura.js`). Quem copia um trecho recebe o texto limpo.
- Siglas, códigos, endereços, fórmulas e palavras do glossário não são divididos. Como uma expressão do glossário não quebra no meio, ainda pode sobrar um espaço maior antes dela.
- Com menos de 35 letras por linha (`data-linha="curta"`), o texto volta para a esquerda.

### Regra 0 e tamanhos de tela

A barra de ferramentas, o controle do termo buscado e o título só ficam fixos enquanto, somados e nessa ordem de prioridade, ocupam até 25% da altura da janela. Acima disso, ganham a classe `solto` e rolam com a página: a barra vai para o começo, depois do título, e o controle da busca vai para o texto, logo depois do trecho encontrado. A barra também fica solta quando o nome de um botão não cabe inteiro. As variáveis CSS `--altura-topo`, `--altura-barra` e `--altura-nav` guardam quanto da janela está coberto.

No código, o título e a barra vêm antes do texto; só a posição na tela muda. O título ganha a classe `recolhido` ao rolar para baixo e a perde ao rolar para cima, ao receber o foco e depois de um salto. Para os testes com pessoas, `?titulo=fixo` no endereço o deixa sempre à vista, até fechar a aba.

O arranjo não depende só de pixels. `leitura.js` mede a largura em "letras" (considerando o tamanho escolhido) e marca o `<html>` com `data-largura`, `data-porte`, `data-altura` e `data-linha`. Assim, com letra grande, o computador se reorganiza como um celular.

### O que fica guardado no aparelho

| Chave | Onde | Conteúdo |
| --- | --- | --- |
| `lda:ajustes` | `localStorage` | tamanho, fonte, espaçamentos, cores e alinhamento; vale para todos os livros do mesmo endereço |
| `lda:estado:<pasta>` | `localStorage` | se as boas-vindas já foram vistas, onde a leitura parou, voz e velocidade |
| `lda:antes:<pasta>` | `sessionStorage` | de onde a pessoa saiu, para "Voltar para onde eu estava" |

Nada disso é enviado a um servidor. O único envio é o do VLibras: quando a pessoa aperta "Ver em Libras", o termo (ou o trecho que ela selecionar com o painel aberto) vai para o serviço de tradução do governo. O VLibras também guarda as preferências dele no aparelho.

Os componentes interativos usam HTML nativo sempre que possível (`<dialog>`, `popover`, `<button>`, `<input type="radio">`). Antes de trocar um deles por uma versão "feita à mão", confira se o comportamento de teclado e leitor de tela continua igual.

## Testes

| O quê | Onde | Quando roda |
| --- | --- | --- |
| Tipos do código | `npm run check` | Em cada envio e pull request |
| Acessibilidade: axe-core (WCAG 2.0 a 2.2, A e AA) em 6 páginas e nos painéis × 3 temas × 2 telas; teclado e foco; ajustes, sumário, boas-vindas, busca, voz e glossário; 6 tamanhos de tela com letra até 200%; regra 0; uso sem JavaScript; links e âncoras | `scripts/testar-acessibilidade.mjs` (`npm run test:a11y`) | Em cada envio e pull request, e antes de gerar o pacote de uma versão |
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
| `@fontsource/literata` | Uma das três fontes de leitura |
| `remark-directive`, `remark-math`, `rehype-katex` | Blocos `:::` e equações |
| `rehype-citation` | Citações e referências (CSL) |
| `github-slugger` | Âncoras dos títulos |
| `unified`, `remark-parse`, `remark-gfm`, `remark-stringify` | Importador |
| `playwright`, `axe-core` | Teste de acessibilidade |
| Pandoc (programa externo) | Leitura de `.docx` no importador |
