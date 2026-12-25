# Revisão de qualidade

Este documento mostra como o modelo foi avaliado, o que está bom e o que precisa mudar antes de o modelo servir a livros de verdade.

**Em uma frase:** a base é sólida, mas o modelo **ainda não atende à WCAG 2.2 AA em três recursos** (blocos de código, notas de rodapé e vídeos incorporados), e um erro com preços em reais pode estragar o texto do autor sem avisar.

| | |
| --- | --- |
| **Data** | 24 e 25 de dezembro de 2026 |
| **Versão avaliada** | branch `modelo-v2`, commit `9f234c9`. A branch de teste `barra-inferior` (`bd82edb`) passou pelas partes de navegadores e de acessibilidade |
| **Pedido por** | equipe do projeto |
| **Feita por** | Claude (IA da Anthropic), com testes automáticos e leitura do código. **Nenhuma pessoa com deficiência participou desta revisão** |
| **O que ficou de fora** | veja [O que esta revisão não avaliou](#o-que-esta-revisão-não-avaliou) |

## A metodologia e por que ela

Usamos três referências juntas, porque cada uma responde a uma pergunta:

| Pergunta | Referência | Papel aqui |
| --- | --- | --- |
| **O que** avaliar? | [ISO/IEC 25010:2023](https://www.iso.org/standard/78176.html) | Divide a qualidade de um software em nove características. É a lista que impede de olhar só para o que é fácil medir |
| **Em que ordem** avaliar? | [ISO/IEC 25040:2024](https://www.iso.org/standard/83467.html) | Definir, planejar, medir e concluir, com critérios escritos antes do resultado |
| **Como** avaliar a acessibilidade? | [WCAG-EM 2.0](https://www.w3.org/TR/WCAG-EM-2/), do W3C | Diz como escolher as páginas, o que testar nelas e o que o relatório precisa conter |

**Por que essa combinação.** Não existe uma lista oficial da "metodologia mais confiável". Escolhemos esta por quatro motivos:

1. A ISO/IEC 25010 é uma norma internacional, feita por consenso e não ligada a um fabricante ou ferramenta.
2. Ela cobre o projeto todo: o livro que a pessoa lê, a instalação, a segurança e o código que a equipe mantém.
3. A WCAG-EM é o método do próprio W3C, que escreve a WCAG. Para este projeto, a acessibilidade é o requisito principal e pede um método próprio.
4. As duas permitem repetir a avaliação e comparar os resultados.

**O que comparamos:**

| Alternativa | Por que não é a base |
| --- | --- |
| Lighthouse, axe e outras ferramentas | São instrumentos, e foram usados. O W3C avisa que ferramentas [não determinam a acessibilidade, só ajudam](https://www.w3.org/WAI/test-evaluate/tools/selecting/). O modelo tira 100 em acessibilidade no Lighthouse e, mesmo assim, tem as falhas descritas abaixo |
| OWASP ASVS | Só trata de segurança. O livro não tem login, formulário nem banco de dados |
| Heurísticas de Nielsen | Boas para a interface, mas não cobrem código, segurança nem instalação |
| Opquast | Lista prática de boas práticas para a web. Não é norma internacional e não cobre a manutenção do código |
| eMAG | Modelo do governo brasileiro, anterior à WCAG 2.2 |
| ABNT NBR 17225:2025 | Norma brasileira de acessibilidade na web, com base na WCAG 2.2. **Deveria entrar**, mas não conseguimos ler o texto nesta revisão. É a pendência Q19 |

**Limite desta escolha.** O texto completo das normas ISO é pago e não foi consultado. Usamos o resumo público e a lista de características, que é conhecida.

### Critérios, definidos antes da nota

| Nota | Quando |
| --- | --- |
| **Bom** | Atende às medidas; sobram só melhorias |
| **Com ressalvas** | Funciona, mas há falha de prioridade média ou pendência que atrapalha o uso |
| **Corrigir** | Há pelo menos uma falha de prioridade alta |

Medidas usadas: WCAG 2.2 A e AA; maior elemento da tela em até 2,5 s e deslocamento da página de até 0,1 (limites do [Core Web Vitals](https://web.dev/articles/vitals)); nenhum erro de HTML; o livro continua legível quando algo falha.

Não há nota geral. Uma média esconderia uma falha grave atrás de várias notas boas.

## Resultado

| Característica (ISO/IEC 25010) | Nota | O principal |
| --- | --- | --- |
| [Adequação funcional](#1-adequação-funcional) | **Corrigir** | Dois preços em reais no mesmo parágrafo viram fórmula |
| [Desempenho](#2-desempenho) | Com ressalvas | Leve e rápido; a primeira busca demora em livros muito grandes |
| [Compatibilidade](#3-compatibilidade) | **Corrigir** | Funciona em três motores de navegador; um defeito no motor do Safari |
| [Capacidade de interação](#4-capacidade-de-interação-e-acessibilidade) (inclui acessibilidade) | **Corrigir** | 3 critérios da WCAG não atendidos |
| [Confiabilidade](#5-confiabilidade) | Com ressalvas | Resiste bem a falhas; alguns erros do autor passam sem aviso |
| [Segurança e privacidade](#6-segurança-e-privacidade) | Com ressalvas | Nada é enviado a terceiros; falta rotina de atualização |
| [Manutenibilidade](#7-manutenibilidade) | Com ressalvas | Código organizado; faltam testes do conversor de conteúdo |
| [Flexibilidade](#8-flexibilidade) | Com ressalvas | Instala e publica; a `main` ainda tem a versão antiga |
| [Segurança de uso](#9-segurança-de-uso) (não causar dano) | Com ressalvas | Nada pisca; os metadados podem prometer o que o livro não tem |

## O que corrigir

**Alta:** antes dos testes com pessoas e de qualquer livro publicado.

| Nº | Problema | Como aparece | Correção sugerida |
| --- | --- | --- | --- |
| Q1 | **Bloco de código quase invisível no tema claro** (WCAG 1.4.3) | Texto cinza-claro sobre fundo claro, contraste de 1,13:1; o mínimo é 4,5:1. Nos temas escuro e de alto contraste, está bom | Usar as cores do tema do livro no código |
| Q2 | **Preços viram fórmula** | "O livro custa R$ 10 na loja e R$ 20 na feira" perde os espaços e vira uma equação. O sistema não avisa. O importador do Word protege o `$`; quem digita no `.md`, não | Adotar a regra do Pandoc: `$` seguido de espaço, ou fechado antes de um número, não abre fórmula |
| Q3 | **Notas de rodapé em inglês** (WCAG 3.1.2) | O leitor de tela anuncia "Footnotes" e "Back to reference 1", sem indicar o idioma | Traduzir para "Notas" e "Voltar à referência 1" |
| Q4 | **`Esc` não fecha a busca no motor do Safari** | Com o foco no campo, `Esc` não faz nada. O botão **Fechar** funciona | Tratar a tecla no próprio campo e testar também nesse motor |
| Q5 | **O livro de exemplo não mostra todos os recursos** | Código, notas de rodapé e vídeo não estão nele. Por isso os testes nunca viram Q1, Q3 e Q6 | Acrescentar os três ao guia de recursos |

**Média:** antes de o modelo ser aberto a outros autores.

| Nº | Problema | Como aparece | Correção sugerida |
| --- | --- | --- | --- |
| Q6 | Vídeo incorporado causa rolagem lateral (WCAG 1.4.10) | Em tela de 320 px, a página passa a ter 324 px, e 344 px com letra a 200% | Limitar a largura e criar um bloco `:::video` com título, legenda e transcrição |
| Q7 | Falta como marcar trechos em outro idioma (WCAG 3.1.2) | O guia não explica. Hoje só dá com HTML: `<span lang="en">` | Criar uma marcação simples e documentar |
| Q8 | Metadados de acessibilidade fixos | Todo livro declara "MathML", "descrição longa" e "sem risco de som", mesmo que não seja verdade | Calcular pelo conteúdo ou pedir no `livro.yaml` |
| Q9 | Bloco `:::` sem fechamento não gera aviso | O resto do capítulo entra na caixa | Avisar com arquivo e linha |
| Q10 | Mensagens de erro em inglês | Erro no `livro.yaml` ou imagem que não existe. Os avisos do modelo já são em português | Conferir esses dois casos antes do Astro |
| Q11 | A primeira busca não mostra que está carregando | Num livro de 63 capítulos, cerca de 1,5 s no computador e 5 s num aparelho lento, sem mensagem | Escrever "Carregando a busca…" e mostrar os resultados aos poucos |
| Q12 | Testes automáticos só no Chromium | Q4 só apareceu ao testar o motor do Safari | Incluir Firefox e WebKit no GitHub |
| Q13 | Dependências sem rotina de atualização | 10 avisos no `npm audit` (2 altos), todos em ferramentas de montagem, que não vão para o site | Ligar o Dependabot e revisar uma vez por mês |
| Q14 | Conversor dos blocos `:::` difícil de alterar | Uma função de 210 linhas concentra todos os blocos e não tem testes próprios | Separar por bloco e testar cada um |

**Baixa:** quando houver oportunidade.

| Nº | Problema | Correção sugerida |
| --- | --- | --- |
| Q15 | Na impressão, a descrição detalhada da figura não sai, e um título pode ficar sozinho no fim da página | Abrir as descrições no papel e manter o título junto do texto |
| Q16 | Se o arquivo de script não carregar, os botões Buscar, Ajustes e Ouvir aparecem, mas não funcionam | Mostrar os botões só depois que o script iniciar |
| Q17 | Na primeira visita pelo celular, a troca da fonte desloca o texto: de 0,106 a 0,147 no Lighthouse, para um limite de 0,1 | Ajustar as medidas da fonte provisória |
| Q18 | Um endereço com âncora malformada gera erro interno. O livro continua funcionando | Ignorar a âncora inválida |

**Pendência de consulta**

| Nº | O que falta |
| --- | --- |
| Q19 | Conferir o modelo com a ABNT NBR 17225:2025. A equipe precisa fornecer o texto da norma |

## Detalhes por característica

### 1. Adequação funcional

*O modelo faz o que promete, e faz certo?*

- **Funciona:** capítulos, partes, figuras, tabelas, equações, citações ABNT, glossário, busca, ajustes, voz e VLibras. Um livro novo, sem os exemplos, também passa nos testes.
- **Funciona:** o importador trouxe títulos, listas, equação, nota de rodapé, imagem, tabela e o `$` de dois documentos do Word criados para este teste. Falta testar com capítulos reais.
- **Falha:** Q2. É a pior desta lista para o autor, porque o texto muda sem aviso.
- **Falta:** vídeo (Q6) e trechos em outro idioma (Q7).

### 2. Desempenho

*É rápido e leve?*

Lighthouse, com servidor local e compressão:

| Página | Nota | Maior elemento | Deslocamento | Peso |
| --- | --- | --- | --- | --- |
| Capa, celular | 100 | 1,1 s | 0 | 54 KB |
| Capítulo, celular | 91 a 97 | 0,8 s | 0,106 a 0,147 | 115 KB |
| Capítulo, computador | 100 | 0,4 s | 0,023 | 115 KB |

Com internet e aparelho lentos simulados, o maior elemento apareceu em menos de 1 s em todas as páginas testadas.

**Livro muito grande** (63 capítulos, cerca de 300 mil palavras): gera em 9 s; cada capítulo pesa 25 KB comprimido; o índice da busca, 589 KB. A primeira busca é lenta (Q11); as seguintes levam menos de 0,4 s, mesmo no aparelho lento.

### 3. Compatibilidade

*Funciona em outros navegadores e ao lado de outros sistemas?*

O Chromium passa pela bateria completa de testes. Nos outros dois motores, rodamos um roteiro de 19 verificações: páginas, painéis, teclado, ajustes, texto justificado, busca, glossário, equações e axe. Foi a primeira vez que o modelo foi testado fora do Chromium.

| Motor | Navegadores que o usam | Resultado |
| --- | --- | --- |
| Chromium | Chrome, Edge, Samsung Internet | Tudo passa |
| Firefox 153 | Firefox | Tudo passa |
| WebKit 2.52 (Linux) | Mesma família do Safari | Tudo passa, menos Q4 |

O WebKit do Linux não é o Safari. Falta confirmar num Mac, num iPhone e num iPad. A voz também não pôde ser testada nesse motor.

### 4. Capacidade de interação e acessibilidade

*As pessoas conseguem usar, inclusive com tecnologia assistiva?*

Avaliação pela WCAG-EM 2.0.

**Passo 1, escopo.** Todas as páginas geradas pelo modelo com o livro de exemplo. Meta: WCAG 2.2, nível AA. Base: navegadores atuais com motor Chromium, Firefox e WebKit. O painel do VLibras é de terceiros e foi avaliado só até o ponto em que abre.

**Passo 2, exploração.** Tarefas essenciais: abrir um capítulo, buscar, ajustar a leitura, ouvir, consultar um termo. Tecnologias: HTML, CSS, JavaScript, WAI-ARIA, MathML e SVG.

**Passo 3, amostra.**

- **Escolhida:** capa, três capítulos, página simples e página de erro, com cada painel aberto, nos três temas.
- **Acrescentada:** uma página com código, nota de rodapé, vídeo e trecho em inglês, porque o livro de exemplo não os tem.
- **Sorteada:** 12 combinações de página, tema, tamanho de letra, fonte, tela e painel.
- **Processos completos:** buscar e voltar; ajustar e desfazer; ler as boas-vindas; abrir um termo em Libras.

**Passo 4, resultado.**

- Livro de exemplo: nenhuma falha encontrada, nem na amostra escolhida nem na sorteada.
- Página acrescentada: três critérios não atendidos (1.4.3, 1.4.10 e 3.1.2).
- A diferença mostra que o problema está nos recursos que o exemplo não cobre (Q5).

**Conclusão:** o modelo **não pode declarar conformidade com o nível AA** enquanto Q1, Q3 e Q6 existirem. A própria WCAG-EM lembra que uma amostra não prova a conformidade do site inteiro.

<details>
<summary>Os 55 critérios A e AA, um por um</summary>

**Atende** = nenhuma falha encontrada na amostra. **Depende do livro** = o modelo não tem esse conteúdo ou só o autor pode garantir.

| Critério | Nível | Resultado | Como foi verificado |
| --- | --- | --- | --- |
| 1.1.1 Conteúdo não textual | A | Atende | axe e inspeção; a qualidade das descrições depende do livro |
| 1.2.1 Só áudio ou só vídeo | A | Depende do livro | O exemplo não tem mídia |
| 1.2.2 Legendas (gravado) | A | Depende do livro | Idem |
| 1.2.3 Audiodescrição ou alternativa | A | Depende do livro | Idem |
| 1.2.4 Legendas (ao vivo) | AA | Depende do livro | Idem |
| 1.2.5 Audiodescrição | AA | Depende do livro | Idem |
| 1.3.1 Informações e relações | A | Atende | axe; títulos e regiões nas 6 páginas |
| 1.3.2 Sequência com significado | A | Atende | Leitura da árvore de acessibilidade |
| 1.3.3 Características sensoriais | A | Atende | Leitura dos textos da interface |
| 1.3.4 Orientação | AA | Atende | Celular e tablet em pé e deitados |
| 1.3.5 Finalidade da entrada | AA | Não se aplica | Não pede dados pessoais |
| 1.4.1 Uso de cor | A | Atende | Links sublinhados; caixas com o tipo escrito |
| 1.4.2 Controle de áudio | A | Atende | A voz só começa a pedido e pode ser parada |
| 1.4.3 Contraste (mínimo) | AA | **Não atende** | Q1, código no tema claro. O restante passa |
| 1.4.4 Redimensionar texto | AA | Atende | Letra até 200% em 6 tamanhos de tela |
| 1.4.5 Imagens de texto | AA | Atende | O modelo não usa; as figuras dependem do livro |
| 1.4.10 Refluxo | AA | **Não atende** | Q6, vídeo incorporado. O restante passa a 320 px |
| 1.4.11 Contraste não textual | AA | Atende | Bordas de campos e botões: no mínimo 3,5:1 |
| 1.4.12 Espaçamento de texto | AA | Atende | Espaçamento imposto de fora, em duas larguras |
| 1.4.13 Conteúdo em foco ou ponteiro | AA | Não se aplica | As explicações abrem com clique, não ao passar o mouse |
| 2.1.1 Teclado | A | Atende | Percurso por teclado |
| 2.1.2 Sem bloqueio do teclado | A | Atende | Todo painel tem botão Fechar. Veja Q4 |
| 2.1.4 Atalhos de caractere | A | Não se aplica | Não há atalhos de uma tecla |
| 2.2.1 Tempo ajustável | A | Não se aplica | Não há limite de tempo |
| 2.2.2 Pausar, parar, ocultar | A | Atende | Nada se move sozinho; a leitura em voz alta tem pausa |
| 2.3.1 Três flashes | A | Atende | Nada pisca |
| 2.4.1 Ignorar blocos | A | Atende | Link "Pular para o conteúdo" |
| 2.4.2 Título da página | A | Atende | Título único em cada página |
| 2.4.3 Ordem do foco | A | Atende | Percurso por teclado e volta do foco |
| 2.4.4 Finalidade do link | A | Atende | Leitura dos links; no texto, depende do livro |
| 2.4.5 Várias formas | AA | Atende | Sumário, busca, anterior e próximo |
| 2.4.6 Títulos e rótulos | AA | Atende | Leitura dos títulos e rótulos |
| 2.4.7 Foco visível | AA | Atende | 48 paradas por tema; contraste do contorno de pelo menos 7,1:1 |
| 2.4.11 Foco não encoberto | AA | Atende | Teste da regra 0 |
| 2.5.1 Gestos | A | Não se aplica | Não há gestos complexos |
| 2.5.2 Cancelar o acionamento | A | Atende | Botões e links nativos |
| 2.5.3 Rótulo no nome | A | Atende | Comparação do texto com o nome acessível |
| 2.5.4 Acionar por movimento | A | Não se aplica | Não usa o movimento do aparelho |
| 2.5.7 Arrastar | AA | Não se aplica | Nada precisa ser arrastado |
| 2.5.8 Tamanho do alvo | AA | Atende | axe |
| 3.1.1 Idioma da página | A | Atende | `lang="pt-BR"` nas 6 páginas |
| 3.1.2 Idioma das partes | AA | **Não atende** | Q3, notas de rodapé. Veja também Q7 |
| 3.2.1 Em foco | A | Atende | Percurso por teclado |
| 3.2.2 Em entrada | A | Atende | Os ajustes não mudam de página nem movem o foco |
| 3.2.3 Navegação consistente | AA | Atende | Mesma barra em todas as páginas |
| 3.2.4 Identificação consistente | AA | Atende | Mesmos nomes em todas as páginas |
| 3.2.6 Ajuda consistente | A | Atende | "Rever as boas-vindas" fica sempre em Ajustes |
| 3.3.1 Identificar o erro | A | Atende | A busca explica o que faltou |
| 3.3.2 Rótulos ou instruções | A | Atende | Rótulos visíveis em todos os campos |
| 3.3.3 Sugestão de correção | AA | Atende | A busca sugere a palavra mais parecida |
| 3.3.4 Prevenção de erros | AA | Não se aplica | Não há envio de dados |
| 3.3.7 Entrada redundante | A | Não se aplica | Não há formulário em etapas |
| 3.3.8 Autenticação acessível | AA | Não se aplica | Não há login |
| 4.1.2 Nome, função, valor | A | Atende | axe e árvore de acessibilidade |
| 4.1.3 Mensagens de status | AA | Atende | A contagem da busca é anunciada (`role="status"`) |

</details>

**Também verificado:** alto contraste do Windows, simulado (bordas, opções e textos continuam visíveis); HTML das 6 páginas sem erros no validador do W3C.

### 5. Confiabilidade

*Continua funcionando quando algo dá errado?*

| Situação | O que acontece |
| --- | --- |
| Sem JavaScript | O livro é legível, e os botões que dependem dele somem |
| Navegador impede guardar dados, ou os dados estão corrompidos | O livro abre com os ajustes padrão |
| Busca sem internet | Avisa e volta a funcionar quando a conexão volta |
| VLibras fora do ar | Avisa a pessoa |
| Arquivo de script não carrega | Texto legível, com três botões sem efeito (Q16) |

| Erro do autor | O que acontece |
| --- | --- |
| Capítulo no sumário que não existe | Para e explica em português, com a lista dos que existem |
| Capítulo sem título | Para e explica em português |
| Figura ou citação que não existe | Avisa em português, com arquivo e linha |
| `livro.yaml` mal escrito; imagem que não existe | Para, com a mensagem em inglês (Q10) |
| Bloco `:::` sem fechar; dois `R$` no parágrafo | **Não avisa** (Q9 e Q2) |

### 6. Segurança e privacidade

*Protege quem lê e quem publica?*

- **Quem lê:** nenhum pedido a outros sites e nenhum *cookie* até a pessoa abrir o VLibras. Os ajustes ficam no aparelho.
- **VLibras:** ao abrir, o termo vai para o serviço do governo federal. O livro informa que o serviço é do governo e usa a internet, mas não diz que a palavra é enviada. Vale acrescentar.
- **Texto malicioso na busca ou no endereço:** não é executado.
- **Repositório:** nenhuma senha ou chave encontrada nos arquivos da versão atual.
- **Dependências:** os avisos são de ferramentas de montagem (Q13). Não use `npm audit fix --force`, que instala uma versão antiga do Astro.
- **HTML no capítulo é aceito como está,** inclusive scripts. Só importe textos de quem você conhece.
- **No servidor da UFES:** vale combinar com a STI os cabeçalhos de segurança do site.

### 7. Manutenibilidade

*A equipe consegue entender e mudar?*

- **Bom:** 0,18% de código repetido, sem erros de tipos, CSS separado por assunto, decisões registradas e testes a cada envio.
- **Ressalvas:** Q12 e Q14. A análise de código apontou 8 itens pequenos, como uma importação sem uso em `scripts/importar.mjs`.
- **Risco de processo:** há 9 *pull requests* empilhados. Quanto mais tempo abertos, mais difícil juntar.

### 8. Flexibilidade

*É fácil instalar, adaptar e publicar em outro lugar?*

- **Bom:** publica na raiz ou numa subpasta; gera o livro com Node.js 22 e 24; as cores mudam num arquivo só.
- **Ressalva:** a `main` ainda tem a V4, e é ela que o GitHub copia. O [teste de instalação](PLANEJAMENTO.md#teste-de-instalação) depende disso.
- **Não testado:** instalação no Windows e no Mac.

### 9. Segurança de uso

*Pode causar dano a alguém?*

- **Bom:** nada pisca nem se move sozinho, e nenhum som começa sem pedido.
- **Ressalva:** Q8. Uma pessoa sensível a som ou a movimento pode confiar numa informação que o livro não garante.

## O que esta revisão não avaliou

- **Uso por pessoas.** A própria WCAG-EM recomenda envolver pessoas com diferentes deficiências. É a [próxima rodada de testes](PLANEJAMENTO.md#testes-de-usabilidade).
- **Leitores de tela reais** (NVDA, VoiceOver, TalkBack). Conferimos só o que o navegador entrega a eles.
- **Aparelhos reais,** inclusive iPhone e iPad.
- **A tradução do VLibras,** que precisa de pessoas surdas.
- **O site no servidor da UFES.** Os tempos foram medidos num servidor local.
- **A ABNT NBR 17225** (Q19) e o **texto completo das normas ISO**.

## Como repetir

Repita a revisão a cada versão importante ou uma vez por ano.

1. Rode `npm run check` e `npm run test:a11y`.
2. Rode o [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) na capa e num capítulo, três vezes cada, no modo celular.
3. Passe as páginas de `dist/` no [validador de HTML do W3C](https://validator.w3.org/nu/).
4. Abra o livro no Firefox e no Safari: percorra tudo por teclado, abra e feche cada painel com `Esc`.
5. Escreva um capítulo com **todos** os recursos do guia para autores e teste essa página também.
6. Provoque os erros da lista em [Confiabilidade](#5-confiabilidade).
7. Rode `npm audit` e `npm outdated`.
8. Refaça a tabela dos 55 critérios e compare com a anterior.
