# hotel10.

Canonical inventory architecture — v0.1

## Standards
- One canonical source of truth; versioned schema; UUID identities; granular asset/component/attribute records.
- Evidence-first: source, observed_at, recorded_at, verification state; unknown stays null; deduplicate without destroying originals.
- Separate observed, inferred and unverified facts. Preserve history and audit events.
- Private operational data stays in protected database; never commit guest data, credentials, network identifiers or private evidence.
- Android-first, responsive single-screen views, SVG visual grammar, compact density, light/dark, A4 portrait print, accessible labels and keyboard navigation.
- Material Design 3 principles; yellow/charcoal identity; typography consistent across surfaces.
- Intelligence cycle: observe, extract, relate, understand, create, validate, evolve.
- No new costs, public ports or expanded permissions. Read-only by default; confirm destructive actions.
- Data outputs: compact dashboards, HTML and PDF; authoritative definitions and design references maintained separately.

## Canonical model
Property → floor → space → asset → component → attribute → evidence. Separate operational events, inspections, maintenance, reservations and network observations. Each fact has provenance and temporal validity. Physical inventory is not inferred from templates.

## Status
Architecture specification only. Database migration, source import and end-to-end validation are pending.
