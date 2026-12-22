# Gera os protótipos candidatos do Livro Digital Acessível (dezembro de 2026).
#
#   python3 fonte/gerar.py
#
# Saída, na pasta acima desta:
#   index.html          apresentação dos protótipos (o que testar e como)
#   candidato-1.html    Leitura em foco
#   candidato-2.html    Mapa com tour
#   candidato-3.html    Do seu jeito
# Os três usam o mesmo conteúdo (fonte/conteudo.py), o mesmo estilo (comum/lda.css)
# e o mesmo motor (comum/lda.js). Só muda a forma de chegar às ferramentas.

import html
import pathlib
import re
import sys

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from conteudo import CAPITULOS, GLOSSARIO, LIVRO  # noqa: E402

SAIDA = AQUI.parent
FONTES = ("https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:ital,wght@0,400;0,700;1,400"
          "&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,700;1,7..72,400&display=swap")

CANDIDATOS = {
    1: {"nome": "Leitura em foco", "base": "caminho A",
        "resumo": "O texto ocupa a tela. Sumário e ajustes abrem em painéis por cima do texto e fecham sozinhos."},
    2: {"nome": "Mapa com tour", "base": "caminho B",
        "resumo": "No computador, o sumário pode ficar ao lado do texto e os ajustes empurram o texto em vez de cobri-lo. "
                  "As boas-vindas mostram como fechar o sumário."},
    3: {"nome": "Do seu jeito", "base": "caminho C",
        "resumo": "Nada cobre o texto: sumário, busca e ajustes são páginas. No celular, uma barra embaixo reúne "
                  "Sumário, Buscar, Ouvir e Ajustes."},
}


def esc(t):
    return html.escape(t, quote=True)


# ---------------------------------------------------------------- ícones
def _svg(corpo):
    return ('<svg class="icone" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" '
            'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
            + corpo + "</svg>")


IC = {
    "sumario": _svg('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/>'
                    '<circle cx="4.5" cy="18" r="1.2"/>'),
    "busca": _svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>'),
    "ajustes": _svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>'),
    "ouvir": _svg('<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),
    "pausar": _svg('<path d="M8 5v14M16 5v14"/>'),
    "parar": _svg('<rect x="6" y="6" width="12" height="12" rx="1.5"/>'),
    "fechar": _svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    "anterior": _svg('<path d="M15 5l-7 7 7 7"/>'),
    "proximo": _svg('<path d="M9 5l7 7-7 7"/>'),
    "baixo": _svg('<path d="M6 9l6 6 6-6"/>'),
    "livro": _svg('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>'),
    "voltar": _svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    "libras": _svg('<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M11 11.5V4.5a1.5 1.5 0 0 1 3 0V12"/>'
                   '<path d="M14 11.5V6a1.5 1.5 0 0 1 3 0v7.5a6.5 6.5 0 0 1-11.6 4L3.5 14a1.6 1.6 0 0 1 2.4-2l2.1 2"/>'),
}


# ---------------------------------------------------------------- texto
def inline(t):
    t = esc(t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)

    def termo(m):
        return (f'<button type="button" class="termo" popovertarget="g-{m.group(2)}">'
                f"{m.group(1)}</button>")

    return re.sub(r"\[\[(.+?)\|([a-z0-9-]+)\]\]", termo, t)


def capitulo_html(cap, anterior, proximo):
    cid = cap["id"]
    n = 0

    def bid():
        nonlocal n
        n += 1
        return f"{cid}-b{n}"

    partes = [
        f'<section data-pagina id="{cid}" class="pagina-capitulo" data-titulo="Capítulo {cap["numero"]}: {esc(cap["titulo"])}"'
        f' aria-labelledby="{cid}-h1" hidden>',
        '<div class="texto">',
        f'<p class="cap-rotulo">Capítulo {cap["numero"]}</p>',
        f'<h1 id="{cid}-h1" tabindex="-1" data-ler>{esc(cap["titulo"])}</h1>',
        f'<p class="cap-subtitulo" id="{cid}-sub" data-ler>{esc(cap["subtitulo"])}</p>',
        tocador_html(cid),
    ]
    for si, (titulo, blocos) in enumerate(cap["secoes"], 1):
        sid = f"{cid}-s{si}"
        partes.append(f'<section class="secao" aria-labelledby="{sid}" data-secao-titulo="{esc(titulo)}">')
        partes.append(f'<h2 id="{sid}" tabindex="-1" data-ler>{esc(titulo)}</h2>')
        for b in blocos:
            tipo = b[0]
            if tipo == "p":
                partes.append(f'<p id="{bid()}" data-ler>{inline(b[1])}</p>')
            elif tipo == "h3":
                partes.append(f'<h3 id="{bid()}" tabindex="-1" data-ler>{inline(b[1])}</h3>')
            elif tipo == "lista":
                itens = "".join(f'<li id="{bid()}" data-ler>{inline(i)}</li>' for i in b[1])
                partes.append(f"<ul>{itens}</ul>")
            elif tipo in ("nota", "atividade"):
                tid = bid()
                papel = 'role="note"' if tipo == "nota" else f'role="group" aria-labelledby="{tid}"'
                partes.append(f'<div class="{tipo}" {papel}><p class="{tipo}-titulo" id="{tid}" data-ler>{esc(b[1])}</p>'
                              f'<p id="{bid()}" data-ler>{inline(b[2])}</p></div>')
            elif tipo == "figura":
                _, fid, legenda, alt, longa = b
                partes.append(
                    f'<figure id="{fid}" class="figura" tabindex="-1">'
                    f'<div class="figura-fundo"><img src="comum/ciclo-aprendizagem.svg" alt="{esc(alt)}"'
                    f' width="600" height="420"></div>'
                    f'<figcaption id="{bid()}" data-ler>{esc(legenda)}</figcaption>'
                    f'<details class="descricao"><summary>Descrição da imagem</summary><p>{esc(longa)}</p></details>'
                    "</figure>")
        partes.append("</section>")
    nav = ['<nav class="fim-capitulo" aria-label="Fim do capítulo">']
    if anterior:
        nav.append(f'<a class="botao" href="#{anterior["id"]}" rel="prev">{IC["anterior"]}'
                   f'<span>Capítulo anterior: {esc(anterior["titulo"])}</span></a>')
    if proximo:
        nav.append(f'<a class="botao botao-primario" href="#{proximo["id"]}" rel="next">'
                   f'<span>Próximo capítulo: {esc(proximo["titulo"])}</span>{IC["proximo"]}</a>')
    else:
        nav.append(f'<a class="botao" href="#capa">{IC["livro"]}<span>Voltar à capa</span></a>')
    nav.append(f'<a class="link-topo" href="#{cid}">Ir para o início deste capítulo</a>')
    nav.append("</nav>")
    partes += nav + ["</div>", "</section>"]
    return "\n".join(partes)


def tocador_html(cid):
    return f"""<div class="tocador" role="group" aria-label="Ouvir este capítulo" data-tocador="{cid}">
<div class="tocador-linha">
<button type="button" class="botao botao-primario" data-tts="alternar">{IC["ouvir"]}<span>Ouvir</span></button>
<button type="button" class="botao" data-tts="parar" hidden>{IC["parar"]}<span>Parar</span></button>
<label class="tocador-campo">Velocidade
<select data-tts="velocidade"><option value="0.75">Devagar</option><option value="1" selected>Normal</option>
<option value="1.25">Rápida</option><option value="1.5">Mais rápida</option></select></label>
<label class="tocador-campo">Voz <select data-tts="voz"><option value="">Voz padrão do aparelho</option></select></label>
</div>
<p class="tocador-estado" data-tts="estado">A leitura em voz alta só começa quando você apertar Ouvir. A palavra lida aparece realçada no texto.</p>
</div>"""


def glossario_html():
    out = []
    for gid, (termo, definicao) in GLOSSARIO.items():
        out.append(f"""<div popover id="g-{gid}" class="glossario" role="dialog" aria-labelledby="g-{gid}-t">
<h2 id="g-{gid}-t" class="glossario-termo">{esc(termo)}</h2>
<p>{esc(definicao)}</p>
<div class="glossario-acoes">
<button type="button" class="botao" data-libras="{esc(termo)}" aria-expanded="false" aria-controls="g-{gid}-libras">{IC["libras"]}<span>Ver em Libras (VLibras)</span></button>
<button type="button" class="botao" popovertarget="g-{gid}" popovertargetaction="hide">{IC["fechar"]}<span>Fechar</span></button>
</div>
<div class="libras-simulado" id="g-{gid}-libras" hidden>
<div class="libras-avatar" aria-hidden="true">{IC["libras"]}</div>
<p>Aqui o VLibras traduziria para Libras só o termo <strong>{esc(termo)}</strong>, e não o livro inteiro.
O protótipo não carrega o VLibras: esta caixa só mostra onde ele apareceria.</p>
</div>
</div>""")
    return "\n".join(out)


# ---------------------------------------------------------------- sumário
def sumario_capa():
    itens = []
    for cap in CAPITULOS:
        secoes = "".join(f'<li><a href="#{cap["id"]}-s{i}">{esc(t)}</a></li>'
                         for i, (t, _) in enumerate(cap["secoes"], 1))
        itens.append(f'<li><a href="#{cap["id"]}">Capítulo {cap["numero"]}: {esc(cap["titulo"])}</a><ol>{secoes}</ol></li>')
    return f'<ol class="sumario-capa">{"".join(itens)}</ol>'


def sumario_acordeao(prefixo):
    itens = ['<li><a href="#capa" data-sum="capa">Capa e apresentação</a></li>']
    for cap in CAPITULOS:
        pid = f"{prefixo}-{cap['id']}"
        secoes = "".join(f'<li><a href="#{cap["id"]}-s{i}" data-sum="{cap["id"]}-s{i}">{esc(t)}</a></li>'
                         for i, (t, _) in enumerate(cap["secoes"], 1))
        itens.append(
            f'<li class="sum-cap" data-cap="{cap["id"]}"><div class="sum-linha">'
            f'<a href="#{cap["id"]}" data-sum="{cap["id"]}">{cap["numero"]}. {esc(cap["titulo"])}</a>'
            f'<button type="button" class="sum-expandir" aria-expanded="false" aria-controls="{pid}">'
            f'<span>Seções<span class="vh"> do capítulo {cap["numero"]}</span></span>{IC["baixo"]}</button></div>'
            f'<ol id="{pid}" class="sum-secoes" hidden>{secoes}</ol></li>')
    return f'<ol class="sumario">{"".join(itens)}</ol>'


# ---------------------------------------------------------------- ajustes
OPCOES = [
    ("tamanho", "Tamanho do texto",
     [("100", "100% (padrão)"), ("115", "115%"), ("130", "130%"), ("150", "150%"), ("175", "175%"), ("200", "200%")]),
    ("fonte", "Fonte",
     [("atkinson", "Atkinson Hyperlegible (padrão)"), ("arial", "Arial"), ("literata", "Literata")]),
    ("entrelinha", "Espaço entre as linhas", [("padrao", "Padrão"), ("ampla", "Amplo")]),
    ("espacamento", "Espaço entre letras e palavras", [("padrao", "Padrão"), ("amplo", "Amplo")]),
    ("tema", "Cores",
     [("auto", "Igual ao aparelho (padrão)"), ("claro", "Claro"), ("escuro", "Escuro"), ("contraste", "Alto contraste")]),
]
MAIS = [("alinhamento", "Alinhamento do texto",
         [("esquerda", "À esquerda (padrão)"), ("justificado", "Justificado, com hifenização")])]


def grupo(ctx, chave, legenda, opcoes):
    labels = []
    for valor, rotulo in opcoes:
        extra = f' class="op-fonte-{valor}"' if chave == "fonte" else ""
        labels.append(f'<label{extra}><input type="radio" name="{ctx}-{chave}" value="{valor}" data-ajuste="{chave}">'
                      f"<span>{rotulo}</span></label>")
    return f'<fieldset class="grupo"><legend>{legenda}</legend><div class="opcoes">{"".join(labels)}</div></fieldset>'


def previa_html(ctx, classe=""):
    return (f'<div class="previa {classe}" role="group" aria-labelledby="{ctx}-previa-t">'
            f'<p class="previa-titulo" id="{ctx}-previa-t">Prévia com um trecho do livro</p>'
            '<div class="previa-texto" data-previa></div></div>')


def ajustes_html(ctx, chaves=None, completo=True):
    grupos = [grupo(ctx, c, l, o) for c, l, o in OPCOES if chaves is None or c in chaves]
    out = ['<div class="ajustes">'] + grupos
    if completo:
        out.append('<details class="mais-ajustes"><summary>Mais ajustes</summary>'
                   + "".join(grupo(ctx, c, l, o) for c, l, o in MAIS)
                   + '<p class="dica">O texto justificado deixa as duas margens retas. A hifenização evita buracos '
                     'entre as palavras. Ainda está em teste.</p></details>')
        out.append('<div class="ajustes-acoes">'
                   f'<button type="button" class="botao" data-padrao>{IC["voltar"]}<span>Voltar ao padrão</span></button>'
                   '<button type="button" class="botao" data-rever-bv><span>Rever as boas-vindas</span></button></div>'
                   '<p class="ajustes-aviso" role="status" data-aviso-ajustes></p>')
    out.append('<p class="dica">Os ajustes ficam salvos neste aparelho e valem para todo o livro.</p></div>')
    return "".join(out)


# ---------------------------------------------------------------- páginas comuns
def capa_html():
    return f"""<section data-pagina id="capa" data-titulo="Capa" aria-labelledby="capa-h1" hidden>
<div class="texto capa">
<p class="cap-rotulo">Livro Digital Acessível · protótipo</p>
<h1 id="capa-h1" tabindex="-1">{esc(LIVRO["titulo"])}</h1>
<p class="cap-subtitulo">{esc(LIVRO["subtitulo"])}</p>
<p class="autoria">{esc(LIVRO["autoria"])}</p>
<div class="continuar" data-continuar hidden>
<p class="continuar-rotulo">Você parou em</p>
<a class="botao botao-primario" href="#capa" data-continuar-link>{IC["livro"]}<span data-continuar-texto></span></a>
</div>
<p data-comecar><a class="botao botao-primario" href="#cap-1">{IC["livro"]}<span>Começar a ler</span></a></p>
<h2>Apresentação</h2>
<p>{esc(LIVRO["apresentacao"])}</p>
<h2 id="capa-sumario">Sumário</h2>
<nav aria-labelledby="capa-sumario">{sumario_capa()}</nav>
<p class="sobre-prototipo"><a href="index.html">Sobre estes protótipos e o que testar</a></p>
</div>
</section>"""


def busca_html():
    return f"""<section data-pagina id="busca" data-titulo="Buscar no livro" aria-labelledby="busca-h1" hidden>
<div class="texto">
<h1 id="busca-h1" tabindex="-1">Buscar no livro</h1>
<form class="busca-form" role="search" aria-label="Busca no livro" data-form-busca>
<label for="busca-campo">O que você procura?</label>
<div class="busca-linha"><input id="busca-campo" type="search" name="q" autocomplete="off" spellcheck="false">
<button type="submit" class="botao botao-primario">{IC["busca"]}<span>Buscar</span></button></div>
<p class="dica">Pode digitar sem acento. Se a palavra estiver escrita de outro jeito, o livro procura a forma mais parecida.</p>
</form>
<p class="busca-estado" role="status" data-busca-estado></p>
<div class="busca-sugestoes" data-busca-sugestoes></div>
<ol class="busca-resultados" data-busca-resultados></ol>
<p data-voltar-leitura hidden><a class="botao" href="#capa">{IC["voltar"]}<span>Voltar para onde eu estava</span></a></p>
</div>
</section>"""


def navegador_busca_html():
    return f"""<div class="navegador-busca" role="region" aria-label="Termo buscado no texto" data-navegador data-fixo="base" hidden>
<p class="nav-busca-estado" role="status" data-nav-estado></p>
<div class="nav-busca-botoes">
<button type="button" class="botao" data-nav="anterior">{IC["anterior"]}<span>Anterior</span></button>
<button type="button" class="botao" data-nav="proxima">{IC["proximo"]}<span>Próxima</span></button>
<button type="button" class="botao" data-nav="voltar">{IC["voltar"]}<span>Voltar<span class="vh"> para onde eu estava</span></span></button>
<button type="button" class="botao" data-nav="limpar">{IC["fechar"]}<span>Fechar<span class="vh"> e tirar o destaque</span></span></button>
</div>
</div>"""


def pular_html():
    return '<a class="pular" href="#conteudo" data-pular>Pular para o conteúdo</a>'


def progresso_html():
    return '<div class="progresso" aria-hidden="true"><span data-progresso></span></div>'


# ---------------------------------------------------------------- candidato 1
def c1():
    cab = f"""<header class="cabecalho" data-fixo="topo">
<div class="cab-linha">
<button type="button" class="botao-cab" data-abrir="dlg-sumario" aria-haspopup="dialog">{IC["sumario"]}<span>Sumário</span></button>
<a class="cab-titulo" href="#capa">{esc(LIVRO["titulo"])}</a>
<div class="cab-acoes">
<a class="botao-cab" href="#busca" data-nav-pagina="busca">{IC["busca"]}<span>Buscar</span></a>
<button type="button" class="botao-cab" data-abrir="dlg-ajustes" aria-haspopup="dialog">{IC["ajustes"]}<span>Ajustes</span></button>
</div>
</div>
{progresso_html()}
</header>"""
    dialogos = f"""<dialog id="dlg-sumario" class="gaveta gaveta-esq" aria-labelledby="dlg-sumario-t">
<div class="gaveta-topo"><h2 id="dlg-sumario-t">Sumário</h2>
<button type="button" class="botao" data-fechar>{IC["fechar"]}<span>Fechar</span></button></div>
<nav aria-labelledby="dlg-sumario-t">{sumario_acordeao("g")}</nav>
</dialog>
<dialog id="dlg-ajustes" class="gaveta gaveta-dir" aria-labelledby="dlg-ajustes-t">
<div class="gaveta-topo"><h2 id="dlg-ajustes-t">Ajustes</h2>
<button type="button" class="botao" data-fechar>{IC["fechar"]}<span>Fechar</span></button></div>
{previa_html("aj")}
{ajustes_html("aj")}
<p><button type="button" class="botao botao-primario" data-fechar>Pronto</button></p>
</dialog>
{boas_vindas_dialogo(passos_extra=False)}"""
    return cab, dialogos, "", ""


def boas_vindas_dialogo(passos_extra):
    total = 3 if passos_extra else 2
    # Candidato 1: o sumário nunca abre sozinho; o tour só o oferece.
    sumario_opcao = "" if passos_extra else (
        "<p>O livro abre direto no texto. O sumário fica fechado até você pedir: se quiser, veja agora.</p>"
        f'<p><button type="button" class="botao" data-bv-sumario>{IC["sumario"]}<span>Ver o sumário</span></button></p>')
    passo3 = ""
    if passos_extra:
        passo3 = f"""<div data-passo="3" hidden>
<h2 id="bv-t3" tabindex="-1">O sumário pode ficar aberto ou fechado</h2>
<p class="so-larga">Abrimos o sumário à esquerda do texto para você ver onde ele fica. Para ler com mais espaço,
use o botão <strong>Fechar sumário</strong>, no alto da coluna. Para abrir de novo, use <strong>Sumário</strong>, no topo.
O livro lembra a sua escolha.</p>
<p class="so-estreita">Nesta tela, o sumário fica guardado no botão <strong>Sumário</strong>, no topo. Ele abre por cima
do texto e fecha sozinho quando você escolhe um capítulo.</p>
</div>"""
    return f"""<dialog id="dlg-bv" class="janela" aria-labelledby="bv-t1" data-total="{total}">
<div class="janela-topo"><p class="passo" data-passo-texto>Passo 1 de {total}</p>
<button type="button" class="botao" data-fechar>{IC["fechar"]}<span>Fechar</span></button></div>
<div data-passo="1">
<h2 id="bv-t1" tabindex="-1">Boas-vindas! Ajuste o texto antes de começar</h2>
<p>Escolha o tamanho, o espaço entre as linhas e as cores. A prévia mostra um trecho do livro com a sua escolha.</p>
{previa_html("bv")}
{ajustes_html("bv", ("tamanho", "entrelinha", "tema"), completo=False)}
<p class="dica">Fonte, espaço entre letras e outras opções ficam em <strong>Ajustes</strong>.</p>
</div>
<div data-passo="2" hidden>
<h2 id="bv-t2" tabindex="-1">Onde ficam as ferramentas</h2>
<ul class="lista-ferramentas">
<li>{IC["sumario"]}<span><strong>Sumário</strong>: capítulos e seções do livro.</span></li>
<li>{IC["busca"]}<span><strong>Buscar</strong>: encontra palavras, mesmo sem acento ou com erro de digitação.</span></li>
<li>{IC["ajustes"]}<span><strong>Ajustes</strong>: tamanho, fonte, espaços e cores. Tem o botão Voltar ao padrão.</span></li>
<li>{IC["ouvir"]}<span><strong>Ouvir</strong>: no início de cada capítulo. Só começa quando você apertar.</span></li>
</ul>
{sumario_opcao}
<p>Quando você voltar, o livro oferece continuar de onde parou. Para ver estas boas-vindas de novo, use
<strong>Ajustes</strong> e depois <strong>Rever as boas-vindas</strong>.</p>
</div>
{passo3}
<div class="janela-acoes">
<button type="button" class="botao" data-bv="voltar" hidden>{IC["anterior"]}<span>Voltar</span></button>
<button type="button" class="botao botao-primario" data-bv="avancar"><span>Continuar</span>{IC["proximo"]}</button>
</div>
</dialog>"""


# ---------------------------------------------------------------- candidato 2
def c2():
    cab = f"""<header class="cabecalho" data-fixo="topo">
<div class="cab-linha">
<button type="button" class="botao-cab" data-alternar-sumario aria-expanded="false" aria-controls="coluna-sumario">{IC["sumario"]}<span>Sumário</span></button>
<a class="cab-titulo" href="#capa">{esc(LIVRO["titulo"])}</a>
<form class="busca-cab so-larga" role="search" aria-label="Busca rápida" data-form-busca>
<label for="busca-cab">Buscar no livro</label>
<input id="busca-cab" type="search" name="q" autocomplete="off" spellcheck="false">
<button type="submit" class="botao">{IC["busca"]}<span>Buscar</span></button>
</form>
<div class="cab-acoes">
<a class="botao-cab so-estreita" href="#busca" data-nav-pagina="busca">{IC["busca"]}<span>Buscar</span></a>
<button type="button" class="botao-cab" data-alternar-ajustes aria-expanded="false" aria-controls="painel-ajustes">{IC["ajustes"]}<span>Ajustes</span></button>
</div>
</div>
{progresso_html()}
</header>"""
    antes = f"""<nav id="coluna-sumario" class="coluna-sumario so-larga" aria-labelledby="coluna-sumario-t" hidden>
<div class="coluna-topo"><h2 id="coluna-sumario-t">Sumário</h2>
<button type="button" class="botao" data-fechar-sumario>{IC["fechar"]}<span>Fechar sumário</span></button></div>
{sumario_acordeao("c")}
</nav>
<aside id="painel-ajustes" class="painel-ajustes" aria-labelledby="painel-ajustes-t" hidden>
<div class="coluna-topo"><h2 id="painel-ajustes-t" tabindex="-1">Ajustes</h2>
<button type="button" class="botao" data-fechar-ajustes>{IC["fechar"]}<span>Fechar ajustes</span></button></div>
<p class="dica so-larga">O texto ao lado muda na hora: ele é a prévia.</p>
{previa_html("pa", "so-estreita")}
{ajustes_html("pa")}
</aside>"""
    dialogos = f"""<dialog id="dlg-sumario" class="gaveta gaveta-esq" aria-labelledby="dlg-sumario-t">
<div class="gaveta-topo"><h2 id="dlg-sumario-t">Sumário</h2>
<button type="button" class="botao" data-fechar>{IC["fechar"]}<span>Fechar</span></button></div>
<nav aria-labelledby="dlg-sumario-t">{sumario_acordeao("g")}</nav>
</dialog>
{boas_vindas_dialogo(passos_extra=True)}"""
    return cab, dialogos, antes, ""


# ---------------------------------------------------------------- candidato 3
def c3():
    cab = f"""<header class="cabecalho" data-fixo="topo">
<div class="cab-linha">
<a class="cab-titulo" href="#capa">{esc(LIVRO["titulo"])}</a>
<nav class="cab-nav so-larga" aria-label="Ferramentas do livro">
<a class="botao-cab" href="#sumario" data-nav-pagina="sumario">{IC["sumario"]}<span>Sumário</span></a>
<a class="botao-cab" href="#busca" data-nav-pagina="busca">{IC["busca"]}<span>Buscar</span></a>
<a class="botao-cab" href="#ajustes" data-nav-pagina="ajustes">{IC["ajustes"]}<span>Ajustes</span></a>
</nav>
</div>
{progresso_html()}
</header>"""
    paginas = f"""<section data-pagina id="boas-vindas" data-titulo="Boas-vindas" aria-labelledby="bv-h1" hidden>
<div class="texto">
<h1 id="bv-h1" tabindex="-1">Boas-vindas! Como você prefere ler?</h1>
<p>Escolha do seu jeito. A prévia mostra um trecho do livro com a sua escolha, e tudo pode ser mudado depois em
<strong>Ajustes</strong>.</p>
<div class="ajustes-com-previa">
{previa_html("bv")}
{ajustes_html("bv", ("tamanho", "fonte", "entrelinha", "tema"), completo=False)}
</div>
<h2>Gosta de ouvir enquanto lê?</h2>
<p>Cada capítulo começa com um tocador. A leitura só começa quando você apertar <strong>Ouvir</strong>, e a palavra lida
aparece realçada. No celular, o botão Ouvir também fica na barra de baixo.</p>
<h2>Nada cobre o texto</h2>
<p>Sumário, busca e ajustes abrem como páginas. Em cada uma há um botão para voltar exatamente ao ponto em que você estava.</p>
<p><a class="botao botao-primario" href="#capa" data-concluir-bv>{IC["livro"]}<span>Começar a ler</span></a></p>
</div>
</section>
<section data-pagina id="sumario" data-titulo="Sumário" aria-labelledby="sumario-h1" hidden>
<div class="texto">
<h1 id="sumario-h1" tabindex="-1">Sumário</h1>
<p data-voltar-leitura hidden><a class="botao" href="#capa">{IC["voltar"]}<span>Voltar para a leitura</span></a></p>
<nav aria-labelledby="sumario-h1">{sumario_acordeao("p")}</nav>
</div>
</section>
<section data-pagina id="ajustes" data-titulo="Ajustes" aria-labelledby="ajustes-h1" hidden>
<div class="texto texto-largo">
<h1 id="ajustes-h1" tabindex="-1">Ajustes</h1>
<p data-voltar-leitura hidden><a class="botao botao-primario" href="#capa">{IC["voltar"]}<span>Voltar para a leitura</span></a></p>
<div class="ajustes-com-previa">
{previa_html("aj")}
{ajustes_html("aj")}
</div>
</div>
</section>"""
    base = f"""<nav class="barra-base so-estreita" aria-label="Ferramentas do livro" data-fixo="base">
<a href="#sumario" data-nav-pagina="sumario">{IC["sumario"]}<span>Sumário</span></a>
<a href="#busca" data-nav-pagina="busca">{IC["busca"]}<span>Buscar</span></a>
<button type="button" data-ouvir-barra aria-disabled="true">{IC["ouvir"]}<span data-ouvir-rotulo>Ouvir</span></button>
<a href="#ajustes" data-nav-pagina="ajustes">{IC["ajustes"]}<span>Ajustes</span></a>
</nav>"""
    return cab, "", "", (paginas, base)


# ---------------------------------------------------------------- montagem
def pagina_candidato(n):
    info = CANDIDATOS[n]
    cab, dialogos, antes, extra = {1: c1, 2: c2, 3: c3}[n]()
    paginas_extra, base = extra if extra else ("", "")
    caps = []
    for i, cap in enumerate(CAPITULOS):
        caps.append(capitulo_html(cap, CAPITULOS[i - 1] if i else None,
                                  CAPITULOS[i + 1] if i + 1 < len(CAPITULOS) else None))
    titulo = f"Candidato {n} · {info['nome']} – {LIVRO['titulo']}"
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{esc(titulo)}</title>
<meta name="claude:search" content="Protótipo do Livro Digital Acessível, candidato {n}: {esc(info['nome'])}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTES}">
<link rel="stylesheet" href="comum/lda.css">
<script src="comum/inicio.js"></script>
</head>
<body class="c{n}" data-candidato="{n}" data-livro="{esc(LIVRO['titulo'])}">
{pular_html()}
{cab}
<div class="layout">
{antes}
<main id="conteudo" tabindex="-1">
{capa_html()}
{"".join(caps)}
{busca_html()}
{paginas_extra}
</main>
</div>
{navegador_busca_html()}
{base}
{dialogos}
{glossario_html()}
<script src="comum/lda.js"></script>
</body>
</html>
"""


def hub():
    cards = []
    for n, info in CANDIDATOS.items():
        cards.append(f"""<li class="cartao">
<h3><a href="candidato-{n}.html">Candidato {n}: {esc(info['nome'])}</a></h3>
<p class="cartao-base">Parte do {info['base']} do estudo anterior.</p>
<p>{esc(info['resumo'])}</p>
</li>""")
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Livro Digital Acessível – três protótipos candidatos</title>
<meta name="claude:search" content="Protótipos navegáveis do Livro Digital Acessível: três candidatos para teste com pessoas">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTES}">
<link rel="stylesheet" href="comum/lda.css">
<script src="comum/inicio.js"></script>
</head>
<body class="hub" data-candidato="hub">
<main id="conteudo" class="texto texto-largo">
<p class="cap-rotulo">Livro Digital Acessível · LDI / Sead – Ufes · dezembro de 2026</p>
<h1>Três protótipos candidatos</h1>
<p>Os três protótipos têm o mesmo livro de exemplo, as mesmas regras de texto e os mesmos recursos. O que muda é
<strong>como a pessoa chega às ferramentas</strong>: sumário, busca e ajustes. É isso que os testes com pessoas devem
comparar.</p>
<p><strong>Situação em 22/12/2026:</strong> o candidato 1 foi escolhido como base e é o que segue em desenvolvimento.
Os outros dois ficam aqui para comparação.</p>
<h2>Abrir um protótipo</h2>
<ul class="cartoes">{"".join(cards)}</ul>

<h2>O que os três têm em comum</h2>
<ul>
<li><strong>Texto no padrão da WCAG 2.2, sem ninguém precisar ajustar:</strong> letra de 18 px, espaço entre linhas de
1,6, espaço maior entre parágrafos, em média 66 caracteres por linha (nunca mais de 80), alinhado à esquerda e
contraste de pelo menos 7:1. No celular em pé, a linha usa a largura da tela.</li>
<li><strong>Ajustes:</strong> tamanho de 100% a 200%, três fontes (Atkinson Hyperlegible, Arial e Literata), espaço
entre linhas e entre letras e palavras, cores (igual ao aparelho, claro, escuro profundo e alto contraste) e
<strong>Voltar ao padrão</strong>, com opção de desfazer. Em <strong>Mais ajustes</strong>, texto justificado com
hifenização, para teste. Não há mais o botão que juntava animações e cores.</li>
<li><strong>Celular, tablet e computador, em pé ou deitado:</strong> o arranjo muda com a largura, a altura e o tamanho
da letra, sem rolagem lateral. Ao girar o aparelho, o trecho que a pessoa lia continua na tela.</li>
<li><strong>Regra 0:</strong> barras fixas só ficam fixas enquanto ocupam até 25% da altura da tela. A linha fina de
progresso abaixo do topo continua.</li>
<li><strong>Ouvir:</strong> um tocador no início de cada capítulo. Só começa quando a pessoa aperta, realça a frase e a
palavra lida, tem velocidade e escolha de voz, e não anuncia nada para não competir com leitores de tela.</li>
<li><strong>Busca que acolhe erros:</strong> ignora acentos, sugere a palavra mais parecida, leva ao trecho, destaca
o termo, passa de uma ocorrência para outra e volta para onde a pessoa estava.</li>
<li><strong>Continuar de onde parou:</strong> a capa mostra o ponto em que a pessoa parou de ler.</li>
<li><strong>Glossário com Libras:</strong> os termos sublinhados abrem a definição e a opção de ver só aquele termo no
VLibras (simulado).</li>
<li><strong>Imagens com fundo próprio:</strong> a figura tem fundo branco definido na criação, continua legível em
qualquer tema e cresce junto com o texto.</li>
<li><strong>Sumário completo na capa.</strong> Fora dela, o sumário começa fechado e abre um capítulo por vez.</li>
<li><strong>Pular para o conteúdo:</strong> só aparece quando recebe o foco pelo teclado.</li>
</ul>

<h2>Tarefas sugeridas para o teste</h2>
<ol>
<li>Deixe o texto confortável para você ler. Depois, volte ao padrão.</li>
<li>Vá ao Capítulo 2, seção "Contraste e temas".</li>
<li>Ouça o começo do Capítulo 2 e pause a leitura.</li>
<li>Busque a palavra "aprendisagem", escrita assim mesmo. Veja os trechos e volte para onde estava.</li>
<li>Descubra o que quer dizer "assíncrono" e onde estaria a opção em Libras.</li>
<li>Feche o protótipo, abra de novo e continue de onde parou.</li>
</ol>

<h2>Limites destes protótipos</h2>
<ul>
<li>O VLibras não é carregado: a caixa só mostra onde ele apareceria.</li>
<li>A voz da leitura é a do navegador ou do sistema. No Chrome, as vozes "Google" on-line não informam qual palavra
está sendo lida: nesse caso só a frase é realçada. Vozes instaladas no aparelho (por exemplo, Microsoft Maria no
Windows ou Luciana no Mac) realçam a palavra.</li>
<li>A hifenização depende do navegador ter o dicionário de português. Confira no Chrome antes do teste.</li>
<li>O texto do livro é de exemplo. Os protótipos não substituem testes no livro real com leitores de tela.</li>
<li>Cada protótipo guarda ajustes e posição de leitura neste navegador. Antes de cada participante, use o botão abaixo.</li>
</ul>
<p><button type="button" class="botao" data-limpar-tudo>{IC["voltar"]}<span>Apagar ajustes e posição dos três protótipos</span></button></p>
<p role="status" data-limpar-aviso></p>
</main>
<script src="comum/lda.js"></script>
</body>
</html>
"""


def main():
    (SAIDA / "index.html").write_text(hub(), encoding="utf-8")
    for n in CANDIDATOS:
        (SAIDA / f"candidato-{n}.html").write_text(pagina_candidato(n), encoding="utf-8")
    print("Gerados: index.html, candidato-1.html, candidato-2.html, candidato-3.html")


if __name__ == "__main__":
    main()
