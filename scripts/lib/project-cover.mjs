// Capas dos projetos: versão larga (imagem ao lado do texto) e estreita (imagem no topo).
import { readFileSync } from "node:fs";
import { C, SANS, MONO, esc, textWidth, wrapText, reducedMotion } from "./design.mjs";

function dataUri(file) {
  const buf = readFileSync(file);
  const type = file.endsWith(".svg") ? "image/svg+xml" : "image/jpeg";
  return `data:${type};base64,${buf.toString("base64")}`;
}

function pill(x, y, text, { accent, dot = false, filled = false, fs = 15 }) {
  const w = Math.ceil(textWidth(text, fs, 600) + (dot ? 46 : 32));
  const h = 32;
  const fill = "none";
  const tc = filled ? "#13002A" : C.text;
  
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${fill}" stroke="${C.christalle}" stroke-width="1.25"/>`;
  if (dot) out += `<circle cx="${x + 19}" cy="${y + h / 2}" r="4.5" fill="${accent}"/>`;
  out += `<text x="${x + (dot ? 33 : 16)}" y="${y + 21.5}" font-family="${SANS}" font-size="${fs}" font-weight="600" fill="${tc}">${esc(text)}</text>`;
  return { svg: out, w };
}

export function cover(p, narrow = false) {
  const img = dataUri(p.image);
  const imgW = narrow ? 592 : 548;
  const imgH = Math.round(imgW / (1120 / 650));
  const W = narrow ? 640 : 1100;
  const pad = narrow ? 24 : 32;

  const nameSize = narrow ? 52 : 58;
  const descSize = narrow ? 21 : 20;
  const textX = narrow ? pad : pad + imgW + 44;
  const textW = narrow ? W - pad * 2 : W - textX - pad;
  const lines = wrapText(p.desc, descSize, textW - 6, 500);
  const lh = descSize * 1.5;

  let H;
  let ix, iy, ty;
  if (narrow) {
    ix = pad; iy = pad;
    ty = iy + imgH + 40;
    H = Math.ceil(ty + 22 + nameSize + 28 + lines.length * lh + 20 + 32 + pad);
  } else {
    const textH = 22 + 16 + nameSize + 28 + lines.length * lh + 22 + 32;
    H = Math.max(imgH + pad * 2, Math.ceil(textH + pad * 2));
    ix = pad; iy = Math.round((H - imgH) / 2);
    ty = Math.round((H - textH) / 2);
  }

  let y = ty;
  let body = `<text x="${textX}" y="${y + 14}" font-family="${MONO}" font-size="15" letter-spacing="2" fill="${C.blueSoft}">${p.n} · PROJETO</text>`;
  y += 22 + (narrow ? 0 : 16);
  y += nameSize - 8;
  body += `<text x="${textX}" y="${y}" font-family="${SANS}" font-size="${nameSize}" font-weight="800" letter-spacing="-1.2" fill="${C.text}">${esc(p.name)}</text>`;
  y += 38;
  lines.forEach((l, i) => {
    body += `<text x="${textX}" y="${y + i * lh}" font-family="${SANS}" font-size="${descSize}" font-weight="500" fill="${C.muted}">${esc(l)}</text>`;
  });
  y += (lines.length - 1) * lh + 28;
  const p1 = pill(textX, y, p.kind, { accent: p.accent });
  body += p1.svg;
  const p2 = pill(textX + p1.w + 10, y, p.status, { accent: p.accent, dot: true });
  // Em telas estreitas, a segunda pílula quebra de linha se não couber.
  if (textX + p1.w + 10 + p2.w > W - pad) {
    const alt = pill(textX, y + 42, p.status, { accent: p.accent, dot: true });
    body += alt.svg;
    H += 42;
  } else body += p2.svg;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">${esc(p.name)}</title>
<desc id="d">${esc(`${p.name}. ${p.desc} ${p.kind}. ${p.status}.`)}</desc>
<defs>
  <clipPath id="frame"><rect x="${ix}" y="${iy}" width="${imgW}" height="${imgH}" rx="12"/></clipPath>
</defs>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="20" fill="${C.space}" stroke="${C.christalle}" stroke-width="1.5"/>
<rect x="${ix}" y="${iy}" width="${imgW}" height="${imgH}" rx="12" fill="#08090c"/>
<image href="${img}" x="${ix}" y="${iy}" width="${imgW}" height="${imgH}" preserveAspectRatio="xMidYMid meet" clip-path="url(#frame)"/>
<rect x="${ix + 0.5}" y="${iy + 0.5}" width="${imgW - 1}" height="${imgH - 1}" rx="11.5" fill="none" stroke="${C.christalle}" stroke-width="1.25"/>
${body}
</svg>
`;
}
