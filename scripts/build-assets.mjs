// Gera todos os recursos visuais estáticos e o README do perfil.
// Uso: npm install && npm run build:assets
// Os cartões dinâmicos (WakaTime e GitHub Analytics) têm scripts próprios.
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { dirname } from "node:path";
import { C, esc, chipSvg, slug } from "./lib/design.mjs";
import { links, info, focusTech, differentials, categories, projects } from "./lib/content.mjs";
import * as S from "./lib/svg-parts.mjs";
import { cover } from "./lib/project-cover.mjs";

const out = (file, content) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, "utf8");
};

// Recria as pastas geradas (os cartões dinâmicos em assets/profile ficam intactos).
for (const dir of ["assets/tech", "assets/buttons", "assets/sections", "assets/icons", "assets/projects/covers", "assets/focus"]) {
  rmSync(dir, { recursive: true, force: true });
}

// ---------------------------------------------------------------- Cabeçalho e informações
out("assets/profile/header-dark.svg", S.header("dark"));
out("assets/profile/header-light.svg", S.header("light"));
out("assets/profile/header-dark-narrow.svg", S.header("dark", true));
out("assets/profile/header-light-narrow.svg", S.header("light", true));
for (const th of ["dark", "light"]) {
  out(`assets/profile/info-${th}.svg`, S.infoCard(info, th));
  out(`assets/profile/info-${th}-narrow.svg`, S.infoCard(info, th, true));
}
// Arquivos de versões anteriores do design que não são mais usados.
for (const f of ["assets/profile/footer.svg", "assets/profile/divider.svg", "assets/profile/info.svg", "assets/profile/info-narrow.svg"]) rmSync(f, { force: true });

// ---------------------------------------------------------------- Botões
out("assets/buttons/portfolio.svg", S.portfolioButton());
const btn = {};
const small = (key, o) => { const r = S.smallButton(o); out(`assets/buttons/${key}.svg`, r.svg); btn[key] = r; };
small("linkedin", { label: "LinkedIn", brand: "siLinkedin" });
small("email", { label: "E-mail", brand: "siGmail" });
small("curriculo", { label: "Currículo PDF", icon: "file-text" });
const proj = (key, o) => { const r = S.projectButton(o); out(`assets/buttons/${key}.svg`, r.svg); btn[key] = r; };
proj("estudo-de-caso", { label: "Estudo de caso", primary: true, icon: "book-open" });
proj("codigo", { label: "Código", brand: "siGithub" });

// ---------------------------------------------------------------- Chips de foco e da stack
const focusFiles = focusTech.map((f) => {
  const r = S.focusChip(f);
  const file = `assets/focus/${slug(f.label)}.svg`;
  out(file, r.svg);
  return { file, ...r, label: f.label };
});

const chipCache = new Map();
function techChip(item, accent) {
  const key = slug(item.label);
  if (!chipCache.has(key)) {
    const r = chipSvg({ label: item.label, brand: item.brand, accent });
    const file = `assets/tech/${key}.svg`;
    out(file, r.svg);
    chipCache.set(key, { file, w: r.w, h: r.h, label: item.label });
  }
  return chipCache.get(key);
}
const chipImg = (c) => `<img src="${c.file}" width="${c.w}" height="${c.h}" alt="${esc(c.label)}" />`;
const chipRow = (items) => `<p>\n  ${items.map((i) => chipImg(techChip(i, C.blueSoft))).join("\n  ")}\n</p>`;

// ---------------------------------------------------------------- Projetos
for (const p of projects) {
  out(`assets/projects/covers/${p.id}.svg`, cover(p));
  out(`assets/projects/covers/${p.id}-narrow.svg`, cover(p, true));
}

// ---------------------------------------------------------------- README
const BP = 700; // largura (px) abaixo da qual as versões estreitas são usadas
const picture = ({ wide, narrow, alt }) =>
  `<picture>\n    <source media="(max-width: ${BP}px)" srcset="${narrow}" />\n    <img src="${wide}" alt="${esc(alt)}" width="100%" />\n  </picture>`;
const themed = (base, alt) => `<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark) and (max-width: ${BP}px)" srcset="assets/profile/${base}-dark-narrow.svg" />
    <source media="(prefers-color-scheme: light) and (max-width: ${BP}px)" srcset="assets/profile/${base}-light-narrow.svg" />
    <source media="(prefers-color-scheme: dark)" srcset="assets/profile/${base}-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/profile/${base}-light.svg" />
    <img src="assets/profile/${base}-dark.svg" alt="${esc(alt)}" width="100%" />
  </picture>
</p>`;

const headerAlt = "Breno J. Oliveira, Desenvolvedor de Software. Foco em Back-end e Full Stack. Tecnologias principais: TypeScript, NestJS, Next.js e PostgreSQL.";
const infoAlt = info.map((i) => `${i.label.toLowerCase()}: ${i.value}${i.sub ? " na " + i.sub : ""}`).join(". ");
const bimg = (key, alt) => `<img src="assets/buttons/${key}.svg" width="${btn[key].w}" height="${btn[key].h}" alt="${esc(alt)}" />`;

const diffRows = [];
for (let i = 0; i < differentials.length; i += 2) {
  const cells = differentials.slice(i, i + 2).map((d) => `    <td width="50%" valign="top"><b>${esc(d.title)}</b><br />${esc(d.text)}</td>`);
  diffRows.push(`  <tr>\n${cells.join("\n")}\n  </tr>`);
}

function renderCategory(c) {
  const count = c.groups ? c.groups.reduce((n, g) => n + g.items.length, 0) : c.items.length;
  let body = "";
  if (c.groups) {
    for (const g of c.groups) {
      body += `\n<p><sub><b>${esc(g.title.toUpperCase())}</b></sub></p>\n${chipRow(g.items)}\n`;
      if (g.caption) body += `<p><sub>${esc(g.caption)}</sub></p>\n`;
    }
    body += `\n<p>${esc(c.note)}</p>\n`;
  } else {
    body += `\n<p><sub>${esc(c.note)}</sub></p>\n${chipRow(c.items)}\n`;
  }
  return `<details${c.open ? " open" : ""}>
<summary><b>${esc(c.title)}</b> <sub>· ${count}</sub></summary>
${body}
</details>`;
}

function renderProject(p) {
  const tech = p.tech.map((t) => `<code>${esc(t)}</code>`).join(" ");
  return `<a href="${p.study}">
  ${picture({ wide: `assets/projects/covers/${p.id}.svg`, narrow: `assets/projects/covers/${p.id}-narrow.svg`, alt: `${p.name}. ${p.desc}` })}
</a>

<p>
  <sub><b>STATUS</b></sub><br />${esc(p.statusText)}<br /><br />
  <sub><b>TECNOLOGIAS</b></sub><br />${tech}<br /><br />
  <sub><b>MINHA CONTRIBUIÇÃO</b></sub><br />${esc(p.contribution)}<br /><br />
  <sub><b>DESTAQUE TÉCNICO</b></sub><br />${esc(p.highlight)}
</p>

<p>
  <a href="${p.study}">${bimg("estudo-de-caso", `Estudo de caso do ${p.name}`)}</a>
  <a href="${p.code}">${bimg("codigo", `Código do ${p.name} no GitHub`)}</a>
</p>`;
}

const readme = `<!--
  README de perfil de Breno J. Oliveira.
  Recursos estáticos: scripts/build-assets.mjs (conteúdo em scripts/lib/content.mjs).
  Cartões dinâmicos: scripts/wakatime.mjs e scripts/github-analytics.mjs (GitHub Actions).
-->

${themed("header", headerAlt)}

<p align="center">
  <img src="${links.typing}" alt="Software Development, Backend e APIs, TypeScript e NestJS, Full Stack Development, PostgreSQL e System Integration" />
</p>

${themed("info", infoAlt)}

<p align="center">
  <a href="${links.portfolio}"><img src="assets/buttons/portfolio.svg" width="340" height="60" alt="Explorar portfólio em breno-oliveira.vercel.app" /></a>
</p>

<p align="center">
  <a href="${links.linkedin}">${bimg("linkedin", "LinkedIn de Breno J. Oliveira")}</a>
  <a href="${links.email}">${bimg("email", "Enviar e-mail para breno.emailsenai@gmail.com")}</a>
  <a href="${links.cv}">${bimg("curriculo", "Baixar currículo em PDF")}</a>
</p>

## 01 · Sobre mim

Sou **Breno J. Oliveira**, desenvolvedor de software de Santo André, São Paulo. Concluí o Técnico em Desenvolvimento de Sistemas no SENAI A. Jacob Lafer em dezembro de 2026 e busco minha primeira oportunidade profissional em desenvolvimento de software ou análise de sistemas.

Meu foco é **Back-end e Full Stack**, com **TypeScript, Node.js, NestJS, React, Next.js e PostgreSQL**. Tenho interesse em APIs, integração de sistemas, bancos de dados e segurança de aplicações.

No **Nexly**, meu TCC aprovado, atuei principalmente no back-end de um sistema multiempresa que integra agenda, estoque e vendas, com isolamento de dados por empresa usando RLS no PostgreSQL. Também desenvolvo projetos pessoais, como o **NexusAuth**, um serviço de autenticação com JWT RS256 e JWKS, e o **Zenith**, um workspace de produtividade.

Atualmente sou **Gerente de Operações na Axtron.IO**, onde coordeno uma equipe remota de cinco pessoas e acompanho as demandas até a entrega. No fluxo que estruturei, o volume mensal de materiais entregues dobrou e o retrabalho caiu cerca de 50%.

<sub><b>EM FOCO</b></sub>

<p>
  ${focusFiles.map((f) => `<img src="${f.file}" width="${f.w}" height="${f.h}" alt="${esc(f.label)}" />`).join("\n  ")}
</p>

## 02 · O que me *diferencia*

${differentials.map((d) => `- **${d.title}**: ${d.text}`).join("\n")}

## 03 · Tech Stack *completo*

<sub>Tecnologias que já usei em projetos, estudos e cursos, por categoria. O nível de domínio varia; as principais estão em foco acima.</sub>

${categories.map(renderCategory).join("\n\n")}

## 04 · GitHub *Analytics*

<p align="center">
  <img src="assets/profile/github-activity.svg" width="100%" alt="Contribuições públicas no GitHub: calendário dos últimos 12 meses, atividade recente e repositórios públicos" />
</p>

<p align="center">
  <img src="assets/profile/github-languages.svg" width="100%" alt="Linguagens dos repositórios públicos" />
</p>

<p align="center">
  <img src="assets/profile/wakatime.svg" width="100%" alt="Tempo de programação registrado no WakaTime nos últimos sete dias, média diária e distribuição por linguagem" />
</p>

<sub>GitHub atualizado diariamente e WakaTime a cada seis horas, ambos por GitHub Actions.</sub>

## 05 · Projetos em *destaque*

<sub>Quatro projetos que representam meu trabalho com APIs, aplicações web e segurança. Clique na imagem para abrir o estudo de caso.</sub>

${projects.map(renderProject).join("\n\n---\n\n")}

---

<p align="center">
  <img src="${links.visitors}" alt="Contador de visitantes do perfil" />
</p>

<p align="center"><sub>Obrigado pela visita. · <a href="${links.portfolio}">breno-oliveira.vercel.app</a></sub></p>
`;

out("README.md", readme);
console.log(`Recursos gerados: ${chipCache.size} chips de tecnologia, ${projects.length * 2} capas de projeto e README.md`);
