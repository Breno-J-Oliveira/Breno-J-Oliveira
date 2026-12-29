// Gera os cartões de analytics do GitHub a partir de dados públicos.
//  - assets/profile/github-activity.svg   (métricas + calendário de contribuições)
//  - assets/profile/github-languages.svg  (linguagens dos repositórios públicos)
//
// Com GITHUB_TOKEN usa a API GraphQL (commits, PRs, linguagens por bytes).
// Sem token usa o calendário público do github.com (útil para testes locais).
// Nenhum número é estimado: o que a fonte não informa simplesmente não aparece.
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { C, SANS, MONO, esc, reducedMotion } from "./lib/palette.mjs";

const USER = process.env.GITHUB_USER || "Breno-J-Oliveira";
const OUT_ACTIVITY = "assets/profile/github-activity.svg";
const OUT_LANGS = "assets/profile/github-languages.svg";
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const LEVELS = ["#2A0B47", "#5B3A9E", "#8A52C4", "#BE47A0", "#F26AA8"];
const LANG_COLORS = [C.blueSoft, C.lilac, C.pinkSoft, C.vanitySoft, "#8B6CF0", "#E0489C", C.dim];

const fmt = (n) => new Intl.NumberFormat("pt-BR").format(n);
const day = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));

// ---------------------------------------------------------------- Coleta
export function parseCalendarHtml(html) {
  const tips = new Map();
  for (const m of html.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) tips.set(m[1], m[2].trim());
  const days = [];
  for (const m of html.matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*\bid="([^"]+)"[^>]*>/g)) {
    const tip = tips.get(m[2]) || "";
    const n = tip.match(/^(\d+)\s+contribution/);
    days.push({ date: m[1], count: n ? Number(n[1]) : 0 });
  }
  const unique = [...new Map(days.map((d) => [d.date, d])).values()].sort((a, b) => a.date.localeCompare(b.date));
  if (!unique.length) throw new Error("Não foi possível ler o calendário público de contribuições.");
  const total = html.match(/([\d.,]+)\s+contributions\s+in the last year/)?.[1]?.replace(/[.,]/g, "");
  return { days: unique, total: total ? Number(total) : unique.reduce((s, d) => s + d.count, 0) };
}

async function viaWeb() {
  const headers = { "User-Agent": "profile-readme-generator" };
  const cal = await fetch(`https://github.com/users/${USER}/contributions`, { headers, signal: AbortSignal.timeout(20000) });
  if (!cal.ok) throw new Error(`Calendário público respondeu HTTP ${cal.status}.`);
  const { days, total } = parseCalendarHtml(await cal.text());

  // Repositórios públicos e linguagem principal pela listagem pública (sem token).
  const repos = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(`https://github.com/${USER}?tab=repositories&page=${page}`, { headers, signal: AbortSignal.timeout(20000) });
    if (!r.ok) break;
    const html = await r.text();
    const parts = html.split(/(?=<li[^>]*Box-row|<div[^>]*col-10 col-lg-9)/);
    let found = 0;
    for (const b of parts) {
      const n = b.match(/itemprop="name codeRepository"[^>]*>\s*([^<\s]+)/);
      if (!n || repos.some((x) => x.name === n[1])) continue;
      found++;
      repos.push({ name: n[1], fork: b.includes("Forked from"), language: b.match(/itemprop="programmingLanguage">([^<]+)</)?.[1] ?? null });
    }
    if (!found) break;
  }
  return { source: "web", days, total, publicRepos: repos.length, languages: languagesByRepo(repos.filter((r) => !r.fork)), extra: null };
}

export function languagesByRepo(repos) {
  const map = new Map();
  let none = 0;
  for (const r of repos) {
    if (!r.language) none++;
    else map.set(r.language, (map.get(r.language) || 0) + 1);
  }
  return { metric: "repos", unit: "repositórios", items: [...map].map(([name, value]) => ({ name, value })), undetected: none, repoCount: repos.length };
}

async function viaGraphQL(token) {
  const query = `query($login:String!){ user(login:$login){
    repositories(privacy:PUBLIC, ownerAffiliations:OWNER){ totalCount }
    own: repositories(privacy:PUBLIC, ownerAffiliations:OWNER, isFork:false, first:100){ totalCount nodes{ primaryLanguage{name}
      languages(first:12, orderBy:{field:SIZE, direction:DESC}){ edges{ size node{ name } } } } }
    contributionsCollection{ totalCommitContributions totalPullRequestContributions totalIssueContributions totalPullRequestReviewContributions
      contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } }
  } }`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "User-Agent": "profile-readme-generator" },
    body: JSON.stringify({ query, variables: { login: USER } }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`A API do GitHub respondeu HTTP ${res.status}.`);
  const body = await res.json();
  if (body.errors?.length || !body.data?.user) throw new Error(`Consulta GraphQL falhou: ${body.errors?.[0]?.message ?? "usuário não encontrado"}`);
  const u = body.data.user;
  const cc = u.contributionsCollection;
  const days = cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })));
  const bytes = new Map();
  let none = 0;
  for (const n of u.own.nodes) {
    if (!n.primaryLanguage) none++;
    for (const e of n.languages.edges) bytes.set(e.node.name, (bytes.get(e.node.name) || 0) + e.size);
  }
  return {
    source: "graphql",
    days,
    total: cc.contributionCalendar.totalContributions,
    publicRepos: u.repositories.totalCount,
    languages: { metric: "bytes", unit: "código", items: [...bytes].map(([name, value]) => ({ name, value })), undetected: none, repoCount: u.own.totalCount },
    extra: { commits: cc.totalCommitContributions, pullRequests: cc.totalPullRequestContributions, issues: cc.totalIssueContributions, reviews: cc.totalPullRequestReviewContributions },
  };
}

// ---------------------------------------------------------------- Métricas
export function computeMetrics(days, now = new Date()) {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const end = sorted.length ? day(sorted.at(-1).date) : day(now.toISOString().slice(0, 10));
  const recent = sorted.filter((d) => day(d.date) > end - 30 * 86400000).reduce((s, d) => s + d.count, 0);
  const active = sorted.filter((d) => d.count > 0).length;
  let best = 0, run = 0;
  for (const d of sorted) {
    run = d.count > 0 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return { recent, active, best };
}

function levelFn(days) {
  const nz = days.map((d) => d.count).filter((n) => n > 0).sort((a, b) => a - b);
  const q = (p) => nz[Math.min(nz.length - 1, Math.floor(p * nz.length))] ?? 1;
  const [t1, t2, t3] = [q(0.25), q(0.5), q(0.75)];
  return (n) => (n === 0 ? 0 : n <= t1 ? 1 : n <= t2 ? 2 : n <= t3 ? 3 : 4);
}

// ---------------------------------------------------------------- Renderização
const frame = (W, H, title, desc, extraDefs = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<defs>
  <linearGradient id="num" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fff"/><stop offset="1" stop-color="${C.lilac}"/></linearGradient>
  <radialGradient id="gl"><stop stop-color="${C.blue}" stop-opacity=".5"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0"/></radialGradient>
  <radialGradient id="gp"><stop stop-color="${C.cerise}" stop-opacity=".32"/><stop offset="1" stop-color="${C.cerise}" stop-opacity="0"/></radialGradient>
  <clipPath id="cl"><rect width="${W}" height="${H}" rx="20"/></clipPath>
  <style>
    .dr{animation:dr 18s ease-in-out infinite alternate}
    .dp{animation:dp 22s ease-in-out infinite alternate}
    @keyframes dr{to{transform:translateX(420px)}}
    @keyframes dp{to{transform:translateX(-380px)}}
    @keyframes fd{from{opacity:.55}to{opacity:1}}
    .c{animation:fd .7s ease-out both}
    ${extraDefs}
    ${reducedMotion}
  </style>
</defs>
<g clip-path="url(#cl)">
  <rect width="${W}" height="${H}" fill="${C.space}"/>
  </g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="20" fill="none" stroke="${C.christalle}" stroke-width="1.5"/>`;

export function renderActivity(data, date = new Date(), narrow = false) {
  const { days, total, publicRepos, extra } = data;
  if (!days?.length || !Number.isFinite(total)) throw new Error("Dados de contribuições indisponíveis.");
  const m = computeMetrics(days, date);
  const stamp = date.toISOString().slice(0, 10);
  const W = 1200, padX = 40, CELL = 16, GAP = 4, STEP = CELL + GAP;

  const tiles = [
    { v: fmt(total), l: "Contribuições públicas", s: "últimos 12 meses" },
    { v: fmt(m.recent), l: "Atividade recente", s: "últimos 30 dias" },
    { v: fmt(m.active), l: "Dias com atividade", s: "últimos 12 meses" },
    { v: `${fmt(m.best)} ${m.best === 1 ? "dia" : "dias"}`, l: "Maior sequência", s: "últimos 12 meses" },
    { v: fmt(publicRepos), l: "Repositórios públicos", s: "perfil atual" },
  ];
  const tileW = (W - padX * 2 - 16 * 4) / 5;
  const tilesSvg = tiles
    .map((t, i) => {
      const x = padX + i * (tileW + 16);
      return `<g>
  <rect x="${x}" y="78" width="${tileW}" height="108" rx="16" fill="none" stroke="${C.christalle}" stroke-width="1.25"/>
  <text x="${x + 20}" y="126" font-family="${SANS}" font-size="38" font-weight="800" fill="${C.text}">${esc(t.v)}</text>
  <text x="${x + 20}" y="154" font-family="${SANS}" font-size="16" font-weight="600" fill="${C.text}">${esc(t.l)}</text>
  <text x="${x + 20}" y="174" font-family="${SANS}" font-size="14" fill="${C.muted}">${esc(t.s)}</text>
</g>`;
    })
    .join("\n");

  // Calendário
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const first = day(sorted[0].date);
  const dow0 = new Date(first).getUTCDay();
  const origin = first - dow0 * 86400000;
  const level = levelFn(sorted);
  const gx = padX + 40, gy = 252;
  let cells = "";
  const monthLabels = [];
  let lastMonth = -1, lastCol = -10;
  for (const d of sorted) {
    const t = day(d.date);
    const col = Math.floor((t - origin) / (7 * 86400000));
    const row = new Date(t).getUTCDay();
    const mo = +d.date.slice(5, 7) - 1;
    if (row === 0 || col === 0) {
      if (mo !== lastMonth && col - lastCol >= 3) { monthLabels.push({ col, mo }); lastCol = col; }
      lastMonth = mo;
    }
    const x = gx + col * STEP, y = gy + row * STEP;
    cells += `<rect class="c" style="animation-delay:${(col * 0.022).toFixed(2)}s" x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="4" fill="${LEVELS[level(d.count)]}"><title>${d.count} contribuições em ${d.date}</title></rect>`;
  }
  const cols = Math.floor((day(sorted.at(-1).date) - origin) / (7 * 86400000)) + 1;
  const months = monthLabels.map((l) => `<text x="${gx + l.col * STEP}" y="${gy - 12}" font-family="${SANS}" font-size="14" fill="${C.muted}">${MONTHS[l.mo]}</text>`).join("");
  const wd = [[1, "seg"], [3, "qua"], [5, "sex"]].map(([r, n]) => `<text x="${padX}" y="${gy + r * STEP + 13}" font-family="${SANS}" font-size="14" fill="${C.muted}">${n}</text>`).join("");
  const gridEnd = gy + 7 * STEP;
  const legendX = gx + cols * STEP - (LEVELS.length * (CELL + 5) + 96);
  const legend = `<text x="${legendX}" y="${gridEnd + 22}" font-family="${SANS}" font-size="14" fill="${C.muted}">Menos</text>` +
    LEVELS.map((c, i) => `<rect x="${legendX + 52 + i * (CELL + 5)}" y="${gridEnd + 9}" width="${CELL}" height="${CELL}" rx="4" fill="${c}"/>`).join("") +
    `<text x="${legendX + 52 + LEVELS.length * (CELL + 5) + 4}" y="${gridEnd + 22}" font-family="${SANS}" font-size="14" fill="${C.muted}">Mais</text>`;

  let extraLine = "";
  if (extra) {
    const parts = [["Commits", extra.commits], ["Pull requests", extra.pullRequests], ["Issues", extra.issues], ["Revisões", extra.reviews]]
      .filter(([, n]) => Number.isFinite(n)).map(([l, n]) => `${l} ${fmt(n)}`);
    extraLine = parts.join("  ·  ");
  }
  const H = gridEnd + 56;
  if (narrow) {
    // Celular: métricas em duas colunas e calendário das últimas 26 semanas.
    const NW = 600, last = day(sorted.at(-1).date);
    const start = last - new Date(last).getUTCDay() * 86400000 - 25 * 7 * 86400000;
    const boxes = tiles.map((t, i) => {
      const w = i === 4 ? 552 : 270, x = 24 + (i % 2) * 282, y = 70 + Math.floor(i / 2) * 118;
      return `<rect x="${x}" y="${y}" width="${w}" height="106" rx="14" fill="none" stroke="${C.christalle}" stroke-width="1.25"/>
<text x="${x + 18}" y="${y + 44}" font-family="${SANS}" font-size="36" font-weight="800" fill="${C.text}">${esc(t.v)}</text>
<text x="${x + 18}" y="${y + 70}" font-family="${SANS}" font-size="19" font-weight="600" fill="${C.text}">${esc(t.l)}</text>
<text x="${x + 18}" y="${y + 93}" font-family="${SANS}" font-size="17" fill="${C.muted}">${esc(t.s)}</text>`;
    }).join("");
    const top = 468;
    const small = sorted.filter((d) => day(d.date) >= start).map((d) => {
      const col = Math.floor((day(d.date) - start) / (7 * 86400000));
      return `<rect x="${25 + col * 21.3}" y="${top + new Date(day(d.date)).getUTCDay() * 21.3}" width="17" height="17" rx="4" fill="${LEVELS[level(d.count)]}"><title>${d.count} contribuições em ${d.date}</title></rect>`;
    }).join("");
    return `${frame(NW, 668, "GitHub: atividade pública", `${fmt(total)} contribuições públicas nos últimos 12 meses.`)}
<text x="24" y="44" font-family="${MONO}" font-size="19" letter-spacing="2" fill="${C.vanitySoft}">GITHUB · ATIVIDADE</text>
${boxes}
<text x="24" y="${top - 16}" font-family="${SANS}" font-size="18" fill="${C.muted}">Últimas 26 semanas</text>
${small}
<text x="24" y="644" font-family="${SANS}" font-size="17" fill="${C.muted}">Atualizado em ${stamp} (UTC)</text>
</svg>
`;
  }
  return `${frame(W, H, "GitHub: atividade pública", `${fmt(total)} contribuições públicas nos últimos 12 meses, ${fmt(m.recent)} nos últimos 30 dias, ${fmt(m.active)} dias com atividade e ${fmt(publicRepos)} repositórios públicos. ${extraLine}`)}
<text x="${padX}" y="46" font-family="${MONO}" font-size="15" letter-spacing="2" fill="${C.vanitySoft}">GITHUB · ATIVIDADE PÚBLICA</text>
<text x="${W - padX}" y="46" text-anchor="end" font-family="${SANS}" font-size="14" fill="${C.muted}">${esc(USER)} · atualizado em ${stamp} (UTC)</text>
${tilesSvg}
${months}${wd}
${cells}
${legend}
${extraLine ? `<text x="${padX}" y="${gridEnd + 22}" font-family="${SANS}" font-size="15" fill="${C.text}">${esc(extraLine)} <tspan fill="${C.muted}" font-size="14">(12 meses)</tspan></text>` : `<text x="${padX}" y="${gridEnd + 22}" font-family="${SANS}" font-size="14" fill="${C.muted}">Contribuições públicas conforme o calendário do GitHub.</text>`}
</svg>
`;
}

export function renderLanguages(data, date = new Date(), narrow = false) {
  const lang = data.languages;
  if (!lang) throw new Error("Dados de linguagens indisponíveis.");
  const items = [...lang.items].filter((i) => i.value > 0).sort((a, b) => b.value - a.value);
  const sum = items.reduce((s, i) => s + i.value, 0);
  const W = 1200, padX = 40;
  const stamp = date.toISOString().slice(0, 10);
  const top = items.slice(0, 6);
  const rest = items.slice(6).reduce((s, i) => s + i.value, 0);
  const rows = rest > 0 ? [...top, { name: "Outras", value: rest }] : top;
  const byBytes = lang.metric === "bytes";
  const title = byBytes ? "LINGUAGENS · VOLUME DE CÓDIGO NOS REPOSITÓRIOS PÚBLICOS" : "LINGUAGENS · LINGUAGEM PRINCIPAL DOS REPOSITÓRIOS PÚBLICOS";
  let body = "";
  if (!sum) {
    body = `<text x="${padX}" y="110" font-family="${SANS}" font-size="18" fill="${C.muted}">Sem linguagens detectadas nos repositórios públicos.</text>`;
  } else {
    const barW = W - padX * 2;
    let x = padX;
    let seg = "";
    rows.forEach((r, i) => {
      const w = Math.max(3, (r.value / sum) * barW);
      seg += `<rect x="${x.toFixed(1)}" y="76" width="${(w - 2).toFixed(1)}" height="16" fill="${LANG_COLORS[i % LANG_COLORS.length]}"><title>${esc(r.name)}</title></rect>`;
      x += w;
    });
    body += `<clipPath id="bar"><rect x="${padX}" y="76" width="${barW}" height="16" rx="8"/></clipPath><g clip-path="url(#bar)">${seg}</g>`;
    const colW = (W - padX * 2) / 4;
    rows.forEach((r, i) => {
      const cx = padX + (i % 4) * colW, cy = 140 + Math.floor(i / 4) * 54;
      const pct = ((r.value / sum) * 100).toFixed(1).replace(".", ",");
      const sub = byBytes ? "" : `${fmt(r.value)} ${r.value === 1 ? "repositório" : "repositórios"}`;
      body += `<circle cx="${cx + 8}" cy="${cy - 6}" r="6" fill="${LANG_COLORS[i % LANG_COLORS.length]}"/>
<text x="${cx + 24}" y="${cy}" font-family="${SANS}" font-size="19" font-weight="700" fill="${C.text}">${esc(r.name)}</text>
<text x="${cx + 24}" y="${cy + 22}" font-family="${SANS}" font-size="15" fill="${C.muted}">${pct}%${sub ? " · " + sub : ""}</text>`;
    });
  }
  const note = byBytes
    ? `Repositórios próprios, sem forks (${fmt(lang.repoCount)}). Proporção calculada pelo volume de código detectado pelo GitHub.`
    : `Repositórios próprios, sem forks (${fmt(lang.repoCount)}). ${fmt(lang.undetected)} sem linguagem detectada. Proporção calculada por número de repositórios.`;
  if (narrow) {
    let x = 24;
    const seg = rows.map((r, i) => {
      const w = Math.max(3, (r.value / (sum || 1)) * 552);
      const out = `<rect x="${x.toFixed(1)}" y="66" width="${(w - 2).toFixed(1)}" height="18" fill="${LANG_COLORS[i % LANG_COLORS.length]}"/>`;
      x += w;
      return out;
    }).join("");
    const list = rows.map((r, i) => {
      const cx = 24 + (i % 2) * 282, cy = 126 + Math.floor(i / 2) * 44;
      return `<circle cx="${cx + 8}" cy="${cy - 7}" r="7" fill="${LANG_COLORS[i % LANG_COLORS.length]}"/>
<text x="${cx + 26}" y="${cy}" font-family="${SANS}" font-size="21" font-weight="700" fill="${C.text}">${esc(r.name)} <tspan font-weight="400" fill="${C.muted}">${((r.value / sum) * 100).toFixed(1).replace(".", ",")}%</tspan></text>`;
    }).join("");
    const h = 126 + Math.ceil(rows.length / 2) * 44 + 40;
    return `${frame(600, h, "GitHub: linguagens", note)}
<text x="24" y="44" font-family="${MONO}" font-size="19" letter-spacing="2" fill="${C.lilac}">LINGUAGENS</text>
${seg}${list}
<text x="24" y="${h - 24}" font-family="${SANS}" font-size="17" fill="${C.muted}">Repositórios públicos próprios · ${stamp}</text>
</svg>
`;
  }
  const rowsCount = Math.ceil(Math.max(rows.length, 1) / 4);
  const H = 140 + rowsCount * 54 + 20 + 24;
  return `${frame(W, H, "GitHub: linguagens", `${rows.map((r) => `${r.name} ${((r.value / (sum || 1)) * 100).toFixed(1)}%`).join(", ")}. ${note}`)}
<text x="${padX}" y="46" font-family="${MONO}" font-size="15" letter-spacing="2" fill="${C.lilac}">${esc(title)}</text>
${body}
<text x="${padX}" y="${H - 22}" font-family="${SANS}" font-size="14" fill="${C.muted}">${esc(note)} Atualizado em ${stamp} (UTC).</text>
</svg>
`;
}

// ---------------------------------------------------------------- Execução
async function main() {
  const token = process.env.GITHUB_TOKEN;
  let data;
  try {
    data = token ? await viaGraphQL(token) : await viaWeb();
  } catch (error) {
    console.error(error.message);
    if (token) {
      console.error("Tentando o calendário público como alternativa.");
      data = await viaWeb();
    } else throw error;
  }
  await mkdir(resolve("assets/profile"), { recursive: true });
  await writeFile(OUT_ACTIVITY, renderActivity(data), "utf8");
  await writeFile(OUT_LANGS, renderLanguages(data), "utf8");
  await writeFile(OUT_ACTIVITY.replace(".svg", "-narrow.svg"), renderActivity(data, new Date(), true), "utf8");
  await writeFile(OUT_LANGS.replace(".svg", "-narrow.svg"), renderLanguages(data, new Date(), true), "utf8");
  console.log(`Analytics gerados via ${data.source}: ${data.days.length} dias, ${data.publicRepos} repositórios públicos.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
