import { defineConfig, devices } from "@playwright/test";

// End-to-end checks against the production build, served by `vite preview`.
// Locally, PLAYWRIGHT_CHANNEL=chrome reuses an installed Chrome instead of
// Playwright's own browser download, and E2E_PORT moves the server off 4173
// (for a second checkout running at the same time).
const channel = process.env.PLAYWRIGHT_CHANNEL;
const port = Number(process.env.E2E_PORT ?? 4173);

export default defineConfig({
  testDir: "e2e",
  testMatch: "*.e2e.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Headless Chrome draws WebGL on the CPU: locally, two at a time.
  workers: process.env.CI ? undefined : 2,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${port}/`,
    trace: "retain-on-failure",
    // Stops the globes' animation loops, which otherwise redraw every frame
    // in software. A test about motion itself opts back in with test.use.
    reducedMotion: "reduce",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], channel },
      testIgnore: "*.phone.e2e.ts",
    },
    { name: "phone", use: { ...devices["Pixel 7"], channel }, testMatch: "*.phone.e2e.ts" },
  ],
  webServer: {
    // Always a fresh build, reusing no running preview. Types are `tsc`'s job.
    command: `pnpm exec vite build && pnpm preview --port ${port} --strictPort`,
    url: `http://localhost:${port}/`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
