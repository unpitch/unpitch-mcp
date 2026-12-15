import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const hosted = new URL("../plugins/unpitch/", import.meta.url);
const read = (file) => readFileSync(new URL(file, hosted), "utf8");
const skill = (name) => read(`skills/${name}/SKILL.md`).replace(/\s+/g, " ");
const setup = skill("setup-unpitch");
const router = skill("use-unpitch");

test("ChatGPT offers three user requests without auto-launching setup", () => {
  const extension = JSON.parse(read("plugin.json")).extensions["com.openai"];
  assert.equal(extension.onboardingSkill, undefined);
  assert.deepEqual(extension.interface.defaultPrompt, [
    "I have a message I want to test.",
    "I know who I’m targeting, but I’m not sure what to say.",
    "We’re reaching out, but barely getting replies.",
  ]);
});

test("setup keeps the single read and offers a next step only without a task", () => {
  const check = setup.split("If `get_workspace_context`")[1];
  assert.doesNotMatch(check, /list_authorized_workspaces|list_documents/);
  assert.match(check, /call it once/);
  assert.match(setup, /Do not call writes, evaluations, or any other tool during this check/);
  assert.match(setup, /only after the user confirms sign-in completed/);
  assert.match(setup, /no task.*What are you working on\?/);
});

test("a named client without a verified slug must be resolved before reading any default", () => {
  for (const text of [setup, skill("unpitch-context")]) {
    const [beforeRead, readInstruction] = text.split("`get_workspace_context`");
    assert.match(readInstruction, /once.*`workspaceSlug`/);
    assert.match(beforeRead, /without a verified `workspaceSlug`.*client selection first/);
    assert.match(beforeRead, /Never read the default or previous workspace/);
    assert.match(beforeRead, /list_authorized_workspaces.*all pages.*stop on failure/);
  }
});

test("connection checks leave balances opt-in and avoid assuming included evaluations", () => {
  for (const text of [setup, skill("unpitch-context"), read("commands/context.md")]) {
    assert.match(text, /Report available credits and monthly limits only if asked/);
    assert.doesNotMatch(text, /included (evaluation )?capacity/i);
  }
  assert.doesNotMatch(read("skills/unpitch-context/agents/openai.yaml"), /capacity/);
  const readme = read("../../README.md");
  assert.doesNotMatch(readme.split("## What you can ask")[0], /available credits|included capacity/);
});

test("both connection checks distinguish missing workspace selection from failed sign-in", () => {
  for (const text of [setup, skill("unpitch-context")]) {
    assert.match(text, /workspace_required.*without claiming success or requesting sign-in/);
    assert.match(text, /client is unknown.*stop.*Keep the original request.*supplied name/);
  }
});

test("the router covers the starters and skips introductions for direct requests", () => {
  const description = read("skills/use-unpitch/SKILL.md").match(/^description: (.+)$/m)[1];
  assert.match(description, /test a message.*what to say.*few replies/);
  assert.match(router, /skip the introduction/i);
  assert.match(router, /ask (?:them )?to paste/i);
  assert.match(router, /last message/i);
  assert.match(router, /no tool calls/i);
  assert.match(skill("check-outreach"), /no draft.*paste.*before calling any tool/i);
});

test("a named client takes precedence and an unresolved switch blocks dependent reads", () => {
  const clients = router.split("## Work with a client")[1].split("## ")[0];
  assert.match(clients, /list_authorized_workspaces.*nextCursor.*get_workspace_context.*workspaceSlug/);
  assert.match(clients, /even if setup returned `workspace_required`/);
  assert.match(router, /one clarifying question/i);
  assert.match(clients, /do not (?:silently )?use the previous client/i);
  assert.match(router, /before a follow-up that depends on it/);
});

test("draft browsing distinguishes a failed read from an exhausted list and uses known context", () => {
  assert.match(router, /unarchived Documents.*list_documents.*all pages/);
  assert.match(router, /If the read fails on any page.*stop/i);
  assert.match(router, /Show just the titles/);
  assert.match(router, /Only after a complete empty list.*ask one question/);
  assert.match(router, /Кому хочете написати першим\?/);
  assert.match(router, /Яку роботу остання агенція вам доручила\?/);
});
