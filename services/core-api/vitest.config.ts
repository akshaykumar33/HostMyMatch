import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";

// NestJS dependency injection needs decorator metadata, which esbuild does not emit; SWC does.
export default defineConfig({
  plugins: [swc.vite({ module: { type: "es6" } })],
  test: { testTimeout: 20000, hookTimeout: 30000 },
});
