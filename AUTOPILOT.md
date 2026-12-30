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
1. 화면 시계를 쓰는 나머지 시험도 직접 시간 움직이기로(btncnt·cnt555·trseg·trcnt·stopwatch·real·sensor-disp 등: `grep -l "Date.now()\|setTimeout(r" tests/ui/*.js`)
2. PCB: 선 굵기보다 전류가 큰 연결 알림
3. 3.3V 신호 → 5V 74HC 입력(문턱 3.5V에 못 미침) 알림
4. SPICE 라이브러리를 ngspice로 확인(apt에 없음 — 소스 빌드나 pip 패키지 찾기)
5. 새로 넣은 경고·설명 번역(영어 등 8개 언어)
6. 화면별 훑기: 회로도 편집, 3D, 파일 저장·불러오기, 아두이노 코드 실행, 휴대폰 화면
7. 큰 회로(trcnt 부품 294개) 자동 배선 20초 → 빠르게

## 승인 대기 (아직 반영 안 됨)
- (없음)

## 답변 대기 질문
- (없음)

## 기록
- 2026-12-30 시작. 바로 앞에서 끝낸 일: 부품 재검토, 회로 동작 재검토(verify-elec·verify-circuit), PCB 재검토(pcb-gerber) — `HANDOFF.md`
- 2026-12-30 1회차: 흔들리던 시험 5개(my-examples·ic-examples·cnt60·cnt20·btn-clk) 고침 · 큰 회로는 처음 놓을 때 배치를 다듬음 → 예제 57개 연결 4,517개를 자동 배선이 모두 이음(전엔 큰 3개에서 60개 못 이음) · 격자에서 벗어난 패드 옆 간격 오류 고침 · TO-92·TO-220·TO-126 앞뒤 실크
