#!/usr/bin/env node
// SessionStart hook: puts the current phase/milestone and the latest handover's
// "Next actions" into Claude's context, so every session resumes from files, not memory.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const out = [];

const statusPath = join(root, '.engineering/progress/status.md');
if (existsSync(statusPath)) {
  const status = readFileSync(statusPath, 'utf8');
  const head = status.split('\n## ')[0].split('\n').slice(0, 20).join('\n');
  out.push('HostMyMatch status (from .engineering/progress/status.md):', head);
}

const handoverDir = join(root, '.engineering/handovers');
if (existsSync(handoverDir)) {
  const latest = readdirSync(handoverDir).filter((f) => f.endsWith('.md') && f !== 'README.md').sort().pop();
  if (latest) {
    const text = readFileSync(join(handoverDir, latest), 'utf8');
    const next = text.split(/^## Next actions\s*$/m)[1]?.split(/^## /m)[0]?.trim();
    out.push(`\nLatest handover: .engineering/handovers/${latest}`);
    if (next) out.push('Next actions:', next);
  }
}

if (out.length) console.log(out.join('\n'));
