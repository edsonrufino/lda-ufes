# Conteúdo de exemplo dos protótipos (texto criado para o teste, não é de um livro real).
#
# Marcação usada nos parágrafos:
#   **texto**        negrito
#   [[termo|id]]     termo do glossário (abre a definição e a opção de ver em Libras)
#
# Cada bloco é uma tupla: ("p", texto) parágrafo · ("h3", texto) subtítulo ·
# ("lista", [itens]) · ("nota", título, texto) · ("atividade", título, texto) ·
# ("figura", id, legenda, texto alternativo, descrição longa)

LIVRO = {
    "titulo": "Ler e aprender na tela",
    "subtitulo": "Um livro de exemplo para testar o Livro Digital Acessível",
    "autoria": "Equipe LDI / Sead – Ufes",
    "apresentacao": (
        "Este livro curto existe para testar a interface. Os capítulos falam de "
        "educação a distância e de leitura em tela, mas o texto foi escrito só "
        "para o protótipo."
    ),
}

GLOSSARIO = {
    "assincrono": ("assíncrono",
        "Atividade que cada pessoa faz no próprio tempo, sem precisar estar on-line "
        "ao mesmo tempo que a turma. Um fórum é assíncrono; uma aula ao vivo, não."),
    "tecnologia-assistiva": ("tecnologia assistiva",
        "Recurso, aparelho ou programa que amplia o que uma pessoa com deficiência "
        "consegue fazer. Leitores de tela e ampliadores são exemplos."),
    "leitor-de-tela": ("leitor de tela",
        "Programa que lê em voz alta o que aparece na tela e permite navegar pelo "
        "teclado ou por gestos. NVDA, VoiceOver e TalkBack são leitores de tela."),
    "letramento-digital": ("letramento digital",
        "Capacidade de encontrar, entender e usar informações em meios digitais, "
        "e não só de saber usar o aparelho."),
    "contraste": ("contraste",
        "Diferença de claridade entre o texto e o fundo. Quanto maior o contraste, "
        "mais fácil distinguir as letras."),
    "hifenizacao": ("hifenização",
        "Divisão de uma palavra no fim da linha, com hífen, para que as linhas "
        "fiquem com tamanho parecido."),
}

CAPITULOS = [
    {
        "id": "cap-1",
        "numero": 1,
        "titulo": "Aprender a distância",
        "subtitulo": "O que muda quando a aula chega como texto",
        "secoes": [
            ("Quando a aula é um texto", [
                ("p", "Na educação a distância, boa parte da aula chega por escrito. "
                      "O texto faz o papel da explicação oral: apresenta o assunto, dá "
                      "exemplos e propõe atividades. Por isso, a forma como ele é "
                      "apresentado na tela pesa tanto quanto o que ele diz."),
                ("p", "Grande parte do estudo é [[assíncrono|assincrono]]. Cada pessoa "
                      "lê no próprio ritmo, em horários diferentes, muitas vezes no "
                      "celular. Um texto que só funciona em uma tela grande, ou com um "
                      "único tamanho de letra, deixa gente para trás."),
                ("p", "Quem usa [[tecnologia assistiva|tecnologia-assistiva]] depende "
                      "ainda mais da estrutura do texto. Um [[leitor de tela|leitor-de-tela]] "
                      "anuncia títulos, listas e links; se eles não estiverem marcados no "
                      "código, a pessoa ouve um bloco contínuo, sem pontos de apoio."),
                ("nota", "Para lembrar",
                      "Um livro acessível não é um livro diferente para cada pessoa. É um "
                      "único livro que cada pessoa ajusta ao seu jeito de ler."),
            ]),
            ("O ciclo da aprendizagem", [
                ("p", "Muitos materiais de educação a distância se organizam em ciclos. "
                      "Primeiro vem uma experiência, como um caso ou um problema. Depois, "
                      "a reflexão sobre o que aconteceu. Em seguida, os conceitos que "
                      "explicam a situação. Por fim, a experimentação, quando a pessoa "
                      "aplica o que aprendeu em outra situação."),
                ("figura", "fig-1-1", "Figura 1.1 – Ciclo de aprendizagem experiencial.",
                      "Diagrama circular com quatro etapas ligadas por setas: experiência, "
                      "reflexão, conceituação e experimentação.",
                      "A etapa Experiência leva à Reflexão, que leva à Conceituação, que leva "
                      "à Experimentação, que volta à Experiência."),
                ("p", "A Figura 1.1 mostra que o ciclo não termina: cada experimentação "
                      "gera uma nova experiência. Um capítulo bem organizado deixa claro em "
                      "que etapa a pessoa está, com títulos que dizem o que vem a seguir."),
                ("h3", "Aprendizagem e letramento digital"),
                ("p", "Para percorrer esse ciclo a distância, a pessoa precisa de "
                      "[[letramento digital|letramento-digital]]: saber encontrar o capítulo, "
                      "buscar um termo, voltar a um trecho e ajustar a tela. Cada recurso do "
                      "livro que exige esforço para ser encontrado tira atenção da "
                      "aprendizagem."),
            ]),
            ("Atividade do capítulo", [
                ("atividade", "Atividade 1.1",
                      "Pense na última vez em que você estudou por um texto na tela. O que "
                      "facilitou e o que atrapalhou a leitura? Anote três pontos e compare "
                      "com as ideias do próximo capítulo."),
            ]),
        ],
    },
    {
        "id": "cap-2",
        "numero": 2,
        "titulo": "Ler na tela",
        "subtitulo": "Tamanho, espaçamento, contraste e voz",
        "secoes": [
            ("Tamanho e espaçamento do texto", [
                ("p", "Letras pequenas e linhas apertadas cansam qualquer leitor, e "
                      "cansam muito mais quem tem dislexia ou baixa visão. Por isso, o livro "
                      "já começa com **entrelinha ampla**, espaço visível entre os "
                      "parágrafos e linhas de no máximo cerca de setenta caracteres."),
                ("p", "Cada pessoa pode aumentar o texto até o dobro do tamanho e ampliar "
                      "o espaço entre linhas, letras e palavras. Nada da interface deve "
                      "se sobrepor ou ser cortado quando isso acontece."),
                ("lista", [
                    "Entrelinha de pelo menos 1,5 vez o tamanho da letra.",
                    "Espaço entre parágrafos maior que o espaço entre as linhas.",
                    "Linhas curtas o bastante para o olho voltar ao início da próxima.",
                    "Texto alinhado à esquerda, sem buracos entre as palavras.",
                ]),
                ("p", "O texto justificado deixa as duas margens retas, mas pode abrir "
                      "espaços irregulares entre as palavras. A [[hifenização|hifenizacao]] "
                      "reduz esses espaços. Por isso, neste protótipo, o texto justificado "
                      "só aparece com hifenização, como uma opção em Mais ajustes."),
            ]),
            ("Contraste e temas", [
                ("p", "O [[contraste|contraste]] entre letra e fundo decide se o texto "
                      "pode ser lido com conforto. Um tema escuro ajuda algumas pessoas, "
                      "mas um escuro com letras muito brilhantes ofusca. Os temas deste "
                      "protótipo usam letras claras, mas não brancas, sobre um fundo "
                      "profundo."),
                ("p", "As imagens têm um desafio próprio: um diagrama desenhado para fundo "
                      "branco some num fundo escuro. A saída adotada aqui é definir o fundo "
                      "de cada imagem já na criação, como no ciclo do Capítulo 1, que tem "
                      "fundo branco próprio e continua legível em qualquer tema."),
            ]),
            ("Ouvir o texto", [
                ("p", "Algumas pessoas entendem melhor quando ouvem e leem ao mesmo tempo. "
                      "No início de cada capítulo há um tocador: a leitura em voz alta só "
                      "começa quando a pessoa aperta o botão, e cada palavra lida aparece "
                      "realçada no texto."),
                ("p", "A voz usada é a que já vem instalada no navegador ou no sistema. Por "
                      "isso o recurso não tem custo, mas a qualidade da voz muda de um "
                      "aparelho para outro."),
                ("nota", "Leitor de tela e leitura em voz alta",
                      "Quem usa leitor de tela já tem a própria voz. O tocador não começa "
                      "sozinho e não anuncia nada, para não falar ao mesmo tempo que o "
                      "leitor de tela."),
            ]),
        ],
    },
    {
        "id": "cap-3",
        "numero": 3,
        "titulo": "Avaliar e dar retorno",
        "subtitulo": "Como saber se a leitura funcionou",
        "secoes": [
            ("Perguntas que ajudam", [
                ("p", "Ao fim de cada capítulo, perguntas curtas ajudam a pessoa a "
                      "conferir o que entendeu. Elas funcionam melhor quando apontam para "
                      "o trecho do texto que responde a cada uma."),
                ("p", "A busca do livro também ajuda nessa revisão: ela leva direto ao "
                      "trecho, destaca o termo procurado e permite voltar para onde a "
                      "pessoa estava lendo. Se a palavra for digitada com erro, a busca "
                      "sugere a forma mais próxima, sem tratar o erro como falha."),
            ]),
            ("Retorno para quem escreve", [
                ("p", "Testes com pessoas mostram o que nenhuma diretriz prevê. Nos testes "
                      "do livro digital, participantes pediram leitura em voz alta, busca "
                      "que tolere erros de digitação e um jeito simples de voltar aos "
                      "ajustes originais."),
                ("p", "Esses pedidos voltam para o modelo do livro e beneficiam todos os "
                      "livros feitos com ele. É assim que a acessibilidade melhora: com "
                      "evidências, uma versão de cada vez."),
                ("atividade", "Atividade 3.1",
                      "Use a busca para encontrar a palavra aprendizagem escrita com s no "
                      "lugar do z. Veja o que a busca sugere e, depois, volte para este "
                      "ponto do texto."),
            ]),
        ],
    },
]
