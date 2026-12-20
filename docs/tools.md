# Tool reference

An Agency connection can use active clients available to the connected user. A Personal or legacy
grant may be scoped to one workspace. Find the client with `list_authorized_workspaces` and pass its
`workspaceSlug` to workspace tools on an Agency connection. The server checks current access on every
call. Inputs are strict and outputs are typed. Short IDs are the public identifiers in Unpitch URLs.

## Read

| Tool                    | Input                                        | Returns                                                                                              | Cost |
| ----------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---- |
| `list_authorized_workspaces` | Optional name or slug `query` and page `cursor` | Accessible workspaces and pagination within this connection | Free |
| `get_workspace_context` | workspace selector when required                                         | Workspace and organisation slugs, available credits, room left in the monthly integration limit and when it resets | Free |
| `list_documents`        | optional `limit` (1–50) and page `cursor`    | A bounded page of Documents with title, type and the revision identity each later read or edit must name | Free |
| `get_document`          | `documentShortId`                            | One Document with its typed content and current revision                                             | Free |
| `search_knowledge`      | `query`, optional `limit` (1–20)             | A small set of workspace-scoped Knowledge Base excerpts, each with its source                        | Free |
| `list_personas`         | optional `limit` (1–50) and page `cursor`    | Personas eligible for Simulation, marked standard or researched                                      | Free |
| `list_persona_roles` | Optional title or function query, page cursor and limit | Scoped roles, creation permission and current Standard price | Free |
| `get_run`               | `runShortId`                                 | Evaluation or Standard build state and public result when ready. A completed Quality Check or Simulation may include a private link    | Free |

## Write

| Tool              | Input                                                  | Returns                                                                 | Cost |
| ----------------- | ------------------------------------------------------ | ----------------------------------------------------------------------- | ---- |
| `create_document` | `idempotencyKey`, `title`, typed `content`, optional `projectShortId` | The new Document's short ID and revision                                | Free |
| `update_document` | `idempotencyKey`, `documentShortId`, `expectedRevision`, `expectedContentHash`, `expectedUpdatedAt`, and at least one of `title`, `projectShortId`, `content` | The new revision, or a conflict if the Document changed since your read | Free |
| `create_standard_persona` | `roleRef`, `expectedPriceCredits`, `idempotencyKey`, optional `facets` and user-sourced `situation` | An exact saved reader or a build to poll with `get_run` | Current Standard price for a new build, free reuse |

Every write and every run names an `idempotencyKey`, so a retry never creates a duplicate. `update_document` is
revision-checked: a stale revision returns a conflict instead of overwriting newer work. Read the
Document again and retry against the current revision.

### Comparing email variants

The assistant can create separate drafts to answer an outreach question. It checks every page
for title collisions and creates each copy with its own operation key. After creation or replay,
it reads the returned short ID and verifies the revision, hash and content before testing.
The original remains available as a baseline. No comparison calls `update_document`.

## Evaluate

| Tool                | Input                                                  | Returns                                                                                         | Cost                                                                          |
| ------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `run_quality_check` | `idempotencyKey`, `documentShortId`, `expectedRevision`, `expectedContentHash`, optional `quoteReference` | A run short ID to poll with `get_run`, or a five-minute quote to confirm when credits are needed | Confirm a returned quote with the same operation key                 |
| `quote_simulation`  | `idempotencyKey`, `documentShortId`, `expectedRevision`, `expectedContentHash`, `personaShortId`, `expectedPersonaUpdatedAt` | A five-minute quote with the price and the room left in the monthly limit; nothing is spent     | Free                                                                          |
| `run_simulation`    | the same fields as `quote_simulation` plus the `quoteReference` it returned | A run short ID to poll with `get_run`                                                           | The server quote sets the price for the requested run   |

Runs are asynchronous. Use the returned short ID and the same workspace to poll `get_run`.
The assistant chooses the checks needed for the question, tracks the budget across them and
handles each quote internally. Reading a saved result spends no credits.

### Reading a Persona Reaction

For a completed Simulation, `run.result.reactions[0]` describes what the simulated reader did.
The optional `run.result.analysis.answer` assesses the entire draft, including text the reader
may have skipped. It can recommend one change, ask a question with two possible paths, or
explain what to keep. Missing or unavailable Analysis leaves the reaction usable on its own.

When supplied, `run.resultUrl` is a private link to the tested version and the specific run.
Use it exactly as returned. It grants no access. Older responses can omit either field.
Quality Check keeps its own verdict and findings. A completed Quality Check can carry the same
private link to the version it checked.

## What is not here

The tools do not write to the Knowledge Base, edit existing Personas, build custom roles or start research, export data, or cross the
connected organisation's access boundary.
