// Paleta e utilitários sem dependências (usados também pelos scripts que rodam no GitHub Actions).
export const C = {
  // Paleta principal
  space: "#13002A", // Space Grey: fundo profundo
  darkness: "#2A0245", // Your Darkness: superfícies
  christalle: "#3A1E67", // bordas e detalhes
  blue: "#38518E", // Chinese Blue
  pink: "#E65A98", // Tutuji Pink
  vanity: "#5491B3", // Vanity
  cerise: "#D3197E", // Vivid Cerise
  // Variações derivadas (contraste e brilho)
  panel: "#1A0733",
  panelHi: "#240A44",
  line: "#4B2E83",
  text: "#F1ECFF",
  muted: "#BBAEDD",
  dim: "#8C7DB5",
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
