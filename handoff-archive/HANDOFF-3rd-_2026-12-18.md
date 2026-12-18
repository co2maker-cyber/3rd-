# HANDOFF — 3rd-
저장: 2026-12-18 / 사유: 컨텍스트 윈도우 60% 초과(대화 길어짐)

## 진행 중 (중단 지점)
- 없음. 2회차 작업 시작 전 저장. 미저장 변경 없음(main = eca9e95)

## 승인 대기 / 답변 대기
- 없음

## 목표
- `co2maker-cyber/3rd-` `breadboard/index.html`(단일 HTML 약 1.37만 줄): 브레드보드+회로도+PCB+3D 편집·시뮬레이터. 사용자 요청마다 기능 추가
- 오토파일럿 진행 중(1시간마다): 상태 파일 `/home/user/3rd-/AUTOPILOT.md` = 유일한 진행 기록, 먼저 읽을 것

## 현황
- 브랜치 `ccr-957126bc-kqjtgb` = main = `42a988d`. 아티팩트 v146 = 같은 판
✓ ⑰ btncnt 검토: COUNT RC 걸러내기(47k 풀업·4.7k·4.7µF) → 뗄 때 튐 두 번 셈 막음, RESET 풀다운 470Ω. ledKit `btn(p,ohm)`·`sw(p,on,ohm)` 풀다운 값 지정
✓ 예제 ⓢ6 `sx6` 신호등: 아두이노 우노(auno3) + 74LS193(9 LOAD 후 DOWN) → 74LS47 → 공통 애노드 7세그 + LED R D11·Y D10·G D9, 칩마다 0.1µF. 코드 `SXCODE.tl`: DOWN 딱 9번(for), QA~QD INPUT_PULLUP(D4~D7), 켤 때 세 불 0.5초 + selfTest(노란불 깜빡 1 불러오기·2 읽기·3 UP/DOWN 바뀜·4 DOWN 안 먹음), 0 대신 15면 전원 점검 안내. 시험 `tests/ui/traffic.js`
✓ 사용자 실물 신호등 원인 = 7세그 획 330Ω 안 꽂음(시리얼 `1 15(?0)`, 1이 9로) → 저항 꽂고 해결
✓ 아두이노 실행기 `chg`/`setOut`: 드래그 중에도 settle(그림만 미룸), 반영 전 같은 핀 다시 바뀌면 먼저 settle → 짧은 펄스 에지 보존
✓ 부품 백과(`#wikiDlg`, 도구 막대 [부품 백과]): 465개, 도구 막대 아래로 슬라이드 펼침(`.wdrawer`, 다시 누르면 접힘), 분류 단추 전체+9(`wikiCat` store), 하위 분류 details 접기, 문서=설명·기본정보·핀배치도(pinoutSVG)·핀역할·진리표·쓰이는 예제·[보드에 놓기]. 기본 부품 설명 `WIKIBASIC`. 시험 `tests/ui/wiki.js`
✓ [점검] 새 경고: 7세그 획 저항 빠짐(획 줄에 저항 0개 + COM 강전원), 74LS 입력 큰 풀다운(입력수×0.4mA×R>0.8V), 정보: 바이패스 커패시터 수 < 칩 수
✓ 시뮬레이터: 74LS 입력 큰 풀다운 줄을 HIGH로 계산(`lsPull`, 레벨 계산 뒤) — 사용자 승인(Q1)
✓ 예제 풀다운 고침: ls47·cnt555·trseg·pasys·icDemo(lg2 등, 74LS 입력 수로 1k/470/220)·cnt20 ⑭·cnt60·sync10. counter(74HC161→CD4511) 획 330Ω 7개(28~34열 홈 걸침)
✗ `tests/ui/cnt60.js` FAIL(36까지만 셈) — 바꾸기 전 코드로도 FAIL, 시간 재는 시험(환경 느림 추정, 미확인)

## 결정사항
- 바이패스 0.1µF는 예제에 안 넣고 [점검] '정보'만 — 사용자 Q2
- 74LS 계산 사용자 Q1 '바꾸기'
- ⓢ6 74LS192→74LS193 — 사용자 요청, 핀 같음. 이름 "아두이노 우노(UNO R3형 호환 보드)"는 메뉴만(COPYRIGHT 8절 기록)

## 이슈/주의
- 사용자: 한국어 쉬운 말(~해요), 즉시 구현, 긴 시험 짧게. 답마다 미리보기 링크 + 깃허브 페이지
- CLAUDE.md: 시험 → 커밋 → 브랜치 push → `git push origin HEAD:main`(묻지 않음) → 아티팩트 publish(url 지정, "live 못 봄" 거절 시 같은 파일 다시 publish)
- 커밋 끝줄: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` / `Claude-Session: https://claude.ai/code/session_01Y4YTP48vpTM29RzzpT3A5Y`
- 정보(info) 경고 추가 후 SIM.warns 전체를 세는 시험은 `w[0]!=='info'` 필터 필요(cnt555·hct 고침)
- 정상 비PASS: guide-sync "같아요", display-glow "errs []", sweep-* 요약, sweep-lists "sch bad4", sweep-buttons "[]"
- 오토파일럿 예약: trig_01PZGKqVXgEXufV4Dfsi4t95(매시 32분, 이 세션으로). 멈춤 요청 시 update_trigger enabled=false

## 다음 할 일 (AUTOPILOT.md와 같음)
1. [목표1] 떠 있는 CMOS(74HC·CD4000) 입력: 스위치 끈 상태까지 검사, 걸리는 예제 고치기
2. [목표1] LED 전류 과다, 버튼 → 카운터 CLK 직결(디바운스 없음) 예제 찾기
3. [목표2] 전체 시험 4묶음(cnt60 FAIL부터)
4. [목표3] schToBoard가 trcnt N1·N5~7 못 잇는 원인
5. [목표4] 부품 백과 "실물 주의" 칸(74LS47·90·192·193, NE555, CD4511 등)

## 참조
- 파일: /home/user/3rd-/breadboard/index.html, /home/user/3rd-/AUTOPILOT.md, /home/user/3rd-/breadboard/README.md, /home/user/3rd-/CLAUDE.md
- 예제 검사 스크립트(재작성 필요): 모든 `$('ex').options` 돌며 sw on/off 두 상태로 `SIM.warns` 필터
- 명령(전체 시험): `cd /home/user/3rd-/breadboard && ls tests/ui/*.js tests/*.js | xargs -P 4 -I{} sh -c 'node {} 2>&1 | tail -1 | sed "s|^|{}: |"'`
- 아티팩트: https://claude.ai/artifact/MESkx63X1tB2CcvhD3hqSJ · 깃허브 페이지: https://co2maker-cyber.github.io/3rd-/breadboard/
