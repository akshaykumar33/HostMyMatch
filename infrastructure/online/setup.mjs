// Prepares the online database and gives the API and the website their own limited logins.
//   vercel env run -e development --cwd <linked folder> -- node infrastructure/online/setup.mjs [--seed]
// `vercel env run` supplies the database owner's login in memory. New random passwords are made on
// every run and go straight to Vercel as secrets: none is printed or written to a file. Because the
// passwords change, deploy the API and the website again afterwards.
import { randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";

const WEB = "hostmymatch-app", API = "hostmymatch-api";
const { PGHOST, PGHOST_UNPOOLED, PGDATABASE, PGUSER, PGPASSWORD } = process.env;
if (!PGHOST_UNPOOLED || !PGPASSWORD) throw new Error("Run this through `vercel env run`, as shown at the top of this file");

const password = () => randomBytes(32).toString("base64url");
const app = password(), web = password();
Object.assign(process.env, {
  PGHOST: PGHOST_UNPOOLED, POSTGRES_PORT: "5432", POSTGRES_SUPERUSER: PGUSER, POSTGRES_SUPERUSER_PASSWORD: PGPASSWORD,
  HMM_MIGRATOR_PASSWORD: password(), HMM_APP_PASSWORD: app, HMM_WEB_PASSWORD: web,
});

const { migrate } = await import("../../data/migrate.mjs");
await migrate();
if (process.argv.includes("--seed")) {
  const { seedDemo } = await import("../../data/seed-demo.mjs");
  await seedDemo({ online: true });
}

/** The value goes in through stdin, so it never appears in a process list. */
function put(project, name, value, type) {
  execFileSync(`npx --no-install vercel env add ${name} -e production -p ${project} --type ${type} --force --confirm-name ${name} --yes`, { shell: true, input: value, stdio: ["pipe", "ignore", "pipe"] });
  console.log(`set ${name} on ${project}`);
}
put(API, "HMM_APP_PASSWORD", app, "secret");
put(API, "PGHOST", PGHOST, "config");
put(API, "PGDATABASE", PGDATABASE, "config");
put(WEB, "HMM_WEB_PASSWORD", web, "secret");
put(WEB, "SESSION_DB_HOST", PGHOST, "config");
put(WEB, "SESSION_DB_NAME", PGDATABASE, "config");
