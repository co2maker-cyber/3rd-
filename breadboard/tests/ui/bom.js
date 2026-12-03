// 사용된 부품 목록: [객체] 창 맨 위 표 + CSV. 수량 합이 보드 위 부품 수와 같고, 전선은 색별 가닥 수, 계측기·보드도 들어감
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
for(const ex of ['cnt555','hct','pspec']){const r=await p.evaluate(ex=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value=ex;$('ex').onchange();openDock('obj');renderObjs();
  const L=bomList(),sum=c=>L.filter(r=>c(r.cat)).reduce((a,r)=>a+r.qty,0),parts=S.comps.filter(c=>c.t!=='wire'&&!INST.has(c.t)).length,inst=S.comps.filter(c=>INST.has(c.t)).length,wires=S.comps.filter(c=>c.t==='wire').length;
  const csv=bomCSV(),rows=$('bomBox').querySelectorAll('tbody tr').length;
  return{ok1:sum(c=>!['점퍼선','브레드보드','계측기'].includes(c))===parts,ok2:sum(c=>c==='점퍼선')===wires,ok3:sum(c=>c==='계측기')===inst&&sum(c=>c==='브레드보드')===S.boards.length,
    refs:L.every(r=>r.cat==='점퍼선'||r.refs.length===r.qty),rows,n:L.length,csv:csv.split('\n')[0],ic:L.filter(r=>r.cat==='IC').map(r=>r.val+'×'+r.qty).join(' ')};},ex);
  T(ex+': 부품 수량 합 = 보드 위 부품 수',r.ok1,r.ic);T(ex+': 전선 가닥 수·계측기·보드 수 맞음',r.ok2&&r.ok3);T(ex+': 이름표 개수 = 수량',r.refs);
  T(ex+': 표에 모든 줄이 보이고 CSV 머리줄',r.rows===r.n&&/번호,분류,수량,부품·값,모양,이름표/.test(r.csv),r.rows+'/'+r.n);}
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'bom PASS':'bom FAIL');await b.close();})();
