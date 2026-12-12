import { spawnSync } from 'node:child_process';
import { test, expect } from '@playwright/test';

// The attribution check itself needs a test, or it could stop catching anything without anyone noticing.
const run = (input: string, env: Record<string, string> = {}) =>
  spawnSync(process.execPath, ['scripts/check-commits.mjs', '-'], {
    input,
    encoding: 'utf8',
    env: { ...process.env, PR_BODY: '', ...env },
  });

test('plain commit messages pass', () => {
  expect(run('feat: add a thing\n\nIt does the thing.\n').status).toBe(0);
});

test('a Co-Authored-By trailer naming Claude fails', () => {
  const result = run('feat: add a thing\n\nCo-Authored-By: Claude Opus <noreply@anthropic.com>\n');
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('Co-Authored-By');
});

test('a "Generated with Claude Code" line in the PR description fails', () => {
  const result = run('feat: add a thing\n', { PR_BODY: 'Adds a thing.\n\nGenerated with [Claude Code](https://claude.com/claude-code)' });
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('pull request description');
});

test('a human co-author is allowed', () => {
  expect(run('feat: add a thing\n\nCo-Authored-By: A Friend <friend@example.com>\n').status).toBe(0);
});
