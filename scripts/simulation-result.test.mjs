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
