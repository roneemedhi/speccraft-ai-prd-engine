import assert from "node:assert";
import { clampNumber, clampPercent, sanitizeDoc, slugify } from "../src/logic.js";
assert.equal(clampNumber(-50), 0); assert.equal(clampNumber(2000000), 1000000);
assert.equal(clampNumber(NaN), 0); assert.equal(clampNumber(Infinity), 0);
assert.equal(clampPercent(-50), 0); assert.equal(clampPercent(2000000), 100);
assert.equal(clampPercent("x"), 0);
const d = sanitizeDoc({ title: 5, goal: "x".repeat(2000000), audience: null,
  acceptanceCriteria: "nope", endpoints: [{ id: 1, path: "/a", method: "HACK",
  inputs: [{ name: "n", type: "evil", description: 3 }], outputs: null }] });
assert.equal(d.title, ""); assert.equal(d.goal.length, 100000);
assert.deepEqual(d.acceptanceCriteria, [""]);
assert.equal(d.endpoints[0].method, "GET");
assert.equal(d.endpoints[0].inputs[0].type, "string");
assert.deepEqual(d.endpoints[0].outputs, []);
assert.equal(sanitizeDoc(null).endpoints.length, 1);
assert.equal(sanitizeDoc({ acceptanceCriteria: Array(500).fill("a") }).acceptanceCriteria.length, 200);
assert.equal(slugify("  Hello, World! "), "hello-world");
assert.equal(slugify("!!!"), "spec"); assert.equal(slugify(null), "spec");
console.log("speccraft-ai-prd-engine edge tests passed");
