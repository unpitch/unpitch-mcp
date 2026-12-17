---
description: See the exact Simulation price before deciding to run it
allowed-tools: mcp__unpitch__list_documents, mcp__unpitch__get_document, mcp__unpitch__list_personas, mcp__unpitch__quote_simulation
---

Quote one Simulation for the Document and Persona I identify in $ARGUMENTS. This command must
never run a Simulation or spend credits.

If either selection is missing, show choices using `list_documents` or `list_personas` and ask.
For title lookup, follow every returned `nextCursor` unchanged as `cursor` until it is `null`
before deciding a match is unique or absent. Ask me to choose a public short ID when ambiguous,
or to supply one if pagination fails. Never guess either selection.

Read the current typed Document with `get_document`. Call `quote_simulation` with its exact
revision and content hash, the selected Persona's exact version timestamp, and a fresh
idempotency key for this quote. Reuse the key only for a retry of the same request.

Give the requested price and expiry for this Document and reader. Include the remaining
monthly limit only if asked. Stop here. A later request to run can use this exact quote
while it remains valid for the same inputs.
