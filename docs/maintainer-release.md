# Maintainer release gate

The `unpitch-hosted` package, displayed to users as **Unpitch**, is intentionally DCR-only. Do not
publish, sync, or announce it as a working hosted connection until Unpitch's authorization server
supports Dynamic Client Registration for the hosted clients that will install it. The package
source can be published before that rollout with hosted sign-in clearly marked as unavailable.
Schema validation alone does not prove sign-in works.

## Verification during initial development — 14 October 2026

Production discovery advertises Dynamic Client Registration. Claude Desktop sign-in completed
through the GitHub marketplace, and the native connector exposes eleven MCP tools. A separate
synthetic review workspace exercised all eleven tools through Claude, including an explicitly
approved 40-credit Simulation. The owner connection was restored and verified afterward.
Document creation replay reused the same Document, a stale update returned a conflict, and an
included Quality Check completed without spending credits.

Claude Code installation, update to 0.2.2, and a fresh-session workspace read passed while
preserving the manual connection and public client identity. Version 0.3.0 adds seven commands
for eleven total in each package; package checks do not establish native execution of every command.

The installed ChatGPT/Codex desktop build 20156 (26.1007.30912) rejects the per-server
`extensions` field used by 0.3.1 before loading its tools. A native request also includes
`openid profile email phone offline_access`, which the previous server consent policy rejects.

Version 0.3.2 uses the basic portable HTTPS transport and native OAuth discovery. It removes the
optional AI onboarding launch and keeps the remaining setup skill bounded. The matching Unpitch
server change accepts only known identity scopes, shows the requested account fields before
consent, and keeps the grant on one explicitly selected workspace. That server candidate must
be reviewed and deployed before the package is released as a working ChatGPT connection.
The candidate has not completed a native ChatGPT sign-in or returned a real workspace response.

ChatGPT native install, account connection, and a real tool response remain unverified. Its
website's personal Plugins menu did not expose Add a marketplace when checked. Follow current
OpenAI documentation and inspect the actual client's UI instead of treating that older observation
as a restriction on all ChatGPT surfaces.

Claude's official directory submission for version 0.3.1 passed its security scan and awaits an
Anthropic reviewer; Publish was requested. It is not live. A source release and a directory
publication are separate states. OpenAI's official submission is a separate application through
its Platform Plugins portal; uploading a package creates a draft, not a published listing.

## Backend dependency

Verify the production authorization metadata used by `https://api.unpitch.ai/mcp`:

- protected-resource and authorization-server discovery complete without a manual client ID;
- the authorization-server metadata advertises a `registration_endpoint`;
- PKCE with `S256` is advertised and enforced;
- DCR accepts the redirect URIs supplied by supported Claude and ChatGPT clients;
- dynamically registered clients cannot reuse the Claude Code public client registration;
- a consent grant binds exactly one Unpitch workspace and requests only the intended identity
  scopes, without granting additional workspace permissions.

Do not widen the registered redirect URIs of the existing Claude Code client to make hosted clients
work. That client remains limited to `http://localhost:8080/callback` and is configured by the
documented manual `claude mcp add` command.

## Claude Code compatibility gate

The shipped Code identity remains `unpitch@unpitch`, and its commands use the manual server named
`unpitch`. The package must not add a `.mcp.json` or claim a plugin-scoped server until a clean
install and an update from the shipped package have both been tested with real authorization. A
future native connection must preserve existing manual connections or include a verified migration;
schema validation is not evidence for that path.

## Package checks

From the marketplace root, run:

```sh
node scripts/validate-package.mjs
node --test scripts/*.test.mjs
claude plugin validate --strict .
claude plugin validate --strict ./plugins/unpitch
claude plugin validate --strict ./plugins/unpitch-claude-code
```

Build secondary upload archives only after those checks pass:

```sh
node scripts/build-archives.mjs
```

Use the same source commit and manifest version for both catalog submissions. Point the Claude
submission at that commit and upload the hosted archive built from it to OpenAI. Commit listing
copy changes before building a release. Record the shared version and commit alongside each portal's
review status because approvals can arrive at different times.

## End-to-end checks after rollout

Use accounts with no prior Unpitch connector or cached authorization for the hosted checks. The
Claude Code compatibility check additionally needs one client with the shipped setup.

1. Open the [public Unpitch listing in Claude](https://claude.ai/directory/connectors/unpitch),
   add **Unpitch**, and confirm Claude offers to connect the account under **Connectors**.
2. In ChatGPT, open the [public Unpitch listing](https://chatgpt.com/plugins/plugin_asdk_app_6ad106d996588191b2a097c1891d859e),
   select **Install plugin**, then **Try in chat**. Verify the prompt to connect the account.
3. On each hosted client, connect Unpitch, choose one workspace, and call `get_workspace_context`
   in a new chat. In Claude, select **Try in chat** from the listing after connecting. Record the
   client version and the workspace returned.
4. Create a Document, update its exact revision, and force a stale-revision conflict to verify that
   newer content is not overwritten.
5. With a separately authorized test budget, verify that a price inquiry starts no evaluation.
   Request one Quality Check. Verify that the exact quote is confirmed internally, without a
   second chat prompt or a balance summary. Respect any host permission or budget restriction.
6. Ask why an existing draft is getting few replies. Check whether the assistant independently
   tests both wording and buyer reaction when relevant and explains the decision in one reply.
   Verify the exact private result link, user budget and absence of duplicate charges on retries.
   Use only user-facing finding names without internal principle IDs or numbers.
7. Ask whether adding a case study would help. Verify that the assistant creates and checks a
   separate variant without a save prompt. Confirm the original content, revision and hash stay
   unchanged, a retry creates no duplicate and each private link opens the tested version.
8. On a client with the shipped `unpitch@unpitch` plugin and manual `unpitch` server, sync this
   marketplace and update `unpitch@unpitch`. Verify all eleven `/unpitch` commands still use that
   server. On a clean client, run the documented marketplace, plugin, and `claude mcp add` commands.
   In both cases, run `/mcp`, select `unpitch`, and verify the existing public client returns to
   `http://localhost:8080/callback` without a client secret.

Only after these checks pass should the README's hosted installation paths be treated as verified.

## Standard buyer creation

Check the installed server advertises both role discovery and creation before promising this
flow. With an authorised test account, ask about a message for an absent catalog role.
Verify the assistant creates one saved Standard with the known circumstances, resumes the
original question and uses the same buyer on a second message. Verify a missing catalog role
never triggers an unrelated simulation. Test legacy access, read-only requests and a denied
workspace separately. Never spend credits in release verification without a test budget.
