# Prioridades de design

A migração manteve o visual original. As mudanças abaixo alteram a aparência ou o comportamento visível e por isso ficaram para decisão da equipe. Estão em ordem de prioridade.

## Alta

1. **Tema inicial pelo sistema.** Começar no tema escuro quando o sistema estiver em `prefers-color-scheme: dark` (hoje sempre começa no claro). Fecha o item M7.
2. **Alto contraste do Windows.** Revisar em `forced-colors: active`: bordas dos botões fantasmas e ícones, interruptores, cartões de tema e barras dos ajustes, que hoje dependem de cor de fundo.
3. **Aviso de privacidade.** Se o Clarity (ou outra análise de uso) for ativado, criar um aviso de consentimento visível e acessível (LGPD).
4. **Botões fixos no celular.** "Sumário" e "voltar ao topo" ficam sobre o texto no canto inferior. Avaliar uma barra inferior própria ou posicioná-los fora da coluna de leitura.
5. **Tamanho dos alvos no celular.** Os botões só com ícone do cabeçalho têm 44 px, mas ficam muito próximos uns dos outros; o mínimo AA (24 px) é atendido, o recomendado (44 px com espaçamento) não em todos.

## Média

6. **Título visível na página de busca.** Hoje o `h1` "Pesquisa" é só para leitores de tela.
7. **Busca no cabeçalho também no computador.** No desktop, a busca fica só ao lado do sumário, fora do cabeçalho.
8. **Capa ausente.** Sem capa, o capítulo mostra um degradê vazio (o texto "Nenhuma capa selecionada" foi removido). Avaliar outro tratamento, como o título sobre o degradê ou nenhum bloco.
9. **Indicador de capítulo atual no sumário.** Hoje é sublinhado + negrito. Avaliar uma marca lateral, mais fácil de perceber.
10. **Ajustes de texto.** Os botões desativados nos extremos ficam mais claros; avaliar se a diferença é perceptível no modo sem cores.
11. **Barra de progresso de leitura.** É decorativa; avaliar se mostra o percentual em texto ou se sai.

## Baixa

12. **Hifenização.** Foi testada e retirada (cortava palavras demais em telas estreitas). Pode voltar só para telas largas.
13. **Ícone de fechar do tutorial.** Passou de um ponto quase invisível para um "X" de 44 px; revisar o equilíbrio visual.
14. **Título longo no cabeçalho.** Agora quebra em várias linhas em vez de ser cortado com reticências. Avaliar o tamanho de fonte para títulos longos.
15. **Página 404** com identidade visual do livro e atalhos (início, sumário, busca).
16. **Impressão.** Folha de estilo para imprimir capítulos sem cabeçalho, botões e painel.
