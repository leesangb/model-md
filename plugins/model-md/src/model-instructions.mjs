import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';

function modelSelectors(model) {
  if (typeof model !== 'string') return [];
  const id = model.trim().toLowerCase().split('/').at(-1).replace(/\[1m\]$/, '');
  if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(id)) return [];

  const name = id.replace(/-\d{8}$/, '');
  const versionFirst = /^(?:gpt|claude)-(?<version>\d+(?:[.-]\d+)*)-(?<family>[a-z][a-z0-9-]*)$/;
  const familyFirst = /^(?:claude-)?(?<family>[a-z][a-z0-9-]*?)-(?<version>\d+(?:[.-]\d+)*)$/;
  const parts = versionFirst.exec(name)?.groups ?? familyFirst.exec(name)?.groups;
  if (!parts) return [id];

  const { family, version } = parts;
  return [...new Set([family, `${family}-${version.replaceAll('-', '.')}`, id])];
}

function projectDirectories(cwd) {
  const directories = [];
  for (let dir = cwd; ; dir = dirname(dir)) {
    directories.push(dir);
    if (existsSync(join(dir, '.git'))) return directories.reverse();
    if (dir === dirname(dir)) return [cwd];
  }
}

export function readModelInstructions({ cwd, model, userDirectory }) {
  const selectors = modelSelectors(model);
  if (!selectors.length || !isAbsolute(cwd)) return '';
  const directories = new Set([resolve(userDirectory), ...projectDirectories(resolve(cwd))]);
  const contents = [];
  for (const directory of directories) {
    for (const selector of selectors) {
      const file = join(directory, `AGENTS.${selector}.md`);
      if (!lstatSync(file, { throwIfNoEntry: false })?.isFile()) continue;
      const text = readFileSync(file, 'utf8');
      if (text.trim()) contents.push(text);
    }
  }
  return contents.join('\n\n');
}
