import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { C, SANS, MONO, esc, reducedMotion } from "./lib/palette.mjs";

const output = "assets/profile/wakatime.svg";
export function duration(seconds) {
  const minutes = Math.floor(Math.max(0, Number(seconds) || 0) / 60);
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

const LANG_COLORS = [C.blueSoft, C.lilac, C.pinkSoft, C.vanitySoft, "#8B6CF0"];

function frame(W, H, title, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <title>${esc(title)}</title>
  <defs>
      <linearGradient id="bd" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${C.christalle}"/><stop offset=".5" stop-color="${C.blue}"/><stop offset="1" stop-color="${C.pink}" stop-opacity=".8"/></linearGradient>
    <linearGradient id="num" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fff"/><stop offset="1" stop-color="${C.lilac}"/></linearGradient>
    <radialGradient id="gl"><stop stop-color="${C.blue}" stop-opacity=".5"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0"/></radialGradient>
    <radialGradient id="gp"><stop stop-color="${C.cerise}" stop-opacity=".32"/><stop offset="1" stop-color="${C.cerise}" stop-opacity="0"/></radialGradient>
    <clipPath id="cl"><rect width="${W}" height="${H}" rx="20"/></clipPath>
    <style>
      .dr{animation:dr 18s ease-in-out infinite alternate}
      .dp{animation:dp 22s ease-in-out infinite alternate}
      @keyframes dr{to{transform:translateX(420px)}}
      @keyframes dp{to{transform:translateX(-380px)}}
      @keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
      .g{transform-box:fill-box;transform-origin:left center;animation:grow 1.1s ease-out both}
      ${reducedMotion}
    </style>
  </defs>
  <g clip-path="url(#cl)">
    <rect width="${W}" height="${H}" fill="${C.space}"/>
      </g>
  <rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="20" fill="none" stroke="${C.christalle}" stroke-width="1.5"/>
  <g font-family="${SANS}">
  ${body}
  </g></svg>
`;
}

export function renderStats(data, date = new Date(), narrow = false) {
  const total = data?.total_seconds_including_other_language ?? data?.total_seconds;
  const average = data?.daily_average_including_other_language ?? data?.daily_average;
  if (!data || !Number.isFinite(total) || total < 0 ||
      !Number.isFinite(average) || average < 0 ||
      data.is_up_to_date === false || !Array.isArray(data.languages)) {
    throw new Error("Os dados do WakaTime ainda não estão disponíveis.");
  }
  const all = data.languages
    .filter((l) => l && typeof l.name === "string" && Number.isFinite(l.total_seconds) && l.total_seconds > 0)
    .sort((a, b) => b.total_seconds - a.total_seconds);
  const languages = all.slice(0, 5);
  const sum = all.reduce((s, l) => s + l.total_seconds, 0);
  const restSeconds = all.slice(5).reduce((s, l) => s + l.total_seconds, 0);
  const pct = (v) => `${((v / sum) * 100).toFixed(1).replace(".", ",")}%`;

  // Barra de distribuição (top 5 e, se houver, as demais somadas).
  const barX = 480, barW = 680;
  let x = barX;
  const segments = [...languages.map((l, i) => ({ name: l.name, v: l.total_seconds, color: LANG_COLORS[i] })),
    ...(restSeconds > 0 ? [{ name: "Demais", v: restSeconds, color: C.dim }] : [])];
  const bar = sum > 0 ? `<clipPath id="bar"><rect x="${barX}" y="78" width="${barW}" height="14" rx="7"/></clipPath>
  <g clip-path="url(#bar)">${segments.map((s) => {
    const w = Math.max(3, (s.v / sum) * barW);
    const r = `<rect x="${x.toFixed(1)}" y="78" width="${(w - 2).toFixed(1)}" height="14" fill="${s.color}"><title>${esc(s.name)}</title></rect>`;
    x += w;
    return r;
  }).join("")}</g>` : "";

  const rows = languages.map((l, i) => {
    const y = 138 + i * 44;
    const name = esc([...l.name].slice(0, 22).join(""));
    const width = Math.max(4, Math.round(300 * l.total_seconds / languages[0].total_seconds));
    return `<circle cx="488" cy="${y - 6}" r="5" fill="${LANG_COLORS[i]}"/>
  <text x="504" y="${y}" fill="${C.text}" font-size="17" font-weight="600">${name}</text>
  <rect x="680" y="${y - 11}" width="300" height="6" rx="3" fill="${C.christalle}" fill-opacity=".6"/>
  <rect x="680" y="${y - 11}" width="${width}" height="6" rx="3" fill="${LANG_COLORS[i]}"/>
  <text x="1080" y="${y}" text-anchor="end" fill="${C.text}" font-size="16">${duration(l.total_seconds)}</text>
  <text x="1160" y="${y}" text-anchor="end" fill="${C.muted}" font-size="16">${pct(l.total_seconds)}</text>`;
  }).join("\n  ");

  const onlyOther = all.length === 1 && all[0].name === "Other";
  const note = onlyOther ? "O WakaTime identificou apenas a categoria Other neste período." : "";
  const stamp = date.toISOString().slice(0, 10);
  const body = `<text x="40" y="52" fill="${C.vanitySoft}" font-size="15" letter-spacing="2" font-family="${MONO}">WAKATIME · 7 DIAS</text>
  <text x="40" y="126" fill="${C.muted}" font-size="17">Tempo registrado</text>
  <text x="38" y="190" fill="${C.text}" font-size="58" font-weight="800">${duration(total)}</text>
  <text x="40" y="244" fill="${C.muted}" font-size="17">Média diária</text>
  <text x="39" y="288" fill="${C.text}" font-size="36" font-weight="700">${duration(average)}</text>
  <rect x="440" y="40" width="1" height="${290}" fill="${C.line}" fill-opacity=".8"/>
  <text x="480" y="52" fill="${C.lilac}" font-size="15" letter-spacing="2" font-family="${MONO}">LINGUAGENS</text>
  ${bar}
  ${rows || `<text x="480" y="140" fill="${C.muted}" font-size="17">Sem registros no período</text>`}
  <text x="40" y="372" fill="${C.muted}" font-size="14">Sincronizado em ${stamp} · UTC</text>
  ${note ? `<text x="1160" y="372" text-anchor="end" fill="${C.muted}" font-size="14">${esc(note)}</text>` : ""}`;
  if (narrow) {
    const list = languages.map((l, i) => {
      const y = 222 + i * 58;
      return `<circle cx="32" cy="${y - 7}" r="7" fill="${LANG_COLORS[i]}"/>
  <text x="50" y="${y}" fill="${C.text}" font-size="21" font-weight="600">${esc([...l.name].slice(0, 22).join(""))}</text>
  <text x="576" y="${y}" text-anchor="end" fill="${C.muted}" font-size="20">${duration(l.total_seconds)} · ${pct(l.total_seconds)}</text>
  <rect x="24" y="${y + 14}" width="${Math.max(4, Math.round(552 * l.total_seconds / languages[0].total_seconds))}" height="7" rx="3.5" fill="${LANG_COLORS[i]}"/>`;
    }).join("");
    const h = 222 + Math.max(languages.length, 1) * 58 + 36;
    return frame(600, h, "Atividade de programação no WakaTime nos últimos 7 dias", `<text x="24" y="44" fill="${C.vanitySoft}" font-size="19" letter-spacing="2" font-family="${MONO}">WAKATIME · 7 DIAS</text>
  <text x="24" y="92" fill="${C.muted}" font-size="19">Tempo registrado</text><text x="312" y="92" fill="${C.muted}" font-size="19">Média diária</text>
  <text x="24" y="146" fill="${C.text}" font-size="46" font-weight="800">${duration(total)}</text><text x="312" y="146" fill="${C.text}" font-size="46" font-weight="800">${duration(average)}</text>
  <rect x="24" y="174" width="552" height="1" fill="${C.line}"/>
  ${list}
  <text x="24" y="${h - 24}" fill="${C.muted}" font-size="17">Sincronizado em ${stamp} · UTC</text>`);
  }
  return frame(1200, 400, "Atividade de programação no WakaTime nos últimos 7 dias", body);
}

export function renderPending(narrow = false) {
  if (narrow) return frame(600, 160, "WakaTime: sincronização pendente", `<text x="24" y="56" fill="${C.vanitySoft}" font-size="19" font-family="${MONO}">WAKATIME · 7 DIAS</text><text x="24" y="108" fill="${C.text}" font-size="30" font-weight="700">Sincronização pendente</text>`);
  const body = `<text x="48" y="64" fill="${C.vanitySoft}" font-size="16" letter-spacing="2" font-family="${MONO}">WAKATIME · 7 DIAS</text>
  <text x="48" y="116" fill="${C.text}" font-size="32" font-weight="700">Sincronização pendente</text>
  <text x="48" y="154" fill="${C.muted}" font-size="18">Os dados aparecem após a primeira execução do workflow.</text>`;
  return frame(1200, 200, "WakaTime: sincronização pendente", body);
}

export async function fetchStats(token, fetcher = fetch, pause = (ms) => new Promise((r) => setTimeout(r, ms))) {
  if (!token) throw new Error("Configure o secret WAKATIME_OAUTH_TOKEN com um token OAuth de leitura de estatísticas.");
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetcher("https://api.wakatime.com/api/v1/users/current/stats/last_7_days", {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      signal: AbortSignal.timeout(15000)
    });
    if (response.status === 202) { await pause(3000); continue; }
    if (!response.ok) throw new Error(`WakaTime respondeu HTTP ${response.status}. Confira o token e a permissão read_stats.`);
    const body = await response.json();
    if (body.data?.is_up_to_date === false) { await pause(3000); continue; }
    return body.data;
  }
  throw new Error("O WakaTime ainda está processando os dados. Tente novamente mais tarde.");
}

async function main() {
  const pending = process.argv.includes("--placeholder");
  const data = pending ? null : await fetchStats(process.env.WAKATIME_OAUTH_TOKEN);
  const render = (narrow) => (pending ? renderPending(narrow) : renderStats(data, new Date(), narrow));
  const files = [[output, render(false)], [output.replace(".svg", "-narrow.svg"), render(true)]];
  await mkdir(dirname(output), { recursive: true });
  for (const [file, svg] of files) await writeFile(file, svg, "utf8");
  console.log("Imagem do WakaTime preparada.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
