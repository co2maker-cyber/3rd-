// ⑯ 트랜지스터만으로 업카운터 0~9: IC 없음, 2N3904 101개, 존슨 카운터 → 0 → 1 → … → 9 → 0 차례 (발진 C를 10µF로 줄여 빠르게)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='trcnt';$('ex').onchange();for(const c of S.comps)if(c.t==='cap'&&c.dk==='alubp')c.farad=1e-5;commit(true);});await p.waitForTimeout(900);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const info=await p.evaluate(()=>({ic:S.comps.filter(c=>c.t==='ic').length,tr:S.comps.filter(c=>c.t==='px'&&c.kind==='q3904').length,seg:S.comps.filter(c=>c.t==='seg7').map(c=>c.ca),
  caps:S.comps.filter(c=>c.t==='cap').length,opt:[...$('ex').options].some(o=>o.value==='trcnt')}));
T('예제 메뉴에 ⑯',info.opt);
T('IC 없음, 2N3904 101개, 공통 애노드 7세그',info.ic===0&&info.tr===101&&info.seg.length===1&&info.seg[0],JSON.stringify(info));
const DIG={'abcdef':0,'bc':1,'abdeg':2,'abcdg':3,'bcfg':4,'acdfg':5,'acdefg':6,'abc':7,'abcdefg':8,'abcdfg':9};
const read=()=>p.evaluate(D=>{const c=S.comps.find(c=>c.t==='seg7');const o=SIM.seg.get(c.id)||{};const k='abcdefg'.split('').filter(x=>o[x]).join('');return k in D?D[k]:'?'+k;},DIG);
// 숫자가 바뀌는 찰나에는 획이 하나씩 바뀌어 1~2프레임만 이상한 모양이 보인다(숫자는 10프레임 넘게 머묾) → 3프레임 뒤에도 그대로일 때만 틀린 모양으로 센다
const frames=n=>p.evaluate(n=>new Promise(r=>{const f=()=>n--?requestAnimationFrame(f):r();f();}),n);
const seen=[];const t0=Date.now();let lastBad=-1;while(Date.now()-t0<60000&&seen.length-lastBad<16){let v=await read();if(typeof v!=='number'){await frames(3);const v2=await read();if(v2!==v)continue;}if(seen[seen.length-1]!==v){seen.push(v);if(typeof v!=='number')lastBad=seen.length-1;}await p.waitForTimeout(40);}   // 느린 컴퓨터에서도 같은 횟수(바른 숫자 15개)를 볼 때까지, 최대 60초
// 전원 직후 틀린 상태(숫자가 아닌 모양)에서 스스로 돌아온 뒤부터 본다
const first=seen.findIndex((v,i)=>typeof v==='number'&&seen.slice(i).every(x=>typeof x==='number'));const nums=first<0?[]:seen.slice(first);let steps=0,bad=[];for(let i=1;i<nums.length;i++){if((nums[i]-nums[i-1]+10)%10===1)steps++;else bad.push(nums[i-1]+'→'+nums[i]);}
T('0 → 1 → … → 9 → 0 차례로 셈',steps>=12&&!bad.length,JSON.stringify({seen,steps,bad}));
T('9 다음 0',nums.some((v,i)=>v===9&&nums[i+1]===0));T('전원 직후 틀린 상태에서 5번 안에 바른 숫자로',first>=0&&first<=6,'first='+first);
const bad2=await p.evaluate(()=>(SIM.warns||[]).filter(w=>w[0]==='bad').map(w=>w[1]));T('타는 부품 없음',!bad2.length,JSON.stringify(bad2));
await p.evaluate(()=>{const b=document.querySelector('[data-fit],#fit');if(b)b.click();});await p.waitForTimeout(400);await p.screenshot({path:require('path').join(process.env.SHOT_DIR||'/tmp','trcnt.png')});
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'trcnt PASS':'trcnt FAIL');await b.close();})();
