// ⑪ 예제: 555 클럭 → 74LS193 업 카운터 → 74LS139 디코더 2개 → 공통 애노드 7세그먼트 2개(LED 없이 7세그로만).
// 경고 없음, 카운터가 올라가고, 오른쪽 자리는 QA·QB, 왼쪽 자리는 QC·QD에 맞는 세그먼트(a / b·c / d / e·f)만 켜짐, 오른쪽 점은 클럭
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='cnt555';$('ex').onchange();});await p.waitForTimeout(1200);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const r0=await p.evaluate(()=>({warns:SIM.warns.map(w=>w[1].slice(0,80)),chips:S.comps.filter(c=>c.t==='ic').map(c=>c.chip),leds:S.comps.filter(c=>c.t==='led').length,segs:S.comps.filter(c=>c.t==='seg7'&&c.ca).length,opt:!![...$('ex').options].find(o=>o.value==='cnt555')}));
T('예제 목록에 있음',r0.opt);T('칩 3개(NE555·74LS193·74LS139)',r0.chips.join()==='NE555,74LS193,74LS139',r0.chips.join());T('LED 없이 7세그먼트(공통 애노드) 2개',r0.leds===0&&r0.segs===2,JSON.stringify(r0));
T('경고 없음',!r0.warns.length,r0.warns.join(' / '));
const S_=await p.evaluate(async()=>{const [L,R]=S.comps.filter(c=>c.t==='seg7').sort((a,b)=>a.col-b.col),ic=S.comps.find(c=>c.chip==='74LS193'),Q=['QA','QB','QC','QD'],res=[];
  const pat=st=>['a','b','c','d','e','f','g'].filter(k=>st&&st[k]).join('');
  for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,250));settle();const hs=pinHoles(ic),d=CHIPS['74LS193'];
    const q=Q.reduce((s,n,k)=>s+(levelOfHole(hs[d.idx[n]]).v===Hh?1<<k:0),0);res.push({q,r:pat(SIM.seg.get(R.id)),l:pat(SIM.seg.get(L.id)),dp:!!(SIM.seg.get(R.id)||{}).dp});}return res;});
const W=['a','bc','d','ef'];const qs=new Set(S_.map(x=>x.q));T('카운터 값이 바뀜(여러 값)',qs.size>=5,[...qs].join(','));
T('오른쪽 자리: QA·QB 번째 세그먼트만',S_.every(x=>x.r===W[x.q&3]),JSON.stringify(S_.slice(0,6)));
T('왼쪽 자리: QC·QD 번째 세그먼트만',S_.every(x=>x.l===W[x.q>>2]));
T('오른쪽 점(dp)이 클럭으로 깜박임',new Set(S_.map(x=>x.dp)).size===2);
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'cnt555 PASS':'cnt555 FAIL');await b.close();})();
