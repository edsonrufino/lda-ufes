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
| 2 | Testes de usabilidade com leitores, com e sem deficiência; transformar os achados em *issues* | [Testes de usabilidade](#testes-de-usabilidade) |
| 3 | Mudanças visuais | [PRIORIDADES-DESIGN.md](PRIORIDADES-DESIGN.md) |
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

Roteiro mínimo, para ser detalhado pela equipe:

1. **Perfis:** estudantes com e sem deficiência (visual, motora, cognitiva, surdez), usando seus próprios dispositivos e tecnologias assistivas.
2. **Tarefas:** encontrar um capítulo pelo sumário; voltar ao início; buscar um termo; aumentar a fonte e trocar o tema; ler uma figura e sua descrição; fazer uma atividade.
3. **Registro:** a tarefa foi concluída? Onde a pessoa hesitou? O que disse? Sem gravar dados pessoais além do necessário (LGPD).
4. **Saída:** cada problema vira uma *issue* no GitHub, com a etiqueta `usabilidade` e o critério WCAG, se houver.
