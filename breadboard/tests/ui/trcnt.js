// ⑯ 트랜지스터만으로 업카운터 0~3: IC 없음, 2N3904 44개, 0 → 1 → 2 → 3 → 0 차례
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='trcnt';$('ex').onchange();});await p.waitForTimeout(900);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const info=await p.evaluate(()=>({ic:S.comps.filter(c=>c.t==='ic').length,tr:S.comps.filter(c=>c.t==='px'&&c.kind==='q3904').length,seg:S.comps.filter(c=>c.t==='seg7').map(c=>c.ca),
  caps:S.comps.filter(c=>c.t==='cap').length,opt:[...$('ex').options].some(o=>o.value==='trcnt')}));
T('예제 메뉴에 ⑯',info.opt);
T('IC 없음, 2N3904 44개, 공통 애노드 7세그',info.ic===0&&info.tr===44&&info.seg.length===1&&info.seg[0],JSON.stringify(info));
const DIG={'abcdef':0,'bc':1,'abdeg':2,'abcdg':3};
const read=()=>p.evaluate(D=>{const c=S.comps.find(c=>c.t==='seg7');const o=SIM.seg.get(c.id)||{};const k='abcdefg'.split('').filter(x=>o[x]).join('');return k in D?D[k]:'?'+k;},DIG);
const seen=[];const t0=Date.now();while(Date.now()-t0<16000){const v=await read();if(seen[seen.length-1]!==v)seen.push(v);await p.waitForTimeout(40);}
const nums=seen.filter(v=>typeof v==='number');let steps=0,bad=[];for(let i=1;i<nums.length;i++){if((nums[i]-nums[i-1]+4)%4===1)steps++;else bad.push(nums[i-1]+'→'+nums[i]);}
T('0 → 1 → 2 → 3 → 0 차례로 셈',steps>=6&&!bad.length,JSON.stringify({seen,steps,bad}));
T('3 다음 0',nums.some((v,i)=>v===3&&nums[i+1]===0));
const bad2=await p.evaluate(()=>(SIM.warns||[]).filter(w=>w[0]==='bad').map(w=>w[1]));T('타는 부품 없음',!bad2.length,JSON.stringify(bad2));
await p.evaluate(()=>{const b=document.querySelector('[data-fit],#fit');if(b)b.click();});await p.waitForTimeout(400);await p.screenshot({path:require('path').join(process.env.SHOT_DIR||'/tmp','trcnt.png')});
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'trcnt PASS':'trcnt FAIL');await b.close();})();
