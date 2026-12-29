// Geradores de SVG do perfil: abertura, botões, títulos de seção e grade de diferenciais.
// Animações apenas em CSS, sobre um estado inicial já completo: sem elas nada some.
import { C, SANS, MONO, esc, textWidth, wrapText, lucide, brandPath, reducedMotion } from "./design.mjs";

const head = (w, h, title, desc = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>`;

const tone = (light) =>
  light
    ? { bg: "#FBFAFE", panel: "#FFFFFF", line: "#DCD6EC", ink: "#14101F", mute: "#56506C", blue: "#3550B5", violet: "#6A43C4", pink: "#B3135F", glow: 0.16 }
    : { bg: C.space, panel: "#1F0340", line: C.christalle, ink: C.text, mute: C.muted, blue: C.blueSoft, violet: C.lilac, pink: C.pinkSoft, glow: 0.3 };

const text = (x, y, value, { size, fill, weight = 400, font = SANS, extra = "" }) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}>${esc(value)}</text>`;

const rule = (x, y, w, color) => `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${color}"/>`;

// ---------------------------------------------------------------- Abertura
const HERO_CSS = `.flow{stroke-dasharray:4 8;animation:flow 1.6s linear infinite}
@keyframes flow{to{stroke-dashoffset:-24}}
.pkt{stroke-dasharray:10 90;animation:pkt 4.5s linear infinite}
@keyframes pkt{from{stroke-dashoffset:10}to{stroke-dashoffset:-90}}
.lit{opacity:0;animation:lit 4.5s ease-in-out infinite}
@keyframes lit{0%,40%,100%{opacity:0}15%{opacity:1}}
.boot{stroke-dasharray:100;animation:boot 2.2s ease-out both}
@keyframes boot{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.orbit{animation:orbit 14s linear infinite}
@keyframes orbit{to{stroke-dashoffset:-100}}
.glow{animation:glow 9s ease-in-out infinite alternate}
@keyframes glow{to{opacity:.45}}
.live{transform-box:fill-box;transform-origin:center;animation:live 3s ease-out infinite}
@keyframes live{0%{transform:scale(1);opacity:.55}100%{transform:scale(2.6);opacity:0}}
${reducedMotion}`;

// Cada camada traz a tecnologia e o seu papel.
const LAYERS = [
  ["INTERFACE", "React · Next.js", "violet", "Telas e interação com o usuário"],
  ["API", "Node.js · NestJS", "blue", "Regras de negócio e integrações"],
  ["DADOS", "PostgreSQL", "pink", "Modelagem e persistência"],
];

export function hero({ light = false, narrow = false, animated = true, info }) {
  const k = tone(light);
  const W = narrow ? 600 : 1000;
  const px = narrow ? 32 : 44;
  let body = "";

  // Barra superior
  body += `<text x="${px}" y="50" font-family="${SANS}" font-size="${narrow ? 26 : 23}" font-weight="800" fill="${k.ink}">breno<tspan fill="${k.pink}">.</tspan></text>`;
  const st = "Aberto a oportunidades";
  const fs = narrow ? 19 : 16;
  const pw = Math.ceil(textWidth(st, fs, 600)) + 50;
  const pillX = W - px - pw;
  body += `<rect x="${pillX}" y="24" width="${pw}" height="38" rx="19" fill="${k.panel}" stroke="${k.line}"/>
<rect class="orbit" x="${pillX}" y="24" width="${pw}" height="38" rx="19" fill="none" stroke="${k.pink}" stroke-width="2" stroke-linecap="round" pathLength="100" stroke-dasharray="14 86"/>
${animated ? `<circle class="live" cx="${pillX + 20}" cy="43" r="5" fill="${k.pink}"/>` : ""}<circle cx="${pillX + 20}" cy="43" r="5" fill="${k.pink}"/>
${text(pillX + 34, 43 + fs * 0.35, st, { size: fs, weight: 600, fill: k.ink })}`;
  body += rule(px, 82, W - px * 2, k.line);

  const bx = px + (narrow ? 108 : 96);
  body += `<path d="M${bx} 43h22l8-10 10 20 8-10h22" fill="none" stroke="${k.line}" stroke-width="2"/>
<path class="orbit" d="M${bx} 43h22l8-10 10 20 8-10h22" fill="none" stroke="${k.pink}" stroke-width="2.5" stroke-linecap="round" pathLength="100" stroke-dasharray="22 78"/>`;

  // Identidade
  let y = narrow ? 160 : 156;
  body += text(px - 3, y, "Breno J. Oliveira", { size: narrow ? 60 : 64, weight: 800, fill: k.ink, extra: 'letter-spacing="-2"' });
  y += narrow ? 48 : 46;
  body += text(px, y, "Desenvolvedor de Software", { size: narrow ? 32 : 30, fill: k.ink });
  y += narrow ? 42 : 40;
  body += `<text x="${px}" y="${y}" font-family="${MONO}" font-size="${narrow ? 23 : 20}" font-weight="700" fill="${k.blue}">Back-end <tspan fill="${k.pink}">&amp;</tspan> Full Stack</text>`;

  const summary = "Transformo regras de negócio em APIs e aplicações web, conectando interfaces, serviços e dados.";
  const goal = "Busco minha primeira oportunidade profissional em desenvolvimento.";
  const bs = narrow ? 21 : 18;
  y += narrow ? 44 : 42;
  for (const line of wrapText(summary, bs, narrow ? W - px * 2 - 10 : 500)) {
    body += text(px, y, line, { size: bs, fill: k.mute });
    y += bs * 1.55;
  }
  y += 10;
  for (const line of wrapText(goal, bs, narrow ? W - px * 2 - 10 : 500, 700)) {
    body += text(px, y, line, { size: bs, weight: 700, fill: k.ink });
    y += bs * 1.55;
  }

  // Mapa das camadas: interface → API → dados
  const link = (d, color, i) => `<path d="${d}" fill="none" stroke="${k.line}" stroke-width="2"/>
<path class="flow" d="${d}" fill="none" stroke="${k[color]}" stroke-width="2" stroke-linecap="round"/>
${animated ? `<path class="pkt" style="animation-delay:${i * 1.5 + 0.6}s" d="${d}" pathLength="100" fill="none" stroke="${k.ink}" stroke-width="5" stroke-linecap="round"/>` : ""}`;
  const x = narrow ? px : 590;
  const w = W - px - x;
  const h = narrow ? 112 : 96;
  const gap = narrow ? 26 : 30;
  const top = narrow ? y + 40 : 130;
  let diagram = text(x, top - 16, "TypeScript · da interface à API", { size: narrow ? 17 : 13, font: MONO, fill: k.mute });
  LAYERS.forEach(([label, tech, color, proof], i) => {
    const ny = top + i * (h + gap);
    diagram += `<rect x="${x}" y="${ny}" width="${w}" height="${h}" rx="14" fill="${k.panel}" stroke="${k.line}"/>
${animated ? `<rect class="lit" style="animation-delay:${i * 1.5}s" x="${x}" y="${ny}" width="${w}" height="${h}" rx="14" fill="none" stroke="${k[color]}" stroke-width="2"/>` : ""}
<rect x="${x + 18}" y="${ny}" width="34" height="3" fill="${k[color]}"/>
${text(x + 18, ny + 28, label, { size: narrow ? 16 : 12, font: MONO, fill: k[color], extra: 'letter-spacing="1.5"' })}
${text(x + 18, ny + (narrow ? 62 : 56), tech, { size: narrow ? 26 : 21, weight: 800, fill: k.ink })}
${text(x + 18, ny + h - (narrow ? 18 : 16), proof, { size: narrow ? 18 : 14, fill: k.mute })}`;
    if (i < 2) diagram += link(`M${x + 34} ${ny + h + 1}v${gap - 2}`, LAYERS[i + 1][2], i);
  });
  const stripY = Math.max(top + 3 * h + 2 * gap, y) + 30;

  // Faixa de fatos
  let strip = rule(px, stripY, W - px * 2, k.line);
  let H;
  const cols = [px, 390, 670];
  info.forEach((it, i) => {
    const x = narrow ? px : cols[i];
    const iy = stripY + 34 + (narrow ? i * 64 : 0);
    strip += text(x, iy, it.label, { size: narrow ? 15 : 12, font: MONO, fill: k.blue, extra: 'letter-spacing="1.5"' });
    strip += text(x, iy + (narrow ? 29 : 26), it.value, { size: narrow ? 21 : 16, weight: 600, fill: k.ink });
  });
  H = stripY + (narrow ? info.length * 64 + 28 : 88);

  const glow = (id, cx, cy, r, color) =>
    `<radialGradient id="${id}"><stop stop-color="${color}" stop-opacity="${k.glow}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
<circle class="glow" cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`;

  return `${head(W, H, "Breno J. Oliveira, Desenvolvedor de Software", `Back-end e Full Stack. ${summary} TypeScript da interface à API. ${LAYERS.map((l) => `${l[1]} (${l[3]})`).join(", ")}. ${goal} ${info.map((i) => `${i.label.toLowerCase()}: ${i.value}`).join(". ")}. ${st}.`)}
${animated ? `<style>${HERO_CSS}</style>` : ""}
<defs><clipPath id="card"><rect width="${W}" height="${H}" rx="20"/></clipPath>
<linearGradient id="edge2" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="${H}"><stop stop-color="#5491B3"/><stop offset="1" stop-color="#E65A98"/></linearGradient>
<linearGradient id="edge"><stop stop-color="#38518E"/><stop offset=".5" stop-color="#5491B3"/><stop offset="1" stop-color="#E65A98"/></linearGradient></defs>
<g clip-path="url(#card)">
<rect width="${W}" height="${H}" fill="${k.bg}"/>
${glow("g1", W - 80, 130, narrow ? 260 : 360, "#38518E")}
${glow("g2", narrow ? 40 : 520, H, 280, "#E65A98")}
<rect width="${W}" height="4" fill="url(#edge)"/>
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="20" fill="none" stroke="${k.line}" stroke-width="1.5"/>
${body}
${diagram}
${strip}
</svg>
`;
}

// ---------------------------------------------------------------- Títulos de seção
export function heading({ n, title, kicker, light = false, narrow = false }) {
  const k = tone(light);
  const W = narrow ? 600 : 1000;
  const H = narrow ? 70 : 60;
  const size = narrow ? 34 : 30;
  const from = (narrow ? 46 : 42) + textWidth(title, size, 800) + 26;
  const to = narrow ? W - 6 : W - textWidth(kicker, 14) * 1.15 - 22;
  const d = `M${from} ${H / 2 + 2}H${to}`;
  const trail = to - from > 40 ? `<style>.p{stroke-dasharray:12 88;animation:p 7s linear infinite}@keyframes p{to{stroke-dashoffset:-100}}${reducedMotion}</style>
<path d="${d}" stroke="${k.line}" stroke-width="1.5"/><path class="p" d="${d}" pathLength="100" stroke="${k.pink}" stroke-width="2.5" stroke-linecap="round"/><circle cx="${to}" cy="${H / 2 + 2}" r="3.5" fill="${k.blue}"/>` : "";
  return `${head(W, H, `${n} · ${title}`)}
${trail}
${text(0, H / 2 + 6, n, { size: narrow ? 22 : 18, font: MONO, weight: 700, fill: k.pink })}
${text(narrow ? 46 : 42, H / 2 + size * 0.36, title, { size, weight: 800, fill: k.ink, extra: 'letter-spacing="-.6"' })}
${narrow ? "" : text(W, H / 2 + 6, kicker, { size: 14, font: MONO, fill: k.mute, extra: 'text-anchor="end"' })}
</svg>
`;
}

// ---------------------------------------------------------------- Diferenciais
const ICONS = ["server", "layers", "database", "shield-check", "badge-check", "plug", "users", "workflow", "users-round"];

export function strengths(items, narrow = false) {
  const W = narrow ? 600 : 1000;
  const cols = narrow ? 1 : 3;
  const gap = 14;
  const w = (W - gap * (cols - 1)) / cols;
  const ts = narrow ? 24 : 19;
  const bs = narrow ? 21 : 16;
  const lh = bs * 1.5;
  const accents = [C.lilac, C.blueSoft, C.pinkSoft];
  const wrapped = items.map((it) => wrapText(it.text, bs, w - 52));
  let y = 0;
  let body = "";
  for (let i = 0; i < items.length; i += cols) {
    const h = Math.ceil(118 + Math.max(...wrapped.slice(i, i + cols).map((l) => l.length)) * lh + 8);
    items.slice(i, i + cols).forEach((it, j) => {
      const x = j * (w + gap);
      const color = accents[(i + j) % 3];
      body += `<rect x="${x + 0.75}" y="${y + 0.75}" width="${w - 1.5}" height="${h - 1.5}" rx="16" fill="${C.space}" stroke="${C.christalle}" stroke-width="1.5"/>
<rect x="${x + 22}" y="${y}" width="34" height="3" fill="${color}"/>
${lucide(ICONS[i + j], { x: x + 22, y: y + 24, size: 30, color })}
${text(x + w - 22, y + 44, String(i + j + 1).padStart(2, "0"), { size: 15, font: MONO, fill: C.dim, extra: 'text-anchor="end"' })}
${text(x + 22, y + 90, it.title, { size: ts, weight: 700, fill: C.text })}`;
      wrapped[i + j].forEach((l, n) => { body += text(x + 22, y + 122 + n * lh, l, { size: bs, fill: C.muted }); });
    });
    y += h + gap;
  }
  return `${head(W, y - gap, "O que me diferencia", items.map((i) => `${i.title}: ${i.text}`).join(" "))}
${body}
</svg>
`;
}

// ---------------------------------------------------------------- Botões
export function portfolioButton(narrow = false) {
  const W = narrow ? 600 : 1000;
  const H = narrow ? 96 : 72;
  const fs = narrow ? 30 : 24;
  return `${head(W, H, "Explorar portfólio", "Abre o portfólio em breno-oliveira.vercel.app")}
<defs><linearGradient id="b"><stop stop-color="#38518E"/><stop offset="1" stop-color="${C.cerise}"/></linearGradient></defs>
<rect width="${W}" height="${H}" rx="14" fill="url(#b)"/>
${text(28, H / 2 + fs * 0.35, "Explorar portfólio", { size: fs, weight: 700, fill: "#fff" })}
${narrow ? "" : text(W - 76, H / 2 + 6, "breno-oliveira.vercel.app", { size: 17, font: MONO, fill: "#fff", extra: 'text-anchor="end"' })}
${lucide("arrow-up-right", { x: W - 56, y: H / 2 - 15, size: 30, color: "#fff", stroke: 2.2 })}
</svg>
`;
}

export function contactButton({ label, brand, icon }, narrow = false) {
  const W = narrow ? 200 : 320;
  const H = narrow ? 96 : 64;
  const fs = narrow ? 23 : 21;
  const tw = textWidth(label, fs, 600);
  const ix = narrow ? W / 2 - 13 : (W - tw - 36) / 2;
  const iy = narrow ? 17 : H / 2 - 12;
  const path = brandPath(brand);
  const mark = path
    ? `<g transform="translate(${ix} ${iy}) scale(${(narrow ? 26 : 24) / 24})"><path d="${path}" fill="${C.blueSoft}"/></g>`
    : lucide(icon, { x: ix, y: iy, size: narrow ? 26 : 24, color: C.blueSoft, stroke: 2 });
  return `${head(W, H, label, `Botão: ${label}`)}
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="${C.space}" stroke="${C.line}" stroke-width="1.5"/>
${mark}
${text(narrow ? W / 2 : ix + 36, narrow ? 76 : H / 2 + fs * 0.35, label, { size: fs, weight: 600, fill: C.text, extra: narrow ? 'text-anchor="middle"' : "" })}
</svg>
`;
}

export function projectButton({ label, primary, brand, icon }) {
  const w = Math.ceil(textWidth(label, 16, 600) + 74), H = 44;
  const path = brandPath(brand);
  const col = primary ? "#fff" : C.blueSoft;
  const mark = path
    ? `<g transform="translate(18 11) scale(${22 / 24})"><path d="${path}" fill="${col}"/></g>`
    : lucide(icon, { x: 18, y: 11, size: 22, color: col, stroke: 2.2 });
  return {
    w, h: H,
    svg: `${head(w, H, label, `Botão: ${label}`)}
<rect x="1" y="1" width="${w - 2}" height="${H - 2}" rx="11" fill="${primary ? C.blue : C.space}" stroke="${primary ? C.blue : C.line}" stroke-width="1.5"/>
${mark}
${text(50, 28, label, { size: 16, weight: 600, fill: primary ? "#fff" : C.text })}
</svg>
`,
  };
}

// ---------------------------------------------------------------- Rodapé: a mesma requisição, fechando o ciclo
export function footer(narrow = false) {
  const W = narrow ? 600 : 1000;
  const H = narrow ? 170 : 150;
  const cx = W / 2;
  const colors = [C.lilac, C.blueSoft, C.pinkSoft];
  const paths = [`M40 34C${cx * 0.6} 34 ${cx * 0.6} 82 ${cx} 82`, `M${cx} 30V82`, `M${W - 40} 34C${W - cx * 0.6} 34 ${W - cx * 0.6} 82 ${cx} 82`];
  const labels = [[40, "start", "Interface"], [cx + 14, "start", "API"], [W - 40, "end", "Dados"]];
  return `${head(W, H, "Interface, API e dados", "Breno J. Oliveira, Back-end e Full Stack.")}
<style>.p{stroke-dasharray:14 86;animation:p 6s linear infinite}@keyframes p{to{stroke-dashoffset:-100}}${reducedMotion}</style>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="20" fill="${C.space}" stroke="${C.christalle}" stroke-width="1.5"/>
${paths.map((d, i) => `<path d="${d}" fill="none" stroke="${C.christalle}" stroke-width="2"/><path class="p" style="animation-delay:${i}s" d="${d}" pathLength="100" fill="none" stroke="${colors[i]}" stroke-width="2.5" stroke-linecap="round"/>`).join("")}
${labels.map(([x, anchor, l], i) => text(x, i === 1 ? 36 : 60, l, { size: narrow ? 18 : 14, font: MONO, fill: C.muted, extra: `text-anchor="${anchor}"` })).join("")}
<circle cx="${cx}" cy="82" r="6" fill="${C.pink}"/>
<text x="${cx}" y="${H - 28}" text-anchor="middle" font-family="${SANS}" font-size="${narrow ? 26 : 22}" font-weight="800" fill="${C.text}">breno<tspan fill="${C.pink}">.</tspan> <tspan font-weight="400" fill="${C.muted}">Back-end &amp; Full Stack</tspan></text>
</svg>
`;
}
