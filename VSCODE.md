# VS Code에서 이어서 하기

클라우드 세션에서 하던 작업을 내 컴퓨터 VS Code(Claude Code 확장)에서 그대로 이어 가는 방법이에요.

## 1. 처음 한 번만 준비

1. 설치: [VS Code](https://code.visualstudio.com/), [Git](https://git-scm.com/), [Node.js](https://nodejs.org/) LTS(20 이상)
2. 저장소 받기(터미널):
   ```
   git clone https://github.com/co2maker-cyber/3rd-.git
   cd 3rd-
   code .
   ```
3. VS Code가 **추천 확장(Claude Code)** 설치를 물으면 [설치]를 눌러요. 안 물으면 확장 탭에서 `anthropic.claude-code`를 찾아 설치해요. 설치 후 Claude 계정으로 로그인해요.
4. 시험 도구 준비: 메뉴 **터미널 → 작업 실행 → "처음 한 번: 준비"**(또는 터미널에서 `npm run setup`)

## 2. 이어서 작업하기

1. 받은 저장소를 최신으로: `git pull`
2. Claude Code 창을 열고 이렇게 말해요:
   > HANDOFF.md 불러와서 이어서 해줘
3. Claude가 `CLAUDE.md`(작업 규칙)와 `HANDOFF.md`(진행 상황)를 읽고 이어서 해요.

## 3. 자주 쓰는 것

| 하고 싶은 것 | 방법 |
|---|---|
| 브레드보드 열어 보기 | 작업 실행 → "브레드보드 열기" → http://localhost:8765/breadboard/ |
| 시험 전체 | 작업 실행 → "시험 전체" (또는 `npm test`) |
| 시험 몇 개만 | `npm test -- acct pricing` |
| 서버 없이 보기 | `breadboard/index.html` 더블클릭 |

## 4. 클라우드와 다른 점

- **main에 바로 반영**: 내 컴퓨터에서는 작업 브랜치 없이 `main`에서 작업하고 `git push`해요. 1분쯤 뒤 깃허브 페이지(https://co2maker-cyber.github.io/3rd-/breadboard/)에 나와요.
- **미리보기 아티팩트**: Claude Code에 claude.ai 아티팩트 도구가 없으면 아티팩트 업데이트는 건너뛰고 깃허브 페이지 주소만 줘요.
- **라이선스 비밀 열쇠**(`*PRIVATE*.jwk.json`)는 내 컴퓨터에만 두고 절대 커밋하지 않아요(.gitignore에 들어 있음).
