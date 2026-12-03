import { assert, it } from "@effect/vitest";

import { allowedFor } from "./relayTracing.ts";

it("relay tracing waits for the desktop shell's telemetry opt-out", () => {
  assert.isFalse(allowedFor({ T3CODE_DESKTOP_SHELL_DISCOVERY_PENDING: "1" }, undefined));
  assert.isFalse(allowedFor({ T3CODE_TELEMETRY_ENABLED: "false" }, undefined));
  assert.isFalse(
    allowedFor(
      {},
      { organization: "Example Corp", lockedSettings: [], limits: { telemetry: false } },
    ),
  );
});
