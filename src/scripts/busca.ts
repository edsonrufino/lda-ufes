/**
 * Busca no livro (lado do navegador).
 * - Ignora acentos e maiúsculas ("sumario" encontra "Sumário").
 * - O termo é tratado como texto puro (antes, "(" quebrava a página).
 * - Quantidade de resultados anunciada em região viva (WCAG 4.1.3).
 */
type Entrada = { capitulo: string; secao?: string; href: string; texto: string };

const normalizar = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Trecho em torno do termo, com o termo marcado por <mark>. */
function trecho(texto: string, termo: string): DocumentFragment {
  const frag = document.createDocumentFragment();
  const base = normalizar(texto);
  const i = base.indexOf(normalizar(termo));
  const inicio = Math.max(0, i - 60);
  const fim = Math.min(texto.length, i + termo.length + 140);
  if (inicio > 0) frag.append("… ");
  frag.append(texto.slice(inicio, i));
  const mark = document.createElement("mark");
  mark.className = "bg-yellow-200 text-black font-bold";
  mark.textContent = texto.slice(i, i + termo.length);
  frag.append(mark, texto.slice(i + termo.length, fim));
  if (fim < texto.length) frag.append(" …");
  return frag;
}

export async function iniciarBusca() {
  const { indice: urlIndice, raiz } = (window as unknown as { __LDA_BUSCA__: { indice: string; raiz: string } }).__LDA_BUSCA__;
  const form = document.querySelector<HTMLFormElement>("[data-form-busca]")!;
  const campo = form.querySelector<HTMLInputElement>("input")!;
  const status = document.querySelector<HTMLElement>("[data-status-busca]")!;
  const lista = document.querySelector<HTMLOListElement>("[data-resultados]")!;
  const modelo = document.querySelector<HTMLTemplateElement>("[data-modelo-resultado]")!;

  status.textContent = "Carregando o índice de busca…";
  let indice: Entrada[] = [];
  try {
    indice = await (await fetch(urlIndice)).json();
  } catch {
    status.textContent = "Não foi possível carregar a busca. Tente recarregar a página.";
    return;
  }

  const buscar = (termo: string) => {
    lista.replaceChildren();
    const t = termo.trim();
    if (!t) {
      status.textContent = "Digite um termo para buscar no livro.";
      return;
    }
    const alvo = normalizar(t);
    const achados = indice.filter((e) => normalizar(`${e.secao ?? ""} ${e.texto}`).includes(alvo));
    for (const e of achados) {
      const item = modelo.content.cloneNode(true) as DocumentFragment;
      const link = item.querySelector<HTMLAnchorElement>("[data-link]")!;
      link.href = raiz.replace(/\/$/, "") + e.href;
      link.textContent = e.secao ? `${e.capitulo}: ${e.secao}` : e.capitulo;
      const p = item.querySelector<HTMLElement>("[data-trecho]")!;
      if (normalizar(e.texto).includes(alvo)) p.append(trecho(e.texto, t));
      else p.remove();
      lista.append(item);
    }
    status.textContent =
      achados.length === 0
        ? `Nenhum resultado encontrado para “${t}”.`
        : `${achados.length} ${achados.length === 1 ? "resultado encontrado" : "resultados encontrados"} para “${t}”.`;
  };

  let espera: number | undefined;
  campo.addEventListener("input", () => {
    clearTimeout(espera);
    espera = window.setTimeout(() => {
      const params = new URLSearchParams(location.search);
      if (campo.value.trim()) params.set("q", campo.value);
      else params.delete("q");
      history.replaceState(null, "", `${location.pathname}${params.size ? `?${params}` : ""}`);
      buscar(campo.value);
    }, 300);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    buscar(campo.value);
  });

  const inicial = new URLSearchParams(location.search).get("q") ?? "";
  campo.value = inicial;
  buscar(inicial);
}
