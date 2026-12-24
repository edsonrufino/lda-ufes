# Planejamento do LDA

Este documento registra **o que foi decidido, por quê e o que vem depois**. Ele existe para que qualquer pessoa que chegue ao projeto (bolsista, estagiária, nova equipe) entenda o rumo sem depender de quem tomou as decisões.

Quando uma decisão mudar, não apague a antiga: acrescente uma nova no [registro de decisões](#registro-de-decisões) dizendo o que mudou e por quê.

## Objetivo

Um modelo aberto para produzir **livros digitais acessíveis** na SEAD/UFES, em que:

- o conteúdo fica separado da aparência e do funcionamento;
- quem escreve não precisa saber programar;
- a acessibilidade (WCAG 2.2 nível AA, WAI-ARIA) é garantida pelo modelo e conferida automaticamente;
- o modelo fica aberto no GitHub, e os livros são publicados nos servidores da UFES.

## Como um livro é produzido

```
 Autor                     Equipe de produção (SEAD)                            STI
 ─────                     ─────────────────────────                            ───
 escreve no Word      →    importa (npm run importar)   →  revisa e completa   →  publica o .zip
 ou no Google Docs         o .md passa a ser o texto       no .md, confere na     da versão no
 (guia para autores)       oficial                         prévia, cria versão    servidor da UFES
                                  ▲                                │
                                  └──── autor revisa na prévia ────┘
                                        e envia correções
```

| Papel | Ferramenta | Documento |
| --- | --- | --- |
| Autor | Word ou Google Docs | [Como preparar seu texto](para-autores/como-preparar-seu-texto.md) |
| Equipe de produção | Arquivos `.md` em `conteudo/`, terminal, GitHub | [Guia para autores](AUTORIA.md) |
| Quem mantém o modelo | Código em `src/` e `scripts/` | [Arquitetura](ARQUITETURA.md), [Como contribuir](CONTRIBUINDO.md) |
| STI | Pacote `.zip` anexado a cada versão | [README, Como publicar](README.md#como-publicar-o-livro) |

## Registro de decisões

| Nº | Data | Decisão | Por quê |
| --- | --- | --- | --- |
| D1 | 12/2026 | **Astro** como base, no lugar de React + Vite (SPA). | Gera HTML estático: o texto aparece sem JavaScript, links diretos funcionam e problemas típicos de SPA (foco ao trocar de página, título da aba, tela de carregamento) deixam de existir. Reaproveita Tailwind e o visual. |
| D2 | 12/2026 | **Quarto** não será adotado; serve de referência. | O HTML do Quarto é mais difícil de levar ao nível de acessibilidade já alcançado. Aproveitamos ideias dele: sintaxe `:::`, `@fig-` e `[@citação]`. |
| D3 | 12/2026 | **Markdown aberto** (`.md` com blocos `:::`) é o formato oficial do conteúdo. `.mdx` só em casos excepcionais. | Padrão aberto, portável e próximo do Pandoc/Quarto. Erros de digitação não quebram o livro inteiro, como acontecia no MDX. |
| D4 | 12/2026 | Autores escrevem no **Word ou Google Docs**; o **importador** converte, uma vez por capítulo. Depois disso, o `.md` é o texto oficial. | Quase nenhum autor conhece Markdown. O `.docx` carrega texto alternativo, equações e notas melhor do que o Markdown exportado. |
| D5 | 12/2026 | O importador usa o **Pandoc**. | É a ferramenta mais completa para `.docx`, principalmente para equações. O custo é instalar um programa a mais. |
| D6 | 12/2026 | Campos do conteúdo **em português**, ordem dos capítulos em `conteudo/sumario.yaml`. Sem compatibilidade com o formato antigo. | Mais claro para a equipe. Migrar livros já feitos é decisão da SEAD e fica para depois. |
| D7 | 12/2026 | **Numeração** de figuras, tabelas e equações, **referências cruzadas** e **citações ABNT** (CSL) resolvidas na conversão. | Evita numeração manual e erros. Também é uma das condições para gerar EPUB e PDF no futuro. |
| D8 | 12/2026 | Publicação oficial por **pacote `.zip` anexado a cada versão** no GitHub; a STI copia para o servidor. GitHub Pages fica como prévia e demonstração. | A STI já publica os livros. Cada edição fica versionada e rastreável. |
| D9 | 12/2026 | **Testes automáticos** de acessibilidade, links e importador a cada envio e pull request. | Rede de segurança para quem mantém o modelo sem ser especialista. |
| D10 | 12/2026 | Trabalho em **etapas revisáveis**: uma branch e um pull request por etapa. | Cada mudança pode ser lida, testada e discutida antes de entrar. |
| D11 | 12/2026 | O **esquema do conteúdo** (`livro.yaml`, `sumario.yaml`, cabeçalho dos capítulos, blocos `:::`) é o contrato do projeto. | Um futuro sistema de gestão de conteúdo (inclusive comercial) poderá alimentar o mesmo modelo sem reescrevê-lo. |
| D12 | 12/2026 | **Regra 0:** o cabeçalho só fica fixo enquanto ocupa até 25% da altura da janela; acima disso, rola com a página. | Com texto em 32 px numa tela de 320 × 568 px, o cabeçalho chegava a 1.470 px e cobria a tela inteira (WCAG 1.4.10, 1.4.4 e 2.4.11). Vale para qualquer caminho de design. |
| D13 | 12/2026 | (Substituída por D27.) As mudanças visuais foram estudadas em **três caminhos** (A · Leitura serena, B · Mapa à vista, C · Do seu jeito) e revisadas com **personas sintéticas**. A recomendação é um **caminho híbrido, com o A como base**, a ser validado com pessoas reais. | Cada caminho resolve melhor um perfil e cria atrito em outro. Detalhes em [PRIORIDADES-DESIGN.md](PRIORIDADES-DESIGN.md#estudo-de-dezembro-de-2026). A escolha final é da equipe. |
| D14 | 12/2026 | A personalização da leitura pergunta por **preferência** ("letras maiores", "menos distrações"), nunca por deficiência, e guarda a escolha só no aparelho. | Dado sobre deficiência é dado pessoal sensível na LGPD (art. 5º, II, e art. 11). |
| D15 | 12/2026 | O **padrão do texto atende à WCAG 2.2 sem que ninguém precise ajustar**: letra de 18 px, entrelinha 1,6, espaço entre parágrafos maior que entre linhas, até cerca de 66 caracteres por linha no computador, alinhado à esquerda, contraste de pelo menos 7:1, alvos de 44 px. Os ajustes ampliam a partir daí, até 200%, sem cortar nem sobrepor nada. | WCAG 1.4.8 (AAA) adotado como padrão; 1.4.4, 1.4.10 e 1.4.12 (AA) em todos os ajustes. Pedido nos testes (SUG-03). |
| D16 | 12/2026 | **Leitura em voz alta** por um tocador no início do capítulo. Só começa quando a pessoa aperta; realça a frase e a palavra lida; usa a voz do navegador ou do sistema. | Pedido por 3 participantes com dislexia (REC-01). Não pode competir com leitores de tela, por isso nunca começa sozinha nem anuncia nada. |
| D17 | 12/2026 | **No máximo três fontes**: Atkinson Hyperlegible Next (padrão), Arial e Literata. | Muitas opções atrapalham a escolha. Conferir nos testes a confusão entre "q" e "a" na Atkinson (FON-01). |
| D18 | 12/2026 | Fora da capa, o **sumário começa fechado** e abre um capítulo por vez. Só aparece aberto se as boas-vindas mostrarem como fechá-lo. A capa tem o sumário completo. | SUG-06, NAV-04 e a lista preliminar de melhorias. |
| D19 | 12/2026 | **Sem controle de comprimento de linha**: o padrão muda com o dispositivo (em média 66 caracteres no computador, no tablet e no celular deitado; largura da tela no celular em pé). | A melhor medida para o celular já é a largura da tela; um controle a mais não ajuda. |
| D20 | 12/2026 | **VLibras só para termos** que a pessoa queira entender (glossário), não para o livro todo. | Libras humana não é viável agora; tradução automática do livro inteiro não tem qualidade. |
| D21 | 12/2026 | **Texto justificado com hifenização** como opção em Mais ajustes, para teste. O padrão continua alinhado à esquerda. | Pedido nos testes (SUG-16) e incômodo de pessoas com TEA com a margem irregular. A hifenização evita os buracos entre palavras. |
| D22 | 12/2026 | Sai o **botão que juntava animações e cores**. Não haverá controle de animação enquanto não houver animação que incomode. A linha de progresso no topo fica. | O recurso misturava necessidades diferentes e o "sem cores" gerava telas ruins. A linha não incomodou participantes com TEA ou TDAH. |
| D23 | 12/2026 | **Continuar de onde parou** entra já. Notas e marcações ficam para a segunda camada. | Lista preliminar e REC-02. Retomar a leitura é simples e não conflita com nenhum perfil. |
| D24 | 12/2026 | **Imagens têm fundo definido na criação** (por exemplo, branco) e não mudam com o tema. Crescem junto com o texto. | Adaptar imagens ao tema escuro sem fundo próprio é instável (TEM-03 a 05, CON-05). |
| D25 | 12/2026 | **Pular para o conteúdo** aparece só quando recebe o foco do teclado. A rever nos testes. | Quem navega pelo teclado o vê; para os demais, não ocupa espaço. |
| D26 | 12/2026 | **Segunda camada:** simplificação de texto por IA (provavelmente por trecho selecionado, a avaliar), notas e marcações, busca por voz, dicionário e modo de leitura por páginas. | Precisam de testes próprios e de mais desenvolvimento. A simplificação por IA exige revisar qualidade, custo e privacidade. |
| D27 | 12/2026 | Três **protótipos candidatos navegáveis** aplicam D15 a D25 e só diferem no jeito de chegar às ferramentas. Substituem a recomendação de D13 como base dos próximos testes. | D13 foi feita sem os testes de julho de 2026. Detalhes em [PRIORIDADES-DESIGN.md](PRIORIDADES-DESIGN.md#consolidação-de-dezembro-de-2026). |
| D28 | 22/12/2026 | O **candidato 1 (Leitura em foco)** é a base do próximo protótipo: ferramentas integradas à página e foco na leitura. Os candidatos 2 e 3 ficam para comparação. | Decisão da coordenação depois de navegar pelos três. Ainda precisa ser confirmada nos testes com pessoas. |
| D29 | 22/12/2026 | O **sumário nunca abre sozinho**. As boas-vindas o apresentam como opção, com o botão "Ver o sumário". Substitui a parte de D18 que admitia o sumário aberto. | Não há motivo para mostrá-lo antes de a pessoa pedir; ele tira espaço da leitura. |
| D30 | 22/12/2026 | O livro se adapta a **celular e tablet, em pé e deitados**. O arranjo depende da largura, da altura e do tamanho da letra. Ao girar o aparelho, o trecho lido continua na tela. A regra 0 (D12) passa a valer para a **soma** das barras fixas; se o navegador da busca não couber, ele vai para o texto, logo depois do trecho encontrado. | WCAG 1.3.4, 1.4.8, 1.4.10, 1.4.12 e 2.4.11. As medições mostraram linhas de 96 caracteres, barra da busca fora da tela em celulares e rolagem lateral com letra a 200%. |
| D31 | 22/12/2026 | Os protótipos para teste serão publicados no **Cloudflare Pages**, com pedido aos buscadores para não os listar. A publicação oficial dos livros continua com a STI (D8). | Endereço aberto para testar em aparelhos reais, sem misturar com os livros publicados. |
| D32 | 23/12/2026 | O design do **candidato 1 é levado ao modelo** numa cópia das etapas (branch `modelo-v2`), sem consolidar os pull requests anteriores. O CSS passa a ser simples, sem Tailwind. | A coordenação testou o protótipo e quer publicar o modelo ajustado. Usar o CSS já testado evita diferenças entre protótipo e livro. |
| D33 | 23/12/2026 | **Glossário** em `conteudo/glossario.yaml`, marcado no texto com `:termo[...]`. | É o que o protótipo mostrava. |
| D34 | 23/12/2026 | **VLibras oficial no glossário** (aplica D20): botão "Ver em Libras" em cada termo. Só carrega depois do clique; com o painel aberto, traduz apenas o termo pedido ou o trecho selecionado. Pode ser desligado no `livro.yaml`. | O comportamento padrão do VLibras traduz qualquer clique e bloqueia links e botões da página. São cerca de 20 MB, por isso não carrega sozinho. |
| D35 | 23/12/2026 | No texto justificado, **o próprio livro separa as sílabas**, em vez de depender do navegador. Com menos de 35 letras por linha, o texto volta para a esquerda. Completa D21. | No protótipo, quase nenhuma palavra era dividida. Sem dicionário no navegador, 54% das linhas do trecho medido no computador tinham buracos (espaço maior que 2,5 vezes o normal). Com o separador, de 0 a 17%, conforme o tamanho da letra. |
| D36 | 23/12/2026 | O CSS fica em **dois arquivos**: `temas.css`, que se edita para mudar a identidade do livro, e `global.css`, em que não se mexe. O primeiro é conferido a cada geração do site. | Reduzir erros de edição manual. Dividir em muitos arquivos ajudaria quem programa, mas aumentaria os lugares onde errar. |
| D37 | 24/12/2026 | O CSS que não se edita é dividido em **uma parte por assunto** (`src/styles/partes/`). `temas.css` continua sendo o único arquivo a editar. Substitui a segunda metade de D36. | `global.css` passou de 500 linhas e ficou difícil de percorrer. A pasta separada mantém a proteção contra edição por engano. O CSS gerado ficou idêntico, byte a byte. |
| D38 | 24/12/2026 | A **busca abre em painel, na mesma página**, como Sumário e Ajustes. A página de busca deixa de existir. | É o caminho do candidato 1 (D28). Quem busca não perde o lugar da leitura. |
| D39 | 24/12/2026 | **Dois testes com pessoas**: o de leitura (quem usa o livro) e o de instalação (quem faz um livro com o modelo). Cada um tem participantes, tarefas e roteiro próprios. | São públicos e problemas diferentes. Um livro ótimo de ler ainda pode ser impossível de publicar sem ajuda. |
| D40 | 24/12/2026 | **Em teste, ainda não adotado:** Sumário, Buscar e Ajustes numa barra embaixo; no alto, só o título do livro e do capítulo, que sai ao rolar para baixo e volta ao rolar para cima. Fica na branch `barra-inferior`, para comparar com a `modelo-v2`. | Aproxima as ferramentas do polegar e limpa o alto da página. O efeito no computador e na atenção é incerto: ver a [análise por perfil](PRIORIDADES-DESIGN.md#barra-embaixo-em-teste). |

### Regras para manter EPUB e PDF possíveis

EPUB 3 e PDF são extras, não prioridade. Para não fechar essa porta:

1. **Nenhum conteúdo depende de JavaScript.** O JavaScript só melhora a leitura (busca, ajustes); o texto, as figuras e as equações estão no HTML.
2. **Numeração e referências são resolvidas na conversão,** não no navegador.
3. **Os metadados ficam completos** no `livro.yaml` (ISBN, editora, licença, resumo de acessibilidade).

## Próximos passos

### No modelo

| Prioridade | O quê | Onde está detalhado |
| --- | --- | --- |
| 1 | Testar o importador com capítulos reais do Word e do Google Docs e ajustar | — |
| 2 | Testes com leitores e testes de instalação; transformar os achados em *issues* | [Testes de usabilidade](#testes-de-usabilidade), [Teste de instalação](#teste-de-instalação) |
| 3 | Testar com pessoas o modelo com o design novo (D32) e ajustar; avaliar com pessoas surdas a tradução dos termos (D34) | [PRIORIDADES-DESIGN.md](PRIORIDADES-DESIGN.md#consolidação-de-dezembro-de-2026) |
| 4 | Testes manuais com leitores de tela (NVDA, VoiceOver, TalkBack) | [ACESSIBILIDADE.md](ACESSIBILIDADE.md#o-que-ainda-precisa-de-teste-manual) |
| 5 | Declaração de acessibilidade do livro (página gerada a partir do `livro.yaml`) | — |
| 6 | Separar o modelo dos livros: cada livro num repositório criado a partir do modelo, com uma forma simples de receber atualizações | — |
| 7 | EPUB 3 e PDF (extras) | Regras acima |
| 8 | Sistema de gestão de conteúdo, se a equipe pedir | D11 |

### Fora do código (equipe e gestão)

- [ ] **Criar uma organização da SEAD no GitHub** (gratuita), com pelo menos dois servidores como donos. Bolsistas e estagiários entram como membros. Isso evita que os projetos se percam quando as pessoas saem.
- [ ] **Conversar com o ex-colaborador** que mantém o repositório original sobre transferi-lo para a organização. A transferência preserva histórico e links.
- [ ] **Levantar onde estão os livros já feitos** e em quais contas.
- [ ] **Combinar com a STI** o recebimento do `.zip` e o padrão de endereços dos livros.
- [ ] Decidir se e quando os livros antigos serão migrados (D6).

### Testes de usabilidade

Já houve uma rodada em julho de 2026, com 8 participantes (dislexia e deficiência auditiva, uma pessoa também com baixa visão). Os achados estão na planilha de tabulação dos testes e foram consolidados em [PRIORIDADES-DESIGN.md](PRIORIDADES-DESIGN.md#consolidação-de-dezembro-de-2026). Próxima rodada, com o modelo no lugar dos protótipos:

1. **Perfis:** estudantes com e sem deficiência (visual, motora, cognitiva, surdez), usando seus próprios dispositivos e tecnologias assistivas. O estudo de design acrescentou dois perfis: **pessoas idosas** e pessoas com **sensibilidade a luz e movimento**. Meta: 5 a 8 pessoas, pelo menos uma por perfil; o núcleo de acessibilidade da UFES pode ajudar a recrutar.
2. **Tarefas:** T1 encontrar um capítulo pelo sumário; T2 voltar ao início do capítulo; T3 buscar um termo; T4 aumentar a letra e trocar o tema; T5 ler uma figura e sua descrição; T6 fazer uma atividade e ir ao próximo capítulo. São as mesmas tarefas usadas na revisão com personas sintéticas, para comparar os resultados. Acrescentar: ouvir um trecho e pausar; buscar uma palavra escrita errado e voltar para onde estava; ver um termo do glossário e a opção em Libras; fechar e retomar a leitura; voltar os ajustes ao padrão.
3. **Registro:** a tarefa foi concluída? Onde a pessoa hesitou? O que disse? Sem gravar dados pessoais além do necessário (LGPD).
4. **Saída:** cada problema vira uma *issue* no GitHub, com a etiqueta `usabilidade` e o critério WCAG, se houver.
5. **Comparar as duas barras:** cada pessoa usa a versão com a barra no alto (`modelo-v2`) e a versão com a barra embaixo (`barra-inferior`). Metade começa por uma, metade pela outra. Em cada versão, repetir T1, T3 e T4, com palavras e capítulos diferentes, e anotar o tempo até tocar no botão certo. Ao menos metade das pessoas deve usar também um computador. No fim, abrir a segunda versão com `?titulo=fixo` e perguntar qual das duas incomoda menos.
6. **Também testar:** alto contraste do Windows e celulares Android com navegação por gestos, que a revisão com personas não conseguiu simular.

### Teste de instalação

Mede se uma pessoa consegue ir **do modelo ao livro no ar só com a documentação**, sem ajuda.

**Antes de chamar alguém**, quatro condições:

1. A `main` do repositório do modelo tem a versão nova. Hoje ela tem a V4, e é ela que o GitHub copia.
2. O repositório está marcado como modelo (**Settings → Template repository**), para o botão **Use this template** aparecer.
3. Uma pessoa da equipe fez o percurso inteiro numa conta de teste, como piloto.
4. O repositório está visível para os participantes.

**Participantes:** de 4 a 6 pessoas, de três perfis: autores sem prática com código; equipe de design e produção; uma pessoa de computação que não conheça o projeto. Quem já mexeu no modelo não participa: ajuda a observar. Incluir ao menos uma pessoa que use tecnologia assistiva, porque quem faz livros também pode ter deficiência.

| Tarefa | Terminou quando… |
| --- | --- |
| I1 Achar por onde começar | a pessoa abre a seção certa do README sem ajuda |
| I2 Fazer a cópia do modelo | a cópia existe na conta dela |
| I3 Ligar a publicação | o livro de exemplo abre no endereço dela |
| I4 Trocar título e autores | a mudança aparece no endereço |
| I5 Criar um capítulo com imagem e texto alternativo, a partir de um texto entregue | o capítulo aparece no sumário, com a imagem descrita |
| I6 Resolver um erro, já plantado no texto entregue | o sinal volta a ficar verde, e ela sabe dizer o que era |
| I7 Mudar uma cor do livro (opcional, para design e computação) | a cor muda nos três temas, sem aviso de contraste |

**Como conduzir:**

- Entregue só o endereço do repositório e a frase "publique um livro com este modelo".
- Não explique. Se a pessoa travar, pergunte: "o que você faria se eu não estivesse aqui?". Ajude só depois de 5 minutos parada e anote a ajuda.
- Peça que pense em voz alta e que leia a documentação como leria sozinha.
- Anote, por tarefa: terminou sozinha, terminou com ajuda ou não terminou; tempo; a frase da documentação em que parou; a palavra que não entendeu.

**Critério de aprovação:** I1 a I4 feitas sem ajuda por pelo menos 4 em cada 5 pessoas. Abaixo disso, a documentação muda e o teste se repete com pessoas novas.

**Saída:** cada trava vira uma *issue* com a etiqueta `documentação`. Se duas pessoas travarem no mesmo passo, corrija antes de testar com a próxima.
