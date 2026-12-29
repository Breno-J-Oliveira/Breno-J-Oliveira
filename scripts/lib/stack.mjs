// Painéis da Tech Stack: todas as tecnologias visíveis, agrupadas por categoria.
import { C, SANS, MONO, esc, textWidth, brandPath } from "./design.mjs";

export function stackPanel({ title, categories, core }, narrow = false) {
  const W = narrow ? 600 : 1000;
  const pad = narrow ? 40 : 52;
  const labelW = narrow ? 0 : 218;
  const fs = narrow ? 19 : 14.5;
  const h = narrow ? 38 : 31;
  const gap = 8;
  const x0 = pad + labelW;
  const accents = [C.lilac, C.blueSoft, C.pinkSoft];
  let y = narrow ? 68 : 66;
  let body = `<text x="${pad}" y="${narrow ? 42 : 40}" font-family="${MONO}" font-size="${narrow ? 19 : 15}" font-weight="700" letter-spacing="2" fill="${C.text}">${esc(title)}</text>`;

  const nodes = [];
  categories.forEach((c, n) => {
    const items = c.items ?? c.groups.flatMap((g) => g.items);
    const color = accents[n % 3];
    body += `<rect x="${pad}" y="${y}" width="${W - pad * 2}" height="1" fill="${C.christalle}"/>`;
    y += 14;
    nodes.push([y + (narrow ? 15 : 15), color]);
    const label = `<text x="${pad}" y="${y + (narrow ? 22 : 21)}" font-family="${SANS}" font-size="${narrow ? 21 : 15}" font-weight="700" fill="${color}">${esc(c.short)} <tspan font-family="${MONO}" font-weight="400" fill="${C.dim}">${items.length}</tspan></text>`;
    body += label;
    if (narrow) y += 38;
    let x = x0;
    for (const it of items) {
      const path = brandPath(it.brand);
      const icon = path ? fs + 8 : 0;
      const w = Math.ceil(textWidth(it.label, fs, 600) + icon + 22);
      if (x + w > W - pad) { x = x0; y += h + gap; }
      const hot = core.has(it.label);
      body += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${hot ? "#3A1E67" : "#1F0340"}" stroke="${hot ? "#8B6CF0" : C.christalle}" stroke-width="1.25"/>`;
      if (path) body += `<g transform="translate(${x + 11} ${y + (h - fs) / 2}) scale(${fs / 24})"><path d="${path}" fill="${hot ? C.pinkSoft : C.muted}"/></g>`;
      body += `<text x="${x + 11 + icon}" y="${y + h / 2 + fs * 0.35}" font-family="${SANS}" font-size="${fs}" font-weight="${hot ? 700 : 500}" fill="${C.text}">${esc(it.label)}</text>`;
      x += w + gap;
    }
    y += h + 14;
  });
  let H = y + 8;
  if (categories.some((c) => (c.items ?? []).some((i) => core.has(i.label)))) {
    body += `<rect x="${pad}" y="${H - 2}" width="16" height="16" rx="4" fill="#3A1E67" stroke="#8B6CF0"/><text x="${pad + 26}" y="${H + 11}" font-family="${SANS}" font-size="${narrow ? 17 : 13}" fill="${C.muted}">Usada nos projetos em destaque</text>`;
    H += 34;
  }
  const sx = narrow ? 20 : 26;
  if (nodes.length > 1) {
    const d = `M${sx} ${nodes[0][0]}V${nodes.at(-1)[0]}`;
    body += `<style>.s{stroke-dasharray:8 92;animation:s 9s linear infinite}@keyframes s{to{stroke-dashoffset:-100}}@media (prefers-reduced-motion: reduce){.s{animation:none}}</style>
<path d="${d}" stroke="${C.christalle}" stroke-width="2"/><path class="s" d="${d}" pathLength="100" stroke="${C.pink}" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  body += nodes.map(([ny, color]) => `<circle cx="${sx}" cy="${ny}" r="5" fill="${C.space}" stroke="${color}" stroke-width="2.5"/>`).join("");
  const desc = categories.map((c) => `${c.title}: ${(c.items ?? c.groups.flatMap((g) => g.items)).map((i) => i.label).join(", ")}`).join(". ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="20" fill="${C.space}" stroke="${C.christalle}" stroke-width="1.5"/>
${body}
</svg>
`;
}
