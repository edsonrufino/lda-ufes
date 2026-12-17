# Revisão de acessibilidade: LDA (Livro Digital Acessível)

**Repositório:** `edsonrufino/lda-ufes` (commit `1234229`, 06/08/2025)
**Referências:** WCAG 2.2 (níveis A e AA, com notas AAA quando relevante) e WAI-ARIA 1.2 / ARIA Authoring Practices Guide (APG)
**Data:** 09/12/2026

> **Documento histórico.** Esta revisão descreve a versão anterior, em React + Vite. Os caminhos de arquivo citados (`src/app`, `styles/app.css` etc.) não existem mais. A situação atual de cada item (C1 a C7, A1 a A14, M1 a M15, B1 a B10) está em [ACESSIBILIDADE.md](ACESSIBILIDADE.md).

---

## 1. Escopo e método

1. **Leitura integral do código-fonte** (`src/app`, `src/home`, `src/pages`, estilos e configuração).
2. **Build de produção local** e auditoria automatizada com **axe-core** (regras `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`, `best-practice`), cobrindo:
   - páginas `/`, `/capitulo-1`, `/pagina`, `/pesquisa?q=exemplo` e a página 404;
   - temas **claro, escuro e creme**;
   - viewports **1440×900** e **390×844**.
3. **Testes dinâmicos com Playwright**:
   - ordem de tabulação e indicador de foco;
   - painel "Ajustes de leitura" aberto em cada categoria;
   - tecla Esc e gestão de foco;
   - onboarding (passos 1 a 5);
   - sumário móvel e busca;
   - reflow em 320 px com fonte de 32 px;
   - persistência das preferências;
   - títulos de página.
4. **Cálculo de contraste** das paletas de tema.

> Testes automatizados cobrem cerca de 30–40% dos critérios WCAG. A seção 7 lista o que ainda precisa ser validado manualmente com leitores de tela (NVDA, VoiceOver, TalkBack).

**Escala de severidade:**
- **Crítica:** bloqueia a tarefa para algum grupo de usuários.
- **Alta:** falha WCAG A/AA com impacto relevante.
- **Média:** falha AA de menor impacto ou má prática ARIA.
- **Baixa:** melhoria, AAA ou robustez.

---

## 2. Resumo executivo

O projeto tem uma base boa: `lang="pt-BR"`, fonte Atkinson Hyperlegible, controles de tamanho de fonte, espaçamento e tema, uso de Radix (Dialog e Switch), indicador de foco presente na maioria dos botões e boa estrutura de landmarks nas páginas principais.

Ainda assim, **o produto não atende ao nível AA do WCAG 2.2**. Os problemas mais graves estão justamente nos recursos de acessibilidade do livro:

| # | Problema principal | Critérios |
|---|---|---|
| 1 | **Dezenas de botões só com ícone e sem nome acessível**: +/−, redefinir, voltar, busca, ajustes no celular, sumário móvel, "bolinhas" do onboarding. No painel "Ajustes de texto" são 11 botões sem nome. | 4.1.2, 1.1.1, 2.4.4 |
| 2 | **O painel "Ajustes de leitura" não segue nenhum padrão ARIA**: sem `aria-expanded`, Esc não fecha e o foco vai para o `<body>` ao trocar de categoria. | 4.1.2, 2.4.3, 2.1.1 |
| 3 | **O modo "sem cores" reduz o contraste para 2,35:1**. A opção pensada para acessibilidade quebra o contraste mínimo. | 1.4.3, 1.4.11 |
| 4 | **Tema escuro: texto branco sobre `#01b792` (2,56:1)** no rodapé, no 404, no número do capítulo e no hover dos botões. Blocos de código ficam com 1,25:1. | 1.4.3 |
| 5 | **Equações sem texto alternativo** (`<img>` sem `alt`). Em um livro didático, esse conteúdo é essencial. | 1.1.1 |
| 6 | **IDs duplicados nos subtítulos**: "Subseção 1.1" e "Subseção 1.2" geram `#subsecao`, então o sumário leva ao lugar errado. | 1.3.1, 2.4.3 |
| 7 | **Sumário da Home não funciona por teclado**: expansão via `<div onClick>`. | 2.1.1, 4.1.2 |
| 8 | **Reflow**: na Home, com 320 px e fonte de 32 px, a página rola na horizontal (446 px) e os botões de busca e ajustes ficam fora da tela. | 1.4.10, 1.4.4 |

**Contagem:** 7 críticas · 14 altas · 15 médias · 10 baixas.

---

## 3. Achados críticos

### C1. Botões e links só com ícone, sem nome acessível
**WCAG 4.1.2 (A), 1.1.1 (A), 2.4.4 (A) · ARIA: nome acessível obrigatório para `button` e `link`**

O axe reportou `button-name` e `link-name` em todas as páginas, em todos os temas. Ocorrências:

| Local | Elemento |
|---|---|
| `src/app/components/theme/Header/HeaderAdjustments/index.tsx:23-44` | Botão "Ajustes de leitura". No celular o texto tem `hidden` (é `display:none`, não `sr-only`), então o botão fica sem nome. |
| `src/app/components/theme/Header/HeaderLinkHome/index.tsx:23-27` | Link "Página inicial" no celular, pelo mesmo motivo. |
| `src/app/components/theme/Header/HeaderSearch/index.tsx:53-65, 84-117` | Botões de lupa e de fechar busca. |
| `src/app/components/theme/Summary/SummarySearch.tsx:26-44` | Botão de lupa. |
| `src/app/components/theme/Summary/index.tsx:54-58` | Link para a Home (ícone de casa). |
| `src/app/components/theme/ButtonActionSummary/index.tsx:16-29` | Botão flutuante do sumário móvel. |
| `src/app/components/theme/ButtonToTop/index.tsx:15-28` | Botão "voltar ao topo". |
| `.../HeaderAdjustments/{Text,Theme,Lecture}Adjustments` | Botões "voltar" (seta). |
| `.../TextAdjustments/index.tsx:148-176, 205-227, 257-279` | Os 9 botões −, redefinir e +. |
| `src/app/components/onboarding/Steps/Step3/index.tsx` | Os mesmos botões −, redefinir, + e voltar. |
| `Steps/Step1..5` | As 5 "bolinhas" de progresso. |

**Correção:**
```tsx
<Button size="icon" variant="ghost" aria-label="Diminuir espaçamento entre letras" onClick={...}>
  <MdRemove aria-hidden="true" className="..." />
</Button>
```
- Nos botões que escondem o texto em telas pequenas, troque `hidden lg:block` por `max-lg:sr-only`. O texto continua no DOM e o nome acessível se mantém.
- Marque todos os ícones `react-icons` decorativos com `aria-hidden="true"`. Uma alternativa é definir isso globalmente com `IconContext.Provider value={{ attr: { "aria-hidden": "true" } }}`.

### C2. Painel "Ajustes de leitura" sem padrão ARIA e sem gestão de foco
**WCAG 4.1.2 (A), 2.4.3 (A), 2.1.2 (A) · APG: Disclosure ou Dialog (non-modal)**

`HeaderAdjustments/index.tsx`:

| Problema | Evidência no teste |
|---|---|
| O botão de abrir não tem `aria-expanded` nem `aria-controls`. Leitores de tela não sabem que ele abre um painel. | `aria-expanded = null` |
| A tecla **Esc não fecha** o painel. | Painel visível após Esc |
| Ao escolher uma categoria (Texto, Tema, Personalizar), o botão clicado é desmontado e o **foco cai no `<body>`**. O usuário de teclado ou leitor de tela perde a posição. O mesmo acontece no botão "voltar". | `activeElement = BODY` nos três casos |
| As subtelas usam `<header>` interno, o que gera um segundo landmark *banner*. | axe: `landmark-no-duplicate-banner`, `landmark-banner-is-top-level` |
| O título do painel é `<h2>` e os das subtelas são `<h3>` sem `<h2>` visível acima. | — |
| Clicar fora do painel não o fecha. | — |

**Correção recomendada:** use o padrão **Disclosure** com uma região rotulada. Também é possível usar `@radix-ui/react-popover`, já compatível com a stack, que resolve Esc, clique fora e retorno de foco.
```tsx
<Button aria-expanded={isOpen} aria-controls="painel-ajustes" onClick={toggle}>…</Button>
<section id="painel-ajustes" role="region" aria-labelledby="painel-ajustes-titulo" hidden={!isOpen}>
  <h2 id="painel-ajustes-titulo" tabIndex={-1} ref={titleRef}>Ajustes de leitura</h2>
  …
</section>
```
- Ao trocar de categoria, mova o foco para o título da subtela (`titleRef.current?.focus()`).
- Ao voltar, devolva o foco ao botão da categoria de origem.
- Esc fecha o painel e devolve o foco ao botão "Ajustes de leitura".
- Troque os `<header>` internos por `<div>`.

### C3. O modo "Animações e cores" desligado quebra o contraste
**WCAG 1.4.3 (AA), 1.4.11 (AA)**

`src/app/styles/app.css:55-64` define `--color-primary` e `--color-secondary` como `#a9a9a9` sobre fundo branco e aplica `filter: grayscale(100%)`.

| Combinação | Contraste | Mínimo exigido |
|---|---|---|
| `#a9a9a9` sobre `#ffffff` (títulos, links, botões secundários, bordas) | **2,35:1** | 4,5:1 (texto) / 3:1 (componentes) |
| Branco sobre `#a9a9a9` (rodapé, cabeçalho de Atividade, 404) | **2,35:1** | 4,5:1 |

**Correção:** use cinzas escuros, por exemplo `--color-primary: #3d3d3d` e `--color-secondary: #1f1f1f`. Ambos passam de 10:1 com branco.

### C4. Tema escuro: texto branco sobre a cor primária
**WCAG 1.4.3 (AA)**

No tema escuro a cor primária vira `#01b792`, mas os componentes continuam com `text-white` fixo. Medido pelo axe:

| Local | Contraste |
|---|---|
| `Footer/index.tsx:3-6` (rodapé) | 2,56:1 |
| `NotFound/index.tsx:6-9` (página 404, título e texto) | 2,56:1 |
| `Summary/index.tsx:100` (número do capítulo atual) | 2,56:1 |
| `Summary/index.tsx:72` (bloco do capítulo ativo) | 2,56:1 |
| `ui/Activity/index.tsx:9` (cabeçalho das Atividades) | 2,56:1 |
| `Button` variante `secondary` em hover (branco sobre `#ff7a7a`) | 2,52:1 |
| `contexts/MDXProvider/index.tsx:70-81` (`code`/`pre` com `bg-gray-100` fixo e texto `#dbdbdb`) | **1,25:1** |
| `src/home/index.tsx:54-62` (link `text-blue-600` no catálogo), tema escuro | 3,44:1 |
| O mesmo link, tema creme | 4,23:1 |

**Correção:**
- Crie um token `--color-on-primary`, com branco nos temas claro e creme e `#161616` no escuro (o preto sobre `#01b792` dá cerca de 8:1). Use-o no lugar de `text-white`.
- Crie `--color-code-bg` por tema.
- Troque `text-blue-600` por `text-primary`.

### C5. Equações e imagens sem alternativa textual adequada
**WCAG 1.1.1 (A)**

| Local | Problema |
|---|---|
| `ui/Equation/index.tsx:12` | `<img className="eq" src={imgSrc} />` **sem `alt`**. O leitor de tela lê o nome do arquivo ou nada. Em material didático, a equação é conteúdo essencial. |
| `ui/Figure/index.tsx` | O `alt` é obrigatório no tipo, o que é bom. Mas não há orientação para figuras complexas (gráficos e diagramas), que precisam de uma descrição longa. |
| `layout/Home/HomeBanner/index.tsx:27` | `alt="Banner"` não descreve nada. Se for decorativa, use `alt=""`. |
| `layout/Page/index.tsx:36` | `alt="Capa do livro"` repetido em todo capítulo. Use `alt=""` (decorativa) ou leia o texto do frontmatter (`coverAlt`). |
| `icons/Logo/index.tsx` | O SVG não tem `role="img"` + `aria-label`, nem `aria-hidden`. Além disso, usa `fill-rule`/`clip-rule` em vez de `fillRule`/`clipRule` (atributo inválido em JSX). |

**Correção para equações:** dê preferência a **MathML** (suportado nativamente por Chrome, Firefox e Safari) ou ao MathJax com saída assistiva. Se a imagem for mantida, torne obrigatória a prop `alt` com a leitura da equação em português, como "x igual a menos b mais ou menos raiz de delta, sobre 2a". Use também `<figure>` + `<figcaption>Equação {id}</figcaption>` no lugar do `<span>`.

### C6. IDs duplicados e âncoras do sumário quebradas
**WCAG 1.3.1 (A), 2.4.3 (A), 2.4.5 (AA)**

`utils/USlugify.ts:4` e `plugins/RehypeNormalizeId/index.ts:13` **removem todos os dígitos** do texto. Resultado observado no DOM de `/capitulo-1`:
```
H2#subsecao  Subseção 1.1
H2#subsecao  Subseção 1.2      ← ID duplicado
```
Os dois links do sumário apontam para `#subsecao`, então "Subseção 1.2" leva o leitor para a 1.1. IDs duplicados também quebram qualquer `aria-labelledby` ou `aria-describedby` que aponte para eles.

**Correção:**
- Mantenha os dígitos: troque `.replace(/\d+/g, "")` por `.replace(/[^a-z0-9-]/gi, "")`.
- Garanta unicidade com um sufixo (`-2`, `-3`). O `rehype-slug`, já configurado, faz isso se você não sobrescrever o resultado.

### C7. Expansão do sumário da Home inacessível por teclado
**WCAG 2.1.1 (A), 4.1.2 (A) · APG: Disclosure**

Em `layout/Home/HomeSummary/index.tsx:59-66`, a expansão dos subcapítulos depende de uma `<div onClick>` sem `tabIndex`, sem `role` e sem `aria-expanded`. O teste confirmou `tabIndex = -1` e `role = null`. Quem usa só teclado ou leitor de tela não consegue abrir um capítulo isolado, apenas o botão "Expandir sumário" geral. Esse botão também não tem `aria-expanded`.

**Correção:**
```tsx
<button type="button" aria-expanded={isExpanded} aria-controls={`sub-${i}`}
        onClick={() => toggleChapter(page.title)}>
  <span className="sr-only">{isExpanded ? "Recolher" : "Expandir"} subcapítulos de </span>{page.title}
</button>
<ul id={`sub-${i}`} hidden={!isExpanded}>…</ul>
```
Mantenha o link do capítulo separado do botão de expandir. Não coloque um dentro do outro.

---

## 4. Achados de severidade alta

### A1. Sumário móvel (overlay) sem semântica de diálogo
**WCAG 2.1.2, 2.4.3, 4.1.2 · APG: Dialog (Modal)**

Em `theme/ButtonActionSummary/index.tsx:31-35`, o overlay cobre a tela mas:
- não tem `role="dialog"` nem `aria-modal`;
- o foco não entra nele;
- o conteúdo de fundo continua navegável;
- Esc não fecha (confirmado no teste);
- o botão de abrir não tem `aria-expanded`.

**Correção:** reutilize o `Dialog` do Radix que já existe no projeto (`ui/Dialog`), com `DialogTitle` "Sumário".

### A2. Onboarding: diálogo sem título, foco perdido entre passos e "bolinhas" falsas
**WCAG 4.1.2, 2.4.3, 1.3.1, 2.5.8 · APG: Dialog (Modal)**

`components/onboarding/index.tsx:49-57`:
- **Sem `DialogTitle`.** O próprio Radix emite um aviso no console. O axe acusou `aria-dialog-name`, porque o `aria-labelledby` aponta para um ID inexistente.
- **Foco perdido ao avançar.** Cada passo é um componente diferente, então o botão "Avançar" é desmontado e o foco volta para o contêiner do diálogo (verificado no teste). O leitor de tela não anuncia o novo passo. Mova o foco para o `<h2>` do passo (com `tabIndex={-1}`) e anuncie "Passo 2 de 5".
- **"Bolinhas" de progresso** (`Step1..5`): são 5 `<Button>` sem nome e sem ação. Ou viram botões reais ("Ir para o passo 3", com `aria-current="step"` no atual), ou viram um indicador não interativo:
  ```tsx
  <ol aria-label="Progresso do tutorial">… <li aria-current="step"><span className="sr-only">Passo 1 de 5</span></li></ol>
  ```
- Cada passo usa `<h1>`, então a página fica com vários `h1`. Dentro do diálogo, use `h2` como `DialogTitle`.
- **Botão Fechar com 16×16 px** (`ui/Dialog/index.tsx:45-48`), abaixo dos 24×24 exigidos pelo **2.5.8 (AA)**. Além disso, o ícone escuro com `opacity-70` sobre o fundo verde do passo 1 tem contraste baixo (**1.4.11**).
- "Pular para o conteúdo" pode ser confundido com o padrão *skip link*. Prefira "Pular tutorial".

### A3. Interruptor (Switch) sem rótulo e com comportamento enganoso
**WCAG 4.1.2 (A), 1.3.1 (A), 3.3.2 (A), 2.3.3 (AAA)**

`HeaderAdjustments/LectureAdjustments/index.tsx:36-48` e `onboarding/Steps/Step4`:
- O `<Switch>` (`role="switch"`) não tem nome. O texto "Animações e cores" está num `<span>` sem associação. O axe confirmou `button-name` no switch.
  **Correção:** `<Switch id="sw-anim" aria-labelledby="sw-anim-label" aria-describedby="sw-anim-desc" />`.
- **O rótulo promete desativar animações, mas o código só desativa cores.** `setAnimationsDisabled` nunca é chamado em lugar nenhum, então a classe `.animations-disabled` nunca é aplicada.
- **A preferência não persiste.** `useThemeUserPreferences.ts` nunca lê o `localStorage` e, na montagem, grava `"false"` por cima do valor salvo. O teste confirmou: depois de um reload, a classe some e o `localStorage` volta a `false`.

**Correção:** separe em dois controles ("Reduzir animações" e "Modo sem cores"), leia o `localStorage` no estado inicial e use `prefers-reduced-motion` como valor padrão (ver M6).

### A4. Botões de tema sem nome distinto e sem estado
**WCAG 4.1.2, 1.4.1 · APG: Radio Group**

Em `ThemeAdjustments/index.tsx:47-77` e `Steps/Step2`, os três botões têm o mesmo nome, "aA". A opção selecionada só é indicada pelo anel colorido, o que falha o **1.4.1** (uso exclusivo de cor) e o **4.1.2**.

**Correção:** use um grupo de rádio nativo.
```tsx
<fieldset><legend>Tema de leitura</legend>
  <label><input type="radio" name="tema" value="light" checked={…} onChange={…} className="sr-only peer"/>
    <span aria-hidden="true">aA</span> Claro</label> …
</fieldset>
```
Uma alternativa mínima é `aria-pressed` + `aria-label="Tema claro"`. Inclua também um indicador visual não cromático, como um ícone de check.

### A5. Ajustes de texto: controles sem rótulo e barras de progresso mudas
**WCAG 1.3.1, 4.1.2, 4.1.3 · APG: Spinbutton ou grupo de botões**

Em `TextAdjustments` e `Step3`:
- Os botões −, redefinir e + não indicam a que se referem (ver C1).
- O `<progress>` está sem rótulo.
- A mudança de valor não é anunciada.
- A frase "Este é o espaçamento recomendado" aparece **sempre**, mesmo quando o valor não é o padrão. Isso induz ao erro (**3.3.2**).

**Correção:**
- Agrupe cada ajuste em `<div role="group" aria-labelledby="titulo-espacamento">`.
- Use `aria-label` nos botões.
- Coloque o texto "Você selecionou: 6%" em `<p aria-live="polite">`.
- Desabilite − e + nos extremos (`disabled` + `aria-disabled`).
- Troque o `<progress>` por `<meter aria-label=…>` ou marque-o com `aria-hidden="true"`, já que o valor já aparece em texto.

### A6. Sem link "pular para o conteúdo"
**WCAG 2.4.1 (A)**

O cabeçalho fixo tem de 2 a 4 controles, e nas páginas de capítulo o sumário lateral tem dezenas de links. Não há mecanismo de salto.

**Correção:** como primeiro elemento do `<body>`, inclua `<a href="#conteudo" class="sr-only focus:not-sr-only …">Pular para o conteúdo</a>`, e adicione `id="conteudo" tabIndex={-1}` ao `<main>`.

### A7. Reflow e redimensionamento de texto na Home
**WCAG 1.4.10 (AA), 1.4.4 (AA)**

Com viewport de 320 px e fonte de 32 px (a opção máxima do próprio livro), a Home tem `scrollWidth = 446px`: rolagem horizontal, e os botões de busca e ajustes ficam fora da tela.

O título no cabeçalho usa `truncate` (`HeaderTitle/index.tsx:25,33`) e corta o nome do livro sem nenhuma forma de lê-lo inteiro.

**Correção:**
- Permita quebra de linha no título (`line-clamp-2` + `title`, ou simplesmente sem truncar).
- Use `flex-wrap` e `min-w-0` no `Container` do cabeçalho.
- Teste todas as combinações de fonte com o menor viewport.

### A8. Busca sem rótulo, sem landmark e sem anúncio de resultados
**WCAG 3.3.2 (A), 1.3.1 (A), 4.1.3 (AA)**

- Os campos de `HeaderSearch:41`, `SummarySearch:13` e `SearchInput:45` só têm `placeholder="Buscar"`. O placeholder some ao digitar e não substitui um `<label>`.
- Não existe `<form role="search">`.
- Em `/pesquisa`, a busca acontece enquanto o usuário digita, mas a contagem ("3 ocorrências encontradas") e o "Buscando no livro…" não estão em região viva. O leitor de tela não fica sabendo do resultado (**4.1.3**).
- O spinner de `SearchInput` não tem texto alternativo.

**Correção:**
```tsx
<form role="search" onSubmit={…}>
  <label htmlFor="busca" className="sr-only">Buscar no livro</label>
  <input id="busca" type="search" … />
  <button type="submit" aria-label="Buscar">…</button>
</form>
<p role="status" aria-live="polite">{isLoading ? "Buscando…" : `${n} resultados para “${q}”`}</p>
```

### A9. A busca quebra com caracteres especiais
**WCAG 4.1.2, 3.3.1 (robustez)**

Em `search/SearchResults/index.tsx:51`, `new RegExp(\`(${queryParamTerm})\`)` usa o termo digitado sem escape. Buscar `(` derruba a aplicação: tela em branco, erro `Invalid regular expression`, reproduzido no teste.

Além disso, `HeaderSearch.tsx:15` e `SummarySearch.tsx:22,33` montam `?q=${value}` sem `encodeURIComponent`, então termos com `&`, `#` ou `+` são truncados.

**Correção:** escape o termo com `term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")` e use `navigate({ pathname: "/pesquisa", search: new URLSearchParams({ q }).toString() })`.

### A10. Hierarquia de títulos e landmarks
**WCAG 1.3.1 (A), 2.4.6 (AA), 2.4.10 (AAA)**

- **`/pesquisa` não tem `<h1>`** (axe: `page-has-heading-one`). Os resultados usam `<h3>` sem `<h2>` acima.
- O subtítulo do frontmatter é renderizado como `<h2>` (`MDX/MDXContent/index.tsx:74-76`). Um subtítulo não é seção; use `<p>`, ou junte ao `h1` com `<span>`.
- O componente `Subtitle` só gera `<h2>`, então "Sub-subseção 1.2.1" fica no mesmo nível de "Subseção 1.2". Permita a prop `level={3}` ou documente o uso de `###` em Markdown.
- A capa e o fundo "Nenhuma capa selecionada" estão fora de qualquer landmark (axe: `region`). A página 404 não tem `<main>`.
- O `<aside>` do sumário não tem nome. O sumário e a navegação entre capítulos não usam `<nav>`.

**Correção:**
- `<nav aria-label="Sumário">` no sumário.
- `<nav aria-label="Navegação entre capítulos">` em `theme/Navigation`.
- `aria-current="page"` no capítulo atual e `aria-current="location"` na subseção (`Summary/index.tsx:110-128`). Hoje o capítulo atual só se distingue pela cor de fundo do número (**1.4.1**).

### A11. Título da página não muda em busca, Home e 404
**WCAG 2.4.2 (A)**

Os capítulos atualizam `document.title`, mas `/pesquisa`, `/` (depois de navegar) e a 404 ficam sempre com "LDA - Modelo de Livro Acessível Digital".

**Correção:** use `useBrowserNavTitle` com títulos como "Busca: termo – LDA" e "Página não encontrada – LDA".

### A12. Mudança de rota sem gestão de foco nem anúncio
**WCAG 2.4.3 (A), 4.1.3 (AA)**

Ao clicar em "Próximo capítulo", o conteúdo muda, mas o foco vai para o `<body>` e nada é anunciado. O leitor de tela não fica sabendo que a página mudou.

Ao seguir um link `#âncora` do sumário (`hooks/useScrollToHash.ts`), a página rola, mas o foco fica no link. O próximo Tab continua no sumário, e não no conteúdo.

**Correção:**
- Depois de cada navegação, mova o foco para o `<h1>` (`tabIndex={-1}`).
- Na âncora, chame `el.focus({ preventScroll: true })` depois do scroll. Os títulos precisam de `tabIndex={-1}`.

### A13. Componente `Strong` sem semântica
**WCAG 1.3.1 (A)**

`ui/Strong/index.tsx:8` renderiza `<span className="font-bold">`. A ênfase que o autor marcou se perde para tecnologias assistivas. Use `<strong>`.

### A14. Indicador de foco depende só de `box-shadow`
**WCAG 2.4.7 (AA), 1.4.11 (AA), 2.4.13 (AAA)**

Os botões têm indicador (anel de 2 px na cor do texto, com offset branco), confirmado no teste. Mas:
- O indicador é feito só com `box-shadow` (`focus-visible:outline-none` + `ring`). **No modo de alto contraste do Windows (forced colors), sombras são removidas e o foco desaparece.**
- As classes `ring-ring`, `ring-offset-background`, `hover:bg-accent`, `bg-input` e `bg-background` apontam para tokens **inexistentes** (`--color-ring` etc.), herdados do shadcn. O resultado é acidental: no tema escuro, o offset é branco.
- `SummarySearch.tsx:16` usa a classe inválida `focus:secondary`.

**Correção:**
- Use `focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[--color-secondary]`. O outline é preservado em forced colors.
- Defina os tokens `--color-ring` e afins em `index.css`.

---

## 5. Achados de severidade média

| # | Achado | Critério | Local / correção |
|---|---|---|---|
| M1 | O botão "voltar ao topo" e o botão do sumário móvel ficam fixos no canto inferior direito, sobre o conteúdo. Podem cobrir o elemento focado. | 2.4.11 (AA) | `ButtonToTop`, `ButtonActionSummary`. Adicione `scroll-padding-bottom` e padding inferior no `<main>`. |
| M2 | O cabeçalho fixo tem cerca de 104 px no desktop com a barra de progresso, mas `scroll-padding-top` é 100 px. Itens focados podem ficar parcialmente encobertos. Com fonte de 32 px, o cabeçalho cresce ainda mais. | 2.4.11 (AA) | `styles/app.css:18`. Calcule dinamicamente (ex.: `ResizeObserver` → `--header-h`). |
| M3 | O sumário do capítulo decide a renderização com `window.innerWidth` durante o render: não reage a redimensionamento ou zoom e diverge entre breakpoints. | 1.4.10, 1.4.4 | `Summary/index.tsx:37,53,62`. Use classes responsivas ou `matchMedia` com listener. |
| M4 | O botão "Minimizar/Expandir" do sumário não tem `aria-expanded`. Minimizado, o sumário mostra só o capítulo atual num `<div>`. | 4.1.2 | `Summary/index.tsx:38-50`. |
| M5 | O `Loader` cobre a tela por **2 s fixos** depois do `load`, sem `role="status"` nem texto. O leitor de tela lê o conteúdo por baixo, ou nada. | 4.1.3, 2.2.1 | `layout/Loader`. Remova o atraso artificial e use `role="status"` + `<span className="sr-only">Carregando livro</span>`. |
| M6 | `prefers-reduced-motion` é ignorado: `scroll-behavior: smooth`, `scrollIntoView({behavior:"smooth"})`, `animate-spin`, transições. | 2.3.3 (AAA), boa prática | Use `motion-safe:`/`motion-reduce:` e `matchMedia('(prefers-reduced-motion: reduce)')` como padrão do switch. |
| M7 | `prefers-color-scheme` e `forced-colors` são ignorados. | Boa prática (1.4.3/1.4.11 em AHC) | Use o tema inicial conforme a preferência do sistema e teste no Windows com alto contraste. |
| M8 | As barras de progresso de leitura (`<progress>` no `Header/index.tsx:75-80`) não têm rótulo. | 4.1.2 | `aria-label="Progresso de leitura do capítulo"`, ou `aria-hidden` se for puramente visual. |
| M9 | O componente `Link` abre sempre em nova aba (`target="_blank"`), sem aviso. | 3.2.5 (AAA), G201 | `ui/Link`. Adicione `<span className="sr-only">(abre em nova aba)</span>` e um ícone, ou abra na mesma aba para links internos. |
| M10 | Link `href="#"` no catálogo (placeholder). Em produção será um link sem destino. | 2.4.4 | `src/home/index.tsx:54-62`. |
| M11 | Os componentes `Note`, `Box` e `Blockquote` não têm rótulo semântico. O tipo do `Box` (aviso, perigo) é indicado só por cor. | 1.3.1, 1.4.1 | Adicione um título visível ou `sr-only` ("Atenção:", "Nota:") e `role="note"` quando couber. |
| M12 | `Activity` é uma `<section>` sem nome: o título é uma `<div>`. | 1.3.1 | Use `<section aria-labelledby>` + `<h3>` no título. |
| M13 | `Table` não oferece `<caption>`, e o contêiner `overflow-x-auto` não é focável. Teclado não consegue rolar tabelas largas. | 1.3.1, 2.1.1 | Adicione a prop `caption` e use `tabIndex={0} role="region" aria-label` no wrapper. |
| M14 | Botões só com ícone ficam escondidos nos breakpoints e a nomenclatura muda ("Capítulo anterior" vira "anterior" no celular, via `sr-only`). Funciona, mas o rótulo visível ("anterior") difere do nome. | 2.5.3 (A) | `theme/Navigation`. Mantenha o texto visível igual ou contido no nome. |
| M15 | Itens de lista com `list-inside` + `ps-4` geram recuo duplo. Com fonte de 32 px e espaçamento de 300%, o texto fica muito estreito em telas pequenas. | 1.4.12 (AA) | Revise padding em `MDXProvider`. Teste o bookmarklet de Text Spacing. |

---

## 6. Achados de severidade baixa e de robustez

| # | Achado | Local |
|---|---|---|
| B1 | Ao abrir a busca móvel com `autoFocus`, nada é anunciado. Fechar não devolve o foco ao botão da lupa. | `HeaderSearch.tsx:68-120` |
| B2 | `<Button>` sem `type="button"`. Se for colocado dentro de um `<form>` no futuro, vira submit. | `ui/Button` |
| B3 | `aria-hidden` nos ícones decorativos (ver C1). Os `react-icons` herdam `fill: currentColor` e ficam sem nome, o que pode poluir a navegação por gráficos. | geral |
| B4 | `ButtonToTop` adiciona um listener de scroll sem remoção (vazamento) e usa a classe inválida `[disabled]:pointer-events`. | `ButtonToTop/index.tsx:9-13` |
| B5 | O rodapé diz "Todos os direitos reservados", em contradição com a GPL-3.0 e com a proposta de recurso educacional aberto. | `Footer/index.tsx` |
| B6 | O Microsoft Clarity grava sessões. Em um livro voltado a pessoas com deficiência, considere aviso e consentimento (LGPD). Algumas tecnologias assistivas podem ter o uso inferido. | `src/app/index.tsx:18-20` |
| B7 | **O build não funciona em um clone limpo**: `rehype-slug` e `unist-util-visit` são importados mas não estão em `package.json`. | `vite.config.ts:8`, `plugins/RehypeNormalizeId` |
| B8 | `useMDXComponents` chama `setTitle` durante o render (anti-pattern do React, gera re-render em cascata). | `hooks/useMDXComponents.ts:7-16` |
| B9 | Não há testes automatizados de acessibilidade. | Sugestão: `eslint-plugin-jsx-a11y` no ESLint e `@axe-core/playwright` no CI. |
| B10 | O README não traz orientações para autores: alt de figuras e equações, níveis de título, texto de link. | `README.md`. Um livro acessível depende do conteúdo tanto quanto do template. |

---

## 7. Itens para validação manual (não cobertos pela automação)

1. **Leitores de tela:**
   - NVDA + Firefox;
   - JAWS + Chrome;
   - VoiceOver no macOS e no iOS;
   - TalkBack no Android.
   Valide o fluxo completo: onboarding, ajustes, leitura de um capítulo, sumário e busca.
2. **Zoom de 200% e 400%** do navegador, combinado com as opções internas de fonte.
3. **Modo de alto contraste do Windows** (forced colors).
4. **Controle por voz** (Voice Control, Dragon): depende de rótulos visíveis iguais ao nome acessível (2.5.3).
5. **Conteúdo real dos capítulos:** qualidade dos `alt`, equações, tabelas e idioma de trechos em outras línguas (`lang` em partes, **3.1.2**).
6. **Orientação** paisagem e retrato em tablets.

---

## 8. Pontos positivos

- `lang="pt-BR"` declarado. A fonte Atkinson Hyperlegible é auto-hospedada e usa `font-display: swap`.
- Os controles de fonte, espaçamento entre letras e entre linhas e tema atendem ao espírito dos critérios 1.4.4, 1.4.8 e 1.4.12, e os valores persistem no `localStorage`.
- As cores base de todos os temas passam AA para texto:

  | Tema | Texto/fundo | Primária/fundo | Secundária/fundo |
  |---|---|---|---|
  | Claro | 18,1:1 | 7,4:1 | 7,1:1 |
  | Escuro | 13,1:1 | 7,1:1 | 7,2:1 |
  | Creme | 11,3:1 | 6,0:1 | 5,7:1 |

- Uso de Radix (Dialog e Switch), com foco preso no modal, Esc no onboarding e `role="switch"` + `aria-checked` corretos.
- Na maioria das páginas, `<header>`, `<main>`, `<aside>` e `<footer>` estão presentes. O capítulo tem `<h1>`.
- As unidades em `rem` escalam com o tamanho de fonte escolhido. O componente `Figure` exige `alt` no tipo.
- O indicador de foco existe nos botões, com contraste adequado nos temas claro e creme.
- O retorno ao topo ao trocar de capítulo funciona (scrollY = 0).

---

## 9. Plano de correção sugerido

| Sprint | Itens | Esforço estimado |
|---|---|---|
| **1: Bloqueadores** | C1 (nomes acessíveis), C3 e C4 (contraste e tokens `on-primary`), C5 (alt das equações), C6 (IDs), C7 (sumário via teclado), A9 (regex da busca), B7 (dependências) | ~3–4 dias |
| **2: Padrões ARIA** | C2 (painel de ajustes como disclosure/popover), A1 (sumário móvel como Dialog), A2 (onboarding), A3 (switch), A4 (radio group de tema), A5 (ajustes de texto) | ~4–5 dias |
| **3: Estrutura e navegação** | A6 (skip link), A7 (reflow), A8 (busca), A10–A12 (títulos, landmarks, foco em rota), A13, A14 | ~3 dias |
| **4: Refinamento** | Médias e baixas, `eslint-plugin-jsx-a11y`, axe no CI, guia de autoria, teste com usuários com deficiência | contínuo |

---

### Anexo: resultado consolidado do axe-core (antes das correções)

| Regra | Impacto | Onde |
|---|---|---|
| `button-name` | crítico | todas as páginas no celular; capítulos no desktop; painel de ajustes (até 11 por tela); onboarding (5 a 9 por passo) |
| `link-name` | sério | capítulos, página e busca no celular |
| `color-contrast` | sério | tema escuro em todas as páginas; tema creme na Home |
| `aria-dialog-name` | sério | onboarding |
| `page-has-heading-one` | moderado | `/pesquisa` |
| `region` | moderado | capítulos (capa), 404 |
| `landmark-no-duplicate-banner` / `landmark-banner-is-top-level` / `landmark-unique` | moderado | painel de ajustes aberto |
