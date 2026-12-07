import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { readModelInstructions } from '../src/model-instructions.mjs';

const { cwd, model } = JSON.parse(readFileSync(0, 'utf8'));
const userDirectories = {
  codex: process.env.CODEX_HOME || join(homedir(), '.codex'),
  claude: process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'),
};
const userDirectory = userDirectories[process.argv[2]];
const instructions = readModelInstructions({ cwd, model, userDirectory });
if (instructions) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: instructions },
  }));
}
