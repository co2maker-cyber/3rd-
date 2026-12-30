# HANDOFF — 브레드보드 CAD: 오토파일럿(고칠 것 전부) + 수익화 (2026-12-30)

## 목표
- 오토파일럿(진행 중): `co2maker-cyber/3rd-` `breadboard/`에서 고칠 것 찾아 전부 자동 수정. 완료 조건·규칙·할 일 = `/home/user/3rd-/AUTOPILOT.md`
- 수익화(사용자 답 대기): 가격·연락처 채우기 → 2단계 서버 계정(Supabase 등)·클라우드 저장

## 현황
- main = 작업 브랜치 `ccr-957126bc-kqjtgb` 최신 커밋. 아티팩트 slug `a3d750e4-baf8-4b3e-a79c-75bc6d26dbdb` = 같은 `index.html`(버전은 `get_artifact`로 확인)
- 예약 `trig_017zsSEbtxM4g1VT1fdqnErn` 켜짐: 매시 27분, 이 세션에 묶음(cron `27 * * * *`)
✓ VS Code 이어하기: `VSCODE.md`, `.vscode/`, 루트 `package.json`(`npm run setup`·`npm test`·`npm run serve`), `breadboard/tools/run-tests.js`·`serve.js`
✓ 부품 전자공학 재검토: 칩 출력 = 칩 전원 전압, 74LS 문턱 0.8/2.0V, 슈미트 히스테리시스(`schmLv`), 제너 vz=꺾이는 점·vn@iz, MOSFET 몸체 다이오드(`DIOM.body`), 트랜지스터 과전류·과전압·열 경고(`TRPW`), 디지털 홀 오픈 컬렉터·S극, 설명 오류 다수 → `tests/verify-elec.js` 55항목
✓ 회로 동작 재검토: 래치 거짓 발진 경고(반복 40번 뒤 출력 하나씩), 홀수 반전 고리 발진 알림 → `tests/verify-circuit.js` 130항목
✓ 예제: cnt555 버튼 → 74LS14 → 1CLK(누를 때 뒤집힘)·겹침 0, ls90·ls47 획마다 330Ω(`SEGR330`)
✓ PCB 재검토: 회로도·PCB로 바꾸기만 해도 9V·12V 전선 빠지던 것(`boardPower`·`railLab`), IC 전원을 무조건 VCC로 묶어 9V·5V 단락(`pcalc` wired), 입력 커넥터 J2…(`pcbInputs`), TO-18 패드 단락·핀 뒤집힘, TO-3 방향, 다이오드 K 띠, 릴레이·인코더·퓨즈 핀 자리, 구멍 지름, DRC 같은 부품 안 패드 → `tests/ui/pcb-gerber.js`(거버 다시 그려 배선과 비교) 38항목
✓ 오토파일럿 1회차: 부품 20개 넘으면 처음 놓을 때 배치 다듬음(`pcbSync`), 자동 배선 실제 거리 재확인(`routeOnce` EB) → 예제 57개 연결 4,517개 모두 이음, TO-92·TO-220 실크
✓ 오토파일럿 2회차: 휴대폰 창 잘림(`.titlebar` 가로 스크롤, `tests/ui/mobile.js`), 3.3V→5V 74HC·5V→3.3V 칩 경고, PCB 선 전류 알림(`pcbHotPads`), ngspice로 SPICE 11항목 PASS
✓ 시계 쓰던 시험 8개 고침(`setPaused(true)` + `tHold` 직접 증가 = `ADV`). 전체 시험 80/80 한 번에 통과. 그 뒤 바뀐 것: 휴대폰 CSS·APP_VER·`mobile.js`뿐(mobile·verify-elec·lang·acct PASS)
✓ 오토파일럿 3회차: 아두이노 C++ 해석기 새로 씀(`ardCompile`, 정답 = avr-g++·simavr), 회로도 편집 → 보드 반영 오류 2개, 자동 배선 약 2배 빠르게 — 자세히는 `AUTOPILOT.md` 기록
✓ 오토파일럿 4회차: 1번 보드 지운 회로를 열면 부품이 사라지던 것 등 5개 — `AUTOPILOT.md` 기록

## 결정사항
- 예약을 이 세션에 묶음 — 새 세션 방식은 저장소 권한 없어 push 403
- 오류 수정은 묻지 않고 main·아티팩트까지 — 사용자 "전부 자동으로" + `CLAUDE.md`. 기능 삭제·화면 크게 바꾸기·결제·계정·저장소 설정은 먼저 물음
- 74LS·HC 입력이 문턱 사이: 커패시터로 전압 움직이는 중엔 이전 값, 멈추면 X — RC 초기화·클럭 에지 놓침 방지
- KiCad 표준 발자국은 치수(사실)만 대조, 파일 안 옮김 — `breadboard/COPYRIGHT.md`
- 점검 경고 번역 안 함 — 경고 대부분 원래 한국어뿐, 수백 문장(사용자가 원하면)
- 저작권자 '캐시라우팅' — 사용자 지정(실명 공개 피함). 로그인 안 함 = 저장 0 — 사용자 지시

## 이슈/주의
- push는 저장소 맨 위에서 이 한 줄 그대로만 허용(글자 다르면 거절): `git push -q -u origin ccr-957126bc-kqjtgb && git push -q origin HEAD:main && git rev-parse --short origin/main`
- `python3 - <<'EOF'` 패치 뒤 이어지는 명령은 패치가 실패해도 실행됨 → assert 결과 확인
- 전체 시험 약 8분. 시험 도는 중 `index.html` 고치면 결과 섞임 → 복사본에서 돌리기(`sig-check`는 `linux/ windows/ router/`·루트 `index.html`도 함께 복사)
- 전체 시험 도중 다른 무거운 명령 같이 돌리지 않기
- 옛 PCB 저장본: 발자국 바뀐 부품은 [자동 배선] 다시 필요(사용자 안내함)
- ngspice는 컨테이너 새로 뜨면 없음 → `apt-get update && apt-get install -y ngspice`
- 내 컴퓨터 연결(Remote Control): 세션에 보이는 폴더 모두 "쓸 수 없음"으로 실패. 사용자 컴퓨터 `C:\Users\rot74\Documents\3rd-`에 clone 됨 → `git pull`로 맞춤
- 사용자: 한국어 쉬운 말(~해요), 결과마다 미리보기 + 깃허브 페이지 링크
- 커밋 끝줄: `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>` / `Claude-Session: https://claude.ai/code/session_01Y4YTP48vpTM29RzzpT3A5Y`

## 다음 할 일
1. 새로 한 바퀴 점검 → 고칠 것 없으면 `AUTOPILOT.md` 상태 "완료" + 예약 끄기(update_trigger enabled=false)
2. 사용자 답 오면: 가격(개인·기관)·연락처 → `breadboard/pricing.html` `PRICE`·`CONTACT`, `breadboard/index.html` `ACCT_CONTACT`
3. 사용자가 서버 계정 만들면 수익화 2단계(이메일 로그인·클라우드 저장·개인정보 처리방침)

## 참조
- `/home/user/3rd-/AUTOPILOT.md` — 오토파일럿 상태(유일한 기억) · `/home/user/3rd-/breadboard/index.html` — 앱 전체 · `/home/user/3rd-/handoff-archive/HANDOFF-3rd-_2026-12-30.md` — 수익화 상세(옛 메모 전문)
- 명령: 전체 `cd /home/user/3rd-/breadboard && node tools/run-tests.js` · 일부 `node tools/run-tests.js pcb acct`
- 아티팩트 업데이트: `publish_files`(slug, base_version은 `get_artifact`로, files index.html)
- 미리보기 https://claude.ai/artifact/MESkx63X1tB2CcvhD3hqSJ · 깃허브 페이지 https://co2maker-cyber.github.io/3rd-/breadboard/
