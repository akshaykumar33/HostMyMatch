// Tests for .claude/hooks/guard-bash.mjs. Run: pnpm test:engineering
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const hook = fileURLToPath(new URL('../../.claude/hooks/guard-bash.mjs', import.meta.url));

function exitCodeFor(command) {
  const result = spawnSync(process.execPath, [hook], {
    input: JSON.stringify({ tool_name: 'Bash', tool_input: { command } }),
    encoding: 'utf8',
  });
  return result.status;
}

const allowed = [
  'pnpm test',
  'echo hi',
  'git status --short',
  'terraform plan',
  'terraform validate',
  'aws s3 ls',
  'aws sts get-caller-identity',
  'cp .env.example .env.example.bak',
  'cat README.md',
  'node .claude/hooks/session-status.mjs',
  'git push -u origin chore/repo-engineering-foundation',
  'git push --force-with-lease origin feat/x',
  'ls docs/environment',
  'git push -u origin feat/x; gh pr create --base main --head feat/x',
  'git push -u origin feat/x && echo main',
];

const blocked = [
  'terraform apply -auto-approve',
  'tofu destroy',
  'cdk deploy',
  'sam deploy --guided',
  'aws ec2 run-instances --image-id ami-1',
  'aws rds create-db-instance --x',
  'cat .env',
  'type .env.local',
  'cat ~/.aws/credentials',
  'cat ~/.ssh/id_ed25519',
  'aws configure get aws_secret_access_key',
  'git push origin main',
  'git push -u origin main; echo done',
  'git push origin master',
  'git push -f origin feat/x',
  'git push --force origin feat/x',
];

for (const command of allowed) {
  test(`allows: ${command}`, () => assert.equal(exitCodeFor(command), 0));
}
for (const command of blocked) {
  test(`blocks: ${command}`, () => assert.equal(exitCodeFor(command), 2));
}

test('blocks when hook input is not JSON', () => {
  const result = spawnSync(process.execPath, [hook], { input: 'not json', encoding: 'utf8' });
  assert.equal(result.status, 2);
});
