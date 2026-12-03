# Tool reference

An Agency connection can use active clients available to the connected user. A Personal or legacy
grant may be scoped to one workspace. Find the client with `list_authorized_workspaces` and pass its
`workspaceSlug` to workspace tools on an Agency connection. The server checks current access on every
call. Inputs are strict and outputs are typed. Short IDs are the public identifiers in Unpitch URLs.

## Read

| Tool                    | Input                                        | Returns                                                                                              | Cost |
| ----------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---- |
| `list_authorized_workspaces` | Optional name or slug `query` and page `cursor` | Accessible workspaces and pagination within this connection | Free |
| `get_workspace_context` | workspace selector when required                                         | Workspace and organisation slugs, available evaluation capacity and credits, room left in the monthly integration limit and when it resets | Free |
| `list_documents`        | optional `limit` (1–50) and page `cursor`    | A bounded page of Documents with title, type and the revision identity each later read or edit must name | Free |
| `get_document`          | `documentShortId`                            | One Document with its typed content and current revision                                             | Free |
| `search_knowledge`      | `query`, optional `limit` (1–20)             | A small set of workspace-scoped Knowledge Base excerpts, each with its source                        | Free |
| `list_personas`         | optional `limit` (1–50) and page `cursor`    | Personas eligible for Simulation, marked standard or researched                                      | Free |
| `get_run`               | `runShortId`                                 | The run short ID, current state, and completed public result when ready; no result URL is returned    | Free |

## Write

| Tool              | Input                                                  | Returns                                                                 | Cost |
| ----------------- | ------------------------------------------------------ | ----------------------------------------------------------------------- | ---- |
| `create_document` | `idempotencyKey`, `title`, typed `content`, optional `projectShortId` | The new Document's short ID and revision                                | Free |
| `update_document` | `idempotencyKey`, `documentShortId`, `expectedRevision`, `expectedContentHash`, `expectedUpdatedAt`, and at least one of `title`, `projectShortId`, `content` | The new revision, or a conflict if the Document changed since your read | Free |

Every write and every run names an `idempotencyKey`, so a retry never creates a duplicate. `update_document` is
revision-checked: a stale revision returns a conflict instead of overwriting newer work. Read the
Document again and retry against the current revision.

## Evaluate

| Tool                | Input                                                  | Returns                                                                                         | Cost                                                                          |
| ------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `run_quality_check` | `idempotencyKey`, `documentShortId`, `expectedRevision`, `expectedContentHash`, optional `quoteReference` | A run short ID to poll with `get_run`, or a five-minute quote to confirm when credits are needed | Included capacity first; credits only after a confirmed quote                 |
| `quote_simulation`  | `idempotencyKey`, `documentShortId`, `expectedRevision`, `expectedContentHash`, `personaShortId`, `expectedPersonaUpdatedAt` | A five-minute quote with the price and the room left in the monthly limit; nothing is spent     | Free                                                                          |
| `run_simulation`    | the same fields as `quote_simulation` plus the `quoteReference` it returned | A run short ID to poll with `get_run`                                                           | The displayed quote is authoritative; credits are spent only after approval   |

Runs are asynchronous. Poll `get_run` until the result is ready, then summarize the returned result
and include its run short ID. The tool does not return a result URL. Present user-facing finding
names and omit internal principle identifiers and numbers.

## What is not here

The tools do not write to the Knowledge Base, create or edit Personas, export data, or cross the
connected organisation's access boundary.
