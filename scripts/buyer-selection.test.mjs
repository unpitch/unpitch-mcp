import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const root = "plugins/unpitch/";
const entry = (name) => "skills/" + name + "/SKILL.md";
const section = (file) => read(file).split("## Find the buyers for this decision")[1]?.split("\n## ")[0].trim();
const flow = section(root + entry("use-unpitch"))?.replace(/\s+/g, " ") ?? "";

test("buyer selection and creation work without loading another skill", () => {
  const expected = section(root + entry("use-unpitch"));
  assert.ok(expected);
  for (const base of [root, "plugins/unpitch-claude-code/"]) {
    for (const path of [entry("use-unpitch"), entry("choose-unpitch-reader"), entry("simulate-outreach"), entry("check-outreach"), "commands/simulate.md"]) {
      assert.equal(section(base + path), expected, base + path);
    }
  }
});

test("infer the buying roles and do not simulate a different SaaS reader under a new label", () => {
  assert.match(flow, /feels the problem.*owns the decision.*block it/);
  assert.match(flow, /Never substitute.*recipient note/);
  assert.match(flow, /workspaceSlug.*list_personas.*Reuse.*matching role and known conditions/);
  assert.match(flow, /list_persona_roles.*nextCursor.*no match/);
  assert.match(flow, /role is absent.*never claim a proxy.*Do not start research/);
  assert.match(read(root + entry("use-unpitch")), /Head of Support.*Partnerships/s);
});

test("admit only supported saved Standard builds, then reconnect the exact buyer", () => {
  assert.match(flow, /creationAuthorized.*priceCredits.*budget.*host controls/);
  assert.match(flow, /create_standard_persona.*without a separate chat prompt/);
  assert.match(flow, /roleRef.*priceCredits.*expectedPriceCredits.*fresh .*idempotencyKey/);
  assert.match(flow, /known .*facets.*confirmed .*situation.*source.*user.*Omit unknowns/);
  assert.match(flow, /ready.*persona.*queued.*get_run.*completed.*standard_persona_generation.*run\.result\.persona/);
  assert.match(flow, /Verify the role.*shortId.*updatedAt.*Resume the original task/);
  assert.match(flow, /same key and identical inputs.*stop that branch/);
});

test("browsing, price checks, connection and result reads cannot trigger creation", () => {
  assert.match(flow, /list, price, setup, read-only or result request alone never creates/);
  for (const file of ["readers", "quote", "context", "results", "documents", "document"]) {
    assert.doesNotMatch(read("commands/" + file + ".md"), /create_standard_persona/);
  }
  assert.doesNotMatch(read(root + entry("setup-unpitch")), /create_standard_persona/);
  assert.doesNotMatch(read(root + "commands/simulate.md"), /^allowed-tools:/m);
});
