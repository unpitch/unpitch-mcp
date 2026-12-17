# Unpitch plugin marketplace

**Make Claude and ChatGPT better at outreach.**

Catch AI slop and weak spots in your messages. Test drafts with personas modeled on your ideal
buyers, then use the feedback to improve your outreach in the same conversation.

Unpitch identifies who needs to act on your message. If a relevant buyer is missing, an
authorised assistant can spend credits to create a Standard Persona in the selected workspace
and continue the analysis. It cannot edit existing Personas or start Persona Research.

To compare approaches, Unpitch can draft, save and test separate email variants in the selected
workspace without asking you to save each one. The original stays unchanged. You can ask for
a read-only discussion.

When you ask for outreach advice, Unpitch can use credits for multiple checks without
asking before each one. You can set a budget, ask for prices first or request free reads only.

Installing a plugin and connecting an Unpitch account are separate steps. Both packages add the
workflows; the hosted package also adds a connector definition, while Claude Code prepares or
reuses its existing connection through the setup instructions. You still sign in to Unpitch and choose one workspace before the
assistant can use its tools.

## Add to Claude

1. Open [Unpitch in Claude](https://claude.ai/directory/connectors/unpitch) and add Unpitch if prompted.
2. Under **Connectors**, select **Connect** if prompted. Sign in to Unpitch and approve access to
   the workspace you want Claude to use.
3. Back on the Unpitch page, select **Try in chat** and ask “Which Unpitch workspace is
   connected?” If asked, name your client. This check uses no Unpitch credits.

## Connect Unpitch in ChatGPT

1. Open [Unpitch in ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6ad106d996588191b2a097c1891d859e) and select **Install plugin**.
2. Select **Try in chat**. If ChatGPT asks you to **Connect** or **Reconnect**, follow the prompt,
   sign in to Unpitch, choose your workspace, and select **Approve**.
3. Start with your task. For example, name your client and ask “Show me their drafts.” To check
   the connection alone, ask “Which Unpitch workspace is connected?” Both reads are free.

## Add to Claude Code

1. Open **Settings > Integrations** in Unpitch and choose **Set up** beside Claude Code.
2. Copy the setup instructions and paste them into Claude Code. It installs Unpitch from this
   marketplace and prepares or reuses your existing connection.
3. Follow the sign-in prompt, choose your workspace, then return to Claude Code. Ask it to show the
   connected workspace.

Existing users keep the `unpitch@unpitch` plugin, the same connection, and the existing `/unpitch`
commands; this release adds seven more when the marketplace updates. The setup instructions handle connection details; you do
not need to enter an API key or client secret.

## What you can ask

- “Check this outreach draft with Unpitch.”
- “Show me the Personas I can simulate against.”
- “Simulate this exact draft against the CFO Persona.”
- “How many credits are available and how much is left in my monthly integration limit?”

The workflow resolves the exact Document short ID and revision before an update or evaluation. If a
title matches more than one Document, it asks you to choose rather than guessing. Results use
user-facing finding names and omit internal principle identifiers and numbers.

Reading a saved result is free. Unpitch handles quotes in the background. Your assistant may
require tool permissions.

Unpitch's backend calls separate AI models to generate the evaluation results returned to Claude.
Unpitch hosts a fine-tuned version of Google's Gemma 4 31B for Quality Check. For Persona
Simulation, the Unpitch backend calls Anthropic's Claude Opus 5.5 to simulate the reader's
reaction and Claude Haiku 5.5 to analyze it.

Tool details: [`docs/tools.md`](./docs/tools.md). Permissions and OAuth separation:
[`docs/security.md`](./docs/security.md). Troubleshooting:
[`docs/troubleshooting.md`](./docs/troubleshooting.md).

## Commands

Both plugin variants ship eleven commands. You can also ask naturally; you do not need to learn
these names to use Unpitch. Each row identifies the command's main MCP operation; workflows may
use additional tools to resolve the exact Document or read a result.

| Command | Main operation | Purpose |
| --- | --- | --- |
| `context` | `get_workspace_context` | Connected workspace, credits and monthly limit |
| `documents` | `list_documents` | Browse saved drafts |
| `document` | `get_document` | Read one draft and its revision |
| `knowledge` | `search_knowledge` | Find business context |
| `readers` | `list_personas` | Choose a target reader |
| `results` | `get_run` | Read an evaluation result |
| `save` | `create_document` | Save a new typed draft |
| `revise` | `update_document` | Apply a requested revision safely |
| `check` | `run_quality_check` | Check the exact draft |
| `quote` | `quote_simulation` | See a Simulation price without spending |
| `simulate` | `run_simulation` | Test a draft with a simulated buyer |

The Claude Code prefix is `/unpitch:`. Hosted clients expose the installed plugin's commands
and skills using their own interface.

## Package layout and validation

This public plugin repository is licensed under [MIT](./LICENSE). The license covers the files in
this repository; it does not license the separately hosted Unpitch application or its private source.

- `plugins/unpitch/` is the portable, DCR-only `unpitch-hosted` package for hosted Claude, ChatGPT,
  and compatible plugin hosts. Its display name is **Unpitch**.
- `plugins/unpitch-claude-code/` contains the Claude Code-only package installed as
  `unpitch@unpitch` and used with the manual `unpitch` MCP connection.
- `.claude-plugin/marketplace.json` is the Claude marketplace catalog.
- `.agents/plugins/marketplace.json` is the OpenAI marketplace catalog and exposes only the hosted-safe
  plugin.

Run `node --test scripts/*.test.mjs` for package tests, `node scripts/validate-package.mjs` for
local structural checks and `claude plugin validate --strict .` for Claude's manifest validation. Run
`node scripts/build-archives.mjs` to build the ZIP used by publisher tooling and public-directory
submission after validation.
