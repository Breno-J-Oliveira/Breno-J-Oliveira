// Card completo de cada projeto: imagem, resumo, contribuição, destaque técnico e tecnologias.
import { readFileSync } from "node:fs";
import { C, SANS, MONO, esc, textWidth, wrapText } from "./design.mjs";

function dataUri(file) {
  const type = file.endsWith(".svg") ? "image/svg+xml" : "image/jpeg";
  return `data:${type};base64,${readFileSync(file).toString("base64")}`;
}

const text = (x, y, value, size, fill, weight = 400, font = SANS, extra = "") =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}>${esc(value)}</text>`;

function paragraph(x, y, value, size, width, fill) {
  const lines = wrapText(value, size, width);
  const lh = size * 1.55;
  return { svg: lines.map((l, i) => text(x, y + i * lh, l, size, fill)).join(""), h: lines.length * lh };
}

// Fileira de etiquetas com quebra de linha. Retorna o y final.
function flow(x, y, items, { width, size, h, font = SANS, factor, dot }) {
  let cx = x, cy = y, svg = "";
  items.forEach((label, i) => {
    const w = Math.ceil((factor ? label.length * size * factor : textWidth(label, size, 600)) + 24 + (dot?.[i] ? 16 : 0));
    if (cx + w > x + width) { cx = x; cy += h + 8; }
    const off = dot?.[i] ? 16 : 0;
    svg += `<rect x="${cx}" y="${cy}" width="${w}" height="${h}" rx="8" fill="${C.darkness}" stroke="${C.christalle}" stroke-width="1.25"/>`;
    if (off) svg += `<circle cx="${cx + 15}" cy="${cy + h / 2}" r="4" fill="${dot[i]}"/>`;
    svg += text(cx + 12 + off, cy + h / 2 + size * 0.35, label, size, C.text, 500, font);
    cx += w + 8;
  });
  return { svg, end: cy + h };
}

export function cover(p, narrow = false) {
  const W = narrow ? 600 : 1000;
  const pad = narrow ? 22 : 28;
  const flip = !narrow && Number(p.n) % 2 === 0; // alterna o lado da imagem
  const imgW = narrow ? W - pad * 2 : 540;
  const imgH = Math.round(imgW / (1120 / 650));
  const ix = flip ? W - pad - imgW : pad;
  const tx = narrow ? pad : flip ? pad : pad + imgW + 30;
  const tw = narrow ? W - pad * 2 : W - pad * 2 - imgW - 30;

  let body = "";
  let y = narrow ? pad + imgH + 36 : pad + 20;
  body += text(tx, y, `${p.n} · PROJETO`, narrow ? 18 : 14, p.accent, 700, MONO, 'letter-spacing="2"');
  y += narrow ? 52 : 54;
  body += text(tx - 2, y, p.name, narrow ? 46 : 46, C.text, 800, SANS, 'letter-spacing="-1"');
  y += narrow ? 40 : 34;
  const desc = paragraph(tx, y, p.desc, narrow ? 21 : 17, tw - 6, C.muted);
  body += desc.svg;
  y += desc.h;
  const pills = flow(tx, y - 4, [p.kind, p.status], { width: tw, size: narrow ? 17 : 13, h: narrow ? 36 : 30, dot: [null, p.accent] });
  body += pills.svg;

  let top = narrow ? pills.end + 24 : Math.max(pad + imgH, pills.end) + 24;
  body += `<rect x="${pad}" y="${top}" width="${W - pad * 2}" height="1" fill="${C.christalle}"/>`;
  top += narrow ? 36 : 34;
  const colW = narrow ? W - pad * 2 : (W - pad * 2 - 36) / 2;
  const bs = narrow ? 21 : 17;
  let bottom = top;
  [["MINHA CONTRIBUIÇÃO", p.contribution], ["DESTAQUE TÉCNICO", p.highlight]].forEach(([label, value], i) => {
    const x = narrow ? pad : pad + i * (colW + 36);
    const sy = narrow && i ? bottom + 22 : top;
    body += text(x, sy, label, narrow ? 17 : 13, C.blueSoft, 700, MONO, 'letter-spacing="1.5"');
    const par = paragraph(x, sy + (narrow ? 34 : 29), value, bs, colW - 6, C.text);
    body += par.svg;
    bottom = Math.max(bottom, sy + (narrow ? 34 : 29) + par.h);
  });
  // Camadas do projeto: o mesmo fluxo interface → API → dados da abertura
  const ly = bottom + 14;
  const gapL = narrow ? 14 : 34;
  const lw = (W - pad * 2 - gapL * 2) / 3;
  const lh = narrow ? 68 : 56;
  ["Interface", "API", "Dados"].forEach((label, i) => {
    const x = pad + i * (lw + gapL);
    const used = p.layers[i];
    body += `<rect x="${x}" y="${ly}" width="${lw}" height="${lh}" rx="10" fill="${used ? C.darkness : "none"}" stroke="${used ? p.accent : C.christalle}" stroke-width="1.25" ${used ? "" : 'stroke-dasharray="4 5"'}/>`;
    body += text(x + 12, ly + (narrow ? 26 : 22), label, narrow ? 15 : 12, used ? C.muted : C.dim, 400, MONO);
    body += text(x + 12, ly + lh - (narrow ? 14 : 12), used ?? "—", narrow ? 20 : 17, used ? C.text : C.dim, 700);
    if (i < 2) {
      const d = `M${x + lw + 2} ${ly + lh / 2}h${gapL - 4}`;
      const on = used && p.layers[i + 1];
      body += `<path d="${d}" stroke="${on ? p.accent : C.christalle}" stroke-width="2"/>`;
      if (on) body += `<path class="sig" style="animation-delay:${i * 0.6}s" d="${d}" pathLength="100" stroke="${C.text}" stroke-width="4" stroke-linecap="round"/>`;
    }
  });
  bottom = ly + lh;
  const tech = flow(pad, bottom + 16, p.tech, { width: W - pad * 2, size: narrow ? 18 : 14, h: narrow ? 36 : 30, font: MONO, factor: 0.61 });
  body += tech.svg;
  const H = tech.end + pad;
  const iy = pad;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">${esc(p.name)}</title>
<style>.sig{stroke-dasharray:30 200;stroke-dashoffset:30;animation:sig 4s ease-in-out infinite}@keyframes sig{0%{stroke-dashoffset:30}50%,100%{stroke-dashoffset:-100}}@media (prefers-reduced-motion: reduce){.sig{display:none}}</style>
<desc id="d">${esc(`${p.desc} ${p.kind}. ${p.status}. Minha contribuição: ${p.contribution} Destaque técnico: ${p.highlight} Tecnologias: ${p.tech.join(", ")}.`)}</desc>
<defs><clipPath id="frame"><rect x="${ix}" y="${iy}" width="${imgW}" height="${imgH}" rx="12"/></clipPath></defs>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="20" fill="${C.space}" stroke="${C.christalle}" stroke-width="1.5"/>
<rect x="${pad}" y="0" width="56" height="3" fill="${p.accent}"/>
<rect x="${ix}" y="${iy}" width="${imgW}" height="${imgH}" rx="12" fill="#08090c"/>
<image href="${dataUri(p.image)}" x="${ix}" y="${iy}" width="${imgW}" height="${imgH}" preserveAspectRatio="xMidYMid meet" clip-path="url(#frame)"/>
<rect x="${ix + 0.5}" y="${iy + 0.5}" width="${imgW - 1}" height="${imgH - 1}" rx="11.5" fill="none" stroke="${C.christalle}" stroke-width="1.25"/>
${body}
${narrow ? "" : `<path d="M${flip ? ix : ix + imgW} ${iy + 16}h${flip ? -16 : 16}" stroke="${p.accent}" stroke-width="2"/><circle cx="${flip ? ix : ix + imgW}" cy="${iy + 16}" r="5" fill="${p.accent}"/>`}
</svg>
`;
}
