// Fails if commit messages or the pull request description carry AI attribution.
// John Alvin has corrected this by hand again and again, so CI checks it.
//
//   node scripts/check-commits.mjs origin/main..HEAD   checks the messages in a git range
//   echo "text" | node scripts/check-commits.mjs -     checks text from stdin
//
// A PR description can be passed in the PR_BODY environment variable.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const FORBIDDEN = [
  [/^\s*co-authored-by:.*(claude|anthropic)/im, 'a Co-Authored-By trailer naming Claude or Anthropic'],
  [/generated with .{0,3}claude/i, 'a "Generated with Claude" line'],
  [/noreply@anthropic\.com/i, 'an Anthropic noreply address'],
];

const source = process.argv[2];
if (!source) {
  console.error('usage: node scripts/check-commits.mjs <git range | ->');
  process.exit(2);
}
const messages =
  source === '-' ? readFileSync(0, 'utf8') : execFileSync('git', ['log', '--format=%B%x00', source], { encoding: 'utf8' });
const body = process.env.PR_BODY ?? '';

let failures = 0;
for (const [label, text] of [['a commit message', messages], ['the pull request description', body]]) {
  for (const [pattern, what] of FORBIDDEN) {
    if (pattern.test(text)) {
      console.error(`ATTRIBUTION: ${what} in ${label}`);
      failures++;
    }
  }
}
console.log(failures === 0 ? 'check-commits: clean' : `check-commits: ${failures} problem(s)`);
process.exit(failures === 0 ? 0 : 1);
