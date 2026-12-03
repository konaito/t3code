import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";

import * as AnalyticsService from "./AnalyticsService.ts";

it.effect("records nothing and needs no HTTP client", () =>
  Effect.gen(function* () {
    const analytics = yield* AnalyticsService.AnalyticsService;
    assert.isFalse(yield* analytics.record("test.event", { index: 1 }));
    assert.isFalse(yield* analytics.record("agent.feedback", {}, { anonymous: true }));
    yield* analytics.recordOwners([{ source: "connect", ownerId: "owner" }], "server");
    yield* analytics.flush;
  }).pipe(Effect.provide(AnalyticsService.layer)),
);
