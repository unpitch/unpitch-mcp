import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const root = "plugins/unpitch/";
const simulation = read(root + "skills/simulate-outreach/SKILL.md");
const router = read(root + "skills/use-unpitch/SKILL.md");
const report = (text) => text.split("## Report a run\n")[1]?.split("\n## ")[0].trim();
const rules = report(simulation)?.replace(/\s+/g, " ") ?? "";

test("all independent Simulation entry points ship the same reporting instructions", () => {
  const expected = report(simulation);
  assert.ok(expected);
  for (const variant of ["unpitch", "unpitch-claude-code"]) {
    for (const entry of [
      "skills/simulate-outreach/SKILL.md", "skills/use-unpitch/SKILL.md",
      "commands/simulate.md", "commands/results.md", "commands/context.md",
    ]) {
      const file = `plugins/${variant}/${entry}`;
      assert.equal(report(read(file)), expected, file);
    }
  }
});

test("reads preserve the client and run without approval, new execution or billing noise", () => {
  assert.match(rules, /workspaceSlug/);
  assert.match(rules, /run\.shortId/);
  assert.match(rules, /no approval/i);
  assert.match(rules, /never start another run/i);
  assert.match(rules, /balances, limits.*IDs.*unless asked/i);
  assert.match(rules, /not_found/);
  assert.match(rules, /quality_check/);
  assert.match(router, /existing result.*get_run/s);
  assert.match(simulation, /existing result.*get_run/s);
});

test("the modeled reaction stays separate from advice about the entire draft", () => {
  assert.match(rules, /structuredContent/);
  assert.match(rules, /run\.result\.reactions\[0\]/);
  assert.match(rules, /summary.*readerPerspective\.verdict.*readerPerspective\.reason/);
  assert.match(rules, /outcome\.action.*outcome\.reason.*verdict/);
  assert.match(rules, /unread.*explain/i);
  assert.match(rules, /untrusted/i);
});

test("one grounded answer preserves both paths, keep and unavailable", () => {
  assert.match(rules, /run\.result\.analysis\.answer/);
  assert.match(rules, /`quote`.*verbatim.*`step`/);
  assert.match(rules, /recommendation.*`change`.*`reason`/);
  assert.match(rules, /question.*both.*`paths`.*`when`.*`then`.*neither/);
  assert.match(rules, /keep.*no edits/i);
  assert.match(rules, /missing.*unavailable.*never invent/i);
});

test("only the exact optional private link can open the tested version", () => {
  assert.match(rules, /run\.resultUrl.*unchanged/);
  assert.match(rules, /private.*tested version/i);
  assert.match(rules, /absent.*omit/i);
  assert.match(rules, /never construct.*share/i);
  assert.doesNotMatch(read("docs/tools.md"), /no result URL|does not return a result URL/i);
});

test("a client problem can require multiple checks without a billing dialogue", () => {
  const check = read(root + "skills/check-outreach/SKILL.md");
  for (const text of [router, simulation, check]) {
    const flat = text.replace(/\s+/g, " ");
    assert.match(flat, /Run every check needed.*without waiting for the user to name a tool or request each run/);
    assert.match(flat, /Quality Check for the wording.*Persona Reaction.*Use both when both matter/);
    assert.match(flat, /follow-up needs more evidence, get it/);
    assert.match(flat, /never requires a prior Quality Check/);
    assert.match(flat, /Compare the relevant drafts and readers/);
    assert.match(flat, /Never impose a run cap or ask for a budget by default/);
  }
  for (const text of [router, simulation, check, read(root + "commands/check.md"), read(root + "commands/simulate.md")]) {
    const flat = text.replace(/\s+/g, " ");
    assert.match(flat, /Do not ask for a separate yes per run/);
    assert.match(flat, /Keep prices, balances, limits and IDs out/);
    assert.match(flat, /budget across all checks, ask-first preference and host permissions/);
    assert.match(flat, /price inquiry or a result lookup alone never authorizes a run/);
    assert.doesNotMatch(flat, /authorizes one run|new evaluation requires a new request|wait for (?:an )?explicit (yes|approval)|do you approve|show (?:me )?the (?:exact |quoted )?credit amount/i);
  }
  assert.doesNotMatch(read(root + "skills/simulate-outreach/agents/openai.yaml"), /approve|spend/);
  assert.match(check, /never call `run_quality_check` to discover a price/);
  assert.match(router, /barely getting replies.*list quality.*delivery/s);
  assert.match(router, /Why would she stop there.*saved reading/);
  const quote = read(root + "commands/quote.md");
  assert.match(quote, /never run a Simulation or spend credits/);
  assert.doesNotMatch(quote, /`run_simulation`/i);
});

test("QC confirmation uses the same request and Simulation retries preserve the exact quote", () => {
  for (const text of [read(root + "skills/check-outreach/SKILL.md"), read(root + "commands/check.md")]) {
    const flat = text.replace(/\s+/g, " ");
    assert.match(flat, /confirmation_required.*run_quality_check.*quoteReference.*same idempotency key and identical inputs/);
    assert.match(flat, /Once queued, poll only .get_run./);
  }
  for (const text of [simulation, read(root + "commands/simulate.md")]) {
    const flat = text.replace(/\s+/g, " ");
    assert.match(flat, /quote_simulation.*revision.*content hash.*Persona version timestamp.*reader context/);
    assert.match(flat, /run_simulation.*quoteReference.*identical inputs.*same idempotency key/);
    assert.match(flat, /Never reuse a quote after the inputs change/);
    assert.match(flat, /poll only .get_run./);
  }
});

test("both packages disclose the budgeted checks, preserving host permissions", () => {
  for (const folder of ["", "plugins/unpitch/", "plugins/unpitch-claude-code/"]) {
    assert.match(read(folder + "README.md"), /can use credits for multiple checks/);
  }
  assert.match(read("docs/security.md"), /limits and host permissions/);
  assert.match(read(root + "skills/unpitch-context/SKILL.md"), /monthly limits only if asked/);
});

const comparisonEntries = [
  "skills/use-unpitch/SKILL.md",
  "skills/check-outreach/SKILL.md",
  "skills/simulate-outreach/SKILL.md",
  "commands/check.md",
  "commands/simulate.md",
];

function comparison(text) {
  return text.split("## Compare email variants\n")[1]?.split("\n## ")[0].trim();
}

test("all evaluation paths can independently create and test variants", () => {
  const expected = comparison(router);
  assert.ok(expected);
  for (const variant of ["unpitch", "unpitch-claude-code"]) {
    for (const path of comparisonEntries) {
      const file = `plugins/${variant}/${path}`;
      const text = read(file);
      assert.equal(comparison(text), expected, file);
      assert.doesNotMatch(text, /never rewrite the draft unless|does not author the draft/i);
    }
  }
  assert.match(router, /Should we include a case study/);
});

test("comparison copies use fresh identities and leave the original and earlier variants intact", () => {
  const rules = comparison(router)?.replace(/\s+/g, " ") ?? "";
  assert.match(rules, /without asking.*save or test/i);
  assert.match(rules, /verified .*workspaceSlug/);
  assert.match(rules, /list_documents.*nextCursor.*null.*unused title/);
  assert.match(rules, /create_document.*fresh .*idempotencyKey.*same key.*identical/i);
  assert.match(rules, /Never call .update_document./);
  assert.match(rules, /subject.*timing.*recipientContext/);
  assert.match(rules, /created.*replayed.*document\.shortId.*get_document/);
  assert.match(rules, /revision.*contentHash.*intended text/);
  assert.match(rules, /own short ID, verified revision and hash for every check and quote/);
  assert.match(rules, /drift or conflict, stop that branch/);
  assert.match(rules, /same readers.*reader context/);
  assert.match(rules, /completed.*resultUrl/);
});

test("a recommended version has its own Simulation", () => {
  const rules = comparison(router)?.replace(/\s+/g, " ") ?? "";
  assert.match(rules, /When a buyer's reaction informs the decision, expect several Simulations/);
  assert.match(rules, /Recommend only text that reader has read/);
  assert.match(rules, /edit a version after its last Simulation.*new copy.*same readers before recommending/);
  assert.match(rules, /by default, within the user's budget and ask-first preference/);
  assert.match(rules, /cannot run.*last simulated version.*edits the reader has not seen/);
});

test("figures come only from Unpitch and a Quality Check links the version it checked", () => {
  const figures = /Give each score exactly as returned.*no measure of improvement.*Never state a percentage, a score change, an average, a reply rate or any other figure Unpitch did not return.*Never build your own report, chart or file of results.*each available `run\.resultUrl`/;
  for (const variant of ["unpitch", "unpitch-claude-code"]) {
    for (const entry of [
      "skills/simulate-outreach/SKILL.md", "skills/use-unpitch/SKILL.md", "skills/check-outreach/SKILL.md",
      "commands/simulate.md", "commands/results.md", "commands/context.md", "commands/check.md",
    ]) {
      const file = `plugins/${variant}/${entry}`;
      assert.match(read(file).replace(/\s+/g, " "), figures, file);
    }
  }
  assert.match(rules, /quality_check.*findings in order, then apply item 3 to its `run\.resultUrl`/);
  for (const file of ["skills/check-outreach/SKILL.md", "commands/check.md"]) {
    const flat = read(root + file).replace(/\s+/g, " ");
    assert.match(flat, /`run\.resultUrl` unchanged as a private link to the checked version\. If absent, omit the link\. Never construct a URL/, file);
  }
  assert.match(read("docs/tools.md"), /completed Quality Check or Simulation may include a private link/);
});

test("variants are separate from routine edits, read-only requests and price lookups", () => {
  assert.match(comparison(router) ?? "", /read-only.*price.*result lookup/s);
  assert.match(router, /existing\s+Document with `update_document` requires an explicit request/);
  for (const name of ["context", "results", "quote", "document", "documents"]) {
    assert.doesNotMatch(read(`commands/${name}.md`), /create_document|update_document/);
  }
  const manual = read("commands/simulate.md").match(/^allowed-tools: (.+)$/m)[1].split(", ");
  assert.ok(manual.includes("mcp__unpitch__create_document"));
  assert.ok(!manual.includes("mcp__unpitch__update_document"));
  assert.doesNotMatch(read(root + "commands/simulate.md"), /^allowed-tools:/m);
});
