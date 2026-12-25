# Livro Digital Acessível (LDA)

O LDA é um modelo para criar livros digitais acessíveis. Você escreve o texto, e o modelo cuida da aparência, da navegação e da acessibilidade.

O livro pronto é um site. Ele funciona no computador, no tablet e no celular. O leitor pode aumentar a letra, mudar a fonte e as cores, ouvir o capítulo em voz alta, buscar palavras, continuar de onde parou e usar leitor de tela.

## Quem fez

O LDA é uma iniciativa do Laboratório de Design Instrucional (LDI), da Superintendência de Educação a Distância (SEAD) da Universidade Federal do Espírito Santo (UFES). A Coordenação de Aperfeiçoamento de Pessoal de Nível Superior (CAPES) financiou o projeto pelo edital Inova EAD 2023.

## O que você quer fazer?

| Se você quer… | Leia |
| --- | --- |
| **Fazer meu primeiro livro, do começo ao fim** | [Do modelo ao livro no ar](#do-modelo-ao-livro-no-ar) |
| Escrever um capítulo no Word ou no Google Docs | [Como preparar seu texto](para-autores/como-preparar-seu-texto.md) |
| Montar um livro ou transformar um texto do Word em capítulo | [Guia para autores](AUTORIA.md) |
| Ver o livro no seu computador | [Como abrir o livro no seu computador](#como-abrir-o-livro-no-seu-computador) |
| Colocar o livro na internet | [Como publicar o livro](#como-publicar-o-livro) |
| Saber o que foi feito para a acessibilidade | [Acessibilidade](ACESSIBILIDADE.md) |
| Mudar o visual ou o funcionamento | [Como contribuir](CONTRIBUINDO.md) e [Arquitetura](ARQUITETURA.md) |
| Entender as decisões do projeto | [Planejamento](PLANEJAMENTO.md) |
| Saber o que ainda precisa ser corrigido | [Revisão de qualidade](QUALIDADE.md) |

## Do modelo ao livro no ar

Este é o caminho mais curto. Você faz tudo no navegador, sem instalar nada. Só precisa de uma conta gratuita no [GitHub](https://github.com), o site que guarda os arquivos do livro.

O GitHub está em inglês. Por isso, os nomes dos botões aparecem aqui em inglês.

### 1. Faça a sua cópia do modelo

1. Entre na sua conta e abra a página do modelo no GitHub.
2. Clique em **Use this template** e depois em **Create a new repository**.
3. Em **Repository name**, escreva o nome do livro, sem espaços nem acentos. Exemplo: `botanica-para-comecar`. Esse nome fará parte do endereço do livro.
4. Deixe marcada a opção **Public**. Na conta gratuita, só assim o GitHub publica o livro.
5. Clique em **Create repository**.

**Como saber se deu certo:** a página da sua cópia abre, com o nome que você escolheu. A partir daqui, trabalhe sempre nela.

### 2. Ligue a publicação

1. Na sua cópia, abra **Settings** e, na coluna da esquerda, **Pages**.
2. Em **Source**, escolha **GitHub Actions**.
3. Abra **Actions**, no alto da página. Na coluna da esquerda, escolha **Prévia no GitHub Pages**.
4. Clique em **Run workflow** e confirme no botão verde.

Se já houver uma linha com um **X** vermelho em **Actions**, ignore. É a primeira tentativa, feita antes de você ligar a publicação.

**Como saber se deu certo:** em poucos minutos, a linha nova ganha um sinal verde. Volte a **Settings → Pages**: o endereço do livro aparece no alto. Abra e veja o livro de exemplo.

### 3. Troque o exemplo pelo seu livro

1. Abra a pasta `conteudo` e clique no arquivo `livro.yaml`.
2. Clique no lápis (**Edit this file**). Troque o título, os autores e a apresentação.
3. Clique em **Commit changes** e confirme. "Commit" é o nome que o GitHub dá a salvar.
4. Faça o mesmo com um capítulo, na pasta `conteudo/capitulos`.

O [Guia para autores](AUTORIA.md) explica cada campo, como criar capítulos e como colocar imagens.

**Como saber se deu certo:** o endereço do livro mostra o seu título alguns minutos depois de salvar. Se não mudar, recarregue a página. Se aparecer um **X** vermelho em **Actions**, abra a linha: a mensagem diz o arquivo e o que corrigir.

### 4. Confira e divulgue

Antes de divulgar, siga a lista [Antes de publicar](AUTORIA.md#13-antes-de-publicar). Cada vez que você salvar uma mudança, o livro no ar se atualiza sozinho.

Livros da UFES têm mais um passo: a [versão oficial](#pacote-para-o-servidor-versão-oficial), que vai para o servidor da universidade.

## Como abrir o livro no seu computador

Este caminho é opcional. Ele vale a pena quando você escreve bastante, porque mostra cada mudança na hora, sem esperar a publicação.

Você só precisa fazer os passos 1 a 3 uma vez.

1. **Instale o Node.js.** É o programa que monta o livro. Baixe a versão marcada como "LTS" em [nodejs.org](https://nodejs.org). Use a versão 22 ou mais nova.
2. **Baixe o livro.** No GitHub, abra a sua cópia, clique em **Code** e depois em **Download ZIP**. Descompacte o arquivo numa pasta do seu computador.
3. **Instale as peças do modelo.** Abra o terminal na pasta do livro e digite:

   ```bash
   npm install
   ```

   No fim, o terminal pode falar em "vulnerabilities". São avisos sobre ferramentas que montam o livro no seu computador e não vão para o site. Não use o comando `npm audit fix --force`, que o aviso sugere: ele pode quebrar o modelo.

   O terminal é a janela onde você digita comandos. No Windows, abra a pasta, clique com o botão direito num espaço vazio e escolha **Abrir no Terminal**. No macOS, use o aplicativo **Terminal**.

4. **Abra o livro.** No terminal, digite:

   ```bash
   npm run dev
   ```

5. **Veja o resultado.** Abra o navegador no endereço <http://localhost:4321>.

As mudanças ficam só no seu computador. Para publicar, envie os arquivos alterados para a sua cópia: na pasta certa do GitHub, use **Add file → Upload files**.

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
| `conteudo/glossario.yaml` | Palavras explicadas no próprio texto | Sim |
| `src/` | Aparência e funcionamento do livro | Não |
| `para-autores/` | Guia e documento de exemplo para quem escreve no Word ou no Google Docs | Para enviar aos autores |
| `scripts/` | Importador de textos e teste automático de acessibilidade | Não |

O capítulo `conteudo/capitulos/guia-de-recursos.md` mostra todos os recursos em uso. Abra esse arquivo e copie o que precisar.

## Como publicar o livro

Publicar é colocar o livro na internet. O modelo prevê dois caminhos, que podem ser usados juntos.

| Caminho | Para quê | Quando acontece |
| --- | --- | --- |
| **GitHub Pages** | Revisar o livro enquanto ele é feito. Também serve como publicação final, para quem não tem um servidor. | Cada vez que você salva uma mudança na `main` |
| **Pacote para o servidor da UFES** | Versão oficial, que a STI publica | A cada versão (*release*) criada no GitHub |

### GitHub Pages

Siga o passo [Ligue a publicação](#2-ligue-a-publicação). Você só faz isso uma vez por livro.

### Pacote para o servidor (versão oficial)

**Uma vez por livro: informe o endereço final.** O livro é gerado para um endereço certo; em outra pasta, os links não funcionam.

1. Combine com a STI o endereço do livro. Exemplo: `https://livros.sead.ufes.br/fisica-basica/`.
2. No repositório, abra **Settings → Secrets and variables → Actions → Variables** e crie duas variáveis:
   - `LDA_SITE`: o site, sem a pasta. Exemplo: `https://livros.sead.ufes.br`
   - `LDA_BASE`: a pasta do livro, com barra no começo e no fim. Exemplo: `/fisica-basica/`. Se o livro ficar na raiz do site, use `/`.

**A cada versão do livro:**

1. No repositório, clique em **Releases** (na coluna da direita) e depois em **Draft a new release**.
2. Em **Choose a tag**, escreva o número da versão, por exemplo `v1.0`, e clique em **Create new tag**.
3. Dê um título (por exemplo, "1ª edição") e descreva o que mudou.
4. Clique em **Publish release**.
5. Espere alguns minutos. O GitHub gera o livro, roda o teste de acessibilidade e anexa à versão um arquivo como `fisica-basica-v1.0.zip`.
6. Envie o link da versão para a STI. Ela descompacta o `.zip` na pasta combinada. O arquivo `LEIA-ME-PUBLICACAO.txt`, dentro do pacote, diz o endereço e a versão.

**Se o teste de acessibilidade falhar, o pacote não é gerado.** Na aba **Actions**, abra a execução marcada em vermelho para ver o problema. Corrija, envie a correção e gere o pacote de novo: em **Actions → Gerar pacote para publicação → Run workflow**, informe a mesma versão.

Cada versão fica guardada no GitHub. Assim, qualquer pessoa sabe exatamente o que foi publicado e quando.

### Sem o GitHub

Também é possível gerar o livro no seu computador:

1. Copie o arquivo `.env.example`, dê à cópia o nome `.env` e preencha `LDA_SITE` e `LDA_BASE`.
2. No terminal, digite `npm run build`.
3. O livro pronto fica na pasta `dist`. Copie todo o conteúdo dela para o servidor.

## Para quem desenvolve

Esta parte é para quem vai mudar o visual ou o funcionamento do modelo.

### Tecnologias

O modelo usa o [Astro](https://astro.build), que gera um site estático: cada capítulo vira uma página HTML pronta. O visual usa CSS simples: `src/styles/temas.css` guarda cores, fontes e cantos, e a pasta `src/styles/partes/` guarda o resto, um arquivo por assunto. As equações usam KaTeX e são entregues em MathML. Os capítulos são escritos em Markdown, com blocos `:::` para notas, figuras, tabelas e outros recursos (`src/plugins/remark-diretivas.mjs`). Arquivos `.mdx` continuam aceitos para casos excepcionais. Figuras, tabelas e equações são numeradas na conversão (`src/plugins/numeracao.mjs`). O importador (`scripts/importar.mjs`) converte `.docx` com o Pandoc e ajusta o resultado com o unified/remark. As citações usam o rehype-citation com o estilo ABNT da Citation Style Language (`src/citacao/`, licença CC BY-SA 3.0).

### Mudar as cores do livro

Edite só o arquivo `src/styles/temas.css`. Ele tem uma lista de cores para cada tema: claro, escuro e alto contraste.

1. Troque o código da cor, por exemplo `#005a5a`. Não mude o nome que vem antes dele.
2. Faça a troca nos três temas.
3. Digite `npm run dev` e veja o resultado.

Se faltar uma cor, uma chave ou um ponto e vírgula, ou se o contraste for baixo, o terminal mostra um aviso que diz o tema, a cor e o mínimo. No GitHub, o mesmo aviso impede a publicação.

Não é preciso mexer nos outros arquivos de `src/styles`. Um erro ali pode desarrumar o livro inteiro.

### Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Abre o livro para edição em <http://localhost:4321> |
| `npm run build` | Gera o site final na pasta `dist` |
| `npm run check` | Procura erros de tipo no código |
| `npm run test:a11y` | Gera o site e roda o teste de acessibilidade |
| `npm run importar -- arquivo.docx` | Transforma um texto do Word (ou Markdown) em capítulo. Precisa do [Pandoc](https://pandoc.org) |

### Teste de acessibilidade

O comando `npm run test:a11y` abre o livro num navegador. Na primeira vez, instale esse navegador com `npx playwright install chromium`.

Em qualquer livro, o teste verifica as páginas, os links, as telas e as cores. Com o livro de exemplo, que vem com o modelo, ele testa também as ferramentas de leitura. A lista completa:

- todas as páginas com o [axe-core](https://github.com/dequelabs/axe-core), nos temas claro, escuro e de alto contraste, no computador e no celular;
- os ajustes, o sumário, as boas-vindas, a busca, a leitura em voz alta, o glossário e o botão "Ver em Libras", usando também só o teclado;
- se nada passa da largura da tela e se os botões têm ao menos 44 pixels, em celular, tablet e computador, com letra a 200%;
- se a barra do alto nunca cobre mais de um quarto da janela, com letra grande, celular deitado ou zoom de 400%;
- se cada página tem título próprio, se não há identificadores repetidos e se o texto abre sem JavaScript;
- se todos os links internos levam a uma página e a uma seção que existem;
- se o texto justificado separa as sílabas sem mudar o que se lê, ouve, busca ou copia;
- se as cores de `temas.css` têm contraste suficiente nos três temas.

No GitHub, esse teste roda sozinho a cada envio e a cada pull request (arquivo `.github/workflows/acessibilidade.yml`). Lá, os avisos `[LDA]` do conteúdo também contam como erro. Se algo falhar, o pull request fica marcado em vermelho, e o relatório mostra o problema.

Se o Playwright não encontrar o navegador, informe o caminho em `CHROMIUM_PATH`.

O teste automático não encontra todos os problemas. Antes de publicar, teste também com leitor de tela (NVDA, VoiceOver ou TalkBack) e com o alto contraste do Windows.

### Variáveis de ambiente

| Variável | Para que serve | Exemplo |
| --- | --- | --- |
| `LDA_SITE` | Endereço do site | `https://usuario.github.io` |
| `LDA_BASE` | Pasta do livro no site | `/meu-livro/` |
| `LDA_ESTRITO` | Com `1`, os avisos de acessibilidade do conteúdo interrompem a geração do site | `1` |
| `LDA_NOINDEX` | Com `1`, pede aos buscadores para não listar o site. Para protótipos e prévias | `1` |

Na prévia do GitHub Pages, o `.github/workflows/publicar.yml` preenche `LDA_SITE` e `LDA_BASE` sozinho. No pacote de cada versão, o `.github/workflows/versao.yml` usa as variáveis do repositório com esses nomes.

### Documentos do projeto

- [PLANEJAMENTO.md](PLANEJAMENTO.md): decisões tomadas, por quê, e próximos passos.
- [ARQUITETURA.md](ARQUITETURA.md): como o modelo funciona por dentro.
- [CONTRIBUINDO.md](CONTRIBUINDO.md): como propor e revisar mudanças no modelo.
- [AUTORIA.md](AUTORIA.md): guia para quem monta o livro.
- [para-autores/como-preparar-seu-texto.md](para-autores/como-preparar-seu-texto.md): guia para quem escreve no Word ou no Google Docs.
- [ACESSIBILIDADE.md](ACESSIBILIDADE.md): o que foi feito para atender à WCAG 2.2 e ao WAI-ARIA.
- [QUALIDADE.md](QUALIDADE.md): revisão de qualidade do projeto, com o método, os resultados e o que corrigir.
- [PRIORIDADES-DESIGN.md](PRIORIDADES-DESIGN.md): mudanças de visual a decidir.
- [REVISAO-ACESSIBILIDADE.md](REVISAO-ACESSIBILIDADE.md): revisão da versão anterior, feita em React.

## Licença

Você pode usar, copiar, modificar e distribuir o LDA de graça. Se distribuir uma versão modificada, ela também precisa ser livre, sob a mesma licença: a GNU General Public License v3 (GPL v3). Leia o texto completo em [LICENSE.md](LICENSE.md).

- Copyright (c) 2025 Universidade Federal do Espírito Santo
- Desenvolvido pelo Laboratório de Design Instrucional (LDI/SEAD/UFES)
- Financiado pela Coordenação de Aperfeiçoamento de Pessoal de Nível Superior (CAPES)

Esta versão foi feita a partir do produto criado originalmente pela equipe do LDI/SEAD/UFES.

Fontes: [Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/) e [Literata](https://github.com/googlefonts/literata) (licença SIL Open Font).

## Sobre este texto

Este texto segue a norma ABNT NBR ISO 24495-1, de linguagem simples. Se algo não ficou claro, abra uma *issue* no GitHub (um aviso de problema) e conte para a gente.
