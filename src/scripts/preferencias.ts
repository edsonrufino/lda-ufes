/**
 * Preferências de leitura: leitura, gravação e aplicação na página,
 * e ligação com os controles do painel "Ajustes de leitura" e do tutorial.
 * O script em <head> (layouts/Base.astro) aplica as mesmas preferências antes da
 * primeira pintura, para não haver "piscar" de tema.
 */

export const CHAVES = {
  tema: "lda:tema",
  fonte: "lda:fonte",
  letras: "lda:letras",
  linhas: "lda:linhas",
  semAnimacoes: "lda:sem-animacoes",
  semCores: "lda:sem-cores",
} as const;

export const TEMAS = ["light", "dark", "cream"] as const;
export const NOMES_TEMA: Record<string, string> = { light: "Claro", dark: "Escuro", cream: "Creme" };

type Escala = { valores: number[]; padrao: number; formatar: (v: number) => string; nome: string };

export const ESCALAS: Record<"fonte" | "letras" | "linhas", Escala> = {
  fonte: { valores: [12, 14, 16, 20, 24, 28, 32], padrao: 16, formatar: (v) => `${v} px`, nome: "Tamanho do texto" },
  letras: {
    valores: [0, 0.03, 0.06, 0.09, 0.12],
    padrao: 0,
    formatar: (v) => `${Math.round(v * 100)}%`,
    nome: "Espaçamento entre letras",
  },
  linhas: {
    valores: [1.5, 1.8, 2.2, 2.5, 2.8, 3],
    padrao: 1.5,
    formatar: (v) => `${Math.round(v * 100)}%`,
    nome: "Espaçamento entre linhas",
  },
};

function lerArmazenado(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function gravar(chave: string, valor: string) {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    /* navegação privada ou armazenamento bloqueado: a preferência vale só para esta página */
  }
}

export function lerPreferencias() {
  const numero = (chave: string, escala: Escala) => {
    const v = Number(lerArmazenado(chave));
    return escala.valores.includes(v) ? v : escala.padrao;
  };
  const tema = lerArmazenado(CHAVES.tema);
  const semAnimacoes = lerArmazenado(CHAVES.semAnimacoes);
  return {
    tema: (TEMAS as readonly string[]).includes(tema ?? "") ? (tema as string) : "light",
    fonte: numero(CHAVES.fonte, ESCALAS.fonte),
    letras: numero(CHAVES.letras, ESCALAS.letras),
    linhas: numero(CHAVES.linhas, ESCALAS.linhas),
    semAnimacoes:
      semAnimacoes === null ? matchMedia("(prefers-reduced-motion: reduce)").matches : semAnimacoes === "true",
    semCores: lerArmazenado(CHAVES.semCores) === "true",
  };
}

export type Preferencias = ReturnType<typeof lerPreferencias>;

export function aplicarPreferencias(p: Preferencias) {
  const html = document.documentElement;
  html.classList.remove(...TEMAS);
  html.classList.add(p.tema);
  html.classList.toggle("sem-animacoes", p.semAnimacoes);
  html.classList.toggle("sem-cores", p.semCores);
  html.style.setProperty("--lda-tamanho-fonte", `${p.fonte}px`);
  html.style.setProperty("--lda-espaco-letras", `${p.letras}em`);
  html.style.setProperty("--lda-altura-linha", String(p.linhas));
}

/** Grava só o que o leitor mudou (o resto continua seguindo o padrão ou o sistema). */
function salvar(mudanca: Partial<Preferencias>) {
  for (const [chave, valor] of Object.entries(mudanca)) {
    gravar(CHAVES[chave as keyof typeof CHAVES], String(valor));
  }
}

/** Atualiza todos os controles (painel e tutorial) para refletir as preferências. */
function sincronizar(p: Preferencias) {
  document.querySelectorAll<HTMLInputElement>("input[data-pref='tema']").forEach((r) => {
    r.checked = r.value === p.tema;
  });
  document.querySelectorAll<HTMLElement>("[data-nome-tema]").forEach((el) => {
    el.textContent = NOMES_TEMA[p.tema];
  });

  document.querySelectorAll<HTMLElement>("[data-ajuste]").forEach((grupo) => {
    const tipo = grupo.dataset.ajuste as keyof typeof ESCALAS;
    const escala = ESCALAS[tipo];
    const valor = p[tipo];
    const i = escala.valores.indexOf(valor);
    const botao = (acao: string) => grupo.querySelector<HTMLButtonElement>(`[data-acao='${acao}']`);
    botao("menos")!.disabled = i <= 0;
    botao("mais")!.disabled = i >= escala.valores.length - 1;
    botao("padrao")!.disabled = valor === escala.padrao;
    const barra = grupo.querySelector<HTMLElement>("[data-barra]");
    if (barra) barra.style.width = `${((i + 1) / escala.valores.length) * 100}%`;
    const status = grupo.querySelector<HTMLElement>("[data-status]");
    const texto = `${escala.formatar(valor)}${valor === escala.padrao ? " (valor recomendado)" : ""}`;
    if (status && status.textContent !== texto) status.textContent = texto;
  });

  document.querySelectorAll<HTMLElement>("[data-alternar]").forEach((sw) => {
    const chave = sw.dataset.alternar as "semAnimacoes" | "semCores";
    sw.setAttribute("aria-checked", String(p[chave]));
  });
}

let atual: Preferencias;

function atualizar(mudanca: Partial<Preferencias>) {
  atual = { ...atual, ...mudanca };
  aplicarPreferencias(atual);
  salvar(mudanca);
  sincronizar(atual);
  document.dispatchEvent(new CustomEvent("lda:preferencias", { detail: atual }));
}

export function iniciarPreferencias() {
  atual = lerPreferencias();
  aplicarPreferencias(atual);
  sincronizar(atual);

  document.addEventListener("change", (e) => {
    const alvo = e.target as HTMLInputElement;
    if (alvo.matches("input[data-pref='tema']") && alvo.checked) atualizar({ tema: alvo.value });
  });

  document.addEventListener("click", (e) => {
    const alvo = (e.target as HTMLElement).closest<HTMLElement>("[data-acao], [data-alternar]");
    if (!alvo) return;
    if (alvo.dataset.alternar) {
      const chave = alvo.dataset.alternar as "semAnimacoes" | "semCores";
      atualizar({ [chave]: !atual[chave] });
      return;
    }
    const grupo = alvo.closest<HTMLElement>("[data-ajuste]");
    if (!grupo) return;
    const tipo = grupo.dataset.ajuste as keyof typeof ESCALAS;
    const escala = ESCALAS[tipo];
    const i = escala.valores.indexOf(atual[tipo]);
    const novo =
      alvo.dataset.acao === "padrao"
        ? escala.padrao
        : escala.valores[Math.min(Math.max(i + (alvo.dataset.acao === "mais" ? 1 : -1), 0), escala.valores.length - 1)];
    atualizar({ [tipo]: novo });
  });

  // Acompanha a preferência do sistema enquanto o leitor não escolher
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (e) => {
    if (lerArmazenado(CHAVES.semAnimacoes) === null) atualizar({ semAnimacoes: e.matches });
  });
}
