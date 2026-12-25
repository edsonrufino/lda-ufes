# Acessibilidade

Este modelo é feito para atender à **WCAG 2.2, nível AA**, e segue os padrões de interação do **WAI-ARIA Authoring Practices Guide (APG)**.

**Situação em 25/12/2026: atende em parte.** Na [revisão de qualidade](QUALIDADE.md#4-capacidade-de-interação-e-acessibilidade), o livro de exemplo não teve falhas. Três recursos que ele não usa tiveram: **blocos de código** no tema claro (1.4.3), **notas de rodapé** (3.1.2) e **vídeos incorporados** (1.4.10). Até a correção, não declare que um livro com esses recursos atende ao nível AA.

Os blocos citados abaixo (`:::nota`, `:::figura`...) são descritos no [guia para autores](AUTORIA.md); o HTML que geram vem de `src/plugins/remark-diretivas.mjs`.

A tabela abaixo liga cada item da revisão feita no projeto original (`lda-ufes`, arquivo `REVISAO-ACESSIBILIDADE.md`) ao que foi feito nesta versão. Todos os itens marcados como resolvidos são verificados por `npm run test:a11y`, exceto quando indicado.

**Atualização (dez. 2026):** o modelo passou a usar o design "Leitura em foco" (D32 no [planejamento](PLANEJAMENTO.md#registro-de-decisões)). As linhas abaixo descrevem a solução atual.

## Críticos

| ID | Problema no original | Solução nesta versão |
| --- | --- | --- |
| C1 | Botões e links só com ícone, sem nome | Todo controle tem o nome escrito ao lado do ícone; os ícones têm `aria-hidden="true"` e `focusable="false"`. |
| C2 | Painel de ajustes sem padrão ARIA e sem gestão de foco | Diálogo nativo (`<dialog>`): foco preso, `Esc` fecha e devolve o foco ao botão. Grupos de rádio com `fieldset`/`legend`. |
| C3 | "Animações e cores" desligado quebrava o contraste | O recurso saiu (D22). Há um tema de alto contraste, e o padrão segue o tema do aparelho. |
| C4 | Tema escuro: branco sobre verde (2,56:1) | Cada tema tem paleta própria, com contraste de texto de pelo menos 7:1, conferido a cada geração do site (`src/plugins/conferir-temas.mjs`). |
| C5 | Equações e imagens sem alternativa | LaTeX convertido em MathML (KaTeX, saída `htmlAndMathml`); `:::equacao` gera uma `figure`; `:::figura` aceita descrição detalhada (em `details`); o build avisa sobre imagens sem `alt`. |
| C6 | IDs duplicados, âncoras quebradas | IDs gerados pelo texto completo do título, sem acentos e mantendo números (`subsecao-11`, `subsecao-12`); únicos por página. |
| C7 | Sumário da Home não abria por teclado | A capa mostra o sumário completo, como listas de links. |

## Altos

| ID | Solução |
| --- | --- |
| A1 | Sumário em `<dialog>` nativo, fechado até a pessoa pedir; um capítulo mostra as seções por vez (`aria-expanded`); a seção atual leva `aria-current`. |
| A2 | Boas-vindas em dois passos, em `<dialog>` com `aria-labelledby` no título do passo; foco no título a cada passo; botão "Fechar" escrito; não voltam depois de fechadas. |
| A3 | Não há mais controle de animação (D22). Com "reduzir movimento" no sistema, não há transições nem rolagem suave. |
| A4 | Cores como grupo de rádio nativo: igual ao aparelho, claro, escuro e alto contraste. |
| A5 | Cada ajuste é um grupo de rádio com o valor escrito (por exemplo, "150%"), com prévia e "Voltar ao padrão", que pode ser desfeito. |
| A6 | Link "Pular para o conteúdo" como primeiro foco da página. |
| A7 | Sem rolagem horizontal de 320 px ao computador, com letra a 200% e espaçamentos amplos. |
| A8 | Busca em painel (`<dialog>`), com `role="search"`, rótulo visível, texto de ajuda e contagem anunciada (`role="status"`). Tolera acentos e erros, leva ao termo e o destaca. |
| A9 | A busca compara texto puro (sem expressão regular), ignorando acentos e maiúsculas. |
| A10 | Um `h1` por página; hierarquia `h2`/`h3` contínua; *landmarks* `header`, `nav` (nomeadas), `main`, `aside`, `footer`. |
| A11 | Título de aba único em cada página ("Página – Livro"), incluindo a 404. |
| A12 | Não se aplica: cada capítulo é uma página HTML real, e o navegador anuncia a troca. Âncoras internas movem o foco para o título de destino. |
| A13 | `:destaque[...]` gera `<strong>`. |
| A14 | Foco com `outline` de 3 px na cor do tema (visível também no alto contraste do Windows). |

## Médios e baixos

| ID | Solução |
| --- | --- |
| M1 | Não há botões flutuantes sobre o texto. |
| M2 | A altura da barra do alto é medida e usada no `scroll-padding-top` (regra 0). |
| M3 | O arranjo depende da largura medida em "letras", da altura da janela e do tamanho escolhido. |
| M4 | Não se aplica: não há mais "minimizar" no sumário. |
| M5 | Sem tela de carregamento: o HTML já chega pronto. |
| M6 | `prefers-reduced-motion` define o padrão; rolagem suave só sem redução de movimento. |
| M7 | O tema inicial segue o aparelho (`prefers-color-scheme`); realces e foco funcionam em `forced-colors`. |
| M8 | Barra de progresso de leitura marcada como decorativa (`aria-hidden`). |
| M9 | Links abrem na mesma aba: o leitor decide se quer outra aba. |
| M10 | O link da ficha catalográfica só aparece se for informado em `livro.yaml`. |
| M11 | `:::nota` com título visível e `aria-label`; caixas (`:::atencao`, `:::cuidado`...) com o tipo escrito, não só pela cor; `:::citacao` com `figure`/`figcaption` para a fonte. |
| M12 | `:::atividade` como `section` com `aria-labelledby` e `h3`. |
| M13 | `:::tabela` com `caption` dentro da tabela; contêiner rolável focável (`tabindex="0"`, `role="region"`, nome). |
| M14 | O nome acessível dos botões de navegação contém o texto visível e o destino ("Próximo capítulo: …"). |
| M15 | Listas com recuo único; verificado no teste de refluxo. |
| B1 | A busca abre num painel nativo (`<dialog>`), com o foco no campo; `Esc` fecha e devolve o foco ao botão. |
| B2 | Todos os `<button>` têm `type`. |
| B3 | Ver C1. |
| B4 | Não se aplica (sem React); *listeners* de rolagem passivos. |
| B5 | Rodapé configurável em `livro.yaml`; o padrão cita a GPL v3. |
| B6 | **Parcial.** O Microsoft Clarity só é carregado se `analytics.clarity` for preenchido (vazio por padrão). Não há aviso de consentimento: avalie com a LGPD antes de ativar. |
| B7 | Todas as dependências declaradas; build verificado em instalação limpa. |
| B8 | Não se aplica (sem React). |
| B9 | `npm run test:a11y` (axe-core + Playwright, 3 temas × 2 telas, teclado, telas de 320 a 1440 px). |
| B10 | Guia para autores em AUTORIA.md e verificações automáticas do conteúdo no build (`[LDA]`, `LDA_ESTRITO=1`). |

## Achados depois da revisão

| Item | O que foi feito |
| --- | --- |
| Regra 0 (17/12) | Com texto muito grande, a barra fixa chegava a cobrir a tela inteira (WCAG 1.4.10, 1.4.4 e 2.4.11). Agora ela só fica fixa enquanto ocupa até 25% da altura da janela. O teste `7` confere isso em seis tamanhos de tela. |

## O que ainda precisa de teste manual

Testes automáticos não substituem pessoas e tecnologias assistivas reais. Antes de cada publicação:

1. **Leitores de tela:** NVDA + Firefox/Chrome (Windows), VoiceOver + Safari (macOS e iOS), TalkBack + Chrome (Android). Em especial: equações em MathML, o sumário, os ajustes, o glossário e a leitura em voz alta junto com o leitor de tela.
2. **Alto contraste do Windows** (`forced-colors`): bordas dos botões, opções dos ajustes e realces do texto. Na simulação do navegador, tudo continuou visível; falta conferir no Windows.
3. **Ampliação de 400%** e lupa do sistema.
4. **Controle por voz** (Voice Control, Voice Access): nomes visíveis batem com os nomes acessíveis.
5. **Voz:** a voz em português muda de um aparelho para outro.
   **Texto justificado com leitor de tela:** as marcas de divisão das palavras podem mudar a pronúncia em alguns leitores. Elas só existem quando a pessoa escolhe esse alinhamento.
6. **Safari no Mac, no iPhone e no iPad:** o motor parecido, no Linux, mostrou que `Esc` não fecha a busca quando o foco está no campo (Q4 da [revisão de qualidade](QUALIDADE.md#o-que-corrigir)). O Firefox passou sem falhas.
7. **VLibras:** a qualidade da tradução dos termos, com pessoas surdas; o painel no celular e com leitor de tela. O painel é do governo federal e não segue os ajustes de letra e cores do livro.
8. **Conteúdo real:** a qualidade do texto alternativo e das descrições só pode ser avaliada por pessoas.
