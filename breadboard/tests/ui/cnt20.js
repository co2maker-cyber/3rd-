// ⑭ 00~19 카운터: NE555 발진 AND 스위치(74LS08) → 74LS90 일의 자리 → 74LS47 → 공통 애노드 7세그, 74LS76 JK 십의 자리(0·1), RESET 버튼
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='cnt20';$('ex').onchange();});await p.waitForTimeout(900);
// 시간은 직접 움직인다(다른 시험과 함께 돌아 느려져도 결과가 같게)
await p.evaluate(()=>{setPaused(true);window.ADV=(s,dt=.004)=>{for(let k=Math.max(1,Math.round(s/dt));k>0;k--){tHold+=dt;settle();}};});const adv=(s,dt)=>p.evaluate(([s,dt])=>ADV(s,dt),[s,dt]);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const info=await p.evaluate(()=>{const chips=S.comps.filter(c=>c.t==='ic').map(c=>c.chip).sort();const bad=(SIM.warns||[]).filter(w=>w[0]==='bad'||w[0]==='warn').map(w=>w[1]);
  return{chips,bad,segs:S.comps.filter(c=>c.t==='seg7').map(c=>c.ca),sw:S.comps.filter(c=>c.t==='sw').length,btn:S.comps.filter(c=>c.t==='btn').length,opt:[...$('ex').options].some(o=>o.value==='cnt20')};});
T('예제 메뉴에 ⑭',info.opt);
T('칩: 74LS08·74LS47·74LS76·74LS90·NE555 하나씩',JSON.stringify(info.chips)===JSON.stringify(['74LS08','74LS47','74LS76','74LS90','NE555']),JSON.stringify(info.chips));
T('공통 애노드 7세그 2개·스위치·버튼',info.segs.length===2&&info.segs.every(x=>x)&&info.sw===1&&info.btn===1,JSON.stringify(info));
T('NE555 발진 부품: 22µF·0.01µF, 클럭 부품 없음',(await p.evaluate(()=>JSON.stringify([S.comps.filter(c=>c.t==='cap').map(c=>c.farad).sort((a,b)=>a-b),S.comps.filter(c=>c.t==='clk').length])))==='[[1e-8,0.000022],0]');
T('회로 점검 경고 없음',!info.bad.length,JSON.stringify(info.bad));
// 십의 자리는 b·c만(1) 또는 꺼짐(0 → 빈칸 ' ')
const DIG={'':' ','abcdef':0,'bc':1,'abdeg':2,'abcdg':3,'bcfg':4,'acdfg':5,'acdefg':6,'cdefg':6,'abc':7,'abcdefg':8,'abcdfg':9,'abcfg':9};
const read=()=>p.evaluate(D=>{const s=S.comps.filter(c=>c.t==='seg7').sort((a,b)=>a.col-b.col);return s.map(c=>{const o=SIM.seg.get(c.id)||{};const k='abcdefg'.split('').filter(x=>o[x]).join('');return k in D?D[k]:'?'+k;}).join('');},DIG);
const num=v=>/^[ 1]\d$/.test(v)?+(v.replace(' ','0')):NaN;
const reset=()=>p.evaluate(async()=>{const b=S.comps.find(c=>c.t==='btn');rt(b).pressed=true;settle();render();ADV(0.4);const D=S.comps.filter(c=>c.t==='seg7').sort((a,b)=>a.col-b.col).map(c=>'abcdefg'.split('').filter(x=>(SIM.seg.get(c.id)||{})[x]).join(''));rt(b).pressed=false;settle();render();return D;});
const r0=await reset();T('RESET 누르는 동안 " 0"(앞자리 0은 꺼짐)',r0[0]===''&&r0[1]==='abcdef',JSON.stringify(r0));
await p.evaluate(()=>{const c=S.comps.find(c=>c.t==='cap'&&c.farad===2.2e-5);c.farad=1.5e-6;commit(true);});
const seen=[];for(let i=0;i<1700;i++){const v=await read();if(seen[seen.length-1]!==v)seen.push(v);await adv(.004);}
const nums=seen.map(num);let steps=0,bad=[];for(let i=1;i<nums.length;i++){const d=(nums[i]-nums[i-1]+20)%20;if(d===1)steps++;else bad.push(seen[i-1]+'→'+seen[i]);}
T('숫자가 1씩 올라감(00~19)',steps>100&&!bad.length,JSON.stringify({steps,bad:bad.slice(0,8)}));
T('9 다음 10',nums.some((v,i)=>v===9&&nums[i+1]===10));
T('19 다음 00',nums.some((v,i)=>v===19&&nums[i+1]===0),JSON.stringify(nums.slice(-24)));
await p.evaluate(()=>{const s=S.comps.find(c=>c.t==='sw');s.on=false;commit(true);});await adv(.3);const a1=await read();await adv(.8);const a2=await read();
T('스위치를 끄면 멈춤',a1===a2&&!isNaN(num(a1)),a1+'|'+a2);
await p.evaluate(()=>{const s=S.comps.find(c=>c.t==='sw');s.on=true;commit(true);});await adv(.6);T('다시 켜면 다시 셈',(await read())!==a2);
await p.evaluate(()=>{const c=S.comps.find(c=>c.t==='cap'&&c.farad===1.5e-6);c.farad=2.2e-5;commit(true);});await reset();await adv(.1);const z=await read();T('RESET 뒤 0부터',z===' 0'||z===' 1',JSON.stringify(z));
await p.evaluate(()=>{const b=document.querySelector('[data-fit],#fit');if(b)b.click();});await p.waitForTimeout(400);await p.screenshot({path:require('path').join(process.env.SHOT_DIR||'/tmp','cnt20.png')});
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'cnt20 PASS':'cnt20 FAIL');await b.close();})();
