#!/usr/bin/env node
// PreToolUse guard for Bash/PowerShell: blocks commands that can spend money on
// cloud resources or expose secrets. Exit code 2 blocks the call and shows stderr to Claude.
// The owner can still run any of these themselves with the `!` prefix.
import { readFileSync } from 'node:fs';

let input;
try {
  input = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  console.error('guard-bash: could not parse hook input; blocking to be safe.');
  process.exit(2);
}

const command = String(input?.tool_input?.command ?? '');

const rules = [
  {
    pattern: /\b(terraform|tofu)\s+(apply|destroy|import)\b/i,
    reason: 'Terraform/OpenTofu apply, destroy and import change real infrastructure.',
  },
  { pattern: /\bcdk\s+(deploy|destroy|bootstrap)\b/i, reason: 'CDK deploy/destroy/bootstrap provisions AWS resources.' },
  { pattern: /\bsam\s+(deploy|delete)\b/i, reason: 'SAM deploy/delete changes AWS resources.' },
  { pattern: /\bpulumi\s+(up|destroy)\b/i, reason: 'Pulumi up/destroy changes cloud resources.' },
  {
    // aws <service> <verb>-... where the verb mutates or starts billable resources
    pattern: /\baws\s+[\w-]+\s+(create|run|start|put|delete|terminate|update|modify|attach|allocate|associate|register|deploy|invoke|publish|purchase|request)-?[\w-]*/i,
    reason: 'AWS CLI calls that create, start or change resources can incur charges.',
  },
  { pattern: /\.aws[\\/]credentials/i, reason: 'Reading AWS credential files can expose secrets.' },
  { pattern: /[\\/]\.ssh[\\/]|\bid_(rsa|ed25519)\b/i, reason: 'Reading SSH keys can expose secrets.' },
  {
    // a .env file as a whole word (.env, .env.local); .env.example is the safe template
    pattern: /(?:^|[\s'"=/\\])\.env(?:\.[A-Za-z0-9_-]+)?(?=$|[\s'"])/,
    reason: 'Reading .env files can expose secrets.',
    unless: /\.env\.example\b/,
  },
  { pattern: /\baws\s+configure\s+(get|export-credentials)/i, reason: 'Prints stored AWS credentials.' },
  // Push rules look only at the push itself: up to the next ;, & or | that starts another command.
  { pattern: /\bgit\s+push\b[^;&|\n]*\s(--force(?!-with-lease)|-f\b)/i, reason: 'Plain force-push is not allowed; use --force-with-lease after asking.' },
  { pattern: /\bgit\s+push\b[^;&|\n]*\s(origin\s+)?(main|master)\b/i, reason: 'Never push directly to main; push a feature branch and open a PR.' },
];

for (const rule of rules) {
  if (rule.pattern.test(command) && !(rule.unless && rule.unless.test(command))) {
    console.error(
      `Blocked by .claude/hooks/guard-bash.mjs: ${rule.reason}\n` +
        'HostMyMatch zero-cost and secrets policy (constitution §3, §4). ' +
        'Ask the owner; if approved they can run it with the ! prefix.',
    );
    process.exit(2);
  }
}
process.exit(0);
