---
name: unpitch-context
description: Show the connected Unpitch workspace or answer a question about credits and monthly limits.
---

# Show Unpitch context

For a named client without a verified `workspaceSlug`, including a pending switch, handle client
selection first, outside this check. Never read the default or previous workspace instead.
Search `list_authorized_workspaces` by name across all pages, clarify ambiguous matches and
stop on failure. Use the unique match's slug for the single context read.

Call `get_workspace_context` once with the selected client's `workspaceSlug` when applicable.
This is a free read. Do not call a write or evaluation tool. For a connection check, give only
the returned workspace name. Report available credits and monthly limits only if asked. Use
the returned spendable balance and remaining monthly limit separately. If a value is unavailable,
say so. Never infer free evaluations from a balance or permission.

On `workspace_required`, end the check without claiming success or requesting sign-in.
If the client is unknown, ask which client to use and stop. Keep the original request for their
reply. Otherwise continue client selection with the supplied name. Never ask for it twice.

If authorization is denied, explain that installing the plugin did not connect the account and
invoke the `setup-unpitch` workflow. Do not retry repeatedly or claim a connection that the tool
did not verify.
