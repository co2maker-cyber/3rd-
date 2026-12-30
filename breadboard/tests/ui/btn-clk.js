// [점검] 정보: 버튼이 클럭 입력에 바로(걸러내기 커패시터 없이) 이어짐 → 실물 채터링으로 여러 번 셈
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);});
// 시간은 직접 움직인다(다른 시험과 함께 돌아 느려져도 결과가 같게)
await p.evaluate(()=>{setPaused(true);window.ADV=(s,dt=.004)=>{for(let k=Math.max(1,Math.round(s/dt));k>0;k--){tHold+=dt;settle();}};});
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const load=async ex=>{await p.evaluate(e=>{$('ex').value=e;$('ex').onchange();},ex);await p.waitForTimeout(500);if(ex!=='zall')await p.evaluate(()=>ADV(1));   // 전원을 켠 뒤 커패시터가 다 찰 때까지
 
  return p.evaluate(()=>(SIM.warns||[]).filter(w=>/클럭 입력에 바로/.test(w[1])).map(w=>[w[0],w[1]]));};
let w=await load('dff');T('dff: 버튼 → RC → 74HC14 슈미트 → 1CLK(A3)라서 알림 없음',!w.length,JSON.stringify(w));
const tg=await p.evaluate(async()=>{const led=()=>!!(SIM.led.get(S.comps.find(c=>c.t==='led').id)||{}).lit,bt=S.comps.find(c=>c.t==='btn'),o=[led()];
  for(let k=0;k<4;k++){for(let i=0;i<5;i++){rt(bt).pressed=true;settle();render();ADV(0.006,.002);rt(bt).pressed=false;settle();render();ADV(0.006,.002);}
    rt(bt).pressed=true;settle();render();ADV(0.15,.002);rt(bt).pressed=false;settle();render();ADV(0.4,.002);o.push(led());}return o.map(x=>x?1:0).join('');});
T('dff: 채터링(짧게 5번 붙었다 떨어짐)이 있어도 누를 때마다 LED가 한 번씩 바뀜',/^(01010|10101)$/.test(tg),tg);
// 걸러내기를 빼고 버튼 줄을 1CLK에 바로 이으면 정보 안내
w=await p.evaluate(async()=>{const i=S.comps.findIndex(c=>c.t==='wire'&&c.pins[0]==='h27'&&c.pins[1]==='g16');S.comps[i].pins=['e9','g16'];commit(true);settle();
  return (SIM.warns||[]).filter(w=>/클럭 입력에 바로/.test(w[1])).map(w=>[w[0],w[1]]);});
T('버튼 줄을 1CLK에 바로 이으면 정보로 알림',w.length===1&&w[0][0]==='info'&&/BTN1 → U1 74HC74 3번\(1CLK\)/.test(w[0][1]),JSON.stringify(w));
w=await load('cnt555');T('cnt555: 방향 버튼은 RC(220Ω·4.7kΩ 풀업·2.2µF)로 걸러서 알림 없음',!w.length,JSON.stringify(w));
const seq=await p.evaluate(async()=>{const ic=S.comps.find(c=>c.chip==='74LS74'),hs=pinHoles(ic),D=CHIPS['74LS74'],q=()=>levelOfHole(hs[D.idx['1Q']]).v,bt=S.comps.find(c=>c.t==='btn'),o=[q()];
  for(let i=0;i<3;i++){rt(bt).pressed=true;settle();render();ADV(0.3,.002);o.push(q());rt(bt).pressed=false;settle();render();ADV(0.6,.002);o.push(q());}return o.join('');});
T('cnt555: 버튼을 누를 때마다(슈미트 74LS14) 방향(1Q)이 한 번씩 뒤집힘',/^(0110011|1001100)$/.test(seq),seq);
w=await load('btncnt');T('btncnt: RC로 걸러낸 버튼은 알림 없음',!w.length,JSON.stringify(w));
w=await load('zall');T('zall(스위치만): 알림 없음',!w.length,JSON.stringify(w));
T('페이지 오류 없음',!errs.length,JSON.stringify(errs));
for(const [k,ok,m] of out)console.log((ok?'PASS':'FAIL')+' '+k+(ok?'':' :: '+m));
console.log(out.every(x=>x[1])?'ALL PASS':'SOME FAIL');await b.close();})();
