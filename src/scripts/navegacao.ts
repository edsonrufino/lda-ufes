/**
 * Gestão de foco em âncoras (WCAG 2.4.3): ao seguir um link para uma seção
 * (#id), o foco vai para o título de destino, e não fica no link do sumário.
 */
function focarDestino(hash: string) {
  if (!hash || hash === "#") return;
  const alvo = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!alvo) return;
  if (!alvo.hasAttribute("tabindex")) alvo.setAttribute("tabindex", "-1");
  alvo.focus({ preventScroll: true });
  alvo.scrollIntoView({ block: "start" });
}

export function iniciarNavegacao() {
  if (location.hash) focarDestino(location.hash);
  document.addEventListener("click", (e) => {
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href*='#']");
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const destino = new URL(link.href, location.href);
    if (destino.pathname.replace(/\/$/, "") !== location.pathname.replace(/\/$/, "") || !destino.hash) return;
    e.preventDefault();
    history.pushState(null, "", destino.hash);
    focarDestino(destino.hash);
  });
  addEventListener("popstate", () => focarDestino(location.hash));
}
