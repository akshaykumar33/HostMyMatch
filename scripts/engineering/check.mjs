#!/usr/bin/env node
// Validates the engineering registries and regenerates the coverage report.
// Zero dependencies on purpose: it must run on a fresh clone with only Node installed.
//
//   node scripts/engineering/check.mjs           validate + write docs/engineering-coverage/report.md
//   node scripts/engineering/check.mjs --check   validate only; fail if the report is out of date (CI)

import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const checkOnly = process.argv.includes('--check');
const errors = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);

const TASK_STATUSES = ['todo', 'in-progress', 'blocked', 'review', 'done', 'dropped'];
const PRIORITIES = ['P0', 'P1', 'P2', 'P3'];
const RISKS = ['T0', 'T1', 'T2', 'T3', 'T4'];
const COVERAGE_STATUSES = [
  'identified', 'researched', 'designed', 'planned', 'implemented',
  'tested', 'benchmarked', 'reviewed', 'production-ready', 'deferred', 'not-applicable',
];
const EVIDENCE_REQUIRED_FROM = COVERAGE_STATUSES.indexOf('implemented');
const TRACKS = ['product', 'lab', 'theory'];
const ADR_HEADINGS = [
  'Context', 'Problem', 'Constraints', 'Alternatives considered', 'Decision', 'Rationale',
  'Consequences', 'Security implications', 'Cost implications', 'Reversibility', 'Verification criteria',
];

function readJson(relPath) {
  const full = join(root, relPath);
  if (!existsSync(full)) {
    fail(relPath, 'file is missing');
    return null;
  }
  try {
    return JSON.parse(readFileSync(full, 'utf8'));
  } catch (error) {
    fail(relPath, `invalid JSON (${error.message})`);
    return null;
  }
}

// Evidence counts when it is a command record or a path that exists in the repo.
function isValidEvidence(item) {
  if (typeof item !== 'string' || item.trim() === '') return false;
  if (item.startsWith('cmd:')) return item.length > 'cmd:'.length + 3;
  const path = item.split('#')[0];
  return existsSync(join(root, path));
}

// ---------- tasks ----------
const registry = readJson('.engineering/tasks/registry.json');
if (registry) {
  const tasks = registry.tasks ?? [];
  const milestones = new Set((registry.milestones ?? []).map((m) => m.id));
  const ids = new Set();
  for (const task of tasks) {
    const where = `task ${task.id ?? '(no id)'}`;
    if (!/^P\d{1,2}-\d{3}$/.test(task.id ?? '')) fail(where, 'id must look like P1-007');
    if (ids.has(task.id)) fail(where, 'duplicate id');
    ids.add(task.id);
    if (!task.title) fail(where, 'missing title');
    if (!TASK_STATUSES.includes(task.status)) fail(where, `unknown status "${task.status}"`);
    if (!PRIORITIES.includes(task.priority)) fail(where, `unknown priority "${task.priority}"`);
    if (!RISKS.includes(task.risk)) fail(where, `unknown risk tier "${task.risk}"`);
    if (!task.owner) fail(where, 'missing owner agent');
    else if (!existsSync(join(root, '.claude/agents', `${task.owner}.md`)) && task.owner !== 'owner')
      fail(where, `owner "${task.owner}" is not an agent in .claude/agents/ (or "owner")`);
    if (task.milestone && !milestones.has(task.milestone)) fail(where, `unknown milestone "${task.milestone}"`);
    if (!Array.isArray(task.acceptance) || task.acceptance.length === 0) fail(where, 'needs acceptance criteria');
    if (task.status === 'done') {
      const evidence = task.evidence ?? [];
      if (evidence.length === 0) fail(where, 'is done but has no evidence');
      for (const item of evidence) if (!isValidEvidence(item)) fail(where, `evidence not found: "${item}"`);
    }
    if (task.status === 'blocked' && !task.notes) fail(where, 'is blocked but notes do not say what unblocks it');
  }
  for (const task of tasks)
    for (const dep of task.dependsOn ?? [])
      if (!ids.has(dep)) fail(`task ${task.id}`, `depends on unknown task ${dep}`);
}

// ---------- coverage ----------
const coverage = readJson('.engineering/coverage/coverage.json');
const entries = coverage?.entries ?? [];
if (coverage) {
  const ids = new Set();
  for (const entry of entries) {
    const where = `coverage ${entry.id ?? '(no id)'}`;
    if (!/^[A-Z0-9]+(-[A-Z0-9]+)+$/.test(entry.id ?? '')) fail(where, 'id must look like DOMAIN-NAME');
    if (ids.has(entry.id)) fail(where, 'duplicate id');
    ids.add(entry.id);
    for (const field of ['domain', 'concept', 'track', 'status'])
      if (!entry[field]) fail(where, `missing ${field}`);
    if (!COVERAGE_STATUSES.includes(entry.status)) fail(where, `unknown status "${entry.status}"`);
    if (!TRACKS.includes(entry.track)) fail(where, `unknown track "${entry.track}"`);
    const rank = COVERAGE_STATUSES.indexOf(entry.status);
    const isProgressStatus = rank >= EVIDENCE_REQUIRED_FROM && rank <= COVERAGE_STATUSES.indexOf('production-ready');
    if (isProgressStatus) {
      const evidence = entry.evidence ?? [];
      if (evidence.length === 0) fail(where, `status "${entry.status}" requires evidence`);
      for (const item of evidence) if (!isValidEvidence(item)) fail(where, `evidence not found: "${item}"`);
    }
    if (entry.track === 'theory' && rank > COVERAGE_STATUSES.indexOf('researched') && rank <= COVERAGE_STATUSES.indexOf('production-ready'))
      fail(where, 'theory-track entries cannot go beyond "researched"');
  }
}

// ---------- ADRs ----------
const adrDir = join(root, 'docs/adr');
if (existsSync(adrDir)) {
  const files = readdirSync(adrDir).filter((f) => /^\d{4}-.+\.md$/.test(f)).sort();
  const seen = new Set();
  for (const file of files) {
    const number = file.slice(0, 4);
    if (seen.has(number)) fail(`docs/adr/${file}`, `ADR number ${number} is used twice`);
    seen.add(number);
    const text = readFileSync(join(adrDir, file), 'utf8');
    for (const heading of ADR_HEADINGS)
      if (!new RegExp(`^## ${heading}\\s*$`, 'm').test(text)) fail(`docs/adr/${file}`, `missing "## ${heading}"`);
    if (!/^- \*\*Status:\*\* (proposed|accepted|rejected|superseded by ADR-\d{4})\s*$/m.test(text))
      fail(`docs/adr/${file}`, 'status line must be proposed, accepted, rejected or "superseded by ADR-NNNN"');
  }
}

// ---------- coverage report ----------
function renderReport() {
  const domains = [...new Set(entries.map((e) => e.domain))].sort();
  const columns = ['identified', 'researched', 'designed', 'planned', 'implemented', 'tested', 'benchmarked', 'reviewed', 'production-ready', 'deferred', 'not-applicable'];
  const counts = (list) => columns.map((s) => list.filter((e) => e.status === s).length);
  const lines = [
    '# Engineering coverage report',
    '',
    '> Generated by `node scripts/engineering/check.mjs` from `.engineering/coverage/coverage.json`. Do not edit by hand.',
    '> A concept counts as implemented only with evidence (a file in the repo or a recorded command).',
    '',
    `Concepts tracked: **${entries.length}**. Implemented or beyond: **${entries.filter((e) => {
      const r = COVERAGE_STATUSES.indexOf(e.status);
      return r >= EVIDENCE_REQUIRED_FROM && r <= COVERAGE_STATUSES.indexOf('production-ready');
    }).length}**.`,
    '',
    '## By domain',
    '',
    `| Domain | ${columns.join(' | ')} |`,
    `|---|${columns.map(() => '---:').join('|')}|`,
    ...domains.map((d) => `| ${d} | ${counts(entries.filter((e) => e.domain === d)).join(' | ')} |`),
    `| **total** | ${counts(entries).map((n) => `**${n}**`).join(' | ')} |`,
    '',
    '## All concepts',
    '',
    '| ID | Domain | Concept | Track | Status | Evidence | Gaps |',
    '|---|---|---|---|---|---|---|',
    ...[...entries]
      .sort((a, b) => a.domain.localeCompare(b.domain) || a.id.localeCompare(b.id))
      .map((e) => `| ${e.id} | ${e.domain} | ${e.concept} | ${e.track} | ${e.status} | ${(e.evidence ?? []).map((x) => `\`${x}\``).join('<br>') || '—'} | ${e.gaps ?? ''} |`),
    '',
  ];
  return lines.join('\n');
}

const reportPath = join(root, 'docs/engineering-coverage/report.md');
if (coverage) {
  const report = renderReport();
  if (checkOnly) {
    const current = existsSync(reportPath) ? readFileSync(reportPath, 'utf8') : '';
    if (current !== report) fail('docs/engineering-coverage/report.md', 'out of date; run node scripts/engineering/check.mjs');
  } else {
    mkdirSync(dirname(reportPath), { recursive: true });
    writeFileSync(reportPath, report);
  }
}

if (errors.length) {
  console.error(`engineering check failed with ${errors.length} problem(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
const taskCount = registry?.tasks?.length ?? 0;
console.log(`engineering check passed: ${taskCount} tasks, ${entries.length} coverage entries${checkOnly ? '' : ', report written'}.`);
