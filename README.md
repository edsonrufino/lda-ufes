# Livro Digital Acessível (LDA)

O LDA é um modelo para criar livros digitais acessíveis. Você escreve o texto, e o modelo cuida da aparência, da navegação e da acessibilidade.

O livro pronto é um site. Ele funciona no computador e no celular. O leitor pode aumentar a letra, mudar as cores e usar leitor de tela.

## Quem fez

O LDA é uma iniciativa do Laboratório de Design Instrucional (LDI), da Superintendência de Educação a Distância (SEAD) da Universidade Federal do Espírito Santo (UFES). A Coordenação de Aperfeiçoamento de Pessoal de Nível Superior (CAPES) financiou o projeto pelo edital Inova EAD 2023.

## O que você quer fazer?

| Se você quer… | Leia |
| --- | --- |
| Escrever um capítulo no Word ou no Google Docs | [Como preparar seu texto](para-autores/como-preparar-seu-texto.md) |
| Montar um livro ou transformar um texto do Word em capítulo | [Guia para autores](AUTORIA.md) |
| Ver o livro no seu computador | [Como abrir o livro no seu computador](#como-abrir-o-livro-no-seu-computador) |
| Colocar o livro na internet | [Como publicar o livro](#como-publicar-o-livro) |
| Saber o que foi feito para a acessibilidade | [Acessibilidade](ACESSIBILIDADE.md) |
| Mudar o visual ou o funcionamento | [Para quem desenvolve](#para-quem-desenvolve) |

## Como abrir o livro no seu computador

Você só precisa fazer os passos 1 a 3 uma vez.

1. **Instale o Node.js.** É o programa que monta o livro. Baixe a versão marcada como "LTS" em [nodejs.org](https://nodejs.org). Use a versão 22 ou mais nova.
2. **Baixe o modelo.** No GitHub, clique em **Code** e depois em **Download ZIP**. Descompacte o arquivo numa pasta do seu computador.
3. **Instale as peças do modelo.** Abra o terminal na pasta do livro e digite:

   ```bash
   npm install
   ```

   O terminal é a janela onde você digita comandos. No Windows, abra a pasta, clique com o botão direito num espaço vazio e escolha **Abrir no Terminal**. No macOS, use o aplicativo **Terminal**.

4. **Abra o livro.** No terminal, digite:

   ```bash
   npm run dev
   ```

5. **Veja o resultado.** Abra o navegador no endereço <http://localhost:4321>.

Deixe o terminal aberto enquanto escreve. Cada vez que você salva um arquivo, o navegador mostra a mudança. Para parar, aperte `Ctrl` + `C` no terminal.

## Onde fica cada coisa

Para escrever o livro, você só mexe na pasta `conteudo`.

| Pasta ou arquivo | O que guarda | Você mexe? |
| --- | --- | --- |
| `conteudo/livro.yaml` | Título, autores, apresentação, capa, rodapé e ficha catalográfica | Sim |
| `conteudo/sumario.yaml` | A ordem dos capítulos, que podem ser agrupados em partes | Sim |
| `conteudo/capitulos/` | Um arquivo para cada capítulo, em Markdown (`.md`) | Sim |
| `conteudo/imagens/` | Figuras e capa | Sim |
| `conteudo/referencias.bib` | Referências bibliográficas, para as citações | Sim |
| `src/` | Aparência e funcionamento do livro | Não |
| `para-autores/` | Guia e documento de exemplo para quem escreve no Word ou no Google Docs | Para enviar aos autores |
| `scripts/` | Importador de textos e teste automático de acessibilidade | Não |

O capítulo `conteudo/capitulos/guia-de-recursos.md` mostra todos os recursos em uso. Abra esse arquivo e copie o que precisar.

## Como publicar o livro

Publicar é colocar o livro na internet. Você tem duas opções.

### Opção 1: GitHub Pages (recomendada)

O GitHub publica o livro de graça, de forma automática, cada vez que você envia mudanças.

1. Crie uma conta no [GitHub](https://github.com), se ainda não tiver.
2. Coloque o projeto num repositório seu. Um repositório é a pasta do projeto guardada no GitHub.
3. No repositório, abra **Settings**, depois **Pages**.
4. Em **Source**, escolha **GitHub Actions**.

Pronto. Em poucos minutos, o endereço do livro aparece nessa mesma tela.

### Opção 2: outro servidor

Use esta opção se o livro vai ficar no site da sua instituição.

1. No terminal, digite:

   ```bash
   npm run build
   ```

2. O livro pronto fica na pasta `dist`. Copie todo o conteúdo dela para o servidor.

Se o livro não ficar na raiz do site (por exemplo, `https://site.ufes.br/meu-livro/`), informe o endereço antes do passo 1:

1. Copie o arquivo `.env.example` e dê à cópia o nome `.env`.
2. Preencha os dois campos:
   - `LDA_SITE`: o endereço do site. Exemplo: `https://site.ufes.br`
   - `LDA_BASE`: a pasta do livro, com barra no começo e no fim. Exemplo: `/meu-livro/`

## Para quem desenvolve

Esta parte é para quem vai mudar o visual ou o funcionamento do modelo.

### Tecnologias

O modelo usa o [Astro](https://astro.build), que gera um site estático: cada capítulo vira uma página HTML pronta. O visual usa Tailwind CSS. As equações usam KaTeX e são entregues em MathML. Os capítulos são escritos em Markdown, com blocos `:::` para notas, figuras, tabelas e outros recursos (`src/plugins/remark-diretivas.mjs`). Arquivos `.mdx` continuam aceitos para casos excepcionais. Figuras, tabelas e equações são numeradas na conversão (`src/plugins/numeracao.mjs`), O importador (`scripts/importar.mjs`) converte `.docx` com o Pandoc e ajusta o resultado com o unified/remark. As citações usam o rehype-citation com o estilo ABNT da Citation Style Language (`src/citacao/`, licença CC BY-SA 3.0).

### Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Abre o livro para edição em <http://localhost:4321> |
| `npm run build` | Gera o site final na pasta `dist` |
| `npm run check` | Procura erros de tipo no código |
| `npm run test:a11y` | Gera o site e roda o teste de acessibilidade |
| `npm run importar -- arquivo.docx` | Transforma um texto do Word (ou Markdown) em capítulo. Precisa do [Pandoc](https://pandoc.org) |

### Teste de acessibilidade

O comando `npm run test:a11y` abre o livro num navegador e verifica:

- todas as páginas com o [axe-core](https://github.com/dequelabs/axe-core), nos quatro temas (claro, escuro, creme e sem cores), no computador e no celular;
- o painel de ajustes, o sumário do celular, a busca e o tutorial, usando só o teclado;
- se o texto cabe numa tela de 320 pixels com letra de 32 pixels e espaçamentos no máximo;
- se cada página tem título próprio, se não há identificadores repetidos e se a busca aceita caracteres especiais;
- se todos os links internos levam a uma página e a uma seção que existem.

No GitHub, esse teste roda sozinho a cada envio e a cada pull request (arquivo `.github/workflows/acessibilidade.yml`). Lá, os avisos `[LDA]` do conteúdo também contam como erro. Se algo falhar, o pull request fica marcado em vermelho, e o relatório mostra o problema.

Se o Playwright não encontrar o navegador, informe o caminho em `CHROMIUM_PATH`.

O teste automático não encontra todos os problemas. Antes de publicar, teste também com leitor de tela (NVDA, VoiceOver ou TalkBack) e com o alto contraste do Windows.

### Variáveis de ambiente

| Variável | Para que serve | Exemplo |
| --- | --- | --- |
| `LDA_SITE` | Endereço do site | `https://usuario.github.io` |
| `LDA_BASE` | Pasta do livro no site | `/meu-livro/` |
| `LDA_ESTRITO` | Com `1`, os avisos de acessibilidade do conteúdo interrompem a geração do site | `1` |

No GitHub Pages, o arquivo `.github/workflows/publicar.yml` preenche `LDA_SITE` e `LDA_BASE` sozinho.

### Documentos do projeto

- [AUTORIA.md](AUTORIA.md): guia para autores.
- [ACESSIBILIDADE.md](ACESSIBILIDADE.md): o que foi feito para atender à WCAG 2.2 e ao WAI-ARIA.
- [PRIORIDADES-DESIGN.md](PRIORIDADES-DESIGN.md): mudanças de visual a decidir.
- [REVISAO-ACESSIBILIDADE.md](REVISAO-ACESSIBILIDADE.md): revisão da versão anterior, feita em React.

## Licença

Você pode usar, copiar, modificar e distribuir o LDA de graça. Se distribuir uma versão modificada, ela também precisa ser livre, sob a mesma licença: a GNU General Public License v3 (GPL v3). Leia o texto completo em [LICENSE.md](LICENSE.md).

- Copyright (c) 2025 Universidade Federal do Espírito Santo
- Desenvolvido pelo Laboratório de Design Instrucional (LDI/SEAD/UFES)
- Financiado pela Coordenação de Aperfeiçoamento de Pessoal de Nível Superior (CAPES)

Esta versão foi feita a partir do produto criado originalmente pela equipe do LDI/SEAD/UFES.

Ícones: [Material Design Icons](https://github.com/marella/material-design-icons) (licença Apache 2.0). Fonte: [Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/) (licença SIL Open Font).

## Sobre este texto

Este texto segue a norma ABNT NBR ISO 24495-1, de linguagem simples. Se algo não ficou claro, abra uma *issue* no GitHub (um aviso de problema) e conte para a gente.
