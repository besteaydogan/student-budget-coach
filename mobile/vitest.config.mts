import { defineConfig } from "vitest/config";

// Date tests need a zone ahead of UTC to catch UTC-day mistakes.
process.env.TZ = "Europe/Istanbul";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"]
  }
});
