import assert from "node:assert/strict";
import { registerHooks } from "node:module";
// Resolve the same project imports as Next in Node's built-in TS runtime.
registerHooks({
  resolve(id, ctx, next) {
    if (id.startsWith("@/"))
      return next(
        new URL("../" + id.slice(2) + ".ts", import.meta.url).href,
        ctx,
      );
    return next(id, ctx);
  },
});
const { getPortfolio } = await import("../lib/github.ts");
const { allowed } = await import("../lib/agent/limit.ts");
const { answer, knowledge } = await import("../lib/agent/knowledge.ts");
let response;
globalThis.fetch = async (url, options) => {
  assert.equal(
    url,
    "https://api.github.com/users/paradox-prakhar/repos?per_page=100&sort=updated&type=owner",
  );
  assert.equal(options.next.revalidate, 3600);
  if (!response) throw Error("Simulated outage");
  return Response.json(response);
};
const offline = await getPortfolio();
assert.equal(offline.projects.length, 6);
assert.deepEqual(offline.latest, []);
const repo = {
  name: "Test-repo",
  description: "Fixture",
  fork: false,
  private: false,
  archived: false,
  language: "TypeScript",
  updated_at: "2025-06-01T00:00:00Z",
  stargazers_count: 4,
  forks_count: 2,
  topics: ["portfolio"],
};
response = [
  { ...repo, topics: [] },
  { ...repo, fork: true },
  { ...repo, archived: true },
  { ...repo, private: true },
  ...["PORTFOLIO", "paradox-prakhar", "paradoxprakhar"].map((name) => ({
    ...repo,
    name,
  })),
  { ...repo, name: "Orivelle", topics: [], homepage: "javascript:alert(1)" },
];
const first = await getPortfolio();
assert.deepEqual(first.latest, []);
assert.equal(first.projects[0].stars, 4);
assert.equal(first.projects[0].live, undefined);
response[0] = repo;
const next = await knowledge();
assert.equal(next.latest.length, 1);
assert.equal(next.latest[0].repo, repo.name);
assert.match(answer("Tell me about Test-repo", next, true), /Fixture/);
assert.match(
  answer("What is Prakhar’s salary?", next, true),
  /007prakharraj@gmail.com/,
);
response = [{ bad: true }];
assert.equal((await getPortfolio()).latest[0].repo, repo.name);
for (let i = 0; i < 20; i++) assert.equal(allowed("example", 1000), true);
assert.equal(allowed("example", 1001), false);
assert.equal(allowed("example", 3601000), true);
console.log(
  "Passed: static fallback, hourly fetch configuration, filtering, topic refresh, agent knowledge, invalid response fallback, limiter.",
);
