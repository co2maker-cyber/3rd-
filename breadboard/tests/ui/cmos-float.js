// [점검] 정보: 비워 둔 CMOS(74HC·CD4000) 입력 — 74LS와 달리 HIGH로 읽히지 않으니 GND·VCC에 이으라고 알려 줌(경고 수에는 안 셈)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);});
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const load=async ex=>{await p.evaluate(e=>{$('ex').value=e;$('ex').onchange();},ex);await p.waitForTimeout(500);
  return p.evaluate(()=>(SIM.warns||[]).filter(w=>/비워 둔 CMOS 입력/.test(w[1])));};
let w=await load('nand');
T('nand: 안 쓰는 74HC00 게이트 입력(4·5·9·10·12·13번)을 정보로 알림',w.length===1&&w[0][0]==='info'&&/U1 74HC00 4번·5번·9번·10번·12번·13번/.test(w[0][1]),JSON.stringify(w));
const fixed=await p.evaluate(async()=>{const ic=S.comps.find(c=>c.chip==='74HC00'),hs=pinHoles(ic),D=CHIPS['74HC00'],g=hs[D.idx.GND];settle();
  for(const k of [4,5,9,10,12,13]){const h=hs[k-1];S.comps.push({id:S.nextId++,t:'wire',pins:[h,g],color:'black'});}commit(true);settle();
  return (SIM.warns||[]).filter(w=>/비워 둔 CMOS 입력/.test(w[1])).map(w=>w[1]);});
T('안 쓰는 입력을 GND에 이으면 알림이 사라짐',!fixed.length,JSON.stringify(fixed));
w=await load('lbus');T('lbus: 칩 3개(74HC273·373·374)를 모두 적음',w.length===1&&/U2 74HC273/.test(w[0][1])&&/74HC374/.test(w[0][1]),JSON.stringify(w.map(x=>x[1].slice(0,160))));
w=await load('ls47');T('74LS만 쓰는 예제(ls47)에는 알림 없음',!w.length,JSON.stringify(w));
T('페이지 오류 없음',!errs.length,JSON.stringify(errs));
for(const [k,ok,m] of out)console.log((ok?'PASS':'FAIL')+' '+k+(ok?'':' :: '+m));
console.log(out.every(x=>x[1])?'ALL PASS':'SOME FAIL');await b.close();})();
