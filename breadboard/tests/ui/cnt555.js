// ⑪ 예제: 555 클럭 → 74LS193 업/다운 카운터(버튼 → 74LS74 → 74LS00으로 방향) → 74LS139 디코더 2개 → 공통 애노드 7세그먼트 2개(LED 없이 7세그로만).
// 경고 없음, 카운터가 올라가고, 오른쪽 자리는 QA·QB, 왼쪽 자리는 QC·QD에 맞는 세그먼트(a / b·c / d / e·f)만 켜짐, 오른쪽 점은 클럭
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='cnt555';$('ex').onchange();});await p.waitForTimeout(1200);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const r0=await p.evaluate(()=>({warns:SIM.warns.map(w=>w[1].slice(0,80)),chips:S.comps.filter(c=>c.t==='ic').map(c=>c.chip),leds:S.comps.filter(c=>c.t==='led').length,segs:S.comps.filter(c=>c.t==='seg7'&&c.ca).length,opt:!![...$('ex').options].find(o=>o.value==='cnt555')}));
T('예제 목록에 있음',r0.opt);T('칩 5개',r0.chips.join()==='NE555,74LS193,74LS139,74LS74,74LS00',r0.chips.join());T('LED 없이 7세그먼트(공통 애노드) 2개',r0.leds===0&&r0.segs===2,JSON.stringify(r0));
T('경고 없음',!r0.warns.length,r0.warns.join(' / '));
const run=n=>p.evaluate(async n=>{const [L,R]=S.comps.filter(c=>c.t==='seg7').sort((a,b)=>a.col-b.col),ic=S.comps.find(c=>c.chip==='74LS193'),Q=['QA','QB','QC','QD'],res=[];
  const pat=st=>['a','b','c','d','e','f','g'].filter(k=>st&&st[k]).join('');
  for(let i=0;i<n;i++){await new Promise(r=>setTimeout(r,150));settle();const hs=pinHoles(ic),d=CHIPS['74LS193'];
    const q=Q.reduce((s,nm,k)=>s+(levelOfHole(hs[d.idx[nm]]).v===Hh?1<<k:0),0),sl=SIM.seg.get(L.id)||{};res.push({q,r:pat(SIM.seg.get(R.id)),l:pat(sl),dp:!!(SIM.seg.get(R.id)||{}).dp,ldp:!!sl.dp});}return res;},n);
const press=()=>p.evaluate(async()=>{const c=S.comps.find(c=>c.t==='btn');rt(c).pressed=true;settle();render();await new Promise(r=>setTimeout(r,200));rt(c).pressed=false;settle();render();await new Promise(r=>setTimeout(r,700));});
const W=['a','bc','d','ef'],step=L=>{const d=[];for(let i=1;i<L.length;i++){const x=(L[i].q-L[i-1].q+16)%16;if(x)d.push(x);}return d;};
const A=await run(40),qs=new Set(A.map(x=>x.q));T('카운터 값이 바뀜(여러 값)',qs.size>=5,[...qs].join(','));
T('처음엔 올려 세기(+1씩), 왼쪽 점 꺼짐',step(A).every(x=>x===1)&&A.every(x=>!x.ldp),step(A).join(','));
T('오른쪽 자리: QA·QB 번째 세그먼트만',A.every(x=>x.r===W[x.q&3]),JSON.stringify(A.slice(0,6)));
T('왼쪽 자리: QC·QD 번째 세그먼트만',A.every(x=>x.l===W[x.q>>2]));
T('오른쪽 점(dp)이 클럭으로 깜박임',new Set(A.map(x=>x.dp)).size===2);
await press();const B=await run(40);
T('버튼을 누르면 내려 세기(−1씩), 왼쪽 점 켜짐',step(B).length>=5&&step(B).every(x=>x===15)&&B.every(x=>x.ldp),step(B).join(','));
T('내려 셀 때도 세그먼트가 맞음',B.every(x=>x.r===W[x.q&3]&&x.l===W[x.q>>2]));
const ok3=[];for(let k=0;k<3;k++){await press();const C_=await run(12);ok3.push(step(C_).join(','));}
T('다시 누르면 올려 세기 ↔ 내려 세기 (헛셈 없이)',/^(1,?)+$/.test(ok3[0])&&/^(15,?)+$/.test(ok3[1])&&/^(1,?)+$/.test(ok3[2]),ok3.join(' | '));
const warns=await p.evaluate(()=>SIM.warns.map(w=>w[1].slice(0,80)));T('끝까지 경고 없음',!warns.length,warns.join(' / '));
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'cnt555 PASS':'cnt555 FAIL');await b.close();})();
