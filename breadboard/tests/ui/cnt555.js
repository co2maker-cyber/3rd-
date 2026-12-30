// ⑪ 예제: 555 클럭 → 74LS193 업/다운 카운터 → 7세그먼트 2개(공통 애노드)에 숫자로 0~15. 푸시 버튼을 누를 때마다 방향이 바뀜(74LS74 토글 + 클럭 동기 + 74LS00 조향).
// 74LS47은 6·9를 꼬리 없이(cdefg·abcfg) 그린다. 10 이상 판별은 74LS139(OR·인버터) + NAND, 일의 자리는 74LS83(+6) → 74LS47, 십의 자리는 74LS47(0이면 지움)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='cnt555';$('ex').onchange();});await p.waitForTimeout(1200);
// 시간은 직접 움직인다(다른 시험과 함께 돌아 느려져도 결과가 같게)
await p.evaluate(()=>{setPaused(true);window.ADV=(s,dt=.004)=>{for(let k=Math.max(1,Math.round(s/dt));k>0;k--){tHold+=dt;settle();}};ADV(1);});const adv=s=>p.evaluate(s=>ADV(s),s);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const r0=await p.evaluate(()=>({warns:SIM.warns.filter(w=>w[0]!=='info').map(w=>w[1].slice(0,80)),chips:S.comps.filter(c=>c.t==='ic').map(c=>c.chip).sort().join(),leds:S.comps.filter(c=>c.t==='led').length,btn:S.comps.filter(c=>c.t==='btn').length,sw:S.comps.filter(c=>c.t==='sw').length,segs:S.comps.filter(c=>c.t==='seg7'&&c.ca).length,opt:!![...$('ex').options].find(o=>o.value==='cnt555')}));
T('예제 목록에 있음',r0.opt);T('칩: 555·193·139·74·00·14·83·47×2',r0.chips==='74LS00,74LS139,74LS14,74LS193,74LS47,74LS47,74LS74,74LS83,NE555',r0.chips);
T('LED 없이 7세그먼트 2개, 방향은 푸시 버튼',r0.leds===0&&r0.segs===2&&r0.sw===0&&r0.btn===1,JSON.stringify(r0));
{const ov=await p.evaluate(()=>overlapPairs());T('부품 몸통이 겹치지 않음',!ov.length,ov.join(' | '));}
T('경고 없음',!r0.warns.length,r0.warns.join(' / '));
const run=n=>p.evaluate(async n=>{const [L,R]=S.comps.filter(c=>c.t==='seg7').sort((a,b)=>a.col-b.col),ic=S.comps.find(c=>c.chip==='74LS193'),Q=['QA','QB','QC','QD'],res=[];
  const DG={abcdef:0,bc:1,abdeg:2,abcdg:3,bcfg:4,acdfg:5,acdefg:6,cdefg:6,abc:7,abcdefg:8,abcdfg:9,abcfg:9,'':' '};
  const dig=st=>{const k=['a','b','c','d','e','f','g'].filter(x=>st&&st[x]).join('');return k in DG?DG[k]:'?'+k;};
  for(let i=0;i<n;i++){ADV(150/1000);settle();const hs=pinHoles(ic),d=CHIPS['74LS193'];
    const q=Q.reduce((s,nm,k)=>s+(levelOfHole(hs[d.idx[nm]]).v===Hh?1<<k:0),0),sl=SIM.seg.get(L.id)||{},sr=SIM.seg.get(R.id)||{};res.push({q,show:String(dig(sl))+dig(sr),dp:!!sr.dp,ldp:!!sl.dp});}return res;},n);
const flip=()=>p.evaluate(async()=>{const c=S.comps.find(c=>c.t==='btn');rt(c).pressed=true;settle();render();ADV(200/1000);rt(c).pressed=false;settle();render();ADV(700/1000);});
const step=L=>{const d=[];for(let i=1;i<L.length;i++){const x=(L[i].q-L[i-1].q+16)%16;if(x)d.push(x);}return d;},want=q=>(q<10?' ':'1')+(q%10);
const A=await run(50),qs=new Set(A.map(x=>x.q));T('0~15를 모두 지나감',qs.size===16,[...qs].join(','));
T('처음엔 올려 세기(+1씩), 십의 자리 점 꺼짐',step(A).every(x=>x===1)&&A.every(x=>!x.ldp),step(A).join(','));
T('7세그먼트에 카운트 값이 숫자로(앞자리 0은 지움)',A.every(x=>x.show===want(x.q)),A.filter(x=>x.show!==want(x.q)).slice(0,4).map(x=>x.q+'→"'+x.show+'"').join(' ')||A.slice(0,20).map(x=>x.show.trim()).join(','));
T('일의 자리 점(dp)이 클럭으로 깜박임',new Set(A.map(x=>x.dp)).size===2);
await flip();const B=await run(50);
T('버튼을 한 번 누르면 내려 세기(−1씩), 십의 자리 점 켜짐',step(B).length>=8&&step(B).every(x=>x===15)&&B.every(x=>x.ldp),step(B).join(','));
T('내려 셀 때도 숫자가 맞음(15→0 넘어감 포함)',B.every(x=>x.show===want(x.q))&&new Set(B.map(x=>x.q)).size===16,B.slice(0,24).map(x=>x.show.trim()).join(','));
const ok3=[];for(let k=0;k<3;k++){await flip();const C_=await run(12);ok3.push(step(C_).join(','));}
T('버튼을 누를 때마다 올려 ↔ 내려 (헛셈 없이)',/^(1,?)+$/.test(ok3[0])&&/^(15,?)+$/.test(ok3[1])&&/^(1,?)+$/.test(ok3[2]),ok3.join(' | '));
const warns=await p.evaluate(()=>SIM.warns.filter(w=>w[0]!=='info').map(w=>w[1].slice(0,80)));T('끝까지 경고 없음',!warns.length,warns.join(' / '));
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'cnt555 PASS':'cnt555 FAIL');await b.close();})();
