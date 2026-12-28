// Biblioteca de design compartilhada pelos geradores de SVG do perfil.
// Paleta oficial (imagem de referência) + variações de legibilidade.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

import { C, SANS, MONO, esc, reducedMotion } from "./palette.mjs";
export { C, SANS, MONO, esc, reducedMotion };

// Estimativa conservadora da largura do texto (fontes sem serifa).
export function textWidth(str, size, weight = 400) {
  let w = 0;
  for (const ch of String(str)) {
    if ("iljtfI.,:;|'!()[]1 ".includes(ch)) w += 0.34;
    else if ("mwMW@%".includes(ch)) w += 0.92;
    else if (ch >= "A" && ch <= "Z") w += 0.68;
    else if (ch >= "0" && ch <= "9") w += 0.6;
    else w += 0.58;
  }
  return w * size * (weight >= 700 ? 1.06 : weight >= 600 ? 1.03 : 1);
}

export function wrapText(str, size, maxWidth, weight = 400) {
  const words = String(str).split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (textWidth(test, size, weight) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// ----- Ícones -----
const simple = require("simple-icons");
export function brandPath(key) {
  if (!key) return null;
  const icon = simple[key];
  return icon ? icon.path : null;
}

export function lucide(name, { x = 0, y = 0, size = 24, color = "currentColor", stroke = 2 } = {}) {
  const file = require.resolve(`lucide-static/icons/${name}.svg`);
  const inner = readFileSync(file, "utf8").replace(/<!--[\s\S]*?-->/g, "").replace(/<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const k = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
}

// ----- Temas (apenas o cabeçalho tem versão clara e escura) -----
export const themes = {
  dark: {
    bg1: "#13002A",
    bg2: "#1E0640",
    border1: "#3A1E67",
    border2: "#38518E",
    border3: "#E65A98",
    text: "#F6F2FF",
    textGrad: ["#FFFFFF", "#CDBDFF"],
    sub: "#DDD1FF",
    muted: "#B5A7DA",
    focus: "#F29AC0",
    chipFill: "#241046",
    chipStroke: "#5A3A9A",
    chipText: "#F1ECFF",
    accentA: "#7FA6FF",
    accentB: "#E65A98",
    dot: "#9A82D6",
    blobA: "#38518E",
    blobB: "#D3197E",
    blobC: "#3A1E67",
    blobOp: [0.6, 0.38, 0.55],
    pillFill: "#2A0F4C",
    pillText: "#F1ECFF",
    ring: ["#E65A98", "#7FA6FF"],
    emblemFill: ["#2A0245", "#13002A"],
    emblemText: "#F6F2FF",
    grid: "#3A1E67",
  },
  light: {
    bg1: "#F7F2FF",
    bg2: "#E9E1FB",
    border1: "#C9B8F0",
    border2: "#8FA8D8",
    border3: "#E65A98",
    text: "#13002A",
    textGrad: ["#13002A", "#3A1E67"],
    sub: "#2A0F54",
    muted: "#4D3B7D",
    focus: "#B0125F",
    chipFill: "#FFFFFF",
    chipStroke: "#B9A6E6",
    chipText: "#1E0A3C",
    accentA: "#38518E",
    accentB: "#D3197E",
    dot: "#7A5FC0",
    blobA: "#8FA8F0",
    blobB: "#F29AC0",
    blobC: "#C9B8F0",
    blobOp: [0.55, 0.45, 0.6],
    pillFill: "#FFFFFF",
    pillText: "#1E0A3C",
    ring: ["#D3197E", "#38518E"],
    emblemFill: ["#FFFFFF", "#EDE6FB"],
    emblemText: "#2A0245",
    grid: "#C9B8F0",
  },
};

// ----- Chips de tecnologia -----
// Retorna { w, h, inner } para uso dentro de outro SVG ou como arquivo próprio.
export function chipParts({ label, brand, accent, h = 34, fs = 14, hl = false, fill, stroke, textColor, id = "c" }) {
  const path = brandPath(brand);
  const is = Math.round(h * 0.47);
  const padL = Math.round(h * 0.42);
  const gap = Math.round(h * 0.24);
  const tw = textWidth(label, fs, 500);
  const w = Math.ceil(padL + is + gap + tw + padL * 0.9);
  const rx = Math.round(h * 0.28);
  const iy = (h - is) / 2;
  const mark = path
    ? `<g transform="translate(${padL} ${iy}) scale(${is / 24})"><path d="${path}" fill="${accent}"/></g>`
    : `<rect x="${padL + (is - 7) / 2}" y="${h / 2 - 3.5}" width="7" height="7" rx="2" fill="${accent}" transform="rotate(45 ${padL + is / 2} ${h / 2})"/>`;
  const strokeAttr = hl ? C.pink : stroke;
  const defs = "";
  const inner = `<defs>${defs}</defs>
<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="${rx}" fill="${fill}" stroke="${strokeAttr}" stroke-width="1"/>
${mark}
<text x="${padL + is + gap}" y="${h / 2 + fs * 0.35}" font-family="${SANS}" font-size="${fs}" font-weight="500" fill="${textColor}">${esc(label)}</text>`;
  return { w, h, inner };
}

export function chipSvg(opts) {
  const { w, h, inner } = chipParts({
    fill: C.space,
    stroke: C.line,
    textColor: C.text,
    ...opts,
  });
  return {
    w,
    h,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label)}">
<title>${esc(opts.label)}</title>
${inner}
</svg>
`,
  };
}

export const slug = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\+\+/g, "pp")
    .replace(/#/g, "sharp")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
