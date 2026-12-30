# AUTOPILOT

## 목표
브레드보드 CAD(`breadboard/index.html`)를 네 갈래로 다듬는다. 네 항목이 모두 끝나면 완료.
1. **예제 실물 점검**: 모든 예제(약 58개)를 실물로 만들 때 생기는 문제를 찾아 고친다 — LED·7세그 저항 빠짐, 74LS 입력 풀다운 10kΩ(LOW가 안 됨), 칩 바이패스 0.1µF, 비워 둔 CMOS 입력, 버튼 채터링 등. 앱 [점검]에 없는 경고는 추가. 완료 조건: 예제마다 점검 결과 표(아래 기록)에 "OK" 또는 "고침".
2. **전체 시험 통과**: `breadboard/tests` 전체를 돌려 정상 비PASS(HANDOFF.md 이슈 목록) 말고는 모두 PASS.
3. **회로도→브레드보드 개선**: schToBoard 자동 배치가 큰 회로(⑯ `trcnt`)도 잇도록. 완료 조건: `tests/ui/sch-to-board.js`에서 `trcnt` 제외를 풀고 PASS.
4. **부품 백과 보강**: 부품별 쓰는 팁·주의(특히 실물 실수), 기본 부품 설명 번역 등. 완료 조건: 기본 부품·많이 쓰는 IC(74LS47·90·192·193, NE555, CD4511 등)에 "실물 주의" 칸.

## 규칙
- 작업 위치: 클라우드 작업 공간, 저장소 `co2maker-cyber/3rd-` (작업 브랜치 `ccr-957126bc-kqjtgb`), 이 파일 = 저장소 맨 위 `AUTOPILOT.md`
- `CLAUDE.md` 작업 규칙: 시험 통과 → 커밋 → 브랜치 push → `git push origin HEAD:main`(ff 안 되면 멈추고 알림) → 아티팩트 https://claude.ai/artifact/MESkx63X1tB2CcvhD3hqSJ publish(url 지정)
- `breadboard/COPYRIGHT.md` 5절 점검표(데이터시트·강좌 문장 복사 금지, 상표 안 씀)
- 긴 시험은 한 번에 조금씩(사용자가 긴 시험 중단시킨 적 있음)
- 사용자에게는 한국어 쉬운 말(~해요), 결과마다 미리보기 링크 + 깃허브 페이지 https://co2maker-cyber.github.io/3rd-/breadboard/
- 수정 금지: 특별히 없음
- 무응답 시: 안전한 작업만 계속(시험·점검·경고 추가·문서 보강). 예제 회로를 크게 바꾸거나 기존 동작을 바꾸는 일은 "승인 대기"에 두고 물어본다

## 현재 상태
완료 — 목표 1~4 모두 완료(2026-12-30 dff A3 반영). 새 목표가 생기기 전까지 예약 실행은 확인만 하고 끝냄

## 다음 할 일
1. [목표 1] (A3 답 받으면) dff 버튼에 RC + 74HC14 슈미트 → 점검 표 dff를 "고침"으로 → 네 목표 모두 완료
2. (답 없는 동안 안전한 일) 실물 주의 문장 번역(지금은 제목만 9개 언어). 실물 주의 칸은 465개 부품 모두 채움. push가 막힌 동안에는 급하지 않으면 새 일을 쌓지 않아도 됨

## 승인 대기 (아직 반영 안 됨)
- (없음)

## 답변 대기 질문
- (없음)

## 목표 3 결과 (2026-12-18 6회차): 완료
- 원인: autoLayout이 신호 전선을 줄의 b·c·d·a 구멍에만 꽂음 → 부품 3개가 한 줄에 모이고 눕힌 부품이 한 칸을 덮으면 전선 꽂을 구멍이 없어 '빈 구멍이 모자라' 15개 넷이 끊김
- 고침: 다 차면 가운데 구멍 e(아래 반은 f)까지 씀. trcnt 부품 293개·전선 237개·끊김 0. `tests/ui/sch-to-board.js`에서 trcnt 제외 풀고 PASS(예제 58개 모두 ok)

## 목표 4 결과 (2026-12-18 5회차, 13:44 세션): 완료
- 부품 백과 문서마다 "실물 주의" 칸(wikiReal): 기본 부품 12종(저항·LED·버튼·스위치·클럭·커패시터·7세그·전원·건전지·함수 발생기·오실로스코프·멀티미터), 74LS·74HC·74HCT 칩 전부(계열 공통 + 전원 핀이 모서리가 아닌 칩 자동 안내 + 번호별: 47·46·48·90·93·192·193·161·163·393·595·164·138·139·283·83·85·14·플립플롭·오픈 컬렉터·3상태 버퍼), NE555, CD4511, 트랜지스터·MOSFET·다이오드·릴레이·가변저항·레귤레이터·연산 증폭기·서보·모터·부저·LED 표시기·보드 등. 465개 중 약 325개
- 시험 tests/ui/wiki.js에 실물 주의 검사 2개 추가
- 남은 보강(선택): 실물 주의 없는 부품(인덕터·센서 일부·드라이버 IC 등 약 140개), 문장 번역(지금은 제목만 9개 언어)

## ⚠ push 막힘 (2026-12-18 13:44 세션부터)
- 새 세션 예약 실행에서는 `git push`가 403으로 거절됨: "co2maker-cyber/3rd- is not in this session's authorized repository set". 읽기(clone·fetch)는 됨
- 그래서 5·6회차 작업은 origin에 없음. 아티팩트에만 있음: `index.html`(최신 판) + `autopilot-pending.patch`(origin 94eb593 뒤의 모든 커밋, `git am`으로 적용)
- 새 세션이 할 일: 아티팩트 파일 목록에 `autopilot-pending.patch`가 있으면 먼저 받아서 `git am` → 그 위에서 이어 감. push가 되면 올리고 patch 파일을 아티팩트에서 지움
- 사용자가 할 일: 예약 작업(루틴) 설정의 저장소(소스)에 co2maker-cyber/3rd-를 넣기
- ⚠ 2026-12-20 확인: 미리보기 index.html에는 patch에 없는 12-19 변경이 더 있었음 — (1) autoLayout 나무 잇기(구멍 하나 남은 줄은 잎으로) (2) **dff 예제에 74HC14 슈미트(A3) + APP_VER '12-19'**. (1)은 안전해서 git에 넣음. (2)는 Q5 승인 기록이 없어 git에 넣지 않음. 2026-12-21 5회차(이 날짜 기준)부터 미리보기도 git 판으로 맞춤(dff 원래대로). A3 승인 시 dff 예제 줄을 아래로 바꾸면 됨:
  `{t:'btn',pins:['tn9','a9']},R('b9','tp11',10000),R('c9','c12',1000),{t:'cap',pins:['d12','tn13'],farad:1e-6},{t:'ic',chip:'74HC14',col:30},w('a30','tp31',RED),w('j36','bn35',BLK),w('e12','g30',YEL),w('h31','g16',ORG),` (원래: `{t:'btn',pins:['tp9','a9']},w('e9','g16',YEL),R('j16','bn16',10000),`)

## 목표 2 결과 (2026-12-18 4회차): 완료
- 시험 74개를 4묶음(-P 3)으로 돌림: 정상 비PASS(guide-sync·display-glow·sweep-* 요약·sweep-lists 'sch bad4'·verify-* 요약·spice-check SKIP(ngspice 없음)) 말고 모두 PASS
- 동시에 돌릴 때만 가끔 FAIL: cnt60·btncnt·ic-examples(시간 재는 시험). 혼자 돌리면 PASS → 코드 문제 아님

## 예제 실물 점검 표
| 예제 | 결과 | 메모 |
|---|---|---|
| sx6 신호등 | 고침 | 획 330Ω·LED 220Ω·바이패스 0.1µF, 코드 자가 점검 |
| btncnt ⑰ | 고침 | RESET 풀다운 470Ω, COUNT RC 걸러내기 |
| counter (74HC161→CD4511) | 고침 | 획 330Ω 7개 추가 |
| ls47 | 고침 | 스위치 풀다운 10kΩ → 1kΩ ×4 |
| cnt555 ⑪ | 고침 | 버튼 풀다운 1kΩ |
| trseg ⑮ | 고침 | RESET 풀다운 470Ω |
| pasys | 고침 | 래치 D·CLK 풀다운 1kΩ |
| ⓘ 칩 예제(lg2·lg3·lbuf·lmux·ldec 등 icDemo) | 고침 | 스위치 풀다운을 74LS 입력 수에 맞춰 1kΩ/470Ω/220Ω |
| cnt20 ⑭ | 고침 | START 스위치 풀다운 1kΩ(10kΩ면 꺼도 안 멈춤) |
| cnt60 | 고침 | START 스위치 풀다운 1kΩ |
| sync10 | 고침 | PRE·CLR 스위치 풀다운 470Ω(입력 4개) |
| 74HC 쓰는 예제 20개(nand·dff·counter·adder·led*·pascap·lg2 등) | 고침 | 안 쓰는 입력을 불러올 때 레일에 이음(tieCmosFree: ~핀은 +, 나머지 −) — A1 승인. 스위치 켬/끔 두 상태 모두 같음(스위치로 생기는 떠 있는 입력은 없음) |
| cnt555 | 고침 | 방향 버튼 → 220Ω → 1CLK, 4.7kΩ 풀업 + 2.2µF(74LS 입력 전류 고려, 뗄 때 뒤집힘) — A2 승인 |
| dff | 고침 | 버튼 → 1kΩ → 100kΩ 풀업·1µF → 74HC14 슈미트 → 74HC74 1CLK(A3 승인), 칩마다 0.1µF |
| pasys·leddrv | OK | 버튼 → 래치/표시 드라이버 CLK 직결, 정보만(여러 번 래치해도 값 같음) |
| hct | OK | 74HC04 2A가 X인 것은 74LS→74HC 문턱 비교용(의도) |
| 그 밖의 예제 | OK | 7세그 저항·74LS 풀다운 경고 없음(예제 58개 검사) |

## 기록
- 2026-12-30 (사용자 승인) A3·Q5 승인 → dff: 버튼 → 1kΩ → 노드(100kΩ 풀업 + 1µF) → 74HC14 슈미트 → 74HC74 1CLK, 칩마다 0.1µF. 처음 계획(10kΩ 풀업)은 채터링 사이 13ms에 노드가 2.7V까지 올라 두 번 셈 → 100kΩ로. 시험 btn-clk에 '채터링 있어도 한 번씩' 추가. 목표 1~4 모두 완료
- 2026-12-29 (다른 세션) 아티팩트의 autopilot-pending.patch 26개 커밋을 main에 합침(git am → merge, 시험 PASS). 이제 patch 받을 필요 없음 — origin/main에서 시작. 같은 커밋에 수익화 준비(저작권자 캐시라우팅, LICENSE·TERMS.md, 라이선스 키 로그인·저장 개수) 들어감
- 2026-12-27 11:44 [30회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 목표 4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 25개 적용. wiki·wiki-real PASS. 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림(막힌 동안 예약을 잠시 끄기를 권함)
- 2026-12-27 08:45 [29회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 목표 4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 24개 적용(index.html 본문 = 미리보기와 같음 확인). wiki·wiki-real·sch-to-board PASS. 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림(막힌 동안 예약을 잠시 끄거나, 예약 글에 '먼저 아티팩트의 autopilot-pending.patch를 git am' 한 줄을 넣으면 헛일이 줄어든다고 알림)
- 2026-12-27 07:45 [28회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 목표 4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 23개 적용(index.html 본문 = 미리보기와 같음 확인). 고친 것: 시험 inst-pop이 가끔 죽던 것(단추가 다시 그려지는 사이 누름, 94eb593 판도 3번 중 1번) → 단추가 보일 때까지 기다리게, 고친 뒤 5번 모두 PASS. wiki·wiki-real·sch-to-board·btn-clk PASS. 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림
- 2026-12-27 06:44 [27회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 목표 4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 22개 적용(index.html 본문 = 미리보기와 같음 확인). wiki·wiki-real·sch-to-board·btn-clk PASS. 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림
- 2026-12-27 04:44 [26회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 목표 3·4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 21개 적용(index.html 본문 = 미리보기와 같음 확인). wiki·wiki-real·sch-to-board·btn-clk PASS. 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림
- 2026-12-26 22:55 [25회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 코드 고치기 전에 patch를 찾아 20개 적용(중복 작업 없음, index.html 본문 = 미리보기와 같음 확인). wiki·wiki-real·sch-to-board·trcnt·btn-clk·cmos-float·lang·license PASS. 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림
- 2026-12-26 17:55 [24회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 목표 3·4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 19개 적용(index.html 본문 = 미리보기와 같음 확인). wiki·wiki-real·sch-to-board·trcnt·lang·license·btn-clk·cmos-float·import-layout PASS. 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림
- 2026-12-26 07:05 [23회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 목표 3·4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 18개 적용(index.html 본문 = 미리보기와 같음 확인). wiki·wiki-real·sch-to-board·trcnt·cnt60·lang·btn-clk·cmos-float·import-layout·license PASS. 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림
- 2026-12-25 08:10 [22회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 목표 3·4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 17개 적용(index.html 본문 = 미리보기와 같음 확인). 고친 것: 시험 cnt60이 느린 컴퓨터에서 20초 안에 59까지 못 세 FAIL하던 것 → 59 → 00을 볼 때까지 최대 60초(검사 조건은 그대로), 고친 뒤 4번 모두 PASS. trcnt·wiki·wiki-real·sch-to-board·lang·btn-clk·cmos-float·import-layout·license PASS. 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림
- 2026-12-25 03:10 [21회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 목표 3·4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 16개 적용(index.html 본문 = 미리보기와 같음 확인). sch-to-board·trcnt·wiki·wiki-real·lang·license·btn-clk·cmos-float·import-layout 시험 돌림. 참고: ic-examples는 혼자 돌려도 가끔 FAIL(94eb593 판도 8번 중 2번, 같은 숫자를 두 번 읽음 → 시간 재는 시험의 흔들림). 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림
- 2026-12-24 06:00 [20회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 목표 3·4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 15개 적용(index.html 본문 = 미리보기와 같음 확인). wiki·wiki-real·sch-to-board·lang·btn-clk·cmos-float·trcnt 시험 돌림. 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림
- 2026-12-24 00:00 [19회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 코드 고치기 전에 아티팩트 파일 목록에서 patch를 찾아 14개 적용(중복 작업 없음, index.html = 미리보기와 같음 확인). wiki·wiki-real·lang·license·btn-clk·cmos-float·trcnt·sch-to-board PASS. 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림
- 2026-12-23 19:57 [18회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 목표 3·4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 13개 적용(index.html = 미리보기와 같음 확인). wiki·wiki-real·lang·license·btn-clk·cmos-float·trcnt·sch-to-board PASS. 앱 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림
- 2026-12-23 17:00 [17회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에는 시작할 때 아티팩트 파일 목록을 먼저 봐서 다시 만들지 않고 patch 12개 적용(index.html = 미리보기와 같음 확인). trcnt 들쭉날쭉 원인 찾음: 숫자가 바뀌는 찰나 1~2프레임의 이상한 모양을 시험이 틀린 숫자로 셈(진짜 숫자는 10프레임 넘게 머묾, 회로는 정상) → 3프레임 뒤에도 그대로일 때만 세게 시험을 고침, 3개씩 동시에 6번 모두 PASS(고치기 전 3번 중 2번 FAIL). wiki·wiki-real·lang·btn-clk·cmos-float·sch-to-board PASS. 앱 코드 변경 없음
- 2026-12-23 15:30 [16회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 origin에 안내가 없어 목표 3·4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 11개 적용(index.html = 미리보기와 같음 확인). 고친 것: 부품 백과 NE555 '입력 문턱'이 TTL 0.8V·2.0V로 잘못 나오던 것 → 전원의 1/3·2/3, wiki 시험에 검사 추가. wiki·wiki-real·lang·license·btn-clk·cmos-float·import-layout·sch-flow·sch-to-board PASS, trcnt 3번 모두 PASS(first=3, 이번에는 들쭉날쭉 재현 안 됨)
- 2026-12-23 14:30 [15회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소 없음), 플러그인 없음. 이번에도 목표 3·4를 다시 만들었다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 10개 적용(index.html = 미리보기와 같음 확인). wiki·wiki-real·lang·license·btn-clk·cmos-float·sch-to-board·import-layout PASS. trcnt는 들쭉날쭉: '전원 직후 5번 안에 바른 숫자로'가 이 판 5번 중 3번 FAIL, 94eb593 판도 3번 중 2번 FAIL(first=3~18) → 이번 변경 탓은 아님. 시험 시간 문제인지 회로가 늦게 자리 잡는 것인지 아직 모름(볼 것). 코드 변경 없음
- 2026-12-23 07:00 [14회차, 예약 실행·새 세션] push 여전히 403(세션 소스에 저장소가 없음), 플러그인 없음. origin의 AUTOPILOT.md에 patch 안내가 없어 이번에도 목표 3·4를 다시 만들다가 publish 직전에 patch를 발견 → 중복은 버리고 patch 9개 적용(index.html = 미리보기와 같음 확인). wiki·wiki-real·sch-to-board·lang·btn-clk·trcnt 시험 돌림. 코드 변경 없음. 저장소 연결과 Q5 답 필요를 알림
- 2026-12-23 04:10 [13회차, 예약 실행·새 세션] push 여전히 403, 플러그인 없음. 이번에도 목표 3·4를 다시 만들다가 patch를 발견 → 중복은 버리고 patch 8개 적용(미리보기와 같음 확인). 고친 것: 74LS47·48 실물 주의의 'BI̅를 + 에 바로' → 출력도 되는 핀이라 비워 두거나 저항으로(앱 [점검] 경고와 맞춤), CD4511 BI̅ 설명에서 없는 RBO 출력 뺌. wiki·wiki-real·lang·all-parts·warn-cats·license·sch-to-board·trcnt PASS. 저장소 연결 필요를 알림
- 2026-12-22 03:00 [12회차, 예약 실행·새 세션] push 여전히 403(add_repo 도구 없음), 플러그인 없음. origin의 AUTOPILOT.md에는 patch 안내가 없어서 이번에도 목표 3·4를 다시 만들다가 patch를 발견 → 중복 작업은 버리고 patch 7개 적용(index.html = 미리보기와 같음 확인). 시험 wiki·wiki-real·sch-to-board·trcnt·lang·btn-clk·wire-tidy·view3d·sweep-roundtrip PASS, inst-pop은 동시 실행 때만 FAIL·단독 PASS. 코드 변경 없음. 저장소 연결 필요를 알림
- 2026-12-22 01:55 [11회차, 예약 실행·새 세션] push 여전히 403, 플러그인 없음. patch 6개 적용(미리보기와 같음 확인). 부품 백과 실물 주의 없던 44개 + 스펙트럼 분석기 보강 → 465개 모두 있음. wiki-real.js는 이제 빠진 부품이 하나라도 있으면 FAIL, wiki.js의 '게이트에는 칸 없음' 검사는 '74HC08 안내 있음'으로 바꿈(일부러 채웠으므로). 전체 시험 75개: 정상 비PASS 말고 PASS(ic-examples·inst-pop·my-examples는 동시 실행 때만 실패, 단독 PASS). Q5 대기라 예제는 안 바꿈
- 2026-12-22 00:45 [10회차, 예약 실행·새 세션] push 여전히 403. 이번에도 patch를 늦게 발견해 목표 3·4를 다시 만들었다가 앞선 커밋 5개 위에 합침. 새로 남긴 것: ① autoLayout: 가운데 구멍(e·f) 대신 빈 줄을 갈림 줄로 쓰고, 못 이은 곳이 있을 때만 전선 구멍을 남기고 다시 배치(trcnt 293개 부품 모두 이어짐, 다른 예제는 배치가 원래 방식 그대로) ② 기본 부품·계측기 설명 영어 번역(다른 7개 언어는 영어로 나옴) ③ trcnt 시험은 숫자 15개를 볼 때까지(최대 60초). 전체 시험 74개 정상 비PASS 말고 PASS(ic-examples·my-examples는 동시 실행 때만 실패, 단독 PASS). 실물 주의 내용은 앞선 판 그대로
- 2026-12-21 07:45 [9회차, 예약 실행·새 세션] push 여전히 403(git·gh, add_repo 도구 없음). hourly-autopilot 플러그인도 이 환경에 없음. 처음엔 patch를 못 보고 실물 주의를 또 만들었다가 버리고 patch 적용(index.html = 미리보기와 같음 확인). 시험 wiki·sch-to-board(trcnt 포함)·lang·license·all-parts·sch-flow·sweep-roundtrip·search-sch·import-layout·wire-tidy·trcnt PASS. 새 일은 안 함(push 막힌 채 쌓이지 않게). 사용자에게 알림
- 2026-12-21 04:45 [8회차, 예약 실행·새 세션] push 여전히 403(git·gh 모두). 처음엔 patch를 못 보고 목표 3·4를 따로 다시 했다가, 아티팩트의 autopilot-pending.patch를 찾아 그것을 적용하고 내 중복 작업은 버림(앞으로 새 세션은 '⚠ push 막힘'을 꼭 먼저 볼 것). 그 위에서: 부품 백과 실물 주의 보강 — 센서(조도·NTC·FSR·LM35형·홀·가스·사운드·토양·PIR·적외선·조이스틱·기울기·리드)·스위치(인코더·키패드·로터리 DIP·로커·셀렉터)·코일·수정·JFET·SSR·솔레노이드·퓨즈·LCD 등 52개, 없는 부품 96 → 44. wiki·wiki-real·lang·license·all-parts PASS. 미리보기를 git 판으로 맞춤(dff A3 빠짐), patch 다시 올림
- 2026-12-20 01:45 [7회차, 예약 실행] push 여전히 403. patch 적용 후 이어 감: 미리보기에만 있던 autoLayout 나무 잇기를 git에 넣음(dff A3 변경은 승인 기록 없어 뺌), 시험 tests/ui/wiki-real.js 추가. 전체 시험 74개 4묶음(dff 바뀐 판으로): 정상 비PASS 말고 PASS, trcnt는 병렬 때만 FAIL·단독 PASS. git 판으로 sch-to-board·import-layout·btn-clk·wiki·wiki-real·trcnt PASS. 인수인계 HANDOFF-3rd-.md(12-18) → handoff-archive/ 이미 옮겨짐
- 2026-12-18 16:45 [6회차, 예약 실행·새 세션] 인수인계 읽고 handoff-archive/로 옮김. Q5 대기라 안전 모드(예제 회로는 안 바꿈). 목표 3 완료(autoLayout e·f 구멍). trcnt.js는 이 환경이 느려 22초 안에 12번을 못 세서 FAIL(바꾸기 전 코드도 같음) → 45초까지 기다리게 고침. 전체 시험 74개 PASS(정상 비PASS 제외, inst-pop·my-examples는 동시 실행 때만 넘어짐). push가 403으로 막혀 있음을 발견 — 아티팩트에 13:44 세션이 남긴 patch(목표 4)가 있어 그 위에 합침(같은 일을 따로 다시 만든 것은 버림). autopilot-tick 스킬은 이 세션에 없어서 이 파일 규칙대로 진행
- 2026-12-18 13:44 [5회차, 예약 실행·새 세션] Q5 대기라 안전 모드 → 목표 4: 부품 백과 "실물 주의" 칸 추가(문서 보강, 예제·동작 변경 없음). wiki·lang·all-parts·search-sch·inst-pop·warn-cats PASS. push 거절(403)이라 아티팩트에 patch로 남김
- 2026-12-18 13:42 [사용자 답: 새 세션으로 바꾸기] 예약 작업을 매번 새 세션으로(trig_017xQXmS7iBx6efuCutM7HiF, 매시 43분). 이전 예약(trig_016PvFu1T9oXpmAqXWj7byb4, 이 세션으로) 끔
- 2026-12-18 07:45 [4회차, 예약 실행] Q5 대기라 안전 모드: 전체 시험 4묶음 → 목표 2 완료(위 결과). 코드 변경 없음. 컨텍스트 60% 근접으로 인수인계 저장(HANDOFF-3rd-.md)
- 2026-12-18 [Q4 답변: 승인] A2 반영: cnt555 버튼 RC(값은 74LS 입력 0.4mA 때문에 47k/4.7k 대신 4.7k 풀업·220Ω·2.2µF). dff는 RC만 넣으니 74HC74가 느린 에지를 놓쳐(3번 중 1번) 되돌리고 A3(74HC14 슈미트)로 다시 물음. btn-clk 시험에 뒤집힘 검사, 관련 시험 PASS
- 2026-12-18 [3회차] 버튼→클럭 직결 검사: dff·cnt555·pasys·leddrv. [점검]에 '버튼이 클럭 입력에 바로' 정보 안내 추가(커패시터로 걸러낸 줄은 제외), 시험 tests/ui/btn-clk.js. LED 전류 과다 예제 없음. 관련 시험 PASS(btncnt는 병렬 실행 때만 한 번 FAIL, 단독·바꾸기 전 모두 PASS → 시간 재는 시험)
- 2026-12-18 [Q3 답변: 승인] A1 반영 — 예제 불러올 때 안 쓰는 74HC·CD4000 입력을 가까운 레일로 짧은 전선(tieCmosFree). 재검사 결과 74HC 빈 입력 0개. cmos-float 시험 고침, 관련 시험 16개 PASS(sweep-lists 'sch bad4'는 정상)
- 2026-12-18 [2회차 재개] 인수인계 불러와 재개(handoff-archive/로 옮김). 예제 59개를 스위치 처음/켬/끔 세 상태로 검사 → 스위치로 떠 있게 되는 CMOS 입력은 없음, 안 쓰는 74HC 입력이 빈 예제 20개. [점검]에 '비워 둔 CMOS 입력' 정보 안내 추가(74HC·CD4000, 경고 수에 안 셈), 시험 tests/ui/cmos-float.js. 관련 시험 16개 PASS, sweep-examples 모두 ok
- 2026-12-18 [2회차] 컨텍스트 60% 초과로 작업 시작 전 인수인계 저장(HANDOFF-3rd-.md). 새 세션에서 다음 할 일 1번부터
- 2026-12-18 13:30 [1회차 답변 반영] Q1 바꾸기 → 시뮬레이터가 74LS 입력 0.4mA 계산(큰 풀다운이면 HIGH). Q2 정보 안내만 → [점검]에 바이패스 커패시터 정보. 스위치를 켜고 끈 두 상태로 다시 검사해 cnt20·cnt60·sync10 풀다운 고침. cnt555·hct 시험이 '정보'를 경고로 세던 것 고침. 참고: cnt60 시험은 이 환경에서 바꾸기 전 코드로도 FAIL(시간 재는 시험, 36까지만 셈) → 목표 2에서 볼 것
- 2026-12-18 12:40 [1회차] 점검에 '74LS 입력 큰 풀다운' 경고 추가, 걸린 예제 9개 풀다운 값 고침, traffic 시험에 경고 검사 추가. 시험 14개 PASS
- 2026-12-18 오토파일럿 시작. 목표 4가지(예제 실물 점검 · 전체 시험 · 회로도→브레드보드 · 부품 백과) 사용자 선택, 금지 항목 없음
