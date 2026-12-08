# model-md

[한국어](./README.ko.md)

Install once to give Codex and Claude Code different Markdown instructions for each model, in any project. On session startup and after compaction, the plugin reads the files matching the model reported by the harness.

## Install

The hook requires Node.js 18 or later on your `PATH`. From this checkout, run the installer for the CLI you use:

```sh
./install codex
./install claude
```

Each command registers this checkout as a local marketplace and installs the plugin for your user account. Keep the checkout at that path. For Codex, open `/hooks`, review and trust the plugin's `SessionStart` hook, then start a fresh session. For Claude Code, start a fresh session in your project.

### Install directly from GitHub

**Codex CLI**

```sh
codex plugin marketplace add leesangb/model-md
codex plugin add model-md@model-md
```

**Claude Code**

```sh
claude plugin marketplace add leesangb/model-md
claude plugin install model-md@model-md --scope user
```

## Write instructions

Put `AGENTS.sol.md` in a project root to give every Sol version the same instructions. Add `AGENTS.sol-6.2.md` in that directory for rules specific to Sol 6.2.

| Active model | Example matching files, in load order |
| --- | --- |
| `gpt-5.6-sol` or `gpt-6.1-sol` | `AGENTS.sol.md`, then the file for that exact version if present |
| `gpt-6.2-sol` | `AGENTS.sol.md`, `AGENTS.sol-6.2.md` |
| `gpt-6-astra` | `AGENTS.astra.md`, `AGENTS.astra-6.md` |
| `claude-sonnet-4-6` | `AGENTS.sonnet.md`, `AGENTS.sonnet-4.6.md` |

You can also use the full model ID, for example `AGENTS.gpt-6.2-sol.md`. It loads last within its directory. Use lowercase filenames. Each matching file loads once per event.

For rules that apply across projects, place the files in `~/.codex/` for Codex or `~/.claude/` for Claude Code. The plugin honors `CODEX_HOME` and `CLAUDE_CONFIG_DIR`. It reads the user directory first, then each directory from the nearest Git root down to the session's working directory. Outside Git it uses the user directory and the working directory. It reads regular files and skips symbolic links. The harness continues to handle its own base instructions.

The hooks run for `startup` and `compact`. If the harness omits the model ID, the hook adds no instructions. This can happen in Claude Code's `-p` mode even when you pass `--model`. Switching models alone does not trigger these hooks.

## Extend to another harness

The installable package lives in `plugins/model-md/`. A harness adapter supplies its current model ID, working directory and user configuration directory to `readModelInstructions({ model, cwd, userDirectory })` in `src/model-instructions.mjs`. It delivers the returned text through the harness's context API. File selection and ordering are shared across adapters.

Run `node --test` from the repository root to check model matching and compact-time reloads.
