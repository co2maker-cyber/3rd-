// 내 예제 + 배치 모드: 지금 회로를 예제로 추가 → [예제 불러오기…] 맨 위에 → 배치 모드로 열면 빈 보드, 번호를 누르면 하나씩 꽂힘·다시 누르면 빠짐,
// 전선이 닿는 계측기는 함께, [다음]·[모두]·[처음부터], 실행 취소, 끝내기(✕) 뒤에도 회로 그대로, 이름 바꾸기·바로 열기·지우기, 내장 예제도 [배치 모드] 단추로
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept(d.type()==='prompt'?'바꾼 이름':undefined));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m==null?'':String(m)]);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);localStorage.removeItem&&0;$('ex').value='sx3';$('ex').onchange();});await p.waitForTimeout(600);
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
await p.click('#plclist .pstep:nth-child(3)');await p.waitForTimeout(200);
const a=await p.evaluate(()=>({n:S.comps.length,ids:PL.steps[2].ids,has:PL.steps[2].ids.every(id=>S.comps.some(c=>c.id===id)),on:document.querySelectorAll('#plclist .pstep.on').length,cnt:$('plcCnt').textContent}));
T('번호를 누르면 그 차례만 꽂힘',a.has&&a.n===a.ids.length&&a.on===1&&a.cnt.startsWith('1/'),JSON.stringify(a));
await p.click('#plclist .pstep:nth-child(3)');await p.waitForTimeout(150);T('다시 누르면 빠짐',await p.evaluate(()=>S.comps.length===0));
// 전선 차례를 먼저 누르면 닿는 계측기(보드 밖 UNO)도 함께
const w=await p.evaluate(()=>{const j=PL.steps.findIndex(s=>s.w&&s.ids.some(id=>{const c=PL.all.find(x=>x.id===id);return c.pins.some(h=>h[0]==='@');}));return j;});
await p.click(`#plclist .pstep:nth-child(${w+1})`);await p.waitForTimeout(200);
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
