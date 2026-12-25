# Como contribuir com o modelo

Este guia é para quem vai **mudar o modelo**: corrigir um problema, melhorar a acessibilidade, criar um recurso. Ele mostra o caminho de uma mudança, do problema ao merge, e o que conferir antes de pedir revisão.

Antes de começar, leia a [Arquitetura](ARQUITETURA.md) e o [Planejamento](PLANEJAMENTO.md).

## Preparar o ambiente

1. Instale o [Node.js](https://nodejs.org) 22 ou mais novo, o [Git](https://git-scm.com) e o [Pandoc](https://pandoc.org/installing.html).
2. Clone o repositório e instale as dependências:

   ```bash
   git clone <endereço do repositório>
   cd lda-ufes
   npm install
   npx playwright install chromium
   ```

3. Abra o livro de exemplo com `npm run dev` (<http://localhost:4321>).
4. Rode os testes uma vez para conferir que tudo funciona: `npm run check` e `npm run test:a11y`.

Editor recomendado: Visual Studio Code, com a extensão oficial do Astro.

## O caminho de uma mudança

### 1. Comece por uma *issue*

Toda mudança começa com uma *issue* no GitHub que descreve **o problema**, não a solução. Uma boa *issue* tem:

- o que acontece e o que deveria acontecer;
- como reproduzir (página, navegador, tecnologia assistiva, tamanho de tela);
- o critério WCAG envolvido, se houver (exemplo: "2.4.7 Foco visível");
- de onde veio: revisão, teste de usabilidade, relato de leitor.

Etiquetas sugeridas: `acessibilidade`, `usabilidade`, `design`, `conteúdo`, `importador`, `documentação`, `bug`.

### 2. Crie uma branch

Nunca trabalhe direto na `main`. Crie uma branch a partir dela, com um nome curto que diga o assunto:

```bash
git checkout main
git pull
git checkout -b foco-visivel-no-sumario
```

### 3. Faça a mudança

- **Uma mudança por branch.** Se encontrar outro problema no caminho, abra outra *issue*.
- **Prefira HTML nativo** a ARIA. Um `<button>` já é focável, anunciado e acionado por teclado; uma `<div>` com ARIA precisa de tudo isso à mão. Se precisar de ARIA, siga o padrão correspondente no [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/).
- **Não mude o contrato do conteúdo** (`src/content.config.ts`) sem registrar a decisão no [PLANEJAMENTO.md](PLANEJAMENTO.md#registro-de-decisões).
- **Mudanças visuais** devem estar na lista de [prioridades de design](PRIORIDADES-DESIGN.md) ou ter sido combinadas com a equipe.
- **Comente o porquê, não o quê.** Quando uma linha existe por causa de acessibilidade, diga o critério: `// WCAG 2.4.3: o foco vai para o título de destino`.

### 4. Confira antes de enviar

Rode os testes:

```bash
npm run check
npm run test:a11y
```

Para repetir só uma parte do teste, depois de gerar o livro com `npm run build`:

```bash
LDA_PARTES=Busca,Telas node scripts/testar-acessibilidade.mjs
```

E confira à mão o que os testes não pegam:

- [ ] **Teclado:** dá para chegar a tudo com `Tab`, acionar com `Enter`/`Espaço` e sair com `Esc`? O foco aparece sempre e segue uma ordem lógica?
- [ ] **Leitor de tela:** o elemento é anunciado com nome, papel e estado certos? Teste com o [NVDA](https://www.nvaccess.org) (Windows) ou o VoiceOver (macOS, iOS).
- [ ] **Zoom e texto grande:** a página funciona com zoom de 200% e na largura de 320 px, sem rolagem horizontal?
- [ ] **Temas:** funciona nos temas claro, escuro e de alto contraste, e no alto contraste do Windows? As cores novas estão em `temas.css`, e não soltas em `partes/`?
- [ ] **Outros navegadores:** funciona no Firefox e no Safari? `Esc` fecha cada painel, também com o foco num campo? Os testes automáticos rodam só no Chromium.
- [ ] **Recurso novo:** ele aparece no livro de exemplo (`guia-de-recursos.md`)? Sem isso, os testes não o veem.
- [ ] **Movimento:** respeita "reduzir movimento" do sistema?
- [ ] **Documentação:** se a mudança afeta quem escreve, o [AUTORIA.md](AUTORIA.md) foi atualizado? Se afeta o funcionamento, a [ARQUITETURA.md](ARQUITETURA.md)?

### 5. Faça o commit

Escreva a mensagem em português, dizendo o que muda e por quê:

```
Foco visível nos links do sumário lateral

O contorno de foco sumia no tema escuro (WCAG 2.4.7).
Usa a cor de foco do tema em vez de uma cor fixa.

Resolve #12
```

"Resolve #12" fecha a *issue* automaticamente quando a mudança entrar na `main`.

### 6. Abra um *pull request*

```bash
git push -u origin foco-visivel-no-sumario
```

No GitHub, abra um *pull request* para a `main`. Se a sua mudança depende de outra que ainda não entrou, abra o *pull request* para a branch dela; depois do merge da primeira, o GitHub passa o seu a apontar para a `main`. Na descrição:

- o que muda e qual *issue* resolve;
- como a pessoa que revisa pode conferir (páginas, passos);
- o que você testou à mão (teclado, leitor de tela, temas);
- capturas de tela, se a mudança for visual.

Os testes automáticos rodam sozinhos. **Se algum falhar, o *pull request* fica marcado em vermelho**: abra o detalhe na aba **Checks**, corrija e envie de novo.

### 7. Revisão e merge

Outra pessoa da equipe revisa, comenta e aprova. Depois do merge, apague a branch.

Se a mudança afeta livros já publicados, combine com a equipe quando gerar novas versões.

## Revisão de qualidade

A cada versão importante, ou uma vez por ano, a equipe avalia o projeto inteiro. O método, a última avaliação e o passo a passo estão em [QUALIDADE.md](QUALIDADE.md#como-repetir). Os problemas têm um número (Q1, Q2…): cite-o na *issue* e no *pull request* que o corrige, e atualize a tabela.

## Quando ficar em dúvida

- Sobre acessibilidade: [WCAG 2.2](https://www.w3.org/TR/WCAG22/) e [Entendendo a WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/) (em inglês; o W3C Brasil mantém traduções em português).
- Sobre componentes interativos: [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/).
- Sobre o Astro: [documentação oficial](https://docs.astro.build/pt-br/).
- Sobre uma decisão do projeto: procure no [registro de decisões](PLANEJAMENTO.md#registro-de-decisões). Se não estiver lá, pergunte numa *issue* e registre a resposta.

## Para quem está começando

Uma boa forma de conhecer o projeto é ler o [relatório da revisão de acessibilidade](REVISAO-ACESSIBILIDADE.md) da versão anterior e procurar, no código atual, como cada problema foi resolvido. O [ACESSIBILIDADE.md](ACESSIBILIDADE.md) indica os arquivos de cada correção.
