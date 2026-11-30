# Unpitch plugin marketplace

**Make Claude and ChatGPT better at outreach.**

Catch AI slop and weak spots in your messages. Test drafts with personas modeled on your ideal
buyers, then use the feedback to improve your outreach in the same conversation.

Unpitch saves and evaluates the draft you choose. Your assistant revises it with you when you ask.
Any evaluation that needs credits shows the quote and waits for your explicit approval before
spending.

> **Connection verification pending for the public ChatGPT listing.** A private ChatGPT Web test
> completed Unpitch sign-in and returned the selected workspace. Public directory installation
> will be checked separately.

Installing a plugin and connecting an Unpitch account are separate steps. Both packages add the
workflows; the hosted package also adds a connector definition, while Claude Code prepares or
reuses its existing connection through the setup instructions. You still sign in to Unpitch and choose one workspace before the
assistant can use its tools.

## Add to Claude

1. Open **Customize > Plugins**.
2. Select **Add > Add marketplace**.
3. Select **Add from a repository**, paste `https://github.com/unpitch/unpitch-mcp` in the URL
   field, then select **Sync**.
4. Add **Unpitch**.
5. Open the plugin's **Connectors** tab, add or connect Unpitch, sign in, and choose the workspace it
   may use.
6. Ask: “Show my Unpitch workspace and available credits.” A successful
   `get_workspace_context` response proves the account connection without spending credits.

## Connect Unpitch in ChatGPT

If Unpitch is available in your [ChatGPT plugin directory](https://chatgpt.com/plugins), open its
listing and follow the prompts to add it. In ChatGPT Desktop you can also use **Plugins > Add >
Add a marketplace** if that option is available. Paste `https://github.com/unpitch/unpitch-mcp` into
**Source**, leave **Path** blank, select **Create**, then add **Unpitch**.

1. Follow ChatGPT's sign-in prompt. If you're already signed in to Unpitch, you may go straight to
   workspace selection.
2. Choose the Unpitch workspace ChatGPT may use, select **Approve**, then return to ChatGPT. The
   connection stays tied to that workspace.
3. Start a new chat with Unpitch and ask: “Show my Unpitch workspace and available credits.”
   A successful `get_workspace_context` response confirms the connection without spending credits.

If Unpitch is installed but the workspace check fails, open the plugin's **Settings**, find your
Unpitch sign-in under **Connected accounts**, and select **Reconnect** from the account's actions
menu if offered. Complete sign-in and workspace approval, then repeat the free workspace check.

## Add to Claude Code

1. Open **Settings > Integrations** in Unpitch and choose **Set up** beside Claude Code.
2. Copy the setup instructions and paste them into Claude Code. It installs Unpitch from this
   marketplace and prepares or reuses your existing connection.
3. Follow the sign-in prompt, choose your workspace, then return to Claude Code. Ask it to show the
   connected workspace and available credits.

Existing users keep the `unpitch@unpitch` plugin, the same connection, and the existing `/unpitch`
commands; this release adds seven more when the marketplace updates. The setup instructions handle connection details; you do
not need to enter an API key or client secret.

## What you can ask

- “Check this outreach draft with Unpitch.”
- “Show me the Personas I can simulate against.”
- “Simulate this exact draft against the CFO Persona.”
- “Show my Unpitch workspace, included capacity, credits, and monthly room.”

The workflow resolves the exact Document short ID and revision before an update or evaluation. If a
title matches more than one Document, it asks you to choose rather than guessing. Results use
user-facing finding names and omit internal principle identifiers and numbers.

Reads and Document writes are free. Quality Check uses included capacity first and returns a quote
when credits are needed. Simulation returns a quote before a run. A quoted spend is valid only after
you explicitly approve that displayed quote, and one confirmation authorizes one run.

Tool details: [`docs/tools.md`](./docs/tools.md). Permissions and OAuth separation:
[`docs/security.md`](./docs/security.md). Troubleshooting:
[`docs/troubleshooting.md`](./docs/troubleshooting.md).

## Commands

Both plugin variants ship eleven commands. You can also ask naturally; you do not need to learn
these names to use Unpitch. Each row identifies the command's main MCP operation; workflows may
use additional tools to resolve the exact Document or read a result.

| Command | Main operation | Purpose |
| --- | --- | --- |
| `context` | `get_workspace_context` | Connected workspace and available capacity |
| `documents` | `list_documents` | Browse saved drafts |
| `document` | `get_document` | Read one draft and its revision |
| `knowledge` | `search_knowledge` | Find business context |
| `readers` | `list_personas` | Choose a target reader |
| `results` | `get_run` | Read an evaluation result |
| `save` | `create_document` | Save a new typed draft |
| `revise` | `update_document` | Apply a requested revision safely |
| `check` | `run_quality_check` | Check the exact draft |
| `quote` | `quote_simulation` | See a Simulation price without spending |
| `simulate` | `run_simulation` | Run one explicitly approved Simulation |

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

Run `node scripts/validate-package.mjs` for local structural checks and
`claude plugin validate --strict .` for Claude's authoritative manifest validation. Run
`node scripts/build-archives.mjs` to build the ZIP used by publisher tooling and public-directory
submission after validation. Customer setup uses the marketplace.
