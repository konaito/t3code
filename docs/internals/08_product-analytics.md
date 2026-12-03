# Product analytics

This fork sends no product analytics, agent feedback, or relay traces.
[`AnalyticsService`](../../apps/server/src/telemetry/AnalyticsService.ts) keeps its interface so
call sites match upstream, but its layer records nothing and needs no HTTP client. Agent feedback is
off through the `agentFeedback` capability, so its MCP tools are never offered.

Do not add delivery to a service the user did not configure. Diagnostics go only to the OTLP
receivers a user enters (see [04_observability.md](../operations/04_observability.md)).

## Identity

- **Identity never comes from a provider.** Do not read a provider's sign-in files or derive an id
  or owner from a user's OpenAI, Claude, or other provider account, even hashed.
- **Hash everywhere with [one helper](../../packages/shared/src/telemetryId.ts).** Clients and
  servers hash with the same SHA-256 helper so IDs correlate.
