// 내 예제 + 배치 모드: 지금 회로를 예제로 추가 → [예제 불러오기…] 맨 위에 → 배치 모드로 열면 빈 보드, 번호를 누르면 하나씩 꽂힘·다시 누르면 빠짐,
// 전선이 닿는 계측기는 함께, [다음]·[모두]·[처음부터], 실행 취소, 끝내기(✕) 뒤에도 회로 그대로, 이름 바꾸기·바로 열기·지우기, 내장 예제도 [배치 모드] 단추로
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept(d.type()==='prompt'?'바꾼 이름':undefined));
p.setDefaultTimeout(120000);   // ⓩ(부품 5천 개)를 여는 단계는 다른 시험과 함께 돌면 오래 걸린다
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m==null?'':String(m)]);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);plcAuto=false;$('ex').value='sx3';$('ex').onchange();});await p.waitForTimeout(600);
const full=await p.evaluate(()=>({n:S.comps.length,sig:S.comps.map(c=>c.t+(c.kind||c.chip||'')+(c.pins||[]).join(',')).sort().join('|')}));
// 추가
await p.click('#myExB');await p.fill('#myExName','내 온도계');await p.click('#myExAdd');await p.waitForTimeout(200);
T('내 예제에 추가 → 목록·[예제 불러오기…]에 나옴',await p.evaluate(()=>myEx().length===1&&[...$('ex').options].some(o=>o.value==='my:0'&&/내 온도계/.test(o.textContent))&&$('myExList').textContent.includes('배치 모드')));
await p.click('#myExX');
// 배치 모드로 열기(추가할 때 기본이 배치 모드)
await p.evaluate(()=>{loadComps([],false);$('ex').value='my:0';$('ex').onchange();});await p.waitForTimeout(500);
const st=await p.evaluate(()=>({comps:S.comps.length,open:!$('plcP').hidden,rows:document.querySelectorAll('#plclist .pstep').length,steps:PL&&PL.steps.length}));
T('배치 모드로 열면 빈 보드 + 번호 목록',st.comps===0&&st.open&&st.rows===st.steps&&st.rows>0,JSON.stringify(st));
// 3번(트리머 같은 부품) 누르기 → 그 부품만
await p.click('#plclist .prow:nth-child(3) .pstep');await p.waitForTimeout(200);
const a=await p.evaluate(()=>({n:S.comps.length,ids:PL.steps[2].ids,has:PL.steps[2].ids.every(id=>S.comps.some(c=>c.id===id)),on:document.querySelectorAll('#plclist .pstep.on').length,cnt:$('plcCnt').textContent}));
T('번호를 누르면 그 차례만 꽂힘',a.has&&a.n===a.ids.length&&a.on===1&&a.cnt.startsWith('1/'),JSON.stringify(a));
await p.click('#plclist .prow:nth-child(3) .pstep');await p.waitForTimeout(150);T('다시 누르면 빠짐',await p.evaluate(()=>S.comps.length===0));
// 전선 차례를 먼저 누르면 닿는 계측기(보드 밖 UNO)도 함께
const w=await p.evaluate(()=>{const j=PL.steps.findIndex(s=>s.w&&s.ids.some(id=>{const c=PL.all.find(x=>x.id===id);return c.pins.some(h=>h[0]==='@');}));return j;});
await p.click(`#plclist .prow:nth-child(${w+1}) .pstep`);await p.waitForTimeout(200);
T('전선 차례를 누르면 그 전선이 닿는 보드 밖 장치도 함께',await p.evaluate(j=>PL.steps[j].ids.every(id=>S.comps.some(c=>c.id===id))&&S.comps.some(c=>c.t==='auno3'),w));
await p.evaluate(()=>undo());T('실행 취소',await p.evaluate(()=>S.comps.length===0));
// 다음 하나씩
for(let i=0;i<3;i++)await p.click('#plcNext');await p.waitForTimeout(150);
T('[다음 하나 꽂기] 세 번 → 1~3번',await p.evaluate(()=>[0,1,2].every(j=>PL.steps[j].ids.every(id=>S.comps.some(c=>c.id===id)))&&!PL.steps[3].ids.every(id=>S.comps.some(c=>c.id===id))));
await p.click('#plcAll');await p.waitForTimeout(300);
const done=await p.evaluate(()=>({n:S.comps.length,sig:S.comps.map(c=>c.t+(c.kind||c.chip||'')+(c.pins||[]).join(',')).sort().join('|'),cnt:$('plcCnt').textContent,lcd:(SIM.disp&&1)}));
T('[모두] → 원래 회로와 같음',done.n===full.n&&done.sig===full.sig,done.n+' vs '+full.n);
T('다 꽂으면 회로가 돌아감(경고 없음)',await p.evaluate(()=>!SIM.warns.some(w=>w[0]!=='info')),await p.evaluate(()=>SIM.warns.map(w=>w[1].slice(0,30)).join('|')));
await p.click('#plcClr');T('[처음부터] → 빈 보드',await p.evaluate(()=>S.comps.length===0));
await p.click('#plcNext');await p.click('#plcX');T('✕로 끝내면 목록 닫히고 꽂은 것은 그대로',await p.evaluate(()=>$('plcP').hidden&&!PL&&S.comps.length>0));
// ✓ 체크하면 다음 부품을 하나씩: 시작하면 1번만 꽂힘 → ✓ → 2번이 나타남 → 보드에서 [연결 체크]로 눌러도 다음 → 안 꽂힌 줄 ✓는 꽂으면서 체크
await p.evaluate(()=>{plcAuto=true;$('ex').value='my:0';$('ex').onchange();});await p.waitForTimeout(400);
const n1=await p.evaluate(()=>({auto:$('plcAuto').checked,placed:PL.steps.filter(plcDone).length,first:plcDone(PL.steps[0])}));T('체크 모드로 열면 1번만 꽂힘',n1.auto&&n1.placed===1&&n1.first,JSON.stringify(n1));
await p.click('#plclist .prow:nth-child(1) .ck');await p.waitForTimeout(200);
const n2=await p.evaluate(()=>({chk:plcChk(PL.steps[0]),placed:PL.steps.filter(plcDone).length,second:plcDone(PL.steps[1]),dn:document.querySelectorAll('#plclist .prow.dn').length}));T('1번 ✓ → 체크되고 2번이 나타남',n2.chk&&n2.placed===2&&n2.second&&n2.dn===1,JSON.stringify(n2));
await p.click('#plclist .prow:nth-child(1) .ck');await p.waitForTimeout(150);T('같은 ✓를 다시 누르면 체크만 지워짐(꽂힌 건 그대로)',await p.evaluate(()=>!plcChk(PL.steps[0])&&PL.steps.filter(plcDone).length===2));
await p.click('#plclist .prow:nth-child(1) .ck');await p.waitForTimeout(150);T('2번이 아직 체크 전이면 다음 것을 더 꽂지 않음(하나씩)',await p.evaluate(()=>PL.steps.filter(plcDone).length===2));
await p.evaluate(()=>{const c=compById(PL.steps[1].ids[0]);toggleBDone(c);});await p.waitForTimeout(150);
T('보드에서 [연결 체크]로 2번을 눌러도 3번이 나타남',await p.evaluate(()=>plcChk(PL.steps[1])&&plcDone(PL.steps[2])&&PL.steps.filter(plcDone).length===3));
await p.click('#plclist .prow:nth-child(6) .ck');await p.waitForTimeout(150);
T('안 꽂힌 줄의 ✓ → 꽂으면서 체크',await p.evaluate(()=>plcDone(PL.steps[5])&&plcChk(PL.steps[5])));
await p.evaluate(()=>{for(let j=0;j<60&&PL.steps.some(st=>!plcChk(st));j++){const k=PL.steps.findIndex(st=>plcDone(st)&&!plcChk(st));if(k<0)break;plcCheck(k);}});await p.waitForTimeout(200);
T('끝까지 ✓ → 원래 회로 모두 꽂히고 모두 체크',await p.evaluate(n=>PL.steps.every(st=>plcDone(st)&&plcChk(st))&&S.comps.length===n,full.n));
await p.evaluate(()=>{$('plcAuto').checked=false;$('plcAuto').onchange();});T('체크 옵션 끄기 기억',await p.evaluate(()=>store.get('plcAuto',true)===false));
// 관리: 이름 바꾸기 · 바로 열기로 바꾸기 · 바로 열기 · 지우기
await p.click('#myExB');await p.click('#myExList [data-a="ren"]');await p.waitForTimeout(100);
T('이름 바꾸기',await p.evaluate(()=>myEx()[0].name==='바꾼 이름'));
await p.click('#myExList [data-a="mode"]');await p.click('#myExList [data-a="open"]');await p.waitForTimeout(400);
T('바로 열기로 바꾸면 한 번에 다 꽂힘',await p.evaluate(n=>S.comps.length===n&&$('plcP').hidden,full.n));
// 내장 예제 + 배치 모드 단추
await p.click('#plcB');await p.evaluate(()=>{$('ex').value='sx1';$('ex').onchange();});await p.waitForTimeout(400);
T('[배치 모드] 켜고 내장 예제 열기 → 배치 모드',await p.evaluate(()=>!$('plcP').hidden&&S.comps.length===0&&PL.steps.length>3&&$('plcB').getAttribute('aria-pressed')==='true'));
await p.evaluate(()=>{$('ex').value='zall';$('ex').onchange();});await p.waitForTimeout(800);
T('아주 큰 회로(ⓩ)는 배치 모드 없이 그대로',await p.evaluate(()=>$('plcP').hidden&&S.comps.length>3000));
await p.click('#plcB');
await p.click('#myExB');await p.click('#myExList [data-a="del"]');await p.waitForTimeout(100);
T('지우기',await p.evaluate(()=>myEx().length===0&&!$('myExG').children.length));
await p.reload();await p.waitForTimeout(800);T('배치 모드 단추 꺼진 상태 기억',await p.evaluate(()=>!plcOn));
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'my-examples PASS':'my-examples FAIL');await b.close();})();
