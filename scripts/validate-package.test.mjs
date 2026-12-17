import assert from "node:assert/strict";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fixtureEntries = [
  ".agents",
  ".claude-plugin",
  "commands",
  "docs",
  "plugins",
  "scripts",
  "README.md",
];

function makeFixture() {
  const fixture = mkdtempSync(join(tmpdir(), "unpitch-package-validator-"));
  for (const entry of fixtureEntries) {
    cpSync(join(packageRoot, entry), join(fixture, entry), { recursive: true });
  }
  return fixture;
}

function runScript(root, script) {
  return spawnSync(process.execPath, [join(root, "scripts", script)], {
    cwd: root,
    encoding: "utf8",
  });
}

function outputOf(result) {
  return `${result.stdout ?? ""}${result.stderr ?? ""}`;
}

function mutateAllowedTools(root, transform, command = "check.md", packageDirectory = "plugins/unpitch-claude-code") {
  const path = join(root, packageDirectory, "commands", command);
  const text = readFileSync(path, "utf8");
  const next = text.replace(/^allowed-tools: (.+)$/m, (_line, declaration) => {
    const tools = declaration.split(",").map((tool) => tool.trim());
    return `allowed-tools: ${transform(tools).join(", ")}`;
  });
  assert.notEqual(next, text, "test mutation did not change the allowed-tools declaration");
  writeFileSync(path, next);
}

function mutateTextFile(path, transform) {
  const text = readFileSync(path, "utf8");
  const next = transform(text);
  assert.notEqual(next, text, `test mutation did not change ${path}`);
  writeFileSync(path, next);
}

function mutateMirroredSkill(root, skill, transform) {
  for (const packageDirectory of ["unpitch", "unpitch-claude-code"]) {
    mutateTextFile(join(root, "plugins", packageDirectory, "skills", skill, "SKILL.md"), transform);
  }
}

function mutateCheckCommands(root, transform) {
  for (const directory of ["commands", "plugins/unpitch/commands", "plugins/unpitch-claude-code/commands"]) {
    mutateTextFile(join(root, directory, "check.md"), transform);
  }
}

function expectValidatorFailure(name, mutate, messagePattern) {
  const fixture = makeFixture();
  try {
    mutate(fixture);
    const result = runScript(fixture, "validate-package.mjs");
    assert.notEqual(result.status, 0, `${name} unexpectedly passed validation`);
    assert.match(outputOf(result), messagePattern, `${name} failed for an unexpected reason`);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
}

for (const directory of ["commands", "plugins/unpitch/commands", "plugins/unpitch-claude-code/commands"]) {
  const inventory = readdirSync(join(packageRoot, directory));
  assert.equal(inventory.length, 11, `${directory} must ship eleven separate commands`);
}

const baseline = runScript(packageRoot, "validate-package.mjs");
assert.equal(baseline.status, 0, outputOf(baseline));

const nativeSignInFixture = makeFixture();
try {
  const path = join(nativeSignInFixture, "plugins/unpitch/plugin.json");
  const manifest = JSON.parse(readFileSync(path, "utf8"));
  delete manifest.extensions["com.openai"].onboardingSkill;
  writeFileSync(path, JSON.stringify(manifest));
  const result = runScript(nativeSignInFixture, "validate-package.mjs");
  assert.equal(result.status, 0, "Native account sign-in must not require an AI setup conversation: " + outputOf(result));
} finally {
  rmSync(nativeSignInFixture, { recursive: true, force: true });
}

const nativeDiscoveryFixture = makeFixture();
try {
  const path = join(nativeDiscoveryFixture, "plugins/unpitch/mcp.json");
  const config = JSON.parse(readFileSync(path, "utf8"));
  delete config.mcpServers.unpitch.extensions;
  writeFileSync(path, JSON.stringify(config));
  const result = runScript(nativeDiscoveryFixture, "validate-package.mjs");
  assert.equal(result.status, 0, "Native OAuth discovery transport must pass validation: " + outputOf(result));
} finally {
  rmSync(nativeDiscoveryFixture, { recursive: true, force: true });
}

expectValidatorFailure(
  "router requires users to commission every check",
  (root) => mutateMirroredSkill(root, "use-unpitch", (text) => text.replace("Run every check needed", "Wait for a command")),
  /must choose checks from the problem/,
);

expectValidatorFailure(
  "QC asks again after the user requested the check",
  (root) => mutateMirroredSkill(root, "check-outreach", (text) => text.replace("Do not ask for a separate yes per run", "Ask for a second yes")),
  /must avoid a duplicate approval prompt/,
);

expectValidatorFailure(
  "Simulation ignores host controls",
  (root) => mutateMirroredSkill(root, "simulate-outreach", (text) => text.replace("ask-first preference and host permissions", "current task")),
  /must respect user and host restrictions/,
);

expectValidatorFailure(
  "existing result read silently substitutes another URL",
  (root) => mutateMirroredSkill(root, "use-unpitch", (text) => text.replace("use `run.resultUrl` unchanged", "use `document.url` instead")),
  /must preserve the same run reporting rules/,
);

expectValidatorFailure(
  "missing standalone command",
  (root) => rmSync(join(root, "plugins/unpitch/commands/quote.md")),
  /missing or unexpected public package file/,
);

expectValidatorFailure(
  "account sign-in launches an AI setup conversation",
  (root) => {
    const path = join(root, "plugins/unpitch/plugin.json");
    const manifest = JSON.parse(readFileSync(path, "utf8"));
    manifest.extensions["com.openai"].onboardingSkill = "./skills/setup-unpitch/SKILL.md";
    writeFileSync(path, JSON.stringify(manifest));
  },
  /Account sign-in must not launch an AI onboarding conversation/,
);

expectValidatorFailure(
  "missing OpenAI extension",
  (root) => {
    const path = join(root, "plugins/unpitch/plugin.json");
    const manifest = JSON.parse(readFileSync(path, "utf8"));
    delete manifest.extensions["com.openai"];
    writeFileSync(path, JSON.stringify(manifest));
  },
  /Portable manifest must declare the OpenAI extension/,
);

expectValidatorFailure(
  "missing OpenAI interface",
  (root) => {
    const path = join(root, "plugins/unpitch/plugin.json");
    const manifest = JSON.parse(readFileSync(path, "utf8"));
    delete manifest.extensions["com.openai"].interface;
    writeFileSync(path, JSON.stringify(manifest));
  },
  /Portable manifest must declare the OpenAI interface/,
);

expectValidatorFailure(
  "portable MCP uses an unsupported per-server extension",
  (root) => {
    const path = join(root, "plugins/unpitch/mcp.json");
    const config = JSON.parse(readFileSync(path, "utf8"));
    config.mcpServers.unpitch.extensions = { "com.openai": { auth: { type: "oauth" } } };
    writeFileSync(path, JSON.stringify(config));
  },
  /Portable MCP must use the native OAuth discovery transport/,
);

expectValidatorFailure(
  "portable MCP adds a static authorization header",
  (root) => {
    const path = join(root, "plugins/unpitch/mcp.json");
    const config = JSON.parse(readFileSync(path, "utf8"));
    config.mcpServers.unpitch.headers = { Authorization: "Bearer fixture-token" };
    writeFileSync(path, JSON.stringify(config));
  },
  /Portable MCP must use the native OAuth discovery transport/,
);

expectValidatorFailure(
  "portable MCP changes the protected resource endpoint",
  (root) => {
    const path = join(root, "plugins/unpitch/mcp.json");
    const config = JSON.parse(readFileSync(path, "utf8"));
    config.mcpServers.unpitch.url = "https://example.com/mcp";
    writeFileSync(path, JSON.stringify(config));
  },
  /Portable MCP must use the native OAuth discovery transport/,
);

expectValidatorFailure(
  "hosted command tries to preapprove an MCP tool",
  (root) => mutateTextFile(join(root, "plugins/unpitch/commands/context.md"), (text) =>
    text.replace("---\n", "---\nallowed-tools: mcp__plugin_unpitch-hosted_unpitch__get_workspace_context\n")),
  /Hosted plugin must use normal tool permissions: commands\/context\.md/,
);

expectValidatorFailure(
  "hosted skill tries to preapprove an MCP tool",
  (root) => mutateTextFile(join(root, "plugins/unpitch/skills/unpitch-context/SKILL.md"), (text) =>
    text.replace("---\n", "---\nallowed-tools: mcp__plugin_unpitch-hosted_unpitch__get_workspace_context\n")),
  /Hosted plugin must use normal tool permissions: skills\/unpitch-context\/SKILL\.md/,
);

expectValidatorFailure(
  "read command gains write permissions",
  (root) => mutateAllowedTools(root, (tools) => [
    ...tools, "mcp__unpitch__update_document",
  ], "document.md"),
  /allowed-tools differ from the canonical/,
);

expectValidatorFailure(
  "comparison can overwrite an original",
  (root) => mutateMirroredSkill(root, "use-unpitch", (text) =>
    text.replace("Never call `update_document` for a comparison", "Update the original")),
  /Comparisons must never edit existing drafts/,
);

expectValidatorFailure(
  "Simulation loses variant read-back",
  (root) => mutateMirroredSkill(root, "simulate-outreach", (text) =>
    text.replace("read back the copy", "guess the copy")),
  /must preserve the comparison workflow/,
);

expectValidatorFailure(
  "manual Simulation loses creation",
  (root) => mutateAllowedTools(root, (tools) =>
    tools.filter((tool) => !tool.endsWith("__create_document")), "simulate.md"),
  /allowed-tools differ from the canonical/,
);

expectValidatorFailure(
  "manual Simulation gains update access",
  (root) => mutateAllowedTools(root, (tools) =>
    [...tools, "mcp__unpitch__update_document"], "simulate.md"),
  /allowed-tools differ from the canonical/,
);

expectValidatorFailure(
  "fallback quietly changes the intended role",
  (root) => mutateMirroredSkill(root, "use-unpitch", (text) =>
    text.replace("Never substitute a similar title", "Use a similar title")),
  /A different role cannot substitute/,
);

expectValidatorFailure(
  "browsing readers gains paid creation",
  (root) => mutateAllowedTools(root, (tools) => [...tools, "mcp__unpitch__create_standard_persona"], "readers.md"),
  /allowed-tools differ from the canonical/,
);

expectValidatorFailure(
  "quote command gains spend permissions",
  (root) => mutateAllowedTools(root, (tools) => [
    ...tools, "mcp__unpitch__run_simulation",
  ], "quote.md"),
  /allowed-tools differ from the canonical/,
);

expectValidatorFailure(
  "later wrong-prefix token",
  (root) => mutateAllowedTools(root, (tools) => {
    tools[1] = tools[1].replace("mcp__unpitch__", "mcp__other__");
    return tools;
  }),
  /wrong manual prefix/,
);

expectValidatorFailure(
  "missing token",
  (root) => mutateAllowedTools(root, (tools) => tools.slice(0, -1)),
  /allowed-tools differ from the canonical/,
);

expectValidatorFailure(
  "extra token",
  (root) => mutateAllowedTools(root, (tools) => [
    ...tools,
    "mcp__unpitch__search_knowledge",
  ]),
  /allowed-tools differ from the canonical/,
);

expectValidatorFailure(
  "duplicate token",
  (root) => mutateAllowedTools(root, (tools) => [...tools, tools[0]]),
  /duplicate allowed-tools token/,
);

expectValidatorFailure(
  "malformed token",
  (root) => mutateAllowedTools(root, (tools) => {
    tools[1] = "not-an-mcp-tool";
    return tools;
  }),
  /malformed tool/,
);

expectValidatorFailure(
  "incomplete command tool union",
  (root) => {
    for (const command of ["check.md", "context.md", "simulate.md"]) {
      mutateAllowedTools(root, (tools) => tools.filter((tool) => !tool.endsWith("__get_workspace_context")), command, ".");
    }
  },
  /command allowed-tools union must contain the exact 13-tool Unpitch registry/,
);

expectValidatorFailure(
  "incomplete documented tool registry",
  (root) => mutateTextFile(join(root, "docs", "tools.md"), (text) =>
    text.replace(/^\| `search_knowledge`.*\n/m, "")),
  /docs\/tools\.md registry must contain the exact 14-tool Unpitch registry/,
);

expectValidatorFailure(
  "general skill missing dynamic client discovery",
  (root) => {
    for (const packageDirectory of ["unpitch", "unpitch-claude-code"]) {
      mutateTextFile(
        join(root, "plugins", packageDirectory, "skills", "use-unpitch", "SKILL.md"),
        (text) => text.replace(/^\| `list_authorized_workspaces`.*\n/m, ""),
      );
    }
  },
  /use-unpitch tool registry must contain the exact 14-tool Unpitch registry/,
);

expectValidatorFailure(
  "general skill missing OpenAI MCP dependency",
  (root) => {
    for (const packageDirectory of ["unpitch", "unpitch-claude-code"]) {
      mutateTextFile(
        join(root, "plugins", packageDirectory, "skills", "use-unpitch", "agents", "openai.yaml"),
        (text) => text.replace('value: "unpitch"', 'value: "not-unpitch"'),
      );
    }
  },
  /use-unpitch lacks the Unpitch MCP dependency/,
);

expectValidatorFailure(
  "Code-only unsupported optional content field promise",
  (root) => mutateTextFile(
    join(root, "plugins", "unpitch-claude-code", "skills", "use-unpitch", "SKILL.md"),
    (text) => text.replace(
      /may\s+be sent only when supported by the live advertised input schema/,
      "may always be sent",
    ),
  ),
  /skills\/use-unpitch\/SKILL\.md differs between plugin variants/,
);

expectValidatorFailure(
  "unsupported optional content field promise",
  (root) => mutateMirroredSkill(root, "use-unpitch", (text) => text.replace(
    /may\s+be sent only when supported by the live advertised input schema/,
    "may always be sent",
  )),
  /must condition optional content fields on live schemas/,
);

expectValidatorFailure(
  "unsupported context is not reported",
  (root) => mutateMirroredSkill(root, "use-unpitch", (text) => text.replace(
    /explicitly tell them it cannot\s+be saved in this Document\./,
    "proceed with the supported fields.",
  )),
  /must report unsupported context/,
);

expectValidatorFailure(
  "unapproved context merge into exact body",
  (root) => mutateMirroredSkill(root, "use-unpitch", (text) => text.replace(
    /Never silently drop that context, claim it was saved, or fold it into the\s+exact `body` without explicit permission\./,
    "Fold that context into the exact `body`.",
  )),
  /must prevent silent context loss or unapproved body edits/,
);

expectValidatorFailure(
  "save without unsupported context before user choice",
  (root) => mutateMirroredSkill(root, "use-unpitch", (text) => text.replace(
    "wait for their choice before writing",
    "proceed with writing",
  )),
  /must wait for a choice before saving without unsupported context/,
);

expectValidatorFailure(
  "general title lookup stops at the first page",
  (root) => mutateMirroredSkill(root, "use-unpitch", (text) => text.replace(
    /Follow every\s+returned `nextCursor` unchanged as `cursor` in `list_documents` until `nextCursor` is `null`,\s+collecting exact-title matches across all pages\./,
    "Use only the first returned page.",
  )),
  /use-unpitch must follow every document cursor through the final page/,
);

expectValidatorFailure(
  "Quality Check concludes no or unique match before the final page",
  (root) => mutateMirroredSkill(root, "check-outreach", (text) => text.replace(
    /Do not conclude no\s+exact match or one exact match before pagination completes\./,
    "Conclude no exact match or one exact match after the first page.",
  )),
  /check-outreach must defer absent or unique title conclusions until pagination completes/,
);

expectValidatorFailure(
  "Quality Check writes after incomplete pagination",
  (root) => mutateMirroredSkill(root, "check-outreach", (text) => text.replace(
    /If pagination fails or cannot\s+complete, stop before any create or update and ask for the exact Document public short ID\./,
    "If pagination fails, create or update using the matches already returned.",
  )),
  /check-outreach must stop writes and request a public short ID when pagination cannot complete/,
);

expectValidatorFailure(
  "command chooses among duplicate titles without selection",
  (root) => mutateCheckCommands(root, (text) => text.replace(
    /For multiple exact-title matches across any pages, ask the user to\s+choose a public short ID before any write\./,
    "For multiple exact-title matches, choose the first public short ID.",
  )),
  /commands\/check\.md must require a public short ID choice for duplicate titles across pages/,
);

expectValidatorFailure(
  "command title lookup stops at the first page",
  (root) => mutateCheckCommands(root, (text) => text.replace(
    /Follow every returned `nextCursor` unchanged as\s+`cursor` in `list_documents` until `nextCursor` is `null`, collecting exact-title matches across\s+all pages\./,
    "Use only the first returned page.",
  )),
  /commands\/check\.md must follow every document cursor through the final page/,
);

expectValidatorFailure(
  "unexpected skill inventory entry",
  (root) => {
    mkdirSync(join(root, "plugins", "unpitch", "skills", "unexpected-skill"));
    mkdirSync(join(root, "plugins", "unpitch-claude-code", "skills", "unexpected-skill"));
  },
  /skill inventory differs from the canonical six-skill package/,
);

expectValidatorFailure(
  "missing ChatGPT Try in chat step",
  (root) => mutateTextFile(join(root, "README.md"), (text) =>
    text.replace("Select **Try in chat**. If ChatGPT asks", "Select **Open chat**. If ChatGPT asks")),
  /Try in chat/,
);

expectValidatorFailure(
  "missing Claude Try in chat step",
  (root) => mutateTextFile(join(root, "README.md"), (text) =>
    text.replace("Back on the Unpitch page, select **Try in chat**", "Back on the Unpitch page, select **Open chat**")),
  /Try in chat/,
);

expectValidatorFailure(
  "Claude setup links to the private submission",
  (root) => mutateTextFile(join(root, "README.md"), (text) =>
    text.replace("https://claude.ai/directory/connectors/unpitch", "https://claude.ai/directory/manage/unpitch")),
  /Claude setup must link to the public Unpitch connector listing/,
);

expectValidatorFailure(
  "obsolete live DCR unavailability claim",
  (root) => mutateTextFile(join(root, "README.md"), (text) =>
    text.replace(
      "Installing a plugin and connecting an Unpitch account are separate steps.",
      "> The hosted package expects Dynamic Client Registration, but the live server does not\n> support it yet.\n\nInstalling a plugin and connecting an Unpitch account are separate steps.",
    )),
  /README must not claim the live server lacks Dynamic Client Registration/,
);

expectValidatorFailure(
  "customer raw CLI setup alternative",
  (root) => mutateTextFile(join(root, "README.md"), (text) =>
    text.replace(
      "## What you can ask",
      "Run `claude mcp add --client-id public-client unpitch https://api.unpitch.ai/mcp`.\n\n## What you can ask",
    )),
  /Customer README must use the Claude and ChatGPT listings or the in-app Claude Code setup/,
);

for (const pluginDirectory of ["unpitch", "unpitch-claude-code"]) {
  const fixture = makeFixture();
  try {
    writeFileSync(join(fixture, "plugins", pluginDirectory, ".env"), "FAKE_SECRET=not-a-secret\n");
    const result = runScript(fixture, "build-archives.mjs");
    assert.notEqual(result.status, 0, `${pluginDirectory} archive accepted an unexpected .env file`);
    assert.match(outputOf(result), /missing or unexpected public package file/);
    assert.equal(existsSync(join(fixture, "dist")), false, "archive output was created after rejection");
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
}

for (const pluginDirectory of ["unpitch", "unpitch-claude-code"]) {
  const fixture = makeFixture();
  let canaryDirectory;
  try {
    canaryDirectory = mkdtempSync(join(tmpdir(), "unpitch-package-external-canary-"));
    const canary = join(canaryDirectory, "external-canary.md");
    writeFileSync(canary, "Unpitch package test canary: harmless external file.\n");
    const packageReadme = join(fixture, "plugins", pluginDirectory, "README.md");
    rmSync(packageReadme);
    symlinkSync(canary, packageReadme, "file");

    const result = runScript(fixture, "build-archives.mjs");
    assert.notEqual(result.status, 0, `${pluginDirectory} archive accepted an external symlink`);
    assert.match(outputOf(result), /Plugin packages cannot contain symlinks:/);
    assert.equal(existsSync(join(fixture, "dist")), false, "archive output was created after symlink rejection");
  } finally {
    rmSync(fixture, { recursive: true, force: true });
    if (canaryDirectory) rmSync(canaryDirectory, { recursive: true, force: true });
  }
}

console.log("Package validator mutation tests passed.");
