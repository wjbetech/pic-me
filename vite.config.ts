import { defineConfig } from "vitest/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    tailwindcss(),
    {
      // Keep the full licence evidence and file hashes in the maintainer catalogue.
      // Vite's JSON plugin turns only these published fields into client code.
      name: "published-photo-fields",
      enforce: "pre",
      transform(code, id) {
        if (!id.split("?")[0].endsWith("/src/media/catalog.json")) return;
        return {
          code: JSON.stringify(JSON.parse(code), [
            "animalId",
            "file",
            "thumbnail",
            "showClue",
            "source",
            "title",
            "contributor",
            "license",
          ]),
          map: null,
        };
      },
    },
  ],
  // A large catalogue should never put even small photo bytes in the app bundle.
  build: { assetsInlineLimit: 0 },
  test: {
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    environment: "node",
    // Let jsdom provide per-window storage on Node versions with native Web Storage.
    execArgv: process.allowedNodeEnvironmentFlags.has(
      "--no-experimental-webstorage",
    )
      ? ["--no-experimental-webstorage"]
      : [],
    setupFiles: ["src/test/setup.ts"],
  },
});
