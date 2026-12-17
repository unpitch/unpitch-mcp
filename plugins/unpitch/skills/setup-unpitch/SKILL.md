---
name: setup-unpitch
description: Verify the connected Unpitch workspace without spending credits. Use after installing the plugin or completing account sign-in.
---

# Set up Unpitch

Account sign-in belongs to the client's native connection flow. This skill checks the result;
it cannot install a connector or create account access. Installing a plugin does not prove a
connection.

For a named client without a verified `workspaceSlug`, including a pending switch, handle client
selection first, outside this check. Never read the default or previous workspace instead.
Search `list_authorized_workspaces` by name across all pages, clarify ambiguous matches and
stop on failure. Use the unique match's slug for the single context read.

If `get_workspace_context` is available, call it once. Pass the intended client's `workspaceSlug`
whenever selected. Do not call writes, evaluations, or any other tool during this check.

On success, say "Connected to [workspace]." Use the returned name and the user's language.
Report available credits and monthly limits only if asked and only as returned. If the user has
no task yet, add "I can help you see how a buyer might read your outreach before you send it.
What are you working on?" Skip this for a status-only request. For a known task, name the next
step using what they already shared.

On `workspace_required`, end the check without claiming success or requesting sign-in.
If the client is unknown, ask which client to use and stop. Keep the original request for their
reply. Otherwise continue client selection with the supplied name. Never ask for it twice.

If the tool is missing in ChatGPT or Codex, immediately say: "Unpitch's tools aren't available in
this chat, so I can't verify the connection yet." Stop. Missing tools do not prove an expired login;
the plugin or client may have failed to load the connection. Do not investigate the client's screen,
use computer control, invoke plugin-management, search files or settings, research documentation,
run shell commands, or ask the user to describe buttons. Do not send the user back to this setup
conversation or recommend reinstalling. Do not announce an investigation before this short result.

If an available tool returns an authorization error, let the client handle its native sign-in
prompt. If it supplies a sign-in action, ask the user to complete that action and approve the scope
shown on the consent screen.
If no action is supplied, report the returned error and stop; do not invent a Connect button,
Connectors tab, sign-in link, or other recovery control. Retry the workspace read at most once,
only after the user confirms sign-in completed. Stop if that read fails.

For Claude, the known account connection lives in the plugin's **Connectors** tab or MCP settings.
For Claude Code, the manual server is named `unpitch`: use `/mcp` for its account sign-in. If that
server is not configured, guide the user to Unpitch's **Settings > Integrations**, **Set up** for
Claude Code. Those instructions install from the marketplace and prepare or reuse the
existing `unpitch` server. Do not offer a ZIP or raw command as
an alternative setup path.

Never ask for a token, authorization code, client secret or browser callback URL in the conversation.
Never claim the account is connected until `get_workspace_context` succeeds. An Agency grant follows
access to active clients.
