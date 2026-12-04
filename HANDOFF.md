# HANDOFF — 브레드보드 CAD 시뮬레이터 (2026-12-03, 45~48차)

## 목표
- `co2maker-cyber/3rd-` `breadboard/index.html`(단일 HTML, 약 1만 줄): 브레드보드+회로도+PCB 편집·시뮬레이터. 사용자 요청마다 기능·예제·부품 추가
- 보류 중 큰 일: 계측기 3D 모델링(psu·bat·fg·osc·spa·dmm)

## 현황
- **2026-12-04 (49~53차)**: 회로도·PCB 신호 흐름 애니메이션, 슬로우 배속 직접 조절, 오실로스코프 Hz·주기·듀티, **아두이노 코드 실행 + 실물 보드 + Wi-Fi 가상 서버 + 오른쪽 AI 채팅 창**
  - 아두이노: index.html 맨 끝 `<script>` = `ardCompile`(스케치→JS, 줄 수 보존, await·`__y` 넣기) · `ardRuntime`(보드별 실행기, `ARDRUN` id→R, 출력은 `ardDrive` 끝의 `R.drive`, PWM·서보는 `ARDNETPWM` 줄→{d|srv}) · `ardManage`(250ms, 전원·코드 따라 시작/멈춤) · `VS`(가상 공유기 CAD-WiFi/12345678, 서버 192.168.0.10) · `RP`(오른쪽 창 #rpanel, 탭 chat/code/srv) · `FIRM`(Firmata 실시간) · `stkUpload`(STK500 .hex)
  - 코드는 보드 부품의 `c.code`에 저장(FILE-FORMAT.md에 적음). 시험 `tests/ui/ard-code.js`
- 작업 브랜치 `ccr-957126bc-kqjtgb` = main = `520b9c7`. 아티팩트 v105 = 같은 판. 작업 트리 깨끗(이 메모 커밋 제외)
- `APP_VER='2026-12-03 · 예제 ⑪ 555 → 74LS193 업/다운(푸시 버튼) → 7세그 숫자 0~15'`
✓ 예제 ⑪ `cnt555`(옵션은 ⑦ ls90 바로 아래, 코드 = `Object.assign(EXAMPLES,ICEX);` 바로 뒤 `EXAMPLES.cnt555`, `ledKit(3)` 보드 3장)
  - 보드1: NE555(R1 1k·R2 10k·C 22µF ≈3Hz) · 74LS193 · 74LS139 · 74LS83 / 보드2: 푸시 버튼 · 74LS74 · 74LS00 / 보드3: 74LS47×2 · 공통 애노드 7세그×2(세그먼트마다 330Ω)
  - 10 이상 T=QD·(QB+QC): 139 앞 디코더(1A=QB,1B=QC) ~1Y0 = QB+QC → 74LS00 4번 NAND(QD,~1Y0)=~T → 139 뒤 디코더(2A=~T,2B=0) ~2Y1 = T
  - 일의 자리 74LS83 Q+6·T(B2=B3=T) → 74LS47 / 십의 자리 74LS47 입력 000T, ~RBI=LOW(0 지움)
  - 방향: 버튼 → 74LS74 1번(~1Q→1D 토글) → 2번(2CLK=555 OUT, 클럭 동기 = 헛셈 방지) → NAND: 1Y=~CLK, UP=NAND(~2Q,~CLK), DOWN=NAND(2Q,~CLK). 처음 올려 세기
  - 일의 자리 dp = 클럭, 십의 자리 dp = 내려 세는 중(~2Q)
  - 흐름: LED판 → 7세그만(세그먼트 돌리기) → 버튼 방향 → 숫자 표시+토글 스위치 → 푸시 버튼(최종). 사용자 요청 순서대로 바꿈
✓ 시험 `breadboard/tests/ui/cnt555.js` 추가(숫자 표시·올림/내림·버튼 3회 헛셈 없음·경고 0) PASS. sweep-examples·lang·guide-sync·ic-examples PASS
✓ README.md 예제 목록 11번, I18N_SRC에 ⑪ 옵션 번역(ko·en·ja·zh·es)
△ 계측기 3D: 코드 손대기 전. 조사만 완료(아래 다음 할 일)

## 결정사항
- 예제는 `ledKit` 자동 배치 사용(K.chip·K.link·K.vcc·K.gnd·K.led·K.seg7·K.btn·K.sw·K.add·K.hole·K.rail, 열 1~50, 6의 배수 열 레일 없음) — 손 배치보다 겹침 적음
- 74LS47은 6·9를 꼬리 없이(cdefg·abcfg) 그림 = 정상, 시험 표에 반영
- 칩 8개로 늘어남(47×2·83·74·00 추가) — 숫자 표시에 필요. 사용자에게 줄이길 원하면 말해 달라고 안내함

## 이슈/주의
- 사용자: 한국어 쉬운 말(~해요), 즉시 구현, 요청 중간에 방향 자주 바뀜 → 최신 요청 우선. **답마다 아티팩트 링크**, main 반영 시 깃허브 페이지 주소. 시험 통과 즉시 main + publish(CLAUDE.md)
- 아티팩트 publish가 "live 못 봄"으로 거절되면: diff가 내 변경뿐인지 확인 → 같은 파일 다시 publish하면 통과(이번 v104에서 확인)
- 시험 도는 중 index.html 고치면 남은 시험이 새 코드로 돎 → 고친 뒤 다시 돌릴 것
- 3D 시험은 swiftshader 인자 필요: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`
- 데이터시트 미제공(요청함, 답 없음): DIP 도면, TO-92/220, 다이오드, 릴레이·코일, 계측기

## 다음 할 일
1. 새 요청 대기 → 구현 → 시험 → 커밋 → 작업 브랜치·main push → publish → 링크 2개
2. (보류) 계측기 3D: 지금은 `v3Build`의 상자(높이 `v3H`=70, 윗면 `V3.topMat`+`V3.uvTop`). 계획 = `v3Modeled`·`v3Decal`에 INST 추가, `v3Model`에 몸통(둥근 상자·고무 모서리·옆 통풍구·받침), 윗면 = 2D 그림(화면 실시간), 단자 3D(psu 바인딩 포스트, fg·osc·spa BNC, dmm 바나나 소켓), dmm 다이얼 c.mode로 회전, bat 실제 모양(c.v 9V 사각/AA 묶음 → `v3Key`에 bat c.v 추가), `V3.termY`를 단자 윗면 높이로, `v3Foot`에 INST {r:instRect,h}. 크기는 2D 자리(ISZ) 그대로(실측 축척 아님). ARDX도 INST 안이니 제외 조건 주의

## 참조
- 파일: /home/user/3rd-/breadboard/index.html · README.md · COPYRIGHT.md · /home/user/3rd-/CLAUDE.md
- 핵심 위치: `instSVG`(2D 계측기), `ISZ`·`IJACK`·`IDEF`, `v3Build`·`v3Model`·`v3Foot`·`v3Key`·`v3Live`, `ledKit`, `icDemo`, `EXAMPLES`
- 사용자 CAD 문서: /root/.claude/uploads/0e796133-…/ `06fa38e6-tht_led_cad.md` · `d179fc93-tht_cad.md` · `191b5b8c-Arduino_…CAD_Reference.md`
- 전체 시험(약 15분): `cd breadboard && for f in tests/ui/*.js; do node $f | tail -1; done; node tests/verify-parts.js | tail -1; node tests/verify-char.js | tail -1; node tests/verify74.js | tail -1; node tests/guide-sync.js | tail -1`
- 빠른 시험: `node tests/ui/cnt555.js`, `node tests/ui/sweep-examples.js | grep -v "^ok"`
- 커밋 끝: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` + `Claude-Session: https://claude.ai/code/session_01Y4YTP48vpTM29RzzpT3A5Y`
- 아티팩트: https://claude.ai/artifact/MESkx63X1tB2CcvhD3hqSJ · 깃허브 페이지: https://co2maker-cyber.github.io/3rd-/breadboard/
