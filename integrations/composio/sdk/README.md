# Hotel10 — Composio SDK 0.36.0

Isolated Node.js ESM integration package. The repository root is not assumed to be an application runtime.

## Requirements

- Node.js 22.22.3 or newer.
- One of these server-side credential modes:
  - **Preferred:** `COMPOSIO_API_KEY` — project API key for one Composio project.
  - **Consumer project:** `COMPOSIO_USER_API_KEY`, `COMPOSIO_ORG_ID`, and `COMPOSIO_PROJECT_ID` — user key plus organization/project nano IDs. Never send a `uak_...` key as a project key.
- The GitHub connection must exist in the same Composio project scope being queried.

## Install and validate

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm test
```

The dependency is pinned to `@composio/core@0.36.0`.

## Live read-only smoke test

Configure exactly one authentication mode in the local environment or server secret manager (never commit credentials), then:

```bash
pnpm smoke
```

The smoke test calls only `connectedAccounts.list({ toolkitSlugs: ["github"], limit: 100 })`. It does not create sessions, initiate OAuth, change accounts, execute GitHub writes, or deploy anything.

## Consumer project scope

For user-key mode, the SDK requires both nano IDs: `org_...` and `proj_...`. Resolve them using Composio's documented consumer-project resolve endpoint with the user API key and organization nano ID. Do not guess IDs. A UUID is not a valid substitute.

## Current status and boundaries

- The package and offline tests are committed on an isolated integration branch.
- A hosted Composio MCP connection to GitHub is already verified separately; that does not prove the SDK's credential/project scope.
- The current execution sandbox has no Composio project/user API key, so a live SDK smoke test cannot yet be authenticated here.
- No root app entrypoint or confirmed Cloudflare Worker runtime was identified. This package is not deployed and must not be imported into a Worker until its runtime and secret bindings are verified.
- No production branch, Cloudflare resource, permissions, or public endpoint is changed.

## Official references

- https://docs.composio.dev/reference/authenticating-to-composio
- https://docs.composio.dev/docs/consumer-agents
- https://docs.composio.dev/reference/sdk-reference/typescript
- https://docs.composio.dev/reference/sdk-reference/typescript/connected-accounts
