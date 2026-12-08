# model-md

[English](./README.md)

Codex와 Claude Code에 한 번 설치하면 어느 프로젝트에서든 모델별 Markdown 지침을 적용할 수 있다. 플러그인은 세션을 시작할 때와 대화를 압축한 직후에 현재 모델에 맞는 지침 파일을 읽는다.

## 설치

훅을 실행하려면 `PATH`에 Node.js 18 이상이 있어야 한다. 이 저장소를 클론했다면 루트 디렉터리에서 사용할 CLI에 맞는 명령을 실행한다.

```sh
./install codex
./install claude
```

설치 스크립트는 클론한 디렉터리를 로컬 마켓플레이스로 등록하고 사용자 계정에 플러그인을 설치한다. 로컬 마켓플레이스를 사용하려면 이 디렉터리를 같은 경로에 둔다.

### GitHub에서 바로 설치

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

Codex에서는 설치 후 `/hooks`를 열어 `model-md`의 `SessionStart` 훅을 확인하고 신뢰한 뒤 새 세션을 시작한다. Claude Code에서는 작업할 프로젝트에서 새 세션을 시작한다.

## 모델별 지침 작성

모든 Sol 버전에 적용할 지침은 프로젝트 루트의 `AGENTS.sol.md`에 쓴다. Sol 6.2에만 적용할 지침은 같은 디렉터리의 `AGENTS.sol-6.2.md`에 쓴다. 파일 이름에 버전을 넣으면 모델 버전 전체가 일치해야 한다.

| 사용 중인 모델 | 읽는 파일과 순서 |
| --- | --- |
| `gpt-5.6-sol` | `AGENTS.sol.md`, `AGENTS.sol-5.6.md` |
| `gpt-6.1-sol` | `AGENTS.sol.md`, `AGENTS.sol-6.1.md` |
| `gpt-6.2-sol` | `AGENTS.sol.md`, `AGENTS.sol-6.2.md` |
| `gpt-6-astra` | `AGENTS.astra.md`, `AGENTS.astra-6.md` |
| `claude-sonnet-4-6` | `AGENTS.sonnet.md`, `AGENTS.sonnet-4.6.md` |

`AGENTS.gpt-6.2-sol.md`처럼 전체 모델 ID를 지정한 파일은 같은 디렉터리에서 마지막으로 읽는다. 파일 이름에서 `AGENTS.` 뒤의 모델 이름은 소문자로 쓴다. 훅이 실행될 때마다 일치하는 파일을 각각 한 번씩 읽는다.

여러 프로젝트에 공통으로 적용하려면 Codex는 `~/.codex/`, Claude Code는 `~/.claude/`에 지침 파일을 둔다. `CODEX_HOME`이나 `CLAUDE_CONFIG_DIR`를 설정했다면 각 CLI에 지정한 경로를 사용한다. 플러그인은 사용자 설정 디렉터리를 먼저 읽고, 이어서 가장 가까운 Git 루트부터 세션의 작업 디렉터리까지 차례로 읽는다. Git 저장소 밖에서는 사용자 설정 디렉터리와 작업 디렉터리만 확인한다. 일반 파일을 읽고 심볼릭 링크는 건너뛴다. 기본 지침 파일은 각 CLI가 처리한다.

훅은 세션 시작(`startup`)과 대화 압축 직후(`compact`)에 실행된다. 세션 도중 모델만 바꾸면 다음 훅이 실행될 때 새 모델에 맞춰 파일을 고른다. CLI가 모델 ID를 생략하면 모델별 지침을 추가하지 않는다. Claude Code의 `-p` 모드에서는 `--model`을 지정해도 ID가 생략될 수 있다.

## 다른 하네스 지원 추가

설치되는 플러그인은 `plugins/model-md/`에 있다. 새 하네스를 연결하려면 현재 모델 ID, 작업 디렉터리, 사용자 설정 디렉터리를 공통 함수 `readModelInstructions({ model, cwd, userDirectory })`에 넘기고, 반환된 텍스트를 하네스의 컨텍스트에 추가한다. 파일 선택과 적용 순서는 이 함수에서 관리한다. [공통 함수 구현](./plugins/model-md/src/model-instructions.mjs)

저장소 루트에서 `node --test`를 실행하면 모델별 파일 선택과 압축 뒤 다시 읽기 동작을 검증할 수 있다.
