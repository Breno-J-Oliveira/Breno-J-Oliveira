// Paleta e utilitários sem dependências (usados também pelos scripts que rodam no GitHub Actions).
export const C = {
  // Paleta principal: roxos profundos com azul e rosa
  space: "#13002A",
  darkness: "#2A0245",
  christalle: "#3A1E67", // bordas e detalhes
  blue: "#38518E",
  pink: "#E65A98",
  vanity: "#5491B3",
  cerise: "#D3197E",
  // Variações derivadas (contraste e brilho)
  panel: "#1B0538",
  panelHi: "#2A0245",
  line: "#4B2E83",
  text: "#F4F2FA",
  muted: "#C3B6E6",
  dim: "#9D8FC4",
  blueSoft: "#8FA8F0",
  vanitySoft: "#7DB8D8",
  lilac: "#B79CFF",
  pinkSoft: "#F29AC0",
};

export const SANS = "Inter, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
export const MONO = "'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace";

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);

export const reducedMotion = `@media (prefers-reduced-motion: reduce){*{animation:none!important}}`;
