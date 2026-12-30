#!/usr/bin/env node
/* verify-elec.js — 2026-12-30 전자공학 재검토에서 찾은 오류가 다시 생기지 않는지 확인한다.
 *
 *   node breadboard/tests/verify-elec.js [-v]
 *
 * ① 칩 출력 HIGH = 그 칩의 전원 전압  ② 입력 문턱(74LS·74HCT 0.8/2.0V, 74HC 30/70%)·슈미트 히스테리시스  ③ 칩 전원 범위 경고
 * ④ 제너 시험 전류, 디지털 홀 오픈 컬렉터, MOSFET 몸체 다이오드  ⑤ 트랜지스터 전류·전압·열, 아날로그 IC 최대 전압 경고
 * ⑥ 설명 글의 숫자 = 계산 모델의 숫자(CdS·NTC·릴레이 코일)  ⑦ 안내서(FILE-FORMAT.md) 핀 표 = 칩 정의  ⑧ 예제에 경고 없음
 * 기대값은 규격표·교과서 값으로 이 파일에 따로 적었다. 종료 코드: 0 통과, 1 불일치.
 */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const V = process.argv.includes('-v'), DIR = path.join(__dirname, '..');
const md = fs.readFileSync(path.join(DIR, 'FILE-FORMAT.md'), 'utf8');

function inPage(md) {
  opt.tol = false;
  const R = [], T = (k, ok, m) => R.push([k, !!ok, m == null ? '' : String(m)]), near = (a, b, t) => a != null && Math.abs(a - b) <= t;
  const B = [{ id: 1, type: 'full', x: 0, y: 0 }];
  const w = (a, b) => ({ t: 'wire', pins: [a, b] }), res = (a, b, ohms, pw) => ({ t: 'res', pins: [a, b], ohms, pw: pw || .25 }), px = (kind, pins, e) => Object.assign({ t: 'px', kind, pins }, e || {});
  const go = cs => { S.power = true; loadComps(JSON.parse(JSON.stringify(cs)), true, B); RT.clear(); settle(); settle(); };
  const v = id => SIM.vOf(SIM.netOf[HOLES.get(id).i]), warn = re => SIM.warns.some(x => re.test(x[1]));
  const PSU = V => [{ t: 'psu', k: 1, x: 20, y: 440, v: V, on: true }, w('@1:0', 'tp1'), w('@1:1', 'tn1'), w('tp2', 'bp2'), w('tn2', 'bn2')];
  // ① 인버터 입력을 LOW로 묶고 출력 전압
  const inv = (chip, V) => go([...PSU(V), { t: 'ic', chip, col: 10, b: 1 }, w('a10', 'tp10'), w('j16', 'bn15'), w('j10', 'bn10'), res('j11', 'j20', 1000), res('i20', 'bn20', 1000)]);
  for (const V of [2.5, 3.3, 5, 6]) { inv('74HC04', V); if (V >= 3) T(`74HC04 ${V}V → 출력 HIGH ${V}V`, near(v('j11'), V, .01), v('j11')); }
  go([...PSU(9), { t: 'ic', chip: 'NE555', col: 10, b: 1 }, w('j10', 'bn10'), w('a10', 'tp10'), w('j11', 'bn11'), w('j13', 'bp13'), res('j12', 'j20', 1000), res('i20', 'bn20', 1000)]);
  T('NE555 9V → 출력 HIGH 9V', near(v('j12'), 9, .01), v('j12'));
  // ③
  inv('74HCT04', 3.3); T('74HCT 3.3V → 전원 모자람 경고', warn(/74HCT04의 전원이 3\.3V/)); inv('74HCT04', 6); T('74HCT 6V → 고장 경고', warn(/74HCT04에 6V/));
  inv('74HC04', 6); T('74HC 6V → 경고 없음', !warn(/74HC04에 6V/)); inv('74LS04', 6); T('74LS 6V → 고장 경고', warn(/74LS04에 6V/)); inv('74LS04', 5); T('74LS 5V → 전원 경고 없음', !warn(/74LS04(의 전원이|에 \d)/));
  // ② 가변저항으로 입력 전압을 정한다
  const inp = (chip, x) => go([{ t: 'ic', chip, col: 10, b: 1 }, w('a10', 'tp10'), w('j16', 'bn15'), w('tn8', 'bn8'), w('tp7', 'bp7'), res('bp10', 'j10', 1000 * (5 - x)), res('i10', 'bn11', 1000 * x)]);
  const out = () => { const l = SIM.lvl.get(SIM.netOf[HOLES.get('j11').i]); return l === Hh ? 'H' : l === L ? 'L' : 'X'; };
  for (const [chip, x, e] of [['74LS04', .5, 'H'], ['74LS04', 1.4, 'X'], ['74LS04', 2.1, 'L'], ['74HCT04', .5, 'H'], ['74HCT04', 1.4, 'X'], ['74HCT04', 2.1, 'L'], ['74HC04', 1.4, 'H'], ['74HC04', 2.1, 'X'], ['74HC04', 3.6, 'L']]) { inp(chip, x); T(`${chip} 입력 ${x}V → 출력 ${e}`, out() === e, out()); }
  // 슈미트: 같은 전압(문턱 사이)에서 올라올 때와 내려올 때 출력이 다르다
  for (const [chip, lo, mid, hi] of [['74LS14', .5, 1.2, 1.9], ['74HC14', 1.2, 2.1, 3], ['74HCT14', .6, 1.2, 1.8]]) {
    inp(chip, lo); const set = x => { const [a, b] = S.comps.filter(c => c.t === 'res'); a.ohms = 1000 * (5 - x); b.ohms = 1000 * x; settle(); settle(); return out(); };
    const up = [set(lo), set(mid), set(hi)].join(''), dn = [set(mid), set(lo)].join(''); T(`${chip} 히스테리시스`, up === 'HHL' && dn === 'LH', up + '/' + dn); }
  // ④
  go([...PSU(12), res('tp13', 'b13', (12 - 5.1) / .049, 2), px('dz51', ['c17', 'c13']), w('a17', 'tn17')]); T('1N4733A: 49mA에서 5.1V', near(v('c13'), 5.1, .03), v('c13'));
  go([...PSU(12), res('tp13', 'b13', (12 - 6.2) / .0075), px('dzref', ['c17', 'c13']), w('a17', 'tn17')]); T('기준 제너: 7.5mA에서 6.2V', near(v('c13'), 6.2, .03), v('c13'));
  const hall = mag => go([px('shall', ['a10', 'a11', 'a12'], { hm: 'dig', mag }), w('b10', 'tp10'), w('b11', 'tn11'), res('b12', 'tp13', 10000)]);
  hall(1); T('디지털 홀 + 10kΩ 풀업: 자석 있으면 0.4V 아래', v('a12') < .4, v('a12')); hall(0); T('디지털 홀 + 10kΩ 풀업: 없으면 5V', near(v('a12'), 5, .01), v('a12'));
  go([px('shall', ['a10', 'a11', 'a12'], { hm: 'dig', mag: 0 }), w('b10', 'tp10'), w('b11', 'tn11')]); T('디지털 홀: 풀업이 없으면 HIGH가 안 나옴', !(v('a12') > 1), v('a12'));
  for (const [k, s, g, d] of [['m7000', 'a10', 'a11', 'a12'], ['mbs170', 'a12', 'a11', 'a10']]) { go([px(k, ['a10', 'a11', 'a12']), w(s.replace('a', 'b'), 'tp10'), w(g.replace('a', 'b'), 'tn11'), res(d.replace('a', 'b'), 'tn13', 1000)]);
    T(`${k} 거꾸로(소스 5V, 게이트 0V) → 몸체 다이오드로 약 4.3V`, near(v(d), 4.3, .15), v(d)); }
  go([px('m7000', ['a10', 'a11', 'a12']), w('b10', 'tn10'), w('b11', 'tn11'), res('b12', 'tp13', 1000)]); T('2N7000 바로 쓰면 게이트 0V에서 꺼짐', near(v('a12'), 5, .02), v('a12'));
  // ⑤
  const q = (kind, ohms, rb) => go([px(kind, ['a10', 'a11', 'a12']), w('b10', 'tn10'), res('tp11', 'b11', rb), res('tp13', 'b12', ohms, 5)]);
  q('q3904', 10, 220); T('2N3904에 200mA 넘음 → 경고', warn(/컬렉터로 약 \d+mA/)); q('q3904', 220, 2200); T('2N3904 22mA → 경고 없음', !SIM.warns.some(x => x[0] !== 'info'), SIM.warns.map(x => x[1].slice(0, 40)).join('|'));
  q('m7000', 10, 1000); T('2N7000에 200mA 넘음 → 경고', warn(/드레인으로 약 \d+mA/)); q('q2222', 100, 1000); T('2N2222 50mA → 경고 없음', !SIM.warns.some(x => x[0] !== 'info'));
  go([...PSU(100), px('q3904', ['a10', 'a11', 'a12']), w('b10', 'tn10'), w('b11', 'tn11'), res('tp13', 'b12', 10000, 5)]); T('2N3904 C-E 40V 넘음 → 경고', warn(/견디는 전압 40V/));
  for (const [k, max] of [['oa2b', 32], ['cmp2', 36]]) for (const V of [max - 8, 48]) { go([...PSU(V), px(k, ['f10', 'f11', 'f12', 'f13', 'e13', 'e12', 'e11', 'e10']), w('a10', 'tp10'), w('j13', 'bn13')]); T(`${k} ${V}V → 최대 전압 경고 ${V > max ? '있음' : '없음'}`, warn(/두 전원 핀 사이/) === (V > max)); }
  // 전원이 다른 신호: 3.3V 출력 → 5V 74HC는 경고, 74HCT는 괜찮음, 5V 출력 → 3.3V 74HC는 고장 경고
  for (const [chip, v1, v2, re, want] of [['74HC04', 3.3, 5, /3\.5V 이상이라야/, true], ['74HCT04', 3.3, 5, /3\.5V 이상이라야|보다 높아서/, false], ['74HC04', 5, 3.3, /보다 높아서/, true], ['74HC04', 5, 5, /3\.5V 이상이라야|보다 높아서/, false]]) {
    go([{ t: 'psu', k: 1, x: 20, y: 440, v: 5, on: true, ch: [{ v: 3.3, on: true }, { v: 3.3, on: false }] }, w('@1:0', 'tp1'), w('@1:1', 'tn1'), w('tn2', 'bn2'), w('@1:2', 'bp3'), { t: 'ic', chip: '74HC04', col: 10, b: 1 }, w('a10', v1 === 5 ? 'tp10' : 'bp10'), w('j16', 'bn15'), w('j10', 'bn10'), { t: 'ic', chip, col: 20, b: 1 }, w('a20', v2 === 5 ? 'tp20' : 'bp20'), w('j26', 'bn26'), w('j11', 'j20')]);
    T(`${v1}V 신호 → ${v2}V ${chip}: 경고 ${want ? '있음' : '없음'}`, warn(re) === want); }
  // ⑥ 설명 글의 숫자 = 모델
  const num_ = (d, re) => { const m = re.exec(d); return m ? m.slice(1).map(Number) : null; }, near2 = (a, b) => Math.abs(a / b - 1) < .2;
  for (const [lx, k] of (PX.sldr.desc.match(/\((\d+)lux\) 약 ([\d.]+)(k?)Ω/g) || []).map(s => { const m = /\((\d+)lux\) 약 ([\d.]+)(k?)/.exec(s); return [+m[1], +m[2] * (m[3] ? 1e3 : 1)]; })) T(`CdS 설명 ${lx}lux ${k}Ω = 모델`, near2(ldrR({ kind: 'sldr', lux: lx, pins: [] }), k), ldrR({ kind: 'sldr', lux: lx, pins: [] }));
  for (const m of PX.sntc.desc.matchAll(/(\d+)°C 약 ([\d.]+)kΩ/g)) T(`NTC 설명 ${m[1]}°C ${m[2]}kΩ = 모델`, near2(ntcR({ kind: 'sntc', temp: +m[1], pins: [] }), m[2] * 1e3), '');
  for (const k of ['rlyc', 'rlyd', 'reed', 'sol']) { const m = num_(PX[k].desc, /5V면 약 ([\d.]+)Ω/) || num_(PX[k].desc, /5V면 ([\d.]+)Ω/); T(`${k} 코일 저항 설명 = 모델`, m && near2(coilR({ kind: k, cv: 5 }), m[0]), m + ' / ' + coilR({ kind: k, cv: 5 })); }
  T('CMOS 칩 설명에 TTL 전용 말(비우면 HIGH) 없음', !Object.values(CHIPS).some(d => /^74HC/.test(d.name) && /떠 있으면 HIGH|TTL\(74LS\)이라/.test(d.desc)));
  // ⑦ 안내서 핀 표
  let nT = 0; const bad = []; for (const m of md.matchAll(/^\| `([^`]+)` \| (\d+) \| ([^|]+) \|/gm)) { const d = CHIPS[m[1]]; if (!d) continue; nT++; if (d.pins.length !== +m[2] || d.pins.join(' ') !== m[3].trim()) bad.push(m[1]); }
  T('안내서 핀 표 = 칩 정의', nT > 50 && !bad.length, nT + '개 ' + bad.join());
  // ⑧ 예제: 경고·LED 과전류 없음(zall은 all-parts.js가 맡음)
  let nE = 0; const eb = []; for (const k of Object.keys(EXAMPLES)) { if (k === 'zall') continue; const e = EXAMPLES[k](), A = Array.isArray(e); loadComps(JSON.parse(JSON.stringify(A ? e : e.comps)), false, A ? null : e.boards); RT.clear(); S.power = true; for (let i = 0; i < 4; i++) { simBase += .02; settle(); } nE++;
    for (const x of SIM.warns) if (x[0] !== 'info') eb.push(k + ': ' + x[1].slice(0, 90)); for (const c of S.comps) if (c.t === 'led' && rt(c).ai > .025) eb.push(k + ' LED ' + rt(c).ai); }
  T('예제에 경고·LED 과전류 없음', nE > 40 && !eb.length, nE + '개 ' + eb.join(' / '));
  return R;
}
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(DIR, 'index.html')); await p.waitForTimeout(900);
  const R = await p.evaluate(inPage, md); await b.close();
  for (const [k, ok, m] of R) if (V || !ok) console.log((ok ? 'ok  ' : 'BAD ') + k + '  ' + m);
  const bad = R.filter(r => !r[1]).length; if (errs.length) console.log('errors', errs);
  console.log(`전자공학 ${R.length}개 확인: 통과 ${R.length - bad}, 불일치 ${bad}` + (bad || errs.length ? ' FAIL' : ' PASS')); process.exit(bad || errs.length ? 1 : 0);
})();
