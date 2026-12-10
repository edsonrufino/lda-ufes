# Livro Digital Acessível (LDA) – versão Astro

O projeto do Livro Digital Acessível (LDA) é uma iniciativa do Laboratório de Design Instrucional (LDI), vinculado à Superintendência de Educação a Distância (SEAD) da Universidade Federal do Espírito Santo (UFES). Foi financiado pela Coordenação de Aperfeiçoamento de Pessoal de Nível Superior (CAPES) por meio do edital Inova EAD 2023.

Esta é a migração do modelo original (React + Vite, uma SPA) para o [Astro](https://astro.build), um gerador de sites estáticos. O visual é o mesmo; o que muda:

- **Conteúdo separado da apresentação.** Quem escreve o livro mexe só na pasta `conteudo/`. Não é preciso abrir código.
- **HTML estático.** Cada capítulo é uma página própria: o texto aparece sem JavaScript, links diretos funcionam e o carregamento é mais rápido.
- **Erros claros.** Campos obrigatórios faltando, imagens inexistentes, imagens sem texto alternativo e títulos que pulam níveis geram avisos com o nome do arquivo e a linha.
- **Acessibilidade revisada** segundo a WCAG 2.2 (nível AA) e os padrões do WAI-ARIA. Ver [ACESSIBILIDADE.md](ACESSIBILIDADE.md).

## Para começar

Requisitos: [Node.js](https://nodejs.org) 22 ou mais recente.

```bash
npm install       # instala as dependências (uma vez)
npm run dev       # abre o livro em http://localhost:4321 e atualiza a cada alteração
npm run build     # gera o site final na pasta dist/
```

## Onde fica cada coisa

```
conteudo/                ← tudo o que o autor edita
├── livro.yaml           título, autores, apresentação, capa, rodapé, ficha catalográfica
├── capitulos/           um arquivo .mdx por capítulo
└── imagens/             figuras e capa
src/                     ← apresentação e funcionamento (não precisa mexer)
scripts/                 ← teste automático de acessibilidade
```

O guia completo para autores está em [AUTORIA.md](AUTORIA.md). O capítulo de exemplo `conteudo/capitulos/guia-de-componentes.mdx` mostra todos os recursos em uso.

## Publicar

O site gerado em `dist/` é estático e pode ir para qualquer hospedagem (GitHub Pages, servidor da universidade, Netlify etc.).

Se o livro não ficar na raiz do domínio, informe o endereço ao gerar o site:

| Variável   | Exemplo                       | Para quê                                  |
| ---------- | ----------------------------- | ----------------------------------------- |
| `LDA_SITE` | `https://usuario.github.io`   | Domínio onde o livro será publicado       |
| `LDA_BASE` | `/meu-livro/`                 | Subpasta. Use `/` para a raiz do domínio  |

```bash
LDA_SITE=https://usuario.github.io LDA_BASE=/meu-livro/ npm run build
```

Também é possível gravar esses valores num arquivo `.env` (veja `.env.example`).

### GitHub Pages

O fluxo `.github/workflows/publicar.yml` gera e publica o livro a cada envio para a branch `main`, já com o endereço certo. Basta ativar em **Settings → Pages → Source: GitHub Actions**.

## Teste de acessibilidade

```bash
npm run test:a11y
```

Gera o site e verifica, num navegador real:

- todas as páginas com o [axe-core](https://github.com/dequelabs/axe-core) nos quatro temas (claro, escuro, creme e sem cores), no computador e no celular;
- o painel de ajustes, o sumário móvel, a busca do cabeçalho e o tutorial, usando só o teclado;
- o refluxo em 320 px com texto em 32 px e espaçamentos máximos;
- títulos de página únicos, IDs sem repetição e a busca com caracteres especiais.

Se o Chromium instalado não for o esperado pelo Playwright, indique o caminho com `CHROMIUM_PATH=/caminho/do/chromium`.

Testes automáticos encontram só parte dos problemas. Antes de publicar, teste também com leitor de tela (NVDA, VoiceOver ou TalkBack) e com o alto contraste do Windows.

## Autores

Este projeto é uma nova versão de um produto concebido e desenvolvido originalmente pela equipe do Laboratório de Design Instrucional (LDI/SEAD/UFES).

## Licença

Distribuído sob a licença GNU General Public License v3 (GPL v3). Consulte [LICENSE.md](LICENSE.md).

- Copyright (c) 2025 Universidade Federal do Espírito Santo
- Desenvolvido pelo Laboratório de Design Instrucional (LDI/SEAD/UFES)
- Financiado pela Coordenação de Aperfeiçoamento de Pessoal de Nível Superior (CAPES)

Ícones: [Material Design Icons](https://github.com/marella/material-design-icons) (Apache 2.0). Fonte: [Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/) (SIL Open Font License).
