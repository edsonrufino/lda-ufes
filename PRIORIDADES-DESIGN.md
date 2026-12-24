# Prioridades de design

A migração manteve o visual original. As mudanças abaixo alteram a aparência ou o comportamento visível e por isso ficaram para decisão da equipe. Estão em ordem de prioridade.

## Estudo de dezembro de 2026

As 16 melhorias foram estudadas num projeto de design, com protótipos navegáveis, e revisadas com personas sintéticas. Resumo:

**Já feito no código:** a **regra 0** (D12 no [planejamento](PLANEJAMENTO.md#registro-de-decisões)): o cabeçalho só fica fixo enquanto ocupa até 25% da altura da janela. Ela resolve o pior problema medido e vale para qualquer caminho.

**Decisões iguais em qualquer caminho** (itens 1, 2, 3, 6, 10, 12, 13, 15 e 16, mais um item novo): tema e movimento seguem o sistema; todo controle com borda no alto contraste do Windows; nenhuma medição de uso sem aceite; busca com título e rótulo visíveis; botões dos ajustes dizem "Mínimo" e "Máximo" nos extremos; hifenização só em colunas largas (substituído por D21); botão "Fechar" escrito, de 48 px; página 404 com três saídas; impressão sem cabeçalho e botões; e, como item novo, "Capítulo anterior" e "Próximo capítulo" escritos por extenso também no celular.

**Itens com três respostas** (4, 5, 7, 8, 9, 11 e 14), uma por caminho:

| Caminho | Ideia | Serve primeiro | Custo |
| --- | --- | --- | --- |
| A · Leitura serena | O texto em primeiro lugar; a interface fica recolhida. Barra inferior com nome escrito no celular, texto padrão de 18 px, progresso em palavras. | Atenção e dislexia, ampliação, celular | O sumário fica a um toque de distância |
| B · Mapa à vista | Saber sempre onde se está. Sumário fixo no computador, trilha de navegação, busca sempre visível, nenhum botão só com ícone. | Leitor de tela, teclado, comando de voz, quem se perde | Tela mais cheia e mais paradas de Tab |
| C · Do seu jeito | O livro pergunta, uma vez, como a pessoa prefere ler. Preferências do sistema detectadas, "Botões maiores", alto contraste próprio. | Necessidades combinadas, pessoas idosas | Uma tela a mais na primeira visita e mais combinações para manter |

**Revisão com personas sintéticas:** 8 personas, 6 tarefas (T1 a T6 do [roteiro de usabilidade](PLANEJAMENTO.md#testes-de-usabilidade)) e 4 versões, num total de 192 avaliações. Tarefas sem atrito, de 48 por versão: atual 33 (com 6 barreiras, todas causadas pelo cabeçalho que cobria a tela); A 46; B 43; C 43. Nenhum caminho deixou barreiras.

**Recomendação (D13):** um caminho híbrido, com o A como base. Do B entram a trilha de navegação, "Seção X de Y", "Ir para o início do capítulo" e nenhum botão só com ícone; o sumário fixo vira opção. Do C entram as preferências do sistema explicadas em texto, as escolhas por necessidade dentro de Ajustes, "Botões maiores" e o alto contraste próprio; a tela de boas-vindas vira, no máximo, um convite que não bloqueia a leitura.

**Limites:** as personas não existem e foram avaliadas por quem desenhou os protótipos; leitor de tela, lupa e comando de voz foram simulados. A diferença entre 46 e 43 é pequena: o resultado serve para escolher o que testar com pessoas reais, não para decidir sozinho. **Correção:** o estudo afirmou que não havia testes anteriores com pessoas. Havia: os testes de usabilidade de julho de 2026, com 8 participantes (dislexia e deficiência auditiva, uma pessoa também com baixa visão), além da lista preliminar de melhorias e da matriz de conflitos entre perfis feita pelas turmas. Esse material não entrou no estudo de dezembro. A consolidação abaixo corrige isso e substitui a recomendação D13.

**Onde está o material:** o projeto de design (protótipos, registro de decisões com as referências de cada uma, personas e resultados) e a apresentação de slides estão no Claude, na conta da coordenação, com acesso restrito. Peça acesso à coordenação do LDI.

## Consolidação de dezembro de 2026

Feita depois de reunir quatro fontes: a **lista preliminar de melhorias** (julho de 2026, Google Drive da coordenação), a **matriz de conflitos entre perfis** (8 perfis, preenchida pelas turmas), os **testes de usabilidade de julho de 2026** (8 participantes) e a **WCAG 2.2**. Critério para chamar uma melhoria de consolidada: aparece em pelo menos duas fontes e nenhum perfil marcou conflito, ou o conflito tem solução conhecida. As decisões da coordenação de 20 e 22/12/2026 estão no [registro de decisões](PLANEJAMENTO.md#registro-de-decisões), de D15 a D31.

**Cuidados com as fontes.** A matriz foi preenchida por estudantes avaliando outros perfis, não por usuários: ela mapeia conflitos, não prova que algo funciona. Os testes tiveram só dois perfis. Para cegueira, deficiência intelectual, TEA, deficiência física e pessoas idosas, a evidência vem da WCAG e das avaliações das turmas. Os problemas de cegueira da planilha "Propostas de solução" foram reconstruídos, não tirados das entregas, e não contam como evidência.

### Consolidado: entra no modelo

| Melhoria | Evidência | Decisão |
| --- | --- | --- |
| Texto no padrão da WCAG 2.2 sem ninguém ajustar: 18 px, entrelinha 1,6, parágrafos espaçados, até ~66 caracteres por linha, alinhado à esquerda, contraste de 7:1 | Lista; SUG-03; WCAG 1.4.8 e 1.4.12 | D15 |
| Ajustes com prévia de texto real, "Voltar ao padrão" com desfazer e painel que nunca fica preso | AJU-01 (4 pessoas), AJU-02, AJU-06, POS-07 | D15 |
| Busca visível, com rótulo, que tolera acentos e erros, leva ao trecho, destaca o termo e volta para onde a pessoa estava | BUS-01 (3), BUS-02 (4), BUS-03, SUG-11 | Comum aos candidatos |
| Seção atual marcada no sumário; sumário abre um capítulo por vez | NAV-04, SUG-06, SUG-12 | D18 |
| Boas-vindas que rolam, com "Fechar" no alto à direita e aviso de que os ajustes ficam salvos | ONB-01, ONB-03, SUG-10 | Comum aos candidatos |
| Continuar de onde parou | Lista; matriz sem conflito | D23 |
| Leitura em voz alta com realce da palavra | REC-01 (3 pessoas com dislexia) | D16 |
| Escuro profundo, sem letras brancas brilhantes | TEM-01, SUG-15 | Comum aos candidatos |
| Imagens legíveis em qualquer tema e que crescem com o texto | TEM-03 a 05, CON-05 | D24 |
| Caixas de destaque com cores suaves | CON-01 | Comum aos candidatos |
| Sumário completo na capa | Lista | Comum aos candidatos |

### Decidido com condição

| Melhoria | Condição | Decisão |
| --- | --- | --- |
| Texto justificado | Só com hifenização, como opção em Mais ajustes, para testar. A WCAG 1.4.8 pede texto não justificado como padrão. O livro separa as sílabas; em linhas curtas, o texto fica à esquerda. | D21, D35 |
| Libras | VLibras só para termos do glossário, não para o livro todo. Libras humana fica fora por enquanto. | D20 |
| Troca de fonte | No máximo três fontes. Conferir com participantes a confusão entre "q" e "a" relatada na Atkinson (FON-01). | D17 |
| Pular para o conteúdo | Visível só com o foco do teclado. A rever nos testes. | D25 |

### Retirado

- **Botão que juntava animações e cores.** Misturava duas necessidades e o "sem cores" gerava telas ruins. Não há controle de animação enquanto não houver animação que incomode; a linha de progresso no topo fica, porque não incomodou participantes com TEA ou TDAH (D22).

### Segunda camada (depois do modelo estável)

Simplificação de texto por IA, notas e marcações, busca por voz, dicionário e modo de leitura por páginas (D26).

### Protótipos candidatos

**Atualização de 22/12/2026:** o candidato 1 foi escolhido como base (D28). O sumário nunca abre sozinho (D29), e o protótipo foi adaptado a celular e tablet, em pé e deitados (D30).

Três protótipos navegáveis aplicam a consolidação e só diferem no **jeito de chegar às ferramentas**. Estão em [`estudos/prototipos-2026-12/`](estudos/prototipos-2026-12/LEIAME.md) e abrem direto no Chrome (D27):

| Candidato | Ideia |
| --- | --- |
| 1 · Leitura em foco | O texto ocupa a tela. Sumário e ajustes abrem em painéis por cima e fecham sozinhos. |
| 2 · Mapa com tour | No computador, o sumário pode ficar ao lado do texto e os ajustes empurram o texto em vez de cobri-lo. As boas-vindas abrem o sumário e mostram como fechá-lo. |
| 3 · Do seu jeito | Nada cobre o texto: sumário, busca e ajustes são páginas. No celular, uma barra embaixo reúne Sumário, Buscar, Ouvir e Ajustes. |

## Situação em 23/12/2026

O design do candidato 1 está no modelo (D32). Da lista original abaixo:

- **Atendidos:** 1 (tema do aparelho), 4 e 5 (sem botões flutuantes; alvos de 44 px), 6 e 7 (busca no alto, com título visível), 8 (sem capa, sem bloco vazio), 9 (marca lateral no capítulo atual), 10 (o recurso mudou), 11 (fica a linha, D22), 12 (hifenização como opção, D21), 13 e 14 (nova barra e botões escritos).
- **Pendentes:** 2 (testar no alto contraste do Windows), 3 (aviso de privacidade, se houver medição de uso), 15 (atalhos na página 404) e 16 (testar a impressão).
- **VLibras nos termos do glossário:** feito (D20, D34). Falta avaliar a tradução com pessoas surdas.

## Barra embaixo: em teste

Proposta de 24/12/2026 (D40), na branch `barra-inferior`: Sumário, Buscar e Ajustes embaixo; o título no alto, saindo ao rolar para baixo e voltando ao rolar para cima.

### Quanto da tela fica coberto

Medido no "Guia de recursos", em porcentagem da altura da janela, enquanto a pessoa rola para baixo:

| Tela e letra | Barra no alto | Embaixo, título recolhe | Embaixo, título fixo |
| --- | --- | --- | --- |
| Celular, 100% | 8% | 8% | 17% |
| Celular, 150% | 19% | 9% | 22% |
| Celular, 200% | nada fixo: as ferramentas só estão no começo da página | 12% | 12% (o título não cabe e fica solto) |
| Celular deitado, 100% | 12% | 12% | 24% |
| Tablet, 100% | 6% | 6% | 11% |
| Computador, 100% | 8% | 8% | 14% |

O maior ganho é para quem usa **letra grande no celular**: a barra embaixo continua à mão quando a do alto já não cabe. O título fixo quase dobra a área coberta.

### Efeito por perfil

"Medido" foi conferido no código ou nos testes automáticos. "Hipótese" depende dos testes com pessoas.

| Perfil | O que melhora | O que pode piorar | Como o protótipo responde |
| --- | --- | --- | --- |
| Leitor de tela | A ordem de leitura não muda (medido) | No toque, a pessoa pode procurar as ferramentas no alto (hipótese) | A barra vem antes do texto e tem nome: "Ferramentas do livro". O título recolhido continua sendo lido |
| Só teclado | Mesma ordem: título, Sumário, Buscar, Ajustes, texto (medido) | O foco sai do alto, vai para baixo e volta ao texto: o olho faz um caminho maior | O foco nunca fica atrás das barras (medido), e o título volta ao receber o foco |
| Baixa visão, letra grande | As ferramentas seguem à vista com 200% (medido) | Com lupa de tela, a barra pode ficar longe da área ampliada (hipótese) | Regra 0: sem espaço, a barra vai para o começo da página |
| Deficiência motora | Botões perto do polegar, maiores no celular (56 px) | Toque sem querer; gesto do sistema na borda de baixo (hipótese) | A barra respeita a área de gestos do aparelho. Tremor não faz o título piscar |
| TEA e TDAH | Menos elementos no alto | O título que entra e sai pode distrair (hipótese). Fixo, ocupa mais | Movimento curto, sem deslizar quando o aparelho pede menos movimento |
| Dislexia | O começo da linha de leitura fica mais limpo | Ao voltar para reler, o título poderia cobrir a linha | Ele só volta depois de subir mais do que a própria altura |
| Pessoas idosas | Ícone com nome, sempre no mesmo lugar | Estranhar a mudança, se já usavam a barra no alto (hipótese) | Os nomes não mudam, e as boas-vindas dizem onde a barra está |
| Pessoas surdas (Libras) | – | Com o celular deitado, o painel do VLibras cobre "Ajustes" (medido) | O painel ocupa a altura toda e cobriria também uma barra no alto. Basta fechá-lo |
| **Quem usa computador** | – | **A busca pode passar despercebida.** Nos testes de julho, 4 pessoas já a acharam pouco visível no computador, e embaixo o olho chega menos (hipótese) | Nome escrito ao lado do ícone. É o ponto principal a comparar |

### Recomendação até os testes

- **Celular e tablet:** barra embaixo, com o título que recolhe.
- **Computador:** decidir com o teste. Se as pessoas demorarem mais para achar a busca, manter a barra no alto em telas largas. A ordem do código é a mesma nos dois casos, então a troca é só de CSS e de medida.

## Lista original

### Alta

1. **Tema inicial pelo sistema.** Começar no tema escuro quando o sistema estiver em `prefers-color-scheme: dark` (hoje sempre começa no claro). Fecha o item M7.
2. **Alto contraste do Windows.** Revisar em `forced-colors: active`: bordas dos botões fantasmas e ícones, interruptores, cartões de tema e barras dos ajustes, que hoje dependem de cor de fundo.
3. **Aviso de privacidade.** Se o Clarity (ou outra análise de uso) for ativado, criar um aviso de consentimento visível e acessível (LGPD).
4. **Botões fixos no celular.** "Sumário" e "voltar ao topo" ficam sobre o texto no canto inferior. Avaliar uma barra inferior própria ou posicioná-los fora da coluna de leitura.
5. **Tamanho dos alvos no celular.** Os botões só com ícone do cabeçalho têm 44 px, mas ficam muito próximos uns dos outros; o mínimo AA (24 px) é atendido, o recomendado (44 px com espaçamento) não em todos.

### Média

6. **Título visível na página de busca.** Hoje o `h1` "Pesquisa" é só para leitores de tela.
7. **Busca no cabeçalho também no computador.** No desktop, a busca fica só ao lado do sumário, fora do cabeçalho.
8. **Capa ausente.** Sem capa, o capítulo mostra um degradê vazio (o texto "Nenhuma capa selecionada" foi removido). Avaliar outro tratamento, como o título sobre o degradê ou nenhum bloco.
9. **Indicador de capítulo atual no sumário.** Hoje é sublinhado + negrito. Avaliar uma marca lateral, mais fácil de perceber.
10. **Ajustes de texto.** Os botões desativados nos extremos ficam mais claros; avaliar se a diferença é perceptível no modo sem cores.
11. **Barra de progresso de leitura.** É decorativa; avaliar se mostra o percentual em texto ou se sai.

### Baixa

12. **Hifenização.** Foi testada e retirada (cortava palavras demais em telas estreitas). Pode voltar só para telas largas.
13. **Ícone de fechar do tutorial.** Passou de um ponto quase invisível para um "X" de 44 px; revisar o equilíbrio visual.
14. **Título longo no cabeçalho.** Agora quebra em várias linhas em vez de ser cortado com reticências. Avaliar o tamanho de fonte para títulos longos.
15. **Página 404** com identidade visual do livro e atalhos (início, sumário, busca).
16. **Impressão.** Folha de estilo para imprimir capítulos sem cabeçalho, botões e painel.
