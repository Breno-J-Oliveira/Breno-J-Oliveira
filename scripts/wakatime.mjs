import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const output = "assets/profile/wakatime.svg";
const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
})[c]);

export function duration(seconds) {
  const minutes = Math.floor(Math.max(0, Number(seconds) || 0) / 60);
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

export function renderStats(data, date = new Date()) {
  const total = data?.total_seconds_including_other_language ?? data?.total_seconds;
  const average = data?.daily_average_including_other_language ?? data?.daily_average;
  if (!data || !Number.isFinite(total) || total < 0 ||
      !Number.isFinite(average) || average < 0 ||
      data.is_up_to_date === false || !Array.isArray(data.languages)) {
    throw new Error("Os dados do WakaTime ainda não estão disponíveis.");
  }
  const languages = data.languages
    .filter((l) => l && typeof l.name === "string" && Number.isFinite(l.total_seconds) && l.total_seconds > 0)
    .sort((a, b) => b.total_seconds - a.total_seconds).slice(0, 5);
  const maximum = Math.max(1, ...languages.map((l) => l.total_seconds));
  const rows = languages.map((l, i) => {
    const y = 107 + i * 43;
    const name = escape([...l.name].slice(0, 24).join(""));
    const width = Math.max(2, Math.round(300 * l.total_seconds / maximum));
    return `<text x="405" y="${y}" fill="#dbe6f4" font-size="15">${name}</text>
      <rect x="405" y="${y + 8}" width="300" height="5" rx="2.5" fill="#233044"/>
      <rect x="405" y="${y + 8}" width="${width}" height="5" rx="2.5" fill="url(#accent)"/>
      <text x="903" y="${y + 6}" text-anchor="end" fill="#a8b7cc" font-size="14">${duration(l.total_seconds)}</text>`;
  }).join("");
  const stamp = date.toISOString().slice(0, 10);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="370" viewBox="0 0 960 370" role="img">
  <title>Atividade de programação no WakaTime nos últimos 7 dias</title>
  <defs><linearGradient id="accent"><stop stop-color="#4de1ee"/><stop offset="1" stop-color="#aa84ff"/></linearGradient></defs>
  <rect width="960" height="370" rx="18" fill="#090e18"/>
  <path d="M365 28V333" stroke="#26344a"/>
  <g font-family="Segoe UI,Arial,sans-serif">
  <text x="36" y="49" fill="#4de1ee" font-size="15" letter-spacing="2">WAKATIME · 7 DIAS</text>
  <text x="36" y="117" fill="#a8b7cc" font-size="16">Tempo registrado</text>
  <text x="33" y="167" fill="#f1f5f9" font-size="42" font-weight="700">${duration(total)}</text>
  <text x="36" y="219" fill="#a8b7cc" font-size="16">Média diária</text>
  <text x="35" y="255" fill="#f1f5f9" font-size="26" font-weight="600">${duration(average)}</text>
  <text x="405" y="49" fill="#aa84ff" font-size="15" letter-spacing="2">LINGUAGENS</text>
  ${rows || '<text x="405" y="109" fill="#a8b7cc" font-size="16">Sem registros no período</text>'}
  <text x="36" y="345" fill="#8292aa" font-size="12">Sincronizado em ${stamp} · UTC</text>
  </g></svg>\n`;
}

export function renderPending() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="200" viewBox="0 0 960 200" role="img">
  <title>WakaTime: sincronização pendente</title>
  <rect width="960" height="200" rx="18" fill="#090e18"/>
  <g font-family="Segoe UI,Arial,sans-serif">
  <text x="38" y="53" fill="#4de1ee" font-size="16" letter-spacing="2">WAKATIME · 7 DIAS</text>
  <text x="38" y="103" fill="#f1f5f9" font-size="30" font-weight="700">Sincronização pendente</text>
  <text x="38" y="145" fill="#a8b7cc" font-size="17">Os dados aparecem após a primeira execução do workflow.</text>
  </g></svg>\n`;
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
  const svg = process.argv.includes("--placeholder")
    ? renderPending()
    : renderStats(await fetchStats(process.env.WAKATIME_OAUTH_TOKEN));
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, svg, "utf8");
  console.log("Imagem do WakaTime preparada.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
