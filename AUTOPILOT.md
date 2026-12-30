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
진행 중

## 다음 할 일
1. 새로 한 바퀴 점검(3D 보기·파일 저장은 기존 시험만 통과 확인, 손으로 더 훑지는 않음) → 고칠 것 없으면 "완료" + 예약 끄기
- (선택, 오류 아님) 점검 경고 글 번역: 경고 대부분이 원래 한국어로만 나온다. 전부 번역하려면 수백 문장이라 사용자가 원할 때만

## 승인 대기 (아직 반영 안 됨)
- (없음)

## 답변 대기 질문
- (없음)

## 기록
- 2026-12-30 시작. 바로 앞에서 끝낸 일: 부품 재검토, 회로 동작 재검토(verify-elec·verify-circuit), PCB 재검토(pcb-gerber) — `HANDOFF.md`
- 2026-12-30 1회차: 흔들리던 시험 5개(my-examples·ic-examples·cnt60·cnt20·btn-clk) 고침 · 큰 회로는 처음 놓을 때 배치를 다듬음 → 예제 57개 연결 4,517개를 자동 배선이 모두 이음(전엔 큰 3개에서 60개 못 이음) · 격자에서 벗어난 패드 옆 간격 오류 고침 · TO-92·TO-220·TO-126 앞뒤 실크
- 2026-12-30 2회차: 휴대폰에서 페이지가 501px로 늘어나 창 오른쪽·닫기 단추가 잘리던 것 고침(`tests/ui/mobile.js`) · 3.3V 신호 → 5V 74HC, 5V → 3.3V 칩 경고 · PCB 선 전류 알림(`pcbHotPads`) · ngspice 설치(`apt-get update && apt-get install -y ngspice`)해 SPICE 11항목 PASS · 시계 쓰는 시험 3개 더 고침 · 전체 시험 80/80 한 번에 통과
- 2026-12-30 3회차: 아두이노 코드 옮기기를 글자 바꾸기에서 해석기(`ardTok`→`ardPre`→`ardParse`→`ardGen`)로 새로 씀 — 간단한 C++ 35개 중 22개가 실제와 달랐음(정수 넘침, struct·enum·class·참조·포인터, #if 등). 기대값은 avr-g++ + simavr(`apt-get install -y gcc-avr avr-libc simavr`)로 만듦: 무작위 계산식 4,496줄 일치, `tests/ui/ard-cpp.js`·`tests/cpp/` · 회로도 무작위 편집(`tests/ui/sch-fuzz.js`): 클럭을 VCC에 이으면 전선이 고칠 때마다 또 꽂히던 것, 지운 부품 자리의 남은 전선에 새 칩이 걸리던 것 고침 · 큰 회로 자동 배선 한 번 13.6초 → 7.6초
