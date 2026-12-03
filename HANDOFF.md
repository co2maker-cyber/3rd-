# HANDOFF — 브레드보드 CAD 시뮬레이터 (2026-12-03, 38~44차)

## 목표
- `co2maker-cyber/3rd-` `breadboard/index.html`(단일 HTML, 약 1만 줄): 브레드보드+회로도+PCB 편집·시뮬레이터. 사용자 요청마다 기능·부품 추가
- 최근 흐름: 3D 보기를 실제 부품처럼 — 데이터시트(사용자 제공 CAD 문서) 치수대로 모델링

## 현황
- 작업 브랜치 `ccr-957126bc-kqjtgb` = main = `e23d527`. 아티팩트 v103 = 같은 판. 작업 트리 깨끗
- `APP_VER='2026-12-02 · 3D 센서·모듈 29종(실제 외형·화면 실시간·서보·모터 동작)'`
- 진행 중이던 일: **계측기 3D 모델링**(psu·bat·fg·osc·spa·dmm) — 사용자 중단, 코드 손대기 전(변경 없음)

## 이번에 한 일 (38~44차)
✓ 언어 바꾸기: 제목줄 `langSel` ko·en·ja·zh·es, store 'lang'(기본 ko — 시험이 한국어 글자 검사). `I18N_SRC`(탭 구분 ko→en/ja/zh/es, 1칸이면 영어 대체) + DOM 번역 MutationObserver, `t_()`, ' · ' 조각 번역. `#bb`·`.help`·안내서·`[data-noi18n]` 제외. 번역 원본은 scratchpad `tr*.txt` → `build-i18n.js` → I18N_SRC 통째 교체
✓ 분석 패널 `#anaP`(grid-area ana, [분석] `anaB`): 채널 6(구멍 클릭), 20ms 샘플 30초, 그래프·트리거·시간·멈춤·CSV·미터(Hz·듀티), store 'ana'
✓ 오류 종류 분류: `WCAT`(meter·short·nores·reverse·osc·open·adjust·nopower·over·etc·tip) `wCat(w)` 정규식 순서 중요, `warnsHTML` 묶음·거르기(`WFILT`)·[쉽게 알아보기]·낱말 풀이 `WTERMS`(버튼 `.term` data-noi18n), 알림 카드에 아이콘·이름. W_ 문구 86개 전부 etc 아님 확인
✓ 3D 보기(`V3`, three.js r128 cdnjs 지연 로드, COPYRIGHT 7절 기록)
  - 보드 자리 `#bw` 안 `#v3Dlg` 덮개(도구 막대 그대로), [3D] `v3B` 토글·[2D로]·Esc
  - 실시간: `V3.live` 함수 매 프레임, `v3Key()` 바뀌면 `v3Build(true)` 재생성, 그림 판(`v3PartsSVG` 서명) 바뀌면 텍스처만 다시
  - 3D 누르기 `v3Pick`·`v3Press`: 버튼 누르는 동안, 스위치 토글, px `tap`(가변저항), 고르면 [속성]
  - 전선 높이 `v3Heights`: 엇갈림 층 G=7.5, 남의 끝 위 위로, 부품 몸통(`v3Foot`) 위로 → 겹침 0(시험)
  - 모델(`v3Model`, 단위 20=2.54mm `AMM`): DIP IC(`v3ICGeo`, 흰 각인 `v3ChipTex`), LED 패키지 17종·렌즈 4종 + 속 구조(앤빌·컵·칩·금선·포스트), 저항 `v3ResBody`(2D와 같은 재질색·색띠·`RES3D` 정격 치수), 커패시터, 택트·토글, TO-92, 다이오드, 가변저항(트리머·패널, `potAng`)
  - 표시 소자 `v3DispModel`·`v3DispBody`: 7세그(회색 앞면·흰 확산판·빛무리), gen 표시기(d.els 모양 그대로, 색 섞기), bar, mat. 글자 표시기(d.text·d.look)는 윗면 그림 상자
  - 아두이노 `v3ArdParts`: 2D 그림(`ardDipDraw`·`ardExtSVG`)과 같은 mm 자리에 USB·잭·SOT-223·QFP·DIP-28 소켓·수정·0603/0805·ICSP·암 헤더 띠, LED 실시간(`rt(c).apw`·`tx`). 15종 확인
  - 센서·모듈 `V3MODS`·`v3Module` 29종: 'v' 세운 기판(앞면 decal), 'h' 누운 기판(직각 헤더), 'p' 부품. 화면 decal 좌표는 2D draw의 화면 rect(OLED `hdrBody` 104, LCD `lcdDraw` 110, TFT 150). `v3PartBox`(DOM getBBox)·`v3Box`에 포함. 서보 `rt.ang`, 모터 `rt.dv`, 릴레이 `rt.on`, 조이스틱 `c.jx/jy`
✓ PCB 3D(`PB3` — `P3`는 이미 게이트 핀 배열 이름, 충돌 주의): `#pw` 안 `#p3Dlg`, [3D] `p3B`, 기판 ExtrudeGeometry(구멍·두께·둥근 모서리), 윗면 `p3Texture('all')`·뒷면 `p3Texture('B')`, DIP·저항·LED·커패시터·택트·TO-92, 뒷면 다리·납땜 InstancedMesh, `p3Key` 바뀌면 재생성
✓ 시험 추가: tests/ui/view3d.js·pcb3d.js·lang.js·analysis.js·warn-cats.js. 마지막 전체 시험(42차 표시 소자 때) 모두 통과, 43·44차는 3D 관련 4~5개만(통과)

## 결정사항
- 3D 단위 = 2D 보드 단위(20 = 2.54mm), PCB 3D는 mm. 월드 x=svg x−cx, z=svg y−cy(`V3.toW`)
- 모듈·보드 윗면/앞면 = 2D 그림 atlas(V3.topMat) uv 매핑 → 화면 내용 실시간 공짜
- 조명: sRGB 끔, Ambient .42 + Hemi .2 + Dir .55. 켜진 칸은 바탕 어둡게(×.25)+emissive로 바래지 않게
- 회사 형번·로고 안 씀(COPYRIGHT 2·5·8절), 사용자 CAD 문서는 사실 치수만(COPYRIGHT 12/02 항목)
- 아티팩트 publish 막히면(라이브 미확인): diff로 이전 커밋+껍데기만 다른지 확인 → 사용자 허락 후 force(38차 허락)

## 이슈/주의
- 사용자: 한국어 쉬운 말(~해요), 즉시 구현, **답마다 아티팩트 링크**, main 반영 시 깃허브 페이지 주소. 시험 통과 즉시 main + publish(CLAUDE.md)
- ⓩ zall 3D 소프트웨어 렌더링 약 150~180초(부품 모델 많아짐). 시험엔 swiftshader 인자 필요: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`
- view3d 7세그 시험은 같은 순간 비교(`v3Live(simNow(),true)` 직후)로 고침 — 카운터 흔들림
- 시험 중 index.html 고치면 남은 시험이 새 코드로 돎. sweep-lists는 PASS 줄 없음(원래)
- 아직 데이터시트 없는 것(사용자에게 요청함, 답 없음): DIP 도면, TO-92/220, 다이오드, 릴레이·코일, 계측기

## 다음 할 일
1. **계측기 3D 모델링**(사용자 요청, 중단됨): `INST`(psu·bat·fg·osc·spa·dmm), `ISZ` 크기, `IJACK` 단자 좌표, 2D `instSVG`. 계획: 탁상 계측기 몸통(받침·손잡이·통풍구), 앞면 패널 = 2D 그림(실시간 화면), 단자에 바인딩 포스트·BNC 3D, 노브, 건전지는 실제 모양(9V·AA 묶음, c.v). `V3.termY`(전선 끝 높이) 함께 맞추기
2. 이후 요청 대기 → 구현 → 시험 → 커밋 → 작업 브랜치·main push → publish → 링크 2개

## 참조
- 파일: /home/user/3rd-/breadboard/index.html · README.md · COPYRIGHT.md · FILE-FORMAT.md · PARTS-GUIDE.md · /home/user/3rd-/CLAUDE.md
- 사용자 CAD 문서: /root/.claude/uploads/0e796133-…/ `06fa38e6-tht_led_cad.md`(LED·표시) · `d179fc93-tht_cad.md`(저항·커패시터·스위치) · `191b5b8c-Arduino_…CAD_Reference.md`
- 전체 시험(약 15분): `cd breadboard && for f in tests/ui/*.js; do node $f | tail -1; done; node tests/verify-parts.js | tail -1; node tests/verify-char.js | tail -1; node tests/verify74.js | tail -1; node tests/guide-sync.js | tail -1`
- 커밋 끝: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` + `Claude-Session: https://claude.ai/code/session_01Y4YTP48vpTM29RzzpT3A5Y`
- 아티팩트: https://claude.ai/artifact/MESkx63X1tB2CcvhD3hqSJ · 깃허브 페이지: https://co2maker-cyber.github.io/3rd-/breadboard/
