# Hotel10 — Composio SDK 0.36.0

Isolated Node.js ESM integration package. The repository's current `main` branch has no application package manifest, Cloudflare Worker entrypoint, or Wrangler configuration, so this package is intentionally not wired into production.

## Requirements

- Node.js 22.22.3 or newer.
- Exactly one server-side credential mode:
  - **Preferred:** `COMPOSIO_API_KEY` — project API key for one Composio project.
  - **Consumer project:** `COMPOSIO_USER_API_KEY`, `COMPOSIO_ORG_ID`, and `COMPOSIO_PROJECT_ID` — user key plus organization/project nano IDs. Never send a `uak_...` key as a project key.
- The GitHub connected account must exist in the same Composio project scope being queried.

## Install and validate

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm audit --prod
```

The dependency is pinned to `@composio/core@0.36.0`. The lockfile is committed.

## Live read-only smoke test

Configure exactly one authentication mode in the local environment or server secret manager (never commit credentials), then:

```bash
pnpm smoke
```

The smoke test calls only `connectedAccounts.list({ toolkitSlugs: ["github"], limit: 100 })`, follows every cursor page, and reports active GitHub connections using minimal metadata. It does not create sessions, initiate OAuth, change accounts, execute GitHub writes, or deploy anything.

## Cloudflare Workers compatibility

Composio's official Worker example requires Node.js 22.22.3+ and the Wrangler `nodejs_compat` compatibility flag. The SDK can therefore be used in a Worker when that runtime configuration is applied. This package deliberately does not add a Worker entrypoint or deploy configuration: the repository's `main` branch currently has no Worker application to integrate with. Before wiring it into a real Worker, verify its actual entrypoint, compatibility date, `nodejs_compat`, secrets, authentication boundary, and private routing requirements. Do not create a new public endpoint just to test the SDK.

## Authentication and scope

- Project-key mode uses `new Composio({ apiKey: process.env.COMPOSIO_API_KEY })`.
- User-key mode uses `new Composio({ apiKey: null, userApiKey, orgId, projectId })`. The organization and project nano IDs must be supplied together; UUIDs are invalid.
- Prefer a project API key scoped to one project for application code. A user key can reach multiple projects and must remain server-side.
- Do not infer that the ChatGPT-hosted Composio MCP GitHub connection is available to the SDK until the live smoke test proves it independently.

## Current verification boundary

- Offline tests, installed SDK exports, pagination contract, lockfile, and dependency audit can be verified in the isolated integration environment.
- A live SDK request cannot be authenticated until one of the supported credentials is provided to the runtime secret store.
- No root application manifest or Worker entrypoint was found on `main`.
- No production branch, Cloudflare resource, permission, public endpoint, or paid service is changed by this package.

## Official references (checked 2026-12-28)

- https://docs.composio.dev/reference/authenticating-to-composio
- https://docs.composio.dev/reference/sdk-reference/typescript/connected-accounts
- https://docs.composio.dev/docs/consumer-agents
- https://docs.composio.dev/examples/cloudflare-workers
- https://www.npmjs.com/package/@composio/core
