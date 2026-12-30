// ⑮ 트랜지스터로 7세그 켜기: NE555 → 74LS90 → 74LS48 → NPN ×7 → 공통 애노드 7세그, 0~9 업카운터, RESET
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='trseg';$('ex').onchange();});await p.waitForTimeout(900);
// 시간은 직접 움직인다(다른 시험과 함께 돌아 느려져도 결과가 같게)
await p.evaluate(()=>{setPaused(true);window.ADV=(s,dt=.004)=>{for(let k=Math.max(1,Math.round(s/dt));k>0;k--){tHold+=dt;settle();}};ADV(1);});const adv=s=>p.evaluate(s=>ADV(s),s);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const info=await p.evaluate(()=>({chips:S.comps.filter(c=>c.t==='ic').map(c=>c.chip).sort(),bad:(SIM.warns||[]).filter(w=>w[0]==='bad'||w[0]==='warn').map(w=>w[1]),
  tr:S.comps.filter(c=>c.t==='px'&&c.kind==='q3904').length,seg:S.comps.filter(c=>c.t==='seg7').map(c=>c.ca),opt:[...$('ex').options].some(o=>o.value==='trseg')}));
T('예제 메뉴에 ⑮',info.opt);
T('칩: 74LS48·74LS90·NE555',JSON.stringify(info.chips)==='["74LS48","74LS90","NE555"]',JSON.stringify(info.chips));
T('NPN 2N3904 7개, 공통 애노드 7세그 1개',info.tr===7&&info.seg.length===1&&info.seg[0],JSON.stringify(info));
T('회로 점검 경고 없음',!info.bad.length,JSON.stringify(info.bad));
const DIG={'abcdef':0,'bc':1,'abdeg':2,'abcdg':3,'bcfg':4,'acdfg':5,'acdefg':6,'cdefg':6,'abc':7,'abcdefg':8,'abcdfg':9,'abcfg':9};
const read=()=>p.evaluate(D=>{const c=S.comps.find(c=>c.t==='seg7');const o=SIM.seg.get(c.id)||{};const k='abcdefg'.split('').filter(x=>o[x]).join('');return k in D?D[k]:'?'+k;},DIG);
const rs=await p.evaluate(async()=>{const b=S.comps.find(c=>c.t==='btn');rt(b).pressed=true;settle();render();ADV(400/1000);const c=S.comps.find(c=>c.t==='seg7');const o=SIM.seg.get(c.id)||{};rt(b).pressed=false;settle();render();return 'abcdefg'.split('').filter(x=>o[x]).join('');});
T('RESET 누르는 동안 0',rs==='abcdef',rs);
// 트랜지스터가 켜진 세그먼트만 켜짐: 0일 때 g 트랜지스터는 꺼짐
await p.evaluate(()=>{const c=S.comps.find(c=>c.t==='cap'&&c.farad===2.2e-5);c.farad=8e-7;commit(true);});
const seen=[];for(let i=0;i<1600;i++){const v=await read();if(seen[seen.length-1]!==v)seen.push(v);await adv(.005);}
let steps=0,bad=[];for(let i=1;i<seen.length;i++){const d=(seen[i]-seen[i-1]+10)%10;if(d===1)steps++;else bad.push(seen[i-1]+'→'+seen[i]);}
T('0~9 차례로 올라감',steps>30&&!bad.length,JSON.stringify({steps,bad:bad.slice(0,8),s:seen.slice(0,14)}));
T('9 다음 0',seen.some((v,i)=>v===9&&seen[i+1]===0));
// 트랜지스터를 빼면(베이스 저항 하나 삭제) 그 세그먼트가 안 켜짐
const off=await p.evaluate(async()=>{const q=S.comps.filter(c=>c.t==='px'&&c.kind==='q3904')[0];const i=S.comps.indexOf(q);S.comps.splice(i,1);commit(true);ADV(1500/1000);const c=S.comps.find(c=>c.t==='seg7');return !!(SIM.seg.get(c.id)||{}).a;});
T('a 트랜지스터를 빼면 a 세그먼트 안 켜짐',!off);
await p.evaluate(()=>{const b=document.querySelector('[data-fit],#fit');if(b)b.click();});
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'trseg PASS':'trseg FAIL');await b.close();})();
