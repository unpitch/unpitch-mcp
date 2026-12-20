# Changelog

## 0.4.1

- Report each score as Unpitch returned it. Leave out percentages, score changes and reports of
  the assistant's own making.
- Simulate the version being recommended. Name any edit the reader has not seen.
- Link a completed Quality Check to the exact version it checked when the server returns the link.

## 0.4.0

- Start from the message, audience or problem the user brings. Keep follow-up work with the selected client.
- Choose relevant buyers and reuse matching readers. Create missing Standard Personas from
  catalog roles when the connection permits it.
- Run the checks needed for advice within the user's instructions and host permissions.
  Compare separate email drafts without changing the original.
- Explain the simulated reaction and the reasoning behind the advice. Link to the exact private result.

## 0.3.8

- Build the Claude and ChatGPT packages from the same commit at the same version.
- Keep the published outreach descriptions in the corresponding plugin manifests.

## 0.3.6

- Reply with a single sentence when the selected client has no drafts. Report an incomplete read
  when the draft list cannot be loaded.

## 0.3.5

- Recognize client selection and switching in ordinary conversations. Resolve the name against
  the agency's current access and use that client for follow-up reads in the same chat.
- Keep the confirmation short and handle draft listing without writes or evaluations.

## 0.3.4

- Document the AI models that generate Quality Check and Persona Simulation results and who runs them.

## 0.3.3

- Let the hosted Claude plugin use the client's standard tool permissions for all commands.
- Keep the existing hosted MCP connection and the manual Claude Code connection.

## 0.3.2

- Remove the optional OpenAI onboarding conversation; account authorization uses the native client.
- Keep the setup skill as a bounded, free connection check. Missing tools produce a short result
  without screen control, plugin-management searches, shell commands, or guessed recovery buttons.
- Show the returned workspace on success and provide balances only when requested.
- Remove the unsupported per-server OpenAI auth extension. Use native OAuth discovery with
  standard identity scopes handled by the Unpitch server and disclosed before consent.
- Require the matching server rollout and native account verification before claiming ChatGPT
  support works.

## 0.3.1

- Fix automatic ChatGPT sign-in requesting unsupported OpenID, profile, and phone scopes.
- Declare OpenAI OAuth in the portable MCP configuration with email and session renewal only,
  explicit DCR, the exact MCP resource, and disabled OIDC defaults.
- Preserve all eleven commands, six skills, Claude transports, and the manual Claude Code identity.
- Validate the closed OAuth policy and reject missing overrides or broader identity permissions.

## 0.3.0

- Ship eleven commands in both plugin variants, with one primary operation for each MCP tool.
- Add document browsing, reading, creation, revision, Knowledge Base search, result retrieval,
  and a Simulation quote command that cannot spend credits.
- Keep the existing four commands, six skills, and Claude Code connection identity.
- Validate command inventory, tool permissions, and mirrored package content; reject missing
  commands and write or spend permissions added to read or quote workflows.
- Correct verification status: the Claude demo account exercised all eleven MCP tools; native
  ChatGPT connection remains pending, and Claude's official listing awaits review.

## 0.2.3

- License the public plugin repository under MIT.
- Add documentation, support, privacy, and terms links for Claude directory listings.
- Use a static Unpitch logomark that the directory can render.
- Update the documented Claude Code installation and update verification status.

## 0.2.2

- Package the current Unpitch logomark for Claude listings and ChatGPT logo/composer metadata.

## 0.2.1

- Align assistant-specific descriptions with the Unpitch outreach positioning.

## 0.2.0

- Added a portable Agent Plugins manifest, hosted MCP definition, OpenAI marketplace catalog, and
  reusable skills for setup, context, reader selection, Quality Check, and Simulation.
- Added a DCR-only `unpitch-hosted` package for hosted clients while preserving the shipped
  `unpitch@unpitch` Claude Code identity, manual server name, public client ID, and localhost
  callback.
- Kept the four `/unpitch` command workflows on the existing manual `mcp__unpitch` tools and added
  validation that prevents either plugin variant or its tool allowlists from drifting.
- Documented the server-side DCR release gate and the separate account-connection step.

## 0.1.0

- Initial public documentation for the hosted Unpitch MCP server: install, authorisation, tool
  reference, permissions and troubleshooting.
- Claude Code plugin with `/unpitch:check`, `/unpitch:context`, `/unpitch:readers` and
  `/unpitch:simulate`.
