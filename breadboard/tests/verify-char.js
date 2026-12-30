#!/usr/bin/env node
/* verify-char.js — 부품이 "특성"대로 움직이는지 수치로 잰다(verify-parts.js는 핀·동작, 이 파일은 전압·전류·정격).
 *
 *   node breadboard/tests/verify-char.js [-v]
 *
 * ① 저항 7종(정격 1/8~5W): 옴의 법칙(분배 전압), 정격 넘으면 뜨거움 경고·2배 넘으면 탐, 정격 안이면 조용
 * ② 커패시터 9종(유전체): RC 시정수, 극성 있는 것만 거꾸로 경고, 정격 전압 넘으면 경고·고장
 * ③ LED: 색마다 순방향 전압(Vf)·전류, 모양·렌즈 18종 + 기판 표시등 3종이 같은 전기 특성, 점멸 LED 깜박임
 * ④ 다이오드: 종류마다 순방향 전압, 역방향 차단, 제너 전압
 * ⑤ 트랜지스터·MOSFET: 켜면 포화(Vce·Vds 작음), 끄면 차단, 달링턴은 Vce(sat)가 더 큼
 * ⑥ 아두이노 호환 보드 15종: USB 전원일 때 5V·3.3V 출력 핀 전압
 * 기대값은 일반 데이터시트·교과서 범위로 이 파일에 따로 적었다(부품 정의 값을 베끼지 않음).
 * 종료 코드: 0 모두 통과, 1 하나라도 불일치.
 */
const { chromium } = require('playwright');
const path = require('path');
const VERBOSE = process.argv.includes('-v');
const FILE = path.join(__dirname, '..', 'index.html');

function inPage() {
  opt.tol = false;   // 공식 확인: 부품 오차 끔
  setPaused(true);   // 시간은 tHold로 직접 움직인다(다른 시험과 함께 돌아 느려져도 결과가 같게)
  const R = [];
  const rec = (grp, part, ok, msg) => R.push({ grp, part, ok: !!ok, msg: msg || '' });
  const BOARD = [{ id: 1, type: 'full', x: 0, y: 0 }];
  const build = comps => { S.power = true; loadComps(JSON.parse(JSON.stringify(comps)), true, BOARD); RT.clear(); settle(); settle(); return S.comps; };
  const step = (dt, n) => { for (let i = 0; i < n; i++) { tHold += dt; settle(); } };
  const vH = id => { const h = HOLES.get(id); return SIM.vOf(SIM.netOf[h.i]); };
  const warn = re => SIM.warns.some(w => re.test(w[1]));
  const bad = () => SIM.warns.filter(w => w[0] !== 'info');
  const f2 = x => x == null ? '—' : (+x).toFixed(2);
  const in_ = (x, a, b) => x != null && x >= a && x <= b;
  const PSU = v => [{ t: 'psu', k: 9, x: 20, y: 460, v, on: true }, { t: 'wire', pins: ['@9:0', 'tp1'] }, { t: 'wire', pins: ['@9:1', 'tn1'] }];

  /* ① 저항 */
  for (const [pw, mat] of [[.125, 'carbon'], [.25, 'carbon'], [.25, 'metal'], [.5, 'carbon'], [1, 'oxide'], [2, 'oxide'], [5, 'wire']]) {
    const nm = `저항 ${pw}W (${mat})`;
    build([{ t: 'res', pins: ['tp13', 'b13'], ohms: 1000, pw, mat }, { t: 'res', pins: ['d13', 'tn13'], ohms: 1000 }]);
    const v = vH('c13');
    // 47Ω을 5V에 바로: 5²/47 = 0.53W
    build([{ t: 'res', pins: ['tp13', 'b13'], ohms: 47, pw, mat }, { t: 'wire', pins: ['a13', 'tn13'] }]);
    const c = S.comps.find(x => x.t === 'res'), P = 25 / 47, hot = warn(/정격.*넘어 뜨거워요/), burnt = !!rt(c).burnt;
    const want = P > 2 * pw ? 'burnt' : P > pw ? 'hot' : 'ok', got = burnt ? 'burnt' : hot ? 'hot' : 'ok';
    rec('저항', nm, Math.abs(v - 2.5) < .02 && want === got, `1k:1k 분배 ${f2(v)}V(이론 2.50) · 47Ω에 5V(0.53W): ${got} (정격 ${pw}W → 기대 ${want})`);
  }

  /* ② 커패시터 */
  const POL = { alu: 1, tant: 1, edlc: 1 }, VR = { c0g: 50, x7r: 50, alu: 16, alubp: 50, mica: 500, tant: 16, film: 100, x2: 275, edlc: 5.5 };
  for (const dk of ['c0g', 'x7r', 'alu', 'alubp', 'mica', 'tant', 'film', 'x2', 'edlc']) {
    const nm = '커패시터 ' + (CAPDK[dk] ? CAPDK[dk][0] : dk);
    // RC: 10kΩ · 47µF → τ 0.47초에 63%(3.16V). X7R은 직류 전압에 따라 용량이 조금 줄어 더 빨리 참
    build([{ t: 'sw', pins: ['tp3', 'a3'], on: true }, { t: 'res', pins: ['b3', 'b9'], ohms: 10000 }, { t: 'cap', pins: ['c9', 'tn9'], farad: 47e-6, dk }]);
    const c = S.comps.find(x => x.t === 'cap'); rt(c).v = 0; SIM.lastA = simNow(); step(.01, 47); const v1 = rt(c).v;
    const rcOk = in_(v1, 3.0, dk === 'x7r' ? 3.45 : 3.32);
    // 거꾸로 5V
    build([{ t: 'sw', pins: ['tp3', 'a3'], on: true }, { t: 'cap', pins: ['tn3', 'c3'], farad: 47e-6, dk }]); step(.05, 20);
    const rev = warn(/극성/), polOk = rev === !!POL[dk];
    // 정격 전압: 1.2배는 경고(또는 고장), 0.8배는 조용 — 파워 서플라이 100V까지만
    let vrMsg = '정격 ' + VR[dk] + 'V(서플라이 100V 넘어 생략)', vrOk = true;
    if (VR[dk] * 1.2 <= 100) {
      // 정격을 넘으면 빨간 경고(넘음·고장). 정격 안이면 넘음 경고는 없고, 전해·탄탈은 "정격 여유(1.5배·2배)" 설계 조언만 나올 수 있음
      const over = v => { build([...PSU(v), { t: 'cap', pins: ['tp5', 'tn5'], farad: 1e-6, dk }]); step(.05, 4); return SIM.warns.some(w => /정격/.test(w[1]) && (w[0] === 'bad' || /넘었|고장/.test(w[1]))); };
      const hi = over(+(VR[dk] * 1.2).toFixed(1)), lo = over(+(VR[dk] * .8).toFixed(1));
      vrOk = hi && !lo; vrMsg = `정격 ${VR[dk]}V: 1.2배 넘음 경고 ${hi} · 0.8배 넘음 경고 ${lo}`;
    }
    rec('커패시터', nm, rcOk && polOk && vrOk, `τ에서 ${f2(v1)}V(이론 3.16) · 거꾸로 경고 ${rev}(극성 ${POL[dk] ? '있음' : '없음'}) · ${vrMsg}`);
  }

  /* ③ LED */
  const VF = { red: [1.6, 2.2], orange: [1.8, 2.3], yellow: [1.8, 2.4], green: [1.9, 3.5], blue: [2.6, 3.6], white: [2.6, 3.6] };
  for (const color of Object.keys(VF)) {
    build([{ t: 'res', pins: ['tp13', 'b13'], ohms: 330 }, { t: 'led', pins: ['c13', 'c16'], color }, { t: 'wire', pins: ['a16', 'tn16'] }]);
    const led = S.comps.find(x => x.t === 'led'), v = vH('c13'), i = (5 - v) / 330, lit = (SIM.led.get(led.id) || {}).lit;
    rec('LED', `LED ${color}`, lit && in_(v, ...VF[color]) && in_(i * 1e3, 4, 11) && !bad().length, `Vf ${f2(v)}V(보통 ${VF[color].join('~')}V) · 전류 ${(i * 1e3).toFixed(1)}mA(330Ω) · 켜짐 ${lit}`);
  }
  {
    const pk = Object.keys(LEDPK), ln = ['diff', 'clear', 'tint', 'white'];
    const bads = [];
    for (const [key, val] of [...pk.map(k => ['pk', k]), ...ln.map(k => ['ln', k])]) {
      build([{ t: 'res', pins: ['tp13', 'b13'], ohms: 330 }, { t: 'led', pins: ['c13', 'c16'], color: 'red', [key]: val }, { t: 'wire', pins: ['a16', 'tn16'] }]);
      const led = S.comps.find(x => x.t === 'led'), v = vH('c13');
      if (!(SIM.led.get(led.id) || {}).lit || !in_(v, 1.6, 2.2) || bad().length) bads.push(`${key}:${val} ${f2(v)}V`);
    }
    rec('LED', `LED 모양·렌즈·기판 표시등 ${pk.length + ln.length}종`, !bads.length, bads.length ? '다름: ' + bads.join(' ') : '모두 빨강 Vf 1.6~2.2V로 켜짐, 경고 없음');
  }
  {
    build([{ t: 'res', pins: ['tp13', 'b13'], ohms: 330 }, { t: 'led', pins: ['c13', 'c16'], color: 'red', lk: 'blink' }, { t: 'wire', pins: ['a16', 'tn16'] }]);
    // 점멸 LED: 전류는 흐르고(켜짐), 화면의 빛이 약 1.5Hz로 깜박임(실제 점멸 LED 1.5~3Hz)
    const led = S.comps.find(x => x.t === 'led'), seen = new Set();
    for (let k = 0; k < 40; k++) { step(.05, 1); render(); const g = document.querySelector(`#gC g[data-id="${led.id}"]`); seen.add(g ? g.innerHTML.length : -1); }
    rec('LED', 'LED 점멸형', (SIM.led.get(led.id) || {}).lit && seen.size === 2 && !seen.has(-1), `켜짐 ${(SIM.led.get(led.id) || {}).lit} · 2초 동안 화면 모양 ${seen.size}가지(켜짐·꺼짐)`);
    build([{ t: 'res', pins: ['tp13', 'b13'], ohms: 1500 }, { t: 'led', pins: ['c13', 'c16'], color: 'red', lk: 'low' }, { t: 'wire', pins: ['a16', 'tn16'] }]);
    const l2 = S.comps.find(x => x.t === 'led');
    rec('LED', 'LED 저전류형 (2mA)', (SIM.led.get(l2.id) || {}).lit && !bad().length, `1.5kΩ(약 2mA)으로 켜짐 ${(SIM.led.get(l2.id) || {}).lit}`);
  }

  /* ④ 다이오드: 5V → 1kΩ → A, K → GND (약 4mA). 역방향은 A·K를 바꿔 끼움 */
  const DV = { d4148: [.55, .8], d914: [.55, .8], d4007: [.55, .85], d4004: [.55, .85], duf: [.55, .9], d5819: [.15, .45], dbat: [.15, .5], d5711: [.3, .65], dge: [.12, .4], dpin: [.55, .9], dvar: [.5, .9], dz51: [.55, .85], dzref: [.55, .85] };
  for (const k of Object.keys(DV)) {
    const d = PX[k], k2 = 13 + d.dc[1];
    build([{ t: 'res', pins: ['tp13', 'b13'], ohms: 1000 }, { t: 'px', kind: k, pins: ['c13', 'c' + k2] }, { t: 'wire', pins: ['a' + k2, 'tn' + k2] }]);
    const vf = vH('c13');
    build([{ t: 'res', pins: ['tp13', 'b13'], ohms: 1000 }, { t: 'px', kind: k, pins: ['c' + k2, 'c13'] }, { t: 'wire', pins: ['a' + k2, 'tn' + k2] }]);
    const vr = vH('c13'), ZV = { dz51: [4.75, 5.2], dzref: [5.9, 6.5] }[k];
    let zMsg = '', zOk = true;
    if (ZV) { build([...PSU(12), { t: 'res', pins: ['tp13', 'b13'], ohms: 1000 }, { t: 'px', kind: k, pins: ['c' + k2, 'c13'] }, { t: 'wire', pins: ['a' + k2, 'tn' + k2] }]); const vz = vH('c13'); zOk = in_(vz, ...ZV); zMsg = ` · 12V 역방향 제너 ${f2(vz)}V(보통 ${ZV.join('~')}V)`; }
    rec('다이오드', `${k} · ${d.title}`, in_(vf, ...DV[k]) && (ZV ? true : vr > 4.9) && zOk, `순방향 Vf ${f2(vf)}V(보통 ${DV[k].join('~')}V)${ZV ? '' : ` · 역방향 차단 ${f2(vr)}V(5V 그대로)`}${zMsg}`);
  }

  /* ⑤ 트랜지스터·MOSFET: 핀 열 13·14·15 */
  for (const k of Object.keys(PX).filter(k => PX[k].tr && ['npn', 'pnp', 'nmos', 'pmos'].includes(PX[k].tr.t) && !PX[k].tr.jf)) {
    const d = PX[k], T = d.tr, pin = i => 'c' + (13 + d.dc[i]), col = i => 13 + d.dc[i];
    const bjt = T.t === 'npn' || T.t === 'pnp', n = T.t === 'npn' || T.t === 'nmos';
    const iE = bjt ? T.e : T.s, iB = bjt ? T.b : T.g, iC = bjt ? T.c : T.d;
    const darl = /달링턴/.test(d.title);
    const run = on => {
      const lvB = n ? on : !on;   // 베이스(게이트)를 + 쪽으로 당길지
      build([{ t: 'px', kind: k, pins: d.dc.map((_, i) => pin(i)) },
        { t: 'wire', pins: ['a' + col(iE), (n ? 'tn' : 'tp') + col(iE)] },
        { t: 'res', pins: ['a' + col(iB), (lvB ? 'tp' : 'tn') + col(iB)], ohms: 10000 },
        { t: 'res', pins: ['a' + col(iC), (n ? 'tp' : 'tn') + col(iC)], ohms: 1000 }]);
      return vH(pin(iC));
    };
    const von = run(true), voff = run(false);
    // 컬렉터(드레인) 1kΩ → 약 5mA. 실제 Vce(sat): 소신호·파워 BJT 0.03~0.3V, 달링턴 0.6~1.2V(앞단 B-E만큼), MOSFET은 켜짐 저항×5mA라 0.1V 미만
    const sat = n ? von : 5 - von, cut = n ? 5 - voff : voff, [sMin, satMax] = darl ? [.6, 1.2] : bjt ? [.03, .3] : [0, .1];
    // 큰 전류: 정격 전류의 1/4을 흘릴 때, 베이스는 데이터시트처럼 Ic/10으로 충분히 넣음(부하 저항 = 5V ÷ (정격/4)). 실제 Vce(sat) 보통 0.1~0.5V, 달링턴 0.8~1.5V
    let bigMsg = '', bigOk = true;
    if (bjt && T.ic && T.ic / 4 <= 1) { const Rl = +(5 / (T.ic / 4)).toPrecision(3);
      build([{ t: 'px', kind: k, pins: d.dc.map((_, i) => pin(i)) }, { t: 'wire', pins: ['a' + col(iE), (n ? 'tn' : 'tp') + col(iE)] },
        { t: 'res', pins: ['a' + col(iB), (n ? 'tp' : 'tn') + col(iB)], ohms: +((4.3 - (darl ? .7 : 0)) / (T.ic / 4 / (darl ? 250 : 10))).toPrecision(2), pw: 5, mat: 'wire' }   /* 데이터시트 Vce(sat) 조건: 베이스 전류 = 컬렉터 ÷ 10(달링턴 ÷ 250) */, { t: 'res', pins: ['b' + col(iC), (n ? 'tp' : 'tn') + col(iC)], ohms: Rl, pw: 5, mat: 'wire' }]);
      const vb = n ? vH(pin(iC)) : 5 - vH(pin(iC)), lim = darl ? [.7, 1.5] : [.08, .5]; bigOk = in_(vb, ...lim); bigMsg = ` · ${(T.ic / 4 * 1e3).toFixed(0)}mA(정격의 1/4)에서 ${f2(vb)}V(보통 ${lim.join('~')}V)`; }
    rec('트랜지스터', `${k} · ${d.title}`, bigOk && sat != null && sat >= sMin && sat < satMax && cut < .1, `${T.t.toUpperCase()}${darl ? '(달링턴)' : ''} 켬: ${bjt ? 'Vce' : 'Vds'} ${f2(sat)}V(보통 ${sMin}~${satMax}V) · 끔: 부하 전압 ${f2(cut)}V(0)${bigMsg}`);
  }

  // 공핍형 JFET: 게이트 = 소스(0V)면 켜짐, 게이트를 소스보다 낮게(−5V 쪽) 당기면 꺼짐 — 소스를 +5V 쪽 기준으로 두고 게이트를 GND로 당겨 Vgs = −(소스 전압)
  for (const k of Object.keys(PX).filter(k => PX[k].tr && PX[k].tr.jf)) {
    const d = PX[k], T = d.tr, pin = i => 'c' + (13 + d.dc[i]), col = i => 13 + d.dc[i];
    build([{ t: 'px', kind: k, pins: d.dc.map((_, i) => pin(i)) }, { t: 'wire', pins: ['a' + col(T.s), 'tn' + col(T.s)] }, { t: 'wire', pins: ['a' + col(T.g), 'tn' + col(T.g)] }, { t: 'res', pins: ['a' + col(T.d), 'tp' + col(T.d)], ohms: 1000 }]);
    const vOn = vH(pin(T.d));
    // 소스에 1kΩ(소스 저항 자기 바이어스)을 달면 Vgs가 음수가 되어 전류가 줄어든다(드레인 전압 오름)
    build([{ t: 'px', kind: k, pins: d.dc.map((_, i) => pin(i)) }, { t: 'res', pins: ['a' + col(T.s), 'tn' + col(T.s)], ohms: 1000 }, { t: 'wire', pins: ['a' + col(T.g), 'tn' + col(T.g)] }, { t: 'res', pins: ['a' + col(T.d), 'tp' + col(T.d)], ohms: 1000 }]);
    const vSelf = vH(pin(T.d)), vs = vH(pin(T.s));
    rec('트랜지스터', `${k} · ${d.title}`, in_(vOn, .5, 2.5) && vs > .05 && vSelf > vOn, `공핍형: Vgs 0V에서 켜져 드레인 ${f2(vOn)}V(켜짐 저항 300Ω과 1kΩ 분배 → 이론 1.15V) · 소스 1kΩ 자기 바이어스 Vgs −${f2(vs)}V → 드레인 ${f2(vSelf)}V로 전류 줄어듦`);
  }

  /* ⑥ 아두이노 호환 보드: USB 전원 → 5V(또는 VUSB)·3.3V 출력 */
  const pv = v => v != null && Math.abs(v - 5) < .26, p3 = v => v != null && Math.abs(v - 3.3) < .1;
  for (const k of Object.keys(PX).filter(k => PX[k].ard)) {
    const d = PX[k], hs = pxHolesAt(k, 1, null, 10), find = re => d.pins.findIndex(p => re.test(p));
    build([{ t: 'px', kind: k, pins: hs }]);
    // 3.3V Nano 폼팩터의 VUSB 핀은 실제처럼 납땜 점퍼가 기본으로 끊겨 있어 0V
    const i5 = find(/^(5V|VUSB)/), i3 = find(/^(3V3|VCC \(3\.3V)/), ig = find(/^GND/), vusb = i5 >= 0 && /^VUSB/.test(d.pins[i5]);
    const v5 = i5 >= 0 ? (vH(hs[i5]) || 0) - vH(hs[ig]) : null, v3 = vH(hs[i3]) - vH(hs[ig]);
    rec('아두이노 호환', `${k} · ${d.title}`, (i5 < 0 || (vusb && k !== 'anoesp' ? Math.abs(v5) < .01 : pv(v5))) && p3(v3), `${i5 >= 0 ? d.pins[i5] + ' ' + f2(v5) + 'V' + (vusb && k !== 'anoesp' ? '(점퍼 끊김이 기본) · ' : ' · ') : ''}3.3V 핀 ${f2(v3)}V`);
  }
  for (const k of Object.keys(ARDX)) {
    const hx = ARDX[k].hdr, find = re => hx.findIndex(h => re.test(h[2]));
    const i5 = find(/^5V$/), i3 = find(/^3\.3V$/), ig = find(/^GND$/);
    build([{ t: k, k: 4, x: 0, y: 470 }, { t: 'wire', pins: ['@4:' + i5, 'a10'] }, { t: 'wire', pins: ['@4:' + i3, 'a12'] }, { t: 'wire', pins: ['@4:' + ig, 'a14'] }]);
    const g = vH('a14') || 0, v5 = vH('a10') - g, v3 = vH('a12') - g;
    rec('아두이노 호환', `${k} · ${TNAME[k]}`, pv(v5) && p3(v3), `5V 단자 ${f2(v5)}V · 3.3V 단자 ${f2(v3)}V`);
  }
  return R;
}

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 850 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(900);
  let R;
  try { R = await p.evaluate(inPage); } catch (e) { console.log('시험 중 오류: ' + e.message); await b.close(); process.exit(1); }
  let g = '';
  for (const r of R) {
    if (r.grp !== g) { g = r.grp; if (VERBOSE) console.log('\n── ' + g); }
    if (VERBOSE || !r.ok) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.part}  — ${r.msg}`);
  }
  if (errs.length) console.log('페이지 오류: ' + errs.join(' / '));
  const nb = R.filter(r => !r.ok).length;
  console.log(`\n특성 ${R.length}개 확인: 통과 ${R.length - nb}, 불일치 ${nb}`);
  await b.close(); process.exit(nb || errs.length ? 1 : 0);
})();
