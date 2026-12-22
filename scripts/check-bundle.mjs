import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const html = readFileSync(".next/server/app/index.html", "utf8");
const analyzer = JSON.parse(readFileSync(".next/analyze/client.json", "utf8"));
const chunks = analyzer.filter((c) => JSON.stringify(c).includes("three"));
assert(chunks.length);
for (const c of chunks) {
  assert(!html.includes(c.label), "Unexpected initial 3D chunk " + c.label);
  console.log("Lazy only:", c.label);
}
assert(!html.includes("robot.glb"));
console.log("No Three.js chunks or robot.glb in initial HTML.");
