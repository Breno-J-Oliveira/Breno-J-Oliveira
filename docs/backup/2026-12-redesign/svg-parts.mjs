// Geradores de SVG em estilo minimalista (inspirado no portfólio): superfícies planas,
// linhas finas, rótulos em mono, um único acento rosa. Sem brilhos nem gradientes pesados.
import { C, SANS, MONO, esc, textWidth, wrapText, lucide, brandPath, themes, chipParts, reducedMotion } from "./design.mjs";

const head = (w, h, title, desc = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>`;

const pulse = `.ps{transform-box:fill-box;transform-origin:center;animation:ps 3s ease-out infinite}
@keyframes ps{0%{transform:scale(1);opacity:.6}100%{transform:scale(2.8);opacity:0}}`;

const tone = (light) => ({
  bg: light ? "#F8F5FE" : C.space,
  line: light ? "#D9CCF2" : C.christalle,
  ink: light ? "#13002A" : "#F6F2FF",
  mute: light ? "#5A4A86" : "#A99BCF",
  blue: light ? "#38518E" : C.blueSoft,
  accent: light ? "#D3197E" : C.pink,
});

// ---------------------------------------------------------------- Cabeçalho
export function header(themeName, narrow = false) {
  const k = tone(themeName === "light");
  const W = narrow ? 720 : 1200;
  const H = narrow ? 440 : 436;
  const px = narrow ? 36 : 56;
  const nameSize = narrow ? 52 : 72;
  const nameY = narrow ? 200 : 222;
  const roleY = nameY + (narrow ? 46 : 54);
  const focusY = roleY + (narrow ? 38 : 40);

  const tags = ["TypeScript", "NestJS", "Next.js", "PostgreSQL"];
  const fs = narrow ? 17 : 18;
  const th = narrow ? 38 : 40;
  let tx = px, ty = narrow ? 312 : 348;
  let tagSvg = "";
  for (const tag of tags) {
    const w = Math.ceil(textWidth(tag, fs) * 1.08 + 32);
    if (tx + w > W - px) { tx = px; ty += th + 10; }
    tagSvg += `<rect x="${tx + 0.5}" y="${ty + 0.5}" width="${w}" height="${th}" rx="8" fill="none" stroke="${k.line}" stroke-width="1.25"/>
<text x="${tx + 16}" y="${ty + th / 2 + fs * 0.34}" font-family="${MONO}" font-size="${fs}" fill="${k.ink}">${tag}</text>`;
    tx += w + 10;
  }

  const st = "Aberto a oportunidades";
  const sw = textWidth(st, 16, 500);
  const sx = narrow ? px : W - px - sw - 20;
  const sy = narrow ? H - 34 : 58;
  const status = `<circle class="ps" cx="${sx + 5}" cy="${sy - 5}" r="4.5" fill="${k.accent}"/>
<circle cx="${sx + 5}" cy="${sy - 5}" r="4.5" fill="${k.accent}"/>
<text x="${sx + 20}" y="${sy}" font-family="${SANS}" font-size="16" font-weight="500" fill="${k.ink}">${st}</text>`;

  return `${head(W, H, "Breno J. Oliveira, Desenvolvedor de Software", "Foco em Back-end e Full Stack. Tecnologias principais: TypeScript, NestJS, Next.js e PostgreSQL.")}
<defs><style>${pulse}${reducedMotion}</style></defs>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="20" fill="${k.bg}" stroke="${k.line}" stroke-width="1.5"/>
<text x="${px}" y="62" font-family="${SANS}" font-size="26" font-weight="800" fill="${k.ink}">breno<tspan fill="${k.accent}">.</tspan></text>
${narrow ? `<text x="${W - px}" y="60" text-anchor="end" font-family="${MONO}" font-size="15" fill="${k.mute}">Portfólio · 2026</text>` : `<text x="${px + 112}" y="60" font-family="${MONO}" font-size="15" fill="${k.mute}">Portfólio · 2026</text>${status}`}
<rect x="${px}" y="88" width="${W - px * 2}" height="1" fill="${k.line}"/>
<text x="${px}" y="${narrow ? 144 : 138}" font-family="${MONO}" font-size="15" letter-spacing="2" fill="${k.blue}">${narrow ? "00 · INÍCIO" : "00 · INÍCIO · SANTO ANDRÉ, SP"}</text>
<text x="${px}" y="${nameY}" font-family="${SANS}" font-size="${nameSize}" font-weight="800" letter-spacing="-1.5" fill="${k.ink}">Breno J. Oliveira</text>
<text x="${px}" y="${roleY}" font-family="${SANS}" font-size="${narrow ? 28 : 34}" font-weight="400" fill="${k.ink}">Desenvolvedor de Software</text>
<text x="${px}" y="${focusY}" font-family="${SANS}" font-size="${narrow ? 20 : 23}" font-weight="500" fill="${k.mute}">Foco em <tspan fill="${k.accent}">Back-end</tspan> e <tspan fill="${k.accent}">Full Stack</tspan></text>
${tagSvg}
${narrow ? status : ""}
</svg>
`;
}

// ---------------------------------------------------------------- Botões
export function portfolioButton() {
  const W = 340, H = 60;
  return `${head(W, H, "Explorar portfólio", "Abre o portfólio em breno-oliveira.vercel.app")}
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${C.cerise}"/>
<text x="26" y="38" font-family="${SANS}" font-size="21" font-weight="700" fill="#fff">Explorar portfólio</text>
${lucide("arrow-up-right", { x: W - 54, y: 17, size: 26, color: "#fff", stroke: 2.2 })}
</svg>
`;
}

export function smallButton({ label, brand, icon }) {
  const w = Math.ceil(textWidth(label, 17, 600) + 76), H = 48;
  const path = brandPath(brand);
  const mark = path
    ? `<g transform="translate(20 13) scale(${22 / 24})"><path d="${path}" fill="${C.blueSoft}"/></g>`
    : lucide(icon, { x: 20, y: 13, size: 22, color: C.blueSoft, stroke: 2 });
  return {
    w, h: H,
    svg: `${head(w, H, label, `Botão: ${label}`)}
<rect x="1" y="1" width="${w - 2}" height="${H - 2}" rx="12" fill="${C.space}" stroke="${C.line}" stroke-width="1.5"/>
${mark}
<text x="54" y="30.5" font-family="${SANS}" font-size="17" font-weight="600" fill="${C.text}">${esc(label)}</text>
</svg>
`,
  };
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
<text x="50" y="28" font-family="${SANS}" font-size="16" font-weight="600" fill="${primary ? "#fff" : C.text}">${esc(label)}</text>
</svg>
`,
  };
}

// ---------------------------------------------------------------- Informações atuais
export function infoCard(items, themeName, narrow = false) {
  const k = tone(themeName === "light");
  const W = narrow ? 640 : 1200;
  const px = narrow ? 32 : 44;
  const colW = narrow ? W - px * 2 : (W - px * 2) / 4;
  const vSize = narrow ? 22 : 20;
  const lh = vSize * 1.32;
  const blocks = items.map((it) => {
    const w = colW - (narrow ? 0 : 28) - (it.live ? 22 : 0);
    const lines = wrapText(it.value + (it.sub ? ` · ${it.sub}` : ""), vSize, w, 600);
    return { it, lines, h: 18 + 14 + lines.length * lh };
  });
  const draw = (b, x, y) => {
    const off = b.it.live ? 22 : 0;
    let s = `<text x="${x}" y="${y + 12}" font-family="${MONO}" font-size="13" letter-spacing="1.6" fill="${k.blue}">${esc(b.it.label)}</text>`;
    const ty = y + 12 + 14 + vSize * 0.9;
    if (b.it.live) s += `<circle class="ps" cx="${x + 6}" cy="${ty - vSize * 0.32}" r="4.5" fill="${k.accent}"/><circle cx="${x + 6}" cy="${ty - vSize * 0.32}" r="4.5" fill="${k.accent}"/>`;
    b.lines.forEach((l, i) => { s += `<text x="${x + off}" y="${ty + i * lh}" font-family="${SANS}" font-size="${vSize}" font-weight="600" fill="${k.ink}">${esc(l)}</text>`; });
    return s;
  };
  let body = "", H;
  if (narrow) {
    let y = 28;
    blocks.forEach((b, i) => {
      body += draw(b, px, y);
      y += b.h + 18;
      if (i < blocks.length - 1) body += `<rect x="${px}" y="${y - 10}" width="${W - px * 2}" height="1" fill="${k.line}"/>`;
    });
    H = y;
  } else {
    const rowH = Math.max(...blocks.map((b) => b.h));
    blocks.forEach((b, i) => {
      const x = px + i * colW;
      body += draw(b, x, 30);
      if (i) body += `<rect x="${x - 16}" y="28" width="1" height="${rowH + 4}" fill="${k.line}"/>`;
    });
    H = rowH + 60;
  }
  return `${head(W, H, "Informações profissionais", items.map((i) => `${i.label}: ${i.value}${i.sub ? ", " + i.sub : ""}`).join(". "))}
<defs><style>${pulse}${reducedMotion}</style></defs>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="${k.bg}" stroke="${k.line}" stroke-width="1.5"/>
${body}
</svg>
`;
}

// ---------------------------------------------------------------- Chips de foco
export function focusChip(item) {
  const { w, h, inner } = chipParts({
    label: item.label, brand: item.brand, accent: C.pinkSoft, h: 44, fs: 17, hl: true,
    fill: C.space, stroke: C.line, textColor: C.text, id: "f",
  });
  return {
    w, h,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(item.label)}"><title>${esc(item.label)}</title>${inner}</svg>\n`,
  };
}
