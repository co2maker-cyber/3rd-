// [점검] 정보: 버튼이 클럭 입력에 바로(걸러내기 커패시터 없이) 이어짐 → 실물 채터링으로 여러 번 셈
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);});
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const load=async ex=>{await p.evaluate(e=>{$('ex').value=e;$('ex').onchange();},ex);await p.waitForTimeout(500);
  return p.evaluate(()=>(SIM.warns||[]).filter(w=>/클럭 입력에 바로/.test(w[1])).map(w=>[w[0],w[1]]));};
let w=await load('dff');T('dff: 버튼 → 74HC74 1CLK 직결을 정보로 알림',w.length===1&&w[0][0]==='info'&&/BTN1 → U1 74HC74 3번\(1CLK\)/.test(w[0][1]),JSON.stringify(w));
w=await load('cnt555');T('cnt555: 방향 버튼 → 74LS74 1CLK',w.length===1&&/74LS74 3번\(1CLK\)/.test(w[0][1]),JSON.stringify(w));
w=await load('btncnt');T('btncnt: RC로 걸러낸 버튼은 알림 없음',!w.length,JSON.stringify(w));
w=await load('zall');T('zall(스위치만): 알림 없음',!w.length,JSON.stringify(w));
T('페이지 오류 없음',!errs.length,JSON.stringify(errs));
for(const [k,ok,m] of out)console.log((ok?'PASS':'FAIL')+' '+k+(ok?'':' :: '+m));
console.log(out.every(x=>x[1])?'ALL PASS':'SOME FAIL');await b.close();})();
