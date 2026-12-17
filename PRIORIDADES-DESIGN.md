# Prioridades de design

A migração manteve o visual original. As mudanças abaixo alteram a aparência ou o comportamento visível e por isso ficaram para decisão da equipe. Estão em ordem de prioridade.

## Estudo de dezembro de 2026

As 16 melhorias foram estudadas num projeto de design, com protótipos navegáveis, e revisadas com personas sintéticas. Resumo:

**Já feito no código:** a **regra 0** (D12 no [planejamento](PLANEJAMENTO.md#registro-de-decisões)): o cabeçalho só fica fixo enquanto ocupa até 25% da altura da janela. Ela resolve o pior problema medido e vale para qualquer caminho.

**Decisões iguais em qualquer caminho** (itens 1, 2, 3, 6, 10, 12, 13, 15 e 16, mais um item novo): tema e movimento seguem o sistema; todo controle com borda no alto contraste do Windows; nenhuma medição de uso sem aceite; busca com título e rótulo visíveis; botões dos ajustes dizem "Mínimo" e "Máximo" nos extremos; hifenização só em colunas largas; botão "Fechar" escrito, de 48 px; página 404 com três saídas; impressão sem cabeçalho e botões; e, como item novo, "Capítulo anterior" e "Próximo capítulo" escritos por extenso também no celular.

**Itens com três respostas** (4, 5, 7, 8, 9, 11 e 14), uma por caminho:

| Caminho | Ideia | Serve primeiro | Custo |
| --- | --- | --- | --- |
| A · Leitura serena | O texto em primeiro lugar; a interface fica recolhida. Barra inferior com nome escrito no celular, texto padrão de 18 px, progresso em palavras. | Atenção e dislexia, ampliação, celular | O sumário fica a um toque de distância |
| B · Mapa à vista | Saber sempre onde se está. Sumário fixo no computador, trilha de navegação, busca sempre visível, nenhum botão só com ícone. | Leitor de tela, teclado, comando de voz, quem se perde | Tela mais cheia e mais paradas de Tab |
| C · Do seu jeito | O livro pergunta, uma vez, como a pessoa prefere ler. Preferências do sistema detectadas, "Botões maiores", alto contraste próprio. | Necessidades combinadas, pessoas idosas | Uma tela a mais na primeira visita e mais combinações para manter |

**Revisão com personas sintéticas:** 8 personas, 6 tarefas (T1 a T6 do [roteiro de usabilidade](PLANEJAMENTO.md#testes-de-usabilidade)) e 4 versões, num total de 192 avaliações. Tarefas sem atrito, de 48 por versão: atual 33 (com 6 barreiras, todas causadas pelo cabeçalho que cobria a tela); A 46; B 43; C 43. Nenhum caminho deixou barreiras.

**Recomendação (D13):** um caminho híbrido, com o A como base. Do B entram a trilha de navegação, "Seção X de Y", "Ir para o início do capítulo" e nenhum botão só com ícone; o sumário fixo vira opção. Do C entram as preferências do sistema explicadas em texto, as escolhas por necessidade dentro de Ajustes, "Botões maiores" e o alto contraste próprio; a tela de boas-vindas vira, no máximo, um convite que não bloqueia a leitura.

**Limites:** as personas não existem e foram avaliadas por quem desenhou os protótipos; leitor de tela, lupa e comando de voz foram simulados. A diferença entre 46 e 43 é pequena: o resultado serve para escolher o que testar com pessoas reais, não para decidir sozinho. Não havia registros de testes anteriores com pessoas para calibrar as personas.

**Onde está o material:** o projeto de design (protótipos, registro de decisões com as referências de cada uma, personas e resultados) e a apresentação de slides estão no Claude, na conta da coordenação, com acesso restrito. Peça acesso à coordenação do LDI.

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
