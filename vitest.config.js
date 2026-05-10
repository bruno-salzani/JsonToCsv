import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.spec.js", "tests/integration/**/*.spec.js"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["script.js"],
    },
  },
});
