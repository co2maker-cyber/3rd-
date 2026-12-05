# HANDOFF — 브레드보드 CAD 시뮬레이터 (2026-12-05, 49~56차)

## 목표
- `co2maker-cyber/3rd-` `breadboard/index.html`(단일 HTML, 약 1.33만 줄): 브레드보드+회로도+PCB 편집·시뮬레이터. 사용자 요청마다 기능 추가

## 현황
- 브랜치 `ccr-957126bc-kqjtgb` = main = `93faf96`. 아티팩트 v116 = 같은 판. 작업 트리 깨끗(이 메모 커밋 제외)
- `APP_VER='2026-12-05 · ⑬ 60진 카운터 예제(555·74LS90·74LS76·74LS08·74LS47)'`
✓ 56차 예제 ⑬ `cnt60`(EXAMPLES.cnt60, cnt555 아래): 555 1Hz → 08 AND(스위치) → 90 일의 자리 → 76 JK 3개+08 동기식 6진 십의 자리(클럭=QD) → 47×2 → 7세그 2개, 남은 JK=분 LED, RESET 버튼(btnLo → CLR̅ 4개 + 분 JK PRE̅ → AND(Q,Q̅) → 90 R0). 시뮬레이터 JK는 켤 때 떠 있는 클럭(HIGH)→LOW를 에지로 봐서 Q=1로 시작 → RESET로 해결(코어 안 고침). 시험 `tests/ui/cnt60.js`(555 C를 4e-7로 줄여 빠르게)
✓ 55차 3D 계측기 누르기: `v3Pick`이 `V3.hit`(맞은 점) 저장 → pointerup에서 `v3InstKey(c,pt)`(compSVGr의 data-ied 칸 중 안/가장 가까운 칸) → `openInstPop`. 값 창 열려 있으면 3D Esc 처리 건너뜀
✓ 54차 계측기 3D(`v3InstModel`, v3Leads 바로 위): 계측기별 텍스처(2D instSVG만, 200ms마다 바뀌면 다시 그림), 위 보는 면 UV=평면 자리(`uvP`), 둥근 판 `slab`(Extrude, 구멍 가능). 높이 `V3I`, 바닥 `v3InstBase`(보드와 안 겹치면 −60), 단자 높이 `v3InstJack`→`V3.termY`, 화면·키·노브 자리 `v3InstScreens/Keys/Knobs`(2D 좌표 그대로). 공용 `v3SvgCv(B,inner,k)`(v3Texture도 사용, `V3.css` 캐시). 시험 `tests/ui/inst3d.js`
✓ 회로도 신호 흐름(`schFlowScan`·`SFL`, 버튼 #sFlow) · PCB 신호 흐름+연속 애니메이션(`pcbFlowRun`·`PFL`, #pFlow, 50ms interval)
✓ 슬로우 배속 직접 조절: `SLOW.rate`(store 'slowRate', 0.01~1/1.1), `.srate` 로그 슬라이더+`.srateN` 숫자칸, O키
✓ 오실로스코프 Hz: `oscFreq`·`fmtHz`·`fmtPer`, 화면 `.of1~4`, 클럭·함수발생기 직결이면 설정값 그대로(카운터처럼) — `e48866b`
✓ 아두이노 코드 실행(index.html 맨 끝 `<script>`):
  - `ardCompile(src)` 스케치→JS(줄 수 보존, 타입 제거→let, 정수형 `__i` 자르기, char `__C`, float 출력 `__Fl`, 사용자 함수·delay·`.connect/.begin/readString…` 앞 await, 반복문 `await __y()`), `ardBraces` 괄호 줄 번호, `ardBuild(src,ARD_API)` → new Function
  - `ardRuntime(c)` 보드별 실행기 R. `ARDRUN`(id→R)·`ARDNETPWM`(줄→{d|srv}) 은 `ardDrive` 바로 아래(메인 블록) 정의. 출력 = `ardDrive` 끝 `R.drive`, LED 밝기 br×듀티, `srvDuty`가 서보 펄스 읽음
  - 시간 = `simNow()`(슬로우·일시정지 따름). `ardManage()` 250ms: 전원·`rt(c).apw`·`c.code`·`ARDHALT` 따라 시작/멈춤
  - 코드 저장 = 부품 `c.code`(FILE-FORMAT.md에 `code` 필드 적음). 보드 표시 `ardStTx`('코드 실행 중'), UNO L LED `ardLedL`, 속성 `ardCodeProp`(data-ardcode 단추)
✓ Wi-Fi 가상: `VS`(SSID CAD-WiFi / 12345678, 서버 192.168.0.10·cad-server.local:80, /api/get·set·all·time, vars는 store 'vsVars'), WiFiClient·WiFiServer 흉내, 보드 IP 192.168.0.(20+id)
✓ 실물: .ino 저장(`saveTextFile`), Firmata 실시간(`FIRM`, 57600, `firmParse`/`firmSync`/`firmRead`), .hex `stkUpload(port,hex)`(115200→57600, 128B 쪽, 확인 읽기), `hexParse`
✓ 오른쪽 창 `#rpanel`(`RP`, 탭 chat/code/srv, store rpOpen·rpTab·rpW), 도구막대 #rpBtn '채팅·코드'. 열면 `body.rpon .app{margin-right}`
✓ AI 채팅 `CH`(store 'chatLog' 40개), `CH_SYS()`=지침+`GUIDE_MD()`, 마지막 사용자 말에 `aiBoardText()`+보드 코드 붙임. `AI.sample` 또는 `chViaKey`(키). `chApply`: cpp 블록→`ardUpload`, 나머지→`pickPayload`+`runImport`
✓ 시험 `breadboard/tests/ui/ard-code.js` 31항목 PASS, 전체 스위트 정상, lang·guide-sync PASS. README·COPYRIGHT(8절·7절)·I18N 행 추가
✗ 미확인: 실물 보드(Firmata·.hex)는 가짜 포트로만 시험. 실제 AI 연결도 가짜 AI 답으로만 시험

## 결정사항
- C++ 전체 대신 입문 스케치 부분집합 옮겨 돌림 — 브라우저에서 AVR 컴파일 불가. 포인터·클래스 정의·템플릿 미지원
- 실물 업로드는 .ino/Firmata/.hex 3가지 — R4 등 32비트는 IDE 또는 Firmata
- PWM은 전압 평균 대신 HIGH 구동+듀티로 LED 밝기만 줄임 — 평균 전압이면 LED Vf 아래로 꺼짐
- INPUT_PULLUP은 떠 있는 줄을 읽을 때만 1(회로에 약한 풀업 안 넣음)
- 예제는 `ledKit` 자동 배치 사용(손 배치보다 겹침 적음)

## 이슈/주의
- 사용자: 한국어 쉬운 말(~해요), 즉시 구현, 요청 중간 방향 바뀜 → 최신 요청 우선. 답마다 아티팩트 링크, main 반영 시 깃허브 페이지 주소
- CLAUDE.md: 시험 통과 → 커밋 → 브랜치 push → `git push origin HEAD:main`(묻지 않음, ff 안 되면 알림) → 아티팩트 publish
- 커밋 끝줄: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` / `Claude-Session: https://claude.ai/code/session_01Y4YTP48vpTM29RzzpT3A5Y`
- FILE-FORMAT.md·PARTS-GUIDE.md가 원본 → 고친 뒤 `node breadboard/tests/guide-sync.js --fix`(index.html 사본 갱신). 반대로 하면 덮어써짐
- 브레드보드 레일 구멍은 5개마다 빠짐(tn6·tn12·tn18·tn30 없음) — 시험에서 tn13·tn17·tn31 사용
- inst-pop.js·my-examples.js: 병렬 전체 스위트에서만 가끔 실패, 단독 PASS(원래 불안정)
- 시험 중 index.html 고치면 남은 시험이 새 코드로 돎 → 고친 뒤 다시 돌릴 것
- 3D 시험은 `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` 필요
- 아티팩트 publish가 "live 못 봄"으로 거절되면 diff 확인 후 같은 파일 다시 publish
- COPYRIGHT.md 5절: 데이터시트·강좌 문장 복사 금지, "아두이노 호환 보드"·"R4형"처럼 상표 안 씀, 외부 에셋은 7절 표에 기록

## 다음 할 일
1. 사용자 다음 요청 대기
2. 사용자가 원하면: 실물 보드로 Firmata·.hex 확인 안내, 채팅에서 실제 AI 답 확인
3. 계측기 3D 다듬기 후보: 세워 놓기(앞판 정면) 선택

## 참조
- 파일: /home/user/3rd-/breadboard/index.html — 앱 전체
- 파일: /home/user/3rd-/breadboard/tests/ui/ard-code.js — 아두이노·Wi-Fi·hex·채팅 시험
- 파일: /home/user/3rd-/breadboard/FILE-FORMAT.md · README.md · COPYRIGHT.md
- 전체 시험: `cd breadboard && ls tests/ui/*.js tests/*.js | xargs -P 4 -I{} sh -c 'node {} 2>&1 | tail -1 | sed "s|^|{}: |"'` (정상 비PASS: guide-sync "같아요", display-glow "errs []", sweep-* 요약, verify-* 요약)
- 아티팩트: https://claude.ai/artifact/MESkx63X1tB2CcvhD3hqSJ (file_path /home/user/3rd-/breadboard/index.html, capabilities sample·downloads 유지 → 재배포 때 capabilities 생략)
- 깃허브 페이지: https://co2maker-cyber.github.io/3rd-/breadboard/
