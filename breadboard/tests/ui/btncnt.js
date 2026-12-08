// ⑰ 버튼을 누를 때마다 1씩: COUNT 버튼 → NE555 원샷 → 74LS90 → 74LS47 → 공통 애노드 7세그, RESET 버튼
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='btncnt';$('ex').onchange();});await p.waitForTimeout(800);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const info=await p.evaluate(()=>({chips:S.comps.filter(c=>c.t==='ic').map(c=>c.chip).sort(),btn:S.comps.filter(c=>c.t==='btn').length,seg:S.comps.filter(c=>c.t==='seg7').map(c=>c.ca),
  bad:(SIM.warns||[]).filter(w=>w[0]==='bad'||w[0]==='warn').map(w=>w[1]),opt:[...$('ex').options].some(o=>o.value==='btncnt')}));
T('예제 메뉴에 ⑰',info.opt);T('칩: 74LS47·74LS90·NE555, 버튼 2개, 공통 애노드',JSON.stringify(info.chips)==='["74LS47","74LS90","NE555"]'&&info.btn===2&&info.seg[0]===true,JSON.stringify(info));
T('회로 점검 경고 없음',!info.bad.length,JSON.stringify(info.bad));
const DIG={'abcdef':0,'bc':1,'abdeg':2,'abcdg':3,'bcfg':4,'acdfg':5,'acdefg':6,'cdefg':6,'abc':7,'abcdefg':8,'abcdfg':9,'abcfg':9};
const read=()=>p.evaluate(D=>{const c=S.comps.find(c=>c.t==='seg7');const o=SIM.seg.get(c.id)||{};const k='abcdefg'.split('').filter(x=>o[x]).join('');return k in D?D[k]:'?'+k;},DIG);
// 버튼: 위쪽 줄 = COUNT(누르면 LOW), 아래쪽 = RESET
const press=(which,ms)=>p.evaluate(async([w,ms])=>{const bs=S.comps.filter(c=>c.t==='btn');const top=c=>/[a-e]\d+$/.test(String(c.pins[1]));const b=bs.find(c=>w==='cnt'?top(c):!top(c));
  rt(b).pressed=true;settle();render();await new Promise(r=>setTimeout(r,ms));rt(b).pressed=false;settle();render();},[which,ms]);
await press('rs',200);await p.waitForTimeout(300);T('RESET → 0',(await read())===0,String(await read()));
const seq=[];for(let i=0;i<12;i++){await press('cnt',60);await p.waitForTimeout(450);seq.push(await read());}
T('누를 때마다 1씩: 1 2 … 9 0 1 2',JSON.stringify(seq)==='[1,2,3,4,5,6,7,8,9,0,1,2]',JSON.stringify(seq));
// 누르고 오래 있어도(누른 채) 한 번만
await press('cnt',1500);await p.waitForTimeout(400);T('오래 눌러도 한 번만 셈',(await read())===3,String(await read()));
// 채터링 흉내: 0.1초 안에 여러 번 붙었다 떨어져도 한 번만
const chatMs=await p.evaluate(async()=>{const t0=performance.now();const b=S.comps.filter(c=>c.t==='btn').find(c=>/[a-e]\d+$/.test(String(c.pins[1])));for(let i=0;i<5;i++){rt(b).pressed=true;settle();render();await new Promise(r=>setTimeout(r,8));rt(b).pressed=false;settle();render();await new Promise(r=>setTimeout(r,8));}return Math.round(performance.now()-t0);});
await p.waitForTimeout(500);T('채터링(짧은 시간에 5번)도 한 번만 셈',(await read())===4,(await read())+' · '+chatMs+'ms');
// 오래 누르고 있다가 뗄 때 접점이 튀어도 한 번만(RC 4.7k·47k·4.7µF가 TRIG를 1/3 VCC 아래로 잡아 둠)
const relMs=await p.evaluate(async()=>{const b=S.comps.filter(c=>c.t==='btn').find(c=>/[a-e]\d+$/.test(String(c.pins[1])));const t0=performance.now();rt(b).pressed=true;settle();render();await new Promise(r=>setTimeout(r,1200));
  for(let i=0;i<4;i++){rt(b).pressed=false;settle();render();await new Promise(r=>setTimeout(r,8));rt(b).pressed=true;settle();render();await new Promise(r=>setTimeout(r,8));}rt(b).pressed=false;settle();render();return Math.round(performance.now()-t0);});
await p.waitForTimeout(600);T('오래 눌렀다 뗄 때 튀어도 한 번만 셈',(await read())===5,(await read())+' · '+relMs+'ms');
const rv=await p.evaluate(()=>S.comps.filter(c=>c.t==='res').map(c=>c.ohms).sort((a,b)=>a-b));T('RESET 풀다운 470Ω(74LS 입력 LOW 보장)',rv.includes(470),JSON.stringify(rv));
await press('rs',200);await p.waitForTimeout(300);T('RESET → 0',(await read())===0);
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'btncnt PASS':'btncnt FAIL');await b.close();})();
