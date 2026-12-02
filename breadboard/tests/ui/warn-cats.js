// 오류 종류: 점검 문구를 종류(합선·보호 저항·방향·전기 셈·전원·연결·흔들림·계측기·안내)로 나눠 묶고, 쉬운 설명·낱말 풀이·거르기, 알림 카드에 종류 표시
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);});
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const cls=await p.evaluate(()=>{const S_=[['bad','전원 단락! + 레일과 − 레일이 바로 이어져 있어요','short'],['bad','출력 충돌! 한 줄에 HIGH와 LOW가','short'],['warn','D1 LED에 저항 없이 전압이 바로 걸려 있어요','nores'],
  ['warn','D1 LED가 거꾸로 꽂혀 있어요','reverse'],['warn','C1 전해 커패시터의 극성이 반대예요','reverse'],['bad','R1 저항(10Ω)에 5V가 걸려 약 2.5W가 열로 나가요. 정격 1/4W을 넘어서','over'],['warn','U1 74HC00에 전원이 안 들어가요','nopower'],
  ['warn','Q1의 게이트(G)가 아무 데도 안 이어져 있어요(떠 있음)','open'],['warn','회로가 한 상태로 멈추지 않고 계속 바뀌고 있어요(발진)','osc'],['warn','M1 멀티미터: 저항은 VΩ 단자(빨강)와 COM 단자로 재요','meter'],['info','LCD 백라이트가 꺼져 있어요','tip']];
  return S_.map(([l,t,k])=>[k,wCat([l,t]).k]);});
T('문구마다 알맞은 종류',cls.every(([a,b])=>a===b),JSON.stringify(cls.filter(([a,b])=>a!==b)));
// 실제 회로: LED 거꾸로 2 + 10Ω 저항 과전력
await p.evaluate(()=>{const o=[...$('ex').options].find(o=>o.textContent.startsWith('①'));$('ex').value=o.value;$('ex').onchange();
 addComp({t:'led',pins:['a41','tp41'],color:'red'});addComp({t:'wire',pins:['b41','tn41'],color:'#24282D'});addComp({t:'res',pins:['a47','tp47'],ohms:10});addComp({t:'wire',pins:['b47','tn47'],color:'#24282D'});openDock('warn');});
await p.waitForTimeout(600);
const g=await p.evaluate(()=>({cats:[...document.querySelectorAll('#warns li.wcat')].map(l=>l.dataset.cat),filt:document.querySelectorAll('#warns .wfilt button').length,items:document.querySelectorAll('#warns li.bad,#warns li.warn').length-document.querySelectorAll('#warns li.wcat').length,
  easy:document.querySelectorAll('#warns details.weasy').length,warns:SIM.warns.length}));
T('종류별로 묶음 + 심한 것(전기 셈)이 먼저',g.cats[0]==='over'&&g.cats.includes('reverse'),JSON.stringify(g));T('거르기 단추(전체 + 종류)',g.filt===g.cats.length+1);T('종류마다 쉽게 알아보기',g.easy===g.cats.length);
await p.click('#warns li.wcat[data-cat="reverse"] summary');const ez=await p.evaluate(()=>{const d=document.querySelector('#warns li.wcat[data-cat="reverse"] details');return{open:d.open,t:d.textContent};});
T('펼치면 무슨 일·쉽게 말하면·고치는 법',ez.open&&/무슨 일이에요/.test(ez.t)&&/쉽게 말하면/.test(ez.t)&&/이렇게 고쳐요/.test(ez.t)&&/건전지/.test(ez.t),ez.t.slice(0,80));
await p.waitForTimeout(300);T('펼친 채로 유지(다시 그려도)',await p.evaluate(()=>document.querySelector('#warns li.wcat[data-cat="reverse"] details').open));
const tm=await p.evaluate(()=>{const t=[...document.querySelectorAll('#warns .term')].find(x=>x.dataset.term==='애노드');if(!t)return null;t.click();const d=t.closest('li').querySelector('.tdef');return{d:d&&d.textContent,sel:sel};});
T('낱말을 누르면 쉬운 뜻(부품 고르기는 안 됨)',tm&&/긴 다리/.test(tm.d)&&!tm.sel,JSON.stringify(tm));
await p.click('#warns .wfilt button[data-wf="reverse"]');T('거르기: 방향만',await p.evaluate(()=>[...document.querySelectorAll('#warns li.wcat')].map(l=>l.dataset.cat).join()==='reverse'));
await p.click('#warns .wfilt button[data-wf="all"]');
T('항목 누르면 그 부품 보기',await p.evaluate(()=>{const li=document.querySelector('#warns li[data-wid]');sel=null;li.click();return !!sel;}));
const al=await p.evaluate(()=>{WSEEN.clear();closeAlerts();notifyWarns();const a=document.querySelector('#alerts .alert');return a&&{ic:a.querySelector('.ic').textContent,cat:a.querySelector('.acat').textContent,easy:!!a.querySelector('.aeasy')};});
T('알림 카드에 종류 아이콘·이름·쉬운 설명',al&&al.ic==='🔥'&&al.cat==='전기가 너무 셈'&&al.easy,JSON.stringify(al));
// 예제마다 '그 밖의 문제'로 빠지는 문구가 없는지
const etc=await p.evaluate(async()=>{const L=[];for(const o of [...$('ex').options]){if(!o.value||o.value.startsWith('my')||o.value==='__add'||(typeof BIG_EX!=='undefined'&&BIG_EX.has&&BIG_EX.has(o.value)))continue;if(o.value==='zall')continue;$('ex').value=o.value;$('ex').onchange();await new Promise(r=>setTimeout(r,60));for(const w of SIM.warns)if(wCat(w).k==='etc')L.push(o.value+': '+w[1].slice(0,50));}return L;});
T('예제의 점검 문구는 모두 종류가 정해짐',!etc.length,etc.join(' / '));
await p.selectOption('#langSel','en');await p.waitForTimeout(200);T('영어로 종류 이름',await p.evaluate(()=>{openDock('warn');return true;})&&await p.evaluate(()=>/Explain simply/.test($('warns').textContent)||!SIM.warns.length));await p.selectOption('#langSel','ko');
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'warn-cats PASS':'warn-cats FAIL');await b.close();})();
