import test from "node:test";
import assert from "node:assert/strict";
import { duration, renderStats, renderPending, fetchStats } from "./wakatime.mjs";

test("formata duração sem inventar tempo", () => {
  assert.equal(duration(3660), "1h 01m");
  assert.equal(duration(0), "0h 00m");
});
test("escapa nomes e limita a cinco linguagens", () => {
  const languages = Array.from({ length: 7 }, (_, i) => ({ name: `Linguagem & ${i}`, total_seconds: 60 * (i + 1) }));
  const svg = renderStats({ total_seconds: 1680, daily_average: 240, languages }, new Date("2026-01-01T00:00:00Z"));
  assert.match(svg, /Linguagem &amp; 6/);
  assert.doesNotMatch(svg, /Linguagem &amp; 0/);
  assert.match(svg, /2026-01-01/);
});
test("rejeita dados incompletos e mantém estado pendente sem números", () => {
  assert.throws(() => renderStats({ total_seconds: 10, languages: [], is_up_to_date: false }));
  assert.match(renderPending(), /Sincronização pendente/);
});

test("inclui a categoria Other no total e na média", () => {
  const svg = renderStats({ total_seconds: 0, daily_average: 0,
    total_seconds_including_other_language: 22100, daily_average_including_other_language: 3157,
    languages: [{ name: "Other", total_seconds: 22100 }] });
  assert.match(svg, /Tempo registrado<\/text>[\s\S]*?6h 08m/);
  assert.match(svg, /Média diária<\/text>[\s\S]*?0h 52m/);
});
test("não envia requisição sem token e trata falhas sem expor credenciais", async () => {
  await assert.rejects(fetchStats("", () => { throw Error("não deveria chamar"); }), /WAKATIME_OAUTH_TOKEN/);
  await assert.rejects(fetchStats("segredo", async () => ({ status: 401, ok: false })), (e) =>
    e.message.includes("401") && !e.message.includes("segredo"));
});
test("repete quando o WakaTime está processando", async () => {
  let calls = 0;
  const data = await fetchStats("teste", async () => ++calls === 1
    ? { status: 202 } : { status: 200, ok: true, json: async () => ({ data: { total_seconds: 60, languages: [] } }) },
  async () => {});
  assert.equal(calls, 2);
  assert.equal(data.total_seconds, 60);
});

test("calcula a distribuição percentual sobre todas as linguagens", () => {
  const svg = renderStats({ total_seconds: 4000, daily_average: 600, languages: [
    { name: "TypeScript", total_seconds: 3000 }, { name: "Python", total_seconds: 1000 }] }, new Date("2026-01-01T00:00:00Z"));
  assert.match(svg, /75,0%/);
  assert.match(svg, /25,0%/);
  assert.doesNotMatch(svg, /apenas a categoria Other/);
});
test("avisa quando só a categoria Other foi identificada, sem inventar linguagens", () => {
  const svg = renderStats({ total_seconds_including_other_language: 3600, daily_average_including_other_language: 600,
    languages: [{ name: "Other", total_seconds: 3600 }] });
  assert.match(svg, /apenas a categoria Other/);
  assert.match(svg, /100,0%/);
  assert.doesNotMatch(svg, /TypeScript|Python/);
});
test("o SVG não contém credenciais nem referências externas", () => {
  const svg = renderStats({ total_seconds: 60, daily_average: 60, languages: [{ name: "Go", total_seconds: 60 }] });
  assert.doesNotMatch(svg, /href=|token|Bearer/i);
});
