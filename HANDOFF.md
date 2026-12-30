# HANDOFF — 브레드보드 CAD 수익화 (2026-12-30)

## 목표
- `co2maker-cyber/3rd-` `breadboard/index.html`(단일 HTML 앱) 수익화: 저작권 캐시라우팅, 무료(학습용·미성년자, 저작자 허락)/유료(성인·기관) 라이선스, 로그인·저장 개수
- 2단계 예정: 서버 계정(Supabase 등)·클라우드 저장 — 사용자 서버 계정 만들어야 시작

## 현황
- main = 작업 브랜치 `ccr-957126bc-kqjtgb` = `bc5067a`. 아티팩트 MESkx63X1tB2CcvhD3hqSJ(slug a3d750e4-baf8-4b3e-a79c-75bc6d26dbdb) 버전 1798607202-08be = 같은 판
✓ 저작권자 co2maker-cyber → 캐시라우팅: 저장소 전체(index.html, linux/, windows/, router/, breadboard 모든 서명·거버/드릴/SVG 주석·SPICE lib). 주소(co2maker-cyber.github.io, github.com/co2maker-cyber/…)는 그대로. `tests/sig-check.js` OWNER 갱신 PASS
✓ `/home/user/3rd-/LICENSE`(독점 라이선스), `/home/user/3rd-/breadboard/TERMS.md`(이용 약관: 등급·금지·미성년자·책임·변경)
✓ 로그인 = 서명된 라이선스 키(ECDSA P-256, `LIC_PUB`). 머리글 `#acctBtn`, 창 `#acctDlg`. 코드: `ACCT_PLAN`(guest 0·free 5·pro ∞), `acctTier`·`acctSlots`·`acctCanSave`·`acctLoad`·`acctRender`, store 키 'acct'. 저장 제한 = `saveLocal`(저장본 saves) + `myExAdd`(내 예제) 합계, 덮어쓰기는 허용. `licVerify(key,{login:true})`는 공식·로컬에서 dom 검사 생략
✓ 키 내용 추가 필드 `tier`(free|pro, 없으면 pro) · `grp`(edu|minor|adult|org) · `slots`. 발급: `breadboard/license-admin.html` [등급] 선택, `node breadboard/tools/issue-license.js --tier free|pro --grp … --slots N`
✓ 가격 안내 `breadboard/pricing.html`(+ `pricing-shot.jpg`): 등급 카드·비교표·4단계·FAQ, 로그인 창 링크. 가격·연락처 = 파일 아래 `PRICE`·`CONTACT`(지금 '가격 문의'·빈칸). 앱 `ACCT_CONTACT=''`도 빈칸
✓ dff 예제(A3 승인): 버튼 → 1kΩ → 100kΩ 풀업·1µF → 74HC14 → 74HC74 1CLK, 바이패스 0.1µF ×2. `tests/ui/btn-clk.js` 채터링 검사 추가
✓ 오토파일럿 목표 1~4 완료(AUTOPILOT.md 상태 '완료'). 예약 trig_017xQXmS7iBx6efuCutM7HiF 꺼 둠(enabled=false) — 목표 끝, 새 목표 생기면 켜기
✓ 아티팩트에 있던 `autopilot-pending.patch`(오토파일럿 26커밋, push 403로 못 올림) → git am + merge로 main 반영, 아티팩트 파일 삭제
✓ 시험 PASS: acct, pricing, license, my-examples, save-file, lang, sweep-buttons, sig-check, btn-clk, cmos-float, sch-to-board, sweep-examples, traffic, wiki

✓ VS Code 이어하기: `VSCODE.md`(설치·clone·"HANDOFF.md 불러와서 이어서"), `.vscode/`(추천 확장 Claude Code·작업: 준비/서버/시험), 루트 `package.json`(`npm run setup`·`npm test`·`npm run serve`), `breadboard/tools/run-tests.js`(윈도우도 되는 시험 실행기)·`serve.js`(파이썬 없는 서버)
✓ 부품 전자공학 재검토(2026-12-30, 10회): 계산 모델 — 칩 출력 = 칩 전원 전압, 74LS 문턱 0.8/2.0V·555 RESET 0.7V, 14·132 히스테리시스, 74HCT 4.5~5.5V·74LS 4.75~5.25V, 제너 vz=꺾이는 점(vn@iz), MOSFET 몸체 다이오드(DIOM.body), 트랜지스터 Ic·Vce·열 경고(TRPW), 아날로그 IC vmax, 디지털 홀 오픈 컬렉터·S극. 설명 오류 다수. 회귀 시험 `tests/verify-elec.js`
✓ 예제 개선: cnt555 방향 버튼 RC → 74LS14 슈미트 → 1CLK(누를 때 뒤집힘), ls90·ls47 획마다 330Ω(SEGR330, counter와 공용)·COM은 바로 +
- 주의: ic-examples·my-examples 시험은 부하 때 가끔 흔들림(고치기 전 판도 같음)
✓ 회로 동작 재검토(2026-12-30, 10회): `tests/verify-circuit.js` 130항목(손계산 비교) 추가. 고침 — 반전 게이트 홀수 고리 발진 알림(X로 멈춰 있던 것), 74LS 래치가 켜자마자 '발진'으로 잘못 뜨던 것(40번 뒤부터 출력을 하나씩 바꿔 자리 잡게, 회로도도 같음)
✓ PCB 재검토(2026-12-30, 10회): `tests/ui/pcb-gerber.js`(거버를 다시 그려 브레드보드 배선과 비교) 추가. 고침 — 회로도·PCB로 바꾸기만 해도 5V 아닌 레일의 전선이 빠지던 것(`boardPower`·`railLab`), IC 전원 핀을 무조건 VCC로 묶어 9V·5V 단락(`pcalc` wired), 다른 전원·함수 발생기 커넥터 J2…(`pcbInputs`), TO-18 패드 겹침·핀 좌우 뒤집힘, TO-3 방향, 다이오드 K 표시, 릴레이·인코더·퓨즈 핀 자리, 구멍 지름, DRC 같은 부품 안 패드
- 옛 PCB 저장본: 위 부품들은 발자국이 바뀌어 [자동 배선] 다시 필요

## 결정사항
- 저작권자 상호 '캐시라우팅' — 사용자 지정(실명 공개 피함). 영문 표기 없음(지어내지 않음)
- 로그인 안 함 = 저장 0 — "무료는 내가 허락하는 방식" 사용자 지시. 파일로 내려받기는 열어 둠
- 1단계 키 로그인·기기 저장 → 2단계 서버 — 사용자 '2단계로' 선택
- dff 풀업 10kΩ→100kΩ — 10kΩ는 채터링 틈 13ms에 노드 2.7V까지 올라 두 번 셈
- 가격 페이지 시스템 글꼴만 — COPYRIGHT 규칙(외부 웹폰트 없음)

## 이슈/주의
- 브라우저 안 확인은 우회 가능(공개 저장소). 진짜 보호 = 2단계 서버 + 저장소 비공개(깃허브 페이지 유지엔 GitHub Pro 필요) — 사용자 안내함
- 법률 자문 아님 안내함: 저작권 등록(한국저작권위원회), 상표 출원, 약관 검토 권함
- 자동 시험(navigator.webdriver)은 저장 제한 면제, `window.__acctForce=true`로 강제
- 오토파일럿 새 세션은 push 403 → 패치를 아티팩트에 쌓던 방식. 다시 켜면 확인 필요
- 사용자: 한국어 쉬운 말(~해요), 결과마다 미리보기 링크 + 깃허브 페이지. CLAUDE.md: 시험 → 커밋 → 브랜치 push → `git push origin HEAD:main` → 아티팩트 업데이트(publish_files, slug·base_version)
- 커밋 끝줄: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` / `Claude-Session: https://claude.ai/code/session_01Y4YTP48vpTM29RzzpT3A5Y`

## 다음 할 일
1. 사용자에게 가격(개인·기관)과 연락처 받기 → `breadboard/pricing.html` `PRICE`·`CONTACT`, `breadboard/index.html` `ACCT_CONTACT` 채우기
2. 사용자가 Supabase 등 서버 계정 만들면 2단계(이메일 로그인·클라우드 저장, 개인정보 처리방침) 시작
3. 선택: 결제 수단(계좌이체/결제 서비스) 정하기, 유효 기간 키, 파일 내려받기도 로그인 제한할지

## 참조
- 파일: /home/user/3rd-/breadboard/index.html — 앱 전체 · /home/user/3rd-/AUTOPILOT.md — 오토파일럿 상태(완료) · /home/user/3rd-/breadboard/COPYRIGHT.md · /home/user/3rd-/breadboard/README.md
- 명령(전체 시험): `cd /home/user/3rd-/breadboard && ls tests/ui/*.js tests/*.js | xargs -P 4 -I{} sh -c 'node {} 2>&1 | tail -1 | sed "s|^|{}: |"'`
- 미리보기: https://claude.ai/artifact/MESkx63X1tB2CcvhD3hqSJ · 깃허브 페이지: https://co2maker-cyber.github.io/3rd-/breadboard/ · 가격: …/breadboard/pricing.html
