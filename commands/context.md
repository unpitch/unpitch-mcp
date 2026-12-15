---
description: Read workspace, Document, business, Persona, or evaluation context from Unpitch
allowed-tools: mcp__unpitch__get_workspace_context, mcp__unpitch__list_documents, mcp__unpitch__get_document, mcp__unpitch__search_knowledge, mcp__unpitch__list_personas, mcp__unpitch__get_run
---

Use only the read-only Unpitch tools described here to answer: $ARGUMENTS

- Use the selected client's verified `workspaceSlug`. If a named client is unresolved, stop for
  client selection before any read. Never substitute the default or previous workspace.
- For a connection check, call `get_workspace_context` once and give the returned workspace name.
  Report available credits and monthly limits only if asked and only as returned. On
  `workspace_required`, pause the request for client selection without requesting sign-in.
- For a Document, use `list_documents` to resolve a title or `get_document` for a supplied public
  short ID. Show choices when a title is ambiguous; never guess.
- For a business question, call `search_knowledge` with the concrete query and summarize the
  returned workspace excerpts with useful source attribution.
- For Personas, call `list_personas`. For an evaluation, call `get_run` with its public run short
  ID and report its state or completed public result.

Do not write a Document or start an evaluation. Use public short IDs and user-facing names; never
display internal UUIDs, principle IDs, or principle numbers. If I decline a tool permission prompt, stop. If the connector reports an authorization error,
tell me to reconnect from the client's connector settings or use `/mcp` in Claude Code. Do not retry
repeatedly.
