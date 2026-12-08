# HANDOFF — 브레드보드 CAD 시뮬레이터 (2026-12-08, 49~68차)

## 목표
- `co2maker-cyber/3rd-` `breadboard/index.html`(단일 HTML, 약 1.34만 줄): 브레드보드+회로도+PCB 편집·시뮬레이터. 사용자 요청마다 기능 추가

## 현황
- 브랜치 `ccr-957126bc-kqjtgb` = main = `1d88cb7`(+ 이 메모 커밋). 아티팩트 v119 = 같은 판
- `APP_VER='2026-12-08 · ⓢ5 아두이노 우노 스톱워치(LCD·버튼 2개) · ⑰ 버튼 카운터'`
✓ 54차 계측기 3D 모델(`v3InstModel`, `v3Leads` 바로 위): psu·fg·osc·spa 케이스·고무발·통풍구·손잡이·베젤·유리·노브·키·BNC·바나나, dmm 홀스터·돌림 스위치(모드 따라 회전), bat 받침+9V/AA+스냅
  - 계측기별 텍스처 = 2D instSVG만(`compSVGr`), 200ms마다 바뀌면 다시 그림. 위 보는 면 UV = 평면 자리(`uvP`), 둥근 판 `slab`(Extrude, 구멍 가능)
  - 높이 `V3I`, 바닥 `v3InstBase`(보드와 안 겹치면 −60 = 탁자), 단자 높이 `v3InstJack`→`V3.termY`, 자리 `v3InstScreens/Keys/Knobs`(2D 좌표 그대로)
  - 공용 `v3SvgCv(B,inner,k)`(v3Texture도 사용, `V3.css` 캐시, v3Build에서 null)
  - `v3Modeled`: INST && !ARDX → true, `v3Foot`에 계측기 자리 추가
✓ 55차 3D에서 계측기 누르기: `v3Pick`→`V3.hit` 저장, pointerup에서 `v3InstKey(c,pt)`(data-ied 칸 안 또는 가장 가까운 칸) → `openInstPop`. 3D Esc 처리는 `$('valPop')` 있으면 건너뜀(창만 닫힘)
✓ 56차 예제 ⑬ `cnt60`(`EXAMPLES.cnt60`, cnt555 아래, 메뉴 option·9개 언어 번역 줄 추가): 555(1k·33k·22µF ≈1Hz) → 74LS08 1번 AND(토글 스위치) → 74LS90 일의 자리 → 74LS76 JK 3개 + 08 2·3번 게이트로 동기식 6진 십의 자리(J0=K0=1, J1=Q0·Q̅2, K1=Q0, J2=Q0·Q1, K2=Q0, 클럭 = 90 QD) → 74LS47 ×2 → 공통 애노드 7세그 2개. 남은 JK = 분 LED(Q2 하강마다 토글)
  - RESET 버튼(`btnLo`) → JK 4개 CLR̅ + 분 JK PRE̅ → Q=Q̅=1 → 08 4번 AND(Q,Q̅) → 90 R01(R02와 묶음)
✓ 57차 예제 ⑭ `cnt20`(00~19, 보드 2장, 사용자: 7490은 하나뿐): 클럭 2Hz AND 토글 스위치(08 1번) → 74LS90 일의 자리 → 74LS48 → 공통 캐소드 7세그. 십의 자리 = 76 1번 JK(J=K=1, 클럭 90 QD) → Q로 세그 b·c만(디코더 없음, 0이면 꺼짐). RESET `btnLo` → 1번 CLR̅ + 2번 PRE̅·CLR̅ → 08 4번 AND(Q,Q̅) → 90 R01·R02. 74LS47 안 씀. 시험 `tests/ui/cnt20.js`(11항목). 이전 ⑬ 번역 줄이 메뉴 HTML 안(688줄)에 잘못 들어가 있던 것 번역표(⑫ 다음)로 옮김
✓ 58차 ⑭에 NE555 발진 추가(클럭 부품 대신): R1 1k·R2 15k·C 22µF ≈ 2.1Hz, 칩 자리 555=2·08=9·76=19·90=31, 스위치 하단 44열·RESET 상단 46열. 시험은 C를 1.5µF로 줄여 빠르게(약 31Hz)
✓ 59차 ⑭ 세그먼트 공통 애노드로: 74LS48 → 74LS47(~a~g, LOW로 켬), COM = VCC, 십의 자리 "1"은 76 ~1Q → b·c(330Ω). 74LS48 안 씀
✓ 60차 사용자가 ⑭ 실물로 만들었는데 안 켜짐(두 자리 모두 꺼짐, 애노드형 맞음) → 점검 순서 안내(COM 5V·7447 16/8핀 5V·LT̅=GND로 8·칩 방향: 실물 보드 180° 돌려 써서 홈이 1번 열 쪽·세그 저항 없음 보임). 결과 대기
✓ 60차 예제 ⑮ `trseg`: NE555 1Hz → 74LS90 → 74LS48 → 획마다 4.7k → 2N3904(`px q3904`, 보드 2 c줄 2+5i열) 컬렉터 → 330Ω → 공통 애노드 7세그. 코어 수정 1곳: seg7 판정에서 획 핀 논리값이 Z면 `volt` 전압으로(≥2.5 H, ≤0.8 L) — 트랜지스터는 늘 아날로그 모드(contacts 없음)라 저항 너머 획 핀이 Z였음. 시험 `tests/ui/trseg.js`
✓ 61차 예제 ⑯ `trcnt`(사용자: IC 없이 트랜지스터만): 2N3904 44개, 보드 4장, 0~3. 트랜지스터 자리 = 보드 아래 절반 f줄 4칸마다(12개/보드), 위 절반 줄 = 신호 모음 줄(slotFor: 한 줄 4구멍, 차면 회색 선으로 다음 줄). RTL: NOT·NOR·직렬 AND 당김(가운데 줄 100k GND). 두 상 클럭(NOR 엇갈림) 없으면 마스터·슬레이브 함께 열려 안 셈. 래치 줄 22µF 없으면 래치가 엉뚱하게 뒤집힘(4.7µF는 부하 걸리면 실패)
  - 코어 수정(트랜지스터 아날로그 풀이): ① BJT 새 상태 `sat0`(포화인데 Vce < 포화 전압 → 전류 ≈0, 1e-6 S). 예전엔 isat<0이면 act로 갔다 되돌아와 끝없이 맴돎(래치 + 직렬 트랜지스터가 같은 줄을 당길 때) ② 상태를 지난 단계 값에서 시작(`r.stS`, warm start) ③ 반복 한도 60 → max(60, 4×(트랜지스터+다이오드+LED)+20)
  - `sch-to-board.js`에서 trcnt 뺌: 회로도 → 보드 자동 배치(schToBoard)가 N1·N5~7 줄을 못 이음(기능 한계, 후보 과제)
  - 실험 때 버린 것: 가장 크게 어긋난 것부터 바꾸기·무작위 고르기(래치가 엉뚱한 쪽으로 감), 숨은 기생 커패시터
✓ 62차 ⑯을 0~9로(같은 id `trcnt`): 존슨 카운터 5단(2진+10 리셋보다 트랜지스터 적음: 해독 29 vs 42, 리셋 없음), D2 = Q1·(Q0+Q2) 자기 복구(파이썬으로 32상태 전수 확인), 101개·보드 9장·부품 652. 생성기 `chain`(직렬 사슬)·`pull`(공통 아래 + 가지 나무)·`dff(i,on,off)`. 해독 베이스 22k(Q 줄 부하 줄이려고). 시험은 발진 C 10µF로 빠르게, 처음 틀린 상태 무시
✓ 63차 화면 회전·끝없는 축소: `view.r`(0·90·180·270), 레이어 5개를 `#gR`로 감싸 화면 가운데(`vCtr`) 축으로 rotate. 도우미 `vRot`·`vis`(보이는 보드 영역)·`panFrom`(화면 끌기 → 보드 방향)·`toScr`(보드 → 화면). svgPt·zoomAt·fitView·팬·핀치·값 창 위치 반영. [회전] 버튼 `#rotV`(R은 저항 단축키라 키 없음), localStorage `bbRot`. 축소 한도 `ZMIN=1e-4`(보드·회로도·PCB·schFit), 회로도 격자는 sv.s<.12면 숨김. 시험 `tests/ui/view-rot.js`
✓ 64차 자유 회전: `setRot(deg,cx,cy)`(커서 아래 점 고정, 정각 ±0.4° 붙임, 0.01° 단위), `rotateAt(d,...)`. 다이얼 `#hrot`(navhud, 끌기 = 각도, 그냥 누름 = 0°), Shift+휠, `[` `]` ±15°, 두 손가락 비틀기(포인터 panState.an · 터치 tpinch.an · 사파리 gesturechange e.rotation). [회전] 버튼 = 다음 90° 배수. `vis`·`fitView`는 |cos|·|sin|로 돌린 네모 감싸기. PCB 핀치 한도도 ZMIN
✓ 65차 회로도·PCB 회전: 공용 도우미 `rvR·rvC·rvPt·rvScr·rvPlace·rvZoom·rvPan·rvSet·rvFitS·rvWrap·rvDial·rvDialShow`(v = sv·pv, w·h = 화면 크기, 화면 점은 SVG 안 기준). renderSch·renderPcb 끝에서 `rvWrap`으로 내용을 rotate g로 감쌈(innerHTML 다시 쓰니 매번). 다이얼 `#srot`·`#prot`, `schRot`·`pcbRot`(localStorage schRot·pcbRot), 핀치는 시작 때 손가락 가운데 도면 점 P를 잡고 배율·각도 바꾼 뒤 rvPlace. pcbFit은 옆 창(320) 비켜 rvPlace. 회로도 격자 네모는 돌려도 모서리 안 비게 (w+h)/s만큼 넓힘
✓ 66차 3D 비틀기: `V3.rl`·`PB3.rl`(도), v3Cam·p3Cam에서 lookAt 뒤 `rotateZ(rl)` + updateMatrixWorld(고르기 raycaster·이동 basis 자동 반영). `r3Set(O,deg,cam,key)`(localStorage v3Rot·p3Rot), `r3Drag`(비튼 화면 끌기 → 원래 방향). 다이얼 `#v3rot`·`#p3rot`(.v3view .navhud). [ ] 키는 window 캡처 리스너가 3D 열려 있으면 먼저 받음, PCB 키 처리기는 PCB 3D 열려 있으면 [ ] 무시. 시험 `tests/ui/rot3d.js`
✓ 67차 예제 ⑰ `btncnt`: COUNT `btnLo` → NE555 단안정(DISCH=THRES, 100k·2.2µF ≈0.24s; 1µF면 시험의 흉내 채터링 145ms보다 짧아 두 번 셈) → 74LS90 → 74LS47 → 공통 애노드. RESET `btn` → R0. 시험 `tests/ui/btncnt.js`(채터링 5번 = 1번)
✓ 68차 예제 ⓢ5 `sx5` 스톱워치(사용자: 아두이노 우노): ⓢ3 배선 + 버튼 a8(D7)·a13(D8)(tn 레일, INPUT_PULLUP) + D6 LED. 코드 `SXCODE.sw`(ARDEX 위). 화면 내용 새 선택지 `src:'code'` = `dispCode(r)` → ARDRUN.get(r.host.id).lcd.buf(LiquidCrystal), tick도 버퍼가 바뀌면 다시 그림. 시험 `tests/ui/stopwatch.js`
✓ 시험: `tests/ui/inst3d.js`(19항목), `tests/ui/cnt60.js`(12항목) 단독 PASS. view3d·inst-pop·pcb3d·lang PASS. README 3D 절·예제 13번, HANDOFF 갱신
✗ 미확인: 실물 보드(Firmata·.hex)·실제 AI 채팅 답은 가짜로만 시험

## 결정사항
- 계측기 3D는 앞판이 위(눕힘) — 2D 단자 자리·전선 끝을 그대로 맞추려고
- 계측기 텍스처는 보드 텍스처와 분리 — 바닥(−60)에 놓으면 y=0 판 그림이 떠 보여서
- cnt60 시작값 문제는 RESET 버튼으로 해결, 시뮬레이터 코어 안 고침 — JK가 켤 때 떠 있는 클럭(HIGH)→LOW를 하강 에지로 봐서 Q=1(70번대)로 시작. 실제 칩도 전원 직후 값 미정이라 RESET이 현실적. 코어 수정은 다른 예제 영향 위험
- 7447/7476/7408 → 앱의 74LS47/74LS76/74LS08 사용(같은 핀 배치)

## 이슈/주의
- 사용자: 한국어 쉬운 말(~해요), 즉시 구현, 최신 요청 우선. 답마다 아티팩트 링크, main 반영 시 깃허브 페이지 주소
- CLAUDE.md: 시험 통과 → 커밋 → 브랜치 push → `git push origin HEAD:main`(묻지 않음, ff 안 되면 알림) → 아티팩트 publish
- 커밋 끝줄: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` / `Claude-Session: https://claude.ai/code/session_01Y4YTP48vpTM29RzzpT3A5Y`
- 한 줄짜리 코드 중간에 `// 주석` 넣지 말 것 — 뒤 코드가 주석 처리돼 "Unexpected end of input"(55차에 겪음)
- ledKit `link`는 핀 구멍 4개 한도 — 한 핀에 연결 많으면 "hole {...}" 에러 → 이웃 핀 거쳐 이어 감
- 병렬 전체 스위트에서 inst-pop·my-examples·ic-examples·cnt60·cnt20·trcnt(시간 재는 시험) 가끔 실패, 단독 PASS
- FILE-FORMAT.md·PARTS-GUIDE.md가 원본 → 고친 뒤 `node breadboard/tests/guide-sync.js --fix`
- 브레드보드 레일 구멍 5개마다 빠짐(tn6·tn12·tn18·tn30 없음) — 시험에서 tn13·tn17·tn31 사용
- 3D 시험은 `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` 필요. 3D 클릭 시험은 시점을 누를 점 가운데로(다른 단추에 가림)
- 아티팩트 publish가 "live 못 봄"으로 거절되면 diff 확인 후 같은 파일 다시 publish(두 번 필요할 수 있음)
- COPYRIGHT.md 5절: 데이터시트·강좌 문장 복사 금지, 상표 안 씀, 외부 에셋은 7절 표

## 다음 할 일
1. 사용자 다음 요청 대기
2. 후보: 계측기 3D 세워 놓기(앞판 정면) 선택, cnt60 회로도 보기 점검, 실물 보드·실제 AI 확인 안내

## 참조
- 파일: /home/user/3rd-/breadboard/index.html — 앱 전체
- 파일: /home/user/3rd-/breadboard/tests/ui/inst3d.js · cnt60.js · view3d.js · ard-code.js
- 파일: /home/user/3rd-/breadboard/README.md · FILE-FORMAT.md · COPYRIGHT.md · /home/user/3rd-/HANDOFF.md
- 전체 시험: `cd breadboard && ls tests/ui/*.js tests/*.js | xargs -P 4 -I{} sh -c 'node {} 2>&1 | tail -1 | sed "s|^|{}: |"'` (정상 비PASS: guide-sync "같아요", display-glow "errs []", sweep-* 요약, verify-* 요약)
- 아티팩트: https://claude.ai/artifact/MESkx63X1tB2CcvhD3hqSJ (file_path /home/user/3rd-/breadboard/index.html, 재배포 때 capabilities 생략)
- 깃허브 페이지: https://co2maker-cyber.github.io/3rd-/breadboard/
