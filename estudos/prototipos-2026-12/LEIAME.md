# Protótipos candidatos (dezembro de 2026)

Três protótipos navegáveis do Livro Digital Acessível, para testes com pessoas. Eles aplicam as decisões D15 a D25 do [planejamento](../../PLANEJAMENTO.md#registro-de-decisões) e só diferem no **jeito de chegar às ferramentas** (sumário, busca e ajustes). A consolidação que levou a eles está em [PRIORIDADES-DESIGN.md](../../PRIORIDADES-DESIGN.md#consolidação-de-dezembro-de-2026).

| Arquivo | O que é |
| --- | --- |
| `index.html` | Apresentação: o que os três têm em comum, tarefas para o teste, limites e um botão para apagar os dados entre participantes |
| `candidato-1.html` | Leitura em foco: sumário e ajustes em painéis por cima do texto |
| `candidato-2.html` | Mapa com tour: sumário ao lado do texto no computador, ajustes que empurram o texto, boas-vindas que mostram como fechar o sumário |
| `candidato-3.html` | Do seu jeito: sumário, busca e ajustes como páginas; no celular, barra com Sumário, Buscar, Ouvir e Ajustes |

**Situação em 22/12/2026:** o candidato 1 é a base do desenvolvimento. Os outros dois ficam para comparação.

## Publicar no Cloudflare Pages

A pasta é um site estático pronto: não há nada para compilar. No projeto do Cloudflare Pages ligado a este repositório, use:

| Campo | Valor |
| --- | --- |
| Production branch | a branch que tem esta pasta |
| Framework preset | None |
| Build command | deixe em branco |
| Build output directory | `estudos/prototipos-2026-12` |

O arquivo `_headers` pede aos buscadores para não listar o site. Isso não impede o acesso de quem tem o endereço.

## Como abrir

Abra `index.html` no Chrome, direto do computador (duplo clique) ou por um servidor local:

```bash
cd estudos/prototipos-2026-12
python3 -m http.server 8000
# e abra http://localhost:8000
```

As fontes vêm do Google Fonts, então é preciso internet. Sem ela, o protótipo usa Verdana e Georgia.

## Como mudar

O conteúdo do livro de exemplo está em `fonte/conteudo.py`. O HTML é gerado:

```bash
python3 fonte/gerar.py
```

O estilo comum está em `comum/lda.css` e o comportamento em `comum/lda.js`. Os três candidatos usam os mesmos arquivos.

## Limites

- O VLibras não é carregado: uma caixa mostra onde ele apareceria.
- A leitura em voz alta usa a voz do navegador. No Chrome, as vozes "Google" on-line não informam a palavra lida, e então só a frase é realçada. Vozes instaladas no aparelho realçam a palavra.
- A hifenização depende do dicionário de português do navegador.
- São protótipos com texto de exemplo. Não substituem testes no livro real com leitores de tela.
- Ajustes e posição de leitura ficam salvos no navegador. Entre participantes, use o botão da página de apresentação.
