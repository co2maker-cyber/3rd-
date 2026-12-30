// ⑬ 60진 카운터: NE555 → 74LS08 시작/정지 → 74LS90 일의 자리 → 74LS76 JK 3개 + 74LS08 십의 자리(동기식 0~5) → 74LS47 ×2 → 7세그 2개, 분 LED
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='cnt60';$('ex').onchange();});await p.waitForTimeout(900);
// 시간은 직접 움직인다(느린 컴퓨터에서도 결과가 같게): 일시정지한 채 s초를 dt씩
await p.evaluate(()=>{setPaused(true);window.ADV=(s,dt=.01)=>{for(let k=Math.round(s/dt);k>0;k--){tHold+=dt;settle();}};});const adv=s=>p.evaluate(s=>ADV(s),s);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const info=await p.evaluate(()=>{const chips=S.comps.filter(c=>c.t==='ic').map(c=>c.chip).sort();const bad=(SIM.warns||[]).filter(w=>w[0]==='bad'||w[0]==='warn').map(w=>w[1]);
  const t=S.comps.find(c=>c.chip==='NE555'),caps=S.comps.filter(c=>c.t==='cap').map(c=>c.farad);return{chips,bad,segs:S.comps.filter(c=>c.t==='seg7').length,leds:S.comps.filter(c=>c.t==='led').length,sw:S.comps.filter(c=>c.t==='sw').length,caps,opt:[...$('ex').options].some(o=>o.value==='cnt60')};});
T('예제 메뉴에 ⑬',info.opt);
T('칩: NE555·74LS08·74LS90·74LS76×2·74LS47×2',JSON.stringify(info.chips)===JSON.stringify(['74LS08','74LS47','74LS47','74LS76','74LS76','74LS90','NE555']),JSON.stringify(info.chips));
T('7세그 2개·분 LED·시작/정지 스위치',info.segs===2&&info.leds===1&&info.sw===1);
// RESET 버튼: 누르면 00, 떼면 다시 셈
const rs=await p.evaluate(async()=>{const b=S.comps.find(c=>c.t==='btn');rt(b).pressed=true;settle();ADV(.6);const R=[];
  const D={'abcdef':0};const s=S.comps.filter(c=>c.t==='seg7').sort((a,b)=>a.col-b.col).map(c=>'abcdefg'.split('').filter(x=>(SIM.seg.get(c.id)||{})[x]).join(''));rt(b).pressed=false;settle();render();return s;});
T('RESET 누르는 동안 00',rs[0]==='abcdef'&&rs[1]==='abcdef',JSON.stringify(rs));
T('회로 점검 경고 없음',!info.bad.length,JSON.stringify(info.bad));
// 숫자 읽기
const DIG={'abcdef':0,'bc':1,'abdeg':2,'abcdg':3,'bcfg':4,'acdfg':5,'acdefg':6,'cdefg':6,'abc':7,'abcdefg':8,'abcdfg':9,'abcfg':9};
const read=()=>p.evaluate(D=>{const s=S.comps.filter(c=>c.t==='seg7').sort((a,b)=>a.col-b.col);return s.map(c=>{const o=SIM.seg.get(c.id)||{};const k='abcdefg'.split('').filter(x=>o[x]).join('');return k in D?D[k]:'?'+k;}).join('');},DIG);
// 빠르게: 555 타이밍 C를 줄여 약 25Hz → 숫자를 계속 읽어 차례 확인
await p.evaluate(()=>{const c=S.comps.find(c=>c.t==='cap'&&c.farad===2.2e-5);c.farad=4e-7;commit(true);});
const ledOn=()=>p.evaluate(()=>{const l=S.comps.find(c=>c.t==='led');return!!(SIM.led.get(l.id)||{}).lit;});
const seen=[],ledAt=[];for(let k=0;k<40;k++){const L_=await p.evaluate(D=>{const s=S.comps.filter(c=>c.t==='seg7').sort((a,b)=>a.col-b.col),l=S.comps.find(c=>c.t==='led'),o=[];for(let i=0;i<50;i++){ADV(.004,.004);
    o.push([s.map(c=>{const q=SIM.seg.get(c.id)||{};const k='abcdefg'.split('').filter(x=>q[x]).join('');return k in D?D[k]:'?'+k;}).join(''),!!(SIM.led.get(l.id)||{}).lit]);}return o;},DIG);
  for(const [v,l] of L_)if(seen[seen.length-1]!==v){seen.push(v);ledAt.push(l);}}   // 회로 시간 8초 = 세 바퀴쯤
const nums=seen.filter(v=>/^\d\d$/.test(v)).map(Number);let steps=0,badStep=[];for(let i=1;i<nums.length;i++){const d=(nums[i]-nums[i-1]+60)%60;if(d===1)steps++;else badStep.push(nums[i-1]+'→'+nums[i]);}
T('숫자가 1씩 올라감(00~59)',steps>40&&badStep.length===0,JSON.stringify({steps,badStep:badStep.slice(0,8),n:nums.length}));
T('십의 자리가 6 이상으로 안 감(00~59)',nums.every(v=>v<60),JSON.stringify(nums.filter(v=>v>=60)));
T('59 다음 00(60진)',nums.some((v,i)=>v===59&&nums[i+1]===0),JSON.stringify(nums.slice(0,80)));
// 시작/정지: 스위치를 끄면 멈춤
await p.evaluate(()=>{const s=S.comps.find(c=>c.t==='sw');s.on=false;commit(true);});await adv(.3);const a1=await read();await adv(.8);const a2=await read();
T('스위치를 끄면 숫자가 멈춤',a1===a2&&/^\d\d$/.test(a1),a1+' '+a2);
await p.evaluate(()=>{const s=S.comps.find(c=>c.t==='sw');s.on=true;commit(true);});await adv(.8);T('다시 켜면 다시 셈',(await read())!==a2);
// 분 LED: 59 → 00에서만 바뀜
const lf=[];for(let i=1;i<seen.length;i++)if(ledAt[i]!==ledAt[i-1])lf.push(seen[i-1]+'→'+seen[i]);
T('분 LED가 59 → 00에서만 켜졌다 꺼졌다',lf.length>=1&&lf.every(x=>x==='59→00'),JSON.stringify(lf));
await p.evaluate(()=>{const b=document.querySelector('[data-fit],#fit');if(b)b.click();});await p.waitForTimeout(400);await p.screenshot({path:require('path').join(process.env.SHOT_DIR||'/tmp','cnt60.png')});
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'cnt60 PASS':'cnt60 FAIL');await b.close();})();
