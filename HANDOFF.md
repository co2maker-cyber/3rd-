# HANDOFF — 브레드보드 CAD 시뮬레이터 (2026-12-08, 49~68차)

## 목표
- `co2maker-cyber/3rd-` `breadboard/index.html`(단일 HTML, 약 1.37만 줄): 브레드보드+회로도+PCB+3D 편집·시뮬레이터. 사용자 요청마다 기능 추가

## 현황
- 브랜치 `ccr-957126bc-kqjtgb` = main = `951a719`(+ 이 메모 커밋). 아티팩트 v130 = 같은 판
- `APP_VER='2026-12-08 · ⓢ5 아두이노 우노 스톱워치(LCD·버튼 2개) · ⑰ 버튼 카운터'`
✓ 예제 ⑭ `cnt20` 00~19: NE555(1k·15k·22µF ≈2Hz) AND 스위치(74LS08) → 74LS90 하나 → 74LS47 → 공통 애노드, 십의 자리 = 74LS76 JK `~1Q` → 세그 b·c. RESET `btnLo` → JK CLR̅ + 2번 JK PRE̅·CLR̅ → AND(Q,Q̅) → 90 R0
✓ 예제 ⑮ `trseg`: NE555 → 74LS90 → 74LS48 → 2N3904 ×7(베이스 4.7k, 컬렉터 330Ω) → 공통 애노드. 코어: seg7 획 핀 논리값 Z면 `volt` 전압으로 판정
✓ 예제 ⑯ `trcnt` 트랜지스터만 0~9: 2N3904 101개, 보드 9장. 비안정 멀티바이브레이터 → 두 상 클럭(NOR 엇갈림 P1·P2) → 존슨 카운터 5단(마스터-슬레이브 D FF, D2 = Q1·(Q0+Q2) 자기 복구) → 해독 29개 → 공통 애노드. 래치 줄마다 22µF. 생성기 `chain`·`pull`·`dff`·`slotFor`(위 절반 줄 = 신호 모음 줄)
✓ 코어(BJT 아날로그 풀이): 새 상태 `sat0`(포화인데 Vce<포화전압 → 전류≈0), `r.stS` warm start, 반복 한도 max(60, 4×소자+20)
✓ 화면 회전·끝없는 축소: 보드 `view.r` + `#gR` 감싸기(`vRot`·`vis`·`panFrom`·`toScr`·`setRot`·`rotateAt`), 회로도·PCB 공용 `rvPt·rvScr·rvPlace·rvZoom·rvPan·rvSet·rvFitS·rvWrap·rvDial`, 3D `V3.rl`·`PB3.rl`(lookAt 뒤 `rotateZ`, `r3Set`·`r3Drag`). 입력: 다이얼(`#hrot`·`#srot`·`#prot`·`#v3rot`·`#p3rot`, 끌기=각도, 누름=0°), Shift+휠, `[` `]` ±15°, 두 손가락 비틀기, 도구 막대 [회전] `#rotV` = 다음 90°. 각도 localStorage `bbRot·schRot·pcbRot·v3Rot·p3Rot`. 축소 한도 `ZMIN=1e-4`
✓ 예제 ⑰ `btncnt`: COUNT `btnLo` → NE555 단안정(100k·2.2µF ≈0.24s) → 74LS90 → 74LS47 → 공통 애노드, RESET `btn` → R0
✓ 예제 ⓢ5 `sx5` 아두이노 우노 스톱워치: ⓢ3 LCD 배선(RS D12·E D11·D4~7=D5~D2) + 버튼 a8→D7(START/STOP)·a13→D8(RESET/LAP)(tn 레일, INPUT_PULLUP) + D6 LED. 코드 `SXCODE.sw`(ARDEX 위). LCD 화면 내용 새 선택지 `src:'code'` → `dispCode(r)` = `ARDRUN.get(r.host.id).lcd.buf`
✓ 시험 추가: `tests/ui/cnt20.js·trseg.js·trcnt.js·view-rot.js·rot3d.js·btncnt.js·stopwatch.js` 단독 PASS
△ 마지막 두 작업(⑰·ⓢ5)은 관련 시험만 돌림(lang·ard·ard-code·sensor-disp·display-glow·my-examples·btncnt·stopwatch) — 전체 스위트·sweep-examples·sch-to-board 미실행(사용자가 긴 시험 중단시킴)
✗ 사용자 실물 ⑭ 보드 안 켜짐(애노드형 맞음) → COM 5V·7447 16/8핀 5V·LT̅=GND로 8 시험 안내함, 결과 답 없음

## 결정사항
- ⑯ 존슨 카운터 채택 — 2진+10 리셋보다 해독 29 vs 42개, 리셋 회로 불필요
- 두 상 클럭 필수 — CK·CK̅ 겹치면 마스터·슬레이브 함께 열려 값 되돌아감
- 래치 줄 22µF — 4.7µF는 CPU 부하(시간 간격 커짐) 때 래치가 엉뚱하게 뒤집힘
- 반복 순서는 원래 회전(`chg[dIt%len]`) 유지 — 최대 위반 우선·무작위는 래치가 틀린 쪽으로 감
- ⑰ 555 펄스 0.24s — 1µF(0.11s)는 시험 흉내 채터링(145ms)보다 짧아 두 번 셈
- `R` 키는 저항 단축키라 화면 회전 키 없음, `[` `]` 사용. 3D 열리면 window 캡처 리스너가 `[` `]` 먼저 받음, PCB 키 처리기는 PCB 3D 열려 있으면 무시
- `sch-to-board.js`에서 `trcnt` 제외 — schToBoard 자동 배치가 N1·N5~7 못 이음(기능 한계)

## 이슈/주의
- 사용자: 한국어 쉬운 말(~해요), 즉시 구현, 최신 요청 우선. 답마다 아티팩트 링크, main 반영 시 깃허브 페이지 주소. 긴 시험은 짧게(중단당함)
- CLAUDE.md: 시험 통과 → 커밋 → 브랜치 push → `git push origin HEAD:main`(묻지 않음, ff 안 되면 알림) → 아티팩트 publish
- 커밋 끝줄: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` / `Claude-Session: https://claude.ai/code/session_01Y4YTP48vpTM29RzzpT3A5Y`
- 아티팩트 publish는 반드시 `url` 지정(없으면 새 아티팩트 생김, 실수로 만든 https://claude.ai/artifact/Fa7RiE2nt1dq8W969xBgfE 남아 있음). "live 못 봄" 거절 시 diff 확인 후 같은 파일 두 번 publish
- 한 줄짜리 코드 중간에 `// 주석` 금지(뒤 코드 주석 처리됨)
- 병렬 전체 스위트에서 inst-pop·my-examples·ic-examples·cnt60·cnt20·trcnt(시간 재는 시험) 가끔 실패, 단독 PASS. 정상 비PASS: guide-sync "같아요", display-glow "errs []", sweep-* 요약, verify-* 요약, sweep-lists "sch bad1~4"(변경 전부터)
- ledKit 핀 구멍 4개 한도(위 a~d, 아래 j~g). px를 'f'줄에 놓으면 아래 4구멍 다 씀
- 3D 시험은 `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`
- COPYRIGHT.md 5절: 데이터시트·강좌 문장 복사 금지, 상표 안 씀

## 다음 할 일
1. 사용자 다음 요청 대기
2. 시간 되면 전체 스위트 한 번(⑰·ⓢ5 이후 미실행): 아래 명령
3. 후보: ⑭ 실물 디버깅 결과 받기, schToBoard 큰 회로 개선, 3D 안내 문구에 비틀기 추가

## 참조
- 파일: /home/user/3rd-/breadboard/index.html — 앱 전체
- 파일: /home/user/3rd-/breadboard/README.md(예제 13~18번), /home/user/3rd-/HANDOFF.md, /home/user/3rd-/CLAUDE.md
- 명령(전체 시험): `cd /home/user/3rd-/breadboard && ls tests/ui/*.js tests/*.js | xargs -P 4 -I{} sh -c 'node {} 2>&1 | tail -1 | sed "s|^|{}: |"'`
- 아티팩트: https://claude.ai/artifact/MESkx63X1tB2CcvhD3hqSJ (file_path /home/user/3rd-/breadboard/index.html, url 지정, capabilities 생략)
- 깃허브 페이지: https://co2maker-cyber.github.io/3rd-/breadboard/
