import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

const root = import.meta.dirname;
const alias = {
  lib: resolve(root, "lib"),
  components: resolve(root, "components"),
  // `server-only` chỉ có nghĩa trong bundle React Server; test chạy thẳng trên Node.
  "server-only": resolve(root, "tests/support/server-only.ts"),
};

export default defineConfig({
  test: {
    projects: [
      { resolve: { alias }, test: { name: "unit", include: ["tests/unit/**/*.test.ts"], environment: "node" } },
      {
        resolve: { alias },
        test: {
          name: "contract",
          include: ["tests/contract/**/*.test.ts"],
          environment: "node",
          setupFiles: ["tests/support/contract-setup.ts"],
          testTimeout: 20_000,
        },
      },
    ],
  },
});
