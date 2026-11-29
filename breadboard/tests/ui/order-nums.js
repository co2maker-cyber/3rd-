// 꽂는 순서 번호: [순서] 단추로 모든 부품·전선에 번호(순서 카드와 같은 차례), 끝낸 것은 회색, 껐다 켜도 기억, 큰 회로는 감춤
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='sx3';$('ex').onchange();});await p.waitForTimeout(600);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
T('처음엔 번호 없음',await p.evaluate(()=>!document.querySelector('.onum')));
await p.click('#ordB');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const L=planSteps(),n=L.reduce((a,s)=>a+(s.kind==='part'?1:s.hops.length),0),nums=[...document.querySelectorAll('.onum text')].map(t=>t.textContent);
  return{n,got:nums.length,first:nums[0],parts:nums.filter(x=>!x.includes('-')).length,pressed:$('ordB').getAttribute('aria-pressed')};});
T('모든 부품·전선에 번호',r.n===r.got&&r.got>0,JSON.stringify(r));T('단추 눌림 표시',r.pressed==='true');
const d=await p.evaluate(()=>{const st=planSteps()[0];for(const id of st.ids)compById(id).done=true;render();return document.querySelectorAll('.onum.dn').length;});T('끝낸 카드는 회색',d>=1,d);
await p.reload();await p.waitForTimeout(900);await p.evaluate(()=>{$('ex').value='sx1';$('ex').onchange();});await p.waitForTimeout(500);
T('다시 열어도 켜져 있음(기억)',await p.evaluate(()=>ordOn&&document.querySelectorAll('.onum').length>0));
await p.evaluate(()=>{$('ex').value='zall';$('ex').onchange();});await p.waitForTimeout(800);
T('큰 회로(ⓩ)는 번호 감춤',await p.evaluate(()=>!document.querySelector('.onum')));
await p.evaluate(()=>{$('ex').value='sx1';$('ex').onchange();ordToggle(false);});T('끄면 사라짐',await p.evaluate(()=>!document.querySelector('.onum')));
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'order-nums PASS':'order-nums FAIL');await b.close();})();
