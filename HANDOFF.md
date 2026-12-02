# HANDOFF — 브레드보드 CAD 시뮬레이터 (2026-12-02, 36~37차)

## 목표
- `co2maker-cyber/3rd-`의 `breadboard/index.html`(단일 HTML, 약 9700줄): 브레드보드+회로도+PCB 편집·시뮬레이터. 사용자 요청마다 기능·부품·예제 추가

## 현황
- 작업 브랜치 `ccr-957126bc-kqjtgb` = main = `b362440`. 아티팩트 v95 = 같은 판
- `APP_VER='2026-12-01 · 배치 모드: ✓ 체크하면 다음 부품이 하나씩 · 내 예제'`
✓ 36차 예제 ⓩ `zall`(`allPartsEx`): 부품 창 399종 전부 + 핀 모두 연결, 보드 58장·5154개, 경고 0. `noRoute:true` → orthoWires 건너뜀(gridWires 4분 걸림). `BIG_N=3000` 넘으면 setVM 회로도·PCB 막음, 예제 순회 시험은 `BIG_EX` 제외
✓ 아날로그 풀이 고속화: 미지 노드 union-find 덩어리별 소거(`OF`·`LN`·`BK`·`solveB`), 덩어리 캐시 `TP`(555 방전 상태 키), `known0` → 22초→0.1초
✓ 로컬 실행: `licLocal()`(file:·localhost·127.x·::1) 키 없이 `LIC.mode='local'`(다른 사이트는 여전히 키). `breadboard/run-local.sh`·`run-local.bat`(python http.server 8765)
✓ 특성 검사 `tests/verify-char.js` 81개(저항 정격·커패시터 9종·LED Vf·다이오드·제너·트랜지스터 포화·JFET·아두이노 출력)
✓ 트랜지스터 늘 아날로그 모드(`an=!!S.power`), `trSat(T)` = BJT [0.08, 0.4/ic], 달링턴(beta≥500) [0.75, 0.15], MOSFET·JFET은 ron. LED `noR` 경고는 `ai==null`일 때만
✓ [순서] 단추(`ordB`, [점검] 옆): 부품 파란·전선 보라 번호(`ordOverlay`), 따로 뜨는 목록 패널 `#ordP`(dock 열리면 그 왼쪽), ✓ = `c.done` 토글(`ordMark`)
✓ 내 예제: store 'myEx' [{name,mode:'place'|'open',d:circuitData()}], select 맨 위 '__add'·optgroup `myExG`('my:i'), [내 예제] 단추·`myExDlg`
✓ 배치 모드: `PL`={name,all,steps}, `plcStart`(다 불러온 뒤 planSteps 적고 보드 비움), `plcPut(j,on)` 원래 id로 넣기·빼기 + 단자 `@k:` 장치 함께, 패널 `#plcP`, [배치 모드] 단추 `plcOn`(store 'plc')이면 내장 예제도. loadComps가 `plcEnd()`
✓ 37차 체크 흐름: `plcAuto`(store 'plcAuto', 기본 true) → 시작 시 1번만 꽂힘, ✓(`plcCheck`)·연결 체크(`toggleBDone`)·순서 카드(`planGo`)·`ordMark`에서 `plcAfterCheck()` → 꽂힌 것 모두 체크됐을 때만 다음 하나 꽂기
✓ 마지막 전체 시험(36차 내 예제 때) 모두 통과. 37차는 my-examples·plan-cards·check-reset·order-nums·alerts·sweep-buttons만 다시 돌림(통과)

## 38차 (2026-12-02)
✓ [3D] 단추(`v3B`, [맞춤] 옆): three.js r128 cdnjs 지연 로드(COPYRIGHT 7절 기록). 보드·부품 SVG(+page CSS, root id="bb")를 텍스처로, 몸통 상자(윗면 UV=텍스처)·2다리 원통, 전선 TubeGeometry. `v3Heights` = 전선 높이 격자 배정(엇갈림 다른 층 G=7.5, 남의 끝 위는 위로, 부품 몸통 위는 몸통+5) → 겹침 0. 색: sRGB 끄고 Ambient .42+Hemi .2+Dir .55, 전선 emissive .22
✓ 언어 상자 `langSel`(제목줄): ko·en·ja·zh·es, store 'lang'(기본 ko — 시험이 한국어 글자 검사). `I18N_SRC`(탭 구분 ko→en/ja/zh/es, 1칸이면 영어로 대체), DOM 텍스트·title·aria·placeholder 번역 + MutationObserver(ko면 끔). `#bb`·`.help`·안내서 문서는 안 바꿈. ' · ' 조각 번역, `t_()`. 번역 원본은 scratchpad 빌드(tr*.txt) — 새 문구는 I18N_SRC에 줄 추가
✓ [분석] 패널(`anaP`, grid-area ana): 채널 최대 6(구멍 클릭, store 'ana'), 20ms 샘플 30초, 캔버스 그래프·트리거(첫 채널 자동 레벨)·시간·멈춤·CSV·미터(최소·최대·평균·Hz·듀티). 칩은 목록 바뀔 때만 다시 그림
✓ 새 시험 tests/ui/view3d.js·lang.js·analysis.js. sweep-lists는 PASS 줄 없음(원래 그럼)
- 아티팩트 publish "live version 미확인"이 재시도로 안 풀리면: 라이브 = 이전 커밋 + 껍데기임을 diff로 확인 → 사용자 허락 받고 force:true (38차에 허락 받음)

## 결정사항
- zall 전선은 곧은 점퍼선 — 자동 길 찾기 몇 분
- 로컬은 키 없이 허용 — 사용자 선택(AskUserQuestion). 다른 사이트 복사본만 키
- 배치/순서 목록은 html 같으면 다시 안 그림(`lst._h`) — render 20ms마다라 클릭 사라짐 방지
- 3.3V Nano VUSB 0V는 정상(실제 납땜 점퍼 기본 끊김), 공핍형 JFET Vgs 0V 켜짐 정상
- 회사 형번 부품 이름에 안 씀(COPYRIGHT 2·5·8절), 서보 각도=듀티비, 시험은 `opt.tol=false`

## 이슈/주의
- 사용자: 한국어 쉬운 말(~해요), 즉시 구현, **답마다 아티팩트 링크**, main 반영 시 깃허브 페이지 주소. "물어보라고 하기 전까지" 시험 통과 즉시 main + publish (CLAUDE.md)
- 1300px 폭에서 도구 막대 3줄로 접힘([배치 모드]·[내 예제] 추가 뒤) — 사용자에게 알렸음, 답 없음
- 아티팩트 publish 첫 시도 "live version 미확인" 거절 → 같은 파일 두 번 더 publish하면 통과
- 한 줄 코드에 `//` 주석 넣으면 뒤가 주석 처리됨. python heredoc 안 `\\d`는 JS `\d`로 들어감
- inst-pop·ic-examples·verify-parts 클럭은 가끔 흔들림 → 단독 재실행. 시험에서 시간 진행은 `simBase+=dt; realBase=performance.now()/1000`
- `node tests/guide-sync.js --fix`는 .md → index.html. 문서는 FILE-FORMAT.md·PARTS-GUIDE.md 고치고 --fix
- 레일 6의 배수 열 구멍 없음, 한 구멍에 전선 하나, Nano D13 위 줄(c)·A4/A5 아래 줄(h)

## 다음 할 일
1. 사용자 다음 요청 대기 → 구현 → 시험 → 커밋 → `git push origin HEAD:ccr-957126bc-kqjtgb` · `git push origin HEAD:main` → 아티팩트 publish → 링크 2개 전달
2. (선택) 도구 막대 접힘 줄이기 — 사용자가 원하면

## 참조
- 파일: /home/user/3rd-/breadboard/index.html · README.md · PARTS-GUIDE.md · FILE-FORMAT.md · COPYRIGHT.md · /home/user/3rd-/CLAUDE.md · /home/user/3rd-/HANDOFF.md
- 시험(약 15분): `cd breadboard && for f in tests/ui/*.js; do node $f | tail -1; done; node tests/verify-parts.js | tail -1; node tests/verify-char.js | tail -1; node tests/verify74.js | tail -1; node tests/guide-sync.js | tail -1`
- 새 시험: tests/ui/all-parts.js · order-nums.js · my-examples.js · tests/verify-char.js
- 커밋 끝: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` + `Claude-Session: https://claude.ai/code/session_01Y4YTP48vpTM29RzzpT3A5Y`
- 아티팩트: https://claude.ai/artifact/MESkx63X1tB2CcvhD3hqSJ · 깃허브 페이지: https://co2maker-cyber.github.io/3rd-/breadboard/
