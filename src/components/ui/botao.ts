/**
 * Classes dos botões (equivalente ao componente Button do projeto original).
 * Alturas com min-h: o texto não é cortado quando o leitor aumenta a fonte.
 */
const base =
  "inline-flex items-center justify-center rounded-xl text-sm font-bold transition-colors cursor-pointer border-3 gap-2 w-fit disabled:cursor-not-allowed disabled:opacity-50";

const variantes = {
  primary: "border-transparent bg-primary text-on-primary hover:bg-primary/90",
  secondary:
    "bg-theme-background text-secondary border-secondary hover:bg-secondary hover:text-on-secondary disabled:hover:bg-theme-background disabled:hover:text-secondary",
  ghost: "border-transparent hover:bg-primary/10",
  link: "border-transparent underline-offset-4 underline lg:no-underline lg:hover:underline",
} as const;

const tamanhos = {
  default: "min-h-11 px-4 py-2 lg:min-h-12",
  sm: "min-h-9 rounded-md px-3",
  icon: "size-11 lg:size-12",
} as const;

export type Variante = keyof typeof variantes;
export type Tamanho = keyof typeof tamanhos;

export function botao({
  variante = "primary",
  tamanho = "default",
  maiusculas = true,
}: { variante?: Variante; tamanho?: Tamanho; maiusculas?: boolean } = {}): string {
  return [base, variantes[variante], tamanhos[tamanho], maiusculas ? "uppercase" : ""].join(" ");
}
