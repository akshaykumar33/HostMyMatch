// pnpm demo:up: starts the local database and sign-in service, and fills both with example data.
// The password for the example accounts is made up on this computer the first time and kept in
// .demo/ (ignored by git), so no password is ever committed.
import { execFileSync } from "node:child_process";
import { randomInt } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CLUBS, PEOPLE } from "@hostmymatch/demo-data";
import { assertLocal, seedDemo } from "@hostmymatch/db/seed-demo";
import { connections } from "@hostmymatch/db/migrate";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, ".demo");
const realmDir = join(out, "keycloak");
assertLocal(connections.app.host);
mkdirSync(realmDir, { recursive: true });

const WORDS = ["shuttle", "racket", "lotus", "cloud", "trophy", "court", "violet", "glove", "referee", "podium", "whistle", "bracket"];
const passwordFile = join(out, "password.txt");
if (!existsSync(passwordFile)) {
  const word = () => WORDS[randomInt(WORDS.length)];
  writeFileSync(passwordFile, `${word()}-${word()}-${randomInt(1000, 10000)}`);
}
const password = readFileSync(passwordFile, "utf8").trim();

const realm = JSON.parse(readFileSync(join(here, "keycloak", "hostmymatch-realm.json"), "utf8"));
const web = realm.clients.find((c) => c.clientId === "hostmymatch-web");
const sites = ["http://localhost:3100", "http://localhost:3200"];
web.redirectUris = sites.map((s) => `${s}/auth/callback`);
web.webOrigins = sites;
web.attributes["post.logout.redirect.uris"] = sites.map((s) => `${s}/`).join("##");
realm.users = PEOPLE.map((p) => ({
  id: p.id, username: p.email, email: p.email, emailVerified: true, enabled: true, firstName: p.first, lastName: p.last,
  credentials: [{ type: "password", value: password }],
}));
writeFileSync(join(realmDir, "hostmymatch-realm.json"), JSON.stringify(realm, null, 2));

execFileSync("docker", ["compose", "-f", join(here, "compose.yaml"), "--profile", "demo", "up", "-d", "--wait"], { stdio: "inherit" });
await seedDemo();

const clubsOf = (email) => CLUBS.flatMap((c) => c.members.filter((m) => m.email === email).map((m) => `${m.role} at ${c.name}`));
const lines = PEOPLE.map((p) => {
  const roles = clubsOf(p.email);
  return `| ${p.email} | ${p.first} ${p.last} | ${roles.length === CLUBS.length ? `${roles[0].split(" ")[0]} in every club` : roles.join(", ")} |`;
});
writeFileSync(join(out, "logins.md"), `# Example accounts (this computer only)\n\nPassword for all of them: \`${password}\`\n\n| Email | Name | Role |\n|---|---|---|\n${lines.join("\n")}\n`);
console.log(`\n${PEOPLE.length} example accounts are ready. Password for all of them: ${password}\nThe full list is in ${join(out, "logins.md")}`);
