import { defineConfig } from "cf/config";

// An assets-only Worker: `cf build` runs `vite build` and serves `dist` as is.
// Every screen lives at `/` with its state in the query, so there's no SPA
// fallback; an unknown path is a plain 404.
export default defineConfig({
  worker: {
    name: "tva",
    compatibilityDate: "2026-12-01",
    domains: ["tva.solclarus.me"],
    workersDev: false,
  },
});
