# Hotel10 — Composio SDK 0.36.0

This is an isolated Node.js ESM integration package. It does not assume the repository root is an application runtime: the current repository root contains architecture documentation and integration checks, not a root package manifest.

## Requirements

- Node.js 22.22.3 or newer.
- A Composio **project API key** stored in the server's secret manager as `COMPOSIO_API_KEY`.
- Existing GitHub connected account in the same Composio project.

## Install and validate

From this directory:

```bash
pnpm install
pnpm check
pnpm test
```

The dependency is pinned exactly to `@composio/core@0.36.0`; `pnpm-lock.yaml` records the resolved dependency graph.

## Live, read-only smoke test

Set `COMPOSIO_API_KEY` in the local environment or secret manager (never in source control), then run:

```bash
pnpm smoke
```

The smoke test calls only `connectedAccounts.list({ toolkitSlugs: ["github"], limit: 100 })`. It does not create sessions, initiate OAuth, change accounts, execute GitHub writes, or deploy anything.

## Authentication boundary

- This package accepts a project API key only.
- It explicitly rejects a `uak_...` user key in the project-key slot.
- The consumer-project flow is separate and requires a user API key plus both organization and consumer-project nano IDs. Do not guess those IDs or silently broaden the credential scope.
- The GitHub connection visible in ChatGPT's hosted Composio MCP is not proof that the same connection is available in this SDK project's account scope. The live smoke test must establish that independently.

## Current limitations

The repository does not contain a root application manifest or a confirmed Worker runtime entrypoint. This package is therefore a reusable, separately installable integration module, not a production deployment. Do not import it into a Cloudflare Worker until the Worker entrypoint, runtime compatibility, secret bindings, and project API key scope have been verified.

## Official references

- https://docs.composio.dev/reference/sdk-reference/typescript
- https://docs.composio.dev/reference/sdk-reference/typescript/connected-accounts
- https://docs.composio.dev/reference/authenticating-to-composio
- https://www.npmjs.com/package/@composio/core
