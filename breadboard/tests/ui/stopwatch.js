// ⓢ5 스톱워치(UNO + 16×2 LCD + 버튼 2개 + LED): 코드가 LCD에 시간을 쓰고, START/STOP·RESET/LAP 버튼이 동작
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='sx5';$('ex').onchange();});await p.waitForTimeout(1500);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const lcd=()=>p.evaluate(()=>{const c=S.comps.find(c=>c.t==='px'&&c.kind==='dlcd16'),r=rt(c);return{st:r.st,lines:dispLines(c,r,16,2)};});
const info=await p.evaluate(()=>{const a=S.comps.find(c=>c.t==='auno3'),R=ARDRUN.get(a.id);return{opt:[...$('ex').options].some(o=>o.value==='sx5'),code:!!a.code,run:!!(R&&R.on),err:R&&R.err,btn:S.comps.filter(c=>c.t==='btn').length,
  bad:(SIM.warns||[]).filter(w=>w[0]==='bad'||w[0]==='warn').map(w=>w[1])};});
T('예제 메뉴에 ⓢ5, 코드가 올라가 돌아감',info.opt&&info.code&&info.run&&!info.err,JSON.stringify(info));
T('버튼 2개, 회로 점검 경고 없음',info.btn===2&&!info.bad.length,JSON.stringify(info.bad));
let L=await lcd();T('LCD 정상 표시 · 처음 00:00.00',L.st==='READY'&&L.lines[0].includes('00:00.00'),JSON.stringify(L));
const press=(pin,ms)=>p.evaluate(async([pin,ms])=>{const b=S.comps.find(c=>c.t==='btn'&&c.pins[1]===pin);rt(b).pressed=true;settle();render();await new Promise(r=>setTimeout(r,ms));rt(b).pressed=false;settle();render();},[pin,ms]);
const tval=s=>{const m=/(\d\d):(\d\d)\.(\d\d)/.exec(s);return m?(+m[1]*60+ +m[2])*100+ +m[3]:-1;};
const led=()=>p.evaluate(()=>{const l=S.comps.find(c=>c.t==='led');return!!(SIM.led.get(l.id)||{}).lit;});
await press('a8',120);await p.waitForTimeout(1600);L=await lcd();const t1=tval(L.lines[0]);
T('START 누르면 시간이 흐르고 LED 켜짐',t1>=100&&t1<=400&&await led(),L.lines[0]+' '+t1);
await press('a13',120);await p.waitForTimeout(300);L=await lcd();T('도는 중 RESET/LAP = 아랫줄에 랩(L1)',/^L1/.test(L.lines[1])&&tval(L.lines[1])>0,JSON.stringify(L.lines));
await p.waitForTimeout(500);await press('a8',120);await p.waitForTimeout(200);const s1=tval((await lcd()).lines[0]);await p.waitForTimeout(800);const s2=tval((await lcd()).lines[0]);
T('START/STOP 다시 누르면 멈춤(시간 그대로), LED 꺼짐',s1>t1&&s1===s2&&!(await led()),s1+' '+s2);
await press('a8',120);await p.waitForTimeout(700);const s3=tval((await lcd()).lines[0]);T('다시 START: 멈춘 시간부터 이어서',s3>s2&&s3<s2+150,s2+' → '+s3);
await press('a8',120);await p.waitForTimeout(200);await press('a13',120);await p.waitForTimeout(300);L=await lcd();T('멈춘 뒤 RESET → 00:00.00',L.lines[0].includes('00:00.00'),JSON.stringify(L.lines));
const ser=await p.evaluate(()=>{const a=S.comps.find(c=>c.t==='auno3');return ARDRUN.get(a.id).ser;});T('시리얼에 START·LAP·STOP·RESET',/START[\s\S]*LAP 1[\s\S]*STOP[\s\S]*RESET/.test(ser),JSON.stringify(ser));
await p.evaluate(()=>{const b=document.querySelector('#fit');if(b)b.click();});await p.waitForTimeout(400);await p.screenshot({path:require('path').join(process.env.SHOT_DIR||'/tmp','stopwatch.png')});
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'stopwatch PASS':'stopwatch FAIL');await b.close();})();
