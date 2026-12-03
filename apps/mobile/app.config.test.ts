import { afterEach, expect, it, vi } from "vite-plus/test";

// Keep config parsing independent of local env files and build credentials.
vi.mock("../../scripts/lib/public-config.ts", () => ({
  loadRepoEnv: () => ({
    APP_VARIANT: process.env.APP_VARIANT,
    // app.config.ts copies this into process.env, where an undefined value becomes "undefined".
    ...(process.env.T3CODE_EAS_PROJECT_ID
      ? { T3CODE_EAS_PROJECT_ID: process.env.T3CODE_EAS_PROJECT_ID }
      : {}),
  }),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

async function loadConfig(variant: string | undefined, easProjectId?: string) {
  vi.resetModules();
  vi.stubEnv("APP_VARIANT", variant);
  vi.stubEnv("T3CODE_EAS_PROJECT_ID", easProjectId);
  return (await import("./app.config.ts")).default;
}

it.each(["prod", ""])("rejects APP_VARIANT=%j before selecting production IDs", async (value) => {
  await expect(loadConfig(value)).rejects.toThrow(
    "APP_VARIANT must be development, preview, or production.",
  );
});

it.each([
  [undefined, "com.t3tools.t3code"],
  ["development", "com.t3tools.t3code.dev"],
  ["preview", "com.t3tools.t3code.preview"],
  ["production", "com.t3tools.t3code"],
])("keeps the iOS and Android identifiers for APP_VARIANT=%j", async (value, identifier) => {
  const config = await loadConfig(value);
  expect(config.ios?.bundleIdentifier).toBe(identifier);
  expect(config.android?.package).toBe(identifier);
});

it.each([undefined, "development", "preview", "production"])(
  "contacts no hosted T3 Code service for APP_VARIANT=%j",
  async (value) => {
    const config = await loadConfig(value);
    expect(JSON.stringify(config)).not.toMatch(/t3\.codes|u\.expo\.dev|d763fcb8|axiom|pingdotgg/);
    expect(config.updates).toBeUndefined();
    expect(config.runtimeVersion).toBeUndefined();
    expect(config.owner).toBeUndefined();
    expect(config.extra?.eas).toBeUndefined();
    expect(config.extra?.observability).toBeUndefined();
    expect(config.ios?.associatedDomains).toBeUndefined();
    expect(config.android?.intentFilters).toBeUndefined();
  },
);

it("passes T3CODE_EAS_PROJECT_ID to EAS builds", async () => {
  const config = await loadConfig(undefined, " 11111111-2222-3333-4444-555555555555 ");
  expect(config.extra?.eas).toEqual({ projectId: "11111111-2222-3333-4444-555555555555" });
});
