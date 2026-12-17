# Acessibilidade

Este modelo segue a **WCAG 2.2, nível AA**, e os padrões de interação do **WAI-ARIA Authoring Practices Guide (APG)**.

Os blocos citados abaixo (`:::nota`, `:::figura`...) são descritos no [guia para autores](AUTORIA.md); o HTML que geram vem de `src/plugins/remark-diretivas.mjs`.

A tabela abaixo liga cada item da revisão feita no projeto original (`lda-ufes`, arquivo `REVISAO-ACESSIBILIDADE.md`) ao que foi feito nesta versão. Todos os itens marcados como resolvidos são verificados por `npm run test:a11y`, exceto quando indicado.

## Críticos

| ID | Problema no original | Solução nesta versão |
| --- | --- | --- |
| C1 | Botões e links só com ícone, sem nome | Todo controle tem nome acessível (texto visível ou `sr-only`); ícones SVG com `aria-hidden="true"` e `focusable="false"`. |
| C2 | Painel de ajustes sem padrão ARIA e sem gestão de foco | Padrão *disclosure*: `aria-expanded`/`aria-controls`. Ao trocar de tela, o foco vai para o título dela; "voltar" devolve o foco à categoria de origem; `Esc` e clique fora fecham e devolvem o foco ao botão. |
| C3 | "Animações e cores" desligado quebrava o contraste | Paleta própria para o modo sem cores (tokens `on-primary`/`on-secondary`), testada com o axe. |
| C4 | Tema escuro: branco sobre verde (2,56:1) | Texto escuro (`#161616`) sobre as cores primária e secundária do tema escuro; blocos de código com fundo próprio. |
| C5 | Equações e imagens sem alternativa | LaTeX convertido em MathML (KaTeX, saída `htmlAndMathml`); `:::equacao` gera uma `figure`; `:::figura` aceita descrição detalhada (em `details`); o build avisa sobre imagens sem `alt`. |
| C6 | IDs duplicados, âncoras quebradas | IDs gerados pelo texto completo do título, sem acentos e mantendo números (`subsecao-11`, `subsecao-12`); únicos por página. |
| C7 | Sumário da Home não abria por teclado | Cada capítulo é um `<button aria-expanded aria-controls>`; botão "Expandir/Recolher sumário" para todos. |

## Altos

| ID | Solução |
| --- | --- |
| A1 | Sumário móvel em `<dialog>` nativo modal: foco preso, `Esc` fecha, foco volta ao botão; clicar num link fecha sem roubar o foco do destino. |
| A2 | Tutorial em `<dialog>` com `aria-labelledby` apontando para o título do passo atual ("passo N de 5"); foco no título a cada passo; bolinhas de progresso decorativas (`aria-hidden`); botão de fechar de 44 px; não reaparece após fechar ou pular. |
| A3 | Dois interruptores separados (`role="switch"`, `aria-checked`, rótulo e descrição): "Reduzir animações" e "Modo sem cores". A escolha é salva e o padrão segue `prefers-reduced-motion`. |
| A4 | Temas como grupo de rádio nativo (`fieldset`/`legend`), com estado e nome distintos. |
| A5 | Cada ajuste de texto é um `role="group"` com título; botões "Diminuir/Restaurar/Aumentar …" desativados nos extremos; valor anunciado em região `aria-live`; barras decorativas ocultas. |
| A6 | Link "Pular para o conteúdo" como primeiro foco da página. |
| A7 | Refluxo sem rolagem horizontal em 320 px com texto em 32 px, entrelinha 3 e espaçamento entre letras 0,12 em todas as páginas. |
| A8 | Busca com `role="search"`, rótulo, texto de ajuda e contagem de resultados anunciada (`role="status"`). |
| A9 | A busca compara texto puro (sem expressão regular), ignorando acentos e maiúsculas. |
| A10 | Um `h1` por página; hierarquia `h2`/`h3` contínua; *landmarks* `header`, `nav` (nomeadas), `main`, `aside`, `footer`. |
| A11 | Título de aba único em cada página ("Página – Livro"), incluindo busca e 404. |
| A12 | Não se aplica: cada capítulo é uma página HTML real, e o navegador anuncia a troca. Âncoras internas movem o foco para o título de destino. |
| A13 | `:destaque[...]` gera `<strong>`. |
| A14 | Foco com `outline` de 3 px (visível também no alto contraste do Windows); cor própria sobre superfícies coloridas. |

## Médios e baixos

| ID | Solução |
| --- | --- |
| M1 | `scroll-padding-bottom` evita que os botões fixos cubram o item focado; "voltar ao topo" fica oculto no início da página. |
| M2 | A altura real do cabeçalho é medida (`ResizeObserver`) e usada no `scroll-padding-top`, inclusive com texto ampliado. |
| M3 | Mudanças de layout só por CSS (*breakpoints*), sem `window.innerWidth`. |
| M4 | "Minimizar/Expandir" do sumário com `aria-expanded`. |
| M5 | Sem tela de carregamento: o HTML já chega pronto. |
| M6 | `prefers-reduced-motion` define o padrão; rolagem suave só sem redução de movimento. |
| M7 | **Parcial.** Foco por `outline` funciona em `forced-colors`. O tema inicial ainda não segue `prefers-color-scheme` (é mudança de comportamento visual; ver PRIORIDADES-DESIGN.md). |
| M8 | Barra de progresso de leitura marcada como decorativa (`aria-hidden`). |
| M9 | Links abrem na mesma aba: o leitor decide se quer outra aba (técnica G200 da WCAG). |
| M10 | O link da ficha catalográfica só aparece se for informado em `livro.yaml`. |
| M11 | `:::nota` com título visível e `aria-label`; caixas (`:::atencao`, `:::cuidado`...) com o tipo escrito, não só pela cor; `:::citacao` com `figure`/`figcaption` para a fonte. |
| M12 | `:::atividade` como `section` com `aria-labelledby` e `h3`. |
| M13 | `:::tabela` com `caption` dentro da tabela; contêiner rolável focável (`tabindex="0"`, `role="region"`, nome). |
| M14 | O nome acessível dos botões de navegação contém o texto visível e o destino ("Próximo capítulo: …"). |
| M15 | Listas com recuo único; verificado no teste de refluxo. |
| B1 | Busca do cabeçalho: foco no campo ao abrir, `Esc` fecha e devolve o foco à lupa; controles cobertos ficam `inert`. |
| B2 | Todos os `<button>` têm `type`. |
| B3 | Ver C1. |
| B4 | Não se aplica (sem React); *listeners* de rolagem passivos. |
| B5 | Rodapé configurável em `livro.yaml`; o padrão cita a GPL v3. |
| B6 | **Parcial.** O Microsoft Clarity só é carregado se `analytics.clarity` for preenchido (vazio por padrão). Não há aviso de consentimento: avalie com a LGPD antes de ativar. |
| B7 | Todas as dependências declaradas; build verificado em instalação limpa. |
| B8 | Não se aplica (sem React). |
| B9 | `npm run test:a11y` (axe-core + Playwright, 4 temas × 2 tamanhos de tela, testes de teclado e refluxo). |
| B10 | Guia para autores em AUTORIA.md e verificações automáticas do conteúdo no build (`[LDA]`, `LDA_ESTRITO=1`). |

## Achados depois da revisão

| Item | O que foi feito |
| --- | --- |
| Regra 0 (17/12) | Com texto em 32 px numa tela de 320 × 568 px, o cabeçalho fixo chegava a 1.470 px e cobria a tela inteira (WCAG 1.4.10, 1.4.4 e 2.4.11). Agora ele só fica fixo enquanto ocupa até 25% da altura da janela; acima disso, rola com a página. O teste `4b` confere texto em 32 px, celular deitado, zoom de 400% e a tela padrão. |

## O que ainda precisa de teste manual

Testes automáticos não substituem pessoas e tecnologias assistivas reais. Antes de cada publicação:

1. **Leitores de tela:** NVDA + Firefox/Chrome (Windows), VoiceOver + Safari (macOS e iOS), TalkBack + Chrome (Android). Em especial: equações em MathML, o tutorial e o painel de ajustes.
2. **Alto contraste do Windows** (`forced-colors`): bordas dos botões, interruptores e cartões de tema.
3. **Ampliação de 400%** e lupa do sistema.
4. **Controle por voz** (Voice Control, Voice Access): nomes visíveis batem com os nomes acessíveis.
5. **Conteúdo real:** a qualidade do texto alternativo e das descrições só pode ser avaliada por pessoas.
