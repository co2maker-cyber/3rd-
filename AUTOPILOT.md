# AUTOPILOT

(1차 오토파일럿 12-18 ~ 12-30 기록은 `handoff-archive/AUTOPILOT-2026-12-18.md`)

## 목표
브레드보드 CAD(`breadboard/`)에서 고칠 것을 찾아 전부 자동으로 고친다(사용자 2026-12-30 지시: "고칠 게 있으면 오토파일럿으로 자동으로 전부 고쳐").
완료 조건: 아래 "다음 할 일"이 모두 끝나고, 전체 시험이 한 번에 모두 통과하며, 새로 한 바퀴 점검해도 고칠 것이 안 나온다.

## 규칙
- 작업 위치: 이 세션의 `/home/user/3rd-`, 작업 브랜치 `ccr-957126bc-kqjtgb`
- 묻지 않고 하는 일(사용자 지시 + `CLAUDE.md`): 오류 수정 → 시험 → 커밋 → 브랜치 push → `git push origin HEAD:main` → 아티팩트 slug a3d750e4-baf8-4b3e-a79c-75bc6d26dbdb 업데이트(publish_files, base_version은 get_artifact로)
  - push는 이 한 줄 그대로만: `git push -q -u origin ccr-957126bc-kqjtgb && git push -q origin HEAD:main && git rev-parse --short origin/main` (저장소 맨 위에서)
- 먼저 물어보는 일: 기능 삭제, 화면·동작을 크게 바꾸기, 결제·계정·저장소 설정, 강제 push
- 진짜 오류만 고친다(재현 → 고침 → 회귀 시험). 시험 기준을 느슨하게 해서 통과시키지 않는다
- 긴 시험은 나눠서. `breadboard/COPYRIGHT.md` 5절 점검표. 사용자에게는 한국어 쉬운 말 + 미리보기·깃허브 페이지 링크
- 무응답 시: 계속 진행(오류 수정은 승인 필요 없음)
- 새로 고칠 게 없으면 억지로 만들지 말고 상태를 "완료"로 바꾸고 예약을 끈다

## 현재 상태
완료 (2026-12-30, 예약 trig_017zsSEbtxM4g1VT1fdqnErn 꺼 둠 — 새 목표가 생기면 다시 켜기)

## 다음 할 일
- (없음)

## 승인 대기 (아직 반영 안 됨)
- (없음)

## 답변 대기 질문
- (없음)

## 기록
- 2026-12-30 시작. 바로 앞에서 끝낸 일: 부품 재검토, 회로 동작 재검토(verify-elec·verify-circuit), PCB 재검토(pcb-gerber) — `HANDOFF.md`
- 2026-12-30 1회차: 흔들리던 시험 5개(my-examples·ic-examples·cnt60·cnt20·btn-clk) 고침 · 큰 회로는 처음 놓을 때 배치를 다듬음 → 예제 57개 연결 4,517개를 자동 배선이 모두 이음(전엔 큰 3개에서 60개 못 이음) · 격자에서 벗어난 패드 옆 간격 오류 고침 · TO-92·TO-220·TO-126 앞뒤 실크
- 2026-12-30 2회차: 휴대폰에서 페이지가 501px로 늘어나 창 오른쪽·닫기 단추가 잘리던 것 고침(`tests/ui/mobile.js`) · 3.3V 신호 → 5V 74HC, 5V → 3.3V 칩 경고 · PCB 선 전류 알림(`pcbHotPads`) · ngspice 설치(`apt-get update && apt-get install -y ngspice`)해 SPICE 11항목 PASS · 시계 쓰는 시험 3개 더 고침 · 전체 시험 80/80 한 번에 통과
- 2026-12-30 3회차: 아두이노 코드 옮기기를 글자 바꾸기에서 해석기(`ardTok`→`ardPre`→`ardParse`→`ardGen`)로 새로 씀 — 간단한 C++ 35개 중 22개가 실제와 달랐음(정수 넘침, struct·enum·class·참조·포인터, #if 등). 기대값은 avr-g++ + simavr(`apt-get install -y gcc-avr avr-libc simavr`)로 만듦: 무작위 계산식 4,496줄 일치, `tests/ui/ard-cpp.js`·`tests/cpp/` · 회로도 무작위 편집(`tests/ui/sch-fuzz.js`): 클럭을 VCC에 이으면 전선이 고칠 때마다 또 꽂히던 것, 지운 부품 자리의 남은 전선에 새 칩이 걸리던 것 고침 · 큰 회로 자동 배선 한 번 13.6초 → 7.6초
- 2026-12-30 4회차: 무작위 편집 시험(`tests/ui/board-fuzz.js`)으로 찾아 고침 — 1번 보드를 지운 회로를 저장했다 열면 부품이 모두 사라지던 것(`setBoards`), 빈 핀(NC)에 꽂은 전선이 회로도로 바꾸면 사라지던 것, 전원끼리 닿은 회로에서 화면만 바꿔도 전선이 바뀌던 것(`boardToSch`는 이제 보드에 되쓰지 않음), 3D를 켠 채 다른 회로를 열면 잘려 보이던 것 · C++ 무작위 80개(5,822줄) 더 비교: 다른 3개는 출력 글자가 줄바꿈 문자라 비교 도구 탓 · PCB 무작위 편집 깨끗함 · 트랜지스터 멀티바이브레이터가 열에 넷은 켜도 시작하지 않던 것(`analogStep`의 `mvT`) · 바쁠 때 흔들리던 verify-parts·verify-char를 직접 시간 움직이기로 · 전체 84/84
- 2026-12-30 5회차(마지막 점검): 큰 예제를 뺀 모든 예제에서 브레드보드 무작위 편집 깨끗함, PCB(부품 22개 미만 예제)·회로도 무작위 편집 깨끗함. 빠진 안내 하나 추가(전원 줄에 바로 꽂힌 다리의 선을 회로도에서 지우면 못 끊는다고 알림). 전체 84/84 → 완료
- 2026-12-30 (사용자 요청) 점검 경고·회로도 검사·PCB 점검 글을 8개 언어로 번역: `index.html` `WARN_TR`(틀 175줄)·`trWarn`, 경고를 새로 넣으면 `WARN_TR`에도 한 줄 — `tests/ui/warn-lang.js`가 빠진 것을 알려 줌. 아직 en만 있는 글: 부품 설명 20개, 도구 단추 설명·예제 이름 22개(ja·zh·es)
