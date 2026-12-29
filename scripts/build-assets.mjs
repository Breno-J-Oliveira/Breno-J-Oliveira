// Gera todos os recursos visuais estáticos e o README do perfil.
// Uso: npm install && npm run build:assets
// Os cartões dinâmicos (WakaTime e GitHub Analytics) têm scripts próprios.
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { dirname } from "node:path";
import { esc } from "./lib/design.mjs";
import { stackPanel } from "./lib/stack.mjs";
import { links, info, about, focusTech, differentials, categories, projects } from "./lib/content.mjs";
import * as S from "./lib/svg-parts.mjs";
import { cover } from "./lib/project-cover.mjs";

const out = (file, content) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, "utf8");
};

// Recria as pastas geradas (os cartões dinâmicos em assets/profile ficam intactos).
for (const dir of ["assets/tech", "assets/buttons", "assets/sections", "assets/icons", "assets/projects/covers", "assets/focus", "assets/hero", "assets/stack"]) {
  rmSync(dir, { recursive: true, force: true });
}

// ---------------------------------------------------------------- Abertura
const tags = focusTech.map((f) => f.label);
const themeNames = ["dark", "light"];
const suffix = (narrow) => (narrow ? "-narrow" : "");
for (const th of themeNames)
  for (const narrow of [false, true])
    for (const animated of [true, false])
      out(`assets/hero/hero-${th}${suffix(narrow)}${animated ? "" : "-static"}.svg`,
        S.hero({ light: th === "light", narrow, animated, info }));
// Arquivos de versões anteriores do design que não são mais usados (cópia em docs/backup/).
for (const th of themeNames)
  for (const n of ["", "-narrow"]) for (const base of ["header", "info"]) rmSync(`assets/profile/${base}-${th}${n}.svg`, { force: true });

// ---------------------------------------------------------------- Títulos de seção e diferenciais
const sections = [
  { id: "sobre", n: "01", title: "Sobre mim", kicker: "Formação e trabalho" },
  { id: "projetos", n: "02", title: "Projetos em destaque", kicker: "Quatro estudos de caso" },
  { id: "diferenciais", n: "03", title: "O que me diferencia", kicker: "Exemplos práticos" },
  { id: "stack", n: "04", title: "Tech Stack", kicker: "Por categoria" },
  { id: "analytics", n: "05", title: "GitHub Analytics", kicker: "GitHub e WakaTime" },
];
for (const sec of sections)
  for (const th of themeNames)
    for (const narrow of [false, true])
      out(`assets/sections/${sec.id}-${th}${suffix(narrow)}.svg`, S.heading({ ...sec, light: th === "light", narrow }));
out("assets/profile/rodape.svg", S.footer());
out("assets/profile/rodape-narrow.svg", S.footer(true));
out("assets/profile/diferenciais.svg", S.strengths(differentials));
out("assets/profile/diferenciais-narrow.svg", S.strengths(differentials, true));

// ---------------------------------------------------------------- Botões
const contacts = [
  { key: "linkedin", label: "LinkedIn", brand: "siLinkedin", url: links.linkedin, alt: "LinkedIn de Breno J. Oliveira" },
  { key: "email", label: "E-mail", brand: "siGmail", url: links.email, alt: "Enviar e-mail para breno.emailsenai@gmail.com" },
  { key: "curriculo", label: "Currículo PDF", icon: "file-text", url: links.cv, alt: "Baixar currículo em PDF" },
];
for (const narrow of [false, true]) {
  out(`assets/buttons/portfolio${suffix(narrow)}.svg`, S.portfolioButton(narrow));
  for (const c of contacts) out(`assets/buttons/${c.key}${suffix(narrow)}.svg`, S.contactButton(c, narrow));
}
const btn = {};
const proj = (key, o) => { const r = S.projectButton(o); out(`assets/buttons/${key}.svg`, r.svg); btn[key] = r; };
proj("estudo-de-caso", { label: "Estudo de caso", primary: true, icon: "book-open" });
proj("codigo", { label: "Código", brand: "siGithub" });
proj("demo", { label: "Demonstração", icon: "external-link" });
proj("site", { label: "Ver site", icon: "external-link" });

// ---------------------------------------------------------------- Painéis da stack
// Só o que aparece nos quatro projetos em destaque (currículo e cards).
const usedInProjects = new Set([...projects.flatMap((p) => p.tech), "Node.js", "React", "RLS", "JWT", "RS256", "JWKS", "OAuth 2.0", "RBAC", "2FA", "Rate limiting", "Ubuntu", "unittest", "Gemini"]);
const stackGroups = [
  { id: "stack-desenvolvimento", title: "DESENVOLVIMENTO", ids: ["linguagens", "backend", "frontend", "dados", "multiplataforma"] },
  { id: "stack-qualidade", title: "QUALIDADE E OPERAÇÃO", ids: ["seguranca", "testes", "arquitetura", "devops", "bibliotecas", "hardware"] },
  { id: "stack-ia", title: "INTELIGÊNCIA ARTIFICIAL", ids: ["ia"] },
].map((g) => ({ ...g, core: usedInProjects, categories: g.ids.map((id) => categories.find((c) => c.id === id)) }));
for (const g of stackGroups)
  for (const narrow of [false, true]) out(`assets/stack/${g.id}${narrow ? "-narrow" : ""}.svg`, stackPanel(g, narrow));

// ---------------------------------------------------------------- Projetos
for (const p of projects) {
  out(`assets/projects/covers/${p.id}.svg`, cover(p));
  out(`assets/projects/covers/${p.id}-narrow.svg`, cover(p, true));
}

// ---------------------------------------------------------------- README
const BP = 700; // largura (px) abaixo da qual as versões estreitas são usadas
const narrowQ = `(max-width: ${BP}px)`;
const src = (media, file) => `<source media="${media}" srcset="${file}" />`;
const picture = ({ sources, img, alt, width = "100%" }) =>
  `<picture>${sources.join("")}<img src="${img}" width="${width}" alt="${esc(alt)}" /></picture>`;
const responsive = (base, alt, width) =>
  picture({ sources: [src(narrowQ, `${base}-narrow.svg`)], img: `${base}.svg`, alt, width });
const bimg = (key, alt) => `<img src="assets/buttons/${key}.svg" width="${btn[key].w}" height="${btn[key].h}" alt="${esc(alt)}" />`;

function heroBlock() {
  const sources = [];
  // Ordem importa: o navegador usa a primeira fonte que combinar.
  for (const still of [true, false])
    for (const narrow of [true, false])
      for (const th of themeNames) {
        const media = [
          `(prefers-color-scheme: ${th})`,
          narrow && narrowQ,
          still && "(prefers-reduced-motion: reduce)",
        ].filter(Boolean).join(" and ");
        sources.push(src(media, `assets/hero/hero-${th}${suffix(narrow)}${still ? "-static" : ""}.svg`));
      }
  const alt = `Breno J. Oliveira, Desenvolvedor de Software, Back-end e Full Stack. Transformo regras de negócio em APIs e aplicações web. Busco minha primeira oportunidade profissional em desenvolvimento. ${info.map((i) => i.value).join(". ")}. Aberto a oportunidades.`;
  return picture({ sources, img: "assets/hero/hero-dark.svg", alt });
}

function section(id) {
  const sec = sections.find((x) => x.id === id);
  const base = `assets/sections/${id}`;
  const sources = [
    src(`(prefers-color-scheme: light) and ${narrowQ}`, `${base}-light-narrow.svg`),
    src(narrowQ, `${base}-dark-narrow.svg`),
    src("(prefers-color-scheme: light)", `${base}-light.svg`),
  ];
  return `<h2>${picture({ sources, img: `${base}-dark.svg`, alt: `${sec.n} · ${sec.title}` })}</h2>`;
}

function renderProject(p) {
  const live = p.live ? `\n  <a href="${p.live.url}">${bimg(p.live.key, `${p.live.label}: ${p.name}`)}</a>` : "";
  const alt = `${p.name}. ${p.desc} Minha contribuição: ${p.contribution} Destaque técnico: ${p.highlight} Tecnologias: ${p.tech.join(", ")}.`;
  return `<a href="${p.study}">${responsive(`assets/projects/covers/${p.id}`, alt)}</a>
<p align="center">
  <a href="${p.study}">${bimg("estudo-de-caso", `Estudo de caso do ${p.name}`)}</a>${live}
  <a href="${p.code}">${bimg("codigo", `Código do ${p.name} no GitHub`)}</a>
</p>`;
}

const stackAlt = (g) => g.categories.map((c) => `${c.title}: ${(c.items ?? c.groups.flatMap((x) => x.items)).map((i) => i.label).join(", ")}`).join(". ");
const nav = [["sobre", "Sobre"], ["projetos", "Projetos"], ["diferenciais", "Diferenciais"], ["stack", "Tech Stack"], ["analytics", "Analytics"]];

const readme = `<!--
  README de perfil de Breno J. Oliveira. Arquivo gerado: não edite à mão.
  Conteúdo: scripts/lib/content.mjs · Gerador: scripts/build-assets.mjs
  Cartões dinâmicos: scripts/wakatime.mjs e scripts/github-analytics.mjs (GitHub Actions).
-->

<p align="center">
  ${heroBlock()}
</p>

<p align="center">
  <a href="${links.portfolio}">${responsive("assets/buttons/portfolio", "Explorar portfólio em breno-oliveira.vercel.app", "98%")}</a>
</p>

<p align="center">
  ${contacts.map((c) => `<a href="${c.url}">${responsive(`assets/buttons/${c.key}`, c.alt, "32%")}</a>`).join(" ")}
</p>

<p align="center">
  ${nav.map(([id, label]) => `<a href="#${id}">${label}</a>`).join(" · ")}
</p>

<a id="sobre"></a>
${section("sobre")}

${about}

<a id="projetos"></a>
${section("projetos")}

${projects.map(renderProject).join("\n\n<br />\n\n")}

<a id="diferenciais"></a>
${section("diferenciais")}

<p align="center">
  ${responsive("assets/profile/diferenciais", differentials.map((d) => `${d.title}: ${d.text}`).join(" "))}
</p>

<a id="stack"></a>
${section("stack")}

${stackGroups.map((g) => `<p align="center">\n  ${responsive(`assets/stack/${g.id}`, stackAlt(g))}\n</p>`).join("\n\n")}

<a id="analytics"></a>
${section("analytics")}

<p align="center">
  ${responsive("assets/profile/github-activity", "Atividade pública no GitHub: contribuições, calendário e repositórios")}
</p>

<p align="center">
  ${responsive("assets/profile/github-languages", "Linguagens dos repositórios públicos")}
</p>

<p align="center">
  ${responsive("assets/profile/wakatime", "WakaTime: tempo de programação nos últimos sete dias, média diária e linguagens")}
</p>

<sub>Os dados do GitHub são atualizados diariamente; os do WakaTime, a cada seis horas.</sub>

<p align="center">
  <a href="${links.portfolio}">${responsive("assets/profile/rodape", "Abrir o portfólio de Breno J. Oliveira")}</a>
</p>

<p align="center">
  <img src="${links.visitors.replace("5B3FA0", "D3197E").replace("2A0245", "2A0245")}" alt="" />
</p>
`;

out("README.md", readme);
console.log(`Recursos gerados: ${stackGroups.length} painéis de stack, ${projects.length} projetos e README.md`);
