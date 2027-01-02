// Packs the API into one file in Vercel's prebuilt layout: node scripts/build-vercel.mjs <folder>
// Deploy with: vercel deploy --prebuilt --prod --cwd <folder>
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { rolldown } from "rolldown";

const api = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(process.argv[2] ?? api, ".vercel/output");
const fn = join(out, "functions/index.func");
mkdirSync(fn, { recursive: true });
// NestJS looks for these only when they are installed; the API uses none of them.
const optional = [/^@nestjs\/(microservices|websockets|platform-socket\.io)/, "class-validator", "class-transformer", /^class-transformer\//, "pg-native"];
const bundle = await rolldown({ input: join(api, "src/vercel.ts"), platform: "node", external: optional, tsconfig: join(api, "tsconfig.json") });
await bundle.write({ file: join(fn, "index.cjs"), format: "cjs", codeSplitting: false });
writeFileSync(join(fn, ".vc-config.json"), JSON.stringify({ runtime: "nodejs24.x", handler: "index.cjs", launcherType: "Nodejs", shouldAddHelpers: false, regions: ["sin1"], maxDuration: 30 }));
writeFileSync(join(out, "config.json"), JSON.stringify({ version: 3, routes: [{ src: "/.*", dest: "/index" }] }));
console.log(`wrote ${out}`);
