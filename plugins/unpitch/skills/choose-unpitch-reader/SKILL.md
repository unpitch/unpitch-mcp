---
name: choose-unpitch-reader
description: Determine who matters to an outreach decision. Browse saved readers, find catalog roles and create missing Standard Personas when needed.
---

# Choose an Unpitch reader

For a list, return only the relevant names, roles and type. For advice, explain who can
act on the offer and why. Handle the necessary builds internally. Do not narrate prices,
limits or tool steps unless asked or blocked. Never expose private inputs or internal IDs.

Resolve the intended client with `list_authorized_workspaces` and verify the unique match
with `get_workspace_context`. Never use the previous client after a failed switch.

## Find the buyers for this decision

1. Start from the offer and the action the message asks for. Identify who feels the problem,
   who owns the decision and who could block it. Test each role that could change the advice.
   Use the client's known context. Ask one question only if the answer changes the decision.
   Never substitute a similar title, industry or a recipient note for the intended role.
2. Use the verified client's `workspaceSlug` throughout. Read all pages of `list_personas`.
   Reuse a suitable saved reader with matching role and known conditions. A generated scenario
   is not evidence. Keep explicitly selected readers. If specific circumstances matter but
   the saved summary cannot verify them, use the exact Standard match below. A list, price,
   setup, read-only or result request alone never creates a buyer. Respect no-save instructions.
3. For a missing buyer, search `list_persona_roles` by title or function. Follow `nextCursor`
   with the same query. Try broader terms before concluding there is no match. Resolve by
   actual responsibilities. If the role is absent, say so, continue with supported checks and
   never claim a proxy is that buyer. Do not start research or create a custom role.
4. For a required Standard, check `creationAuthorized`, `priceCredits`, workspace eligibility
   and room for the build and intended checks. Honor the user's budget and host controls.
   If creation is unauthorised, explain that the connection needs updated permission once.
   A null price means creation is unavailable. Never guess a price. Otherwise call `create_standard_persona` without a separate chat prompt.
   Pass the exact `roleRef`, `priceCredits` as `expectedPriceCredits` and a fresh `idempotencyKey`.
   Use only known `facets` and user-stated or confirmed `situation` with `source` set to `user`
   and their circumstances as `text`. Omit unknowns. Never store guesses from the email.
   Keep facts about a single conversation in its reading context, outside the reusable buyer.
5. On `ready`, use `persona`. On `queued`, poll `get_run` with the returned run short ID.
   Require a completed `standard_persona_generation` and `run.result.persona`. Verify the role
   and use that Persona's `shortId` and `updatedAt` for the Simulation. Resume the original
   task with the same draft and readers across variants. Never restart a build to check it.
   A creation request alone ends with the saved buyer. Do not start an evaluation for it.
6. Retry a lost response only with the same key and identical inputs. On denial, incomplete
   lookup, conflict or failure, stop that branch. If the tools are absent or access needs
   renewal, explain the missing capability briefly. Never claim creation before it succeeds.
