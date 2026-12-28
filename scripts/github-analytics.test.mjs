import test from "node:test";
import assert from "node:assert/strict";
import { parseCalendarHtml, computeMetrics, renderActivity, renderLanguages, languagesByRepo } from "./github-analytics.mjs";

const html = `<h2>12 contributions in the last year</h2>
<td data-date="2026-01-04" id="contribution-day-component-0-0" data-level="1"></td>
<tool-tip for="contribution-day-component-0-0">3 contributions on January 4th.</tool-tip>
<td data-date="2026-01-05" id="contribution-day-component-1-0" data-level="0"></td>
<tool-tip for="contribution-day-component-1-0">No contributions on January 5th.</tool-tip>
<td data-date="2026-01-06" id="contribution-day-component-2-0" data-level="2"></td>
<tool-tip for="contribution-day-component-2-0">9 contributions on January 6th.</tool-tip>`;

test("lê o calendário público sem inventar valores", () => {
  const { days, total } = parseCalendarHtml(html);
  assert.deepEqual(days.map((d) => d.count), [3, 0, 9]);
  assert.equal(total, 12);
  assert.throws(() => parseCalendarHtml("<html></html>"), /calendário/);
});
test("calcula atividade recente, dias ativos e maior sequência", () => {
  const days = ["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04", "2026-03-30"].map((date, i) => ({ date, count: [1, 2, 0, 4, 1][i] }));
  const m = computeMetrics(days);
  assert.equal(m.active, 4);
  assert.equal(m.best, 2);
  assert.equal(m.recent, 1);
});
test("renderiza o cartão sem NaN e com nomes escapados", () => {
  const days = Array.from({ length: 60 }, (_, i) => ({ date: new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), count: i % 5 }));
  const data = { days, total: 100, publicRepos: 3, extra: { commits: 10, pullRequests: 2, issues: 0, reviews: 1 },
    languages: languagesByRepo([{ language: "C++" }, { language: "A&B" }, { language: null }]) };
  const a = renderActivity(data, new Date("2026-03-01T00:00:00Z"));
  const l = renderLanguages(data, new Date("2026-03-01T00:00:00Z"));
  for (const svg of [a, l]) assert.doesNotMatch(svg, /NaN|undefined/);
  assert.match(l, /A&amp;B/);
  assert.match(a, /Commits 10/);
});
test("sem commits da API, o cartão não exibe esse número", () => {
  const days = [{ date: "2026-01-01", count: 1 }];
  const a = renderActivity({ days, total: 1, publicRepos: 1, extra: null, languages: languagesByRepo([]) });
  assert.doesNotMatch(a, /Commits/);
});
