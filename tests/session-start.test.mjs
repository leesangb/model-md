import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const hook = fileURLToPath(new URL('../plugins/model-md/hooks/session-start.mjs', import.meta.url));

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'model-md-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const project = join(dir, 'consumer project');
  const cwd = join(project, 'src');
  const codex = join(dir, 'codex');
  const claude = join(dir, 'claude');
  for (const path of [join(project, '.git'), cwd, codex, claude]) {
    mkdirSync(path, { recursive: true });
  }

  function run(harness, source, model) {
    const result = spawnSync(process.execPath, [hook, harness], {
      cwd,
      env: { ...process.env, CODEX_HOME: codex, CLAUDE_CONFIG_DIR: claude },
      input: JSON.stringify({ hook_event_name: 'SessionStart', cwd, source, model }),
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    if (!result.stdout.trim()) return '';
    const { hookSpecificOutput } = JSON.parse(result.stdout);
    assert.equal(hookSpecificOutput.hookEventName, 'SessionStart');
    return hookSpecificOutput.additionalContext;
  }
  return { dir, project, cwd, codex, claude, run };
}

test('Codex selects family then exact version, from user settings down to the working directory', (t) => {
  const { dir, project, cwd, codex, claude, run } = setup(t);
  writeFileSync(join(dir, 'AGENTS.sol.md'), 'outside project');
  writeFileSync(join(claude, 'AGENTS.sol.md'), 'other harness');
  writeFileSync(join(codex, 'AGENTS.sol.md'), 'user rules');
  writeFileSync(join(project, 'AGENTS.md'), 'native instructions');
  writeFileSync(join(project, 'AGENTS.sol.md'), 'project rules');
  writeFileSync(join(project, 'AGENTS.sol-6.2.md'), 'version rules');
  writeFileSync(join(cwd, 'AGENTS.sol.md'), 'directory rules');

  assert.equal(run('codex', 'startup', 'gpt-6.2-sol'), 'user rules\n\nproject rules\n\nversion rules\n\ndirectory rules');
  for (const model of ['gpt-5.6-sol', 'gpt-6.1-sol', 'gpt-6.20-sol']) {
    assert.equal(run('codex', 'startup', model), 'user rules\n\nproject rules\n\ndirectory rules');
  }
  assert.equal(run('codex', 'startup', 'gpt-6-astra'), '');
});

test('Claude compaction reads current files for the model in that event', (t) => {
  const { project, claude, run } = setup(t);
  writeFileSync(join(claude, 'AGENTS.sonnet.md'), 'personal');
  writeFileSync(join(project, 'AGENTS.sonnet-4.6.md'), 'original');
  writeFileSync(join(project, 'AGENTS.opus.md'), 'opus only');
  assert.equal(run('claude', 'startup', 'claude-sonnet-4-6'), 'personal\n\noriginal');

  writeFileSync(join(project, 'AGENTS.sonnet-4.6.md'), 'updated');
  assert.equal(run('claude', 'compact', 'claude-sonnet-4-6'), 'personal\n\nupdated');
  assert.equal(run('claude', 'compact', 'claude-opus-4-7'), 'opus only');
  assert.equal(run('claude', 'compact', undefined), '');
});
