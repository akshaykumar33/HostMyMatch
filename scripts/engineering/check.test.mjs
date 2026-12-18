// Tests for the engineering checker and for the structure of agents and skills.
// Run: pnpm test:engineering
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));

// Copies just what the checker reads into a temp dir, so failure cases never touch the real repo.
function sandbox() {
  const dir = mkdtempSync(join(tmpdir(), 'hmm-check-'));
  for (const p of ['scripts/engineering/check.mjs', '.engineering/tasks', '.engineering/coverage', '.claude/agents', 'docs'])
    cpSync(join(root, p), join(dir, p), { recursive: true });
  // evidence paths in the real registry must still resolve inside the sandbox
  for (const p of ['.engineering', '.claude', 'scripts', 'CLAUDE.md', 'AGENTS.md', 'README.md', 'CONTRIBUTING.md', 'SECURITY.md', '.gitignore', '.gitattributes', '.editorconfig'])
    cpSync(join(root, p), join(dir, p), { recursive: true });
  return dir;
}
const run = (dir) =>
  spawnSync(process.execPath, [join(dir, 'scripts/engineering/check.mjs')], { encoding: 'utf8' });
const editJson = (dir, rel, fn) => {
  const path = join(dir, rel);
  const data = JSON.parse(readFileSync(path, 'utf8'));
  fn(data);
  writeFileSync(path, JSON.stringify(data, null, 2));
};

test('the real repository passes the checker', () => {
  const r = spawnSync(process.execPath, [join(root, 'scripts/engineering/check.mjs'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('rejects a done task without evidence', () => {
  const dir = sandbox();
  try {
    editJson(dir, '.engineering/tasks/registry.json', (d) => { d.tasks[0].evidence = []; });
    const r = run(dir);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /is done but has no evidence/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('rejects evidence that points to a missing file', () => {
  const dir = sandbox();
  try {
    editJson(dir, '.engineering/tasks/registry.json', (d) => { d.tasks[0].evidence = ['docs/does-not-exist.md']; });
    assert.match(run(dir).stderr, /evidence not found/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('rejects an unknown dependency and a duplicate id', () => {
  const dir = sandbox();
  try {
    editJson(dir, '.engineering/tasks/registry.json', (d) => {
      d.tasks[1].dependsOn = ['P9-999'];
      d.tasks.push({ ...d.tasks[0] });
    });
    const r = run(dir);
    assert.match(r.stderr, /depends on unknown task P9-999/);
    assert.match(r.stderr, /duplicate id/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('rejects coverage marked implemented without evidence', () => {
  const dir = sandbox();
  try {
    editJson(dir, '.engineering/coverage/coverage.json', (d) => {
      d.entries.push({ id: 'TEST-FAKE', domain: 'test', concept: 'fake', track: 'product', status: 'implemented', evidence: [] });
    });
    assert.match(run(dir).stderr, /requires evidence/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('rejects a theory-track entry claiming implementation', () => {
  const dir = sandbox();
  try {
    editJson(dir, '.engineering/coverage/coverage.json', (d) => {
      d.entries.push({ id: 'TEST-THEORY', domain: 'test', concept: 'x', track: 'theory', status: 'tested', evidence: ['README.md'] });
    });
    assert.match(run(dir).stderr, /theory-track entries cannot go beyond/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('rejects an ADR missing required headings', () => {
  const dir = sandbox();
  try {
    mkdirSync(join(dir, 'docs/adr'), { recursive: true });
    writeFileSync(join(dir, 'docs/adr/0999-bad.md'), '# ADR-0999\n\n- **Status:** proposed\n\n## Context\n');
    assert.match(run(dir).stderr, /0999-bad\.md: missing "## Problem"/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// ---------- structure of agents and skills ----------
const AGENT_SECTIONS = [
  'Role and objective', 'Domain expertise', 'Responsibilities', 'Scope of authority', 'Required inputs',
  'Required skills', 'Available tools', 'Tool restrictions', 'File ownership', 'Expected deliverables',
  'Dependencies', 'Acceptance criteria', 'Security requirements', 'Cost restrictions', 'Review requirements',
  'Escalation conditions',
];
const frontmatter = (text) => {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? Object.fromEntries(m[1].split(/\r?\n/).map((l) => [l.split(':')[0].trim(), l.slice(l.indexOf(':') + 1).trim()])) : null;
};

for (const file of readdirSync(join(root, '.claude/agents')).filter((f) => f.endsWith('.md'))) {
  test(`agent ${file} has valid frontmatter and all 16 sections`, () => {
    const text = readFileSync(join(root, '.claude/agents', file), 'utf8');
    const fm = frontmatter(text);
    assert.ok(fm, 'missing frontmatter');
    assert.equal(fm.name, file.replace(/\.md$/, ''), 'name must match the file name');
    assert.ok(fm.description && fm.description.length > 40, 'description too short to route on');
    for (const section of AGENT_SECTIONS) assert.ok(text.includes(`**${section}.**`), `missing section "${section}"`);
  });
}

for (const dir of readdirSync(join(root, '.claude/skills'))) {
  test(`skill ${dir} has frontmatter, steps, a quality gate and an output`, () => {
    const text = readFileSync(join(root, '.claude/skills', dir, 'SKILL.md'), 'utf8');
    const fm = frontmatter(text);
    assert.equal(fm?.name, dir, 'name must match the folder');
    assert.ok(fm.description.length > 60, 'description too short');
    assert.match(text, /^## (Steps|Steps for|Procedure|Rules|Design principles)/m, 'no procedure section');
    assert.match(text, /^## Quality gate/m, 'no quality gate');
    assert.match(text, /^## (Expected output|Output)/m, 'no expected output');
  });
}
